#!/usr/bin/env node
// Extract FUN_0040b44b's mode-6 body: the silhouette gradient-line renderer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-mode6-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed
//             mode6-evidence.json no longer follows from the pinned PE and
//             disassembly.
// OBSERVABLE  asserted instruction sites over 0x0040b529-0x0040b672, plus the
//             mesh field roles, the edge/adjacency lock-step cursors, the
//             face-winding rejection table, the submode branch, and the five
//             cdecl arguments of both line calls — all DERIVED by abstract
//             interpretation of the range, not transcribed.
// UNITS       projected coordinates are float32 pixels; line coordinate
//             arguments are signed 16.16 (int32); the fifth argument is a
//             packed byte pair, AL the endpoint-1 intensity and AH the
//             endpoint-2 intensity; array strides are bytes.
//
// WHAT IT IS. FUN_0040b44b(renderer) reads the mode word at renderer+0x1c; the
// value 6 selects the body at 0x0040b532. The body first calls FUN_0040b23b on
// the mesh, which refills the per-face signed-area word array at mesh+0x4c,
// then walks edgeCount (mesh+0x3c) entries of TWO lock-step 8-byte arrays: the
// adjacent-face index pairs at mesh+0x38 and the vertex index pairs at
// mesh+0x40. An edge is drawn only when its two face windings are not both
// strictly positive and not both strictly negative. The two endpoints' XY come
// from mesh+0x44 (float32 pairs, stride 8) scaled to 16.16, and the two
// intensities from the FIRST float of mesh+0x48 (stride 8, same point index),
// truncated and packed as (i2 << 8) | i1.
//
// THE POINTER ARITHMETIC IS DELIBERATELY OBSCURE, so it is derived, not read.
// 0x0040b572 computes p = adjacency - edges and 0x0040b575 sets EBX = edges+4;
// the loop then reads [p + EBX], which folds to adjacency+4+8i. A reader who
// takes that as an edges-array access reads the WRONG array — the two arrays
// have the same length and the same stride, so the mistake produces a
// plausible picture with the wrong edges lit and nothing anywhere fails. The
// extractor tracks addresses as linear forms over the six mesh field pointers
// and the loop counter, so the fold is machine-checked.
//
// THE INTENSITY IS A PAIR, NOT A COLOUR. 0x0040b5e0/0x0040b5e3 build
// (ftol(shade[v2]) << 8) | ftol(shade[v1]) and pass it as the fifth cdecl
// argument; zilog.line-primitive proves AL is endpoint 1 and AH endpoint 2.
// Passing a single scalar draws a flat line and loses the gradient the whole
// effect is made of.
//
// TWO PRIMITIVES, SELECTED BY A SECOND FIELD. 0x0040b5cf compares
// renderer+0x20 against 5: equal calls FUN_00414257, anything else calls
// FUN_00413d11. The five arguments are byte-identical on both paths — this
// extractor derives them independently for each branch and records that they
// agree. FUN_00414257 is a 1348-byte sibling with the same signature and the
// same clip globals but its own rasteriser, and it has NO evidence record, so
// the submode-5 path is recorded as unresolved.
//
// PAIRING AND COVERAGE  every instruction in 0x0040b529-0x0040b672 must be
//             consumed by the interpreter; an unmodelled mnemonic is a failure,
//             so the extractor cannot silently skip a site. The rejection table
//             is derived twice — once from mode 6's Jcc chain and once from
//             mode 5's at 0x0040b4ab — and the two must agree, which is what
//             ties this body to the already-adopted section-01 silhouette.
//             The 65536.0 multiplier is cross-checked against the pinned
//             constant table in pipeline-evidence.json rather than re-read.
// VALIDATION  ZILOG_MODE6_SABOTAGE=submode claims the branch tests 4;
//             =primitive swaps the two call targets; =intensity claims the
//             pair is (i1 << 8) | i2; =rejection flips the (0,0) verdict to
//             skip; =scale claims the fixed-point multiplier is 256;
//             =stride claims the adjacency cursor advances 4 bytes;
//             =arrays claims the endpoints are indexed by the adjacency pairs.
//             Each must make --check exit 1; all seven were seen to do so.
// FALSE FINDING PREVENTED  reading mesh+0x38 and mesh+0x40 as one array. Both
//             hold edgeCount pairs of int32 at stride 8 and both are indexed by
//             the same cursor, so swapping them type-checks, renders, and is
//             wrong: the winding lookup would index faces by vertex id and the
//             endpoints would be face ids. Nothing in a frame comparison names
//             the cause.
// LIMITATIONS the contents of mesh+0x38, mesh+0x44 and mesh+0x48 are inputs
//             here, not outputs: their producers (FUN_0040d327, the projector,
//             FUN_0040c615) are outside this claim. So is the rasterisation of
//             FUN_00414257, and so is the value of renderer+0x20 at the
//             section-09 and section-10 call sites, whose enclosing windows
//             contain branches and cannot be resolved by a linear ESP walk.
//             Conversion is claimed only for finite float32 coordinates whose
//             products by 65536.0 fit signed int32.
// STATUS      active investigator evidence
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'mode6-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_MODE6_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'submode', 'primitive', 'intensity', 'rejection', 'scale', 'stride', 'arrays']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`mode6: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`mode6: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${v.toString(16).padStart(8, '0')}`;
const failures = [];

