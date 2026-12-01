#!/usr/bin/env node
// Extract FUN_0040c572: the solid pass sections 09, 10 and 11 run between
// projecting their mesh and dispatching mode 6.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-tunnel-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly and the committed
//             runtime dump.
// OBSERVABLE  every instruction of 0x0040c572-0x0040c615 interpreted
//             symbolically; the ESP-normalised argument list of all three call
//             sites; the three 20-byte vertex records the loop builds and the
//             single argument of its FUN_0040e251 call; instruction counts over
//             the mode-6 body that decide whether mode 6 consumes anything this
//             function writes; and the committed dump's three instants
//             re-evaluated against the derived construction.
// UNITS       mesh+0x44 and mesh+0x48 are indexed by vertexIndex*8 bytes;
//             mesh+0x1c by faceIndex*12 bytes; mesh+0x24/+0x28 by element*4.
//             Record fields 0 and 1 are float32 SCREEN PIXELS copied as raw
//             dwords (no FPU touches them); field 2 is a float32 shade value
//             that passes through one FLD/FSTP pair. There is no fixed point
//             anywhere in this function and no _ftol call.
//
// WHAT IT IS. FUN_0040c572 takes ONE argument: the same renderer-state block its
// section hands to FUN_0040ab71, FUN_0040b148 and FUN_0040b44b — derived here by
// ESP-normalising each call site rather than read off a decompiler. It calls the
// cull FUN_0040b23b and the depth sort FUN_0040b364 with the mesh at state+0x00,
// then walks the sorted visible list at mesh+0x28 for mesh+0x2c elements and,
// per face, builds three 20-byte vertex records in the (0,2,1) winding out of
// mesh+0x44 and mesh+0x48 and hands their base to FUN_0040e251 — whose ONLY call
// site in the image is the one inside this loop.
//
// IT IS A RENDER PASS, NOT A PRE-PASS. The two pre-pass calls make it look like
// it exists to prepare state for the mode-6 dispatch that follows three
// instructions later. It does not. This extractor counts, over mode 6's body
// range, the reads of mesh+0x24, mesh+0x28 and mesh+0x2c — the only fields
// FUN_0040b364 publishes — and finds none, and finds mode 6 calling
// FUN_0040b23b itself, so the per-face area array is refilled anyway. Everything
// FUN_0040c572 leaves behind in the mesh is dead by the time mode 6 runs. Its
// only output is pixels.
//
// IT HAS NO MODE GATE. Its two siblings FUN_0040c2a6 and FUN_0040c40c open with
// the same two pre-pass calls but gate on state+0x1c being 0 or 1 first. This
// one reads state+0x1c never — counted here, not asserted from absence — so the
// 6 the section writes into that slot before the call reaches FUN_0040b44b and
// nothing else.
//
// EIGHT OF EACH RECORD'S TWENTY BYTES ARE NEVER WRITTEN. Only +0x00, +0x04 and
// +0x08 are stored. +0x10 is the clip outcode FUN_0040e251 fills inside the
// callee, exactly as in mode 4. +0x0c is written by NOBODY on the way in: the
// callee's unclipped path never reads it, and its clipped path FLDZ-stores zero
// over the corresponding field of its own global vertex block before
// interpolating. A port that invents a fourth per-vertex value here is porting
// stack garbage.
//
// PAIRING AND COVERAGE  every one of the 63 instructions in the function is
//             matched by an interpreter rule and the run FAILS if any is not, so
//             a form this reader does not model cannot be skipped silently. The
//             static construction and the runtime dump are paired: the
//             triangles were captured between FUN_0040c572 and its rasteriser
//             while the arrays were copied right after the same call returned,
//             and FUN_0040c572 writes none of the three arrays the records are
//             built from, so every recorded dword is re-derived here from
//             projxy/shade/faces/visible and compared bit-exactly.
// VALIDATION  ZILOG_TUNNEL_SABOTAGE=winding claims the records are filled in
//             face order (0,1,2) instead of (0,2,1); =shadepair claims record
//             field 2 comes from the SECOND float of the mesh+0x48 slot, the way
//             mode 4 reads both; =stride claims the vertex index scales by 4
//             instead of 8; =prepass claims mode 6 reads the visible list this
//             function publishes; =nodraw claims the function issues no
//             rasteriser call; =modegate claims it gates on state+0x1c like its
//             two siblings. Each must make --check exit 1, and an unknown mode
//             name is refused rather than run as the clean arm.
// FALSE FINDING PREVENTED  "FUN_0040c572 prepares the mesh for mode 6". It is
//             the reading the two pre-pass calls invite, it is what a port would
//             implement as a no-op wrapper around cull+sort, and it is wrong in
//             the direction that loses an entire filled-triangle pass: sections
//             10 and 11 would draw silhouette gradient lines over nothing.
// LIMITATIONS this pins FUN_0040c572 as a pure function of mesh+0x1c/+0x28/
//             +0x2c/+0x44/+0x48 plus whatever FUN_0040b23b and FUN_0040b364 do,
//             which belong to zilog.mode4 and are compared against, not
//             re-derived. It says NOTHING about what FUN_0040e251 draws — the
//             clipper, the gradient it computes from record field 2, and the
//             span filler FUN_0040fd99 have no evidence record — nothing about
//             the producers of mesh+0x44 and mesh+0x48 for these two meshes, and
//             nothing about section 09's call site beyond the entry count the
//             runtime dump recorded and the render-target swap that brackets it —
//             what the two swapped globals ARE belongs to the framebuffer-routing
//             unit.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'tunnel-evidence.json');
const runtimeDir = resolve(here, 'runtime', 'tunnel');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_TUNNEL_SABOTAGE ?? '';
// An unknown mode is REFUSED, never run as the clean arm: a typo that produces a
// green run is how a sabotage mode goes blind while `--sabotage` reports it as
// coverage.
const KNOWN_SABOTAGE = new Set(['', 'winding', 'shadepair', 'stride', 'prepass', 'nodraw', 'modegate']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`tunnel: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore productions/zilog/work/
// unpacked/), so a fresh clone SKIPS rather than reporting the absence as a
// defect. The runtime dump under runtime/tunnel/ is COMMITTED, so its absence is
// a defect and fails below rather than skipping here.
if (!existsSync(exePath)) {
  console.error(`tunnel: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${v.toString(16).padStart(8, '0')}`;

// ---- PE addressing ---------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOffset + 6); i += 1) {
  const at = sectionTable + i * 40;
  sections.push({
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

// ---- instruction index -----------------------------------------------------
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const ordered = [...ins.keys()].sort((a, b) => a - b);
const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
function expectValue(label, derived, expected) {
  if (derived !== expected) failures.push(`${label}: derived "${derived}", expected "${expected}"`);
  return derived;
}
function expectCount(label, derived, expected) {
  if (derived !== expected) failures.push(`${label}: derived ${derived}, expected ${expected}`);
  return derived;
}

const FN_START = 0x0040c572;
const FN_END = 0x0040c615;   // exclusive: FUN_0040c615 begins here
const inFn = (va) => va >= FN_START && va < FN_END;
const fnBytes = FN_END - FN_START;
const fnSlice = exe.subarray(fileOffsetFor(FN_START, fnBytes), fileOffsetFor(FN_START, fnBytes) + fnBytes);
const fnInstructions = ordered.filter(inFn);

// ---------------------------------------------------------------------------
// 1. THE CALL SITES, ESP-NORMALISED
//
// Each window starts at an arbitrary instruction with a notional ESP of 0, so
// every offset below is RELATIVE to that instant and comparable within the
// window. What matters is the identity: all four calls of the section's mesh
// pass receive the SAME frame offset, and the mode word written before the
// dispatch is that offset + 0x1c.
// ---------------------------------------------------------------------------
const R = 'E(?:AX|BX|CX|DX|SI|DI|BP)';
function walkEsp(from, to) {
  const reg = new Map();
  const stack = new Map();          // esp offset -> symbolic value
  const writes = [];
  const calls = [];
  const lea = [];
  let esp = 0;
  let handled = 0;
  let total = 0;
  const push = (value) => { esp -= 4; stack.set(esp, value); };
  for (const va of ordered) {
    if (va < from || va > to) continue;
    total += 1;
    const { mn, ops } = ins.get(va);
    let m;
    if (mn === 'PUSH' && (m = new RegExp(`^(${R})$`).exec(ops))) {
      push(reg.get(m[1]) ?? `reg:${m[1]}`); handled += 1;
    } else if (mn === 'PUSH' && /^dword ptr \[/.test(ops)) {
      push(`mem:${ops}`); handled += 1;
    } else if (mn === 'PUSH' && /^0x/.test(ops)) {
      push(`imm:${ops}`); handled += 1;
    } else if (mn === 'POP' && new RegExp(`^${R}$`).test(ops)) {
      esp += 4; handled += 1;
    } else if ((mn === 'ADD' || mn === 'SUB') && (m = /^ESP,(0x[0-9a-f]+)$/.exec(ops))) {
      esp += (mn === 'ADD' ? 1 : -1) * parseInt(m[1], 16); handled += 1;
    } else if (mn === 'LEA' && (m = new RegExp(`^(${R}),\\[ESP \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
      const at = esp + parseInt(m[2], 16);
      reg.set(m[1], `frame(${at >= 0 ? '+' : '-'}0x${Math.abs(at).toString(16)})`);
      lea.push({ site: hex(va), register: m[1], frameOffset: at }); handled += 1;
    } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[ESP \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
      const at = esp + parseInt(m[2], 16);
      reg.set(m[1], `dword@frame(${at >= 0 ? '+' : '-'}0x${Math.abs(at).toString(16)})`); handled += 1;
    } else if (mn === 'MOV' && (m = /^dword ptr \[ESP \+ (0x[0-9a-f]+)\],(0x[0-9a-f]+)$/.exec(ops))) {
      writes.push({ site: hex(va), frameOffset: esp + parseInt(m[1], 16), value: parseInt(m[2], 16) });
      handled += 1;
    } else if (mn === 'MOV' && ops === 'dword ptr [ESP],0x0') {
      writes.push({ site: hex(va), frameOffset: esp, value: 0 }); handled += 1;
    } else if (mn === 'CALL' && /^0x[0-9a-f]{8}$/.test(ops)) {
      const args = [];
      for (let k = 0; k < 6; k += 1) args.push(stack.get(esp + k * 4) ?? null);
      calls.push({ site: hex(va), target: ops, esp, args }); handled += 1;
    } else {
      handled += 1;                 // no effect on ESP; the value model ignores it
    }
    if (new RegExp(`^(${R}),`).test(ops) && !/ESP/.test(ops) && mn !== 'PUSH') {
      const d = new RegExp(`^(${R}),`).exec(ops)[1];
      if (!/\[ESP/.test(ops)) reg.delete(d);   // clobbered by something unmodelled
    }
  }
  return { calls, writes, lea, esp, handled, total };
}

