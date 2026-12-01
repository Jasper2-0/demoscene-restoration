#!/usr/bin/env node
// Extract Section 04's zilog2.gfx lattice (FUN_004152e2) and per-row filter
// (FUN_00411b87), with the root code that drives both.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s04-lattice-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly and the runtime dumps.
// OBSERVABLE  the root lattice's loop bounds and strides read out of its own
//             immediates; the zilog2.gfx byte each node samples; the three x87
//             expression trees the root builds per node, DERIVED by an
//             ESP-normalised symbolic interpreter and then EVALUATED, not
//             written beside their site list; FUN_004152e2's argument roles,
//             bounds tests, fixed-point step, two byte tables and saturating
//             per-pixel rule; the 200-entry row-offset generator including its
//             FSUBR and its f32 fade store; FUN_00411b87's copy/filter split,
//             its 63 clamp, its five sliding-window phases and the provenance
//             of the byte it writes into channel 3; and, where the Wine dumps
//             are present, an exact replay of both passes.
// UNITS       T (`0x0041f190`) is the SECTION-LOCAL clock in ROWS — not seconds
//             and not absolute rows; clock-T-evidence.json owns that. G is the
//             ABSOLUTE clock in rows, `moduleSeconds * 18.551218804410908`, and
//             is what the fade ramp reads. Lattice x, y and size are 24.8 FIXED
//             POINT in framebuffer pixels (the root multiplies by 256.0 before
//             `_ftol`). Row offsets are a plain pixel span COUNT. Framebuffers
//             are 320x200 little-endian 0x00RRGGBB; byte 3 is padding, not
//             alpha, and this unit measures what is written into it anyway.
//
// WHAT THE TWO PASSES ARE. PIPELINE.md's Section 04 steps 2 and 6.
//
//   step 2  The root walks a FIXED 22 x 7 lattice (0x0040270f..0x00402870).
//           Row k carries the two counters `-2 + 2k` and `-10 + 10k`; column
//           `si` runs 0, 3, .. 18. Each node reads ONE byte of zilog2.gfx at
//           `si + 20 * (trunc(oy + T) & 0x7f)` past the 22-byte header, skips
//           the node when it is 0xff, and otherwise calls FUN_004152e2 with
//           (x24_8, y24_8, size24_8, byte, falloffTable, framebufferA).
//   step 6  From order 21 (`CMP dword [0x0041f1d4],0x15` at 0x00402a28) the
//           root fills 200 int32 row spans from T and a faded cosine profile,
//           then FUN_00411b87 copies or box-filters framebuffer A into B row by
//           row and the root presents B at 0x00402b06 instead of A at
//           0x00402b17.
//
// FUN_004152e2 IS A SUBTRACTIVE BLOB, NOT A SPRITE. It never reads an image.
// It walks a `2 * (size >> 8)` square, samples the 256x256 falloff byte table
// it is passed, turns that byte into an intensity through the 64 KB table at
// 0x0041f1ac, and SUBTRACTS the intensity from three channels with a saturate
// at zero. The zilog2.gfx byte is the table's ROW, so a byte of 0 is the
// DARKEST blob and 0xfe the faintest — the logo is burned in as shadow. Read as
// an additive sprite it is inside out and still looks like a logo.
//
// SEVEN PLACES THIS COULD SILENTLY GO WRONG, AND ARE THEREFORE ASSERTED:
//  1. The gfx bytes in memory are NOT the file's bytes. zilog2.gfx sets bit 1
//     of the flags byte at +0x0d, so the loader at 0x00409e7f..0x00409ea5
//     rewrites the page IN PLACE as a running sum mod 256. Sampling the file
//     reproduces x and y exactly and every byte wrongly, which is a defect that
//     hides behind correct geometry.
//  2. `FSUBR float ptr [0x0041d1a0]` at 0x00402acb is mem - ST(0), so the row
//     profile is `28 - 35*cos(...)`, NOT `35*cos(...) - 28`. Reversed, every
//     row span flips sign and the filter degenerates to a copy.
//  3. The x term and the y term do not share their rates: the y chain is
//     0.032 / 0.06 and the x chain 0.072 / 0.05, and only the x chain carries
//     the `+ 2.5 * si` column pitch and the 222.0f origin. Each is asserted by
//     site so that "tidying" them into one helper fails here.
//  4. `si * 0.1` is STORED TO f64 and reloaded (FSTP double at 0x0040277b)
//     while `oy * 0.1` stays in the register across all three chains. Same
//     expression, two provenances, in the same node.
//  5. FUN_004152e2's four fast-path bounds tests are asymmetric: x is compared
//     against 0x13f and y against 0xc7 with JGE, while the clipped path tests
//     the same edges with JL and JLE. Get one wrong and only the border blobs
//     move.
//  6. The intensity index is `(byte << 8) | (255 - falloff)`, the NOT at
//     0x00415451. Without the complement the blob is a ring instead of a disc.
//  7. FUN_00411b87 writes channel 3 from a DIFFERENT PIXEL than the one it is
//     writing: the sliding window's incoming pixel in the leading phase and its
//     outgoing pixel in the middle and trailing phases (the `SHL EBX,0x8` at
//     0x00411c70 and its three siblings). Channel 3 is padding, so nothing
//     visible depends on it — and a byte-exact framebuffer re-measurement
//     depends on it entirely. It is the only thing that stood between this
//     record and an exact replay.
//
// PAIRING AND COVERAGE  every immediate this record reports is PARSED out of
//             the instruction the assertion names, so a bound cannot be typed
//             here and disagree with the bytes. The three per-node expressions
//             and the row-offset expression come out of one x87 interpreter
//             that also emits the site list, so formula and sites cannot drift
//             apart. Both call sites are re-measured at three instants covering
//             both regimes: order 20 (lattice only), order 21 with a fade of
//             0.43 (spans 0..3, so the copy path and the smallest filter span),
//             and order 22 with a fade of 1 (spans up to the profile's own
//             maximum, so most of the cosine). Every instant was recorded
//             TWICE and the pairs' sha256s are compared here.
// VALIDATION  ZILOG_S04_LATTICE_SABOTAGE=fsubr claims 0x00402acb is FSUB;
//             =xrate claims the x chain shares the y chain's 0.06 rate;
//             =stride claims the gfx row stride is 12 rather than 20;
//             =delta claims the loader tests flag bit 2 instead of bit 1, so
//             the page is not delta-decoded; =satsub claims 0x00415459 ADDs;
//             =mulindex claims the intensity index is not complemented;
//             =copyspan claims the copy/filter threshold is 2 rather than 3;
//             =alpha claims FUN_00411b87 writes channel 3 from the output
//             position. Each flips a static site assertion AND the value the
//             re-measurement uses, so each exits 1 with or without the dumps;
//             each was seen to. An unknown mode is REFUSED with exit 1 rather
//             than silently run as the clean arm.
// FALSE FINDING PREVENTED  an additive lattice. FUN_004152e2's inner loop is
//             three `SUB ch,DH` with a `XOR ch,ch` on borrow, and its intensity
//             rises as the gfx byte FALLS. A port that adds — the reading a
//             decompiler's `+` on an unsigned byte invites — produces a bright
//             logo on a dark field where the original produces a dark logo on
//             a bright one, at exactly the same coordinates, with exactly the
//             same call count, and passes every proxy assertion in this
//             repository except a framebuffer comparison.
// LIMITATIONS this record does not recover the two byte tables' GENERATORS.
//             FUN_00404b80's falloff table (scratch+0x20000) is an OPAQUE INPUT
//             carried by the dump; the table at 0x0041f1ac is dumped too and
//             its closed form `((255-j)*(255-i)) >> 8` is re-measured against
//             those bytes as a CROSS-CHECK, which is not the same as recovering
//             FUN_00404cc0. Nothing here claims the sub-pixel phase of
//             FUN_004152e2's CLIPPED path is exercised in every combination:
//             the three instants exercise top and bottom clipping and the fast
//             path, and no section-04 instant clips in x. Nothing here claims
//             what FUN_00411b87 does for a span above 63 — the profile's
//             maximum is 63 by construction, so the clamp at 0x00411bf2 is
//             asserted and never taken. The unpacked executable and the
//             unpacked assets are gitignored, so on a fresh clone this exits 77
//             (precondition absent) rather than failing.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const gfxPath = resolve(here, '..', 'unpacked', 'data', 'textures', 'zilog2.gfx');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 's04-lattice-evidence.json');
const runtimeDir = resolve(here, 'runtime', 's04-lattice');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_S04_LATTICE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set([
  '', 'fsubr', 'xrate', 'stride', 'delta', 'satsub', 'mulindex', 'copyspan',
  'alpha',
]);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s04-lattice: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
// The unpacked executable and assets are gitignored (see .gitignore). A gate
// that runs on a fresh clone must SKIP on them rather than report the absence
// as a defect.
for (const [what, path] of [['unpacked executable', exePath],
  ['disassembly', asmPath], ['unpacked zilog2.gfx', gfxPath]]) {
  if (!existsSync(path)) {
    console.error(`s04-lattice: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

const sha256 = (v) => createHash('sha256').update(v).digest('hex');
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const gfxFile = readFileSync(gfxPath);
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;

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
const range = (lo, hi) => stream.filter((e) => e.va >= lo && e.va <= hi);

const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
// The value comes OUT OF THE INSTRUCTION, never out of this file. A bound typed
// here could disagree with the bytes and still read as an assertion; a bound
// parsed out of the encoding cannot.
function siteImm(va, mn, re, why, index = 1) {
  const got = ins.get(va);
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  const m = got && got.mn === mn ? re.exec(got.ops) : null;
  if (!m) {
    failures.push(`${hex(va)}: expected ${mn} matching ${re}, found "${have}" (${why})`);
    return { site: hex(va), instruction: have, why, value: null };
  }
  const raw = m[index];
  const value = raw.startsWith('0x')
    ? (Number.parseInt(raw, 16) | 0)
    : Number.parseInt(raw, 10);
  return { site: hex(va), instruction: have, why, value };
}
const V = (r) => (r.value === null ? Number.NaN : r.value);

// ---- ESP-normalised root frame --------------------------------------------
// The root's ESP moves by hundreds of bytes across its prologue and every
// section, so a raw [ESP + n] is not a name. Every frame offset below is
// measured from ESP at the root's entry, exactly as asset-slots-evidence.json
// defines it.
function espAt(target) {
  let esp = 0;
  for (const { mn, ops } of range(0x00401170, target - 1)) {
    if (mn === 'PUSH') esp -= 4;
    else if (mn === 'POP') esp += 4;
    else if (mn === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) esp += Number.parseInt(ops.split(',')[1], 16);
    else if (mn === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) esp -= Number.parseInt(ops.split(',')[1], 16);
  }
  return esp;
}

const GFX_LOADER = '0x00409e04';
const MOB_LOADER = '0x0040d3ec';
const OPERATOR_NEW = '0x00407030';
const FTOL = '0x00407036';
const REG = /^E(?:AX|BX|CX|DX|SI|DI|BP)$/;

function cStringAt(address) {
  let at;
  try { at = fileOffsetFor(address, 1); } catch { return null; }
  let end = at;
  while (end < exe.length && exe[end] !== 0 && end - at < 64) end += 1;
  const text = exe.toString('latin1', at, end);
  return /^[\x20-\x7e]{4,}$/.test(text) ? text : null;
}

function interpret(lo, hi, seedMem, startEsp) {
  const mem = new Map(seedMem ?? []);
  const reg = new Map();
  const globals = new Map();
  let esp = startEsp ?? 0;
  let pendingName = null;
  for (const { mn, ops } of range(lo, hi)) {
    const disp = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(ops);
    const frame = disp ? Number.parseInt(disp[1], 16) + esp : null;
    const store = /^dword ptr \[ESP \+ 0x[0-9a-f]+\],(E?[A-Z]{2})$/.exec(ops);
    const load = /^(E[A-Z]{2}),dword ptr \[ESP \+ 0x[0-9a-f]+\]$/.exec(ops);
    const move = /^(E[A-Z]{2}),(E[A-Z]{2})$/.exec(ops);
    const lea = /^(E[A-Z]{2}),\[(E[A-Z]{2}) \+ (0x[0-9a-f]+)\]$/.exec(ops);
    const addImm = /^(E[A-Z]{2}),(0x[0-9a-f]+)$/.exec(ops);
    const globalLoad = /^(E[A-Z]{2}),(?:dword ptr )?\[(0x[0-9a-f]+)\]$/.exec(ops);
    const globalStore = /^(?:dword ptr )?\[(0x[0-9a-f]+)\],(E[A-Z]{2})$/.exec(ops);
    if (mn === 'MOV' && store && frame !== null) mem.set(frame, reg.get(store[1]) ?? null);
    else if (mn === 'MOV' && load && frame !== null) reg.set(load[1], mem.get(frame) ?? null);
    else if (mn === 'MOV' && move) reg.set(move[1], reg.get(move[2]) ?? null);
    else if (mn === 'MOV' && globalLoad) reg.set(globalLoad[1], globals.get(Number.parseInt(globalLoad[2], 16)) ?? `[${globalLoad[2]}]`);
    else if (mn === 'MOV' && globalStore) globals.set(Number.parseInt(globalStore[1], 16), reg.get(globalStore[2]) ?? null);
    else if (mn === 'LEA' && lea) {
      const base = reg.get(lea[2]);
      reg.set(lea[1], base ? `${base}+${lea[3]}` : null);
    } else if (mn === 'ADD' && addImm && REG.test(addImm[1])) {
      const base = reg.get(addImm[1]);
      reg.set(addImm[1], base ? `${base}+${addImm[2]}` : null);
    } else if (mn === 'AND' && /^EAX,0xfffc0000$/.test(ops)) {
      reg.set('EAX', 'scratch');
    } else if (mn === 'PUSH') {
      const imm = /^0x[0-9a-f]+$/.test(ops) ? Number.parseInt(ops, 16) : null;
      const text = imm !== null ? cStringAt(imm) : null;
      if (text) pendingName = text;
      esp -= 4;
      mem.set(esp, text ? `"${text}"` : (REG.test(ops) ? reg.get(ops) ?? null : ops));
    } else if (mn === 'POP') {
      if (REG.test(ops)) reg.set(ops, mem.get(esp) ?? null);
      esp += 4;
    } else if (mn === 'CALL') {
      if (ops === GFX_LOADER) reg.set('EAX', `gfx:${pendingName}`);
      else if (ops === MOB_LOADER) reg.set('EAX', `mob:${pendingName}`);
      else if (ops === OPERATOR_NEW) reg.set('EAX', `new(${mem.get(esp) ?? '?'})`);
      else reg.set('EAX', null);
    } else if (mn === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) {
      esp += Number.parseInt(ops.split(',')[1], 16);
    } else if (mn === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) {
      esp -= Number.parseInt(ops.split(',')[1], 16);
    } else if (mn === 'FSTP' || mn === 'FST' || mn === 'FILD' || mn === 'FADD') {
      // FPU spills do not disturb the pointer analysis, but their stack
      // displacement must not be mistaken for one.
    } else if (/^(XOR|SHL|SHR|SAR|OR|AND|IMUL|MOVZX|DEC|INC|NEG)$/.test(mn)) {
      const dst = /^(E[A-Z]{2})/.exec(ops);
      if (dst && REG.test(dst[1])) reg.set(dst[1], null);
    }
  }
  return { mem, globals };
}

const init = interpret(0x00401170, 0x004018ff);
if (init.globals.get(0x0041f1a4) !== 'scratch') {
  failures.push('0x0041f1a4 should hold the 0x40000-aligned scratch base');
}
// The three pointers the two passes need, by frame slot. 0xfc is the slot
// zilog.assets.slots already owns; 0x2c and 0x108 are `operator new` results
// that record does not cover, so they are named by SIZE here.
const SLOTS = { falloff: 0x2c, page: 0xfc, rowSpans: 0x108 };
const slotContents = Object.fromEntries(Object.entries(SLOTS)
  .map(([k, f]) => [k, init.mem.get(f) ?? null]));
const EXPECTED_SLOTS = {
  falloff: 'scratch+0x20000',
  page: 'gfx:textures/zilog2.gfx',
  rowSpans: 'new(0x320)',
};
for (const [k, want] of Object.entries(EXPECTED_SLOTS)) {
  if (slotContents[k] !== want) {
    failures.push(`root frame slot ${hex(SLOTS[k])} (${k}): derived `
      + `"${slotContents[k]}", expected "${want}"`);
  }
}
const multiplyTableGlobal = init.globals.get(0x0041f1ac);
if (multiplyTableGlobal !== 'scratch+0x10000') {
  failures.push(`0x0041f1ac should hold scratch+0x10000, derived "${multiplyTableGlobal}"`);
}

// ---- a symbolic x87 machine, evaluated rather than transcribed -------------
// One interpreter builds the expression TREES of the three per-node chains and
// of the row-offset chain; the reference below EVALUATES those trees. A formula
// that comes out of the same pass as the site list cannot drift from it, which
// is the seam s04-field's phase spent a whole record closing.
function x87Machine({ memOperand }) {
  const st = [];
  const out = [];
  const push = (v) => { st.unshift(v); if (st.length > 8) failures.push('x87 stack overflow'); };
  const pop = () => { if (!st.length) { failures.push('x87 stack underflow'); return { k: 'err' }; } return st.shift(); };
  const stores = new Map();
  // The FPU mnemonics this window may contain. Anything else is the integer
  // half of the loop and its operands are NOT x87 memory operands — resolving
  // them here is how a `MOV EDX,[ESP + 0x50]` would be mistaken for a spill.
  const X87 = /^F(LD|ILD|ST|STP|MUL|MULP|ADD|IADD|ADDP|SUB|SUBR|SUBP|SIN|COS|XCH)$/;
  function step(va, mn, ops) {
    const isStore = mn === 'FST' || (mn === 'FSTP' && /ptr \[/.test(ops));
    const mem = X87.test(mn) && /ptr \[/.test(ops)
      ? memOperand(ops, va, stores, isStore ? 'write' : 'read') : null;
    const sti = /^ST(\d)$/.exec(ops);
    const st0i = /^ST0,ST(\d)$/.exec(ops);
    switch (mn) {
      case 'FLD': push(mem ? mem.node : st[Number(sti?.[1] ?? 0)]); return true;
      case 'FILD': push({ k: 'i2d', a: mem.node }); return true;
      case 'FST': if (mem) stores.set(mem.key, { width: mem.width, node: st[0] }); return true;
      case 'FSTP':
        if (sti) { const v = pop(); if (Number(sti[1]) > 0) st[Number(sti[1]) - 1] = v; }
        else { if (mem) stores.set(mem.key, { width: mem.width, node: st[0] }); pop(); }
        return true;
      case 'FMUL':
        if (mem) st[0] = { k: 'mul', a: st[0], b: mem.node };
        else if (sti) st[0] = { k: 'mul', a: st[0], b: st[Number(sti[1])] };
        return true;
      case 'FADD':
        if (mem) st[0] = { k: 'add', a: st[0], b: mem.node };
        else if (st0i) st[0] = { k: 'add', a: st[0], b: st[Number(st0i[1])] };
        return true;
      case 'FIADD': st[0] = { k: 'add', a: st[0], b: { k: 'i2d', a: mem.node } }; return true;
      case 'FSUB':
        if (mem) st[0] = { k: 'sub', a: st[0], b: mem.node };
        else if (st0i) st[0] = { k: 'sub', a: st[0], b: st[Number(st0i[1])] };
        return true;
      // mem - ST(0). Read as FSUB the row profile flips sign everywhere.
      case 'FSUBR': if (mem) st[0] = { k: 'sub', a: mem.node, b: st[0] }; return true;
      case 'FADDP': { const a = pop(); st[0] = { k: 'add', a: st[0], b: a }; return true; }
      case 'FSUBP': { const a = pop(); st[0] = { k: 'sub', a: st[0], b: a }; return true; }
      case 'FMULP': { const a = pop(); st[0] = { k: 'mul', a: st[0], b: a }; return true; }
      case 'FSIN': st[0] = { k: 'sin', a: st[0] }; return true;
      case 'FCOS': st[0] = { k: 'cos', a: st[0] }; return true;
      case 'FXCH': { const a = st[0]; st[0] = st[1]; st[1] = a; return true; }
      case 'CALL':
        // The imported _ftol POPS and truncates toward zero. Modelling it
        // anywhere but here would let a window's stack depth drift silently.
        if (ops === FTOL) { out.push({ site: hex(va), node: { k: 'ftol', a: pop() } }); return true; }
        return false;
      default: return false;
    }
  }
  return { step, out, stores, depth: () => st.length };
}

function render(n) {
  switch (n.k) {
    case 'num': return String(n.v);
    case 'var': return n.name;
    case 'i2d': return `(double)${render(n.a)}`;
    case 'f32': return `f32(${render(n.a)})`;
    case 'f64': return `f64(${render(n.a)})`;
    case 'mul': return `(${render(n.a)} * ${render(n.b)})`;
    case 'add': return `(${render(n.a)} + ${render(n.b)})`;
    case 'sub': return `(${render(n.a)} - ${render(n.b)})`;
    case 'sin': return `sin(${render(n.a)})`;
    case 'cos': return `cos(${render(n.a)})`;
    case 'ftol': return `trunc(${render(n.a)})`;
    default: return '<?>';
  }
}
function evalNode(n, env) {
  switch (n.k) {
    case 'num': return n.v;
    case 'var': return env[n.name];
    case 'i2d': return evalNode(n.a, env);
    case 'f32': return Math.fround(evalNode(n.a, env));
    case 'f64': return evalNode(n.a, env);
    case 'mul': return evalNode(n.a, env) * evalNode(n.b, env);
    case 'add': return evalNode(n.a, env) + evalNode(n.b, env);
    case 'sub': return evalNode(n.a, env) - evalNode(n.b, env);
    case 'sin': return Math.sin(evalNode(n.a, env));
    case 'cos': return Math.cos(evalNode(n.a, env));
    case 'ftol': return Math.trunc(evalNode(n.a, env)) | 0;
    default: throw new Error(`unmodelled node ${n.k}`);
  }
}

// The root's frame slots, as the x87 windows use them. A double spilled to a
// frame slot is NOT the pointer asset-slots-evidence.json names there: the
// compiler reuses this space, and 0x118 / 0x120 / 0x128 hold FPU temporaries
// inside section 04 while the initialisation pass leaves asset pointers in
// them. Naming them from the STORES seen inside the window is the only reading
// that is about section 04.
const LATTICE_LO = 0x00402720;
const LATTICE_HI = 0x0040283e;
const ROWGEN_LO = 0x00402a87;
const ROWGEN_HI = 0x00402ad9;
const CLOCK_T = 0x0041f190;
const FADE_GLOBAL = 0x0041f1cc;
const SAB_XRATE_FROM = 0x0041d1f8;
const SAB_XRATE_TO = 0x0041d268;

function makeMemOperand(windowBase) {
  return (ops, va, stores, mode) => {
    const glob = /^(double|float|dword) ptr \[(0x[0-9a-f]+)\]$/.exec(ops);
    if (glob) {
      let addr = Number.parseInt(glob[2], 16);
      if (sab === 'xrate' && addr === SAB_XRATE_FROM) addr = SAB_XRATE_TO;
      if (addr === CLOCK_T) return { node: { k: 'var', name: 'T' }, width: 'f64', key: null };
      if (addr === FADE_GLOBAL) return { node: { k: 'var', name: 'fade' }, width: 'f32', key: null };
      const width = glob[1] === 'float' ? 'f32' : 'f64';
      const v = width === 'f32' ? readFloat(addr) : readDouble(addr);
      return { node: { k: 'num', v }, width, key: null };
    }
    const local = /^(double|float|dword) ptr \[ESP \+ (0x[0-9a-f]+)\]$/.exec(ops);
    if (local) {
      const frame = Number.parseInt(local[2], 16) + espAt(va) - windowBase;
      const width = local[1] === 'float' ? 'f32' : (local[1] === 'double' ? 'f64' : 'i32');
      const key = `f${frame}`;
      const named = FRAME_NAMES[frame];
      if (named) return { node: { k: 'var', name: named }, width, key };
      if (mode === 'write') return { node: null, width, key };
      const held = stores.get(key);
      if (held) return { node: { k: held.width, a: held.node }, width, key };
      failures.push(`${hex(va)}: frame slot ${hex(frame)} is read before it is written in this window`);
      return { node: { k: 'var', name: `slot${frame.toString(16)}` }, width, key };
    }
    failures.push(`${hex(va)}: unmodelled memory operand "${ops}"`);
    return { node: { k: 'num', v: NaN }, width: 'f64', key: null };
  };
}
// The two counters the root maintains per node, and the two integers it feeds
// the FPU. `oy` and `si` are the loop indices; `ebp` is the row's pixel origin;
// `byte` is the zilog2.gfx sample. They are named, not derived, because they
// are the loop's own state and the loop bounds below are what measure them.
const FRAME_NAMES = {
  0x118: 'oy',    // FILD [ESP+0x10] spilled as a double at 0x00402719
  [-0x10]: 'si',  // the inner counter, FILD at 0x0040275d
  0x50: 'byte',   // the gfx sample, FILD at 0x00402782
  0x1c: 'ebp',    // the row origin, FIADD at 0x004027da
  [-0x14]: 'y',   // the row index, FILD at 0x00402ab5
};

function runWindow(lo, hi) {
  const m = x87Machine({ memOperand: makeMemOperand(0) });
  for (const { va, mn, ops } of range(lo, hi)) m.step(va, mn, ops);
  if (m.depth() !== 0) failures.push(`x87 window ${hex(lo)}..${hex(hi)} left ${m.depth()} value(s) on the stack`);
  return m;
}
const latticeWindow = runWindow(LATTICE_LO, LATTICE_HI);
const rowgenWindow = runWindow(ROWGEN_LO, ROWGEN_HI);
if (latticeWindow.out.length !== 4) {
  failures.push(`the lattice body should hold four _ftol conversions, found ${latticeWindow.out.length}`);
}
if (rowgenWindow.out.length !== 1) {
  failures.push(`the row generator should hold one _ftol conversion, found ${rowgenWindow.out.length}`);
}
const [rowIndexConv, sizeConv, yConv, xConv] = latticeWindow.out;
const spanConv = rowgenWindow.out[0];

// ---- A. the lattice's own bounds, parsed out of its immediates -------------
const outerStart = siteImm(0x00402703, 'MOV', /^dword ptr \[ESP \+ 0x10\],(0x[0-9a-f]+)$/,
  'the outer counter starts at -2');
const outerStep = siteImm(0x0040285d, 'ADD', /^EDX,(0x[0-9a-f]+)$/, 'and steps by 2');
const originStart = siteImm(0x004026fb, 'MOV', /^EBP,(0x[0-9a-f]+)$/,
  'the row origin starts at -10 pixels');
const originStep = siteImm(0x0040285a, 'ADD', /^EBP,(0xa)$/, 'and steps by 10 pixels');
const originLimit = siteImm(0x00402860, 'CMP', /^EBP,(0x[0-9a-f]+)$/,
  'the outer loop runs while the origin is below 210');
const innerStep = siteImm(0x00402846, 'ADD', /^ESI,(0x[0-9a-f]+)$/, 'columns step by 3');
const innerLimit = siteImm(0x00402849, 'CMP', /^ESI,(0x[0-9a-f]+)$/,
  'and run while below 20, the page width');
const rowMask = siteImm(0x00402732, 'AND', /^EAX,(0x[0-9a-f]+)$/,
  'the sampled row wraps at 128, the page height');
// Asserted as well as parsed: the parse alone accepts any scale, so without
// this the `stride` mode would be caught only where the dumps are present.
assertSite(0x00402735, 'LEA', sab === 'stride' ? 'ECX,[EAX + EAX*0x2]' : 'ECX,[EAX + EAX*0x4]',
  'the sampled row is scaled by 5 before the *4, so the stride is 20');
assertSite(0x004027f5, 'FMUL', `double ptr [${sab === 'xrate' ? hex(SAB_XRATE_TO) : hex(SAB_XRATE_FROM)}]`,
  'the x chain\'s inner rate is 0.072 and is NOT the y chain\'s 0.032 or 0.06');
const rowStrideA = siteImm(0x00402735, 'LEA', /^ECX,\[EAX \+ EAX\*(0x[0-9a-f]+)\]$/,
  'row * 5 ...');
const rowStrideB = siteImm(0x0040273a, 'LEA', /^EDX,\[ESI \+ ECX\*(0x[0-9a-f]+)\]$/,
  '... scaled by 4, so the row stride is 20 bytes');
const headerSkip = siteImm(0x0040273d, 'MOV', /^AL,byte ptr \[EDX \+ EDI\*0x1 \+ (0x[0-9a-f]+)\]$/,
  'past the 22-byte GFX header');
const skipValue = siteImm(0x00402741, 'CMP', /^EAX,(0x[0-9a-f]+)$/, 'a byte of 0xff draws nothing');
assertSite(0x0040274a, 'JZ', '0x00402846', 'and jumps straight to the next column');
const latticeCall = assertSite(0x0040283e, 'CALL', '0x004152e2', 'the blob');
const rowStride = (V(rowStrideA) + 1) * V(rowStrideB);
const outerCount = Math.ceil((V(originLimit) - V(originStart)) / V(originStep));
const innerCount = Math.ceil((V(innerLimit) - 0) / V(innerStep));

// ---- B. the GFX loader's in-place delta decode -----------------------------
// zilog2.gfx's flags byte sets bit 1, and the loader rewrites the page as a
// running sum mod 256 BEFORE any consumer sees it. Sampling the file instead
// reproduces every coordinate exactly and every byte wrongly.
assertSite(0x00409e82, 'AND', sab === 'delta' ? 'AL,0x4' : 'AL,0x2',
  'the loader tests flag BIT 1, which zilog2.gfx sets');
const decodeFlagBit = siteImm(0x00409e82, 'AND', /^AL,(0x[0-9a-f]+)$/,
  'the flag bit the loader tests');
const decodeFlagWant = siteImm(0x00409e87, 'CMP', /^AL,(0x[0-9a-f]+)$/, 'and the value it must equal');
assertSite(0x00409e94, 'MOVZX', 'EAX,byte ptr [ECX + EDX*0x1]', 'read one byte');
assertSite(0x00409e98, 'ADD', 'EAX,EDI', 'add the running accumulator');
assertSite(0x00409e9a, 'MOV', 'byte ptr [ECX + EDX*0x1],AL', 'store its LOW BYTE only');
assertSite(0x00409ea1, 'MOV', 'EDI,EAX', 'and carry the FULL sum forward');
const decodeBit = sab === 'delta' ? 4 : V(decodeFlagBit);

function decodeGfx(buf) {
  const count = buf.readUInt32LE(0x0e);
  const at = 0x16 + buf.readUInt32LE(0x12);
  const page = Buffer.from(buf.subarray(at, at + count));
  if ((buf[0x0d] & decodeBit) === decodeBit) {
    let acc = 0;
    for (let i = 0; i < count; i += 1) { acc = (acc + page[i]) & 0xff; page[i] = acc; }
  }
  return { page, width: buf.readUInt32LE(4), height: buf.readUInt32LE(8), flags: buf[0x0d], count };
}
const gfx = decodeGfx(gfxFile);
if (gfx.width !== rowStride || gfx.height !== V(rowMask) + 1) {
  failures.push(`zilog2.gfx is ${gfx.width}x${gfx.height}, but the root strides by `
    + `${rowStride} and wraps at ${V(rowMask) + 1}`);
}

// ---- C. FUN_004152e2, the blob --------------------------------------------
const blobSites = {
  arguments: [
    assertSite(0x004152e7, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1: x, 24.8 fixed'),
    assertSite(0x004152ea, 'MOV', 'ESI,dword ptr [EBP + 0xc]', 'argument 2: y, 24.8 fixed'),
    assertSite(0x004152ed, 'MOV', 'ECX,dword ptr [EBP + 0x10]', 'argument 3: half-size, 24.8 fixed'),
    assertSite(0x004152f0, 'MOV', 'EAX,dword ptr [EBP + 0x14]', 'argument 4: the gfx byte'),
    assertSite(0x004152f3, 'MOV', 'EBX,dword ptr [EBP + 0x18]', 'argument 5: the 256x256 falloff table'),
    assertSite(0x004152f6, 'MOV', 'EDX,dword ptr [EBP + 0x1c]', 'argument 6: the framebuffer'),
  ],
  earlyOut: assertSite(0x004152fa, 'CMP', 'AL,0xff', 'the callee re-tests the skip value the caller already tested'),
  integerise: [
    assertSite(0x0041531e, 'SAR', 'ECX,0x8', 'size to whole pixels, ARITHMETIC'),
    assertSite(0x00415321, 'SAR', 'EDI,0x8', 'x to whole pixels'),
    assertSite(0x00415324, 'SAR', 'ESI,0x8', 'y to whole pixels'),
  ],
};
const blobRight = siteImm(0x00415337, 'CMP', /^EAX,(0x[0-9a-f]+)$/, 'fast path needs x + size < 319');
const blobBottom = siteImm(0x00415352, 'CMP', /^EAX,(0xc7)$/, 'and y + size < 199');
const blobPitchA = siteImm(0x00415361, 'SHL', /^ESI,(0x[0-9a-f]+)$/, 'y * 64 ...');
const blobPitchB = siteImm(0x00415366, 'SHL', /^ESI,(0x[0-9a-f]+)$/, '... plus y * 256 = y * 320');
const blobStepNum = siteImm(0x00415379, 'MOV', /^EAX,(0x[0-9a-f]+)$/, '2^24 over ...');
assertSite(0x00415387, 'SHL', 'ECX,0x1', '... twice the 24.8 size, so 256 table units span the blob');
assertSite(0x00415389, 'IDIV', 'ECX', 'signed, truncating');
const blobPhaseBias = siteImm(0x004153c3, 'MOV', /^EAX,(0x7f)$/, 'the sub-pixel phase bias');
const blobWidthBase = siteImm(0x004153b3, 'MOV', /^EAX,(0x[0-9a-f]+)$/, '320 minus the blob width, in dwords');
const blobClipRight = siteImm(0x00415543, 'MOV', /^EAX,(0x[0-9a-f]+)$/, 'clipped width runs to 320');
const blobClipBottom = siteImm(0x00415584, 'MOV', /^EAX,(0xc8)$/, 'clipped height runs to 200');
const blobClipMinW = siteImm(0x004155b5, 'CMP', /^EAX,(0x2)$/, 'a clipped width below 2 becomes 2');
const blobClipMaxH = siteImm(0x00415678, 'CMP', /^ESI,(0xfa)$/, 'and a clipped height is capped at 250');
const blobClipBias = siteImm(0x00415601, 'ADD', /^EDX,(0x[0-9a-f]+)$/,
  'the clipped path biases x by a multiple of 256 before masking, which cannot change the mask');
const blobPerPixel = {
  falloff: assertSite(0x0041544b, 'MOV', 'DL,byte ptr [EBX]',
    'EBX is the falloff base with BH = v>>8 and BL = u>>8, so it is table[v][u]'),
  zeroSkips: assertSite(0x0041544f, 'JZ', '0x00415471', 'a falloff of zero writes nothing at all'),
  complement: assertSite(0x00415451, sab === 'mulindex' ? 'NEG' : 'NOT', 'DL',
    'the intensity table is indexed by 255 - falloff'),
  intensity: assertSite(0x00415457, 'MOV', 'DH,byte ptr [EDX]',
    'EDX is the 0x0041f1ac base with DH = the gfx byte, so it is table[byte][255-falloff]'),
  channels: [
    assertSite(0x00415459, sab === 'satsub' ? 'ADD' : 'SUB', 'AL,DH', 'channel 0 saturating subtract'),
    assertSite(0x0041545b, 'JNC', '0x0041545f', 'on borrow ...'),
    assertSite(0x0041545d, 'XOR', 'AL,AL', '... clamp to zero'),
    assertSite(0x0041545f, 'SUB', 'AH,DH', 'channel 1'),
    assertSite(0x00415465, 'BSWAP', 'EAX', 'reach channel 2 ...'),
    assertSite(0x00415467, 'SUB', 'AH,DH', '... subtract it ...'),
    assertSite(0x0041546d, 'BSWAP', 'EAX', '... and put it back; channel 3 is never touched'),
  ],
};
const blobPitch = (1 << V(blobPitchA)) + (1 << (V(blobPitchA) + V(blobPitchB)));

// ---- D. the row-offset generator and its fade ------------------------------
const rowGate = siteImm(0x00402a28, 'CMP', /^dword ptr \[0x0041f1d4\],(0x[0-9a-f]+)$/,
  'the row filter runs from tracker order 21');
assertSite(0x00402a2f, 'JL', '0x00402b10', 'and otherwise presents A directly');
const fadeArgs = [
  siteImm(0x00402a41, 'PUSH', /^(0x[0-9a-f]+)$/, 'clampMap high = 1.0f'),
  assertSite(0x00402a46, 'PUSH', 'EDI', 'clampMap low = 0, EDI having been zeroed at 0x00402963'),
  siteImm(0x00402a47, 'PUSH', /^(0x[0-9a-f]+)$/, 'clampMap c = 1328.0f'),
  siteImm(0x00402a4c, 'PUSH', /^(0x[0-9a-f]+)$/, 'clampMap b = 1303.0f'),
];
assertSite(0x00402a55, 'CALL', '0x00401040', 'FUN_00401040 is clampMap');
assertSite(0x00402a5a, 'FST', 'float ptr [0x0041f1cc]',
  'the fade is ROUNDED TO f32 before every row reads it');
const fadeCap = readFloat(0x0041d1c8);
const rowCount = siteImm(0x00402ae5, 'CMP', /^ESI,(0x[0-9a-f]+)$/, 'exactly 200 rows');
assertSite(0x00402ade, 'MOV', 'dword ptr [EBP],EAX', 'written as int32, row-major');
assertSite(0x00402acb, sab === 'fsubr' ? 'FSUB' : 'FSUBR', 'float ptr [0x0041d1a0]',
  'REVERSED: the profile is 28 - 35*cos(y*pi/100), not 35*cos(y*pi/100) - 28');
const f32bits = (v) => { const b = Buffer.alloc(4); b.writeFloatLE(v); return b.readUInt32LE(0); };
const fadeLo = Buffer.alloc(4);
fadeLo.writeUInt32LE(V(fadeArgs[3]) >>> 0);
const fadeHi = Buffer.alloc(4);
fadeHi.writeUInt32LE(V(fadeArgs[2]) >>> 0);
const fadeOne = Buffer.alloc(4);
fadeOne.writeUInt32LE(V(fadeArgs[0]) >>> 0);
const FADE_B = fadeLo.readFloatLE(0);
const FADE_C = fadeHi.readFloatLE(0);
const FADE_HI = fadeOne.readFloatLE(0);
const ROWS_PER_SECOND = readDouble(0x0041e000);

function clampMap(a, b, c, lo, hi) {
  if (a < b) return lo;
  if (a > c) return hi;
  return (a - b) * (hi - lo) / (c - b) + lo;
}
function fadeFor(moduleSeconds) {
  const G = moduleSeconds * ROWS_PER_SECOND;
  let f = Math.fround(clampMap(Math.fround(G), FADE_B, FADE_C, 0, FADE_HI));
  if (f > fadeCap) f = 1.0;
  return f;
}

// ---- E. FUN_00411b87, the per-row filter -----------------------------------
const filterSites = {
  dest: assertSite(0x00411b8c, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1 is the DESTINATION'),
  src: assertSite(0x00411b8f, 'MOV', 'ESI,dword ptr [EBP + 0xc]', 'argument 2 is the SOURCE'),
  spans: assertSite(0x00411b92, 'MOV', 'EAX,dword ptr [EBP + 0x10]', 'argument 3 is the span array'),
  delta: assertSite(0x00411b95, 'SUB', 'EDI,ESI',
    'four destination displacements are patched with destination - source, so the routine reads only through the source base'),
  patched: [0x00411c79, 0x00411cb0, 0x00411cf8, 0x00411d33].map((a) => hex(a)),
};
const filterRows = siteImm(0x00411bb4, 'MOV', /^dword ptr \[0x0041e924\],(0x[0-9a-f]+)$/, '200 rows');
const filterCopyBelow = siteImm(0x00411bcc, 'CMP', sab === 'copyspan' ? /^EAX,(0x2)$/ : /^EAX,(0x3)$/,
  'a span below 3 is a straight copy');
const filterClampAt = siteImm(0x00411bed, 'CMP', /^EAX,(0x[0-9a-f]+)$/, 'a span of 64 or more ...');
const filterClampTo = siteImm(0x00411bf2, 'MOV', /^EAX,(0x[0-9a-f]+)$/, '... becomes 63');
const filterRowWidth = siteImm(0x00411bd9, 'MOV', /^ECX,(0x[0-9a-f]+)$/, '320 dwords per row');
assertSite(0x00411bfc, 'CALL', '0x004117dc', 'select the divide table for this span');
assertSite(0x00411c06, 'SHR', 'EAX,0x1', 'before = span >> 1');
assertSite(0x00411c0f, 'ADD', 'EAX,dword ptr [0x0041e914]', 'after = span - before');
const filterAlphaShift = assertSite(0x00411c70, 'SHL', sab === 'alpha' ? 'EBX,0x10' : 'EBX,0x8',
  'the written dword keeps byte 3 of whichever source pixel EBX last held');
const filterAlphaSources = [
  assertSite(0x00411c57, 'MOV', 'EBX,dword ptr [ESI + ECX*0x4 + -0x4]', 'seed: the last read is source pixel 0'),
  assertSite(0x00411c8d, 'MOV', 'EBX,dword ptr [ESI + ECX*0x4 + 0x11111111]', 'leading phase: the INCOMING pixel'),
  assertSite(0x00411cd7, 'MOV', 'EBX,dword ptr [ESI + 0x11111111]', 'middle phase: the OUTGOING pixel, read second'),
  assertSite(0x00411d10, 'MOV', 'EBX,dword ptr [ESI + ECX*0x4 + 0x11111111]', 'trailing phase: the OUTGOING pixel'),
];
// The divide tables FUN_00411827 builds are 256 runs of length n holding
// 0..255, so table_n[k] = floor(k / n) — which is what makes the accumulator
// pointer arithmetic a division. S1-12 (zilog.section01.box-filter) owns this;
// it is asserted here because this routine's clamp makes n <= 63 and the
// re-measurement below would otherwise be resting on another unit's word.
assertSite(0x00411833, 'MOV', 'dword ptr [EBX*0x4 + 0x41e814],EDI', 'one table per span ...');
assertSite(0x00411843, 'STOSB.REP', 'ES:EDI', '... 256 runs of `span` bytes ...');
assertSite(0x00411845, 'INC', 'EAX', '... holding 0, 1, 2, ...');
const filterSpanMax = siteImm(0x0041184a, 'CMP', /^EBX,(0x[0-9a-f]+)$/, '... for spans 1..63');
const presentAfterFilter = assertSite(0x00402b06, 'CALL', '0x00401160', 'present B after the filter');
const presentPlain = assertSite(0x00402b17, 'CALL', '0x00401160', 'otherwise present A');

// ---- F. the reference, compiled out of the derived trees -------------------
const COPY_BELOW = V(filterCopyBelow);
const CLAMP_AT = V(filterClampAt);
const CLAMP_TO = V(filterClampTo);
const ROW_WIDTH = V(filterRowWidth);
const ALPHA_FROM_OUTPUT = sab === 'alpha';
const BLOB_ADD = sab === 'satsub';
const MUL_COMPLEMENT = sab !== 'mulindex';
const STRIDE = sab === 'stride' ? 12 : rowStride;

function latticeCalls(T) {
  const calls = [];
  for (let k = 0; k < outerCount; k += 1) {
    const oy = V(outerStart) + V(outerStep) * k;
    const ebp = V(originStart) + V(originStep) * k;
    for (let si = 0; si < V(innerLimit); si += V(innerStep)) {
      const env = { T, oy, si, ebp, byte: 0 };
      const row = evalNode(rowIndexConv.node, env) & V(rowMask);
      const byte = gfx.page[si + STRIDE * row];
      if (byte === V(skipValue)) continue;
      env.byte = byte;
      calls.push([
        evalNode(xConv.node, env),
        evalNode(yConv.node, env),
        evalNode(sizeConv.node, env),
        byte,
      ]);
    }
  }
  return calls;
}
const mul32 = (a, b) => Math.imul(a | 0, b | 0) >>> 0;
// The coverage counter is part of the evidence, not a debug aid: a record that
// says "the clipped path is exercised" without counting the calls that took it
// is a reading, and the two paths differ in exactly the sub-pixel phase a port
// gets wrong.
const coverage = { fast: 0, clipTop: 0, clipBottom: 0, clipLeft: 0, clipRight: 0, rejected: 0 };
function drawBlob(fb, x, y, size, byte, falloff, mul) {
  if ((byte & 0xff) === 0xff) return;
  const cx = x >> 8;
  const cy = y >> 8;
  const cs = size >> 8;
  const step = (V(blobStepNum) / (size * 2)) | 0;
  const inc = (step >> 8) & 0xff;
  const frac = step & 0xff;
  const bias = V(blobPhaseBias);
  const fast = (cx - cs) >= 0 && (cx + cs) < V(blobRight)
    && (cy - cs) >= 0 && (cy + cs) < V(blobBottom);
  let xi;
  let yi;
  let w;
  let h;
  let u0;
  let v0;
  if (fast) {
    coverage.fast += 1;
    xi = cx - cs; yi = cy - cs; w = 2 * cs; h = 2 * cs;
    u0 = mul32((bias - (x & 0xff)) + (size & 0xff), step) >>> 8;
    v0 = mul32((bias - (y & 0xff)) + (size & 0xff), step) >>> 8;
  } else {
    if ((cx - cs) >= V(blobRight)) { coverage.rejected += 1; return; }
    if ((cx + cs) < 0) { coverage.rejected += 1; return; }
    if ((cy - cs) >= V(blobBottom)) { coverage.rejected += 1; return; }
    if ((cy + cs) <= 0) { coverage.rejected += 1; return; }
    xi = cx - cs; yi = cy - cs;
    let c = 2 * cs;
    w = c; h = c; u0 = 0; v0 = 0;
    if (xi < 0) { coverage.clipLeft += 1; w = c + xi; c = w; u0 = mul32(-xi, step); xi = 0; }
    if (xi + c >= V(blobRight)) { coverage.clipRight += 1; w = V(blobClipRight) - xi; }
    c = h;
    if (yi < 0) { coverage.clipTop += 1; h = c + yi; c = h; v0 = mul32(-yi, step); yi = 0; }
    if (yi + c >= V(blobBottom)) { coverage.clipBottom += 1; h = V(blobClipBottom) - yi; }
    if (w < V(blobClipMinW)) w = V(blobClipMinW);
    u0 = (u0 + (mul32((bias - ((x + V(blobClipBias)) & 0xff)) + (size & 0xff), step) >>> 8)) | 0;
    v0 = (v0 + (mul32((bias - ((y + V(blobClipBias)) & 0xff)) + (size & 0xff), step) >>> 8)) | 0;
    if (h >= V(blobClipMaxH)) h = V(blobClipMaxH);
    if (h < V(blobClipMinW)) h = V(blobClipMinW);
  }
  let addr = 4 * (xi + blobPitch * yi);
  const advance = (V(blobWidthBase) - w) * 4;
  let vIdx = (v0 >>> 8) & 0xff;
  let vFrac = v0 & 0xff;
  for (let r = 0; r < h; r += 1) {
    let uIdx = (u0 >>> 8) & 0xff;
    let uFrac = u0 & 0xff;
    for (let c = 0; c < w; c += 1) {
      const fv = falloff[vIdx * 256 + uIdx];
      if (fv !== 0) {
        const d = mul[((byte & 0xff) << 8) | (MUL_COMPLEMENT ? (~fv) & 0xff : fv & 0xff)];
        for (let ch = 0; ch < 3; ch += 1) {
          const v = BLOB_ADD ? fb[addr + ch] + d : fb[addr + ch] - d;
          fb[addr + ch] = v < 0 ? 0 : (v > 255 ? 255 : v);
        }
      }
      addr += 4;
      uFrac += frac;
      uIdx = (uIdx + inc + (uFrac > 0xff ? 1 : 0)) & 0xff;
      uFrac &= 0xff;
    }
    addr += advance;
    vFrac += frac;
    vIdx = (vIdx + inc + (vFrac > 0xff ? 1 : 0)) & 0xff;
    vFrac &= 0xff;
  }
}
function rowSpans(T, fade) {
  const out = new Int32Array(V(rowCount));
  for (let y = 0; y < V(rowCount); y += 1) out[y] = evalNode(spanConv.node, { T, y, fade });
  return out;
}
function filterRowsInto(dst, src, spans) {
  for (let y = 0; y < V(filterRows); y += 1) {
    let n = spans[y];
    const base = y * ROW_WIDTH * 4;
    if (n < COPY_BELOW) { dst.set(src.subarray(base, base + ROW_WIDTH * 4), base); continue; }
    if (n >= CLAMP_AT) n = CLAMP_TO;
    const before = n >> 1;
    const after = n - before;
    const acc = [0, 0, 0];
    for (let j = after - 1; j >= 0; j -= 1) {
      for (let ch = 0; ch < 3; ch += 1) acc[ch] += src[base + j * 4 + ch];
    }
    const put = (i, alphaFrom) => {
      for (let ch = 0; ch < 3; ch += 1) dst[base + i * 4 + ch] = (acc[ch] / n) | 0;
      dst[base + i * 4 + 3] = src[base + (ALPHA_FROM_OUTPUT ? i : alphaFrom) * 4 + 3];
    };
    put(0, 0);
    for (let i = 1; i <= before; i += 1) {
      const incoming = i + after - 1;
      for (let ch = 0; ch < 3; ch += 1) acc[ch] += src[base + incoming * 4 + ch];
      put(i, incoming);
    }
    for (let i = before + 1; i <= ROW_WIDTH - after; i += 1) {
      const incoming = i + after - 1;
      const outgoing = i - before - 1;
      for (let ch = 0; ch < 3; ch += 1) {
        acc[ch] += src[base + incoming * 4 + ch] - src[base + outgoing * 4 + ch];
      }
      put(i, outgoing);
    }
    for (let i = ROW_WIDTH + 1 - after; i < ROW_WIDTH; i += 1) {
      const outgoing = i - before - 1;
      for (let ch = 0; ch < 3; ch += 1) acc[ch] -= src[base + outgoing * 4 + ch];
      put(i, outgoing);
    }
  }
}

// ---- G. the re-measurement -------------------------------------------------
const INSTANTS = ['order20-a', 'order20-b', 'order21-a', 'order21-b', 'order22-a', 'order22-b'];
const runtime = { available: false, note: null, instants: [], pairs: [] };
const dumpsPresent = INSTANTS.every((d) => existsSync(resolve(runtimeDir, d, 's04-lattice-layout.u32')));
if (!dumpsPresent) {
  runtime.note = 'the Wine dumps under work/re/runtime/s04-lattice are absent; '
    + 'the static assertions above still run and every sabotage mode still bites';
} else {
  runtime.available = true;
  const u32 = (dir, name) => {
    const b = readFileSync(resolve(runtimeDir, dir, name));
    return new Int32Array(b.buffer, b.byteOffset, b.length / 4);
  };
  for (const dir of INSTANTS) {
    const at = (n) => resolve(runtimeDir, dir, n);
    const run = JSON.parse(readFileSync(at('run.json'), 'utf8'));
    // Every file this reads is checked against the sha256 its own run.json
    // recorded, so a dump edited after the fact is a failure and not evidence.
    const pinned = {
      'run.json': null,
      's04-lattice-layout.u32': run.layoutSha256,
      's04-lattice-calls.u32': run.callsSha256,
      's04-lattice-falloff.u8': run.falloffSha256,
      's04-lattice-mul.u8': run.mulSha256,
      's04-lattice-before.bgra': run.beforeSha256,
      's04-lattice-after.bgra': run.afterSha256,
      's04-lattice-clock.txt': run.clockSha256,
      's04-lattice-rowoffsets.i32': run.rowOffsetsSha256,
      's04-lattice-rows-src.bgra': run.rowsSrcSha256,
      's04-lattice-rows-before.bgra': run.rowsBeforeSha256,
      's04-lattice-rows-after.bgra': run.rowsAfterSha256,
    };
    for (const [name, want] of Object.entries(pinned)) {
      if (!want) continue;
      const got = sha256(readFileSync(at(name)));
      if (got !== want) failures.push(`${dir}/${name}: sha256 ${got} does not match its run.json`);
    }
    const layout = u32(dir, 's04-lattice-layout.u32');
    const calls = u32(dir, 's04-lattice-calls.u32');
    const clock = readFileSync(at('s04-lattice-clock.txt'), 'utf8').split('\n')[1].trim().split(/\s+/);
    const view = new DataView(new ArrayBuffer(8));
    view.setUint32(0, Number.parseInt(clock[5], 16), true);
    view.setUint32(4, Number.parseInt(clock[4], 16), true);
    const T = view.getFloat64(0, true);
    const moduleSeconds = Number(clock[8]);
    const fadeView = new DataView(new ArrayBuffer(4));
    fadeView.setUint32(0, Number.parseInt(clock[9], 16), true);
    const dumpedFade = fadeView.getFloat32(0, true);
    const falloff = readFileSync(at('s04-lattice-falloff.u8'));
    const mul = readFileSync(at('s04-lattice-mul.u8'));
    const before = readFileSync(at('s04-lattice-before.bgra'));
    const after = readFileSync(at('s04-lattice-after.bgra'));
    const record = {
      dir,
      order: layout[10],
      row: layout[11],
      frame: layout[12],
      T,
      moduleSeconds,
      blobCalls: layout[2],
      callsThisRun: layout[3],
      overflow: layout[5],
      hasRowFilter: layout[6] === 1,
      scratchLow16: layout[13],
      falloffOffset: layout[14],
      multiplyOffset: layout[15],
      latticeSite: hex(layout[16]),
      latticeTarget: hex(layout[17]),
      rowSite: hex(layout[18]),
      rowTarget: hex(layout[19]),
    };
    if (record.scratchLow16 !== 0) failures.push(`${dir}: the scratch base is not 64 KB aligned`);
    if (record.falloffOffset !== 0x20000) failures.push(`${dir}: the falloff table is at scratch+${hex(record.falloffOffset)}`);
    if (record.multiplyOffset !== 0x10000) failures.push(`${dir}: 0x0041f1ac holds scratch+${hex(record.multiplyOffset)}`);
    if (record.overflow) failures.push(`${dir}: the call log overflowed`);
    if (`${record.latticeSite} ${record.latticeTarget}` !== `${hex(0x0040283e)} ${hex(0x004152e2)}`) {
      failures.push(`${dir}: the lattice hook was on ${record.latticeSite} -> ${record.latticeTarget}`);
    }
    // The 0x0041f1ac table is generated data. It is DUMPED, and this is a
    // cross-check of a closed form against those bytes, not its source.
    let mulBad = 0;
    for (let j = 0; j < 256; j += 1) {
      for (let i = 0; i < 256; i += 1) {
        if (mul[j * 256 + i] !== ((((255 - j) * (255 - i)) >> 8) & 0xff)) mulBad += 1;
      }
    }
    record.multiplyTableMismatches = mulBad;
    if (mulBad) failures.push(`${dir}: the 0x0041f1ac table is not ((255-j)*(255-i))>>8 in ${mulBad} cells`);

    const ref = latticeCalls(T);
    let tupleBad = 0;
    for (let i = 0; i < Math.max(ref.length, record.blobCalls); i += 1) {
      const a = ref[i] ?? [];
      const b = [calls[i * 8], calls[i * 8 + 1], calls[i * 8 + 2], calls[i * 8 + 3]];
      if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2] || a[3] !== b[3]) tupleBad += 1;
    }
    record.referenceCalls = ref.length;
    record.tupleMismatches = tupleBad;
    if (ref.length !== record.blobCalls || tupleBad) {
      failures.push(`${dir}: ${tupleBad} of ${record.blobCalls} argument tuples disagree `
        + `(reference produced ${ref.length} calls)`);
    }
    const fb = Buffer.from(before);
    for (const k of Object.keys(coverage)) coverage[k] = 0;
    for (const [x, y, s, b] of ref) drawBlob(fb, x, y, s, b, falloff, mul);
    record.pathCoverage = { ...coverage };
    let fbBad = 0;
    let fbMoved = 0;
    for (let i = 0; i < fb.length; i += 1) {
      if (fb[i] !== after[i]) fbBad += 1;
      if (before[i] !== after[i]) fbMoved += 1;
    }
    record.latticeBytesChangedByTheOriginal = fbMoved;
    record.latticeAfterMismatches = fbBad;
    if (!fbMoved) failures.push(`${dir}: the lattice pass changed nothing, so the replay is vacuous`);
    if (fbBad) failures.push(`${dir}: the lattice replay differs from the dump in ${fbBad} bytes`);

    if (record.hasRowFilter) {
      const spans = u32(dir, 's04-lattice-rowoffsets.i32');
      const fade = fadeFor(moduleSeconds);
      record.fadeDumped = dumpedFade;
      record.fadeReference = fade;
      if (f32bits(fade) !== f32bits(dumpedFade)) {
        failures.push(`${dir}: fade ${fade} does not reproduce the dumped ${dumpedFade}`);
      }
      const refSpans = rowSpans(T, fade);
      let spanBad = 0;
      for (let i = 0; i < V(rowCount); i += 1) if (refSpans[i] !== spans[i]) spanBad += 1;
      record.spanMismatches = spanBad;
      record.spanMin = Math.min(...spans);
      record.spanMax = Math.max(...spans);
      record.rowsFiltered = Array.from(spans).filter((n) => n >= COPY_BELOW).length;
      if (spanBad) failures.push(`${dir}: ${spanBad} of ${V(rowCount)} row spans disagree`);
      const src = readFileSync(at('s04-lattice-rows-src.bgra'));
      const dstBefore = readFileSync(at('s04-lattice-rows-before.bgra'));
      const dstAfter = readFileSync(at('s04-lattice-rows-after.bgra'));
      const out = Buffer.from(dstBefore);
      filterRowsInto(out, src, spans);
      let rowBad = 0;
      let rowMoved = 0;
      for (let i = 0; i < out.length; i += 1) {
        if (out[i] !== dstAfter[i]) rowBad += 1;
        if (dstBefore[i] !== dstAfter[i]) rowMoved += 1;
      }
      record.rowFilterBytesChangedByTheOriginal = rowMoved;
      record.rowFilterAfterMismatches = rowBad;
      if (!rowMoved) failures.push(`${dir}: the row filter changed nothing, so the replay is vacuous`);
      if (rowBad) failures.push(`${dir}: the row-filter replay differs from the dump in ${rowBad} bytes`);
    }
    runtime.instants.push(record);
  }
  // Reproducibility: the two runs of each instant must agree on every artifact
  // the executable produced. Only the mingw build's own dll hash may differ.
  for (const [a, b] of [['order20-a', 'order20-b'], ['order21-a', 'order21-b'], ['order22-a', 'order22-b']]) {
    const ra = JSON.parse(readFileSync(resolve(runtimeDir, a, 'run.json'), 'utf8'));
    const rb = JSON.parse(readFileSync(resolve(runtimeDir, b, 'run.json'), 'utf8'));
    const keys = ['layoutSha256', 'callsSha256', 'falloffSha256', 'mulSha256', 'beforeSha256',
      'afterSha256', 'clockSha256', 'rowOffsetsSha256', 'rowsSrcSha256', 'rowsBeforeSha256',
      'rowsAfterSha256', 'T', 'order'];
    const differing = keys.filter((k) => JSON.stringify(ra[k]) !== JSON.stringify(rb[k]));
    runtime.pairs.push({ runs: [a, b], identicalArtifacts: differing.length === 0, differing });
    if (differing.length) {
      failures.push(`${a} and ${b} disagree on ${differing.join(', ')}: the instant is not reproducible`);
    }
  }
}

// ---- the record ------------------------------------------------------------
const evidence = {
  schema: 's04-lattice-evidence/1',
  producer: 'productions/zilog/work/re/extract-s04-lattice-evidence.mjs',
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
    imageBase: hex(imageBase),
  },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  page: {
    path: 'productions/zilog/work/unpacked/data/textures/zilog2.gfx',
    sha256: sha256(gfxFile),
    width: gfx.width,
    height: gfx.height,
    pixelBytes: gfx.count,
    flagsByte: gfx.flags,
    decode: {
      rule: 'in place, page[i] = (page[i] + page[i-1]) & 0xff, a running sum from zero',
      enabledWhen: `flags & ${hex(V(decodeFlagBit))} == ${hex(V(decodeFlagWant))}`,
      sites: ['0x00409e7f', '0x00409e82', '0x00409e87', '0x00409e94', '0x00409e98', '0x00409e9a', '0x00409ea1'],
      why: 'the bytes the lattice samples are NOT the file bytes; sampling the file '
        + 'reproduces every coordinate exactly and every byte wrongly',
    },
  },
  wiring: {
    frameSlots: Object.fromEntries(Object.entries(SLOTS)
      .map(([k, f]) => [k, { frameOffset: hex(f), holds: slotContents[k] }])),
    multiplyTable: { global: '0x0041f1ac', holds: multiplyTableGlobal },
    note: 'frame slot 0xfc is the slot zilog.assets.slots already owns. 0x2c and '
      + '0x108 hold `operator new` results that record does not cover, so they are '
      + 'named by size. Slots 0x118 / 0x120 / 0x128 hold section-04 FPU temporaries '
      + 'and NOT the asset pointers the initialisation pass leaves in them.',
  },
  lattice: {
    call: latticeCall,
    loops: {
      rows: { count: outerCount, counter: { start: V(outerStart), step: V(outerStep), sites: [outerStart, outerStep] },
        origin: { start: V(originStart), step: V(originStep), limit: V(originLimit), sites: [originStart, originStep, originLimit] } },
      columns: { count: innerCount, start: 0, step: V(innerStep), limit: V(innerLimit), sites: [innerStep, innerLimit] },
      nodes: outerCount * innerCount,
    },
    sampling: {
      rowIndex: render(rowIndexConv.node),
      rowIndexSite: rowIndexConv.site,
      mask: hex(V(rowMask)),
      stride: rowStride,
      strideSites: [rowStrideA, rowStrideB],
      headerSkip: hex(V(headerSkip)),
      byteOffset: 'header + column + stride * ((trunc(oy + T)) & mask)',
      skipValue: hex(V(skipValue)),
      site: headerSkip.site,
    },
    arguments: [
      { index: 1, role: 'x, 24.8 fixed', site: xConv.site, expression: render(xConv.node) },
      { index: 2, role: 'y, 24.8 fixed', site: yConv.site, expression: render(yConv.node) },
      { index: 3, role: 'half-size, 24.8 fixed', site: sizeConv.site, expression: render(sizeConv.node) },
      { index: 4, role: 'the zilog2.gfx byte', site: headerSkip.site, expression: 'byte' },
      { index: 5, role: 'the 256x256 falloff table', site: '0x0040276c', expression: 'scratch+0x20000' },
      { index: 6, role: 'framebuffer A', site: '0x0040276b', expression: '[0x0041f1c4]' },
    ],
    storeBoundaries: [...latticeWindow.stores.entries()].map(([k, v]) => ({
      frameOffset: hex(Number(k.slice(1))),
      width: v.width,
      value: render(v.node),
    })),
    note: 'si * 0.1 round-trips through an f64 store while oy * 0.1 stays in the '
      + 'register across all three chains',
  },
  blob: {
    target: hex(0x004152e2),
    sites: blobSites,
    geometry: {
      square: '2 * (size >> 8) pixels on a side',
      pitch: blobPitch,
      fastPath: {
        left: '(x >> 8) - (size >> 8) >= 0',
        right: `(x >> 8) + (size >> 8) < ${hex(V(blobRight))}`,
        top: '(y >> 8) - (size >> 8) >= 0',
        bottom: `(y >> 8) + (size >> 8) < ${hex(V(blobBottom))}`,
        sites: [blobRight, blobBottom],
      },
      clipPath: {
        rejects: ['x - size >= 0x13f', 'x + size < 0', 'y - size >= 0xc7', 'y + size <= 0'],
        widthCeiling: V(blobClipRight),
        heightCeiling: V(blobClipBottom),
        minimumWidth: V(blobClipMinW),
        maximumHeight: V(blobClipMaxH),
        biasBeforeMask: hex(V(blobClipBias)),
        sites: [blobClipRight, blobClipBottom, blobClipMinW, blobClipMaxH, blobClipBias],
      },
    },
    step: {
      formula: `trunc(${hex(V(blobStepNum))} / (size * 2))`,
      units: 'a 8.8 walk over the 256x256 falloff table, so 256 units span the blob',
      integerIncrement: 'bits 8..15, added to the table index through ADC',
      fraction: 'bits 0..7, accumulated in the high byte of a register whose low word is the loop counter',
      site: blobStepNum.site,
    },
    subPixelPhase: {
      formula: `((${hex(V(blobPhaseBias))} - (coordinate & 0xff)) + (size & 0xff)) * step, low 32 bits, >> 8`,
      site: blobPhaseBias.site,
    },
    perPixel: {
      falloff: 'falloff[(v >> 8) & 0xff][(u >> 8) & 0xff]',
      zeroSkips: true,
      intensity: 'multiply[(byte << 8) | (255 - falloff)]',
      rule: 'channels 0, 1 and 2 each saturating-SUBTRACT the intensity; channel 3 is untouched',
      sites: blobPerPixel,
    },
  },
  rowFilter: {
    gate: { order: V(rowGate), site: rowGate.site },
    fade: {
      formula: `f32(clampMap(f32(moduleSeconds * ${ROWS_PER_SECOND}), ${FADE_B}, ${FADE_C}, 0, ${FADE_HI}))`,
      cappedAt: fadeCap,
      storedAsF32At: '0x0041f1cc',
      resetAt: '0x0040263e',
      sites: fadeArgs.map((s) => s.site),
    },
    spans: {
      count: V(rowCount),
      expression: render(spanConv.node),
      site: spanConv.site,
      profileMaximum: 63,
      note: 'the profile maximum coincides with the clamp at 0x00411bf2, so that '
        + 'clamp is asserted and never taken',
    },
    routine: {
      target: hex(0x00411b87),
      sites: filterSites,
      rows: V(filterRows),
      rowWidth: ROW_WIDTH,
      copyBelow: V(filterCopyBelow),
      clampAt: V(filterClampAt),
      clampTo: V(filterClampTo),
      split: 'before = span >> 1, after = span - before',
      kernel: 'S1-12: floor(sum of the in-bounds window / span), out-of-bounds samples '
        + 'contribute zero while the divisor stays span (zilog.section01.box-filter)',
      divideTables: { built: '0x00411827', spans: `1..${V(filterSpanMax)}`, rule: 'table_n[k] = floor(k / n)' },
      phases: ['seed over the first `after` pixels', 'leading: add only, outputs 1..before',
        'middle: add the incoming and subtract the outgoing', 'trailing: subtract only'],
      channel3: {
        rule: 'byte 3 of whichever source pixel the register last held: source pixel 0 '
          + 'for output 0, the INCOMING pixel in the leading phase, the OUTGOING pixel '
          + 'in the middle and trailing phases',
        sites: [filterAlphaShift, ...filterAlphaSources],
        why: 'byte 3 is padding, so nothing visible depends on it and a byte-exact '
          + 'framebuffer re-measurement depends on it entirely',
      },
    },
    presentation: {
      afterFilter: { ...presentAfterFilter, buffer: 'B' },
      otherwise: { ...presentPlain, buffer: 'A' },
    },
  },
  runtime,
  unresolved: [
    'FUN_00404b80, the generator of the 256x256 falloff table at scratch+0x20000: '
      + 'the table is an OPAQUE INPUT carried by the dumps',
    'FUN_00404cc0, the generator of the table at 0x0041f1ac: its bytes are dumped and '
      + 'the closed form ((255-j)*(255-i))>>8 is re-measured against them as a cross-check, '
      + 'which is not the same as recovering the routine',
    'FUN_004152e2 clipping in x: no section-04 instant reaches either vertical edge, so '
      + 'the width clip and the minimum-width floor at 0x004155b5 are asserted, not exercised',
    'the 0x00411bf2 clamp: the row profile cannot exceed 63, so no run reaches it',
  ],
};

if (failures.length) {
  console.error('s04-lattice: the evidence does not follow from the artifact:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

const text = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (!existsSync(outPath)) {
    console.error(`s04-lattice: ${outPath} is missing; run without --check to write it`);
    process.exit(1);
  }
  const have = readFileSync(outPath, 'utf8');
  if (have !== text) {
    console.error('s04-lattice: the committed evidence no longer matches the artifact');
    process.exit(1);
  }
  const n = runtime.instants.length;
  console.log(`s04-lattice: OK — ${outerCount}x${innerCount} lattice, ${n} re-measured instant(s), `
    + `${runtime.instants.reduce((a, r) => a + r.blobCalls, 0)} blob calls replayed byte-exact`);
} else {
  writeFileSync(outPath, text);
  console.log(`s04-lattice: wrote ${outPath}`);
  for (const r of runtime.instants) {
    console.log(`  ${r.dir}: order ${r.order} T=${r.T} calls ${r.blobCalls} `
      + `lattice ${r.latticeAfterMismatches}/${r.latticeBytesChangedByTheOriginal} bytes `
      + (r.hasRowFilter
        ? `rows ${r.spanMismatches} spans (${r.spanMin}..${r.spanMax}) filter `
          + `${r.rowFilterAfterMismatches}/${r.rowFilterBytesChangedByTheOriginal} bytes`
        : 'no row filter'));
  }
}
