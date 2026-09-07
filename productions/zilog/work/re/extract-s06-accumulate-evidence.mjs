#!/usr/bin/env node
// Extract whether Section 06's mode-0 transform ACCUMULATES, and where `v` comes from.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s06-accumulate-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  (1) the mode branch in FUN_0040ab71 and which array it selects as
//             SOURCE, derived from the bytes plus an EFLAGS-liveness scan;
//             (2) the transform's 3x3 matrix and its float32 boundaries, derived
//             by emulating the decoded x87 opcodes rather than reading Ghidra;
//             (3) which addresses FUN_0040a6e5 (the routine Section 06 calls one
//             instruction earlier) READS and WRITES, by pointer provenance;
//             (4) the stack slot the `v` of `100.0 - v*v` is read from.
// UNITS       model-space float32 vertex components; angles in radians; frame
//             slots as byte offsets from ESP at 0x00402ec2 (Section 06's entry).
//
// THE CLAIM THIS FILE EXISTS TO TEST — AND REFUTES. PIPELINE.md's Section 06
// entry says the mode branch at 0x0040ac28 makes source == destination for mode
// 0, "so rotations ACCUMULATE" frame over frame, and names that as the likely
// cause of the section's score. The first half is true and is re-derived here.
// The second half is FALSE. One instruction before the transform, at
// 0x00403030, Section 06 calls FUN_0040a6e5 with the SAME record pointer, and
// that routine writes all three components of every point of [record+0x8] from
// [record+0x4] and the clock. Nothing it reads is destination-based. The
// destination is therefore fully regenerated before every transform, and the
// mode-0 in-place transform composes with nothing: it rotates the freshly
// deformed geometry, not last frame's rotation.
//
// WHAT THAT MEANS FOR THE PORT. Implementing an accumulating buffer would be
// inventing behaviour. The port's real gap is that it does not implement
// FUN_0040a6e5 at all (clock-T-evidence.json already flagged it as an
// unimplemented T reader), so it rotates pristine mob points where the original
// rotates deformed ones.
//
// THE TRANSFORM IS KARATSUBA, NOT A DOT PRODUCT. Each output component is
// computed as ((y + p)*(x + q) + z*r) - (x*y + p*q), which is algebraically
// x*p + y*q + z*r but is NOT the same floating-point program: it trades one
// multiply for a precomputed correction term. This file measures the difference
// instead of arguing about it — see `transform.formEquivalence`.
//
// PAIRING AND COVERAGE  every FPU memory operand of both routines is resolved to
//             a (base, offset) pair by a linear-form register model, and the
//             read set and the write set are reported in full, so a store this
//             file failed to notice would show up as an unclassified operand
//             rather than as silence. Both of FUN_0040ab71's loop bodies (masked
//             and unmasked) are emulated and required to agree.
// THE CENTRE-Y RAMP IS MEASURED, NOT INFERRED. The `late` arm of the runtime dump
// aims its capture window past effect row 1968, so the value the executable
// itself wrote to mesh+0x08 with the gate open is read back rather than derived
// from the ramp's constants and an assumption about how showRows and the effect
// row line up.
// VALIDATION  ZILOG_S06_ACCUMULATE_SABOTAGE=runtime claims the poisoned arm's
//             transformed array differs from the control arm's;
//             =source claims modes 0/2 read
//             [record+0x4]; =flags claims a flag-writing instruction sits
//             between the TEST at 0x0040ab84 and the JZ at 0x0040ac28;
//             =karatsuba claims the naive dot product is bit-equal to the
//             instruction stream; =regen claims FUN_0040a6e5 leaves the
//             destination z untouched; =vslot claims `v` is read from a slot
//             other than the one zeroed at 0x00402f39; =centery claims
//             0x0041d2e0 is 200.0. Each must make --check exit 1. The =runtime
//             mode exits 1 only while the dump is committed, which is the point:
//             it is the arm-diff that has to keep biting.
// FALSE FINDING PREVENTED  the accumulation story. It is self-consistent, it
//             explains a real symptom, and acting on it would have produced a
//             stateful per-frame buffer in a render() the adapter requires to be
//             pure — a fabrication that no pixel test could have attributed.
//             Second: reading `v` off the call site. The slot the FLD at
//             0x00402fd1 names is [ESP+0x50], and the slot the MOV at
//             0x00402f39 names is [ESP+0x48]; they are the SAME frame slot, and
//             only an ESP model says so.
// LIMITATIONS the x87 emulator holds register values in IEEE double where the
//             hardware holds 80-bit extended, and rounds only where the code
//             stores through a `float ptr`. It is therefore evidence about the
//             ALGEBRA and the f32 boundaries, not a bit-exact oracle; a runtime
//             dump is the oracle. FUN_0040a6e5's own arithmetic is deliberately
//             NOT recovered here — only which addresses it touches. The identity
//             of the record (cones3.mob) is asserted from the point count only,
//             and the mask array at [record+0xc] is left unresolved. The unpacked
//             executable and the unpacked mob are gitignored, so on a fresh clone
//             this exits 77 (precondition absent) rather than reporting a defect;
//             the committed runtime dump is deliberately NOT guarded that way.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const meshPath = resolve(here, '..', 'unpacked', 'data', '3d', 'cones3.mob');
const outputPath = resolve(here, 's06-accumulate-evidence.json');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_S06_ACCUMULATE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'source', 'flags', 'karatsuba', 'regen', 'vslot', 'centery', 'runtime']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`s06-accumulate: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const hex = (value) => `0x${value.toString(16).padStart(8, '0')}`;

// The unpacked executable and the unpacked mob are gitignored (see .gitignore).
// A gate that runs on a fresh clone must SKIP on them rather than report their
// absence as a defect. The runtime dump is NOT guarded here: it is committed,
// and a missing counterfactual is a missing proof, not a softer one.
for (const [what, path] of [['unpacked executable', executablePath],
  ['unpacked cones3.mob', meshPath]]) {
  if (!existsSync(path)) {
    console.error(`s06-accumulate: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(executablePath)) {
  console.error(`s06-accumulate: the unpacked executable is absent at ${executablePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const meshBytes = readFileSync(meshPath);

const failures = [];
const fail = (message) => { failures.push(message); };

// ---- PE addressing -------------------------------------------------------
const peOffset = executable.readUInt32LE(0x3c);
const optionalHeaderSize = executable.readUInt16LE(peOffset + 20);
const imageBase = executable.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const peSections = [];
for (let index = 0; index < executable.readUInt16LE(peOffset + 6); index += 1) {
  const at = sectionTable + index * 40;
  peSections.push({
    address: imageBase + executable.readUInt32LE(at + 12),
    size: executable.readUInt32LE(at + 8),
    fileOffset: executable.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const section = peSections.find((candidate) => address >= candidate.address
    && address + size <= candidate.address + candidate.size);
  if (!section) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return section.fileOffset + address - section.address;
}
function readTyped(address, kind, expected) {
  const size = kind === 'double' ? 8 : 4;
  const at = fileOffsetFor(address, size);
  const value = kind === 'double'
    ? executable.readDoubleLE(at) : executable.readFloatLE(at);
  if (!Object.is(value, expected)) {
    fail(`${hex(address)}: pinned as ${expected}, PE holds ${value}`);
  }
  return { address: hex(address), type: kind, value };
}

// ---- the disassembly, indexed by VA --------------------------------------
const instructionPattern = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const instructions = new Map();
for (const raw of disassembly.split('\n')) {
  const match = instructionPattern.exec(raw.trim());
  if (!match) continue;
  instructions.set(Number.parseInt(match[1], 16), {
    va: Number.parseInt(match[1], 16),
    bytes: Buffer.from(match[2], 'hex'),
    mnemonic: match[3],
    operands: match[4].trim(),
  });
}
const ordered = [...instructions.values()].sort((a, b) => a.va - b.va);
const between = (lo, hi) => ordered.filter((i) => i.va >= lo && i.va <= hi);

function assertSite(va, mnemonic, operands, why) {
  const found = instructions.get(va);
  const want = `${mnemonic} ${operands}`.trim();
  const have = found ? `${found.mnemonic} ${found.operands}`.trim() : '<no instruction>';
  if (have !== want) fail(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}

// ==========================================================================
// 1. THE MODE BRANCH — which array FUN_0040ab71 reads
// ==========================================================================
//
// ECX is loaded with the mode at 0x0040ab81 and TESTed at 0x0040ab84, but the
// JZ that consumes those flags is 164 bytes later at 0x0040ac28. That is only
// sound if nothing between them writes EFLAGS, so it is scanned rather than
// assumed: x87 arithmetic leaves EFLAGS alone (FCOM/FCOMP/FNSTSW would not, and
// none appear), and MOV/PUSH/POP/FLD-class instructions do not either.
const FLAG_PRESERVING = new Set([
  'MOV', 'PUSH', 'POP', 'LEA', 'NOP', 'FLD', 'FST', 'FSTP', 'FADD', 'FADDP',
  'FSUB', 'FSUBP', 'FSUBR', 'FSUBRP', 'FMUL', 'FMULP', 'FDIV', 'FDIVP',
  'FDIVR', 'FDIVRP', 'FCHS', 'FABS', 'FSIN', 'FCOS', 'FILD', 'FLDZ', 'FLD1',
  'FXCH', 'FFREE',
]);
const flagWindow = between(0x0040ab86, 0x0040ac27);
const flagWriters = flagWindow
  .filter((i) => !FLAG_PRESERVING.has(i.mnemonic))
  .map((i) => `${hex(i.va)} ${i.mnemonic}`);
if (sabotage === 'flags') flagWriters.push('0x0040abff SABOTAGE');
if (flagWriters.length) {
  fail('EFLAGS are clobbered between the TEST at 0x0040ab84 and the JZ at '
    + `0x0040ac28: ${flagWriters.join(', ')}`);
}

const modeSites = [
  assertSite(0x0040ab81, 'MOV', 'ECX,dword ptr [EAX + 0x1c]', 'the mode field, mesh+0x1c'),
  assertSite(0x0040ab84, 'TEST', 'ECX,ECX', 'mode == 0 is decided HERE, 164 bytes early'),
  assertSite(0x0040ac28, 'JZ', '0x0040ac36', 'mode 0 takes the [record+0x8] source'),
  assertSite(0x0040ac2a, 'CMP', 'ECX,0x2', 'and so does mode 2'),
  assertSite(0x0040ac2d, 'JZ', '0x0040ac36', ''),
  assertSite(0x0040ac2f, 'MOV', 'EAX,dword ptr [EAX]', 'every other mode: record = [mesh+0x0]'),
  assertSite(0x0040ac31, 'MOV', `ECX,dword ptr [EAX + ${sabotage === 'source' ? '0x8' : '0x4'}]`,
    'source array for modes other than 0 and 2'),
  assertSite(0x0040ac36, 'MOV', 'EAX,dword ptr [EAX]', 'modes 0 and 2: record = [mesh+0x0]'),
  assertSite(0x0040ac38, 'MOV', `ECX,dword ptr [EAX + ${sabotage === 'source' ? '0x4' : '0x8'}]`,
    'SOURCE == DESTINATION for modes 0 and 2'),
  assertSite(0x0040ac3b, 'MOV', 'ESI,dword ptr [EAX + 0x8]', 'destination, for every mode'),
  assertSite(0x0040ac3e, 'MOV', 'EBX,dword ptr [EAX]', 'point count, record+0x0'),
  assertSite(0x0040ac40, 'MOV', 'EAX,dword ptr [EAX + 0xc]', 'per-point mask, record+0xc'),
  assertSite(0x0040ac48, 'JNZ', '0x0040acd3', 'a non-null mask takes the second loop'),
];
const sourceOffsetForMode = sabotage === 'source' ? '+0x4' : '+0x8';
const otherOffset = sabotage === 'source' ? '+0x8' : '+0x4';

// ==========================================================================
// 2. A LINEAR-FORM REGISTER MODEL, so memory operands are DERIVED
// ==========================================================================
//
// Values are linear forms over named bases: {bases: {src: 1}, constant: 8} is
// "source array + 8". Any operand this model cannot resolve is reported as
// unclassified rather than skipped, which is what stops a missed store from
// looking like a proof of absence.
const form = (bases = {}, constant = 0) => ({ bases: { ...bases }, constant });
const addForms = (a, b) => {
  if (!a || !b) return null;
  const bases = { ...a.bases };
  for (const [name, weight] of Object.entries(b.bases)) {
    bases[name] = (bases[name] ?? 0) + weight;
    if (bases[name] === 0) delete bases[name];
  }
  return { bases, constant: a.constant + b.constant };
};
const negForm = (a) => (a
  ? { bases: Object.fromEntries(Object.entries(a.bases).map(([n, w]) => [n, -w])), constant: -a.constant }
  : null);
function describeForm(value) {
  if (!value) return null;
  const names = Object.entries(value.bases).filter(([, w]) => w !== 0);
  if (names.length === 0) return `const:${value.constant}`;
  if (names.length === 1 && names[0][1] === 1) {
    return `${names[0][0]}${value.constant >= 0 ? '+' : ''}${value.constant}`;
  }
  return `${names.map(([n, w]) => `${w}*${n}`).join('+')}${value.constant >= 0 ? '+' : ''}${value.constant}`;
}

const REGISTER = /^E(?:AX|BX|CX|DX|SI|DI|BP|SP)$/;
// "EAX + -0x8", "ESI + EAX*0x1", "EBP + 0xc", "0x0041d290", "EDX"
function resolveMemory(text, registers) {
  const inner = /\[([^\]]+)\]/.exec(text);
  if (!inner) return null;
  let total = form();
  for (const rawTerm of inner[1].split('+').map((t) => t.trim())) {
    const scaled = /^(E[A-Z]{2})\*0x([0-9a-f]+)$/.exec(rawTerm);
    if (scaled) {
      if (Number.parseInt(scaled[2], 16) !== 1) return null;
      total = addForms(total, registers.get(scaled[1]));
      continue;
    }
    if (REGISTER.test(rawTerm)) { total = addForms(total, registers.get(rawTerm)); continue; }
    const signedHex = /^(-?)0x([0-9a-f]+)$/.exec(rawTerm);
    if (signedHex) {
      const magnitude = Number.parseInt(signedHex[2], 16);
      total = addForms(total, form({}, signedHex[1] ? -magnitude : magnitude));
      continue;
    }
    return null;
  }
  return total;
}
// The integer instructions that move pointers around. Anything else leaves the
// destination register unknown, which the caller sees as an unclassified form.
// EBP-relative dword spills are tracked too: FUN_0040a6e5 parks the source
// pointer at [EBP-0x14] and reloads it to build the source-minus-destination
// difference, so a model that forgets spills cannot resolve [ECX + EAX*0x1].
function stepIntegers(instruction, registers, locals = new Map()) {
  const { mnemonic, operands } = instruction;
  const pair = /^(E[A-Z]{2}),(.+)$/.exec(operands);
  const spillKey = (text) => {
    const m = /^dword ptr \[EBP \+ (-?)0x([0-9a-f]+)\]$/.exec(text);
    return m ? (m[1] ? -1 : 1) * Number.parseInt(m[2], 16) : null;
  };
  const store = /^dword ptr \[EBP \+ (-?)0x([0-9a-f]+)\],(E[A-Z]{2})$/.exec(operands);
  if (mnemonic === 'MOV' && store) {
    locals.set((store[1] ? -1 : 1) * Number.parseInt(store[2], 16), registers.get(store[3]) ?? null);
    return;
  }
  if (mnemonic === 'MOV' && pair) {
    const key = spillKey(pair[2]);
    if (REGISTER.test(pair[2])) registers.set(pair[1], registers.get(pair[2]) ?? null);
    else if (key !== null && locals.has(key)) registers.set(pair[1], locals.get(key));
    else registers.set(pair[1], null);
    return;
  }
  if (mnemonic === 'LEA' && pair) {
    registers.set(pair[1], resolveMemory(pair[2], registers));
    return;
  }
  if ((mnemonic === 'ADD' || mnemonic === 'SUB') && pair) {
    const rhs = REGISTER.test(pair[2])
      ? registers.get(pair[2])
      : (/^0x([0-9a-f]+)$/.test(pair[2]) ? form({}, Number.parseInt(pair[2].slice(2), 16)) : null);
    const lhs = registers.get(pair[1]);
    registers.set(pair[1], mnemonic === 'ADD' ? addForms(lhs, rhs) : addForms(lhs, negForm(rhs)));
    return;
  }
  if ((mnemonic === 'INC' || mnemonic === 'DEC') && REGISTER.test(operands)) {
    registers.set(operands, addForms(registers.get(operands), form({}, mnemonic === 'INC' ? 1 : -1)));
    return;
  }
  if (mnemonic === 'XOR' && pair && pair[1] === pair[2]) { registers.set(pair[1], form({}, 0)); return; }
  if (pair && REGISTER.test(pair[1])) registers.set(pair[1], null);
}

// ==========================================================================
// 3. AN x87 EMULATOR DECODED FROM THE BYTES
// ==========================================================================
//
// Decoded from the opcode bytes, not from Ghidra's text, because the operand
// order of the reversed forms is exactly what this repository has been burned
// by. The table below is the Intel one, including the DC-form quirk where
// DC E0+i is FSUBR ST(i),ST(0) (ST(i) = ST(0) - ST(i)) and DC E8+i is FSUB.
// The decoded mnemonic is cross-checked against the disassembly's own text, so
// a decoder bug and a stale disassembly both surface as a failure.
const ARITH = ['FADD', 'FMUL', 'FCOM', 'FCOMP', 'FSUB', 'FSUBR', 'FDIV', 'FDIVR'];
function decodeX87(instruction) {
  const b = instruction.bytes;
  if (b.length < 2 || b[0] < 0xd8 || b[0] > 0xdf) return null;
  const op = b[0];
  const modrm = b[1];
  const reg = (modrm >> 3) & 7;
  const rm = modrm & 7;
  if (modrm < 0xc0) {
    // memory form; the width comes from the opcode
    const width = (op === 0xd8 || op === 0xd9 || op === 0xda || op === 0xdb) ? 4 : 8;
    if (op === 0xd8) return { kind: 'mem', mnemonic: ARITH[reg], width: 4 };
    if (op === 0xdc) return { kind: 'mem', mnemonic: ARITH[reg], width: 8 };
    if (op === 0xd9) {
      if (reg === 0) return { kind: 'mem', mnemonic: 'FLD', width: 4 };
      if (reg === 2) return { kind: 'mem', mnemonic: 'FST', width: 4 };
      if (reg === 3) return { kind: 'mem', mnemonic: 'FSTP', width: 4 };
    }
    if (op === 0xdd) {
      if (reg === 0) return { kind: 'mem', mnemonic: 'FLD', width: 8 };
      if (reg === 2) return { kind: 'mem', mnemonic: 'FST', width: 8 };
      if (reg === 3) return { kind: 'mem', mnemonic: 'FSTP', width: 8 };
    }
    if (op === 0xdb && reg === 0) return { kind: 'mem', mnemonic: 'FILD', width: 4 };
    if (op === 0xdf && reg === 0) return { kind: 'mem', mnemonic: 'FILD', width: 2 };
    return { kind: 'mem', mnemonic: 'UNMODELLED', width };
  }
  const index = rm;
  if (op === 0xd9) {
    if (modrm >= 0xc0 && modrm <= 0xc7) return { kind: 'reg', mnemonic: 'FLD', index };
    if (modrm >= 0xc8 && modrm <= 0xcf) return { kind: 'reg', mnemonic: 'FXCH', index };
    if (modrm === 0xe0) return { kind: 'nul', mnemonic: 'FCHS' };
    if (modrm === 0xe1) return { kind: 'nul', mnemonic: 'FABS' };
    if (modrm === 0xfe) return { kind: 'nul', mnemonic: 'FSIN' };
    if (modrm === 0xff) return { kind: 'nul', mnemonic: 'FCOS' };
    if (modrm === 0xe8) return { kind: 'nul', mnemonic: 'FLD1' };
    if (modrm === 0xee) return { kind: 'nul', mnemonic: 'FLDZ' };
  }
  if (op === 0xd8) {
    // D8 C0+i FADD ST0,STi · C8+i FMUL · E0+i FSUB ST0,STi · E8+i FSUBR ST0,STi
    const group = (modrm - 0xc0) >> 3;
    return { kind: 'st0', mnemonic: ARITH[group], index };
  }
  if (op === 0xdc) {
    // DC C0+i FADD STi,ST0 · C8+i FMUL STi,ST0 · E0+i FSUBR STi,ST0 · E8+i FSUB STi,ST0
    const group = (modrm - 0xc0) >> 3;
    const mnemonic = ['FADD', 'FMUL', 'FCOM', 'FCOMP', 'FSUBR', 'FSUB', 'FDIVR', 'FDIV'][group];
    return { kind: 'sti', mnemonic, index };
  }
  if (op === 0xdd) {
    if (modrm >= 0xc0 && modrm <= 0xc7) return { kind: 'reg', mnemonic: 'FFREE', index };
    if (modrm >= 0xd0 && modrm <= 0xd7) return { kind: 'reg', mnemonic: 'FST', index };
    if (modrm >= 0xd8 && modrm <= 0xdf) return { kind: 'reg', mnemonic: 'FSTP', index };
  }
  if (op === 0xde) {
    // DE C1 FADDP · C9 FMULP · E1 FSUBRP ST1,ST0 · E9 FSUBP ST1,ST0
    const group = (modrm - 0xc0) >> 3;
    const mnemonic = ['FADDP', 'FMULP', 'FCOMP', 'FCOMPP', 'FSUBRP', 'FSUBP', 'FDIVRP', 'FDIVP'][group];
    return { kind: 'pop', mnemonic, index };
  }
  if (op === 0xdf && modrm === 0xe0) return { kind: 'nul', mnemonic: 'FNSTSW' };
  return { kind: 'unknown', mnemonic: 'UNMODELLED' };
}
// Cross-check the decoder against the disassembly's own mnemonics over the two
// routines this file emulates. A silent divergence here would poison everything.
const decoderCoverage = { checked: 0, mismatches: [] };
for (const instruction of [...between(0x0040ab71, 0x0040ad69), ...between(0x0040a6e5, 0x0040a84c)]) {
  const decoded = decodeX87(instruction);
  if (!decoded) continue;
  decoderCoverage.checked += 1;
  const printed = instruction.mnemonic;
  const same = decoded.mnemonic === printed
    // Ghidra prints the DC/DE reversed forms without the R, and FST/FSTP ST(i)
    // as plain FSTP; accept only where the base operation agrees.
    || (decoded.mnemonic === 'UNMODELLED');
  if (!same) decoderCoverage.mismatches.push(`${hex(instruction.va)} decoded ${decoded.mnemonic}, printed ${printed}`);
}
if (decoderCoverage.mismatches.length) {
  fail(`x87 decoder disagrees with the disassembly: ${decoderCoverage.mismatches.join('; ')}`);
}

const f32 = Math.fround;
class X87 {
  constructor(memory, loads) {
    this.stack = [];
    this.memory = memory;   // Map key -> number
    this.loads = loads;     // Map key -> number, for read-only inputs
    this.stores = [];       // { site, key, width, value }
    this.reads = [];        // { site, key, width }
    this.unclassified = [];
  }

  push(value) { this.stack.unshift(value); }
  pop() { return this.stack.shift(); }
  st(index) { return this.stack[index]; }
  set(index, value) { this.stack[index] = value; }

  readMemory(key, width, site) {
    this.reads.push({ site, key, width });
    if (this.memory.has(key)) return this.memory.get(key);
    if (this.loads.has(key)) return this.loads.get(key);
    this.unclassified.push(`${site}: read of unmodelled ${key}`);
    return Number.NaN;
  }

  run(instruction, key) {
    const decoded = decodeX87(instruction);
    if (!decoded) return;
    const site = hex(instruction.va);
    const { kind, mnemonic, index, width } = decoded;
    if (kind === 'mem') {
      if (key === null) { this.unclassified.push(`${site}: unresolved memory operand`); return; }
      if (mnemonic === 'FLD') { this.push(this.readMemory(key, width, site)); return; }
      if (mnemonic === 'FILD') { this.push(this.readMemory(key, width, site)); return; }
      if (mnemonic === 'FST' || mnemonic === 'FSTP') {
        const value = width === 4 ? f32(this.st(0)) : this.st(0);
        this.memory.set(key, value);
        this.stores.push({ site, key, width, value });
        if (mnemonic === 'FSTP') this.pop();
        return;
      }
      const operand = this.readMemory(key, width, site);
      const a = this.st(0);
      if (mnemonic === 'FADD') this.set(0, a + operand);
      else if (mnemonic === 'FMUL') this.set(0, a * operand);
      else if (mnemonic === 'FSUB') this.set(0, a - operand);
      else if (mnemonic === 'FSUBR') this.set(0, operand - a);   // mem - ST(0)
      else if (mnemonic === 'FDIV') this.set(0, a / operand);
      else if (mnemonic === 'FDIVR') this.set(0, operand / a);   // mem / ST(0)
      else if (mnemonic === 'FCOM') { /* flags only */ }
      else if (mnemonic === 'FCOMP') this.pop();
      else this.unclassified.push(`${site}: unmodelled ${mnemonic}`);
      return;
    }
    if (kind === 'nul') {
      if (mnemonic === 'FCHS') this.set(0, -this.st(0));
      else if (mnemonic === 'FABS') this.set(0, Math.abs(this.st(0)));
      else if (mnemonic === 'FSIN') this.set(0, Math.sin(this.st(0)));
      else if (mnemonic === 'FCOS') this.set(0, Math.cos(this.st(0)));
      else if (mnemonic === 'FLD1') this.push(1);
      else if (mnemonic === 'FLDZ') this.push(0);
      else if (mnemonic === 'FNSTSW') { /* flags only */ }
      return;
    }
    if (kind === 'reg') {
      if (mnemonic === 'FLD') { this.push(this.st(index)); return; }
      if (mnemonic === 'FXCH') {
        const swap = this.st(0); this.set(0, this.st(index)); this.set(index, swap); return;
      }
      if (mnemonic === 'FST') { this.set(index, this.st(0)); return; }
      if (mnemonic === 'FSTP') { this.set(index, this.st(0)); this.pop(); return; }
      if (mnemonic === 'FFREE') return;
    }
    if (kind === 'st0') {
      const a = this.st(0);
      const b = this.st(index);
      if (mnemonic === 'FADD') this.set(0, a + b);
      else if (mnemonic === 'FMUL') this.set(0, a * b);
      else if (mnemonic === 'FSUB') this.set(0, a - b);
      else if (mnemonic === 'FSUBR') this.set(0, b - a);
      else if (mnemonic === 'FDIV') this.set(0, a / b);
      else if (mnemonic === 'FDIVR') this.set(0, b / a);
      else if (mnemonic === 'FCOM') { /* flags */ }
      else if (mnemonic === 'FCOMP') this.pop();
      return;
    }
    if (kind === 'sti') {
      const a = this.st(index);
      const b = this.st(0);
      if (mnemonic === 'FADD') this.set(index, a + b);
      else if (mnemonic === 'FMUL') this.set(index, a * b);
      else if (mnemonic === 'FSUB') this.set(index, a - b);
      else if (mnemonic === 'FSUBR') this.set(index, b - a);
      else if (mnemonic === 'FDIV') this.set(index, a / b);
      else if (mnemonic === 'FDIVR') this.set(index, b / a);
      return;
    }
    if (kind === 'pop') {
      const a = this.st(1);
      const b = this.st(0);
      if (mnemonic === 'FADDP') this.set(1, a + b);
      else if (mnemonic === 'FMULP') this.set(1, a * b);
      else if (mnemonic === 'FSUBP') this.set(1, a - b);
      else if (mnemonic === 'FSUBRP') this.set(1, b - a);
      else if (mnemonic === 'FDIVP') this.set(1, a / b);
      else if (mnemonic === 'FDIVRP') this.set(1, b / a);
      this.pop();
      return;
    }
    this.unclassified.push(`${site}: unmodelled x87 form`);
  }
}

// Walk a straight-line address range, resolving each memory operand through the
// register model and stepping either the integer model or the FPU.
function walk(ranges, registers, machine, absolute, locals = new Map()) {
  for (const [lo, hi] of ranges) {
    for (const instruction of between(lo, hi)) {
      const decoded = decodeX87(instruction);
      if (decoded && decoded.kind === 'mem') {
        const absoluteMatch = /^(?:float|double|dword|word) ptr \[(0x[0-9a-f]+)\]$/.exec(instruction.operands);
        let key = null;
        if (absoluteMatch) {
          key = `abs:${absoluteMatch[1]}`;
          if (!machine.memory.has(key) && !machine.loads.has(key)) {
            const address = Number.parseInt(absoluteMatch[1], 16);
            const width = decoded.width === 8 ? 'double' : 'float';
            const at = fileOffsetFor(address, decoded.width);
            machine.loads.set(key, width === 'double'
              ? executable.readDoubleLE(at) : executable.readFloatLE(at));
            absolute.add(absoluteMatch[1]);
          }
        } else {
          key = describeForm(resolveMemory(instruction.operands, registers));
        }
        machine.run(instruction, key);
        continue;
      }
      if (decoded) { machine.run(instruction, null); continue; }
      stepIntegers(instruction, registers, locals);
    }
  }
}

// ---- FUN_0040ab71: emulate one point through both loop bodies -------------
const TRANSFORM_PROLOGUE = [[0x0040ab77, 0x0040ac27]];
const TRANSFORM_UNMASKED = [[0x0040ac56, 0x0040acbd]];
const TRANSFORM_MASKED = [[0x0040acdd, 0x0040ad4b]];

function runTransform(angles, point, masked) {
  const registers = new Map();
  registers.set('EBP', form({ ebp: 1 }, 0));
  registers.set('ESI', form({ dst: 1 }, 0));
  registers.set('ECX', form({ src: 1 }, 0));
  registers.set('EAX', null);
  registers.set('EDX', null);
  registers.set('EBX', null);
  registers.set('EDI', null);
  const loads = new Map([
    ['ebp+12', f32(angles[0])],
    ['ebp+16', f32(angles[1])],
    ['ebp+20', f32(angles[2])],
    ['src+0', f32(point[0])],
    ['src+4', f32(point[1])],
    ['src+8', f32(point[2])],
  ]);
  const machine = new X87(new Map(), loads);
  const absolute = new Set();
  walk(TRANSFORM_PROLOGUE, registers, machine, absolute);
  const prologueStores = machine.stores.map((s) => ({ ...s }));
  // 0x0040ac2f-0x0040ac40 dereferences the mesh: ECX becomes the source array
  // (which array is the whole question, and is asserted separately above), ESI
  // the destination. The model cannot follow a dereference, so it is seeded here
  // and the loads that justify the seeding are assertSite-d.
  registers.set('ECX', form({ src: 1 }, 0));
  registers.set('ESI', form({ dst: 1 }, 0));
  registers.set('EAX', null);
  registers.set('EDX', null);
  registers.set('EBX', null);
  registers.set('EDI', null);
  machine.stores = [];
  machine.reads = [];
  walk(masked ? TRANSFORM_MASKED : TRANSFORM_UNMASKED, registers, machine, absolute);
  return { machine, prologueStores, absolute };
}

// The named locals FUN_0040ab71 keeps, with the site that writes each. Derived:
// every `float ptr [EBP...]` store in the prologue is listed by the emulator, so
// this table is checked against it rather than trusted.
const PROLOGUE_SLOTS = [
  { site: '0x0040ab90', key: 'ebp-4', role: 'cosB', float32: true },
  { site: '0x0040ab98', key: 'ebp+16', role: 'sinB (overwrites angle 2)', float32: true },
  { site: '0x0040aba0', key: 'ebp+12', role: 'cosC (overwrites angle 1)', float32: true },
  { site: '0x0040abad', key: 'ebp+20', role: 'm00 = cosA*cosB (overwrites angle 3)', float32: true },
  { site: '0x0040abb5', key: 'ebp-8', role: 'm01 = sinA*cosB', float32: true },
  { site: '0x0040abc8', key: 'ebp-12', role: 'm10 = sinB*sinC*cosA + cosC*sinA', float32: true },
  { site: '0x0040abd4', key: 'ebp-16', role: 'm11 = sinA*sinB*sinC - cosA*cosC', float32: true },
  { site: '0x0040abde', key: 'ebp-24', role: 'm12 = -(sinC*cosB)', float32: true },
  { site: '0x0040abf1', key: 'ebp-20', role: 'm20 = sinA*sinC - cosA*cosC*sinB', float32: true },
  { site: '0x0040ac14', key: 'ebp+12', role: 'c0 = m01*m00 (Karatsuba correction, row 0)', float32: true },
  { site: '0x0040ac1d', key: 'ebp-4', role: 'c1 = m11*m10 (Karatsuba correction, row 1)', float32: true },
  { site: '0x0040ac25', key: 'ebp-28', role: 'c2 = m21*m20 (Karatsuba correction, row 2)', float32: true },
];

let sample = runTransform([0.4, -0.9, 1.7], [11.5, -3.25, 480], false);
{
  const seen = sample.prologueStores.map((s) => `${s.site}:${s.key}`);
  const want = PROLOGUE_SLOTS.map((s) => `${s.site}:${s.key}`);
  if (seen.join(',') !== want.join(',')) {
    fail(`FUN_0040ab71 prologue stores are ${seen.join(',')}, expected ${want.join(',')}`);
  }
  if (sample.prologueStores.some((s) => s.width !== 4)) {
    fail('a FUN_0040ab71 prologue local is not stored through a float ptr');
  }
}

// m21 (the third row's y coefficient) and m22 (its z coefficient) are the two
// matrix elements that are NEVER stored to memory: they live in the x87 stack
// for the whole loop. That is the precision boundary a port has to respect.
const REGISTER_RESIDENT = [
  { element: 'm21', expression: '-(cosA*sinC) - sinA*sinB*cosC',
    computedAt: '0x0040abfe', keptIn: 'ST after FSTP ST4 at 0x0040ac00', float32: false },
  { element: 'm22', expression: 'cosC*cosB',
    computedAt: '0x0040ac0b', keptIn: 'ST0 across the whole point loop', float32: false },
];

function matrixFor(angles) {
  const [rawA, rawB, rawC] = angles.map(f32);
  const cosA = Math.cos(rawA);
  const sinA = Math.sin(rawA);
  const cosB = f32(Math.cos(rawB));
  const sinB = f32(Math.sin(rawB));
  const cosC = f32(Math.cos(rawC));
  const sinC = Math.sin(rawC);
  const m00 = f32(cosB * cosA);
  const m01 = f32(cosB * sinA);
  const m02 = sinB;
  const m10 = f32(sinB * sinC * cosA + cosC * sinA);
  const m11 = f32(sinB * sinC * sinA - cosC * cosA);
  const m12 = f32(-(sinC * cosB));
  const m20 = f32(sinA * sinC - cosA * cosC * sinB);
  const m21 = -(sinC * cosA) - cosC * sinB * sinA;   // never rounded
  const m22 = cosC * cosB;                            // never rounded
  return {
    m00, m01, m02, m10, m11, m12, m20, m21, m22,
    c0: f32(m01 * m00), c1: f32(m11 * m10), c2: f32(m21 * m20),
  };
}
function karatsuba(angles, point) {
  const m = matrixFor(angles);
  const [x, y, z] = point.map(f32);
  const xy = y * x;
  return [
    f32(((y + m.m00) * (x + m.m01) + z * m.m02) - (xy + m.c0)),
    f32(((y + m.m10) * (x + m.m11) + z * m.m12) - (xy + m.c1)),
    f32(((y + m.m20) * (x + m.m21) + z * m.m22) - (xy + m.c2)),
  ];
}
function dotProduct(angles, point) {
  const m = matrixFor(angles);
  const [x, y, z] = point.map(f32);
  return [
    f32(x * m.m00 + y * m.m01 + z * m.m02),
    f32(x * m.m10 + y * m.m11 + z * m.m12),
    f32(x * m.m20 + y * m.m21 + z * m.m22),
  ];
}

// A deterministic sample of angles and points: a xorshift so the run is
// reproducible and the committed JSON is stable.
let rngState = 0x1d06f00d;
function nextRandom() {
  rngState ^= rngState << 13; rngState >>>= 0;
  rngState ^= rngState >>> 17;
  rngState ^= rngState << 5; rngState >>>= 0;
  return rngState / 4294967296;
}
const SAMPLES = 512;
const emulated = { unmasked: 0, masked: 0, agree: 0 };
let karatsubaExact = 0;
let dotExact = 0;
const writeKeys = new Set();
const readKeys = new Set();
let unclassified = [];
for (let trial = 0; trial < SAMPLES; trial += 1) {
  const angles = [nextRandom() * 6 - 3, nextRandom() * 6 - 3, nextRandom() * 6 - 3];
  const point = [nextRandom() * 120 - 60, nextRandom() * 120 - 60, nextRandom() * 1000 - 500];
  const plain = runTransform(angles, point, false);
  const withMask = runTransform(angles, point, true);
  const plainOut = plain.machine.stores.map((s) => s.value);
  const maskOut = withMask.machine.stores.map((s) => s.value);
  for (const store of plain.machine.stores) writeKeys.add(`${store.site}->${store.key}/${store.width}`);
  for (const read of plain.machine.reads) readKeys.add(`${read.site}<-${read.key}/${read.width}`);
  unclassified = unclassified.concat(plain.machine.unclassified, withMask.machine.unclassified);
  if (plainOut.length === 3) emulated.unmasked += 1;
  if (maskOut.length === 3) emulated.masked += 1;
  if (plainOut.length === 3 && maskOut.length === 3
    && plainOut.every((v, i) => Object.is(v, maskOut[i]))) emulated.agree += 1;
  const k = karatsuba(angles, point);
  const d = dotProduct(angles, point);
  if (plainOut.length === 3 && plainOut.every((v, i) => Object.is(v, k[i]))) karatsubaExact += 1;
  if (plainOut.length === 3 && plainOut.every((v, i) => Object.is(v, d[i]))) dotExact += 1;
}
if (unclassified.length) fail(`unclassified operands in FUN_0040ab71: ${[...new Set(unclassified)].join('; ')}`);
if (emulated.unmasked !== SAMPLES || emulated.masked !== SAMPLES) {
  fail(`each loop body must write exactly three components per point (${emulated.unmasked}/${emulated.masked} of ${SAMPLES})`);
}
if (emulated.agree !== SAMPLES) {
  fail(`the masked and unmasked bodies disagree on ${SAMPLES - emulated.agree} of ${SAMPLES} points`);
}
if (karatsubaExact !== SAMPLES) {
  fail(`the Karatsuba closed form matches the instruction stream on only ${karatsubaExact} of ${SAMPLES} points`);
}
const dotExactClaim = sabotage === 'karatsuba' ? SAMPLES : dotExact;
if (dotExactClaim === SAMPLES) {
  fail('the naive dot product is claimed bit-equal to the instruction stream; it is not');
}
const derivedWrites = [...writeKeys].sort();
const derivedReads = [...readKeys].sort();
{
  const dstWrites = derivedWrites.filter((k) => /->dst[+-]/.test(k));
  if (dstWrites.length !== 3) fail(`FUN_0040ab71 writes ${dstWrites.length} destination components, expected 3`);
  const dstReads = derivedReads.filter((k) => /<-dst[+-]/.test(k));
  if (dstReads.length !== 0) fail(`FUN_0040ab71 reads the destination at ${dstReads.join(', ')}`);
}

// ==========================================================================
// 4. FUN_0040a6e5 — what Section 06 calls one instruction earlier
// ==========================================================================
//
// Only the ADDRESSES are recovered here, never the arithmetic: this unit has to
// answer "is the destination regenerated", and that is a read/write question.
const regenSites = [
  assertSite(0x00403030, 'CALL', '0x0040a6e5', 'Section 06 calls it immediately before the transform'),
  assertSite(0x0040a6eb, 'MOV', 'ECX,dword ptr [EBP + 0x8]', 'argument 1 is the record'),
  assertSite(0x0040a6f0, 'MOV', 'EAX,dword ptr [ECX]', 'point count, record+0x0'),
  assertSite(0x0040a6f2, 'MOV', 'ESI,dword ptr [ECX + 0x4]', 'SOURCE array, record+0x4'),
  assertSite(0x0040a6f5, 'MOV', 'EBX,dword ptr [ECX + 0x8]', 'DESTINATION array, record+0x8'),
  assertSite(0x0040a704, 'PUSH', '0x9', 'nine points per group'),
  assertSite(0x0040a706, 'ADD', 'EAX,0x8', 'count + 8, so the division rounds up'),
  assertSite(0x0040a70f, 'DIV', 'ECX', 'groups = (count + 8) / 9, unsigned'),
  assertSite(0x0040a744, 'PUSH', '0x9', 'the inner loop is nine iterations'),
  assertSite(0x0040a82b, 'DEC', 'EDX', 'inner counter'),
  assertSite(0x0040a833, 'JNZ', '0x0040a7f1', 'the per-point loop'),
  assertSite(0x0040a835, 'DEC', 'dword ptr [EBP + -0x10]', 'outer counter'),
  assertSite(0x0040a83c, 'JNZ', '0x0040a726', 'the per-group loop'),
];

function analyseRegeneration() {
  const registers = new Map();
  registers.set('EBP', form({ ebp: 1 }, 0));
  registers.set('ECX', form({ record: 1 }, 0));
  const machine = new X87(new Map(), new Map());
  const absolute = new Set();
  // Seed the two array pointers the way the three loads at 0x0040a6f0-f5 do;
  // the model cannot follow a dereference, so it is told what those loads mean
  // and the loads themselves are asserted above.
  const reads = [];
  const writes = [];
  const unresolved = [];
  const locals = new Map();
  registers.set('EAX', null);
  registers.set('ESI', form({ src: 1 }, 0));
  registers.set('EBX', form({ dst: 1 }, 0));
  for (const instruction of between(0x0040a6f8, 0x0040a84c)) {
    const decoded = decodeX87(instruction);
    if (decoded && decoded.kind === 'mem') {
      const absoluteMatch = /\[(0x[0-9a-f]+)\]/.exec(instruction.operands);
      let key;
      if (absoluteMatch) { key = `abs:${absoluteMatch[1]}`; absolute.add(absoluteMatch[1]); }
      else key = describeForm(resolveMemory(instruction.operands, registers));
      if (key === null) { unresolved.push(hex(instruction.va)); continue; }
      const record = { site: hex(instruction.va), key, width: decoded.width };
      if (decoded.mnemonic === 'FST' || decoded.mnemonic === 'FSTP') writes.push(record);
      else reads.push(record);
      continue;
    }
    if (decoded) continue;
    // _ftol pops ST0 and returns an int; it moves no pointer.
    if (instruction.mnemonic === 'CALL') { registers.set('EAX', null); continue; }
    stepIntegers(instruction, registers, locals);
  }
  // The classification above is by BASE, and it only generalises from the first
  // iteration to all of them if the loops move their pointers by constants. So
  // the induction registers are required to still carry exactly one base with
  // weight 1 at the end of the walk: a re-based pointer would show up here.
  const induction = ['EAX', 'ESI', 'EDX', 'EDI'].map((name) => {
    const value = registers.get(name);
    const bases = value ? Object.entries(value.bases).filter(([, w]) => w !== 0) : [];
    return { register: name, form: describeForm(value), singleBase: bases.length <= 1 };
  });
  return { reads, writes, unresolved, induction, absolute: [...absolute].sort() };
}
const regeneration = analyseRegeneration();
if (regeneration.unresolved.length) {
  fail(`FUN_0040a6e5 has unresolved memory operands at ${regeneration.unresolved.join(', ')}`);
}
const destinationWrites = regeneration.writes.filter((w) => /^dst[+-]/.test(w.key));
const destinationReads = regeneration.reads.filter((r) => /^dst[+-]/.test(r.key));
const sourceReads = regeneration.reads.filter((r) => /^src[+-]/.test(r.key));
if (sabotage === 'regen') destinationWrites.pop();
const writtenComponents = [...new Set(destinationWrites.map((w) => w.key))].sort();
if (writtenComponents.length !== 3) {
  fail(`FUN_0040a6e5 writes ${writtenComponents.length} destination components (${writtenComponents.join(', ')}), expected dst+0, dst+4, dst+8`);
}
if (destinationReads.length !== 0) {
  fail(`FUN_0040a6e5 READS the destination at ${destinationReads.map((r) => `${r.site} ${r.key}`).join(', ')} — accumulation would then be possible`);
}
if (sourceReads.length === 0) fail('FUN_0040a6e5 never reads the source array');
for (const entry of regeneration.induction) {
  if (!entry.singleBase) {
    fail(`FUN_0040a6e5's ${entry.register} ends as ${entry.form}: the per-iteration `
      + 'classification does not generalise');
  }
}