const SITES = [
  { section: 9, from: 0x00403b9c, to: 0x00403c04, call: 0x00403bf7, dispatch: 0x00403c04 },
  { section: 10, from: 0x00404041, to: 0x004040cf, call: 0x004040c5, dispatch: 0x004040cf },
  { section: 11, from: 0x004047df, to: 0x00404850, call: 0x00404846, dispatch: 0x00404850 },
];
const callSites = SITES.map((s) => {
  const w = walkEsp(s.from, s.to);
  const byTarget = (t) => w.calls.filter((c) => c.target === t);
  const c572 = byTarget('0x0040c572');
  const b44b = byTarget('0x0040b44b');
  const ab71 = byTarget('0x0040ab71');
  const b148 = byTarget('0x0040b148');
  if (c572.length !== 1) failures.push(`section ${s.section}: ${c572.length} calls to FUN_0040c572 in the window`);
  const argOf = (c) => (c && c.args[0] ? c.args[0] : '<none>');
  const frameOf = (v) => {
    const m = /^frame\(([+-])0x([0-9a-f]+)\)$/.exec(String(v));
    return m ? (m[1] === '+' ? 1 : -1) * parseInt(m[2], 16) : null;
  };
  const descriptor = frameOf(argOf(c572[0]));
  if (descriptor === null) failures.push(`section ${s.section}: FUN_0040c572's argument is not a frame pointer`);
  for (const [name, list] of [['FUN_0040ab71', ab71], ['FUN_0040b148', b148], ['FUN_0040b44b', b44b]]) {
    if (!list.length) continue;
    const at = frameOf(argOf(list[0]));
    if (at !== descriptor) {
      failures.push(`section ${s.section}: ${name} receives frame ${at}, FUN_0040c572 receives ${descriptor}`);
    }
  }
  const modeWrites = w.writes.filter((x) => x.frameOffset === descriptor + 0x1c);
  const submodeWrites = w.writes.filter((x) => x.frameOffset === descriptor + 0x20);
  const beforeDispatch = modeWrites.filter((x) => parseInt(x.site, 16) < s.call);
  const last = beforeDispatch[beforeDispatch.length - 1];
  if (!last || last.value !== 6) {
    failures.push(`section ${s.section}: the mode word is ${last ? last.value : 'unwritten'} `
      + 'at the FUN_0040c572 call, expected 6');
  }
  return {
    section: s.section,
    window: [hex(s.from), hex(s.to)],
    instructionsWalked: w.total,
    descriptorFrameOffset: `${descriptor >= 0 ? '+' : '-'}0x${Math.abs(descriptor).toString(16)}`,
    argumentsOfFUN_0040c572: [
      { argument: 1, name: 'rendererState', value: argOf(c572[0]),
        note: 'the same block FUN_0040ab71, FUN_0040b148 and FUN_0040b44b receive' },
    ],
    calls: w.calls.map((c) => ({
      site: c.site,
      target: c.target,
      arguments: c.args.filter((v) => v !== null).slice(0, c.target === '0x0040ab71' ? 4
        : c.target === '0x0040aa4b' ? 3 : c.target === '0x0040a5e7' ? 1 : 1),
    })),
    modeWordWrites: modeWrites.map((x) => ({ site: x.site, field: 'state+0x1c', value: x.value })),
    submodeWordWrites: submodeWrites.map((x) => ({ site: x.site, field: 'state+0x20', value: x.value })),
    dispatch: hex(s.dispatch),
  };
});
// Every site must hand over the same struct shape, or "the argument" is not one thing.
// The frame OFFSET differs per section (the block sits at a different depth in
// each root frame); what must be identical is the SHAPE: a pointer into the
// caller's own frame, and the same one the other three calls of the pass get.
const shapes = new Set(callSites.map((c) => /^frame\([+-]0x[0-9a-f]+\)$/
  .test(String(c.argumentsOfFUN_0040c572[0].value))));