// ---- PE addressing --------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const sections = [];
for (let index = 0; index < exe.readUInt16LE(peOffset + 6); index += 1) {
  const at = sectionTable + index * 40;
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

// ---- instruction index ----------------------------------------------------
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const ordered = [...ins.keys()].sort((a, b) => a - b);
const nextVa = (va) => ordered[ordered.findIndex((x) => x === va) + 1];
// Every instruction the extractor looks at is recorded, so the body range can be
// proved exhausted rather than sampled.
const seen = new Set();
function assertSite(va, mn, ops, why) {
  seen.add(va);
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}

// ---- linear symbolic values ----------------------------------------------
// A value is either LIN {k, t} — an integer constant k plus a map of symbol to
// coefficient — or OPQ {text}. Addresses stay linear, which is what lets the
// p = adjacency - edges fold be checked rather than believed.
const LIN = (k = 0, t = {}) => ({ kind: 'lin', k, t: { ...t } });
const SYM = (name) => LIN(0, { [name]: 1 });
const OPQ = (text) => ({ kind: 'opq', text });
const isLin = (v) => v && v.kind === 'lin';
function vadd(a, b) {
  if (!isLin(a) || !isLin(b)) return OPQ(`(${fmt(a)} + ${fmt(b)})`);
  const t = { ...a.t };
  for (const [s, c] of Object.entries(b.t)) { t[s] = (t[s] ?? 0) + c; if (!t[s]) delete t[s]; }
  return LIN(a.k + b.k, t);
}
function vscale(a, n) {
  if (!isLin(a)) return OPQ(`(${fmt(a)} * ${n})`);
  const t = {};
  for (const [s, c] of Object.entries(a.t)) t[s] = c * n;
  return LIN(a.k * n, t);
}
const vsub = (a, b) => vadd(a, vscale(b, -1));
function fmt(v) {
  if (!v) return '<undefined>';
  if (v.kind === 'opq') return v.text;
  const parts = [];
  for (const [s, c] of Object.entries(v.t)) {
    if (c === 1) parts.push(s);
    else if (c === 256) parts.push(`(${s} << 8)`);
    else parts.push(`${c}*${s}`);
  }
  if (v.k || !parts.length) parts.push(String(v.k));
  return parts.join(' + ');
}
const soleSymbol = (v) => {
  if (!isLin(v) || v.k !== 0) return null;
  const e = Object.entries(v.t);
  return e.length === 1 && e[0][1] === 1 ? e[0][0] : null;
};

// ---- the mesh field pointers, and how an address over them is named -------
// Field roles are asserted by their load sites; the NAME an address resolves to
// is then computed from the linear form, so a wrong stride or a wrong base
// cannot be papered over by a comment.
const FIELDS = {
  0x38: 'adjacency', 0x3c: 'edgeCount', 0x40: 'edges',
  0x44: 'projected', 0x48: 'shade', 0x4c: 'faceWinding',
};
const PAIR_ARRAYS = { adjacency: 'adj', edges: 'edge' };
function nameAddress(addr, kind) {
  if (!isLin(addr)) return null;
  for (const base of ['adjacency', 'edges', 'projected', 'shade', 'faceWinding']) {
    if (addr.t[base] !== 1) continue;
    const rest = vsub(addr, SYM(base));
    if (base === 'faceWinding') {
      const e = Object.entries(rest.t);
      if (rest.k !== 0 || e.length !== 1 || e[0][1] !== 4) return null;
      return `faceWinding[${e[0][0]}]`;
    }
    if (base in PAIR_ARRAYS) {
      const i = rest.t.i ?? 0;
      if (i !== 8 || Object.keys(rest.t).length !== 1 || rest.k % 4) return null;
      return `${PAIR_ARRAYS[base]}[2i${rest.k ? `+${rest.k / 4}` : ''}]`;
    }
    // projected / shade: a point index scaled by 8, plus 0 or 4
    const e = Object.entries(rest.t);
    if (e.length !== 1 || e[0][1] !== 8) return null;
    const point = e[0][0];
    if (base === 'shade') return rest.k === 0 && kind === 'f32' ? `shade[${point}]` : null;
    if (rest.k === 0) return `projected[${point}].x`;
    if (rest.k === 4) return `projected[${point}].y`;
    return null;
  }
  return null;
}

// ---- a tiny abstract interpreter over the mode-6 body ---------------------
const MEM_ADDR = /^(?:(dword|float|double|byte|word) ptr )?\[([^\]]+)\]$/;
function parseMemory(text, regs) {
  const m = MEM_ADDR.exec(text);
  if (!m) return null;
  const [, size, inner] = m;
  if (/^0x[0-9a-f]+$/.test(inner)) return { size, addr: LIN(parseInt(inner, 16)), absolute: true };
  let addr = LIN(0);
  for (const raw of inner.split('+').map((p) => p.trim())) {
    const scaled = /^(E[A-Z][A-Z])\*0x([0-9a-f]+)$/.exec(raw);
    const disp = /^(-?)0x([0-9a-f]+)$/.exec(raw);
    if (scaled) addr = vadd(addr, vscale(regs.get(scaled[1]), parseInt(scaled[2], 16)));
    else if (disp) addr = vadd(addr, LIN((disp[1] ? -1 : 1) * parseInt(disp[2], 16)));
    else if (/^E[A-Z][A-Z]$/.test(raw)) addr = vadd(addr, regs.get(raw));
    else return null;
  }
  return { size, addr, absolute: false };
}