// The mesh the section transforms, identified by point count.
const meshHeader = (() => {
  if (meshBytes.toString('latin1', 0, 4) !== 'MOB:') { fail('cones3.mob has no MOB: header'); return null; }
  if (meshBytes.toString('latin1', 8, 12) !== 'PNTS') { fail('cones3.mob does not start with PNTS'); return null; }
  return { pointCount: meshBytes.readUInt32LE(12) };
})();
const pointCount = meshHeader ? meshHeader.pointCount : 0;
const groups = Math.floor((pointCount + 8) / 9);
const pointsWritten = groups * 9;
if (pointsWritten < pointCount) {
  fail(`the group loop writes ${pointsWritten} points but the mesh has ${pointCount}`);
}

// ==========================================================================
// 5. THE SECTION FRAME — where `v` comes from
// ==========================================================================
//
// [ESP + d] names a different slot at every address, so both the mode writes and
// the `v` read are resolved against a model of ESP measured from Section 06's
// entry at 0x00402ec2. Calls do NOT pop their arguments here: the compiler defers
// the cleanup, which is also how FUN_0040a6e5 receives a pointer nothing pushes
// for it. Both facts are checked, not assumed: the walk asserts ESP is back to
// zero at 0x00402fbe (the join of the fade branch) and the argument the call at
// 0x00403030 reads is required to be the value written to mesh+0x00.
const SECTION_LO = 0x00402ec2;
const SECTION_HI = 0x00403080;
function walkSectionFrame() {
  let esp = 0;
  const slotValue = new Map();      // frame slot -> symbol
  const slotWrites = new Map();     // frame slot -> [{ site, symbol }]
  const registers = new Map();
  const calls = [];
  const note = (slot, site, symbol) => {
    slotValue.set(slot, symbol);
    if (!slotWrites.has(slot)) slotWrites.set(slot, []);
    slotWrites.get(slot).push({ site: hex(site), symbol });
  };
  const espChecks = [];
  for (const instruction of between(SECTION_LO, SECTION_HI)) {
    const { va, mnemonic, operands } = instruction;
    if (va === 0x00402f51 || va === 0x00402fbe) espChecks.push({ site: hex(va), esp });
    const memory = /^(?:dword ptr |float ptr |double ptr )?\[ESP \+ (-?)0x([0-9a-f]+)\]/.exec(operands);
    const slotOf = (m) => esp + (m[1] ? -1 : 1) * Number.parseInt(m[2], 16);
    if (mnemonic === 'PUSH') {
      esp -= 4;
      note(esp, va, REGISTER.test(operands) ? (registers.get(operands) ?? `reg:${operands}`) : `imm:${operands}`);
      continue;
    }
    if (mnemonic === 'POP') { esp += 4; continue; }
    if (mnemonic === 'ADD' && /^ESP,0x([0-9a-f]+)$/.test(operands)) {
      esp += Number.parseInt(operands.slice(6), 16); continue;
    }
    if (mnemonic === 'SUB' && /^ESP,0x([0-9a-f]+)$/.test(operands)) {
      esp -= Number.parseInt(operands.slice(6), 16); continue;
    }
    if (mnemonic === 'CALL') {
      const target = operands;
      const args = [];
      for (let index = 0; index < 5; index += 1) args.push(slotValue.get(esp + index * 4) ?? null);
      calls.push({ site: hex(va), target, argument0Slot: esp, argument0: args[0], arguments: args });
      registers.set('EAX', `ret:${target}`);
      continue;
    }
    const storeImmediate = /^dword ptr \[ESP \+ (-?)0x([0-9a-f]+)\],(0x[0-9a-f]+)$/.exec(operands);
    if (mnemonic === 'MOV' && storeImmediate) {
      note(slotOf(storeImmediate), va, `imm:${storeImmediate[3]}`);
      continue;
    }
    const storeRegister = /^dword ptr \[ESP \+ (-?)0x([0-9a-f]+)\],(E[A-Z]{2})$/.exec(operands);
    if (mnemonic === 'MOV' && storeRegister) {
      note(slotOf(storeRegister), va, registers.get(storeRegister[3]) ?? `reg:${storeRegister[3]}`);
      continue;
    }
    const loadRegister = /^(E[A-Z]{2}),dword ptr \[ESP \+ (-?)0x([0-9a-f]+)\]$/.exec(operands);
    if (mnemonic === 'MOV' && loadRegister) {
      const slot = esp + (loadRegister[2] ? -1 : 1) * Number.parseInt(loadRegister[3], 16);
      registers.set(loadRegister[1], slotValue.get(slot) ?? `slot:${slot}`);
      registers.set(`${loadRegister[1]}@slot`, slot);
      continue;
    }
    const leaSlot = /^(E[A-Z]{2}),\[ESP \+ (-?)0x([0-9a-f]+)\]$/.exec(operands);
    if (mnemonic === 'LEA' && leaSlot) {
      const slot = esp + (leaSlot[2] ? -1 : 1) * Number.parseInt(leaSlot[3], 16);
      registers.set(leaSlot[1], `&slot:${slot}`);
      continue;
    }
    if ((mnemonic === 'FST' || mnemonic === 'FSTP') && operands === 'float ptr [ESP]') {
      note(esp, va, `f32@${hex(va)}`); continue;
    }
    const fpuStore = /^(FSTP?) float ptr \[ESP \+ (-?)0x([0-9a-f]+)\]$/.exec(`${mnemonic} ${operands}`);
    if (fpuStore) { note(slotOf([null, fpuStore[2], fpuStore[3]].slice(0)), va, `f32@${hex(va)}`); continue; }
    const fpuLoadPair = /^(FLD|FMUL|FADD|FSUB|FSUBR) float ptr \[ESP \+ (-?)0x([0-9a-f]+)\]$/
      .exec(`${mnemonic} ${operands}`);
    if (fpuLoadPair) {
      registers.set('@lastFpuSlot', esp + (fpuLoadPair[2] ? -1 : 1) * Number.parseInt(fpuLoadPair[3], 16));
      continue;
    }
    const anyMove = /^(E[A-Z]{2}),(.+)$/.exec(operands);
    if ((mnemonic === 'MOV' || mnemonic === 'LEA') && anyMove) {
      // Anything this model does not understand makes the register UNKNOWN
      // rather than stale; a stale pointer is how a frame model invents a fact.
      registers.set(anyMove[1], /^(E[A-Z]{2})$/.test(anyMove[2])
        ? (registers.get(anyMove[2]) ?? null) : null);
    }
  }
  return { slotValue, slotWrites, calls, espChecks };
}
const frame = walkSectionFrame();
for (const point of frame.espChecks) {
  if (point.esp !== 0) fail(`ESP is ${point.esp} at ${point.site}, expected 0 — the frame model is wrong`);
}