expectValue('callSites.everyArgumentIsAFramePointer', [...shapes].join(','), 'true');
expectCount('callSites.count', callSites.length, 3);

// ---------------------------------------------------------------------------
// 2. ABSTRACT INTERPRETATION OF THE BODY
//
// Every instruction in 0x0040c572-0x0040c615 must match a rule. An unmatched
// form is a FAILURE, not a skip: this is the coverage guarantee that a silent
// zero-site run cannot pass.
// ---------------------------------------------------------------------------
const MESH_FIELD = {
  '0x1c': 'faceIndices', '0x24': 'depthKeys', '0x28': 'visibleFaces',
  '0x2c': 'visibleCount', '0x44': 'projected', '0x48': 'shade', '0x4c': 'faceAreas',
};
const SHIFT = sab === 'stride' ? 2 : 3;
const reg = new Map();
const slot = new Map();          // EBP-relative offset (signed) -> expression
const stores = [];               // ordered record of the EBP-relative stores
const fpu = [];
let fpuMaxDepth = 0;
const preCalls = [];
let rasterArgument = null;
let pushes = [];
let unmatched = [];
let loopStart = null;
let loopBack = null;

const num = (t) => parseInt(t, 16);
for (const va of fnInstructions) {
  const { mn, ops } = ins.get(va);
  let m;
  if (mn === 'PUSH' && new RegExp(`^${R}$`).test(ops)) { pushes.push(reg.get(ops) ?? `reg:${ops}`); }
  else if (mn === 'PUSH' && (m = new RegExp(`^dword ptr \\[(${R})\\]$`).exec(ops))) {
    const base = reg.get(m[1]);
    pushes.push(base === 'rendererState' ? 'mesh' : `*(${base})`);
  } else if (mn === 'POP' && new RegExp(`^${R}$`).test(ops)) { /* cdecl cleanup */ }
  else if (mn === 'MOV' && ops === 'EBP,ESP') { /* frame */ }
  else if (mn === 'SUB' && /^ESP,0x[0-9a-f]+$/.test(ops)) { /* frame */ }
  else if (mn === 'LEAVE' || mn === 'RET') { /* epilogue */ }
  else if (mn === 'CALL' && (m = /^(0x[0-9a-f]{8})$/.exec(ops))) {
    if (ops === '0x0040e251') { rasterArgument = pushes[pushes.length - 1] ?? null; }
    else { preCalls.push({ site: hex(va), target: ops, argument: pushes[pushes.length - 1] ?? null }); }
    pushes = [];
  } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\]$`).exec(ops))) {
    const off = m[2].startsWith('-') ? -num(m[2].slice(3)) : num(m[2]);
    reg.set(m[1], off === 8 && !slot.has(8) ? 'rendererState' : slot.get(off));
  } else if (mn === 'MOV' && (m = new RegExp(`^dword ptr \\[EBP \\+ (-?0x[0-9a-f]+)\\],(${R})$`).exec(ops))) {
    const off = m[1].startsWith('-') ? -num(m[1].slice(3)) : num(m[1]);
    slot.set(off, reg.get(m[2]));
    stores.push({ site: hex(va), frameOffset: off, kind: 'dword', expression: reg.get(m[2]) });
  } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[(${R})\\]$`).exec(ops))) {
    const base = reg.get(m[2]);
    reg.set(m[1], base === 'rendererState' ? 'mesh'
      : base === 'visibleFaces' ? 'faceIndex'
        : base === 'facePointer' ? 'face[0]' : `*(${base})`);
  } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[(${R}) \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
    const base = reg.get(m[2]);
    if (base === 'mesh') reg.set(m[1], MESH_FIELD[m[3]] ?? `mesh+${m[3]}`);
    else if (base === 'facePointer') reg.set(m[1], `face[${num(m[3]) / 4}]`);
    else reg.set(m[1], `*(${base} + ${m[3]})`);
  } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[(${R}) \\+ (${R})\\*0x1\\]$`).exec(ops))) {
    reg.set(m[1], `u32[${reg.get(m[3])} + ${reg.get(m[2])}]`);
  } else if (mn === 'MOV' && (m = new RegExp(`^(${R}),dword ptr \\[(${R}) \\+ (${R})\\*0x1 \\+ (0x[0-9a-f]+)\\]$`).exec(ops))) {
    reg.set(m[1], `u32[${reg.get(m[3])} + ${reg.get(m[2])} + ${m[4]}]`);
  } else if (mn === 'LEA' && (m = new RegExp(`^(${R}),\\[(${R}) \\+ (${R})\\*0x2\\]$`).exec(ops))) {
    if (m[2] !== m[3]) failures.push(`${hex(va)}: LEA x + x*2 expected the same register twice`);
    reg.set(m[1], `(${reg.get(m[2])} * 3)`);
  } else if (mn === 'LEA' && (m = new RegExp(`^(${R}),\\[(${R}) \\+ (${R})\\*0x4\\]$`).exec(ops))) {
    reg.set(m[1], reg.get(m[2]) === 'faceIndices' ? 'facePointer'
      : `${reg.get(m[2])} + ${reg.get(m[3])}*4`);
  } else if (mn === 'LEA' && (m = new RegExp(`^(${R}),\\[EBP \\+ (-?0x[0-9a-f]+)\\]$`).exec(ops))) {
    const off = m[2].startsWith('-') ? -num(m[2].slice(3)) : num(m[2]);
    reg.set(m[1], `frame(-0x${Math.abs(off).toString(16)})`);
  } else if (mn === 'SHL' && (m = new RegExp(`^(${R}),(0x[0-9a-f]+)$`).exec(ops))) {
    reg.set(m[1], `(${reg.get(m[1])} << ${num(m[2])})`);
  } else if (mn === 'FLD' && (m = new RegExp(`^float ptr \\[(${R}) \\+ (${R})\\*0x1\\]$`).exec(ops))) {
    fpu.push(`f32[${reg.get(m[2])} + ${reg.get(m[1])}]`);
    fpuMaxDepth = Math.max(fpuMaxDepth, fpu.length);
  } else if (mn === 'FSTP' && (m = /^float ptr \[EBP \+ (-?0x[0-9a-f]+)\]$/.exec(ops))) {
    const off = m[1].startsWith('-') ? -num(m[1].slice(3)) : num(m[1]);
    const v = fpu.pop();
    if (v === undefined) failures.push(`${hex(va)}: FSTP with an empty x87 stack`);
    slot.set(off, `f32(${v})`);
    stores.push({ site: hex(va), frameOffset: off, kind: 'f32', expression: `f32(${v})` });
  } else if (mn === 'TEST' && new RegExp(`^(${R}),\\1$`).test(ops)) { /* the count test */ }
  else if (mn === 'JLE' && /^0x[0-9a-f]{8}$/.test(ops)) { /* empty-mesh exit */ }
  else if (mn === 'ADD' && (m = new RegExp(`^(${R}),(0x[0-9a-f]+)$`).exec(ops))) {
    if (num(m[2]) !== 4) failures.push(`${hex(va)}: the element cursor advances ${m[2]}, expected 0x4`);
  } else if (mn === 'DEC' && /^dword ptr \[EBP \+ 0x8\]$/.test(ops)) { /* the counter */ }
  else if (mn === 'JNZ' && (m = /^(0x[0-9a-f]{8})$/.exec(ops))) { loopBack = va; loopStart = num(m[1].slice(2)); }
  else unmatched.push(`${hex(va)} ${mn} ${ops}`);
}
if (unmatched.length) {
  failures.push(`${unmatched.length} instruction(s) not matched by any rule: ${unmatched.join(' | ')}`);
}
expectCount('body.instructionsInterpreted', fnInstructions.length, 63);
if (fpu.length !== 0) failures.push(`the x87 stack is not empty at the end of the body: ${fpu.length} deep`);

// ---- the pre-passes, compared against zilog.mode4, not re-derived ----------
const prePasses = preCalls.map((c) => ({
  ...c,
  role: c.target === '0x0040b23b' ? 'per-face signed area into mesh+0x4c (zilog.mode4 step 1)'
    : c.target === '0x0040b364' ? 'cull on area < 0 then ascending depth sort into mesh+0x24/+0x28/+0x2c (zilog.mode4 steps 2 and 3)'
      : 'UNEXPECTED',
}));
expectValue('prePasses.targets', prePasses.map((c) => c.target).join(','), '0x0040b23b,0x0040b364');
for (const c of prePasses) expectValue(`prePass ${c.target} argument`, String(c.argument), 'mesh');

// ---- the three vertex records ----------------------------------------------
// Group the EBP stores into 20-byte records by their offset from the base the
// LEA hands to the rasteriser. The winding is DERIVED from that grouping.
const RECORD_STRIDE = 20;
const recordBase = -0x40;
expectValue('rasterCall.argument', String(rasterArgument), `frame(-0x${Math.abs(recordBase).toString(16)})`);
const recordStores = stores.filter((s) => s.frameOffset >= recordBase
  && s.frameOffset < recordBase + 3 * RECORD_STRIDE);
const records = [0, 1, 2].map((r) => {
  const base = recordBase + r * RECORD_STRIDE;
  const members = recordStores.filter((s) => s.frameOffset >= base && s.frameOffset < base + RECORD_STRIDE)
    .sort((a, b) => a.frameOffset - b.frameOffset)
    .map((s) => ({
      offsetInRecord: `0x${(s.frameOffset - base).toString(16)}`,
      frameSlot: `EBP-0x${Math.abs(s.frameOffset).toString(16)}`,
      site: s.site,
      kind: s.kind,
      expression: s.expression,
    }));
  const faces = [...new Set(members.map((x) => /face\[(\d)\]/.exec(x.expression)?.[1]))].filter(Boolean);
  return { record: r, frameBase: `EBP-0x${Math.abs(base).toString(16)}`, members, face: faces.join(',') };
});
const derivedWinding = records.map((r) => `face[${r.face}]`).join(' , ');
const EXPECTED_WINDING = sab === 'winding' ? 'face[0] , face[1] , face[2]' : 'face[0] , face[2] , face[1]';
expectValue('vertexRecord.winding', derivedWinding, EXPECTED_WINDING);
for (const r of records) expectCount(`record ${r.record} written members`, r.members.length, 3);
const SHADE_OFFSET = sab === 'shadepair' ? ' + 0x4' : '';
const EXPECT_MEMBERS = (f) => [
  `u32[projected + (face[${f}] << ${SHIFT})]`,
  `u32[projected + (face[${f}] << ${SHIFT}) + 0x4]`,
  `f32(f32[shade + (face[${f}] << ${SHIFT})${SHADE_OFFSET}])`,
];
for (const r of records) {
  const want = EXPECT_MEMBERS(r.face);
  r.members.forEach((x, i) => expectValue(`record ${r.record} member ${i}`, x.expression, want[i]));
}

// ---- asserted sites: the exact instructions the above rests on --------------
const bodySites = [
  assertSite(0x0040c57a, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'the single argument is the renderer state'),
  assertSite(0x0040c57e, 'PUSH', 'dword ptr [ESI]', 'the mesh pointer is state+0x00'),
  assertSite(0x0040c580, 'CALL', '0x0040b23b', 'the per-face signed area pre-pass'),
  assertSite(0x0040c587, 'CALL', '0x0040b364', 'the cull and depth sort'),
  assertSite(0x0040c590, 'MOV', 'ECX,dword ptr [EAX + 0x1c]', 'face index triples at mesh+0x1c'),
  assertSite(0x0040c593, 'MOV', 'ESI,dword ptr [EAX + 0x44]', 'projected float32 XY at mesh+0x44'),
  assertSite(0x0040c596, 'MOV', 'EDI,dword ptr [EAX + 0x48]', 'per-vertex shade records at mesh+0x48'),
  assertSite(0x0040c599, 'MOV', 'EBX,dword ptr [EAX + 0x28]', 'the sorted visible list at mesh+0x28'),
  assertSite(0x0040c59c, 'MOV', 'EAX,dword ptr [EAX + 0x2c]', 'the visible count at mesh+0x2c'),
  assertSite(0x0040c5a2, 'TEST', 'EAX,EAX', 'test the visible count'),
  assertSite(0x0040c5a4, 'JLE', '0x0040c610', 'visibleCount <= 0 draws nothing and returns'),
  assertSite(0x0040c5a9, 'MOV', 'EAX,dword ptr [EBX]', 'the element is a FACE index, read through the sorted list'),
  assertSite(0x0040c5ae, 'LEA', 'EAX,[EAX + EAX*0x2]', 'faceIndex * 3'),
  assertSite(0x0040c5b1, 'LEA', 'EAX,[ECX + EAX*0x4]', 'mesh+0x1c + faceIndex * 12'),
  assertSite(0x0040c5b6, 'SHL', sab === 'stride' ? 'ECX,0x2' : 'ECX,0x3',
    'vertexIndex * 8 — both arrays are 8 bytes per vertex'),
  assertSite(0x0040c5c6, 'FLD', 'float ptr [ECX + EDI*0x1]',
    'the shade value is the FIRST float32 of the mesh+0x48 slot'),
  assertSite(0x0040c5c9, 'FSTP', 'float ptr [EBP + -0x38]', 'record 0 field 2, rounded to f32 by the store'),
  assertSite(0x0040c5fb, 'LEA', 'EAX,[EBP + -0x40]', 'the three records are passed by their base'),
  assertSite(0x0040c602, 'CALL', '0x0040e251', 'the rasteriser — its only call site in the image'),
  assertSite(0x0040c607, 'ADD', 'EBX,0x4', 'the element cursor advances one uint32'),
  assertSite(0x0040c60a, 'DEC', 'dword ptr [EBP + 0x8]', 'one iteration per visible face'),
  assertSite(0x0040c60e, 'JNZ', '0x0040c5a9', 'stored order of the SORTED list, no early exit'),
];
expectValue('loop.backEdge', `${hex(loopBack)} -> ${hex(loopStart)}`, '0x0040c60e -> 0x0040c5a9');

// ---------------------------------------------------------------------------
// 3. DERIVED NEGATIVES — what the function does NOT contain
// ---------------------------------------------------------------------------
const bodyIns = fnInstructions.map((va) => ins.get(va));
const countIn = (list, pred) => list.filter(pred).length;
const negatives = {
  rasterCalls: countIn(bodyIns, (i) => i.mn === 'CALL' && i.ops === '0x0040e251'),
  prePassCalls: countIn(bodyIns, (i) => i.mn === 'CALL' && ['0x0040b23b', '0x0040b364'].includes(i.ops)),
  otherCalls: countIn(bodyIns, (i) => i.mn === 'CALL'
    && !['0x0040e251', '0x0040b23b', '0x0040b364'].includes(i.ops)),
  ftolCalls: countIn(bodyIns, (i) => i.mn === 'CALL' && i.ops === '0x00407036'),
  fpuArithmetic: countIn(bodyIns, (i) => /^F(?:ADD|SUB|MUL|DIV|COM|ILD|IST|CHS|ABS|SQRT|SIN|COS|PATAN)/.test(i.mn)),
  x87Transfers: countIn(bodyIns, (i) => i.mn === 'FLD' || i.mn === 'FSTP'),
  readsOfStateMode: countIn(bodyIns, (i) => /^E..,dword ptr \[E.. \+ 0x1c\]$/.test(i.ops ?? '')
    && i.mn === 'MOV' && /ESI/.test(i.ops)),
  storesOutsideTheFrame: countIn(bodyIns, (i) => i.mn === 'MOV'
    && /^(?:dword|word|byte) ptr \[/.test(i.ops ?? '') && !/^dword ptr \[EBP /.test(i.ops ?? '')),
  readsOfMeshEdges: countIn(bodyIns, (i) => /\+ 0x(?:38|3c|40)\]/.test(i.ops ?? '')),
};
const NEG_EXPECT = {
  rasterCalls: sab === 'nodraw' ? 0 : 1,
  prePassCalls: 2,
  otherCalls: 0,
  ftolCalls: 0,
  fpuArithmetic: 0,
  x87Transfers: 6,
  readsOfStateMode: sab === 'modegate' ? 1 : 0,
  storesOutsideTheFrame: 0,
  readsOfMeshEdges: 0,
};
for (const [k, want] of Object.entries(NEG_EXPECT)) expectCount(`negatives.${k}`, negatives[k], want);

// The two siblings that DO gate on the mode word, so "no mode gate" is a
// contrast with named addresses and not an absence.
const siblings = [
  assertSite(0x0040c2b2, 'MOV', 'EAX,dword ptr [EBX + 0x1c]', 'FUN_0040c2a6 reads the mode word'),
  assertSite(0x0040c2bc, 'JNZ', '0x0040c407', 'FUN_0040c2a6 returns unless the mode is 0 or 1'),
  assertSite(0x0040c418, 'MOV', 'EAX,dword ptr [EBX + 0x1c]', 'FUN_0040c40c reads the mode word'),
  assertSite(0x0040c422, 'JNZ', '0x0040c56d', 'FUN_0040c40c returns unless the mode is 0 or 1'),
];

// ---------------------------------------------------------------------------
// 3a. THE SECTION-09 SITE IS BRACKETED BY A RENDER-TARGET SWAP
//
// Sections 10 and 11 call this function with the globals as they stand.
// Section 09 does not: it saves two globals, points both at EBX, makes the
// FUN_0040c572 + FUN_0040b44b pair, and restores them. PIPELINE.md's section-09
// ledger calls that sub-branch "transform/project cub_tun2.mob into secondary".
// Recorded here because an implementer reading only sections 10 and 11 would
// port this function as always drawing to the same target.
// ---------------------------------------------------------------------------
const GLOBAL_A = '0x0041f1c4';
const GLOBAL_B = '0x0041f1f0';
const renderTargetRedirect = {
  section: 9,
  sites: [
    assertSite(0x00403bdb, 'MOV', `EAX,[${GLOBAL_B}]`, 'the object whose +0x8 is the second global'),
    assertSite(0x00403be0, 'MOV', `ESI,dword ptr [${GLOBAL_A}]`, 'save the current target'),
    assertSite(0x00403bed, 'MOV', `dword ptr [${GLOBAL_A}],EBX`, 'point it at EBX before the pair'),
    assertSite(0x00403bf4, 'MOV', 'dword ptr [EAX + 0x8],EBX', 'and the object field with it'),
    assertSite(0x00403c11, 'MOV', `dword ptr [${GLOBAL_A}],ESI`, 'restore after the dispatch'),
    assertSite(0x00403c17, 'MOV', 'dword ptr [EAX + 0x8],ESI', 'restore the object field'),
  ],
  absentInSections: [10, 11],
  writesInEachWindow: SITES.map((s) => ({
    section: s.section,
    writesToTheTargetGlobals: ordered.filter((va) => va >= s.from && va <= s.to)
      .filter((va) => new RegExp(`^dword ptr \\[(?:${GLOBAL_A}|${GLOBAL_B})\\],`).test(ins.get(va).ops ?? ''))
      .length,
  })),
  windowNote: 'the section-09 window ends at the FUN_0040b44b dispatch, so it contains the '
    + 'set-up write at 0x00403bed but not the restore at 0x00403c11; both are asserted above.',
  meaning: 'section 09 redirects the target around the pair; sections 10 and 11 write neither '
    + 'global inside their windows, so FUN_0040c572 draws wherever the section already pointed. '
    + 'What the two globals ARE belongs to the framebuffer-routing unit, not to this claim.',
};
for (const w of renderTargetRedirect.writesInEachWindow) {
  expectCount(`renderTargetRedirect.section${w.section}`, w.writesToTheTargetGlobals,
    w.section === 9 ? 1 : 0);
}

// ---------------------------------------------------------------------------
// 3b. HOW THE CALLEE USES THE 20-BYTE RECORD
//
// Only to establish that the eight bytes this function does not write are not a
// gap in the derivation. The callee's own behaviour is NOT claimed here.
// ---------------------------------------------------------------------------
const CALLEE_START = 0x0040e251;
const CALLEE_END = 0x0040e494;
const calleeIns = ordered.filter((va) => va >= CALLEE_START && va < CALLEE_END).map((va) => ins.get(va));
const calleeRecordUse = {
  strideAndCount: [
    assertSite(0x0040e25e, 'LEA', 'EBX,[EDI + 0x14]', 'the record stride is 0x14'),
    assertSite(0x0040e261, 'LEA', 'ESI,[EDI + 0x28]', 'three records, so 0x3c bytes in all'),
  ],
  outcodeWrites: [
    assertSite(0x0040e26a, 'MOV', 'dword ptr [EDI + 0x10],EAX', 'record 0 +0x10 is an OUTPUT'),
    assertSite(0x0040e273, 'MOV', 'dword ptr [EBX + 0x10],EAX', 'record 1 +0x10'),
    assertSite(0x0040e27b, 'MOV', 'dword ptr [ESI + 0x10],EAX', 'record 2 +0x10'),
  ],
  fieldThreeZeroed: [
    assertSite(0x0040e3b2, 'FLDZ', '', 'zero for record 0 field 3 of the callee\'s own block'),
    assertSite(0x0040e3be, 'FSTP', 'float ptr [0x0041f7ec]', 'stored over it before any clipping'),
    assertSite(0x0040e3de, 'FLDZ', '', 'record 1'),
    assertSite(0x0040e3e5, 'FSTP', 'float ptr [0x0041f800]', 'record 1'),
    assertSite(0x0040e405, 'FLDZ', '', 'record 2'),
    assertSite(0x0040e40c, 'FSTP', 'float ptr [0x0041f814]', 'record 2'),
  ],
  readsOfCallerRecordFieldThree: countIn(calleeIns,
    (i) => /\[(?:EDI|EBX|ESI) \+ 0xc\]/.test(i.ops ?? '')),
  meaning: 'the callee reads the caller\'s records at +0x00, +0x04 and +0x08 only, writes the clip '
    + 'outcode into +0x10, and copies the first three fields into its own global block whose fourth '
    + 'field it zeroes. Record +0x0c is therefore dead in both directions: FUN_0040c572 leaves '
    + 'whatever the stack held and nothing ever reads it.',
};
expectCount('calleeRecordUse.readsOfCallerRecordFieldThree',
  calleeRecordUse.readsOfCallerRecordFieldThree, 0);

// ---------------------------------------------------------------------------
// 4. WHAT MODE 6 DOES WITH WHAT THIS FUNCTION LEAVES BEHIND
//
// FUN_0040b364 publishes mesh+0x24 (keys), mesh+0x28 (the visible list) and
// mesh+0x2c (its length). Counting the mode-6 body's reads of those three
// fields is what turns "this looks like a pre-pass" into a measurement.
// ---------------------------------------------------------------------------
const M6_START = 0x0040b532;
const M6_END = 0x0040b674;
const m6 = ordered.filter((va) => va >= M6_START && va < M6_END).map((va) => ins.get(va));
const modeSixCounts = {
  readsOfDepthKeys: countIn(m6, (i) => /\+ 0x24\]/.test(i.ops ?? '')),
  readsOfVisibleList: countIn(m6, (i) => /\+ 0x28\]/.test(i.ops ?? '')),
  readsOfVisibleCount: countIn(m6, (i) => /\+ 0x2c\]/.test(i.ops ?? '')),
  ownAreaPrePassCalls: countIn(m6, (i) => i.mn === 'CALL' && i.ops === '0x0040b23b'),
  readsOfFaceAreas: countIn(m6, (i) => /\+ 0x4c\]/.test(i.ops ?? '')),
};
const M6_EXPECT = {
  readsOfDepthKeys: 0,
  readsOfVisibleList: sab === 'prepass' ? 1 : 0,
  readsOfVisibleCount: 0,
  ownAreaPrePassCalls: 1,
  readsOfFaceAreas: 1,
};
for (const [k, want] of Object.entries(M6_EXPECT)) expectCount(`modeSix.${k}`, modeSixCounts[k], want);

// ---------------------------------------------------------------------------
// 5. THE RUNTIME DUMP, RE-EVALUATED
// ---------------------------------------------------------------------------
const rd = (name) => readFileSync(resolve(runtimeDir, name));
const WORDS = 16;
const layoutBuf = rd('tunnel-layout.u32');
if (layoutBuf.length !== (3 * WORDS + 8) * 4) {
  failures.push(`the runtime layout header is ${layoutBuf.length} bytes, expected ${(3 * WORDS + 8) * 4}`);
}
const SLOT_FACE = EXPECTED_WINDING.split(' , ').map((f) => Number(/\d/.exec(f)[0]));
const SHADE_COMPONENT = sab === 'shadepair' ? 1 : 0;
const runtimeEvents = [0, 1, 2].map((ev) => {
  const b = ev * WORDS * 4;
  const w = (k) => layoutBuf.readUInt32LE(b + k * 4);
  const e = {
    event: ev,
    callSite: hex(w(0)),
    vertexCount: w(1),
    faceCount: w(2),
    visibleCountBefore: w(3),
    visibleCountAfter: w(4),
    triangles: w(5),
    mode: w(6),
    submode: w(7),
    order: w(8),
    row: w(9),
    moduleMs: w(10),
    entryIndexAtThisSite: w(12),
  };
  const proj = rd(`tunnel-e${ev}-projxy.f32`);
  const shade = rd(`tunnel-e${ev}-shade.f32`);
  const faces = rd(`tunnel-e${ev}-faces.u32`);
  const areas = rd(`tunnel-e${ev}-areas.i32`);
  const visible = rd(`tunnel-e${ev}-visible.u32`);
  const keys = rd(`tunnel-e${ev}-keys.i32`);
  const tris = rd(`tunnel-e${ev}-tris.f32`);
  if (proj.length !== e.vertexCount * 8 || shade.length !== e.vertexCount * 8
    || faces.length !== e.faceCount * 12 || areas.length !== e.faceCount * 4
    || visible.length !== e.visibleCountAfter * 4 || keys.length !== e.visibleCountAfter * 4
    || tris.length !== e.triangles * 36) {
    failures.push(`event ${ev}: the dump files do not agree with their own layout words`);
  }
  if (e.mode !== 6) failures.push(`event ${ev}: the dispatch mode was ${e.mode}, expected 6`);
  if (e.triangles !== e.visibleCountAfter) {
    failures.push(`event ${ev}: ${e.triangles} triangles for ${e.visibleCountAfter} visible faces`);
  }
  const visibleIds = [];
  for (let i = 0; i < e.visibleCountAfter; i += 1) visibleIds.push(visible.readUInt32LE(i * 4));
  const keptByRule = [];
  for (let i = 0; i < e.faceCount; i += 1) if (areas.readInt32LE(i * 4) < 0) keptByRule.push(i);
  if (JSON.stringify(keptByRule) !== JSON.stringify([...visibleIds].sort((a, b) => a - b))) {
    failures.push(`event ${ev}: the visible set (${visibleIds.length}) is not the faces `
      + `zilog.mode4's rejection rule keeps (${keptByRule.length})`);
  }
  let ascendingKeys = true;
  for (let i = 1; i < e.visibleCountAfter; i += 1) {
    if (keys.readInt32LE(i * 4) < keys.readInt32LE((i - 1) * 4)) ascendingKeys = false;
  }
  if (!ascendingKeys) failures.push(`event ${ev}: the depth keys are not ascending`);
  let mismatch = 0;
  for (let n = 0; n < e.triangles; n += 1) {
    const face = visibleIds[n];
    for (let s = 0; s < 3; s += 1) {
      const v = faces.readUInt32LE(face * 12 + SLOT_FACE[s] * 4);
      const want = [proj.readUInt32LE(v * 8), proj.readUInt32LE(v * 8 + 4),
        shade.readUInt32LE(v * 8 + SHADE_COMPONENT * 4)];
      for (let k = 0; k < 3; k += 1) {
        if (tris.readUInt32LE(n * 36 + s * 12 + k * 4) !== want[k]) mismatch += 1;
      }
    }
  }
  if (mismatch) {
    failures.push(`event ${ev}: ${mismatch} of ${e.triangles * 9} recorded dwords disagree with the `
      + `derived (${EXPECTED_WINDING}) construction`);
  }
  return {
    ...e,
    recordedDwords: e.triangles * 9,
    dwordsDisagreeingWithTheDerivation: mismatch,
    visibleListIsInAscendingFaceOrder: JSON.stringify(visibleIds)
      === JSON.stringify([...visibleIds].sort((a, b) => a - b)),
    depthKeysAscending: ascendingKeys,
    shadeSecondFloatAllZero: (() => {
      for (let v = 0; v < e.vertexCount; v += 1) if (shade.readUInt32LE(v * 8 + 4) !== 0) return false;
      return true;
    })(),
  };
});
const entries = {
  section09: layoutBuf.readUInt32LE(3 * WORDS * 4 + 0),
  section10: layoutBuf.readUInt32LE(3 * WORDS * 4 + 4),
  section11: layoutBuf.readUInt32LE(3 * WORDS * 4 + 8),
  triangleBufferOverflowed: layoutBuf.readUInt32LE(3 * WORDS * 4 + 12) === 1,
};
if (entries.triangleBufferOverflowed) failures.push('the runtime triangle buffer overflowed');
const siteOf = { 9: '0x00403bf7', 10: '0x004040c5', 11: '0x00404846' };
expectValue('runtime.event0.callSite', runtimeEvents[0].callSite, siteOf[10]);
expectValue('runtime.event1.callSite', runtimeEvents[1].callSite, siteOf[10]);
expectValue('runtime.event2.callSite', runtimeEvents[2].callSite, siteOf[11]);