// Every value the interpreter reads from memory becomes a named symbol, so the
// pushed arguments come out as readable derivations of the mesh arrays.
function interpret(start, stop, state) {
  const { regs, slots, fpu, pushes, calls, loads } = state;
  const ebp = (text) => {
    const m = /^(?:dword ptr )?\[EBP \+ (-?)0x([0-9a-f]+)\]$/.exec(text);
    return m ? (m[1] ? -1 : 1) * parseInt(m[2], 16) : null;
  };
  const readOperand = (text) => {
    if (/^E[A-Z][A-Z]$/.test(text)) return regs.get(text);
    const imm = /^0x([0-9a-f]+)$/.exec(text);
    if (imm) return LIN(parseInt(imm[1], 16));
    const slot = ebp(text);
    if (slot !== null) return slots.get(slot) ?? OPQ(`slot[${slot}]`);
    const mem = parseMemory(text, regs);
    if (mem) {
      const name = nameAddress(mem.addr, mem.size === 'float' ? 'f32' : 'i32');
      if (!name) { failures.push(`unnamed load at ${text} -> ${fmt(mem.addr)}`); return OPQ('?'); }
      const value = mem.size === 'float' ? `f32(${name})` : name;
      loads.add(value);
      return SYM(value);
    }
    return null;
  };
  let va = start;
  while (va < stop) {
    const at = ins.get(va);
    if (!at) { failures.push(`${hex(va)}: no instruction`); return; }
    seen.add(va);
    const { mn, ops } = at;
    const [dst, src] = ops.includes(',') && !ops.startsWith('dword ptr [ESP')
      ? [ops.slice(0, ops.indexOf(',')), ops.slice(ops.indexOf(',') + 1)] : [ops, null];
    const slot = ebp(dst);
    if (mn === 'MOV' && /^E[A-Z][A-Z]$/.test(dst)) regs.set(dst, readOperand(src));
    else if (mn === 'MOV' && slot !== null) slots.set(slot, readOperand(src));
    else if (mn === 'LEA') regs.set(dst, parseMemory(`[${/\[(.+)\]/.exec(src)[1]}]`, regs).addr);
    else if (mn === 'SUB' && slot !== null) slots.set(slot, vsub(slots.get(slot), readOperand(src)));
    else if (mn === 'ADD' && slot !== null) slots.set(slot, vadd(slots.get(slot), readOperand(src)));
    else if (mn === 'ADD' && /^E[A-Z][A-Z]$/.test(dst) && dst !== 'ESP') {
      regs.set(dst, vadd(regs.get(dst), readOperand(src)));
    } else if (mn === 'SHL') regs.set(dst, vscale(regs.get(dst), 2 ** parseInt(src, 16)));
    else if (mn === 'OR') regs.set(dst, OPQ(`(${fmt(regs.get(dst))} | ${fmt(readOperand(src))})`));
    else if (mn === 'PUSH') pushes.push(readOperand(ops));
    else if (mn === 'POP') { regs.set(ops, OPQ('<popped>')); pushes.pop(); }
    else if (mn === 'FLD' && /^ST\d$/.test(ops)) fpu.unshift(fpu[Number(ops.slice(2))]);
    else if (mn === 'FLD') {
      const mem = parseMemory(ops, regs);
      if (mem?.absolute) fpu.unshift(OPQ(constantAt(mem.addr.k)));
      else {
        const name = nameAddress(mem.addr, 'f32');
        if (!name) { failures.push(`unnamed FLD ${ops} -> ${fmt(mem.addr)}`); return; }
        loads.add(`f32(${name})`);
        fpu.unshift(SYM(`f32(${name})`));
      }
    } else if (mn === 'FMUL' && /^ST(\d)$/.test(ops)) {
      const other = fpu[Number(/^ST(\d)$/.exec(ops)[1])];
      fpu[0] = OPQ(`(${fmt(fpu[0])} * ${fmt(other)})`);
    } else if (mn === 'FSTP' && ops === 'ST0') fpu.shift();
    else if (mn === 'CALL' && ops === hex(0x00407036)) {
      regs.set('EAX', SYM(`ftol(${fmt(fpu.shift())})`));
    } else if (mn === 'CALL') {
      calls.push({ site: hex(va), target: ops, args: pushes.slice(-5).reverse().map(fmt) });
      pushes.length = 0;
    } else if (['TEST', 'CMP', 'DEC', 'JG', 'JGE', 'JL', 'JZ', 'JNZ', 'JLE', 'JMP'].includes(mn)) {
      // control flow and flag setting are handled by the callers of interpret()
    } else if (mn === 'ADD' && dst === 'ESP') { /* cdecl cleanup */ } else {
      failures.push(`${hex(va)}: unmodelled instruction "${mn} ${ops}"`);
      return;
    }
    va = nextVa(va);
  }
}
function constantAt(address) {
  const value = exe.readDoubleLE(fileOffsetFor(address, 8));
  const pinned = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8'))
    .constants.find((c) => c.address === hex(address));
  if (!pinned) failures.push(`${hex(address)}: not in the pinned constant table`);
  else if (pinned.value !== value) failures.push(`${hex(address)}: pinned ${pinned.value}, read ${value}`);
  return String(sab === 'scale' ? 256 : value);
}