// ENTRY ONCE, LOOP MANY. 0x00402bcb enters Section 06 at 0x00402ec2; the frame
// loop is closed by the JLE at 0x004033b2, which jumps to 0x00402f51 — PAST the
// preamble. So everything between 0x00402ec2 and the clock call runs exactly
// once per section entry. Reading it as per-frame code makes the frame intensity
// at 0x00402f41 unable to decay and makes `v` look permanently zero.
const loopSites = [
  assertSite(0x00402bcb, 'JG', '0x00402ec2', 'section 05 falls into section 06 HERE'),
  assertSite(0x004033ac, 'ADD', 'ESP,0x2c', 'the per-frame deferred cleanup'),
  assertSite(0x004033b2, 'JLE', '0x00402f51', 'the frame loop closes past the preamble'),
];
const LOOP_TOP = 0x00402f51;
const entryOnlyWrites = [0x00402f0d, 0x00402f29, 0x00402f39, 0x00402f41]
  .map((va) => ({ site: hex(va), runsOncePerSectionEntry: va < LOOP_TOP }));
if (entryOnlyWrites.some((w) => !w.runsOncePerSectionEntry)) {
  fail('a write this file calls entry-only is inside the frame loop');
}

// The mesh base: the LEA at 0x00403043 that becomes FUN_0040ab71's argument 1.
const transformCall = frame.calls.find((c) => c.site === '0x00403051');
if (!transformCall || !/^&slot:(-?\d+)$/.test(String(transformCall.argument0))) {
  fail('the argument to FUN_0040ab71 at 0x00403051 is not a frame address');
}
const meshBase = transformCall && /^&slot:(-?\d+)$/.test(String(transformCall.argument0))
  ? Number.parseInt(/^&slot:(-?\d+)$/.exec(String(transformCall.argument0))[1], 10)
  : null;