// ---------------------------------------------------------------------------
const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040c572',
    range: [hex(FN_START), hex(FN_END)],
    bytes: fnBytes,
    instructions: fnInstructions.length,
    sliceSha256: sha256(fnSlice),
  },
  domain: 'finite float32 projected coordinates and shade values; the mesh arrays are inputs, '
    + 'not outputs, of this claim, and a signalling NaN in mesh+0x48 is excluded because the one '
    + 'FLD/FSTP pair would quieten it',
  stateLayout: {
    meshPointer: 'state+0x00',
    mode: 'state+0x1c (read by FUN_0040b44b, never by this function)',
    submode: 'state+0x20 (read by FUN_0040b44b, never by this function)',
  },
  meshLayout: {
    faceIndices: 'mesh+0x1c (three uint32 per face, stride 12)',
    depthKeys: 'mesh+0x24 (int32 per visible element) — WRITTEN by FUN_0040b364, never read here',
    visibleFaces: 'mesh+0x28 (uint32 face index per visible element, stride 4)',
    visibleCount: 'mesh+0x2c',
    projected: 'mesh+0x44 (float32 x,y per vertex, stride 8)',
    shade: 'mesh+0x48 (per-vertex record, stride 8; only the float32 at +0 is read)',
    faceAreas: 'mesh+0x4c (int32 per face) — WRITTEN by FUN_0040b23b, never read here',
    agreementWith: 'productions/zilog/work/re/mode4-evidence.json meshLayout and '
      + 'productions/zilog/work/re/mode6-evidence.json meshLayout, independently derived',
  },
  callSites,
  prePasses,
  elementLoop: {
    countFrom: 'mesh+0x2c',
    emptyWhen: 'visibleCount <= 0 — returns at 0x0040c5a4 before touching any array',
    cursor: 'mesh+0x28, advancing 4 bytes per element',
    perElement: 'faceRecord = mesh+0x1c + visibleFaces[n] * 12',
    iterations: 'exactly visibleCount when visibleCount > 0, in the SORTED order FUN_0040b364 left',
    perElementRejection: 'none in this function',
  },
  vertexRecord: {
    strideBytes: RECORD_STRIDE,
    countPerElement: 3,
    frameBase: 'EBP-0x40',
    writtenBytesPerRecord: 12,
    windingIsSwapped: derivedWinding,
    records,
    members: [
      '+0x00 float32 projected x — copied as a raw dword by MOV, no FPU',
      '+0x04 float32 projected y — copied as a raw dword by MOV, no FPU',
      '+0x08 float32 shade — the FIRST float of the mesh+0x48 slot, through one FLD/FSTP',
      '+0x0c NEVER WRITTEN by this function, and never read by the callee before it '
        + 'stores zero over the corresponding field (FLDZ at 0x0040e3b2, 0x0040e3de, 0x0040e405)',
      '+0x10 int32 clip outcode — WRITTEN BY THE CALLEE (0x0040e26a, 0x0040e273, 0x0040e27b), '
        + 'never by this function',
    ],
  },
  x87: {
    controlWord: '0x027f, PC = 53-bit double — MEASURED by zilog.fpu.cw; irrelevant here because '
      + 'this function performs no arithmetic',
    transfers: 6,
    arithmetic: 0,
    pairs: 'three FLD float ptr / FSTP float ptr pairs, one per record, each balanced',
    f32Boundaries: 'exactly one, per record: the FSTP dword at 0x0040c5c9 / 0x0040c5e2 / 0x0040c5fe. '
      + 'The load and the store are both single precision, so the pair is a value-preserving copy '
      + 'for every finite operand and the port may copy the f32 bits verbatim.',
    integerConversions: 'none — no _ftol call, no FIST, no FILD',
    stackDiscipline: `maximum depth ${fpuMaxDepth}, empty on entry and on exit`,
  },
  call: {
    target: hex(0x0040e251),
    site: hex(0x0040c602),
    convention: 'cdecl, one dword argument, released by the caller POP ECX at 0x0040c60d',
    argument: rasterArgument,
    soleCallSite: 'FUN_0040e251 is called from 0x0040c602 and nowhere else in the image, so every '
      + 'triangle it ever receives was built by this loop',
    note: 'the callee is NOT part of this claim; what it draws with record field 2 is unrecovered',
  },
  negatives: {
    counts: negatives,
    meaning: {
      rasterCalls: 'one per visible face, unconditionally — this function DRAWS.',
      otherCalls: 'none besides the two pre-passes and the rasteriser.',
      ftolCalls: 'none — there is no fixed-point conversion anywhere in this function, unlike '
        + 'modes 6, 7 and 8, which convert every coordinate to 16.16.',
      fpuArithmetic: 'none — the only x87 instructions are three FLD/FSTP copy pairs.',
      readsOfStateMode: 'none — unlike its two siblings FUN_0040c2a6 and FUN_0040c40c, this '
        + 'function has NO mode gate and runs whatever value the section left in state+0x1c.',
      storesOutsideTheFrame: 'none — every store is EBP-relative. This function writes nothing '
        + 'into the mesh, the renderer state or any global; its only mesh-side effects are the '
        + 'ones FUN_0040b23b and FUN_0040b364 make.',
      readsOfMeshEdges: 'none — mesh+0x38, mesh+0x3c and mesh+0x40 are the edge list modes 6, 7 '
        + 'and 8 walk. This loop walks FACES through mesh+0x1c and mesh+0x28, so it is a different '
        + 'traversal of the same mesh, not a second pass over the same elements.',
    },
    siblings,
  },
  renderTargetRedirect,
  calleeRecordUse,
  effectOnModeSix: {
    counts: modeSixCounts,
    conclusion: 'NONE. FUN_0040b364 publishes mesh+0x24, mesh+0x28 and mesh+0x2c; the mode-6 body '
      + '(0x0040b532-0x0040b674) reads none of the three. It calls FUN_0040b23b itself at '
      + '0x0040b53b, so the per-face area array at mesh+0x4c is refilled from the same projected '
      + 'coordinates before mode 6 reads it. Everything FUN_0040c572 leaves in the mesh is dead by '
      + 'the time the dispatch three instructions later runs. FUN_0040c572 is a RENDER pass whose '
      + 'only output is pixels, drawn UNDER the silhouette gradient lines mode 6 then draws.',
    doesNotWrite: ['intensities', 'edge flags', 'visibility consumed by mode 6', 'any mesh field directly'],
  },
  crossUnitObservations: [
    {
      what: 'the submode word at state+0x20 when the mode-6 dispatch runs',
      measured: 'section 10: 5 at both instants, and the section-10 window contains NO write to '
        + 'state+0x20 (submodeWordWrites is empty), so the 5 is inherited state. Section 11: 0, '
        + 'written at 0x00404834 inside the window.',
      belongsTo: 'zilog.mode6 and the section-10 / section-11 root units',
      note: 'recorded because it is what the dump measured at this function\'s call sites, NOT '
        + 'claimed: which primitive mode 6 then reaches is that unit\'s question. PIPELINE.md '
        + 'records it as UNKNOWN pending a ZILOG_DUMP_MODE6 hook.',
    },
    {
      what: 'the section-09 call site at 0x00403bf7',
      measured: 'zero entries in this run, over a virtual clock that had already passed section 09 '
        + '(orders 41-49) when the flush happened — the first captured instant is order 49, '
        + 'section 10.',
      belongsTo: 'the section-09 root unit',
      note: 'OBSERVED, not proven dead. The site sits inside the hand-drawn branch\'s '
        + '"from order 47 onward" sub-branch that PIPELINE.md describes as transforming '
        + 'cub_tun2.mob INTO SECONDARY, and it is bracketed by the render-target swap recorded '
        + 'under renderTargetRedirect. Zero entries means this run did not take that sub-branch, '
        + 'not that nothing does. A probe that forces the other branch is what would settle it.',
    },
  ],
  runtime: {
    dump: 'productions/zilog/work/re/runtime/tunnel/',
    producer: 'productions/zilog/work/oracle/dump-tunnel.sh',
    entries,
    events: runtimeEvents,
    argumentDwordsReMeasured: runtimeEvents.reduce((a, e) => a + e.recordedDwords, 0),
    mismatches: runtimeEvents.reduce((a, e) => a + e.dwordsDisagreeingWithTheDerivation, 0),
  },
  note: 'FUN_0040c572 is the filled pass of sections 10 and 11. It culls and depth-sorts with the '
    + 'same FUN_0040b23b / FUN_0040b364 machine code mode 4 uses — compared against zilog.mode4, '
    + 'not re-derived — and then hands one three-vertex block per visible face, nearest last, to '
    + 'FUN_0040e251, whose only call site in the image this is. The block is mode 4\'s 20-byte '
    + 'record with a different payload: projected x and y copied as raw dwords, then ONE float32 '
    + 'from mesh+0x48 where mode 4 puts two, in the same (0,2,1) winding. Eight of the twenty '
    + 'bytes are never written on the way in. The two pre-pass calls make it look like a '
    + 'preparation for the mode-6 dispatch that follows; it is not — mode 6 reads none of the '
    + 'three fields the sort publishes and refills the area array itself.',
  unresolved: [
    {
      what: 'what FUN_0040e251 draws. Its argument is proven; its body (0x0040e251-0x0040e493), '
        + 'the clipper FUN_0040d591, the outcode helpers FUN_0040e494/FUN_0040e4bd, the polygon '
        + 'clipper FUN_0040e4e8 and the span filler FUN_0040fd99 have no evidence record. Until '
        + 'they do, sections 10 and 11 have a proven triangle stream and no pixels.',
      nextProbe: 'a dedicated obligation and extractor for FUN_0040e251 modelled on this one, '
        + 'starting from the two paths its outcode AND/OR at 0x0040e287/0x0040e2f8 selects; '
        + 'runtime/tunnel/ already supplies 3 instants of real three-vertex blocks as input.',
    },
    {
      what: 'what record field 2 MEANS. The callee treats it as the interpolated third coordinate '
        + 'of a plane (0x0040e2c8-0x0040e2e5 divides its cross product by the xy cross product), '
        + 'which is consistent with a Gouraud intensity and equally consistent with a depth or a '
        + 'texture coordinate. This record proves only WHERE it comes from.',
      nextProbe: 'the FUN_0040e251 unit; or extend dump-tunnel.sh to copy the framebuffer either '
        + 'side of one call and compare against the recorded block.',
    },
    {
      what: 'the producers of mesh+0x44 and mesh+0x48 for cub_tun2.mob and zilog1.mob. This record '
        + 'treats both arrays as inputs; mesh+0x48\'s second float is recorded as an observation '
        + '(shadeSecondFloatAllZero) and not claimed.',
      nextProbe: 'the section-10 and section-11 root units, and zilog.section01.pipeline\'s '
        + 'FUN_0040b148 for the projection that fills mesh+0x44.',
    },
    {
      what: 'section 09\'s call site at 0x00403bf7. It is hooked and counted by dump-tunnel.sh but '
        + 'deliberately not dumped, and PIPELINE.md\'s section-09 ledger does not mention this '
        + 'routine at all. The entry count in runtime.entries.section09 says whether that is an '
        + 'omission in the ledger or a branch the show never takes.',
      nextProbe: 'the section-09 unit; or raise dump-tunnel.sh\'s event table to four and capture '
        + 'the section-09 site the same way.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (failures.length) {
  console.error(`tunnel evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('tunnel-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${fnInstructions.length} instructions interpreted in ${hex(FN_START)}-${hex(FN_END)}, `
  + `all matched; ${callSites.length} call sites ESP-normalised; winding ${derivedWinding}; `
  + `${bodySites.length + siblings.length + calleeRecordUse.strideAndCount.length
  + calleeRecordUse.outcodeWrites.length + calleeRecordUse.fieldThreeZeroed.length} sites asserted; mode 6 reads `
  + `${modeSixCounts.readsOfVisibleList + modeSixCounts.readsOfVisibleCount + modeSixCounts.readsOfDepthKeys} `
  + `of the three fields the sort publishes; runtime: ${evidence.runtime.argumentDwordsReMeasured} `
  + `dwords re-measured over ${runtimeEvents.length} instants, ${evidence.runtime.mismatches} mismatches`);