// ---- 1. dispatch ----------------------------------------------------------
const dispatch = [
  assertSite(0x0040b453, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'the single argument is the renderer state'),
  assertSite(0x0040b457, 'MOV', 'EAX,dword ptr [ESI + 0x1c]', 'the mode word lives at renderer+0x1c'),
  assertSite(0x0040b529, 'CMP', 'EAX,0x6', 'mode 6 is tested after mode 5'),
  assertSite(0x0040b52c, 'JNZ', hex(0x0040b674), 'anything else falls through to the mode-7 test'),
  assertSite(0x0040b532, 'MOV', 'EAX,dword ptr [ESI]', 'the mesh pointer lives at renderer+0x00'),
  assertSite(0x0040b542, 'MOV', 'ESI,dword ptr [ESI + 0x20]', 'the submode word lives at renderer+0x20'),
];

// ---- 2. the prologue: mesh fields and the two lock-step cursors -----------
const prologueSites = [
  assertSite(0x0040b535, 'MOV', 'ECX,dword ptr [EAX + 0x44]', 'projected XY pairs'),
  assertSite(0x0040b53b, 'CALL', hex(0x0040b23b), 'refill the per-face winding array before testing it'),
  assertSite(0x0040b549, 'MOV', 'ECX,dword ptr [EAX + 0x48]', 'per-point shade records'),
  assertSite(0x0040b54c, 'MOV', 'EDX,dword ptr [EAX + 0x3c]', 'edge count'),
  assertSite(0x0040b54f, 'MOV', 'EDI,dword ptr [EAX + 0x4c]', 'per-face winding words'),
  assertSite(0x0040b555, 'MOV', 'ECX,dword ptr [EAX + 0x40]', 'edge vertex-index pairs'),
  assertSite(0x0040b558, 'MOV', 'EAX,dword ptr [EAX + 0x38]', 'edge adjacent-face index pairs'),
  assertSite(0x0040b55b, 'TEST', 'EDX,EDX', 'the empty-mesh boundary'),
  assertSite(0x0040b560, 'JLE', hex(0x0040bd01), 'edgeCount <= 0 draws nothing'),
  assertSite(0x0040b572, 'SUB', 'dword ptr [EBP + 0x8],ECX', 'p = adjacency - edges'),
  assertSite(0x0040b575, 'LEA', 'EBX,[ECX + 0x4]', 'the edge cursor starts one dword into the pair'),
  assertSite(0x0040b65d, 'ADD', 'dword ptr [EBP + -0x4],0x8', 'the adjacency cursor advances one pair'),
  assertSite(0x0040b661, 'ADD', sab === 'stride' ? 'EBX,0x4' : 'EBX,0x8', 'the edge cursor advances one pair'),
  assertSite(0x0040b664, 'DEC', 'dword ptr [EBP + -0x14]', 'one iteration per edge'),
  assertSite(0x0040b667, 'JNZ', hex(0x0040b57d), 'the edge loop'),
  assertSite(0x0040b66d, 'FSTP', 'ST0', 'the cached multiplier leaves the x87 stack on exit'),
];

// Run the prologue and check the loop invariant it establishes.
const base = {
  regs: new Map([['ESI', SYM('renderer')]]),
  slots: new Map(), fpu: [], pushes: [], calls: [], loads: new Set(),
};
base.regs.set('EAX', SYM('mesh'));
// seed the mesh field loads by name so the interpreter resolves [EAX + 0xNN]
for (const [off, name] of Object.entries(FIELDS)) base.regs.set(`__f${off}`, SYM(name));
{
  // interpret the prologue by hand-free replay: MOV reg,[EAX + 0xNN] is resolved
  // through FIELDS rather than through nameAddress, because EAX here is the mesh
  // object itself, not one of its arrays.
  let va = 0x0040b532;
  while (va < 0x0040b57d) {
    seen.add(va);
    const { mn, ops } = ins.get(va);
    const field = /^(E[A-Z][A-Z]),dword ptr \[EAX \+ 0x([0-9a-f]+)\]$/.exec(ops);
    const meshPtr = /^(E[A-Z][A-Z]),dword ptr \[ESI\]$/.exec(ops);
    const subPtr = /^(E[A-Z][A-Z]),dword ptr \[ESI \+ 0x20\]$/.exec(ops);
    if (mn === 'MOV' && field) {
      const name = FIELDS[parseInt(field[2], 16)];
      if (!name) failures.push(`${hex(va)}: unknown mesh field +0x${field[2]}`);
      base.regs.set(field[1], SYM(name));
    } else if (mn === 'MOV' && meshPtr) base.regs.set(meshPtr[1], SYM('mesh'));
    else if (mn === 'MOV' && subPtr) base.regs.set(subPtr[1], SYM('submode'));
    else interpret(va, nextVa(va), base);
    va = nextVa(va);
  }
}
const invariant = [
  ['slots -0x4  = adjacency', fmt(base.slots.get(-0x4)), 'adjacency'],
  ['slots +0x8  = adjacency - edges', fmt(base.slots.get(0x8)), 'adjacency + -1*edges'],
  ['EBX         = edges + 4', fmt(base.regs.get('EBX')), 'edges + 4'],
  ['slots -0x14 = edgeCount', fmt(base.slots.get(-0x14)), 'edgeCount'],
  ['slots -0x18 = faceWinding', fmt(base.slots.get(-0x18)), 'faceWinding'],
  ['slots -0x8  = shade', fmt(base.slots.get(-0x8)), 'shade'],
  ['slots -0xc  = projected', fmt(base.slots.get(-0xc)), 'projected'],
  ['slots -0x1c = submode', fmt(base.slots.get(-0x1c)), 'submode'],
];
for (const [what, got, want] of invariant) {
  if (got !== want) failures.push(`loop invariant broken: ${what}; derived "${got}"`);
}

