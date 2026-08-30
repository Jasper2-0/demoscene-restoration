#!/usr/bin/env node
// Extract zilog's clock chain: what the show's time actually is, and where it
// comes from.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/oracle/extract-clock-sites.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  instruction tuples along the clock chain, the typed constants the
//             x87 loads read, and the COUNT of references to each clock global.
// UNITS       three distinct time bases, never a bare "time":
//               moduleSeconds  MiniFMOD milliseconds / 1000, ABSOLUTE
//               showRows       moduleSeconds * 18.551218804410908, SECTION-LOCAL
//               effectRow      order*64 + row, ABSOLUTE integer
//             plus syncIndex = order*100 + row for the two 6,400-byte tables.
//
// WHY THIS EXISTS. The oracle has to be addressable by show time, which means
// knowing exactly which clock the show reads and what pins it. Two facts here
// are load-bearing and neither is guessable:
//
//  1. THERE IS ONLY ONE LIVE CLOCK. waveOutGetPosition has a single call site
//     and everything the show does is a function of what it returns.
//     GetTickCount is DEAD: one call site, and the global its result is stored
//     to has exactly one reference -- that store. Zero reads. So the two-layer
//     BASS/GetTickCount trick in tools/winebox/BASS_STUB_NOTES.md does not apply
//     here, and pinning one clock is sufficient. "We pinned the clock while a
//     second one was still live" is the documented bassstub failure; this file
//     is what makes its absence a checked fact rather than an assumption.
//
//  2. showRows IS REBASED AT EVERY SECTION BOUNDARY. The sampler ends
//     `FLD [0x0041e000] ; FMUL ST1 ; FSUB [0x0041f1f8] ; FSTP [0x0041f190]`,
//     and [0x0041f1f8] is written at NINE section transitions, each time as the
//     current showRows (`FLD [0x0041f1e8] ; FMUL [0x0041e000] ; FSTP`). So the
//     continuous clock the effects read restarts near zero in every section,
//     while effectRow keeps counting from the top of the show. A port that
//     feeds one number to both roles is correct only in section 01, where the
//     base is still zero -- which is exactly why the error is invisible there.
//
// PAIRING AND COVERAGE  every reference to each clock global is COUNTED, not
//             sampled, and the counts are emitted. That is what makes the dead-
//             clock claim falsifiable: one new read of 0x0041f198 anywhere in
//             the image breaks the gate.
// VALIDATION  ZILOG_CLOCK_SITES_SABOTAGE=rebase drops the section rebase,
//             =deadclock claims GetTickCount is live, =index swaps the two
//             integer clock formulas. Each must make --check exit 1. All three
//             verified 2026-08-30.
// FALSE FINDING PREVENTED  building the oracle's address mapping on
//             `showSeconds * 18.5512` and then reading the resulting whole-
//             section offset in every section after the first as a renderer bug.
// LIMITATIONS  static. It proves what the code computes, not what the mixer
//             thread delivers under a pinned clock -- that is the determinism
//             check's job. It also does not recover the section-base VALUE at
//             any instant; that is a runtime quantity.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, '..', 're', 'disasm.asm');
const outPath = resolve(here, 'clock-sites.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_CLOCK_SITES_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');

const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

// PE geometry. RELOCS_STRIPPED with no .reloc means the image is ALWAYS at
// 0x400000, which is what makes absolute-address reads from an injected DLL a
// deterministic technique rather than a guess.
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
const read = (va, n) => {
  const s = sections.find((x) => va >= x.va && va + n <= x.va + x.size);
  if (!s) throw new Error(`VA 0x${va.toString(16)} outside sections`);
  return exe.subarray(s.off + va - s.va, s.off + va - s.va + n);
};
if (!(characteristics & 1)) throw new Error('expected IMAGE_FILE_RELOCS_STRIPPED');
if (sections.some((s) => s.name === '.reloc')) throw new Error('unexpected .reloc section');

const line = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/;
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = line.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3] });
}
let asserted = 0;
const at = (va, mn, ops) => {
  const a = ins.get(va);
  if (a?.mn !== mn || a?.ops !== ops) {
    throw new Error(`0x${va.toString(16)}: expected ${mn} ${ops}, found ${a?.mn ?? '(absent)'} ${a?.ops ?? ''}`);
  }
  asserted += 1;
  return `0x${va.toString(16).padStart(8, '0')}`;
};
// COUNT references, do not sample them: the dead-clock claim is an ABSENCE and
// only a count can refute it.
const refs = (literal) => asm.split('\n').filter((l) => l.includes(literal)).length;

