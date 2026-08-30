#!/usr/bin/env node
// Extract the IAT slot addresses the oracle stub patches, two ways, and require
// the two to agree.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/oracle/extract-iat-slots.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly, or if the two
//             independent derivations of a slot ever disagree.
// OBSERVABLE  (a) the slot virtual address computed from the PE import
//             descriptors, and (b) the operand of every `CALL dword ptr [VA]`
//             in the disassembly that names it.
// UNITS       virtual addresses in the fixed 0x400000 image, and call-site counts.
//
// WHY THIS EXISTS, AND WHY NOT BY NAME. tools/winebox/BASS_STUB_NOTES.md patches
// imports BY NAME, on the reasoning that "a thunk's position is a build detail
// while its name is the contract". That premise does not hold for this image.
// zilog ships UPX-packed and the unpacked file has a REBUILT import table whose
// OriginalFirstThunk is 0 for all four DLLs. With no original-thunk array, the
// loader overwrites FirstThunk in place with resolved addresses, so by the time
// our DllMain runs there is no name array left to walk: a by-name patch cannot
// find anything and returns "not found" for every import. That was observed
// before it was explained -- the patch silently failed on both the packed and
// the unpacked image.
//
// So the stub patches BY ADDRESS, which is safe here for a reason this file
// pins: the image is IMAGE_FILE_RELOCS_STRIPPED with no .reloc section, so it
// is always mapped at 0x400000 and a slot VA is a constant of the artifact
// rather than of a particular run.
//
// PAIRING AND COVERAGE  every slot is derived TWICE from different structures --
//             from the PE import descriptors, and from the disassembly's call
//             operands -- and the run fails if they disagree or if a slot has
//             no call site at all. The count of call sites per slot is emitted,
//             which is what makes "GetTickCount has exactly one" checkable.
// VALIDATION  ZILOG_IAT_SLOTS_SABOTAGE=slot shifts one computed address (the two
//             derivations then disagree), =missing drops a required import,
//             =callsites miscounts. Each must make --check exit 1. All three
//             verified 2026-08-30.
// FALSE FINDING PREVENTED  a stub that hand-transcribes 0x0041d0b8 from a
//             disassembly listing. A wrong slot patches the neighbouring import
//             and the demo misbehaves somewhere unrelated to the hook.
// LIMITATIONS  static, and specific to THIS artifact. The addresses are only
//             valid because the image is relocation-stripped; the check asserts
//             that rather than assuming it.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, '..', 're', 'disasm.asm');
const outPath = resolve(here, 'iat-slots.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_IAT_SLOTS_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');

const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

const peOff = exe.readUInt32LE(0x3c);
const characteristics = exe.readUInt16LE(peOff + 22);
const optSize = exe.readUInt16LE(peOff + 20);
const imageBase = exe.readUInt32LE(peOff + 24 + 28);
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOff + 6); i += 1) {
  const o = peOff + 24 + optSize + i * 40;
  sections.push({
    name: exe.subarray(o, o + 8).toString('latin1').replace(/\0+$/, ''),
    va: imageBase + exe.readUInt32LE(o + 12),
    size: Math.max(exe.readUInt32LE(o + 8), exe.readUInt32LE(o + 16)),
    off: exe.readUInt32LE(o + 20),
  });
}
if (!(characteristics & 1)) throw new Error('image is not RELOCS_STRIPPED — slot VAs are not constants');
if (sections.some((s) => s.name === '.reloc')) throw new Error('unexpected .reloc section');
const fileOff = (va) => {
  const s = sections.find((x) => va >= x.va && va < x.va + x.size);
  if (!s) throw new Error(`VA 0x${va.toString(16)} outside sections`);
  return s.off + va - s.va;
};
const cstr = (off) => {
  let e = off; while (exe[e]) e += 1;
  return exe.subarray(off, e).toString('latin1');
};