// ---- 3. the face-winding rejection, derived from the Jcc chain ------------
// Walked as a graph with concrete sign classes, so the table is computed from
// the actual conditional jumps rather than read off them.
function rejectionTable(start, drawAt, skipAt) {
  const table = {};
  for (const a of [-1, 0, 1]) {
    for (const b of [-1, 0, 1]) {
      const value = { A: a, B: b };
      let va = start; let guard = 0; let verdict = null;
      while (guard < 32) {
        guard += 1;
        if (va === drawAt) { verdict = 'draw'; break; }
        if (va === skipAt) { verdict = 'skip'; break; }
        seen.add(va);
        const { mn, ops } = ins.get(va) ?? {};
        if (mn === 'TEST' && /^(E[A-Z][A-Z]),\1$/.test(ops)) {
          value.tested = ops.startsWith('EAX') ? value.A : value.B;
          va = nextVa(va);
        } else if (['JG', 'JGE', 'JL'].includes(mn)) {
          const v = value.tested;
          const taken = mn === 'JG' ? v > 0 : mn === 'JGE' ? v >= 0 : v < 0;
          va = taken ? parseInt(ops, 16) : nextVa(va);
        } else { failures.push(`${hex(va)}: unmodelled in the rejection chain`); break; }
      }
      table[`${a},${b}`] = verdict;
    }
  }
  return table;
}
const rejection = rejectionTable(0x0040b591, 0x0040b5a9, 0x0040b65d);
const mode5Rejection = rejectionTable(0x0040b4ab, 0x0040b4bb, 0x0040b514);
for (const key of Object.keys(rejection)) {
  if (rejection[key] !== mode5Rejection[key]) {
    failures.push(`rejection differs from mode 5's at signs (${key})`);
  }
}
if (sab === 'rejection') rejection['0,0'] = 'skip';
const closedForm = 'draw unless (w1 > 0 && w2 > 0) || (w1 < 0 && w2 < 0)';
for (const [key, verdict] of Object.entries(rejection)) {
  const [a, b] = key.split(',').map(Number);
  const want = ((a > 0 && b > 0) || (a < 0 && b < 0)) ? 'skip' : 'draw';
  if (verdict !== want && sab !== 'rejection') {
    failures.push(`derived rejection at (${key}) is ${verdict}, closed form says ${want}`);
  }
}

// ---- 4. the per-edge argument production, derived for both branches -------
function branchArguments(bodyStart, bodyEnd) {
  const state = {
    regs: new Map(base.regs), slots: new Map(base.slots),
    fpu: [OPQ('65536')], pushes: [], calls: [], loads: new Set(),
  };
  // one symbolic iteration: both cursors carry 8*i
  state.slots.set(-0x4, vadd(SYM('adjacency'), LIN(0, { i: 8 })));
  state.regs.set('EBX', vadd(SYM('edges'), vadd(LIN(4), LIN(0, { i: 8 }))));
  state.slots.set(-0x18, SYM('faceWinding'));
  state.fpu = [OPQ(constantAt(0x0041d258))];
  interpret(0x0040b57d, 0x0040b591, state);          // the two winding lookups
  const windings = ['EAX', 'ECX'].map((r) => fmt(state.regs.get(r)));
  interpret(0x0040b5a9, 0x0040b5d8, state);          // intensities, then the submode test
  interpret(bodyStart, bodyEnd, state);              // the selected branch
  return { windings, calls: state.calls, loads: [...state.loads].sort() };
}
const notEqual = branchArguments(0x0040b5d8, 0x0040b615);
const equalFive = branchArguments(0x0040b617, 0x0040b654);
if (notEqual.calls.length !== 1 || equalFive.calls.length !== 1) {
  failures.push(`expected one line call per branch, derived ${notEqual.calls.length}/${equalFive.calls.length}`);
}
const argsA = notEqual.calls[0]?.args ?? [];
const argsB = equalFive.calls[0]?.args ?? [];
if (JSON.stringify(argsA) !== JSON.stringify(argsB)) {
  failures.push('the two submode branches do not produce identical arguments');
}
const branchSites = [
  assertSite(0x0040b5cf, 'CMP', `dword ptr [EBP + -0x1c],0x${sab === 'submode' ? '4' : '5'}`,
    'the submode word selects the primitive'),
  assertSite(0x0040b5d6, 'JZ', hex(0x0040b617), 'submode 5 takes the second branch'),
  assertSite(0x0040b5e0, 'SHL', 'EAX,0x8', 'the endpoint-2 intensity moves into AH'),
  assertSite(0x0040b5e3, 'OR', 'EAX,dword ptr [EBP + -0x10]', 'the endpoint-1 intensity stays in AL'),
  assertSite(0x0040b610, 'CALL', hex(sab === 'primitive' ? 0x00414257 : 0x00413d11),
    'submode != 5 draws through the proven clipped gradient line'),
  assertSite(0x0040b64f, 'CALL', hex(sab === 'primitive' ? 0x00413d11 : 0x00414257),
    'submode == 5 draws through the unrecovered sibling primitive'),
  assertSite(0x0040b60e, 'FSTP', 'ST0', 'the multiplier is popped before the call, reloaded after'),
  assertSite(0x0040b654, 'FLD', 'double ptr [0x0041d258]', 'the multiplier is reloaded per drawn edge'),
  assertSite(0x0040b65a, 'ADD', 'ESP,0x14', 'five cdecl arguments'),
  assertSite(0x0040b615, 'JMP', hex(0x0040b654), 'both branches rejoin at the latch'),
  assertSite(0x0040b66f, 'JMP', hex(0x0040bd01), 'the body leaves through the shared epilogue'),
];