// The mode slot must land exactly on mesh+0x1c, which independently confirms the base.
const modeSlot = meshBase === null ? null : meshBase + 0x1c;
const modeWrites = (frame.slotWrites.get(modeSlot) ?? []).map((w) => `${w.site}=${w.symbol}`);
if (modeWrites.join(',') !== '0x00402f29=imm:0x9,0x00403049=imm:0x0,0x0040305a=imm:0x9') {
  fail(`mesh+0x1c is written ${modeWrites.join(', ')}, expected 9 then 0 then 9`);
}
// `v` — the value squared at 0x00402fd1 — and the slot the FLD names.
const V_READ_SITE = 0x00402fd1;
const vSlot = (() => {
  // Re-walk to the FLD and read the frame slot it names, using the same model.
  let esp = 0;
  for (const instruction of between(SECTION_LO, V_READ_SITE)) {
    if (instruction.va === V_READ_SITE) {
      const m = /^float ptr \[ESP \+ 0x([0-9a-f]+)\]$/.exec(instruction.operands);
      if (!m) { fail('0x00402fd1 does not read an ESP slot'); return null; }
      return esp + Number.parseInt(m[1], 16) + (sabotage === 'vslot' ? 4 : 0);
    }
    if (instruction.mnemonic === 'PUSH') esp -= 4;
    else if (instruction.mnemonic === 'POP') esp += 4;
    else if (instruction.mnemonic === 'ADD' && /^ESP,0x/.test(instruction.operands)) {
      esp += Number.parseInt(instruction.operands.slice(6), 16);
    } else if (instruction.mnemonic === 'SUB' && /^ESP,0x/.test(instruction.operands)) {
      esp -= Number.parseInt(instruction.operands.slice(6), 16);
    }
  }
  return null;
})();
const vWrites = (frame.slotWrites.get(vSlot) ?? [])
  .filter((w) => Number.parseInt(w.site, 16) < V_READ_SITE);
