#!/usr/bin/env node
// Extract mesh render mode 4 — the FUN_0040b44b body at 0x0040b7e9.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-mode4-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  asserted instruction sites plus a symbolic abstract interpretation
//             of 0x0040b7e9-0x0040b8da that resolves, per drawn element, which
//             mesh array and which face component feeds each of the twelve
//             dwords the body writes, and the cdecl argument list of each of the
//             three raster calls — every one of which is then RE-MEASURED against
//             the committed runtime dump in runtime/mode4/.
// UNITS       screen pixels as f32 (`projected.x`, `projected.y`), planar texture
//             coordinates as f32 (`uv.u`, `uv.v`), signed int32 face areas,
//             signed int32 depth keys, and byte offsets for every stride and
//             displacement.
//
// WHAT MODE 4 DRAWS. Not points and not sprites: FILLED TRIANGLES. The body
// takes no vertex loop at all. It calls FUN_0040b23b (per-face signed area) and
// FUN_0040b364 (backface reject + depth key + quicksort), then walks the
// resulting VISIBLE-FACE list at [mesh+0x28] — [mesh+0x2c] entries, not
// [mesh+0x18] — and for each face builds three 20-byte vertex records in its own
// stack frame at EBP-0x58 and hands the address of that block to a rasterizer.
//
// THE WINDING IS SWAPPED AT THE CALL. face[0] is written to record 0, face[1] to
// record 2 and face[2] to record 1 (EBP-0x58, EBP-0x30, EBP-0x44 — stride 0x14).
// The three assignments are interleaved in the instruction stream, so reading the
// body top-to-bottom gives (a,b,c) and the wrong orientation. FUN_0040b364 keeps
// exactly the faces whose FUN_0040b23b area is < 0, so the rasterizer is handed
// the reversed, positive-area triangle. This is derived here, not transcribed.
//
// THE FIFTH FIELD IS AN OUTPUT. Each record is 20 bytes but the body writes only
// four dwords; +0x10 is left untouched because the callee fills it — FUN_0040d5dc
// stores FUN_0040d591's 4-bit clip outcode there at 0x0040d5f5/0x0040d5fe/
// 0x0040d606. A port that treats +0x10 as an input reads uninitialised stack.
//
// THREE CALLEES, SELECTED BY THE SUBMODE AT state+0x20. 2 -> FUN_0040d86f,
// 4 -> FUN_0040dfa4 with a third argument 0x140, anything else -> FUN_0040d5dc.
// The submode is read ONCE before the loop into EBP-0x14, so it cannot change
// between elements. The second argument of all three is state+0x14.
//
// THE DECOMPILER GETS THE LIVE SUBMODE WRONG. Ghidra reads section 11 as leaving
// 0 in that stack slot, which selects FUN_0040d5dc. The executable selects
// FUN_0040dfa4 — measured, not argued, by dump-mode4.sh, which rewrites the
// rel32 of the three raster call sites and records which one fires. Building the
// port on the decompiler here would have wired mode 4 to the wrong rasterizer.
//
// PAIRING AND COVERAGE  all three raster call sites are resolved, and all twelve
//             record dwords are accounted for by (array, component, face slot);
//             the extractor fails if the interpretation leaves any of them
//             unresolved, if the slot set is not exactly three strided groups of
//             four, or if a range instruction has an operand form it does not
//             model. Both stack-cleanup paths are asserted so an unbalanced
//             argument count cannot pass. Every derived claim that the runtime
//             dump can see is then re-measured against it: the rejection set
//             face by face, the sort order, the callee, the third argument, and
//             all 1,188 argument dwords of all 99 calls.
// VALIDATION  ZILOG_MODE4_SABOTAGE=winding claims the natural (a,b,c) order,
//             =callee claims the default callee is FUN_0040d86f, =count claims
//             the loop runs over [mesh+0x18], =cull claims FUN_0040b364 keeps
//             area >= 0, =uvbase claims the second per-vertex array is
//             [mesh+0x44], =pitch claims FUN_0040dfa4's third argument is 0x100,
//             =submode claims the second submode test compares against 3.
//             Each must make --check exit 1. `winding`, `callee`, `cull` and
//             `pitch` are answered by the runtime dump as well as the
//             disassembly, so each of those fails on two independent grounds.
// FALSE FINDING PREVENTED  a mode-4 port that iterates [mesh+0x18] faces in mesh
//             order with the natural winding. It draws the same triangles, so a
//             thumbnail looks plausible, but it draws hidden faces, draws them in
//             the wrong depth order, and hands the rasterizer clockwise
//             triangles. None of those is visible as an error anywhere.
// LIMITATIONS  the three rasterizers themselves are NOT proven here — only which
//             one is called, with what arguments. Neither is the projection that
//             fills [mesh+0x44], the pass that fills [mesh+0x48], nor the
//             contents of the raster argument at state+0x14. The runtime arm is
//             ONE frame of ONE call site: it proves what section 11 does, not
//             what submode 2 or the default would do. Those are listed in
//             `unresolved` with the probe that would settle each.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'mode4-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_MODE4_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'winding', 'callee', 'count', 'cull', 'uvbase', 'pitch', 'submode']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`mode4: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`mode4: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;

// ---- the pinned instruction stream ----------------------------------------
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}