// ---- 5. the four call sites, and what they set the submode to -------------
// Only a branch-free window can be walked with a linear ESP model, so the
// extractor refuses to answer where the window contains a jump.
function callSiteSubmode(callVa, windowStart) {
  const window = ordered.filter((va) => va >= windowStart && va <= callVa);
  const branchy = window.filter((va) => /^(J|LOOP)/.test(ins.get(va).mn) && va !== callVa);
  let esp = 0; let structBase = null; const stores = new Map(); const leas = new Map();
  for (const va of window) {
    const { mn, ops } = ins.get(va);
    const lea = /^(E[A-Z][A-Z]),\[ESP \+ 0x([0-9a-f]+)\]$/.exec(ops);
    if (mn === 'LEA' && lea) leas.set(lea[1], esp + parseInt(lea[2], 16));
    const store = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\],0x([0-9a-f]+)$/.exec(ops);
    if (mn === 'MOV' && store) stores.set(esp + parseInt(store[1], 16), parseInt(store[2], 16));
    if (mn === 'PUSH') { if (leas.has(ops)) structBase = leas.get(ops); esp -= 4; }
    else if (mn === 'POP') esp += 4;
    else if (mn === 'ADD' && /^ESP,0x/.test(ops)) esp -= parseInt(ops.slice(6), 16);
    else if (mn === 'SUB' && /^ESP,0x/.test(ops)) esp += parseInt(ops.slice(6), 16);
  }
  const resolved = branchy.length === 0 && structBase !== null;
  return {
    site: hex(callVa),
    window: [hex(windowStart), hex(callVa)],
    branchFree: branchy.length === 0,
    mode: resolved ? stores.get(structBase + 0x1c) ?? null : null,
    submode: resolved ? stores.get(structBase + 0x20) ?? null : null,
  };
}
const callSites = [
  { section: '04', ...callSiteSubmode(0x00402956, 0x00402941) },
  { section: '09', ...callSiteSubmode(0x00403c04, 0x00403ba8) },
  { section: '10', ...callSiteSubmode(0x004040cf, 0x00404099) },
  { section: '11', ...callSiteSubmode(0x00404850, 0x0040480b) },
];
for (const c of callSites) {
  if (c.mode !== 6) failures.push(`${c.site}: window does not set the mode word to 6 (got ${c.mode})`);
}

// ---- 6. the micro-oracle --------------------------------------------------
// Exact Int32 tuples over a tiny synthetic mesh: the implementer's test target.
const FIXED = 65536;
const toFixed = (v) => Math.trunc(Math.fround(v) * FIXED);
function mode6Calls(input) {
  const {
    projected, shade, edges, adjacency, faceWinding, edgeCount,
  } = input;
  const drawnEdges = []; const calls = [];
  for (let edge = 0; edge < edgeCount; edge += 1) {
    const w1 = faceWinding[adjacency[edge * 2]] | 0;
    const w2 = faceWinding[adjacency[edge * 2 + 1]] | 0;
    if ((w1 > 0 && w2 > 0) || (w1 < 0 && w2 < 0)) continue;
    const endpoints = sab === 'arrays' ? adjacency : edges;
    const v1 = endpoints[edge * 2] >>> 0;
    const v2 = endpoints[edge * 2 + 1] >>> 0;
    const i1 = Math.trunc(Math.fround(shade[v1 * 2]));
    const i2 = Math.trunc(Math.fround(shade[v2 * 2]));
    drawnEdges.push(edge);
    calls.push([
      toFixed(projected[v1 * 2]), toFixed(projected[v1 * 2 + 1]),
      toFixed(projected[v2 * 2]), toFixed(projected[v2 * 2 + 1]),
      sab === 'intensity' ? ((i1 << 8) | i2) | 0 : ((i2 << 8) | i1) | 0,
    ]);
  }
  return { drawnEdges, calls };
}
const oracleInputs = [
  {
    note: 'both windings positive rejects; a zero winding always draws; '
      + 'negative coordinates and the byte pair exercise the packing',
    projected: [-1.25, 2.5, 3.75, -4.5, 7, 8, 0.5, -0.5],
    shade: [200, 0, 17, 0, 255, 0, 1, 0],
    edges: [0, 1, 1, 2, 2, 3, 3, 0],
    adjacency: [0, 1, 1, 2, 2, 3, 3, 0],
    faceWinding: [5, -3, 0, 9],
    edgeCount: 4,
  },
  {
    note: 'both windings negative rejects; edgeCount 0 draws nothing',
    projected: [], shade: [], edges: [], adjacency: [], faceWinding: [], edgeCount: 0,
  },
  {
    note: 'the adjacency pair and the vertex pair are different arrays',
    projected: [0, 0, 10, 0, 10, 10],
    shade: [64, 0, 128, 0, 192, 0],
    edges: [0, 1, 1, 2],
    adjacency: [2, 0, 0, 1],
    faceWinding: [3, 4, -1],
    edgeCount: 2,
  },
];
const oracles = oracleInputs.map((input) => ({ input, ...mode6Calls(input) }));