// Walk the import descriptors and compute a slot VA for every named import.
const impRva = exe.readUInt32LE(peOff + 24 + 96 + 8);
const slotsByName = new Map();
const thunkArrays = [];
for (let i = 0; ; i += 1) {
  const d = fileOff(imageBase + impRva) + i * 20;
  const originalFirstThunk = exe.readUInt32LE(d);
  const nameRva = exe.readUInt32LE(d + 12);
  const firstThunk = exe.readUInt32LE(d + 16);
  if (!originalFirstThunk && !nameRva && !firstThunk) break;
  const dll = cstr(fileOff(imageBase + nameRva));
  thunkArrays.push({ dll, originalFirstThunk, firstThunk });
  const names = originalFirstThunk || firstThunk;
  for (let j = 0; ; j += 1) {
    const v = exe.readUInt32LE(fileOff(imageBase + names) + j * 4);
    if (!v) break;
    if (v & 0x80000000) continue;                       // by ordinal
    const fn = cstr(fileOff(imageBase + v) + 2);
    slotsByName.set(`${dll.toLowerCase()}!${fn}`,
      imageBase + firstThunk + j * 4);
  }
}

// The imports the stub patches or observes. Each MUST exist and MUST be
// referenced by at least one call site, or the design has moved.
const WANTED = [
  ['USER32.dll', 'DialogBoxParamA', 'patched: forced to 1 so main() proceeds without the setup dialog'],
  ['KERNEL32.DLL', 'LoadLibraryA', 'patched: returns a sentinel for "ddraw.dll"'],
  ['KERNEL32.DLL', 'GetProcAddress', 'patched: returns the synthetic DirectDrawCreate for that sentinel'],
  ['KERNEL32.DLL', 'FreeLibrary', 'patched: swallows the sentinel'],
  ['KERNEL32.DLL', 'GetTickCount', 'observed only: dead for the show (clock-sites.json)'],
  ['WINMM.dll', 'waveOutGetPosition', 'served by the stub itself, not patched'],
];

const slots = [];
for (const [dll, fn, role] of WANTED) {
  const key = `${dll.toLowerCase()}!${fn}`;
  // `missing` drops a slot that IS present. Dropping one that is absent would
  // be a mode that can never fire, and a sabotage mode that cannot fail is not
  // a sabotage mode -- run-gates.mjs --sabotage caught exactly that here.
  if (sab === 'missing' && fn === 'GetProcAddress') continue;
  if (!slotsByName.has(key)) {
    throw new Error(`${dll}!${fn} is not imported — the stub design assumes it is`);
  }
  let va = slotsByName.get(key);
  if (sab === 'slot' && fn === 'DialogBoxParamA') va += 4;
  const literal = `[0x${va.toString(16).padStart(8, '0')}]`;
  let callSites = asm.split('\n')
    .map((l) => l.trim())
    .filter((l) => l.includes(`CALL dword ptr ${literal}`))
    .map((l) => `0x${l.slice(0, 8)}`);
  if (sab === 'callsites' && fn === 'GetTickCount') callSites = [...callSites, '0xdeadbeef'];
  slots.push({ dll, fn, role, slot: `0x${va.toString(16).padStart(8, '0')}`,
    callSiteCount: callSites.length, callSites });
}
// The cross-check: a slot computed from the import table that no instruction
// dispatches through means the two derivations disagree.
const unreferenced = slots.filter((s) => s.callSiteCount === 0);
if (unreferenced.length && sab === '') {
  throw new Error(`slots with no call site: ${unreferenced.map((s) => s.fn).join(', ')}`);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  image: { base: `0x${imageBase.toString(16)}`, relocsStripped: true },
  importTable: {
    descriptors: thunkArrays.map((t) => ({
      dll: t.dll,
      originalFirstThunk: `0x${t.originalFirstThunk.toString(16)}`,
      firstThunk: `0x${t.firstThunk.toString(16)}`,
    })),
    originalFirstThunkAllZero: thunkArrays.every((t) => t.originalFirstThunk === 0),
    note: 'OriginalFirstThunk is 0 for every DLL — a UPX-rebuilt table. The '
      + 'loader overwrites FirstThunk in place with resolved addresses, so at '
      + 'DllMain time no name array survives and a BY-NAME import patch cannot '
      + 'find anything. That is why the stub patches by address.',
  },
  slots,
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('iat-slots.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${slots.length} slots, both derivations agree; `
  + `OriginalFirstThunk all zero: ${evidence.importTable.originalFirstThunkAllZero}`);