// ---- typed constants, read out of the PE, never transcribed ----------------
const pe = exe.readUInt32LE(0x3c);
const sectionCount = exe.readUInt16LE(pe + 6);
const optionalHeaderSize = exe.readUInt16LE(pe + 20);
const imageBase = exe.readUInt32LE(pe + 24 + 28);
const sectionTable = pe + 24 + optionalHeaderSize;
const sections = [];
for (let i = 0; i < sectionCount; i += 1) {
  const at = sectionTable + i * 40;
  sections.push({
    name: exe.subarray(at, at + 8).toString('ascii').replace(/\0.*$/, ''),
    address: imageBase + exe.readUInt32LE(at + 12),
    size: exe.readUInt32LE(at + 8),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const s = sections.find((c) => address >= c.address && address + size <= c.address + c.size);
  if (!s) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return s.fileOffset + address - s.address;
}
const readDouble = (va) => exe.readDoubleLE(fileOffsetFor(va, 8));
const sectionOf = (va) => sections.find((c) => va >= c.address && va < c.address + c.size)?.name;

// ---- the mode-4 body, by abstract interpretation ---------------------------
// Values are readable symbolic strings. Every operand form that occurs in the
// range has an explicit rule; an unmodelled form is a FAILURE, not a skip, so a
// changed disassembly cannot quietly produce a shorter derivation.
const BODY_START = 0x0040b7e9;
const BODY_END = 0x0040b8da;
const reg = { EAX: null, EBX: null, ECX: null, EDX: null, ESI: 'state', EDI: null };
const frame = new Map();                 // signed EBP displacement -> value
const records = new Map();               // EBP displacement -> value, for the -0x58 block
const calls = [];
let pending = [];
let unmodelled = null;
let loopEntryFaceCursor = null;

// The two per-vertex array bases are the only values that may head an index
// expression, so canonicalisation needs no general pointer analysis.
const isArrayBase = (v) => /^\[\[state\]\+0x4[48]\]$/.test(String(v));
const plus = (a, b) => (isArrayBase(b) ? `${b} + ${a}` : `${a} + ${b}`);
const deref = (a) => `[${a}]`;
const disp = (s) => (s.startsWith('-') ? -parseInt(s.slice(3), 16) : parseInt(s.slice(2), 16));

const R = '(?:EAX|EBX|ECX|EDX|ESI|EDI)';
const rules = [
  // PUSH/POP and cdecl argument accumulation
  [new RegExp(`^PUSH dword ptr \\[(${R})\\]$`), (m) => pending.push(deref(reg[m[1]]))],
  [new RegExp(`^PUSH dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\]$`), (m) => pending.push(frame.get(disp(m[1])))],
  [new RegExp(`^PUSH (${R})$`), (m) => pending.push(reg[m[1]])],
  [/^PUSH (0x[0-9a-f]+)$/, (m) => pending.push(parseInt(m[1], 16))],
  [/^POP ECX$/, () => pending.pop()],
  [/^ADD ESP,(0x[0-9a-f]+)$/, (m) => { for (let i = 0; i < parseInt(m[1], 16) / 4; i += 1) pending.pop(); }],
  // register <- memory
  [new RegExp(`^MOV (${R}),dword ptr \\[(${R})\\]$`), (m) => { reg[m[1]] = deref(reg[m[2]]); }],
  [new RegExp(`^MOV (${R}),dword ptr \\[(${R}) \\+ (0x[0-9a-f]+)\\]$`),
    (m) => { reg[m[1]] = deref(`${reg[m[2]]}+${m[3]}`); }],
  [new RegExp(`^MOV (${R}),dword ptr \\[(${R}) \\+ (${R})\\*0x1\\]$`),
    (m) => { reg[m[1]] = deref(plus(reg[m[2]], reg[m[3]])); }],
  [new RegExp(`^MOV (${R}),dword ptr \\[(${R}) \\+ (${R})\\*0x1 \\+ (0x[0-9a-f]+)\\]$`),
    (m) => { reg[m[1]] = deref(`${plus(reg[m[2]], reg[m[3]])} + ${m[4]}`); }],
  [new RegExp(`^MOV (${R}),dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\]$`),
    (m) => { reg[m[1]] = frame.get(disp(m[2])); }],
  // memory <- register
  [new RegExp(`^MOV dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\],(${R})$`), (m, va) => {
    const d = disp(m[1]);
    frame.set(d, reg[m[2]]);
    if (d <= -0x24 && d >= -0x58) records.set(d, { value: reg[m[2]], site: va });
  }],
  // register arithmetic
  [new RegExp(`^MOV (${R}),(${R})$`), (m) => { reg[m[1]] = reg[m[2]]; }],
  [new RegExp(`^LEA (${R}),\\[(${R}) \\+ (${R})\\*0x2\\]$`), (m) => {
    if (reg[m[2]] !== reg[m[3]]) throw new Error('unexpected LEA*2 operands');
    reg[m[1]] = `${reg[m[2]]}*3`;
  }],
  [new RegExp(`^LEA (${R}),\\[(${R}) \\+ (${R})\\*0x4\\]$`),
    (m) => { reg[m[1]] = `${reg[m[2]]}+${reg[m[3]]}*4`; }],
  [new RegExp(`^LEA (${R}),\\[EBP \\+ (-?0x[0-9a-f]+)\\]$`), (m) => { reg[m[1]] = `&EBP${m[2]}`; }],
  [new RegExp(`^SHL (${R}),0x3$`), (m) => { reg[m[1]] = `${reg[m[1]]}*8`; }],
  [new RegExp(`^ADD (${R}),(${R})$`), (m) => { reg[m[1]] = plus(reg[m[2]], reg[m[1]]); }],
  [new RegExp(`^ADD (${R}),(0x[0-9a-f]+)$`), () => { /* cursor advance, tracked separately */ }],
  // control flow and tests carry no data
  [/^(?:TEST|CMP) .*$/, () => {}],
  [/^(?:JLE|JNZ|JMP|JZ|JGE|JL|JG) .*$/, () => {}],
  [/^DEC dword ptr \[EBP \+ -0x10\]$/, () => {}],
  [/^CALL (0x[0-9a-f]+)$/, (m, va) => {
    const target = parseInt(m[1], 16);
    calls.push({ site: hex(va), callee: hex(target), args: [...pending].reverse() });
    pending = [];
  }],
];

for (const [va, { mn, ops }] of [...ins.entries()].sort((a, b) => a[0] - b[0])) {
  if (va < BODY_START || va > BODY_END) continue;
  const text = `${mn} ${ops}`.trim();
  if (va === 0x0040b826) loopEntryFaceCursor = reg.ESI;
  const rule = rules.find(([re]) => re.test(text));
  if (!rule) { unmodelled = `${hex(va)}: unmodelled operand form "${text}"`; break; }
  rule[1](rule[0].exec(text), va);
}
if (unmodelled) failures.push(unmodelled);

// The face-index array is walked through ESI, which was loaded from [mesh+0x28].
if (loopEntryFaceCursor !== '[[state]+0x28]') {
  failures.push(`the element cursor is ${loopEntryFaceCursor}, not the visible-face list at [mesh+0x28]`);
}

// ---- the twelve record dwords, resolved --------------------------------------
const ARRAY = {
  [sab === 'uvbase' ? '+0x44' : '+0x48']: 'uv',
  '+0x44': 'projected',
};
const FACE = { '': 'face[0]', '+0x4': 'face[1]', '+0x8': 'face[2]' };
function classify(value) {
  // canonical, whitespace-stripped:
  //   [[[state]+0x4X]+[[[state]+0x1c]+[[[state]+0x28]]*3*4(+0xN)?]*8(+0x4)?]
  const t = String(value).replace(/\s+/g, '');
  const m = /^\[\[\[state\]\+0x4([48])\]\+(\[.+?\])\*8(\+0x4)?\]$/.exec(t);
  if (!m) return null;
  const face = m[2].endsWith('+0x8]') ? 'face[2]' : m[2].endsWith('+0x4]') ? 'face[1]' : 'face[0]';
  return { array: ARRAY[`+0x4${m[1]}`], component: m[3] ? 1 : 0, face };
}
const RECORD_BASE = -0x58;
const RECORD_STRIDE = 0x14;
const slots = [...records.entries()].sort((a, b) => a[0] - b[0]);
if (slots.length !== 12) failures.push(`expected 12 record dwords, the interpretation wrote ${slots.length}`);
const layout = [];
for (const [d, { value, site }] of slots) {
  const rel = d - RECORD_BASE;
  const cls = classify(value);
  if (!cls) { failures.push(`${hex(site)}: record dword at EBP${d} did not resolve (${value})`); continue; }
  layout.push({
    record: Math.floor(rel / RECORD_STRIDE),
    offsetInRecord: `0x${(rel % RECORD_STRIDE).toString(16)}`,
    frameSlot: `EBP-0x${(-d).toString(16)}`,
    site: hex(site),
    source: `${cls.array}[${cls.face}].${cls.array === 'uv' ? (cls.component ? 'v' : 'u') : (cls.component ? 'y' : 'x')}`,
    face: cls.face,
    array: cls.array,
    component: cls.component,
  });
}
// three groups of four, contiguous within the group, +0x10 never written
for (const r of [0, 1, 2]) {
  const g = layout.filter((l) => l.record === r).map((l) => l.offsetInRecord);
  if (g.join(',') !== '0x0,0x4,0x8,0xc') failures.push(`record ${r} covers ${g.join(',')}, not 0x0,0x4,0x8,0xc`);
  const faces = new Set(layout.filter((l) => l.record === r).map((l) => l.face));
  if (faces.size !== 1) failures.push(`record ${r} mixes face components ${[...faces].join(',')}`);
}
const counted = { projected: 0, uv: 0 };
for (const l of layout) counted[l.array] = (counted[l.array] ?? 0) + 1;
if (counted.projected !== 6 || counted.uv !== 6) {
  failures.push(`record dwords resolve to ${JSON.stringify(counted)}, expected six projected and six uv`);
}
const derivedWinding = [0, 1, 2].map((r) => layout.find((l) => l.record === r)?.face ?? '?');
const EXPECTED_WINDING = sab === 'winding'
  ? ['face[0]', 'face[1]', 'face[2]']
  : ['face[0]', 'face[2]', 'face[1]'];
if (derivedWinding.join(',') !== EXPECTED_WINDING.join(',')) {
  failures.push(`record winding is ${derivedWinding.join(',')}, expected ${EXPECTED_WINDING.join(',')}`);
}

// ---- the three raster calls, resolved ---------------------------------------
const RASTER = new Set([
  sab === 'callee' ? '0x0040d86f' : '0x0040d5dc',
  '0x0040d86f',
  '0x0040dfa4',
]);
const rasterCalls = calls.filter((c) => RASTER.has(c.callee)).map((c) => ({
  site: c.site,
  callee: c.callee,
  cdeclArguments: c.args.map((a) => (typeof a === 'number' ? a
    : a === '&EBP-0x58' ? 'vertexRecords' : a === '[state+0x14]' ? 'state+0x14' : String(a))),
}));
if (rasterCalls.length !== 3) failures.push(`expected 3 raster calls, derived ${rasterCalls.length}`);
const PITCH = sab === 'pitch' ? 0x100 : 0x140;
const byCallee = Object.fromEntries(rasterCalls.map((c) => [c.callee, c]));
const EXPECT_ARGS = {
  '0x0040d86f': ['vertexRecords', 'state+0x14'],
  '0x0040dfa4': ['vertexRecords', 'state+0x14', PITCH],
  '0x0040d5dc': ['vertexRecords', 'state+0x14'],
};
for (const [callee, want] of Object.entries(EXPECT_ARGS)) {
  const got = byCallee[callee]?.cdeclArguments;
  if (!got) { failures.push(`${callee}: not reached by the interpretation`); continue; }
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    failures.push(`${callee}: arguments ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  }
}
if (calls[0]?.callee !== '0x0040b23b' || calls[1]?.callee !== '0x0040b364') {
  failures.push('the body does not open with FUN_0040b23b then FUN_0040b364');
}

// ---- dispatch, loop and stack-balance sites ----------------------------------
const dispatch = [
  assertSite(0x0040b7e0, 'CMP', 'EAX,0x4', 'mode 4 is selected by state+0x1c'),
  assertSite(0x0040b7e3, 'JNZ', '0x0040b8df', 'anything else falls through to the mode-9 test'),
  assertSite(0x0040b7eb, 'CALL', '0x0040b23b', 'per-face signed area into [mesh+0x4c]'),
  assertSite(0x0040b7f2, 'CALL', '0x0040b364', 'reject, key and sort into [mesh+0x28]/[mesh+0x2c]'),
  assertSite(0x0040b800, 'MOV', 'EDI,dword ptr [EAX + 0x44]', 'the projected xy array base'),
  assertSite(0x0040b803, 'MOV', `EBX,dword ptr [EAX + ${sab === 'uvbase' ? '0x44' : '0x48'}]`,
    'the second per-vertex array base — the texture coordinates, NOT a second read of xy'),
  assertSite(0x0040b806, 'MOV', 'EDX,dword ptr [ESI + 0x20]', 'the submode is read ONCE, before the loop'),
  assertSite(0x0040b816, 'MOV', `EAX,dword ptr [EAX + ${sab === 'count' ? '0x18' : '0x2c'}]`,
    'the loop runs over the VISIBLE face count, not the mesh face count'),
  assertSite(0x0040b819, 'TEST', 'EAX,EAX', 'test the visible count'),
  assertSite(0x0040b81b, 'JLE', '0x0040bd01', 'a non-positive visible count draws nothing'),
  assertSite(0x0040b882, 'CMP', 'dword ptr [EBP + -0x14],0x2', 'submode 2 selects FUN_0040d86f'),
  assertSite(0x0040b8a4, 'CMP', `dword ptr [EBP + -0x14],${sab === 'submode' ? '0x3' : '0x4'}`,
    'submode 4 selects FUN_0040dfa4'),
  assertSite(0x0040b8aa, 'PUSH', `0x${PITCH.toString(16)}`,
    'FUN_0040dfa4 takes a third argument, pushed first'),
  assertSite(0x0040b8bb, 'ADD', 'ESP,0xc', 'three cdecl arguments released'),
  assertSite(0x0040b8cc, 'POP', 'ECX', 'two cdecl arguments released, first'),
  assertSite(0x0040b8cd, 'POP', 'ECX', 'two cdecl arguments released, second'),
  assertSite(0x0040b8ce, 'ADD', 'ESI,0x4', 'advance one uint32 visible-face index'),
  assertSite(0x0040b8d1, 'DEC', 'dword ptr [EBP + -0x10]', 'one iteration per visible face'),
  assertSite(0x0040b8d4, 'JNZ', '0x0040b826', 'the element loop'),
  assertSite(0x0040b8da, 'JMP', '0x0040bd01', 'the shared epilogue'),
];

// ---- element selection: FUN_0040b23b, FUN_0040b364, FUN_0040b2bc -------------
const area = [
  assertSite(0x0040b245, 'MOV', 'EDI,dword ptr [EAX + 0x44]', 'areas are computed from PROJECTED xy'),
  assertSite(0x0040b248, 'MOV', 'ECX,dword ptr [EAX + 0x1c]', 'face index triples'),
  assertSite(0x0040b24b, 'MOV', 'EBX,dword ptr [EAX + 0x4c]', 'the int32 area array'),
  assertSite(0x0040b24e, 'MOV', 'EAX,dword ptr [EAX + 0x18]', 'over EVERY face, not the visible ones'),
  assertSite(0x0040b256, 'LEA', 'ESI,[ECX + 0x8]', 'the cursor starts at face[2]'),
  assertSite(0x0040b287, 'FSUB', 'ST0,ST2', 'c.y - b.y'),
  assertSite(0x0040b28b, 'FSUB', 'ST0,ST4', 'a.x - b.x'),
  assertSite(0x0040b28d, 'FMULP', '', '(c.y-b.y) * (a.x-b.x)'),
  assertSite(0x0040b291, 'FSUB', 'ST0,ST4', 'c.x - b.x'),
  assertSite(0x0040b295, 'FSUB', 'ST0,ST4', 'a.y - b.y'),
  assertSite(0x0040b297, 'FMULP', '', '(c.x-b.x) * (a.y-b.y)'),
  assertSite(0x0040b299, 'FSUBP', '', 'REVERSED-SENSITIVE: ST1 - ST0, the first product minus the second'),
  assertSite(0x0040b29b, 'CALL', '0x00407036', 'truncate toward zero through _ftol'),
  assertSite(0x0040b2a6, 'MOV', 'dword ptr [EBX],EAX', 'store the int32 area'),
  assertSite(0x0040b2a8, 'ADD', 'ESI,0xc', 'advance one three-index face'),
];
const cull = [
  assertSite(0x0040b370, 'CMP', 'dword ptr [ESI + 0x24],0x0', 'the key array is allocated on first use'),
  assertSite(0x0040b386, 'CMP', 'dword ptr [ESI + 0x28],0x0', 'the index array is allocated on first use'),
  assertSite(0x0040b379, 'SHL', 'EAX,0x2', 'faceCount * 4 bytes'),
  assertSite(0x0040b3ad, 'MOV', 'EBX,dword ptr [ESI + 0x8]', 'depth keys come from TRANSFORMED xyz, stride 12'),
  assertSite(0x0040b3c9, 'ADD', 'EDI,0x4', 'the face cursor starts at face[1]'),
  assertSite(0x0040b3d7, 'CMP', 'dword ptr [ECX],0x0', 'test this face\'s signed area'),
  assertSite(0x0040b3da, sab === 'cull' ? 'JL' : 'JGE', '0x0040b41e',
    'REJECTION: a face is kept only when its area is strictly negative'),
  assertSite(0x0040b3e5, 'FLD', 'float ptr [EBX + ECX*0x4 + 0x8]', 'z of face[0]'),
  assertSite(0x0040b3ec, 'FADD', 'float ptr [EBX + EAX*0x4 + 0x8]', 'plus z of face[2]'),
  assertSite(0x0040b3f5, 'FADD', 'float ptr [EBX + EAX*0x4 + 0x8]', 'plus z of face[1]'),
  assertSite(0x0040b3f9, 'FMUL', 'double ptr [0x0041d590]', 'times the depth-key scale'),
  assertSite(0x0040b3ff, 'CALL', '0x00407036', 'truncate the key through _ftol'),
  assertSite(0x0040b433, 'MOV', 'dword ptr [ESI + 0x2c],ECX', 'publish the visible count'),
  assertSite(0x0040b43e, 'CALL', '0x0040b2bc', 'sort the visible list by key'),
];
const sort = [
  assertSite(0x0040b2d2, 'SAR', 'EAX,0x1', 'pivot index is (lo+hi) >> 1, arithmetic'),
  assertSite(0x0040b2d6, 'MOV', 'EAX,dword ptr [ESI + EAX*0x4]', 'the pivot is a key VALUE, taken once'),
  assertSite(0x0040b2e3, 'CMP', 'dword ptr [ESI + EDI*0x4],EAX', 'advance i while key[i] < pivot'),
  assertSite(0x0040b2f9, 'CMP', 'EAX,dword ptr [ECX]', 'retreat j while pivot < key[j]'),
  assertSite(0x0040b303, 'CMP', 'EDI,EDX', 'stop partitioning once i > j'),
  assertSite(0x0040b313, 'MOV', 'dword ptr [EDI],EBX', 'swap the keys'),
  assertSite(0x0040b32f, 'MOV', 'dword ptr [EAX],EBX', 'swap the parallel face indices'),
  assertSite(0x0040b348, 'CALL', '0x0040b2bc', 'recurse on the low half'),
  assertSite(0x0040b35a, 'JMP', '0x0040b2c9', 'tail-iterate on the high half'),
];

// ---- the one call site, and the two arrays it depends on ---------------------
// Section 11's renderer state is an ESP-relative block of the root frame. The
// two LEAs bracket one PUSH, so they name the same address; that is computed
// here rather than asserted, and the mode store is checked against it.
const CALLSITE_LEA = 0x00404735;
const CALLSITE_CALL = 0x00404760;
const leaBefore = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(ins.get(CALLSITE_LEA)?.ops ?? '');
const leaAfter = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(ins.get(0x00404758)?.ops ?? '');
const modeStore = /\[ESP \+ (0x[0-9a-f]+)\],(0x[0-9a-f]+)/.exec(ins.get(0x00404748)?.ops ?? '');
const stateBase = leaBefore ? parseInt(leaBefore[1], 16) : NaN;
if (!leaAfter || parseInt(leaAfter[1], 16) - 4 !== stateBase) {
  failures.push('the two section-11 LEAs do not name the same renderer state block');
}
if (!modeStore || parseInt(modeStore[1], 16) - 4 - stateBase !== 0x1c || parseInt(modeStore[2], 16) !== 4) {
  failures.push('0x00404748 does not write 4 into state+0x1c of that block');
}
const callSite = [
  assertSite(CALLSITE_LEA, 'LEA', 'EAX,[ESP + 0xbc]', 'section 11 renderer state block'),
  assertSite(0x00404747, 'PUSH', 'EAX', 'one push between the two LEAs'),
  assertSite(0x00404748, 'MOV', 'dword ptr [ESP + 0xdc],0x4', 'state+0x1c := 4'),
  assertSite(0x00404758, 'LEA', 'ECX,[ESP + 0xc0]', 'the same block, one push deeper'),
  assertSite(CALLSITE_CALL, 'CALL', '0x0040b44b', 'the image\'s only mode-4 dispatch'),
];
const uvArray = [
  assertSite(0x0040d448, 'MOV', 'dword ptr [EBX + 0x48],ESI',
    'FUN_0040d3ec ZEROES mesh+0x48 and never allocates it: a raw .mob has no uv array'),
  assertSite(0x0040c61f, 'CMP', 'dword ptr [ESI + 0x48],0x0', 'FUN_0040c615 allocates it on first use'),
  assertSite(0x0040c627, 'SHL', 'EAX,0x3', 'vertexCount * 8 bytes, two floats per vertex'),
  assertSite(0x0040c631, 'MOV', 'dword ptr [ESI + 0x48],EAX', 'and publishes it to mesh+0x48'),
];

const DEPTH_KEY_SCALE = readDouble(0x0041d590);
if (sectionOf(0x0041d590) !== '.rdata') {
  failures.push('the depth-key scale is not in .rdata, so it is not a load-time constant');
}

// ---- the fifth field is the callee's, not ours -------------------------------
const outcode = [
  assertSite(0x0040d5e9, 'LEA', 'EBX,[EDI + 0x14]', 'record stride is 0x14'),
  assertSite(0x0040d5ec, 'LEA', 'ESI,[EDI + 0x28]', 'three records'),
  assertSite(0x0040d5f5, 'MOV', 'dword ptr [EDI + 0x10],EAX', 'record 0 +0x10 is an OUTPUT: the clip outcode'),
  assertSite(0x0040d5fe, 'MOV', 'dword ptr [EBX + 0x10],EAX', 'record 1 +0x10'),
  assertSite(0x0040d606, 'MOV', 'dword ptr [ESI + 0x10],EAX', 'record 2 +0x10'),
];

// ---- the derivation, re-measured against the runtime dump --------------------
// dump-mode4.sh recorded the first mode-4 frame of the image's only mode-4 call
// site. Everything derived above is checked against it here, so the closed form
// is never trusted on its own: the rejection set, the sort order, the winding
// and the callee are re-measured bit-exact on every run of this extractor.
const runtimeDir = resolve(here, 'runtime', 'mode4');
const rd = (name) => readFileSync(resolve(runtimeDir, name));
const layoutBuf = rd('mode4-layout.u32');
const dump = {
  vertexCount: layoutBuf.readUInt32LE(0),
  faceCount: layoutBuf.readUInt32LE(4),
  visibleCount: layoutBuf.readUInt32LE(8),
  callCount: layoutBuf.readUInt32LE(12),
  callee: hex(layoutBuf.readUInt32LE(16)),
  arg2SameEveryCall: layoutBuf.readUInt32LE(20) === 1,
  arg3: layoutBuf.readUInt32LE(24),
};
const proj = rd('mode4-projxy.f32');
const uvs = rd('mode4-uv.f32');
const faceTable = rd('mode4-faces.u32');
const areas = rd('mode4-areas.i32');
const visible = rd('mode4-visible.u32');
const keys = rd('mode4-keys.i32');
const callRecords = rd('mode4-calls.bin');
const REC = 60;
if (proj.length !== dump.vertexCount * 8 || uvs.length !== dump.vertexCount * 8
  || faceTable.length !== dump.faceCount * 12 || areas.length !== dump.faceCount * 4
  || visible.length !== dump.visibleCount * 4 || keys.length !== dump.visibleCount * 4
  || callRecords.length !== dump.callCount * REC) {
  failures.push('the runtime dump files do not agree with its own layout word');
}
const negative = [];
for (let i = 0; i < dump.faceCount; i += 1) if (areas.readInt32LE(i * 4) < 0) negative.push(i);
const visibleIds = [];
for (let i = 0; i < dump.visibleCount; i += 1) visibleIds.push(visible.readUInt32LE(i * 4));
const KEEP = sab === 'cull' ? (a) => a >= 0 : (a) => a < 0;
const keptByRule = [];
for (let i = 0; i < dump.faceCount; i += 1) if (KEEP(areas.readInt32LE(i * 4))) keptByRule.push(i);
if (JSON.stringify(keptByRule) !== JSON.stringify([...visibleIds].sort((a, b) => a - b))) {
  failures.push(`the runtime visible set (${visibleIds.length}) is not the faces the derived `
    + `rejection rule keeps (${keptByRule.length})`);
}
let ascending = true;
for (let i = 1; i < dump.visibleCount; i += 1) {
  if (keys.readInt32LE(i * 4) < keys.readInt32LE((i - 1) * 4)) ascending = false;
}
if (!ascending) failures.push('the runtime depth keys are not in ascending order');
if (dump.callCount !== dump.visibleCount) {
  failures.push(`${dump.callCount} raster calls for ${dump.visibleCount} visible faces`);
}
const SLOT_FACE = EXPECTED_WINDING.map((f) => Number(/\d/.exec(f)[0]));
let argMismatch = 0;
for (let n = 0; n < dump.callCount; n += 1) {
  const base = n * REC;
  if (hex(callRecords.readUInt32LE(base)) !== dump.callee) failures.push(`call ${n} used another callee`);
  const face = visibleIds[n];
  for (let slot = 0; slot < 3; slot += 1) {
    const v = faceTable.readUInt32LE(face * 12 + SLOT_FACE[slot] * 4);
    const want = [proj.readUInt32LE(v * 8), proj.readUInt32LE(v * 8 + 4),
      uvs.readUInt32LE(v * 8), uvs.readUInt32LE(v * 8 + 4)];
    for (let k = 0; k < 4; k += 1) {
      if (callRecords.readUInt32LE(base + 12 + slot * 16 + k * 4) !== want[k]) argMismatch += 1;
    }
  }
}
if (argMismatch) {
  failures.push(`${argMismatch} of ${dump.callCount * 12} runtime argument dwords disagree with the `
    + `derived (${EXPECTED_WINDING.join(',')}) record construction`);
}
const EXPECT_RUNTIME_CALLEE = sab === 'callee' ? '0x0040d86f' : '0x0040dfa4';
if (dump.callee !== EXPECT_RUNTIME_CALLEE) {
  failures.push(`the runtime callee is ${dump.callee}, expected ${EXPECT_RUNTIME_CALLEE}`);
}
if (dump.arg3 !== PITCH) failures.push(`the runtime third argument is ${dump.arg3}, expected ${PITCH}`);
if (!dump.arg2SameEveryCall) failures.push('the runtime second argument changed between elements');
// Which submode produced that callee follows from the proven dispatch: only 4
// reaches FUN_0040dfa4, and only 2 reaches FUN_0040d86f.
const submodeCase = evidenceSubmodeFor(EXPECT_RUNTIME_CALLEE);
function evidenceSubmodeFor(callee) {
  if (callee === '0x0040d86f') return 2;
  if (callee === '0x0040dfa4') return 4;
  return 'not 2 and not 4';
}

if (failures.length) {
  console.error(`mode 4 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040b44b',
    mode: 4,
    range: [hex(BODY_START), hex(BODY_END)],
    exit: '0x0040bd01',
    sliceSha256: sha256(exe.subarray(fileOffsetFor(BODY_START, 1), fileOffsetFor(BODY_END, 1) + 5)),
  },
  primitive: 'filled triangle',
  stateLayout: {
    meshPointer: 'state+0x00',
    rasterArgument2: 'state+0x14',
    mode: 'state+0x1c',
    submode: 'state+0x20',
  },
  meshLayout: {
    vertexCount: 'mesh+0x00',
    transformedXYZ: 'mesh+0x08 (stride 12, f32 x,y,z)',
    faceCount: 'mesh+0x18',
    faceIndices: 'mesh+0x1c (stride 12, three uint32)',
    depthKeys: 'mesh+0x24 (int32, faceCount capacity)',
    visibleFaces: 'mesh+0x28 (uint32, faceCount capacity)',
    visibleCount: 'mesh+0x2c',
    projectedXY: 'mesh+0x44 (stride 8, f32 x,y)',
    textureUV: 'mesh+0x48 (stride 8, f32 u,v — the planar UV array; mode 4 reads BOTH '
      + 'floats of the slot, unlike mode 8, which reads only the first)',
    faceAreas: 'mesh+0x4c (int32, faceCount)',
  },
  elementSelection: {
    step1: {
      callee: '0x0040b23b',
      over: 'mesh+0x18 faces in stored order',
      formula: 'area[i] = trunc32((c.y - b.y) * (a.x - b.x) - (c.x - b.x) * (a.y - b.y))',
      operands: 'a = face[0], b = face[1], c = face[2]; all four differences and both '
        + 'products stay on the x87 stack, and the process control word is 0x027f — '
        + 'PC = 53-bit double, MEASURED by zilog.fpu.cw — so they round to binary64 '
        + 'rather than to a 64-bit significand and rather than to f32; only the final '
        + 'result passes through _ftol, which truncates toward zero',
      sites: area,
    },
    step2: {
      callee: '0x0040b364',
      rejection: sab === 'cull' ? 'area[i] >= 0' : 'area[i] >= 0 is REJECTED; a face is kept iff area[i] < 0',
      key: 'key[k] = trunc32((z[face[0]] + z[face[2]] + z[face[1]]) * scale), summed in that order '
        + 'from mesh+0x08 stride 12 offset +8, on the x87 stack at PC = 53-bit double '
        + '(control word 0x027f, MEASURED by zilog.fpu.cw), so the running sum is binary64',
      keyScale: DEPTH_KEY_SCALE,
      keyScaleAddress: '0x0041d590',
      keyScaleType: 'double in .rdata',
      publishes: 'visibleFaces[k] = i (the mesh face index) and visibleCount = k',
      sites: cull,
    },
    step3: {
      callee: '0x0040b2bc',
      arguments: '(keys, visibleFaces, 0, visibleCount - 1)',
      algorithm: 'in-place Hoare-partition quicksort on keys ASCENDING, carrying '
        + 'visibleFaces as a parallel array. Pivot is the VALUE at (lo+hi)>>1 taken '
        + 'once per partition; scans are strict (key[i] < pivot, pivot < key[j]); the '
        + 'low half recurses and the high half tail-iterates. It is NOT stable, so a '
        + 'port that substitutes any other sort produces a different draw order for '
        + 'equal keys and therefore different overdraw.',
      emptyCase: 'visibleCount == 0 calls it with (0, -1), which returns immediately',
      sites: sort,
    },
  },
  elementLoop: {
    countFrom: 'mesh+0x2c',
    emptyWhen: 'visibleCount <= 0',
    cursor: 'mesh+0x28, advancing 4 bytes per element',
    perElement: 'faceRecord = mesh+0x1c + visibleFaces[n] * 12',
    iterations: 'exactly visibleCount when visibleCount > 0',
  },
  vertexRecord: {
    strideBytes: RECORD_STRIDE,
    countPerElement: 3,
    frameBase: 'EBP-0x58',
    members: [
      '+0x00 f32 projected x',
      '+0x04 f32 projected y',
      '+0x08 f32 texture u',
      '+0x0c f32 texture v',
      '+0x10 int32 clip outcode — WRITTEN BY THE CALLEE, never by the dispatcher',
    ],
    windingIsSwapped: derivedWinding.join(' , '),
    layout,
    outcodeSites: outcode,
  },
  submodeDispatch: {
    readAt: '0x0040b806',
    heldIn: 'EBP-0x14 for the whole loop',
    cases: [
      { submode: 2, callee: '0x0040d86f', cdeclArguments: EXPECT_ARGS['0x0040d86f'] },
      { submode: 4, callee: '0x0040dfa4', cdeclArguments: EXPECT_ARGS['0x0040dfa4'] },
      { submode: 'default', callee: '0x0040d5dc', cdeclArguments: EXPECT_ARGS['0x0040d5dc'] },
    ],
    derivedCalls: rasterCalls,
  },
  dispatch,
  callSite: {
    section: 'section-11',
    site: hex(CALLSITE_CALL),
    stateBlock: `ESP+0x${stateBase.toString(16)} at ${hex(CALLSITE_LEA)}`,
    modeWrittenAt: '0x00404748',
    submodeWrittenInSection11: false,
    sites: callSite,
  },
  uvArray: {
    filledBy: 'FUN_0040c615(mesh, w, h)',
    absentAfter: 'FUN_0040d3ec — a mesh straight off a .mob load has mesh+0x48 == 0',
    sites: uvArray,
  },
  runtime: {
    dump: 'productions/zilog/work/re/runtime/mode4/',
    producer: 'productions/zilog/work/oracle/dump-mode4.sh',
    frame: 'the first mode-4 dispatch of the run, at the image\'s only mode-4 call site',
    vertexCount: dump.vertexCount,
    faceCount: dump.faceCount,
    visibleCount: dump.visibleCount,
    rasterCallCount: dump.callCount,
    calleeThatFired: dump.callee,
    thirdArgument: dump.arg3,
    secondArgumentConstantAcrossElements: dump.arg2SameEveryCall,
    submodeImpliedByCallee: submodeCase,
    rejectionReMeasured: `${negative.length} of ${dump.faceCount} faces have a negative area, and `
      + 'that set is exactly the visible list FUN_0040b364 published',
    orderReMeasured: 'the published visible list is in ascending depth-key order',
    argumentsReMeasured: `all ${dump.callCount * 12} argument dwords of all ${dump.callCount} calls `
      + `match the derived (${EXPECTED_WINDING.join(',')}) construction bit-exactly`,
    contradictsDecompiler: 'Ghidra reads section 11 as leaving 0 in the submode slot, which would '
      + 'select FUN_0040d5dc. The executable selects FUN_0040dfa4. The decompiler is wrong here, '
      + 'which is exactly the class of fact AGENTS.md forbids taking from it.',
  },
  note: 'Mode 4 is the FILLED-TRIANGLE path of FUN_0040b44b. It draws no points and '
    + 'no sprites: it culls, depth-sorts and then hands three-vertex records to one of '
    + 'three rasterizers chosen by the submode at state+0x20. The record carries a '
    + 'texture coordinate per vertex from mesh+0x48 — the array FUN_0040c615(mesh,w,h) '
    + 'allocates and fills — so this is a texture-mapped path, and the mesh must have '
    + 'been through that pass or mesh+0x48 is still the NULL a .mob load leaves '
    + '(FUN_0040d3ec zeroes it at 0x0040d448 and never allocates it). The same '
    + 'cull-sort-block-rasterize shape, including the [0,2,1] winding, was derived '
    + 'independently for the mode-2/3 body by extract-mode23-evidence.mjs; the two '
    + 'derivations agree without sharing code.',
  unresolved: [
    {
      what: 'WHERE the submode slot is set to 4. The runtime says section 11 dispatches '
        + 'mode 4 with the submode that selects FUN_0040dfa4, but no write to that slot '
        + 'has been located: the section-11 setup does not touch it, and Ghidra maps the '
        + 'last preceding write to 0 at 0x004039d2, which the executable contradicts. '
        + 'Either that mapping is wrong or a write is unaccounted for. Nothing in this '
        + 'record depends on the answer — the callee is measured, not inferred from a '
        + 'located store — but an implementer who wants to drive the submode from a port '
        + 'of the root schedule rather than pin it needs it.',
      nextProbe: 'an ESP-tracking abstract interpretation of FUN_00401170 that normalises '
        + 'every [ESP+d] to a frame offset and lists every write to the renderer-state '
        + 'block located at ESP+0xbc at 0x00404735.',
    },
    {
      what: 'the three rasterizers FUN_0040d86f, FUN_0040dfa4 and FUN_0040d5dc. Only '
        + 'their call arguments are proven here, not what they draw.',
      nextProbe: 'a per-rasterizer extractor modelled on this one, starting with '
        + 'FUN_0040d5dc, whose fast path begins at 0x0040d693 and whose clipped path at '
        + '0x0040d75d.',
    },
    {
      what: 'the contents of the raster argument at state+0x14. The dump proves it is one '
        + 'pointer for the whole frame; it does not say what it points at. The observed '
        + 'planar-UV range (u in [0,320], v in [0,200]) and the 0x140 third argument are '
        + 'consistent with a 320-wide image, but consistency is not proof.',
      nextProbe: 'extend dump-mode4.sh to copy N bytes from the state+0x14 pointer, or '
        + 'extract the section-11 renderer-state initialisation the way '
        + 'extract-section03-root-evidence.mjs does for section 03.',
    },
    {
      what: 'the arguments FUN_0040c615 was called with for this mesh. Ghidra reads them '
        + 'as (0x100,0x100), but the dumped uv array spans [0,320] x [0,200], so either '
        + 'the reading is wrong or a different producer filled mesh+0x48.',
      nextProbe: 'hook operator new at return VA 0x0040c630 in the same stub and record '
        + 'the (w,h) the caller passed.',
    },
    {
      what: 'whether mesh+0x08 z grows with distance, which decides whether the '
        + 'negative key scale sorts far-to-near or near-to-far.',
      nextProbe: 'read the transform FUN_0040ab71/FUN_0040ad6a, or extend the probe to '
        + 'copy mesh+0x08 alongside the arrays it already dumps.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('mode4-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${layout.length} record dwords resolved, winding ${derivedWinding.join(',')}; `
  + `${rasterCalls.length} raster calls derived; ${dispatch.length} dispatch, ${area.length} area, `
  + `${cull.length} cull, ${sort.length} sort, ${outcode.length} outcode sites; `
  + `depth-key scale ${DEPTH_KEY_SCALE}`);
console.log(`runtime: ${dump.visibleCount}/${dump.faceCount} faces kept, ${dump.callCount} calls to `
  + `${dump.callee} (submode ${submodeCase}), arg3 ${dump.arg3}; `
  + `${dump.callCount * 12} argument dwords re-measured, ${argMismatch} mismatches`);