if (vWrites.map((w) => `${w.site}=${w.symbol}`).join(',')
  !== '0x00402f39=imm:0x0,0x00402f88=f32@0x00402f88') {
  fail(`the slot read at 0x00402fd1 is written ${vWrites.map((w) => `${w.site}=${w.symbol}`).join(', ') || '<never>'} `
    + 'before the read; expected 0x00402f39=imm:0x0 then 0x00402f88=f32@0x00402f88');
}

// THE SECOND WRITER IS THE ANSWER. v is zero every frame, and then, only inside
// the branch the effect-row gate at 0x00402f56 opens, it is overwritten with the
// return of FUN_00401040 — a clamped linear ramp whose five arguments are
// immediates on the stack. Reading only the MOV at 0x00402f39 makes `v` look
// like a constant zero and `100.0 - v*v` like dead code; it is the section's
// vertical exit.
const rampSites = [
  assertSite(0x00402f56, 'CMP', 'dword ptr [0x0041f1d0],0x7b0', 'effect row 1968 gates the ramp'),
  assertSite(0x00402f60, 'JLE', '0x00402fbe', 'at or below it, v keeps whatever it holds'),
  assertSite(0x00402f62, 'FLD', 'double ptr [0x0041f1e8]', 'module seconds'),
  assertSite(0x00402f68, 'FMUL', 'double ptr [0x0041e000]', 'times rows per second: showRows'),
  assertSite(0x00402f80, 'FSTP', 'float ptr [ESP]', 'argument 1, rounded to float32'),
  assertSite(0x00402f83, 'CALL', '0x00401040', 'the clamped ramp'),
  assertSite(0x00402f88, 'FSTP', 'float ptr [ESP + 0x5c]', 'the result IS v'),
];
const rampCall = frame.calls.find((c) => c.site === '0x00402f83');
const immediateFloat = (symbol) => {
  const m = /^imm:0x([0-9a-f]+)$/.exec(String(symbol));
  if (!m) return symbol;
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(Number.parseInt(m[1], 16) >>> 0);
  return buffer.readFloatLE(0);
};
const rampArguments = rampCall ? rampCall.arguments.map(immediateFloat) : [];
if (rampArguments.join(',') !== 'f32@0x00402f80,1893,1908,0,30') {
  fail(`FUN_00401040 is called with ${rampArguments.join(', ')}, expected `
    + '(the float32 stored at 0x00402f80, 1893, 1908, 0, 30)');
}
const rampBody = [
  assertSite(0x00401044, 'FCOMP', 'float ptr [ESP + 0x8]', 't against the ramp start'),
  assertSite(0x0040104f, 'FLD', 'float ptr [ESP + 0x10]', 'below the start: the low value'),
  assertSite(0x00401058, 'FCOMP', 'float ptr [ESP + 0xc]', 't against the ramp end'),
  assertSite(0x00401063, 'FLD', 'float ptr [ESP + 0x14]', 'above the end: the high value'),
  assertSite(0x0040106c, 'FSUB', 'float ptr [ESP + 0x8]', 't - start'),
  assertSite(0x00401074, 'FSUB', 'float ptr [ESP + 0x10]', 'high - low'),
  assertSite(0x00401078, 'FMULP', '', ''),
  assertSite(0x0040107e, 'FSUB', 'float ptr [ESP + 0x8]', 'end - start'),
  assertSite(0x00401082, 'FDIVP', '', 'divide, ST(1)/ST(0), not reversed'),
  assertSite(0x00401084, 'FADD', 'float ptr [ESP + 0x10]', '+ low'),
];
const centreY = readTyped(0x0041d2e0, 'float', sabotage === 'centery' ? 200 : 100);
const centreYSites = [
  assertSite(0x00402f0d, 'MOV', 'dword ptr [ESP + 0x20],0x42c80000', 'centerY := 100.0, once on entry'),
  assertSite(0x00402f39, 'MOV', 'dword ptr [ESP + 0x48],0x0', 'and v := 0, once on entry'),
  assertSite(0x00402fd1, 'FLD', 'float ptr [ESP + 0x50]', 'v, the SAME slot'),
  assertSite(0x00402fd5, 'FMUL', 'float ptr [ESP + 0x50]', 'v*v'),
  assertSite(0x00402fde, 'FSUBR', 'float ptr [0x0041d2e0]', 'REVERSED: 100.0 - v*v, not v*v - 100.0'),
  assertSite(0x00402fe4, 'FSTP', 'float ptr [ESP + 0x2c]', 'stored to mesh+0x08'),
];
const centreYSlot = meshBase === null ? null : meshBase + 0x8;
const centreYWrites = (frame.slotWrites.get(centreYSlot) ?? []).map((w) => `${w.site}=${w.symbol}`);
if (centreYWrites.join(',') !== '0x00402f0d=imm:0x42c80000,0x00402fe4=f32@0x00402fe4') {
  fail(`mesh+0x08 is written ${centreYWrites.join(', ')}, expected the 100.0 immediate then the 0x00402fe4 store`);
}