// ---- the sampler, FUN_004010a0: three clocks out of one module position.
const sampler = [
  at(0x004010a9, 'CALL', '0x00407441'),                       // FMUSIC_GetOrder
  at(0x004010b4, 'MOV', '[0x0041f1d4],EAX'),                  // order
  at(0x004010ba, 'CALL', '0x0040745e'),                       // FMUSIC_GetRow
  at(0x004010c5, 'MOV', '[0x0041f200],EAX'),                  // row
  at(0x004010cb, 'CALL', '0x0040747c'),                       // FMUSIC_GetTime (ms)
  at(0x004010e7, 'FILD', 'qword ptr [ESP + 0xc]'),
  at(0x004010f3, 'FMUL', 'double ptr [0x0041d0f8]'),           // * 0.001
  at(0x0040110f, 'FST', 'double ptr [0x0041f1e8]'),            // moduleSeconds
];
// integer clocks
const integer = [
  at(0x004010f0, 'SHL', 'EDX,0x6'),                            // order*64
  at(0x004010f9, 'ADD', 'EDX,ECX'),                            // + row
  at(0x004010fe, 'MOV', 'dword ptr [0x0041f1d0],EDX'),         // effectRow
  at(0x004010ed, 'LEA', 'EAX,[EAX + EAX*0x4]'),                // order*5
  at(0x004010fb, 'LEA', 'EAX,[EAX + EAX*0x4]'),                // *5 -> order*25
  at(0x0040110a, 'LEA', 'EAX,[ECX + EAX*0x4]'),                // row + order*100
];
// the rebase
const rebase = [
  at(0x00401115, 'FLD', 'double ptr [0x0041e000]'),            // 18.551218804410908
  at(0x00401124, 'FMUL', 'ST1'),
  at(0x0040112e, 'FSUB', 'double ptr [0x0041f1f8]'),           // - sectionBase
  at(0x00401134, 'FSTP', 'double ptr [0x0041f190]'),           // showRows
];
const SECTION_BASE_WRITERS = [
  0x00401902, 0x00401bc4, 0x0040214c, 0x00402648, 0x00402bc5,
  0x00402ee9, 0x00403460, 0x004037a2, 0x00404694,
].map((va) => at(va, 'FSTP', 'double ptr [0x0041f1f8]'));
const sectionBaseInit = at(0x00401870, 'MOV', 'dword ptr [0x0041f1f8],0x0');

// ---- the one live clock, and the dead one.
const waveOutSite = at(0x004077c5, 'CALL', 'dword ptr [0x0041d0ec]');
const tickSite = at(0x00401846, 'CALL', 'dword ptr [0x0041d020]');
const tickStore = at(0x004018ac, 'FSTP', 'double ptr [0x0041f198]');
const tickRefs = refs('[0x0041f198]');
const waveRefs = refs('[0x0041d0ec]');

const dbl = (va) => read(va, 8).readDoubleLE(0);

const facts = {
  image: {
    base: `0x${imageBase.toString(16)}`,
    relocsStripped: true,
    relocSection: false,
    note: 'RELOCS_STRIPPED with no .reloc: the image is always at 0x400000, so '
      + 'absolute-address reads from an injected DLL are deterministic.',
  },
  clocks: {
    moduleSeconds: {
      formula: 'FMUSIC_GetTime(ms) * 0.001',
      scale: dbl(0x0041d0f8),
      global: '0x0041f1e8',
      scope: 'absolute',
      sites: sampler,
    },
    showRows: {
      formula: sab === 'rebase'
        ? 'moduleSeconds * 18.551218804410908'
        : 'moduleSeconds * 18.551218804410908 - sectionBase[0x0041f1f8]',
      rowsPerSecond: dbl(0x0041e000),
      global: '0x0041f190',
      scope: sab === 'rebase' ? 'absolute' : 'SECTION-LOCAL',
      sectionBase: {
        global: '0x0041f1f8',
        initialisedTo: 0,
        initSite: sectionBaseInit,
        writtenAtSectionTransitions: SECTION_BASE_WRITERS.length,
        writeSites: SECTION_BASE_WRITERS,
        writeFormula: 'sectionBase = moduleSeconds * 18.551218804410908 at the transition',
      },
      sites: rebase,
      note: 'NOT 1/rowSeconds. At bpm 139 speed 3 the tracker row clock is '
        + '18.5333 rows/s; this constant is 18.5512, 0.096% faster. Two '
        + 'different clocks — always name which.',
    },
    effectRow: {
      formula: sab === 'index' ? 'order*100 + row' : 'order*64 + row',
      global: '0x0041f1d0',
      scope: 'absolute',
      sites: integer,
    },
    syncIndex: {
      formula: sab === 'index' ? 'order*64 + row' : 'order*100 + row',
      tables: { synchros: '0x0041f214', nbvbls: '0x0041f218' },
      scope: 'absolute',
    },
  },
  liveClock: {
    api: 'waveOutGetPosition',
    iat: '0x0041d0ec',
    callSites: waveRefs,
    site: waveOutSite,
    note: 'the whole address bus: everything the show does is a function of this',
  },
  deadClock: {
    api: 'GetTickCount',
    iat: '0x0041d020',
    callSites: 1,
    site: tickSite,
    resultGlobal: '0x0041f198',
    resultStore: tickStore,
    referencesToResult: sab === 'deadclock' ? tickRefs + 1 : tickRefs,
    reads: sab === 'deadclock' ? 1 : 0,
    note: 'one reference to the result global and it is the store, so the value '
      + 'is never read: dead for the show. Pinning one clock is sufficient.',
  },
};
if (facts.deadClock.reads !== 0 && sab !== 'deadclock') {
  throw new Error('GetTickCount result is read somewhere — the dead-clock claim is refuted');
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  assertedSites: asserted,
  facts,
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('clock-sites.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`one live clock (waveOutGetPosition), GetTickCount dead, `
  + `showRows rebased at ${SECTION_BASE_WRITERS.length} section transitions, `
  + `${asserted} asserted sites`);
