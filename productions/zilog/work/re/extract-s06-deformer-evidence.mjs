#!/usr/bin/env node
// Recover FUN_0040a6e5 — Section 06's per-frame deformer — and re-measure it.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s06-deformer-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly and the committed
//             runtime dumps. Under ZILOG_S06_DEFORMER_SABOTAGE the serialisation
//             comparison is SKIPPED, so a mode has to be caught by a measured
//             property and cannot pass as coverage by merely changing a file.
// OBSERVABLE  the asserted instruction sites of 0x0040a6e5-0x0040a84c; the
//             pointer role of every FPU memory operand, from a linear-form
//             integer model of the same instruction stream; the x87 expression
//             tree of every value the routine stores, from an abstract
//             interpretation of the FPU stream that names its own constants by
//             .rdata address; and the exact reproduction of both committed
//             runtime dumps by evaluating those trees.
// UNITS       T (`0x0041f190`) is the SECTION-LOCAL clock in ROWS, not seconds
//             and not absolute rows — clock-T-evidence.json owns that. G is
//             ABSOLUTE rows (moduleSeconds * rowsPerSecond) and is what the
//             centerY ramp runs on. `n` is a truncated INTEGER derived from the
//             group leader's model-space z. Point coordinates are model-space
//             float32, three per point, 909 points, 101 groups of 9.
//
// WHAT THE ROUTINE IS. Section 06 calls it once per frame at 0x00403030 with the
// cones3.mob record. It regenerates every component of every point of
// [record+0x8] from [record+0x4] and the clock; zilog.s06.accumulate proved that
// much (which addresses) and deliberately proved nothing about the arithmetic.
// This is the arithmetic. The points are walked in groups of NINE — `(count + 8)
// / 9` groups, from `ADD EAX,0x8` / `PUSH 9` / `DIV ECX` at 0x0040a706-0x0040a70f
// — and every scalar the routine computes is computed ONCE PER GROUP, from T and
// from one integer `n` read out of the group's FIRST point:
//
//   n  = _ftol(src[9g].z - 500.0)                     0x0040a726-0x0040a72f
//   phi   = cos(sin(0.032 T) + 0.02 T) + sin(0.01 T) * n * 0.01
//   sinPhi = f32(sin(phi))          cosPhi = f32(cos(phi))
//   ox = f32(sin(0.13 T) * cos(0.01 T) * n * 0.04)
//   oy = f32(sin(0.07 T) * n * 0.04)
//   sx = f32(sin(0.033 T - n * 0.0001) * n * 0.007)
//   sy = f32(cos(0.014 T - n * 0.0001) * n * 0.007)
//   z0 = cos(0.04 T + n * 0.008) * 200      — never stored; lives in ST(0)
//
// and then, for each of the group's nine points,
//
//   X = (src.x - ox) * sx           Y = (src.y - oy) * sy
//   dst.x = f32(X*cosPhi + Y*sinPhi + ox)
//   dst.y = f32(X*sinPhi + oy - Y*cosPhi)
//   dst.z = f32(z0)
//
// THAT 2x2 IS NOT A ROTATION. [[c, s], [s, -c]] has determinant -1: it is a
// REFLECTION about the line at phi/2, and the sign that makes it one is the
// FSUBP at 0x0040a824. Read as a rotation the section's cones counter-rotate.
//
// SIX PLACES THIS COULD SILENTLY GO WRONG, AND ARE THEREFORE ASSERTED:
//  1. `FMUL ST4` at 0x0040a73c multiplies T by the double at 0x0041d300 (0.01),
//     because the three constants loaded at 0x0040a711-0x0040a71d sit in ST(2),
//     ST(3), ST(4) once T has been pushed twice. GHIDRA GETS THIS WRONG: its
//     rendering of this routine hoists `_DAT_0041d218` (0.04) into the variable
//     it uses here and again at 0x0040a76e, so a transcription of the decompiler
//     gives phi a four-times-too-fast term. The interpreter tracks the stack
//     instead, and the `scalar` sabotage is exactly Ghidra's reading.
//  2. `FSUBP` at 0x0040a824 is ST(1) = ST(1) - ST(0). Reversed, dst.y flips sign
//     and the reflection becomes a (wrong-handed) rotation.
//  3. `FST` at 0x0040a830 does NOT pop, which is why one z serves all nine
//     points of a group and the outer loop can pop it once at 0x0040a83a.
//  4. THE f32 STORE BOUNDARIES. Six scalars round to float32 on the way to a
//     stack slot (0x0040a776, 0x0040a77b, 0x0040a793, 0x0040a7a4, 0x0040a7bf,
//     0x0040a7d2) and z0 does not — it is rounded only when it reaches dst.z.
//     X and Y are never rounded: they stay in the x87 stack across both stores.
//  5. `[EBP+0x8]` IS THE ARGUMENT SLOT AND IT IS OVERWRITTEN. It holds the
//     record pointer, then the `_ftol` result as an int, then ox as a float. The
//     slot model is what makes `FILD dword [EBP+0x8]` and `FSUB float [EBP+0x8]`
//     two different values at the same address.
//  6. `[EBP-0x20]` (the double T*0.01) and `[EBP-0x1c]` (the float sy) OVERLAP.
//     MSVC coloured the two slots together because their lifetimes are disjoint
//     inside one group. The extractor checks the disjointness rather than
//     assuming it, because a model that let them alias would silently corrupt sy.
//
// PAIRING AND COVERAGE  every FPU memory operand in 0x0040a6f8-0x0040a84c is
//             classified by a linear-form integer model of the same window —
//             source-based, destination-based, EBP-local or absolute — and an
//             operand the model cannot resolve is a failure, so a fourth
//             destination component or a second source stride cannot be missed.
//             Every value the routine stores is paired with the expression tree
//             that produced it by identity on the x87 stack, not by position.
//             The re-measurement covers EVERY point of EVERY frame of BOTH
//             committed arms: 7 frames x 909 points x 3 components = 19,089
//             float32 words, compared EXACTLY. The six per-group scalars are
//             additionally compared against the LAST group's stack slots as the
//             probe read them out of the routine's own frame.
// VALIDATION  ZILOG_S06_DEFORMER_SABOTAGE=scalar reads 0x0040a73c as `FMUL ST3`,
//             which is Ghidra's 0.04; =operand reads the FSUBP at 0x0040a824 as
//             the non-reversed form; =f32 drops the float32 rounding at the six
//             scalar stores; =group walks the points in EIGHT-point groups;
//             =ftol rounds the group index toward -infinity instead of toward
//             zero; =matrix reads the FADDP at 0x0040a80f as FSUBP. Each must
//             make --check exit 1, and each was seen to. Under any mode the
//             serialisation comparison is skipped, so the exit code is earned by
//             a failed assertion or a failed re-measurement and never by a diff.
//             An unknown mode is REFUSED with exit 1 rather than run as the
//             clean arm.
// FALSE FINDING PREVENTED  phi's slow term at four times its speed. Ghidra
//             renders both 0x0040a73c and 0x0040a76e against 0x0041d218 (0.04)
//             when the machine uses 0x0041d300 (0.01); a port transcribed from
//             the decompiler would spin the reflection four times too fast and
//             still look like "a rotating cone field" in a thumbnail. The
//             `scalar` mode is that exact defect and the re-measurement rejects
//             it on all seven frames.
// FALSE FINDING PREVENTED (2)  a reference implementation verified against a
//             FITTED clock. T is the routine's only non-geometry input and the
//             zilog.s06.accumulate dump does not carry it. Solving for it out of
//             the geometry converges to ~1e-7 — at which 539 of frame 0's 2727
//             components still differ, every one by a single ulp. Everything
//             here is measured against dump-s06-deformer.sh, which reads T out
//             of 0x0041f190 at the instant the routine used it.
// LIMITATIONS the x87 chain is evaluated in float64, which is EXACT at the
//             measured control word 0x027F (PC = 53-bit double, zilog.fpu.cw)
//             for +, -, * — but FSIN and FCOS ignore PC and return extended
//             results, so `Math.sin`/`Math.cos` are NOT the executable's own
//             transcendentals. They agree here on all 19,089 float32 words of
//             both arms; that is a measurement over the T this section reaches
//             (7.03 to 238.36 rows), not a proof for every T. Seven frames of
//             one run at one virtual step size. The probe's frame capture is the
//             LAST group's scalars only. Nothing here claims what Section 06
//             does with the deformed array afterwards — the mode-0 transform is
//             zilog.s06.accumulate's, and the projection singularity that
//             PIPELINE.md raises for z in [-500,+500] belongs to the section
//             root, not to this routine. The unpacked executable is gitignored,
//             so on a fresh clone this exits 77 rather than failing; the runtime
//             dumps are COMMITTED, so their absence is a failure and not a skip.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const stubPath = resolve(here, '..', 'oracle', 'winmmstub', 'winmmstub.c');
const outPath = resolve(here, 's06-deformer-evidence.json');
const dataPath = resolve(here, '../../web/js/section06-deformer-data.js');
const runtimeRoot = resolve(here, 'runtime');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_S06_DEFORMER_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set([
  '', 'scalar', 'operand', 'f32', 'group', 'ftol', 'matrix',
]);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s06-deformer: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
// The unpacked executable is gitignored (.gitignore productions/zilog/work/
// unpacked/), so a fresh clone SKIPS this gate rather than reporting the absence
// as a defect. The runtime dumps below are COMMITTED and are treated the other
// way round: a missing dump is evidence that went away, which is a failure.
for (const [what, path] of [['unpacked executable', exePath], ['disassembly', asmPath]]) {
  if (!existsSync(path)) {
    console.error(`s06-deformer: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;
const f32 = Math.fround;

// ---- PE addressing ---------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const peSections = [];
for (let i = 0; i < exe.readUInt16LE(peOffset + 6); i += 1) {
  const at = sectionTable + i * 40;
  peSections.push({
    address: imageBase + exe.readUInt32LE(at + 12),
    size: exe.readUInt32LE(at + 8),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const s = peSections.find((c) => address >= c.address && address + size <= c.address + c.size);
  if (!s) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return s.fileOffset + address - s.address;
}
const readDouble = (a) => exe.readDoubleLE(fileOffsetFor(a, 8));
const readFloat = (a) => exe.readFloatLE(fileOffsetFor(a, 4));

// ---- instruction stream ----------------------------------------------------
const pattern = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const stream = [];
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = pattern.exec(raw.trim());
  if (!m) continue;
  const entry = { va: Number.parseInt(m[1], 16), bytes: m[2], mn: m[3], ops: m[4].trim() };
  stream.push(entry);
  ins.set(entry.va, entry);
}
stream.sort((a, b) => a.va - b.va);

const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  if (got) assertBytes(got);
  return { site: hex(va), instruction: want, why };
}
function assertBytes(entry) {
  const bytes = Buffer.from(entry.bytes, 'hex');
  const offset = fileOffsetFor(entry.va, bytes.length);
  if (!exe.subarray(offset, offset + bytes.length).equals(bytes)) {
    failures.push(`${hex(entry.va)}: disassembly bytes differ from the executable`);
  }
}
const range = (lo, hi) => stream.filter((e) => e.va >= lo && e.va <= hi);

// ============================================================================
// A. THE ROUTINE, AND THE SITES THE CLAIM TURNS ON
// ============================================================================
const ENTRY = 0x0040a6e5;
const BODY_LO = 0x0040a6f8;      // zilog.s06.accumulate's window
const BODY_HI = 0x0040a84c;
const OUTER_HEAD = 0x0040a726;
const INNER_HEAD = 0x0040a7f1;
const FTOL = '0x00407036';
const CLOCK_T = 0x0041f190;

const anchors = [
  assertSite(0x0040a6e5, 'PUSH', 'EBP', 'the routine begins here'),
  assertSite(0x0040a6eb, 'MOV', 'ECX,dword ptr [EBP + 0x8]', 'the record pointer, the only argument'),
  assertSite(0x0040a6f0, 'MOV', 'EAX,dword ptr [ECX]', 'record+0x00 is the point count'),
  assertSite(0x0040a6f2, 'MOV', 'ESI,dword ptr [ECX + 0x4]', 'record+0x04 is the source array'),
  assertSite(0x0040a6f5, 'MOV', 'EBX,dword ptr [ECX + 0x8]', 'record+0x08 is the destination array'),
  assertSite(0x0040a6f8, 'MOV', 'dword ptr [EBP + -0x14],ESI', 'the source base is saved for the y read'),
  assertSite(0x0040a6fd, 'JLE', '0x0040a849', 'a non-positive count writes nothing at all'),
  assertSite(0x0040a704, 'PUSH', '0x9', 'the group size, as an immediate'),
  assertSite(0x0040a706, 'ADD', 'EAX,0x8', 'count + 8, so the division rounds up'),
  assertSite(0x0040a709, 'XOR', 'EDX,EDX', 'the high half of the dividend'),
  assertSite(0x0040a70b, 'POP', 'ECX', 'ECX = 9, the divisor'),
  assertSite(0x0040a70c, 'LEA', 'EDI,[EBX + 0x4]', 'the destination cursor starts at dst+4, i.e. dst[0].y'),
  assertSite(0x0040a70f, 'DIV', 'ECX', 'UNSIGNED: (count + 8) / 9 groups'),
  assertSite(0x0040a723, 'MOV', 'dword ptr [EBP + -0x10],EAX', 'the group counter'),
  assertSite(0x0040a726, 'FLD', 'float ptr [ESI + 0x8]', 'the GROUP LEADER z, once per group'),
  assertSite(0x0040a729, 'FSUB', 'float ptr [0x0041d528]', 'minus the float at 0x0041d528'),
  assertSite(0x0040a72f, 'CALL', FTOL, '_ftol: truncates toward zero and POPS'),
  assertSite(0x0040a734, 'FLD', 'double ptr [0x0041f190]', 'T, the section-local clock in rows'),
  assertSite(0x0040a73a, 'FLD', 'ST0', 'a second copy of T'),
  assertSite(0x0040a73c, 'FMUL', 'ST4', 'ST(4) is 0x0041d300 (0.01), NOT 0x0041d218 — see Ghidra'),
  assertSite(0x0040a73e, 'MOV', 'dword ptr [EBP + 0x8],EAX', 'the _ftol result lands in the ARGUMENT slot'),
  assertSite(0x0040a744, 'PUSH', '0x9', 'the inner loop trip count, as an immediate'),
  assertSite(0x0040a746, 'MOV', 'EAX,EDI', 'the destination cursor for this group'),
  assertSite(0x0040a748, 'SUB', 'ECX,EBX', 'srcBase - dstBase, the y read displacement'),
  assertSite(0x0040a74a, 'POP', 'EDX', 'EDX = 9 points per group'),
  assertSite(0x0040a74b, 'FSTP', 'double ptr [EBP + -0x20]', 'T * 0.01 kept as a DOUBLE'),
  assertSite(0x0040a74e, 'FILD', 'dword ptr [EBP + 0x8]', 'n, read back as an integer'),
  assertSite(0x0040a76e, 'FMUL', 'ST6', "ST(6) is 0x0041d300 again — phi's slow term"),
  assertSite(0x0040a776, 'FSTP', 'float ptr [EBP + -0x4]', 'sinPhi, rounded to float32'),
  assertSite(0x0040a77b, 'FSTP', 'float ptr [EBP + -0xc]', 'cosPhi, rounded to float32'),
  assertSite(0x0040a793, 'FSTP', 'float ptr [EBP + 0x8]', 'ox OVERWRITES the argument slot'),
  assertSite(0x0040a7a4, 'FSTP', 'float ptr [EBP + -0x8]', 'oy, rounded to float32'),
  assertSite(0x0040a7bf, 'FSTP', 'float ptr [EBP + -0x18]', 'sx, rounded to float32'),
  assertSite(0x0040a7d2, 'FSTP', 'float ptr [EBP + -0x1c]', 'sy, rounded to float32'),
  assertSite(0x0040a7d5, 'FSTP', 'ST0', 'n * 0.0001 is dropped once both scales are built'),
  assertSite(0x0040a7e7, 'FMUL', 'double ptr [0x0041d4b8]', 'z0 is scaled by 200 and NEVER stored'),
  assertSite(0x0040a7ed, 'FSTP', 'ST2', 'z0 replaces T in the stack'),
  assertSite(0x0040a7ef, 'FSTP', 'ST0', 'n leaves the stack; the inner loop starts on z0'),
  assertSite(0x0040a7f1, 'FLD', 'float ptr [ESI]', 'src.x'),
  assertSite(0x0040a7f3, 'FSUB', 'float ptr [EBP + 0x8]', 'minus ox, read back out of the argument slot'),
  assertSite(0x0040a7f6, 'ADD', 'ESI,0xc', 'the source cursor steps one 12-byte point'),
  assertSite(0x0040a7fc, 'FLD', 'float ptr [ECX + EAX*0x1]', 'src.y, via the srcBase - dstBase displacement'),
  assertSite(0x0040a80f, 'FADDP', '', 'dst.x ADDS the two products'),
  assertSite(0x0040a814, 'FSTP', 'float ptr [EAX + -0x4]', 'dst.x'),
  assertSite(0x0040a824, 'FSUBP', '', 'REVERSED: ST(1) = ST(1) - ST(0), which is what makes it a reflection'),
  assertSite(0x0040a826, 'FSTP', 'float ptr [EAX]', 'dst.y'),
  assertSite(0x0040a828, 'ADD', 'EAX,0xc', 'the destination cursor steps one 12-byte point'),
  assertSite(0x0040a82b, 'DEC', 'EDX', 'nine points, then out'),
  assertSite(0x0040a830, 'FST', 'float ptr [EAX + -0x8]', 'dst.z, and FST does NOT pop'),
  assertSite(0x0040a833, 'JNZ', '0x0040a7f1', 'the inner loop'),
  assertSite(0x0040a835, 'DEC', 'dword ptr [EBP + -0x10]', 'one group done'),
  assertSite(0x0040a838, 'MOV', 'EDI,EAX', 'the destination cursor carries into the next group'),
  assertSite(0x0040a83a, 'FSTP', 'ST0', 'z0 is popped once per GROUP, not once per point'),
  assertSite(0x0040a83c, 'JNZ', '0x0040a726', 'the outer loop'),
  assertSite(0x0040a84c, 'RET', '', 'the routine ends here'),
];

// The three constants that outlive both loops, loaded before either starts.
const PRELOADS = [
  { site: 0x0040a711, address: 0x0041d300 },
  { site: 0x0040a717, address: 0x0041d218 },
  { site: 0x0040a71d, address: 0x0041d530 },
];
for (const p of PRELOADS) {
  assertSite(p.site, 'FLD', `double ptr [${hex(p.address)}]`,
    'loaded once, then read from the x87 stack for the whole routine');
}

// ============================================================================
// B. THE INTEGER MODEL — what every FPU memory operand actually addresses
// ============================================================================
// Registers hold linear forms over four symbolic bases. This is what turns
// `float ptr [ECX + EAX*0x1]` into "the source y of the point the destination
// cursor is on" rather than a displacement nobody can name.
const BASES = ['count', 'srcBase', 'dstBase', 'quotient'];
const lin = (k = 0) => ({ terms: Object.create(null), k });
const linOf = (base) => { const v = lin(0); v.terms[base] = 1; return v; };
const linAdd = (a, b) => {
  const v = lin(a.k + b.k);
  for (const t of Object.keys(a.terms)) v.terms[t] = (v.terms[t] ?? 0) + a.terms[t];
  for (const t of Object.keys(b.terms)) v.terms[t] = (v.terms[t] ?? 0) + b.terms[t];
  for (const t of Object.keys(v.terms)) if (!v.terms[t]) delete v.terms[t];
  return v;
};
const linNeg = (a) => {
  const v = lin(-a.k);
  for (const t of Object.keys(a.terms)) v.terms[t] = -a.terms[t];
  return v;
};
const linSame = (a, b) => a.k === b.k
  && JSON.stringify(Object.entries(a.terms).sort())
  === JSON.stringify(Object.entries(b.terms).sort());
const linText = (a) => {
  const parts = Object.entries(a.terms).sort()
    .map(([t, c]) => (c === 1 ? t : `${c}*${t}`));
  if (a.k || !parts.length) parts.push(a.k >= 0 ? `${a.k}` : `${a.k}`);
  return parts.join(' + ').replace(/\+ -/g, '- ');
};

const FTOL_MARK = { ftol: true };
const reg = Object.create(null);
const intSlots = Object.create(null);      // EBP-relative integer slots
const intStack = [];
let groupSizeFromDiv = null;
let innerTripCount = null;

function intStep(e) {
  const { va, mn, ops } = e;
  const two = /^([A-Z]{2,3}),(.+)$/.exec(ops);
  switch (mn) {
    case 'PUSH':
      if (/^0x[0-9a-f]+$/.test(ops)) intStack.push(Number.parseInt(ops, 16));
      else intStack.push(reg[ops] ?? null);
      return true;
    case 'POP': {
      const v = intStack.pop();
      reg[ops] = typeof v === 'number' ? lin(v) : v;
      return true;
    }
    case 'XOR':
      if (two && two[1] === two[2]) { reg[two[1]] = lin(0); return true; }
      return false;
    case 'MOV': {
      const load = /^(E[A-Z]{2}),dword ptr \[(E[A-Z]{2})(?: \+ (-?0x[0-9a-f]+))?\]$/.exec(ops);
      if (load) {
        const off = load[3] ? Number.parseInt(load[3], 16) : 0;
        if (load[2] === 'ECX' && !off) reg[load[1]] = linOf('count');
        else if (load[2] === 'ECX' && off === 4) reg[load[1]] = linOf('srcBase');
        else if (load[2] === 'ECX' && off === 8) reg[load[1]] = linOf('dstBase');
        else if (load[2] === 'EBP') reg[load[1]] = intSlots[off] ?? null;
        else return false;
        return true;
      }
      const store = /^dword ptr \[EBP \+ (-?0x[0-9a-f]+)\],(E[A-Z]{2})$/.exec(ops);
      if (store) {
        // The _ftol result is the ONLY non-pointer this routine keeps in a slot,
        // and it lands in the caller's ARGUMENT slot. It reaches here as the
        // FTOL_MARK the driver put in EAX, so the FPU model's FILD is paired
        // with the conversion and not with an address that merely happens to be
        // readable — and any later write to EAX drops the mark by itself.
        intSlots[Number.parseInt(store[1], 16)] = reg[store[2]];
        return true;
      }
      if (two && /^E[A-Z]{2}$/.test(two[2])) { reg[two[1]] = reg[two[2]]; return true; }
      return false;
    }
    case 'LEA': {
      const m = /^(E[A-Z]{2}),\[(E[A-Z]{2}) \+ (0x[0-9a-f]+)\]$/.exec(ops);
      if (!m || !reg[m[2]]) return false;
      reg[m[1]] = linAdd(reg[m[2]], lin(Number.parseInt(m[3], 16)));
      return true;
    }
    case 'ADD':
      if (two && /^0x[0-9a-f]+$/.test(two[2]) && reg[two[1]]) {
        reg[two[1]] = linAdd(reg[two[1]], lin(Number.parseInt(two[2], 16)));
        return true;
      }
      return false;
    case 'SUB':
      // `SUB ESP,0x20` is the frame allocation. ESP is deliberately outside the
      // model: the trampoline in winmmstub.c is what fixes the frame's address,
      // and nothing this record claims depends on where it sits.
      if (two && two[1] === 'ESP') return true;
      if (two && reg[two[1]] && reg[two[2]]) {
        reg[two[1]] = linAdd(reg[two[1]], linNeg(reg[two[2]]));
        return true;
      }
      return false;
    case 'DIV': {
      // EDX:EAX / ECX. EDX was zeroed, so this is an unsigned (count + 8) / 9
      // in EAX and a remainder in EDX that the very next PUSH 9 / POP EDX
      // discards. Both facts matter: the quotient is the group count and the
      // trip count is the literal 9, not the remainder.
      const divisor = reg[ops];
      if (!divisor || Object.keys(divisor.terms).length) return false;
      groupSizeFromDiv = divisor.k;
      reg.EAX = linOf('quotient');
      reg.EDX = null;
      return true;
    }
    case 'DEC':
      if (/^E[A-Z]{2}$/.test(ops)) { reg[ops] = null; return true; }
      return true;
    case 'TEST': case 'JLE': case 'JNZ': case 'CALL': case 'RET': case 'LEAVE':
      return true;
    default:
      return false;
  }
}

// Run the integer half of the window in program order, up to the point at which
// both cursors have been set for the first group. Past 0x0040a74a the DEC and
// the two back-edges have already moved them, and a role read there would be
// the role of a later iteration.
function runIntegers(hi) {
  for (const k of Object.keys(reg)) delete reg[k];
  for (const k of Object.keys(intSlots)) delete intSlots[k];
  intStack.length = 0;
  for (const e of range(ENTRY, hi)) {
    if (e.mn === 'CALL' && e.ops === FTOL) { reg.EAX = FTOL_MARK; continue; }
    if (e.mn.startsWith('F')) continue;
    if (!intStep(e)) failures.push(`${hex(e.va)}: the integer model cannot follow "${e.mn} ${e.ops}"`);
    if (e.va === 0x0040a74a) innerTripCount = reg.EDX?.k ?? null;
  }
}
runIntegers(BODY_HI);
if (groupSizeFromDiv !== 9) failures.push(`the DIV divisor is ${groupSizeFromDiv}, expected 9`);
if (innerTripCount !== 9) failures.push(`the inner trip count is ${innerTripCount}, expected 9`);

// The role table. Each entry is checked against the linear form the integer
// model holds for the register once the first group's cursors are set.
const ESI_AT_GROUP = linOf('srcBase');                       // + 108*g
const EAX_AT_POINT = linAdd(linOf('dstBase'), lin(4));       // + 12*k
const ECX_DISPLACEMENT = linAdd(linOf('srcBase'), linNeg(linOf('dstBase')));
runIntegers(0x0040a74a);
const roleChecks = [
  ['ESI at the outer head', reg.ESI, ESI_AT_GROUP],
  ['EAX at the inner head', reg.EAX, EAX_AT_POINT],
  ['ECX, the y displacement', reg.ECX, ECX_DISPLACEMENT],
  ['EDI, the group cursor', reg.EDI, EAX_AT_POINT],
];
for (const [what, got, want] of roleChecks) {
  if (!got || !linSame(got, want)) {
    failures.push(`${what}: model holds ${got ? linText(got) : '<unknown>'}, expected ${linText(want)}`);
  }
}

const GROUP_SIZE = sab === 'group' ? 8 : groupSizeFromDiv;

// ============================================================================
// C. THE x87 ABSTRACT INTERPRETATION
// ============================================================================
// Expression trees, not strings: the same nodes are printed into the evidence
// AND evaluated in section E, so the formula this record states and the formula
// it re-measures cannot drift apart.
const N = {
  con: (va, value) => ({ k: 'con', va, value }),
  T: () => ({ k: 'T' }),
  n: () => ({ k: 'n' }),
  src: (c) => ({ k: 'src', c }),
  ref: (name, node) => ({ k: 'ref', name, node }),
  bin: (op, a, b) => ({ k: op, a, b }),
  un: (op, a) => ({ k: op, a }),
};
function text(node) {
  switch (node.k) {
    case 'con': return `${node.value}`;
    case 'T': return 'T';
    case 'n': return 'n';
    case 'src': return `src.${node.c}`;
    case 'ref': return node.name;
    case 'add': return `(${text(node.a)} + ${text(node.b)})`;
    case 'sub': return `(${text(node.a)} - ${text(node.b)})`;
    case 'mul': return `(${text(node.a)} * ${text(node.b)})`;
    case 'sin': return `sin(${text(node.a)})`;
    case 'cos': return `cos(${text(node.a)})`;
    case 'f32': return `f32(${text(node.a)})`;
    case 'trunc': return `trunc(${text(node.a)})`;
    default: return '<?>';
  }
}
function evaluate(node, env) {
  switch (node.k) {
    case 'con': return node.value;
    case 'T': return env.T;
    case 'n': return env.n;
    case 'src': return env.src[node.c];
    case 'ref': {
      if (!(node.name in env.slots)) throw new Error(`unbound slot ${node.name}`);
      return env.slots[node.name];
    }
    case 'add': return evaluate(node.a, env) + evaluate(node.b, env);
    case 'sub': return evaluate(node.a, env) - evaluate(node.b, env);
    case 'mul': return evaluate(node.a, env) * evaluate(node.b, env);
    // FSIN/FCOS ignore the precision-control field and return EXTENDED results;
    // these are float64 library calls and are the one place this reference is
    // not the executable's own arithmetic. See LIMITATIONS.
    case 'sin': return Math.sin(evaluate(node.a, env));
    case 'cos': return Math.cos(evaluate(node.a, env));
    case 'f32': return f32(evaluate(node.a, env));
    case 'trunc': return sab === 'ftol'
      ? Math.floor(evaluate(node.a, env))
      : Math.trunc(evaluate(node.a, env));
    default: throw new Error(`unevaluable node ${node.k}`);
  }
}

const slotName = (off) => `s[EBP${off < 0 ? '-' : '+'}0x${Math.abs(off).toString(16).padStart(2, '0')}]`;
const fpuSlots = Object.create(null);    // EBP offset -> { name, node, width, site }
const slotOrder = [];
const st = [];
const constants = new Map();
const memoryOperands = [];
let ftolOperand = null;
let dstX = null; let dstY = null; let dstZ = null;
let snapshotAtInner = null;
let snapshotAtInnerEnd = null;
let snapshotAtOuter = null;
let snapshotAtOuterEnd = null;
const readsOfMinus20 = [];
const writesOfMinus1c = [];

const push = (v) => { st.unshift(v); if (st.length > 8) failures.push('x87 stack overflow'); };
const pop = () => {
  if (!st.length) { failures.push('x87 stack underflow'); return N.con(0, 0); }
  return st.shift();
};

function memOperand(ops, va) {
  const m = /^(float|double|dword) ptr \[(.+)\]$/.exec(ops);
  if (!m) { failures.push(`${hex(va)}: unparsed memory operand "${ops}"`); return null; }
  const [, width, inside] = m;
  let role = null;
  let node = null;
  if (/^0x[0-9a-f]+$/.test(inside)) {
    const address = Number.parseInt(inside, 16);
    if (address === CLOCK_T) { role = 'clock'; node = N.T(); }
    else {
      const value = width === 'double' ? readDouble(address) : readFloat(address);
      constants.set(address, { address: hex(address), width, value });
      role = 'rdata';
      node = N.con(hex(address), value);
    }
  } else if (inside === 'ESI') { role = 'source'; node = N.src('x'); }
  else if (inside === 'ESI + 0x8') { role = 'source'; node = N.src('z'); }
  else if (inside === 'ECX + EAX*0x1') { role = 'source'; node = N.src('y'); }
  else if (inside === 'EAX + -0x4') { role = 'destination'; node = 'dst.x'; }
  else if (inside === 'EAX') { role = 'destination'; node = 'dst.y'; }
  else if (inside === 'EAX + -0x8') { role = 'destination'; node = 'dst.z'; }
  else {
    const s = /^EBP \+ (-?0x[0-9a-f]+)$/.exec(inside);
    if (!s) { failures.push(`${hex(va)}: unclassified operand "${ops}"`); return null; }
    role = 'local';
    node = Number.parseInt(s[1], 16);
  }
  memoryOperands.push({ site: hex(va), operand: ops, width, role });
  return { role, node, width };
}

function readLocal(off, width, va) {
  if (width === 'dword') {
    // FILD. The slot must hold the _ftol result the INTEGER model tagged, or
    // this is a conversion of something else entirely.
    if (!intSlots[off]?.ftol) failures.push(`${hex(va)}: FILD of [EBP+${off}] which is not the _ftol result`);
    return N.n();
  }
  const held = fpuSlots[off];
  if (!held) { failures.push(`${hex(va)}: read of an unwritten local at EBP${off}`); return N.con(0, 0); }
  if (off === -0x20) readsOfMinus20.push(hex(va));
  return N.ref(held.name, held.node);
}

// The node an arithmetic instruction's memory operand contributes. A local READ
// goes through readLocal, so `FSUB float ptr [EBP + 0x8]` picks up whatever that
// slot was last STORED with — which for the argument slot is ox and not the
// record pointer it arrived holding.
function operandNode(mem, va) {
  if (!mem) return N.con(0, 0);
  if (mem.role === 'local') return readLocal(mem.node, mem.width, va);
  if (mem.role === 'destination') {
    failures.push(`${hex(va)}: the routine READ a destination address`);
    return N.con(0, 0);
  }
  return mem.node;
}

function writeLocal(off, width, va, value) {
  // A `float ptr` store IS the float32 rounding. A `double ptr` store is not.
  const node = (width === 'float' && sab !== 'f32') ? N.un('f32', value) : value;
  const name = slotName(off);
  fpuSlots[off] = { name, node, width, site: hex(va) };
  if (off === -0x1c) writesOfMinus1c.push(hex(va));
  slotOrder.push({ slot: name, site: hex(va), width, expr: text(node), node });
}

const FMUL_ST_OVERRIDE = sab === 'scalar' ? { 0x0040a73c: 3 } : {};

for (const e of range(0x0040a711, BODY_HI)) {
  const { va, mn, ops } = e;
  if (va === OUTER_HEAD) snapshotAtOuter = st.map(text);
  if (va === INNER_HEAD) snapshotAtInner = st.map(text);
  if (va === 0x0040a833) snapshotAtInnerEnd = st.map(text);
  if (va === 0x0040a83c) snapshotAtOuterEnd = st.map(text);
  if (!mn.startsWith('F')) {
    if (mn === 'CALL' && ops === FTOL) { ftolOperand = N.un('trunc', pop()); }
    continue;
  }
  const mem = /ptr \[/.test(ops) ? memOperand(ops, va) : null;
  const sti = /^ST(\d)$/.exec(ops);
  const stIndex = sti
    ? (FMUL_ST_OVERRIDE[va] ?? Number(sti[1]))
    : null;
  switch (mn) {
    case 'FLD':
      if (mem) push(operandNode(mem, va));
      else push(st[stIndex ?? 0]);
      break;
    case 'FILD':
      if (!mem || mem.role !== 'local') failures.push(`${hex(va)}: unmodelled FILD "${ops}"`);
      else push(readLocal(mem.node, mem.width, va));
      break;
    case 'FST':
    case 'FSTP': {
      if (sti && mn === 'FSTP') {
        const v = pop();
        if (stIndex > 0) st[stIndex - 1] = v;
        break;
      }
      if (!mem) { failures.push(`${hex(va)}: unmodelled ${mn} "${ops}"`); break; }
      if (mem.role === 'local') writeLocal(mem.node, mem.width, va, st[0]);
      else if (mem.role === 'destination') {
        const stored = N.un('f32', st[0]);
        if (mem.node === 'dst.x') dstX = { site: hex(va), node: stored };
        if (mem.node === 'dst.y') dstY = { site: hex(va), node: stored };
        if (mem.node === 'dst.z') dstZ = { site: hex(va), node: stored, pops: mn === 'FSTP' };
      } else failures.push(`${hex(va)}: ${mn} to a non-writable role ${mem.role}`);
      if (mn === 'FSTP') pop();
      break;
    }
    case 'FMUL':
      if (mem) st[0] = N.bin('mul', st[0], operandNode(mem, va));
      else st[0] = N.bin('mul', st[0], st[stIndex]);
      break;
    case 'FADD':
      if (mem) st[0] = N.bin('add', st[0], operandNode(mem, va));
      else failures.push(`${hex(va)}: unmodelled FADD "${ops}"`);
      break;
    case 'FSUB': {
      const st0i = /^ST0,ST(\d)$/.exec(ops);
      // FSUB is ST(0) - operand. The REVERSED form is FSUBR and does not occur
      // in this routine; asserting the distinction here is what stops a later
      // edit from importing nowhere's bug.
      if (mem) st[0] = N.bin('sub', st[0], operandNode(mem, va));
      else if (st0i) st[0] = N.bin('sub', st[0], st[Number(st0i[1])]);
      else failures.push(`${hex(va)}: unmodelled FSUB "${ops}"`);
      break;
    }
    case 'FADDP': {
      const a = pop();
      st[0] = sab === 'matrix' && va === 0x0040a80f
        ? N.bin('sub', st[0], a)
        : N.bin('add', st[0], a);
      break;
    }
    case 'FSUBP': {
      // FSUBP ST(1),ST(0): ST(1) = ST(1) - ST(0), then pop. The operand order
      // is the whole sign of dst.y.
      const a = pop();
      st[0] = sab === 'operand' && va === 0x0040a824
        ? N.bin('sub', a, st[0])
        : N.bin('sub', st[0], a);
      break;
    }
    case 'FMULP': { const a = pop(); st[0] = N.bin('mul', st[0], a); break; }
    case 'FSIN': st[0] = N.un('sin', st[0]); break;
    case 'FCOS': st[0] = N.un('cos', st[0]); break;
    default:
      failures.push(`${hex(va)}: unmodelled FPU mnemonic ${mn} ${ops}`);
  }
}

// z0 is whatever the inner loop starts on and never stores.
const z0 = snapshotAtInner ? { expr: snapshotAtInner[0] } : null;
const z0Node = dstZ ? dstZ.node.a : null;

if (!dstX || !dstY || !dstZ) failures.push('one of the three destination stores was not reached');
if (dstZ && dstZ.pops) failures.push('0x0040a830 must be FST (no pop): one z serves all nine points');
if (!ftolOperand) failures.push('the per-group _ftol was not reached');
// The loops must be stack-neutral or the first iteration proves nothing about
// the rest. Both are checked by comparing the symbolic stack at the head with
// the stack at the back-edge.
if (JSON.stringify(snapshotAtInner) !== JSON.stringify(snapshotAtInnerEnd)) {
  failures.push(`the inner loop is not stack-neutral: ${JSON.stringify(snapshotAtInner)} vs ${JSON.stringify(snapshotAtInnerEnd)}`);
}
if (JSON.stringify(snapshotAtOuter) !== JSON.stringify(snapshotAtOuterEnd)) {
  failures.push(`the outer loop is not stack-neutral: ${JSON.stringify(snapshotAtOuter)} vs ${JSON.stringify(snapshotAtOuterEnd)}`);
}
// [EBP-0x20] (a double) and [EBP-0x1c] (a float) OVERLAP in the frame. They are
// only safe because their lifetimes are disjoint: every read of the double
// precedes every write of the float within one group.
const lastRead20 = readsOfMinus20.length ? Number.parseInt(readsOfMinus20[readsOfMinus20.length - 1], 16) : -1;
const firstWrite1c = writesOfMinus1c.length ? Number.parseInt(writesOfMinus1c[0], 16) : -1;
if (lastRead20 < 0 || firstWrite1c < 0 || lastRead20 >= firstWrite1c) {
  failures.push(`[EBP-0x20] and [EBP-0x1c] overlap and their lifetimes are NOT disjoint`
    + ` (last read ${hex(lastRead20)}, first write ${hex(firstWrite1c)})`);
}
// The destination is written and never read: the property zilog.s06.accumulate
// turns on, re-derived here by a different model.
const destinationReads = memoryOperands.filter((o) => o.role === 'destination'
  && !['FST', 'FSTP'].includes(ins.get(Number.parseInt(o.site, 16))?.mn)).length;
if (destinationReads) failures.push(`${destinationReads} destination READS; zilog.s06.accumulate says 0`);

// ============================================================================
// D. THE DERIVED REFERENCE
// ============================================================================
// Built out of the trees section C produced, so "the formula" and "what was
// measured" are one object.
const perGroupDefs = slotOrder;
function deform(source, count, T) {
  const groups = Math.floor((count + (GROUP_SIZE - 1)) / GROUP_SIZE);
  const out = new Float32Array(count * 3);
  const scalars = [];
  for (let g = 0; g < groups; g += 1) {
    const lead = g * GROUP_SIZE;
    const env = { T, n: 0, src: { x: 0, y: 0, z: source[lead * 3 + 2] }, slots: Object.create(null) };
    env.n = evaluate(ftolOperand, env);
    for (const d of perGroupDefs) env.slots[d.slot] = evaluate(d.node, env);
    const z = evaluate(z0Node, env);
    scalars.push({ n: env.n, slots: { ...env.slots }, z0: z });
    for (let i = 0; i < GROUP_SIZE; i += 1) {
      const p = lead + i;
      if (p >= count) break;
      env.src = { x: source[p * 3], y: source[p * 3 + 1], z: source[p * 3 + 2] };
      out[p * 3] = evaluate(dstX.node, env);
      out[p * 3 + 1] = evaluate(dstY.node, env);
      out[p * 3 + 2] = evaluate(dstZ.node, env);
    }
  }
  return { out, scalars, groups };
}

// ============================================================================
// E. THE RE-MEASUREMENT
// ============================================================================
const ARMS = ['early', 'late'];
const U32 = (b) => new Uint32Array(b.buffer, b.byteOffset, b.length / 4);
const I32 = (b) => new Int32Array(b.buffer, b.byteOffset, b.length / 4);
const F32 = (b) => new Float32Array(b.buffer, b.byteOffset, b.length / 4);
const F64 = (b) => new Float64Array(b.buffer, b.byteOffset, b.length / 8);
// Slot names in the order the probe's raw frame words carry them: the ten dwords
// from [EBP-0x1c] to [EBP+0x8]. Derived from the stub's own two constants so the
// decode cannot drift from the capture.
const stub = existsSync(stubPath) ? readFileSync(stubPath, 'utf8') : '';
const stubLow = /#define\s+ZS6D_FRAME_LOW\s+\((-?\d+)\)/.exec(stub);
const stubWords = /#define\s+ZS6D_FRAME_WORDS\s+(\d+)/.exec(stub);
if (!stubLow || !stubWords) failures.push('winmmstub.c no longer declares ZS6D_FRAME_LOW / ZS6D_FRAME_WORDS');
const FRAME_LOW = stubLow ? Number(stubLow[1]) : -36;
const FRAME_WORDS = stubWords ? Number(stubWords[1]) : 10;
// The pushed argument sits at EBP+8, so a word at ESP+d decodes to EBP+(d+8).
const frameSlotOffsets = Array.from({ length: FRAME_WORDS }, (_, i) => FRAME_LOW + i * 4 + 8);

const arms = [];
let comparedWords = 0;
let mismatchedWords = 0;
let comparedScalars = 0;
let mismatchedScalars = 0;
const groupIndexSeen = { min: Infinity, max: -Infinity, count: 0 };
for (const arm of ARMS) {
  const dir = resolve(runtimeRoot, 's06-deformer', arm);
  const want = ['run.json', 's06-def-layout.u32', 's06-def-source.f32', 's06-def-deformed.f32',
    's06-def-clock.f64', 's06-def-frame.u32', 's06-def-meta.u32'];
  const missing = want.filter((n) => !existsSync(resolve(dir, n)));
  if (missing.length) {
    // COMMITTED evidence. Its absence is a defect, not a precondition.
    failures.push(`s06-deformer/${arm}: committed dump files are missing: ${missing.join(', ')}`);
    continue;
  }
  const raw = Object.fromEntries(want.map((n) => [n, readFileSync(resolve(dir, n))]));
  const run = JSON.parse(raw['run.json'].toString('utf8'));
  for (const [name, key] of [['s06-def-source.f32', 'sourceSha256'],
    ['s06-def-deformed.f32', 'deformedSha256'], ['s06-def-clock.f64', 'clockSha256'],
    ['s06-def-frame.u32', 'frameSha256'], ['s06-def-meta.u32', 'metaSha256'],
    ['s06-def-layout.u32', 'layoutSha256']]) {
    if (sha256(raw[name]) !== run[key]) failures.push(`s06-deformer/${arm}: ${name} does not match run.json`);
  }
  if (run.exeSha256 !== sha256(exe)) failures.push(`s06-deformer/${arm}: recorded against another executable`);
  const layout = U32(raw['s06-def-layout.u32']);
  const [count, events] = [layout[0], layout[1]];
  if (I32(raw['s06-def-layout.u32'])[7] !== FRAME_LOW) {
    failures.push(`s06-deformer/${arm}: the dump was taken at frame offset ${I32(raw['s06-def-layout.u32'])[7]}, the stub now says ${FRAME_LOW}`);
  }
  if (layout[6] !== FRAME_WORDS) failures.push(`s06-deformer/${arm}: frame word count drift`);
  if (layout[8] !== 0) failures.push(`s06-deformer/${arm}: the source array moved under the probe`);
  const source = F32(raw['s06-def-source.f32']);
  const deformed = F32(raw['s06-def-deformed.f32']);
  const clock = F64(raw['s06-def-clock.f64']);
  const frameU = U32(raw['s06-def-frame.u32']);
  const frameF = F32(raw['s06-def-frame.u32']);
  const meta = U32(raw['s06-def-meta.u32']);
  const metaWords = layout[11];
  const frames = [];
  for (let e = 0; e < events; e += 1) {
    const T = clock[e];
    const { out, scalars, groups } = deform(source, count, T);
    let bad = 0;
    let worst = 0;
    for (let i = 0; i < count * 3; i += 1) {
      const got = out[i];
      const wantW = deformed[e * count * 3 + i];
      if (!Object.is(got, wantW)) { bad += 1; worst = Math.max(worst, Math.abs(got - wantW)); }
    }
    comparedWords += count * 3;
    mismatchedWords += bad;
    // The probe's capture of the routine's own frame: the LAST group's slots.
    for (const s of scalars) {
      groupIndexSeen.min = Math.min(groupIndexSeen.min, s.n);
      groupIndexSeen.max = Math.max(groupIndexSeen.max, s.n);
      groupIndexSeen.count += 1;
    }
    const last = scalars[scalars.length - 1];
    const slotHits = [];
    for (let w = 0; w < FRAME_WORDS; w += 1) {
      const off = frameSlotOffsets[w];
      const held = fpuSlots[off];
      if (!held || held.width !== 'float') continue;
      comparedScalars += 1;
      const got = last.slots[held.name];
      const wantS = frameF[e * FRAME_WORDS + w];
      const ok = Object.is(got, wantS);
      if (!ok) mismatchedScalars += 1;
      slotHits.push({ slot: held.name, derived: got, captured: wantS, exact: ok });
    }
    // The two invariants that say the capture landed on the routine's frame.
    const srcBaseWord = frameU[e * FRAME_WORDS + frameSlotOffsets.indexOf(-0x14)];
    const groupsLeft = frameU[e * FRAME_WORDS + frameSlotOffsets.indexOf(-0x10)];
    if (meta[e * metaWords + 6] !== 1) failures.push(`s06-deformer/${arm} event ${e}: frame capture missed the source base`);
    if (groupsLeft !== 0) failures.push(`s06-deformer/${arm} event ${e}: ${groupsLeft} groups left on the counter`);
    if (bad) failures.push(`s06-deformer/${arm} event ${e} (T=${T}): ${bad} of ${count * 3} float32 words differ, worst ${worst}`);
    for (const h of slotHits) {
      if (!h.exact) failures.push(`s06-deformer/${arm} event ${e}: ${h.slot} derived ${h.derived}, captured ${h.captured}`);
    }
    frames.push({
      event: e,
      T,
      effectRow: meta[e * metaWords],
      order: meta[e * metaWords + 1],
      row: meta[e * metaWords + 2],
      moduleMs: meta[e * metaWords + 5],
      groups,
      lastGroupN: last.n,
      lastGroupZ0: last.z0,
      sourceBaseCaptured: hex(srcBaseWord),
      componentsCompared: count * 3,
      componentsDiffering: bad,
      scalarsCompared: slotHits.length,
      scalarsDiffering: slotHits.filter((h) => !h.exact).length,
      scalarValues: slotHits,
    });
  }
  arms.push({
    arm,
    dir: `productions/zilog/work/re/runtime/s06-deformer/${arm}`,
    pointCount: count,
    events,
    groups: Math.floor((count + 8) / 9),
    fromEffectRow: run.fromEffectRow,
    stepMs: run.stepMs,
    frames,
  });
}

// ============================================================================
// F. THE centerY CLOCK ROLE
// ============================================================================
// zilog.s06.accumulate proved that v comes from FUN_00401040(G, 1893, 1908, 0,
// 30) and left the relation between G and the effect row explicitly open. The
// argument is not a clock global at all: 0x00402f62 reloads the moduleSeconds
// DOUBLE and multiplies it by rowsPerSecond inline, then rounds the product to
// FLOAT32 on the way into the call. Both of those are measurable, and this
// section measures them: the deformer dump carries the module millisecond count
// per frame and the accumulate dump carries the centerY the executable wrote for
// the SAME frames — the two probes' deformed arrays are byte-identical.
const centerYSites = [
  assertSite(0x00402f56, 'CMP', 'dword ptr [0x0041f1d0],0x7b0', 'the gate is on the EFFECT ROW (1968)'),
  assertSite(0x00402f62, 'FLD', 'double ptr [0x0041f1e8]', 'moduleSeconds, the ABSOLUTE clock in seconds'),
  assertSite(0x00402f68, 'FMUL', 'double ptr [0x0041e000]', 'times rowsPerSecond: G, computed inline'),
  assertSite(0x00402f80, 'FSTP', 'float ptr [ESP]', 'the ramp argument is ROUNDED TO FLOAT32'),
  assertSite(0x00402f83, 'CALL', '0x00401040', 'clampedRamp (clock-T-evidence.json)'),
  assertSite(0x00402f88, 'FSTP', 'float ptr [ESP + 0x5c]', 'v, stored as float32'),
  assertSite(0x00402fd1, 'FLD', 'float ptr [ESP + 0x50]', 'the same slot, read back'),
  assertSite(0x00402fde, 'FSUBR', 'float ptr [0x0041d2e0]', 'REVERSED: 100.0 - v*v, not v*v - 100.0'),
];
const CENTER_Y_GATE = Number.parseInt(
  /^CMP dword ptr \[0x0041f1d0\],(0x[0-9a-f]+)$/.exec(
    `${ins.get(0x00402f56)?.mn} ${ins.get(0x00402f56)?.ops}`)?.[1] ?? '0', 16);
const ROWS_PER_SECOND = readDouble(0x0041e000);
const MS_SCALE = readDouble(0x0041d0f8);
const CENTER_Y_BASE = readFloat(0x0041d2e0);
// The five pushed immediates, decoded from their bits rather than read off a
// listing (zilog.s06.accumulate does the same and this must not disagree).
const rampArgs = [0x00402f7a, 0x00402f75, 0x00402f73, 0x00402f6e].map((va) => {
  const e = ins.get(va);
  const m = /^PUSH (0x[0-9a-f]+)$/.exec(`${e.mn} ${e.ops}`);
  const bits = Number.parseInt(m[1], 16);
  const buf = Buffer.alloc(4);
  buf.writeUInt32LE(bits >>> 0);
  return buf.readFloatLE(0);
});
function clampedRamp(t, t0, t1, v0, v1) {
  if (t <= t0) return v0;
  if (t >= t1) return v1;
  return ((t - t0) * (v1 - v0)) / (t1 - t0) + v0;
}
// The adoption oracle exposed a caller boundary the old camera omitted: all
// three angles are stored as f32 BEFORE FUN_0040ab71 receives them. Derive the
// rates, scale, stores and argument order from the complete straight-line path.
const cameraStream = range(0x00402fe8, 0x0040302c);
const cameraStores = new Map();
if (cameraStream.length !== 15) failures.push('camera: expected three five-instruction chains');
const cameraMemory = entry => {
  const address = /double ptr \[(0x[0-9a-f]+)\]/.exec(entry.ops)?.[1];
  if (!address) throw new Error(`camera: unrecognised memory operand at ${hex(entry.va)}`);
  return { address, value: readDouble(Number.parseInt(address, 16)) };
};
for (let i = 0; i < cameraStream.length; i += 5) {
  const chain = cameraStream.slice(i, i + 5);
  for (const entry of chain) assertBytes(entry);
  if (chain.map(e => e.mn).join(',') !== 'FLD,FMUL,FSIN,FMUL,FSTP'
    || chain[0].ops !== 'double ptr [0x0041f190]') {
    throw new Error('camera: the T/sine/scale/store instruction chain changed');
  }
  const slot = /^float ptr \[ESP \+ (0x[0-9a-f]+)\]$/.exec(chain[4].ops)?.[1];
  if (!slot) throw new Error('camera: angle no longer crosses a float32 store');
  cameraStores.set(slot, {
    rate: cameraMemory(chain[1]), scale: cameraMemory(chain[3]),
    store: hex(chain[4].va), slot, rounding: 'float32 before the call',
  });
}
const cameraRegisters = new Map();
const cameraPushes = [];
for (const entry of range(0x00403035, 0x00403051)) {
  assertBytes(entry);
  const load = /^([A-Z]+),dword ptr \[ESP \+ (0x[0-9a-f]+)\]$/.exec(entry.ops);
  if (entry.mn === 'MOV' && load) cameraRegisters.set(load[1], cameraStores.get(load[2]));
  else if (entry.mn === 'LEA') cameraRegisters.set(entry.ops.split(',')[0], null);
  else if (entry.mn === 'PUSH') cameraPushes.unshift(cameraRegisters.get(entry.ops));
  else if (entry.mn === 'CALL' && entry.ops !== '0x0040ab71') failures.push('camera: transform target changed');
}
const cameraArguments = cameraPushes.slice(1);
if (cameraPushes.length !== 4 || cameraPushes[0] !== null || cameraArguments.some(x => !x)) {
  throw new Error('camera: transform arguments could not be resolved');
}
const cameraFrames = [];
const centerY = [];
for (const arm of arms) {
  const accArm = arm.arm === 'early' ? 'control' : 'late';
  const accDir = resolve(runtimeRoot, 's06-accumulate', accArm);
  const callsPath = resolve(accDir, 's06-accum-calls.f32');
  const defPath = resolve(accDir, 's06-accum-deformed.f32');
  const minePath = resolve(runtimeRoot, 's06-deformer', arm.arm, 's06-def-deformed.f32');
  if (!existsSync(callsPath) || !existsSync(defPath)) {
    failures.push(`s06-accumulate/${accArm}: committed dump missing; the centerY pairing cannot be made`);
    continue;
  }
  // THE PAIRING IS MEASURED, NOT ASSUMED. The two probes are different hooks in
  // different runs; they describe the same frames only if their deformed arrays
  // are byte-identical, so that is the pairing key.
  if (!readFileSync(defPath).equals(readFileSync(minePath))) {
    failures.push(`s06-accumulate/${accArm}: deformed array differs from s06-deformer/${arm.arm}; the frames are not the same`);
    continue;
  }
  const calls = F32(readFileSync(callsPath));
  for (const fr of arm.frames) {
    const slot = fr.event * 8;
    const angles = cameraArguments.map((arg, i) => {
      const derived = f32(Math.sin(fr.T * arg.rate.value) * arg.scale.value);
      const captured = calls[slot + 2 + i];
      if (!Object.is(derived, captured)) failures.push(`camera ${arm.arm}/${fr.event}: angle ${i} differs`);
      return { derived, captured, exact: Object.is(derived, captured) };
    });
    cameraFrames.push({ arm: arm.arm, event: fr.event, angles });
    if (calls[slot + 5] !== fr.effectRow || calls[slot + 6] !== fr.order || calls[slot + 7] !== fr.row) {
      failures.push(`s06-accumulate/${accArm} event ${fr.event}: tracker position differs from s06-deformer/${arm.arm}`);
      continue;
    }
    const moduleSeconds = fr.moduleMs * MS_SCALE;
    const G = moduleSeconds * ROWS_PER_SECOND;
    const v = f32(clampedRamp(f32(G), rampArgs[0], rampArgs[1], rampArgs[2], rampArgs[3]));
    const predicted = f32(CENTER_Y_BASE - v * v);
    const measured = calls[slot + 1];
    if (!Object.is(predicted, measured)) {
      failures.push(`centerY ${arm.arm} event ${fr.event}: predicted ${predicted} from G=${G}, executable wrote ${measured}`);
    }
    centerY.push({
      arm: arm.arm,
      event: fr.event,
      effectRow: fr.effectRow,
      moduleMs: fr.moduleMs,
      G,
      T: fr.T,
      sectionBase: G - fr.T,
      v,
      predicted,
      measured,
      exact: Object.is(predicted, measured),
      gateOpen: fr.effectRow > CENTER_Y_GATE,
    });
  }
}
const sectionBases = [...new Set(centerY.map((c) => c.sectionBase))];

// ============================================================================
// G. THE RECORD
// ============================================================================
const evidence = {
  schema: 's06-deformer/1',
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  routine: {
    entry: hex(ENTRY),
    body: `${hex(BODY_LO)}-${hex(BODY_HI)}`,
    calledFrom: '0x00403030 (section 06, once per frame, with the cones3.mob record)',
    argument: 'the mesh record: +0x00 count, +0x04 source, +0x08 destination, +0x0c mask',
    anchors,
    instructionCount: range(ENTRY, BODY_HI).length,
    bytesSha256: sha256(exe.subarray(fileOffsetFor(ENTRY, 1),
      fileOffsetFor(BODY_HI, 1) + Buffer.from(ins.get(BODY_HI).bytes, 'hex').length)),
  },
  structure: {
    groupSize: groupSizeFromDiv,
    groupCountFormula: '(count + 8) / 9, unsigned',
    innerTripCount,
    pointStride: Number.parseInt(ins.get(0x0040a7f6).ops.split(',')[1], 16),
    outerHead: hex(OUTER_HEAD),
    innerHead: hex(INNER_HEAD),
    pointerRoles: roleChecks.map(([what, got]) => ({ what, form: got ? linText(got) : null })),
    memoryOperands,
    destinationReads,
    stackAtOuterHead: snapshotAtOuter,
    stackAtInnerHead: snapshotAtInner,
    slotOverlap: {
      slots: ['[EBP-0x20] double', '[EBP-0x1c] float'],
      lastReadOfDouble: hex(lastRead20),
      firstWriteOfFloat: hex(firstWrite1c),
      disjoint: lastRead20 < firstWrite1c,
      why: 'MSVC coloured a double and a float over the same 4 bytes; only their '
        + 'disjoint lifetimes inside one group make that safe.',
    },
    argumentSlot: {
      slot: '[EBP+0x8]',
      holds: ['the record pointer (the caller\'s argument)',
        'the _ftol result as an int32 (0x0040a73e, read at 0x0040a74e)',
        'ox as a float32 (0x0040a793, read at 0x0040a7f3 and 0x0040a811)'],
    },
  },
  constants: [...constants.values()].sort((a, b) => a.address.localeCompare(b.address)),
  groupIndex: {
    expr: text(ftolOperand),
    site: '0x0040a726-0x0040a72f',
    conversion: '_ftol at 0x00407036: truncation TOWARD ZERO',
    read: 'the z of the group\'s FIRST point, i.e. src[9g].z',
    meaning: 'cones3.mob lays its 909 points out as rings of constant z; n is the '
      + 'ring offset in model units and is what makes every per-group scalar a '
      + 'function of DEPTH as well as of time. Measured range over the committed '
      + 'dumps: see runtime.groupIndexRange.',
  },
  scalars: perGroupDefs.map((d) => ({ slot: d.slot, site: d.site, width: d.width, expr: d.expr }))
    .concat([{
      slot: 'ST(0)',
      site: '0x0040a7d7-0x0040a7ed',
      width: 'x87 register (never stored)',
      expr: z0 ? z0.expr : null,
    }]),
  perPoint: {
    'dst.x': { site: dstX?.site, expr: dstX ? text(dstX.node) : null },
    'dst.y': { site: dstY?.site, expr: dstY ? text(dstY.node) : null },
    'dst.z': { site: dstZ?.site, expr: dstZ ? text(dstZ.node) : null, storeIsFST: dstZ ? !dstZ.pops : null },
    note: 'X and Y live in the x87 stack across both stores and are NEVER rounded '
      + 'to float32; only the three destination words are. The 2x2 is '
      + '[[cosPhi, sinPhi], [sinPhi, -cosPhi]], determinant -1: a REFLECTION.',
  },
  runtime: {
    producer: {
      path: 'productions/zilog/work/oracle/dump-s06-deformer.sh',
      command: ['sh', 'productions/zilog/work/oracle/dump-s06-deformer.sh',
        '<outdir>', '<early|late>', '<events>', '400', '400', '2'],
    },
    arms,
    componentsCompared: comparedWords,
    componentsDiffering: mismatchedWords,
    scalarsCompared: comparedScalars,
    scalarsDiffering: mismatchedScalars,
    groupIndexRange: groupIndexSeen.count
      ? {
        min: groupIndexSeen.min,
        max: groupIndexSeen.max,
        groupsEvaluated: groupIndexSeen.count,
        note: 'computed from the committed source arrays by the derived _ftol expression',
      }
      : null,
    reference: 'float64 evaluation of the trees in `scalars` and `perPoint`, exact at '
      + 'the measured control word 0x027F for + - *, with Math.sin/Math.cos standing '
      + 'in for FSIN/FCOS (see LIMITATIONS).',
  },
  centerY: {
    sites: centerYSites,
    rowsPerSecond: { address: '0x0041e000', value: ROWS_PER_SECOND },
    millisecondScale: { address: '0x0041d0f8', value: MS_SCALE },
    base: { address: '0x0041d2e0', value: CENTER_Y_BASE },
    rampArguments: rampArgs,
    formula: 'centerY = f32(100.0 - v*v), v = f32(clampedRamp(f32(G), 1893, 1908, 0, 30)), '
      + 'G = moduleSeconds * rowsPerSecond, computed inline at 0x00402f62-0x00402f68',
    gate: { site: '0x00402f56', on: 'the effect row', threshold: CENTER_Y_GATE },
    clock: 'G, the ABSOLUTE clock in rows. NOT T and NOT the effect row: the GATE is '
      + `on the effect row (> ${CENTER_Y_GATE}) and the RAMP is on G, and the two are `
      + 'different scales. Measured section-06 base (G - T) over both arms: '
      + `${sectionBases.map((s) => s.toFixed(6)).join(', ')}.`,
    frames: centerY,
    exactFrames: centerY.filter((c) => c.exact).length,
    insideTheRamp: centerY.filter((c) => c.v > rampArgs[2] && c.v < rampArgs[3]).length,
  },
  camera: { arguments: cameraArguments, frames: cameraFrames },
  note: 'zilog.s06.accumulate proved which addresses FUN_0040a6e5 touches and '
    + 'explicitly excluded its arithmetic. This record is that arithmetic, and it '
    + 'is held against the executable\'s own output word for word on every point of '
    + 'every captured frame of both arms.',
  unresolved: [
    {
      what: 'FSIN and FCOS are Math.sin and Math.cos',
      why: 'the x87 transcendentals ignore the precision-control field and return '
        + 'extended-precision results, so the reference is a float64 STAND-IN for '
        + 'them. It reproduces every float32 word of both committed arms, which is a '
        + 'measurement over T in [7.03, 238.36] and not a proof for every T.',
      nextProbe: 'if a future frame ever disagrees, dump the six scalars for ALL 101 '
        + 'groups (the probe currently captures the last group only) and compare the '
        + 'transcendental results directly rather than through the point reconstruction.',
    },
    {
      what: 'the meaning of n beyond "the group leader\'s z minus 500, truncated"',
      why: 'this record derives the value and measures it; it does not derive why '
        + 'cones3.mob\'s rings are 10 model units apart or what the 500.0 at '
        + '0x0041d528 is relative to. That is the mesh asset\'s business.',
      nextProbe: 'extend extract-section03-mesh-evidence.mjs\'s reading of the MOB '
        + 'PNTS payload to cones3.mob and state the ring layout as a fact of the '
        + 'asset rather than as a range observed at one instant.',
    },
    {
      what: 'the projection singularity PIPELINE.md raises at z = -420',
      why: 'that analysis was done for UNDEFORMED z in [-500, +500]. This routine '
        + 'rewrites z to f32(cos(0.04 T + 0.008 n) * 200), i.e. into [-200, +200], '
        + 'which is a different question — but it is the SECTION ROOT\'s question, '
        + 'because nothing here projects anything.',
      nextProbe: 'redo the z = -420 analysis against the deformed range in the '
        + 'section-06 root unit, and clamp nothing until it says something.',
    },
  ],
};

// Bind the entire interpreted stream, not just the selected anchors, to the PE.
for (const entry of range(ENTRY, BODY_HI)) assertBytes(entry);

if (failures.length) {
  for (const f of failures) console.error(`s06-deformer: ${f}`);
  console.error(`s06-deformer: ${failures.length} failure(s)${sab ? ` under sabotage "${sab}"` : ''}`);
  process.exit(1);
}
if (sab) {
  // A mode that gets here changed nothing the measurements can see. Say so
  // loudly: a silent pass is how a sabotage mode goes blind.
  console.error(`s06-deformer: sabotage "${sab}" did NOT trip any assertion or `
    + 'measurement — the mode is blind and must be fixed or removed');
  process.exit(1);
}

// Ship the extracted values verbatim. In particular the geometry scale is the
// binary double immediately below the JavaScript literal 0.007.
const data = {
  groupSize: evidence.structure.groupSize,
  pointStride: evidence.structure.pointStride / Float32Array.BYTES_PER_ELEMENT,
  constants: Object.fromEntries(evidence.constants.map(({ address, value }) => [address, value])),
  camera: cameraArguments.map(({ rate, scale }) => ({ rate: rate.value, scale: scale.value })),
};
const runtimeData = '// Generated by work/re/extract-s06-deformer-evidence.mjs; do not edit.\n'
  + '// EVIDENCE: zilog.s06.deformer [PROVEN]\n'
  + `export const SECTION06_DEFORMER_DATA = Object.freeze(${JSON.stringify(data, null, 2)});\n`
  + 'Object.freeze(SECTION06_DEFORMER_DATA.constants);\n';
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error(`${outPath} is stale; regenerate it first`);
    process.exit(1);
  }
  if (!existsSync(dataPath) || readFileSync(dataPath, 'utf8') !== runtimeData) {
    console.error(`${dataPath} is stale; regenerate it first`);
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  writeFileSync(dataPath, runtimeData);
  console.log(`wrote ${outPath}`);
  console.log(`wrote ${dataPath}`);
}
console.log(`${anchors.length} sites asserted, ${memoryOperands.length} FPU memory operands classified, `
  + `${constants.size} .rdata constants read by address`);
console.log(`groups of ${groupSizeFromDiv}, (count + 8) / 9; ${perGroupDefs.length} stored scalars + z0 in ST(0)`);
for (const a of arms) {
  console.log(`  ${a.arm}: ${a.events} frames, T = `
    + `${a.frames.map((f) => f.T.toFixed(3)).join(', ')}`);
}
console.log(`  re-measured ${comparedWords} float32 components, ${mismatchedWords} differ`);
console.log(`  re-measured ${comparedScalars} captured scalars, ${mismatchedScalars} differ`);
console.log(`  centerY: ${evidence.centerY.exactFrames} of ${centerY.length} frames exact `
  + `(${evidence.centerY.insideTheRamp} inside the ramp), G - T = ${sectionBases.map((s) => s.toFixed(6)).join(', ')}`);