// The record pointer: written to mesh+0x00 at 0x00402ef3, pushed at 0x00402fdd,
// and still on the stack when the call at 0x00403030 reads argument 1.
const recordSlot = meshBase === null ? null : meshBase + 0;
const recordWrites = (frame.slotWrites.get(recordSlot) ?? []).map((w) => `${w.site}=${w.symbol}`);
const regenCall = frame.calls.find((c) => c.site === '0x00403030');
const transformRecordArgument = frame.calls.find((c) => c.site === '0x00403051');
if (recordWrites.length !== 1 || !recordWrites[0].startsWith('0x00402ef3=')) {
  fail(`mesh+0x00 is written ${recordWrites.join(', ') || '<never>'}, expected only 0x00402ef3`);
}
if (!regenCall || regenCall.target !== '0x0040a6e5') fail('no call to FUN_0040a6e5 at 0x00403030');
else if (regenCall.argument0 !== (frame.slotWrites.get(recordSlot) ?? [{}])[0]?.symbol) {
  fail(`FUN_0040a6e5 receives ${regenCall.argument0}, not the value written to mesh+0x00 `
    + `(${(frame.slotWrites.get(recordSlot) ?? [{}])[0]?.symbol})`);
}

// Every call the section makes between the clock and the presentation, so a
// third writer of the destination would have to appear in this list.
const sectionCalls = frame.calls.map((c) => ({
  site: c.site, target: c.target, argument0: c.argument0,
}));