// ---- 7. coverage: no instruction in the body may go unexamined ------------
const BODY = ordered.filter((va) => va >= 0x0040b532 && va < 0x0040b674);
const unexamined = BODY.filter((va) => !seen.has(va));
if (unexamined.length) {
  failures.push(`body instructions never examined: ${unexamined.map(hex).join(', ')}`);
}

// ---- emit -----------------------------------------------------------------
if (failures.length) {
  console.error(`mode 6 evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
const BODY_START = 0x0040b532;
const BODY_END = 0x0040b674;
const sliceAt = fileOffsetFor(BODY_START, BODY_END - BODY_START);
const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_0040b44b',
    mode: 6,
    range: [hex(BODY_START), hex(BODY_END)],
    bytes: BODY_END - BODY_START,
    sliceSha256: sha256(exe.subarray(sliceAt, sliceAt + BODY_END - BODY_START)),
    exit: hex(0x0040bd01),
  },
  domain: 'finite float32 projected coordinates whose products by 65536.0 fit '
    + 'signed int32; the mesh arrays are inputs, not outputs, of this claim',
  dispatch: {
    modeWord: 'renderer+0x1c',
    submodeWord: 'renderer+0x20',
    meshPointer: 'renderer+0x00',
    test: hex(0x0040b529),
    body: hex(BODY_START),
    sites: dispatch,
  },
  meshLayout: {
    faceCount: 'mesh+0x18',
    faceIndices: 'mesh+0x1c (three uint32 per face, stride 12)',
    adjacency: 'mesh+0x38 (two adjacent FACE indices per edge, stride 8)',
    edgeCount: 'mesh+0x3c',
    edges: 'mesh+0x40 (two VERTEX indices per edge, stride 8)',
    projected: 'mesh+0x44 (float32 x,y per point, stride 8)',
    shade: 'mesh+0x48 (per-point record, stride 8; only the float32 at +0 is read)',
    faceWinding: 'mesh+0x4c (int32 per face)',
    corroboration: [
      'FUN_0040b23b writes mesh+0x4c[face] for mesh+0x18 faces from mesh+0x1c triples',
      'FUN_0040c572 indexes mesh+0x44 and mesh+0x48 with the same vertexIndex*8',
      'FUN_0040c615 allocates mesh+0x48 as pointCount*8',
      'FUN_0040d327 fills mesh+0x38 with two face indices per edge',
    ],
    sites: prologueSites,
  },
  cursors: {
    note: 'the body walks two 8-byte arrays in lock step; [p + EBX] with '
      + 'p = adjacency - edges folds to adjacency + 4 + 8i, NOT to an edges access',
    derivedLoopInvariant: Object.fromEntries(invariant.map(([what, got]) => [what.split('=')[0].trim(), got])),
    adjacencyElement: fmt(vadd(SYM('adjacency'), LIN(0, { i: 8 }))),
    edgeElement: fmt(vadd(SYM('edges'), vadd(LIN(4), LIN(0, { i: 8 })))),
    strideBytes: 8,
    iterations: 'exactly edgeCount when edgeCount > 0, in stored order',
  },
  rejection: {
    inputs: [`w1 = ${notEqual.windings[0]}`, `w2 = ${notEqual.windings[1]}`],
    table: rejection,
    closedForm: sab === 'rejection' ? 'draw only when both windings are non-zero' : closedForm,
    agreesWithMode5At: hex(0x0040b4ab),
    sites: [
      assertSite(0x0040b591, 'TEST', 'EAX,EAX', 'first adjacent face winding'),
      assertSite(0x0040b593, 'JG', hex(0x0040b5a1), ''),
      assertSite(0x0040b595, 'TEST', 'ECX,ECX', 'second adjacent face winding'),
      assertSite(0x0040b597, 'JGE', hex(0x0040b5a9), ''),
      assertSite(0x0040b599, 'TEST', 'EAX,EAX', ''),
      assertSite(0x0040b59b, 'JL', hex(0x0040b65d), ''),
      assertSite(0x0040b5a1, 'TEST', 'ECX,ECX', ''),
      assertSite(0x0040b5a3, 'JG', hex(0x0040b65d), ''),
    ],
  },
  conversion: {
    scale: Number(constantAt(0x0041d258)),
    scaleAddress: hex(0x0041d258),
    coordinate: 'trunc(float32Coordinate * 65536.0) through the imported _ftol at 0x00407036',
    intensity: 'trunc(float32 shade) through the same _ftol, WITHOUT the 65536 multiply',
    x87: 'the multiplier is loaded once per iteration into ST(1) and applied as '
      + 'FMUL ST(0),ST(1); no product is ever stored back to float32',
  },
  call: {
    cdeclArguments: ['x1', 'y1', 'x2', 'y2', 'intensityPair'],
    derived: {
      x1: argsA[0], y1: argsA[1], x2: argsA[2], y2: argsA[3], intensityPair: argsA[4],
    },
    evaluationOrder: ['shade[v1]', 'shade[v2]', 'projected[v2].y', 'projected[v2].x',
      'projected[v1].y', 'projected[v1].x'],
    intensityPair: 'AL is endpoint 1 (the mesh+0x40 first index), AH endpoint 2',
    stackCleanupBytes: 20,
    branches: [
      { when: 'renderer+0x20 != 5', site: hex(0x0040b610), target: hex(0x00413d11), evidence: 'zilog.line-primitive' },
      { when: 'renderer+0x20 == 5', site: hex(0x0040b64f), target: hex(0x00414257), evidence: null },
    ],
    argumentsIdenticalOnBothBranches: JSON.stringify(argsA) === JSON.stringify(argsB),
    sites: branchSites,
  },
  reads: notEqual.loads,
  coverage: {
    bodyInstructions: BODY.length,
    examined: BODY.length - unexamined.length,
    method: 'abstract interpretation, the rejection-chain walk, and assertSite; '
      + 'an instruction reached by none of the three is a failure',
  },
  callSites,
  oracles,
  note: 'Mode 6 is the silhouette renderer with a per-endpoint intensity gradient. '
    + 'It refills the face windings (FUN_0040b23b), keeps every edge whose two '
    + 'adjacent faces are not both front-facing and not both back-facing, and draws '
    + 'it as a 16.16 line whose two endpoint intensities come from the first float '
    + 'of the per-point record at mesh+0x48. Only the renderer+0x20 != 5 branch is '
    + 'implementable today: the submode-5 branch calls FUN_00414257, which has no '
    + 'evidence record.',
  unresolved: [
    {
      what: 'the rasterisation of FUN_00414257 (0x00414257-0x0041479a, 1348 bytes), '
        + 'the only callee of the submode-5 branch',
      known: 'the same five cdecl arguments, the same AL/AH pair decode into '
        + '0x0041e9f4 / 0x0041ea08, and the same clip-rect globals as FUN_00413d11; '
        + 'it is self-contained rather than tail-jumping into FUN_00413fdb',
      nextProbe: 'an extractor modelled on extract-line-primitive-evidence.mjs over '
        + '0x00414257-0x0041479a, paired with an apitrace/framebuffer capture of '
        + 'section 04 through tools/winebox',
    },
    {
      what: 'the value of renderer+0x20 at the section-09 call site 0x00403c04',
      known: 'the branch-free window 0x00403ba8-0x00403c04 sets the mode word to 6 '
        + 'but never writes +0x20; every wider window contains conditional jumps, '
        + 'so a linear ESP walk cannot resolve it',
      nextProbe: 'a ZILOG_DUMP_MODE6 hook in productions/zilog/work/oracle/winmmstub, '
        + 'keyed on the return VA 0x0040b5d3, recording [EBP-0x1c] per dispatch',
    },
    {
      what: 'the value of renderer+0x20 at the section-10 call site 0x004040cf',
      known: 'same shape as section 09: the branch-free window writes only the mode word',
      nextProbe: 'the same ZILOG_DUMP_MODE6 hook',
    },
    {
      what: 'the contents of the per-point shade array at mesh+0x48',
      known: 'allocated as pointCount*8 by FUN_0040c615 at 0x0040c62b and filled by '
        + 'the loop at 0x0040c649; mode 6 reads only the float32 at record+0',
      nextProbe: 'an extractor over FUN_0040c615 (0x0040c615-0x0040c6b?) plus a dump '
        + 'of the array for one section-11 frame',
    },
    {
      what: 'the construction of the adjacency array at mesh+0x38',
      known: 'written by FUN_0040d327 at 0x0040d3e5; the loop at 0x0040d3a5-0x0040d3d5 '
        + 'fills [pair+0] then [pair+4] from a per-edge face list at mesh+0x30, '
        + 'terminated by -1',
      nextProbe: 'an extractor over FUN_0040d327, in particular what a boundary edge '
        + 'with a single adjacent face leaves in the second slot',
    },
  ],
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('mode6-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${BODY.length}/${BODY.length} body instructions examined; `
  + `rejection table ${Object.values(rejection).filter((v) => v === 'draw').length}/9 draw; `
  + `${oracles.reduce((a, o) => a + o.calls.length, 0)} oracle line calls; `
  + `${callSites.filter((c) => c.submode !== null).length}/4 call-site submodes resolved`);