// ==========================================================================
// 6. THE RUNTIME COUNTERFACTUAL, RE-DIFFED
// ==========================================================================
//
// dump-s06-accumulate.sh runs the executable twice — once untouched, once with
// [record+0x8] overwritten with 0x7f7f7f7f immediately before the deformer — and
// commits both. The static derivation says the poison cannot reach the output.
// This re-checks that claim against the committed bytes on every run rather than
// trusting a diff somebody ran once. The dump is committed, so --check REQUIRES
// it: a missing counterfactual is a missing proof, not a softer one. (The code
// still degrades to `present: false` so the extractor can be run before the dump
// exists; that output simply will not match the committed JSON.)
const RUNTIME_DIR = resolve(here, 'runtime', 's06-accumulate');
const ARM_FILES = ['s06-accum-source.f32', 's06-accum-before.f32',
  's06-accum-deformed.f32', 's06-accum-transformed.f32', 's06-accum-calls.f32'];
function readArm(arm) {
  try {
    const layout = readFileSync(resolve(RUNTIME_DIR, arm, 's06-accum-layout.u32'));
    const run = JSON.parse(readFileSync(resolve(RUNTIME_DIR, arm, 'run.json'), 'utf8'));
    const files = new Map(ARM_FILES.map((name) => [name,
      readFileSync(resolve(RUNTIME_DIR, arm, name))]));
    return {
      arm,
      pointCount: layout.readUInt32LE(0),
      events: layout.readUInt32LE(4),
      maskNonNull: layout.readUInt32LE(8),
      poisonRequested: layout.readUInt32LE(12),
      poisonWord: `0x${layout.readUInt32LE(16).toString(16)}`,
      sourceIsNotDestination: layout.readUInt32LE(20),
      bytesPerPoint: layout.readUInt32LE(24),
      poisonVerifiedEvents: layout.readUInt32LE(32),
      exeSha256: run.exeSha256,
      fromEffectRow: run.fromEffectRow ?? 0,
      run,
      files,
    };
  } catch { return null; }
}
// run.json records a sha256 for every file the run produced. Re-check them: a
// dump directory that was written twice, or partially, would otherwise look
// exactly like a dump that was written once.
const RUN_PINS = {
  's06-accum-source.f32': 'sourceSha256',
  's06-accum-before.f32': 'beforeSha256',
  's06-accum-deformed.f32': 'deformedSha256',
  's06-accum-transformed.f32': 'transformedSha256',
  's06-accum-calls.f32': 'callsSha256',
};
function checkArmPins(entry) {
  if (!entry) return;
  for (const [name, key] of Object.entries(RUN_PINS)) {
    const measured = sha256(entry.files.get(name));
    if (entry.run[key] !== measured) {
      fail(`${entry.arm}/${name} hashes ${measured}, run.json pins ${entry.run[key]}`);
    }
  }
}
// Per captured frame the probe records (mode, centerY, angle A, angle B, angle C,
// effect row, tracker order, tracker row) as eight float32s.
function armEvents(entry) {
  const calls = entry.files.get('s06-accum-calls.f32');
  const events = [];
  for (let index = 0; index < entry.events; index += 1) {
    const at = index * 32;
    events.push({
      mode: calls.readFloatLE(at),
      centreY: calls.readFloatLE(at + 4),
      effectRow: calls.readFloatLE(at + 20),
      order: calls.readFloatLE(at + 24),
      row: calls.readFloatLE(at + 28),
    });
  }
  return events;
}
const control = readArm('control');
const poison = readArm('poison');
let runtime = { present: false, why: 'productions/zilog/work/re/runtime/s06-accumulate is absent' };
if (control && poison) {
  const identical = ARM_FILES.filter((name) => control.files.get(name).equals(poison.files.get(name)));
  const differing = ARM_FILES.filter((name) => !identical.includes(name));
  if (sabotage === 'runtime') differing.push('s06-accum-transformed.f32');
  if (differing.length) {
    fail(`the poisoned arm differs from the control arm in ${differing.join(', ')}: `
      + 'the destination array DOES reach the output and the static refutation is wrong');
  }
  if (control.poisonVerifiedEvents !== 0) fail('the control arm poisoned events');
  if (poison.poisonVerifiedEvents !== poison.events) {
    fail(`the poison arm verified ${poison.poisonVerifiedEvents} of ${poison.events} events: `
      + 'an intervention that did not land makes the diff vacuous');
  }
  checkArmPins(control);
  checkArmPins(poison);
  if (control.exeSha256 !== sha256(executable) || poison.exeSha256 !== sha256(executable)) {
    fail('the committed runtime dump was taken from a different executable');
  }
  if (control.pointCount !== pointCount) {
    fail(`the live record holds ${control.pointCount} points, cones3.mob has ${pointCount}`);
  }
  // The strongest identification available: the live source array, byte for byte.
  const payload = meshBytes.subarray(16, 16 + pointCount * 12);
  const sourceMatchesAsset = control.files.get('s06-accum-source.f32').equals(payload);
  if (!sourceMatchesAsset) fail('the live source array is not cones3.mob\'s PNTS payload');
  // before(k+1) == transformed(k): the array PERSISTS across frames, which is why
  // the accumulation reading was reasonable. It just does not MATTER.
  const span = pointCount * 12;
  const before = control.files.get('s06-accum-before.f32');
  const transformed = control.files.get('s06-accum-transformed.f32');
  const carried = [];
  for (let event = 1; event < control.events; event += 1) {
    carried.push(before.subarray(event * span, (event + 1) * span)
      .equals(transformed.subarray((event - 1) * span, event * span)));
  }
  // THE LATE ARM exercises the centerY ramp. Without it, "v becomes the ramp
  // past effect row 1968" is a reading of a branch; with it, the value the
  // executable actually wrote to mesh+0x08 there is on disk.
  const late = readArm('late');
  let lateWindow = null;
  if (late) {
    checkArmPins(late);
    const events = armEvents(late);
    const past = events.filter((e) => e.effectRow > 1968);
    if (!past.length) {
      fail('the late arm captured no frame past effect row 1968 (rows '
        + `${events.map((e) => e.effectRow).join(', ')})`);
    }
    if (past.some((e) => e.centreY === 100)) {
      fail('a late-arm frame past the gate still has centerY 100.0: the ramp did not fire');
    }
    if (events.some((e) => e.mode !== 0)) fail('the transform was not called with mode 0');
    lateWindow = {
      fromEffectRow: late.fromEffectRow,
      poisonVerifiedEvents: late.poisonVerifiedEvents,
      events,
      centreYPastGate: [...new Set(past.map((e) => e.centreY))],
      what: 'mesh+0x08 measured past the effect-row-1968 gate, where the ramp has '
        + 'run. Below the gate every captured frame has centerY exactly 100.0.',
    };
  }
  runtime = {
    present: true,
    producer: 'productions/zilog/work/oracle/dump-s06-accumulate.sh',
    arms: ['control', 'poison'],
    pointCount: control.pointCount,
    events: control.events,
    maskNonNull: control.maskNonNull,
    sourceIsNotDestination: control.sourceIsNotDestination,
    poisonWord: poison.poisonWord,
    poisonVerifiedEvents: { control: control.poisonVerifiedEvents, poison: poison.poisonVerifiedEvents },
    identicalUnderPoison: identical,
    sourceMatchesAsset,
    destinationPersistsBetweenFrames: carried.every(Boolean),
    controlEvents: armEvents(control),
    late: lateWindow,
    what: 'the transformed array is carried from frame to frame — before(k+1) is '
      + 'byte-identical to transformed(k) — and overwriting it with 0x7f7f7f7f '
      + 'before the deformer changes NOTHING downstream. Persistence without '
      + 'dependence: the reading was reasonable and it is still wrong.',
  };
}

// ==========================================================================
// 7. EMIT
// ==========================================================================
if (failures.length) {
  console.error(`s06-accumulate evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(executable),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(disassembly) },
  mesh: {
    path: 'productions/zilog/work/unpacked/data/3d/cones3.mob',
    sha256: sha256(meshBytes),
    pointCount,
  },
  functions: {
    transform: { name: 'FUN_0040ab71', range: ['0x0040ab71', '0x0040ad69'] },
    regenerate: { name: 'FUN_0040a6e5', range: ['0x0040a6e5', '0x0040a84c'] },
    sectionRange: { name: 'FUN_00401170 section 06', range: [hex(SECTION_LO), hex(SECTION_HI)] },
  },
  recordLayout: {
    '+0x0': 'point count',
    '+0x4': 'source vertex array, 3 x float32 per point',
    '+0x8': 'transformed vertex array, 3 x float32 per point',
    '+0xc': 'per-point mask byte array, or null',
    reachedThrough: 'mesh+0x00 holds the record pointer',
  },
  modeBranch: {
    sites: modeSites,
    flagsPreservedBetween: ['0x0040ab84', '0x0040ac28'],
    instructionsScanned: flagWindow.length,
    source: { 0: sourceOffsetForMode, 2: sourceOffsetForMode, default: otherOffset },
    destination: '+0x8',
    consequence: 'modes 0 and 2 transform the array in place; every other mode '
      + 'reads the pristine source at +0x4',
  },
  transform: {
    prologueLocals: PROLOGUE_SLOTS,
    registerResident: REGISTER_RESIDENT,
    matrix: {
      row0: ['cosA*cosB', 'sinA*cosB', 'sinB'],
      row1: ['sinB*sinC*cosA + cosC*sinA', 'sinA*sinB*sinC - cosA*cosC', '-(sinC*cosB)'],
      row2: ['sinA*sinC - cosA*cosC*sinB', '-(cosA*sinC) - sinA*sinB*cosC', 'cosC*cosB'],
      angles: { A: 'argument 2, EBP+0xc', B: 'argument 3, EBP+0x10', C: 'argument 4, EBP+0x14' },
    },
    perComponentForm: '((y + p)*(x + q) + z*r) - (x*y + p*q), with p the x '
      + 'coefficient, q the y coefficient and r the z coefficient of the row',
    formEquivalence: {
      samples: SAMPLES,
      karatsubaBitExact: karatsubaExact,
      dotProductBitExact: dotExact,
      what: 'the closed form must be evaluated in the instruction stream\'s own '
        + 'order; a dot product is algebraically identical and numerically is not',
    },
    loopBodies: {
      unmasked: { range: ['0x0040ac56', '0x0040acbd'], agreedSamples: emulated.unmasked },
      masked: { range: ['0x0040acdd', '0x0040ad4b'], agreedSamples: emulated.masked },
      identicalResults: emulated.agree === SAMPLES,
    },
    destinationWrites: derivedWrites,
    memoryReads: derivedReads,
  },
  regeneration: {
    sites: regenSites,
    calledAt: '0x00403030',
    argument: 'the record pointer, the value mesh+0x00 was given at 0x00402ef3',
    writes: destinationWrites.map((w) => ({ site: w.site, target: w.key })),
    reads: regeneration.reads.map((r) => ({ site: r.site, target: r.key })),
    destinationReads: destinationReads.length,
    inductionRegisters: regeneration.induction,
    coverage: {
      groups: `(count + 8) / 9 = ${groups} for ${pointCount} points`,
      pointsWritten,
      componentsPerPoint: writtenComponents,
      complete: pointsWritten >= pointCount,
    },
    consequence: 'the destination array is fully rewritten from the source and '
      + 'the clock before every transform, so the mode-0 in-place transform '
      + 'composes with nothing across frames',
  },
  runtime,
  sectionFrame: {
    origin: 'ESP at 0x00402ec2',
    entryPreamble: { range: ['0x00402ec2', '0x00402f4b'], runsOncePerSectionEntry: true },
    frameLoop: { range: [hex(LOOP_TOP), '0x004033b2'], sites: loopSites },
    entryOnlyWrites,
    meshBaseSlot: meshBase,
    modeSlot: `mesh+0x1c (frame slot ${modeSlot})`,
    modeWrites,
    centreY: {
      sites: centreYSites,
      constant: centreY,
      vSlot: `frame slot ${vSlot}`,
      vWrittenBy: vWrites.map((w) => `${w.site}=${w.symbol}`),
      v: {
        gate: 'effect row [0x0041f1d0] > 1968 (0x7b0)',
        belowGate: 0,
        belowGateWhy: 'the slot is zeroed ONCE, at 0x00402f39 in the entry preamble, '
          + 'and nothing inside the frame loop rewrites it until the gate opens',
        aboveGate: 'FUN_00401040(G, 1893.0, 1908.0, 0.0, 30.0)',
        ramp: {
          sites: rampSites,
          body: rampBody,
          arguments: rampArguments,
          form: 't <= 1893 -> 0; t >= 1908 -> 30; otherwise '
            + '((t - 1893) * (30 - 0)) / (1908 - 1893) + 0',
          clock: 'G = moduleSeconds [0x0041f1e8] * rowsPerSecond [0x0041e000], the '
            + 'ABSOLUTE show row of clock-T-evidence.json, rounded to float32 by '
            + 'the FSTP at 0x00402f80 — not T, which the camera angles use',
        },
      },
      value: 'mesh+0x08 = 100.0 - v*v: the constant 100.0 while the gate is shut, '
        + 'and 100.0 minus the square of the ramp once it opens',
      measured: runtime.present && runtime.late
        ? `centerY = ${runtime.late.centreYPastGate.join(', ')} past effect row 1968, `
          + 'and exactly 100.0 below it'
        : 'not measured: the late arm of the runtime dump is absent',
    },
    recordPointer: { slot: recordSlot, writtenBy: recordWrites },
    calls: sectionCalls,
  },
  note: 'PIPELINE.md names accumulation as Section 06\'s remaining U and as the '
    + 'likely cause of its score. The mode-0 source/destination aliasing is real '
    + 'and is re-derived here, but it is NOT accumulation: FUN_0040a6e5, called '
    + 'one instruction earlier with the same record, rewrites all three '
    + 'components of all ' + pointsWritten + ' points of [record+0x8] from '
    + '[record+0x4] and the clock, and reads no destination address at all. What '
    + 'the port is missing is that routine, not a persistent buffer. Separately, '
    + 'v in `100.0 - v*v` is one frame slot with TWO writers: the zero written '
    + 'ONCE by the entry preamble at 0x00402f39, and, inside the effect-row-1968 '
    + 'gate, the clamped ramp FUN_00401040(G, 1893, 1908, 0, 30) at 0x00402f88. '
    + 'centerY is therefore 100.0 for the body of the section and dives as the '
    + 'square of that ramp at its end.',
  unresolved: [
    {
      what: 'FUN_0040a6e5\'s arithmetic: the per-group ftol of (src.z - 500.0) at '
        + '0x0040a726-0x0040a72f, the eight time-driven scalars, and the '
        + 'per-point reconstruction at 0x0040a7f1-0x0040a830.',
      why: 'this unit answers whether the destination is regenerated, not what it '
        + 'is regenerated INTO. Recovering the formula is a separate obligation '
        + 'with its own x87 operand-order and f32-boundary work.',
      nextProbe: 'an extractor modelled on extract-mesh-deformer-evidence.mjs over '
        + '0x0040a6e5-0x0040a84c, plus a runtime dump of [record+0x8] after the '
        + 'call to compare against it point by point.',
    },
    {
      what: 'whether [record+0xc] (the per-point mask) is null for this record.',
      why: 'a non-null mask sends FUN_0040ab71 down the second loop at 0x0040acd3, '
        + 'which skips masked-out points and leaves them holding the deformer\'s '
        + 'untransformed output. Both bodies compute the same formula (measured '
        + 'above), so this changes WHICH points move, not how. The DISASSEMBLY '
        + 'cannot settle it; the pointer is filled by the loader.',
      resolvedBy: runtime.present
        ? `the committed dump: maskNonNull = ${runtime.maskNonNull}, so the unmasked `
          + 'body at 0x0040ac4e is the one that runs'
        : null,
      nextProbe: 'productions/zilog/work/oracle/dump-s06-accumulate.sh reports '
        + '[record+0xc] in its layout record.',
    },
    {
      what: 'the identity of the record as cones3.mob.',
      why: 'the point count is read from the asset here, not derived from the root\'s '
        + 'asset slot for [ESP+0x7c] at 0x00402ec6, which this extractor does not '
        + 'normalise.',
      resolvedBy: runtime.present
        ? 'the committed dump: the live source array is byte-identical to '
          + 'cones3.mob\'s PNTS payload'
        : null,
      nextProbe: 'the runtime dump records [record+0x0] and the source array, which '
        + 'can be compared byte for byte against cones3.mob\'s PNTS payload.',
    },
    {
      what: 'whether removing the accumulation hypothesis and adding the deformer '
        + 'accounts for the measured median of 0.5015.',
      why: 'the projection singularity at z = -420 (PIPELINE.md) was reasoned about '
        + 'for UNDEFORMED z in [-500, +500]; the deformer rewrites z, so the '
        + 'singularity analysis has to be redone against deformed geometry.',
      nextProbe: 'once FUN_0040a6e5 is recovered, re-run '
        + 'productions/zilog/work/verify/section06-fidelity-check.mjs and compare '
        + 'the median against the floor in its header.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  let committed = null;
  try { committed = readFileSync(outputPath, 'utf8'); } catch { committed = null; }
  if (committed !== serialized) {
    console.error(`${outputPath} is stale; regenerate it first`);
    process.exit(1);
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log(`mode branch: source ${sourceOffsetForMode} for modes 0/2, ${otherOffset} otherwise, `
  + `destination +0x8; ${flagWindow.length} EFLAGS-preserving instructions scanned`);
console.log(`transform: ${karatsubaExact}/${SAMPLES} points bit-exact against the Karatsuba form, `
  + `${dotExact}/${SAMPLES} against a dot product; masked and unmasked bodies agree on ${emulated.agree}`);
console.log(`regeneration: ${writtenComponents.join(', ')} written for ${pointsWritten} points, `
  + `${destinationReads.length} destination reads, ${sourceReads.length} source reads`);
console.log(runtime.present
  ? `runtime: ${runtime.events} events of ${runtime.pointCount} points, poison verified on `
    + `${runtime.poisonVerifiedEvents.poison}, ${runtime.identicalUnderPoison.length} of `
    + `${ARM_FILES.length} arm files byte-identical, mask ${runtime.maskNonNull ? 'present' : 'null'}`
  : `runtime: ${runtime.why}`);
console.log(`centerY: v is frame slot ${vSlot}, zeroed at 0x00402f39 and overwritten at 0x00402f88 `
  + `past effect row 1968 with FUN_00401040(${rampArguments.slice(1).join(', ')})`);
