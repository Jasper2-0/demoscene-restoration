#!/usr/bin/env node
// Extract FUN_004120bc, Section 04's field rasteriser, whole.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s04-raster-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly and the committed
//             runtime dumps. Without it, rewrites s04-raster-evidence.json.
// OBSERVABLE  the routine's asserted instruction sites; the EXPRESSION written
//             into each of its six self-patched immediates and into each of the
//             nine interpolation globals, derived by a byte-addressed symbolic
//             integer interpretation of 0x004120f0-0x00412253; the per-row and
//             per-pixel recurrences; the texture addressing; the three light
//             paths with their predicates; and — against every committed dump —
//             a re-measurement that reproduces the framebuffer the executable
//             itself wrote, byte for byte.
// UNITS       grid components are 8.16 fixed point in TEXELS of a 256x256 page,
//             held as [page:8][integer:8][fraction:16] in one 32-bit word; the
//             light component is the same 8.16 form with no page byte.
//             Framebuffer and texture pixels are 4 bytes, little-endian
//             0x00RRGGBB. The blend table is 256 rows of 256 bytes indexed
//             [light][channel]. T is ROWS, section-local (zilog.clock.t).
//
// WHAT THE ROUTINE IS. `FUN_004120bc(framebuffer, texture, grid)` walks 25 x 40
// cells of 8 x 8 pixels — 320 x 200 exactly — and fills each cell by BILINEAR
// interpolation of the four grid nodes at its corners, in fixed point, through
// a 256 x 256 texture page. `zilog.s04.field` proved its cell layout, its
// pointer advances and the 24-bit sign extension of its u and v deltas, and
// left the arithmetic UNRECOVERED: its six self-patched immediates were bound
// to the writes that fill them "by byte position and to NO VALUE", and the role
// of the node at `[ESI + 0x1f8]` was, in that record's own words, "a reading,
// not a measurement". This unit closes both.
//
// THE SIX IMMEDIATES ARE THE PER-PIXEL STEPS, AND THEY ARE NOT CONSTANT. Four
// of them (0x00412295 / 0x004122a1 for the lit path, 0x004123b1 / 0x004123b9
// for the unlit one) hold the FRACTION of the per-pixel u and v step; a fifth
// (0x004122b7) holds the light step's fraction and a sixth (0x004122bd) its
// integer byte. Each cell rewrites them from the grid; each SCANLINE of the
// cell then ADDS the cross term to them in place (0x004122eb, 0x004122fd,
// 0x0041230f, 0x0041231b and the unlit path's 0x004123e0, 0x004123f2). The
// immediate is therefore a piece of mutable state, not a constant — which is
// exactly why binding it to a write site and no value left the interpolation
// unrecovered.
//
// [ESI + 0x1f8] IS THE BOTTOM-RIGHT NODE AND ITS ROLE IS NOW MEASURED. The
// routine forms the per-pixel step along the cell's TOP edge (node 0x0 to node
// 0xc) and along its BOTTOM edge (node 0x1ec to node 0x1f8), differences them,
// divides by 8, and adds that to the step once per scanline. With the row
// accumulator advancing by (node 0x1ec - node 0x0)/8 per scanline, the value at
// pixel (i, j) of the cell is N00 + j*rowStep + i*colStep + i*j*cross, which
// reaches N11 exactly at (8, 8). It is a bilinear patch, and the eight corner
// reads are now accounted for one by one instead of described.
//
// FIVE PLACES THIS GOES WRONG SILENTLY, AND ARE THEREFORE ASSERTED AND ALSO
// RE-MEASURED:
//  1. `SHL 8` then `SAR 0xb` sign-extends the u and v deltas FROM BIT 23 and
//     divides by 8 in one move (0x00412107-0x00412110). The light delta is a
//     plain `SAR EDI,0x3` on the full 32-bit word (0x00412113). Three
//     components, two treatments.
//  2. The accumulators are MISALIGNED BY DESIGN. `MOV EDX,dword ptr [ESI +
//     -0x2]` puts the u fraction in EDX's HIGH half and leaves DL and DH free
//     for the two integer steps; the row deltas are read the same way, two
//     bytes below their slot (`[0x0041e962]` for the slot at `0x0041e964`).
//     The interpreter below models memory BYTE BY BYTE, so it derives that
//     aliasing instead of being told about it — and the four .bss gaps the
//     trick reads through are scanned for writers across the whole image.
//  3. The texel coordinates are BYTE registers. `ADC BL,DL` and `ADC BH,DH`
//     wrap modulo 256 by construction, which is the texture wrap; the page
//     base is turned into a texel index by `SHR EBX,0x2`, so it must be
//     0x40000-aligned, and the dump measures that it is.
//  4. The lit path indexes `blend[light][channel]` — light in the HIGH byte,
//     via `MOV CH,byte ptr [ESI + 0xa]` against `MOV ECX,[0x0041f1a4]`. Swap
//     the two index bytes and the picture is still a picture.
//  5. The unlit path copies the texel with its TOP BYTE, while the saturated
//     path writes 0x00ffffff. The two disagree about byte 3, and only a
//     whole-framebuffer comparison can see it.
//
// PAIRING AND COVERAGE  every self-patched immediate field is bound to the
//             write that fills it BY THE BYTE OFFSET of the 0x11111111 / 0x11
//             placeholder inside the encoding, to the instruction that carries
//             it, to the site that ADDS to it per scanline, and now to the
//             EXPRESSION the interpreter says is written there; an unbound
//             field, an unbound write or an unbound per-row adder is a failure,
//             so a seventh patch cannot be missed. All three light paths are
//             enumerated and all three are EXERCISED by the dumps — the lit and
//             saturated ones only under the probe's light injection, because
//             section 04's own grid is unlit on every node. The re-measurement
//             covers every one of the 256,000 framebuffer bytes at every
//             committed instant, not a sample.
// VALIDATION  ZILOG_S04_RASTER_SABOTAGE=sext claims 0x0041210a shifts by 8, so
//             the deltas are not sign-extended from 24 bits; =cross claims the
//             cross term reads [ESI + 0x1ec] instead of [ESI + 0x1f8], which is
//             the bottom-LEFT node; =stride claims the scanline advance is
//             0x500 rather than 0x4e0; =unlit claims the unlit test is the AND
//             of the four corner lights rather than their OR; =blend claims the
//             lit path indexes blend[channel][light]; =wrap claims the texel
//             coordinates advance 16 bits wide, so they do not wrap at 256;
//             =lightsext claims the light delta is sign-extended from 24 bits
//             like u and v. Each must make --check exit 1; each was seen to.
//             An unknown mode is REFUSED with exit 1 rather than silently run
//             as the clean arm, and sabotage without --check is refused with
//             exit 2 so a sabotaged run can never overwrite the record.
//             ONE MODE HAS NO RUNTIME ARM, AND THAT IS A MEASUREMENT, NOT AN
//             OVERSIGHT: =blend is caught by the disassembly alone, because the
//             blend table is SYMMETRIC in its two index bytes (0 asymmetric
//             entries of 65,536, counted from the dump), so the two index
//             orders produce IDENTICAL frames. The pixels cannot see it; only
//             `MOV CH` against `MOV CL` at 0x00412243 can.
// FALSE FINDING PREVENTED  a bilinear interpolation assembled in the wrong
//             order. Four corners can be combined several ways that all look
//             like a warped texture, and `zilog.s04.field` says so explicitly
//             about this routine. The distinguishing measurement is not a
//             picture: it is that the reference reproduces the executable's own
//             framebuffer to the last byte, at four instants, with the cross
//             term, the row step and the lit path each shown to be LOAD-BEARING
//             by a degraded variant that fails.
// LIMITATIONS byte 3 of the u component selects a 256 KB texture PAGE
//             (0x00412205, `SHL EAX,0x12`). FUN_00415f2d masks u and v to 24
//             bits, so that byte is zero at every node of every dump and the
//             page select is DERIVED and UNEXERCISED; a port must not claim it
//             measured. The light values in the lit and saturated dumps are
//             INJECTED by the probe, so those two paths are proven as a
//             FUNCTION and nothing here says section 04 ever reaches them — it
//             does not. The 0x20000 word table is an opaque input, dumped and
//             hashed; its generator FUN_00404e00 belongs to the s04-warp-table
//             unit. Nothing here claims what section 04 does with the
//             framebuffer after this routine returns. The unpacked executable
//             and the disassembly are gitignored, so on a fresh clone this
//             exits 77 rather than failing.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 's04-raster-evidence.json');
const runtimeDir = resolve(here, 'runtime', 's04-raster');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_S04_RASTER_SABOTAGE ?? '';

const KNOWN_SABOTAGE = new Set([
  '', 'sext', 'cross', 'stride', 'unlit', 'blend', 'wrap', 'lightsext',
]);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s04-raster: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
// A sabotaged run must never be able to rewrite the record it is supposed to
// refute: that would turn a red arm into a new baseline in one keystroke.
if (sab && !check) {
  console.error('s04-raster: sabotage modes require --check');
  process.exit(2);
}
for (const [what, path] of [['unpacked executable', exePath], ['disassembly', asmPath]]) {
  if (!existsSync(path)) {
    console.error(`s04-raster: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

const sha256 = (v) => createHash('sha256').update(v).digest('hex');
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;
const hx = (v) => (v < 0 ? `-0x${(-v).toString(16)}` : `0x${v.toString(16)}`);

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
    virtualSize: exe.readUInt32LE(at + 8),
    rawSize: exe.readUInt32LE(at + 16),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
// Distinguishes "this byte is in the file" from "this byte is .bss and is zero
// at load". The padding scan below needs that difference to be a measurement.
function byteAt(address) {
  const s = peSections.find((c) => address >= c.address
    && address < c.address + Math.max(c.virtualSize, c.rawSize));
  if (!s) return { kind: 'outside' };
  const rel = address - s.address;
  if (rel >= s.rawSize) return { kind: 'uninitialised', value: 0 };
  return { kind: 'file', value: exe[s.fileOffset + rel] };
}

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
  return { site: hex(va), instruction: want, why };
}
function assertValue(label, got, want, why) {
  if (got !== want) failures.push(`${label}: expected ${JSON.stringify(want)}, derived ${JSON.stringify(got)} (${why})`);
  return { label, value: got, why };
}
const range = (lo, hi) => stream.filter((e) => e.va >= lo && e.va <= hi);

// ---- the sabotage knobs ----------------------------------------------------
// Every knob feeds BOTH a static assertion and the reference implementation, so
// no mode can be caught by only one of the two halves and quietly go blind in
// the other.
const SEXT_SHIFT = sab === 'sext' ? 0x8 : 0xb;
const CROSS_OFF = sab === 'cross' ? 0x1ec : 0x1f8;
const ROW_ADVANCE = sab === 'stride' ? 0x500 : 0x4e0;
const UNLIT_MN = sab === 'unlit' ? 'AND' : 'OR';
const LIGHT_LANE_REG = sab === 'blend' ? 'CL' : 'CH';
const COORD_ADC_U = sab === 'wrap' ? 'BX,DX' : 'BL,DL';
const COORD_ADC_V = sab === 'wrap' ? 'BX,DX' : 'BH,DH';
const LIGHT_DELTA = sab === 'lightsext'
  ? { mn: 'SHL', ops: 'EDI,0x8' } : { mn: 'SAR', ops: 'EDI,0x3' };

// ============================================================================
// A. IDENTITY — the function, and its one caller
// ============================================================================
const F_LO = 0x004120bc;
const F_HI = 0x004124b8;
const body = range(F_LO, F_HI);
const callers = stream.filter((e) => e.mn === 'CALL' && e.ops === hex(F_LO)).map((e) => hex(e.va));
if (callers.length !== 1) {
  failures.push(`FUN_004120bc has ${callers.length} callers, expected exactly 1`);
}

const A_FRAME = [
  assertSite(0x004120bc, 'ENTER', '0x0,0x0', 'the routine frame'),
  assertSite(0x004120c0, 'PUSHAD', '', 'it saves every register, so it clobbers none'),
  assertSite(0x004120c1, 'MOV', 'EAX,dword ptr [EBP + 0x8]', 'argument 1'),
  assertSite(0x004120c4, 'MOV', 'EBX,dword ptr [EBP + 0xc]', 'argument 2'),
  assertSite(0x004120c7, 'MOV', 'ECX,dword ptr [EBP + 0x10]', 'argument 3'),
  assertSite(0x004120cb, 'MOV', '[0x0041e9bc],EAX', 'argument 1 is the DESTINATION cursor'),
  assertSite(0x004120d0, 'MOV', 'dword ptr [0x0041e9b8],ECX', 'argument 3 is the GRID cursor'),
  assertSite(0x004120d6, 'MOV', 'dword ptr [0x0041e9b4],EBX', 'argument 2 is the TEXTURE base'),
  assertSite(0x0041238d, 'RET', '', 'the lit path returns'),
  assertSite(0x0041245e, 'RET', '', 'the unlit path returns'),
  assertSite(0x004124b8, 'RET', '', 'the saturated path returns'),
];

// ============================================================================
// B. A BYTE-ADDRESSED SYMBOLIC INTEGER MACHINE
// ============================================================================
// The whole point of modelling memory and registers as arrays of BYTES rather
// than as 32-bit words is the misalignment this routine is built on: it reads
// its accumulators two bytes below where it wrote them, so that a 32-bit ADD of
// `step << 16` touches only the fraction and leaves the two low bytes free to
// hold the integer steps. A word-granular interpreter cannot represent that at
// all; it would have to be TOLD, and a told fact is the thing this repository
// does not accept.
const REG_NAMES = ['EAX', 'EBX', 'ECX', 'EDX', 'ESI', 'EDI', 'EBP'];
const BYTE_REGS = {
  AL: ['EAX', 0], AH: ['EAX', 1], BL: ['EBX', 0], BH: ['EBX', 1],
  CL: ['ECX', 0], CH: ['ECX', 1], DL: ['EDX', 0], DH: ['EDX', 1],
};

const E = {
  node: (off) => ({ k: 'node', off }),
  nodeByte: (off) => ({ k: 'nodeByte', off }),
  glob: (addr) => ({ k: 'glob', addr }),
  globByte: (addr) => ({ k: 'globByte', addr }),
  bin: (op, a, b) => ({ k: op, a, b }),
  shift: (op, a, n) => ({ k: op, a, n }),
  zx8: (a) => ({ k: 'zx8', a }),
  lane: (a, n) => ({ k: 'lane', a, n }),
  compose: (parts) => ({ k: 'compose', parts }),
  unknown: () => ({ k: 'unknown' }),
};
function render(e) {
  if (!e) return '?';
  switch (e.k) {
    case 'node': return `node[${hx(e.off)}]`;
    case 'nodeByte': return `node.u8[${hx(e.off)}]`;
    case 'glob': return `mem32[${hex(e.addr)}]`;
    case 'globByte': return `mem8[${hex(e.addr)}]`;
    case 'sub': return `(${render(e.a)} - ${render(e.b)})`;
    case 'add': return `(${render(e.a)} + ${render(e.b)})`;
    case 'or': return `(${render(e.a)} | ${render(e.b)})`;
    case 'and': return `(${render(e.a)} & ${render(e.b)})`;
    case 'shl': return `(${render(e.a)} << ${hx(e.n)})`;
    case 'sar': return `(${render(e.a)} >> ${hx(e.n)})`;
    case 'shr': return `(${render(e.a)} >>> ${hx(e.n)})`;
    case 'zx8': return `zx8(${render(e.a)})`;
    case 'lane': return `byte${e.n}(${render(e.a)})`;
    case 'compose': return `bytes(${e.parts.map(render).join(', ')})`;
    default: return '<unknown>';
  }
}
const same = (a, b) => render(a) === render(b);

function cellsOf(e) { return [0, 1, 2, 3].map((i) => ({ src: e, lane: i })); }
function composeCells(cells, fallback) {
  if (cells.every((c, i) => c && c.lane === i) && cells.every((c) => same(c.src, cells[0].src))) {
    return cells[0].src;
  }
  if (cells.every((c) => c === null) && fallback) return fallback;
  return E.compose(cells.map((c) => (c === null ? E.unknown()
    : (c.lane === null ? c.src : E.lane(c.src, c.lane)))));
}

class Machine {
  constructor() {
    this.regs = new Map(REG_NAMES.map((r) => [r, [null, null, null, null]]));
    this.mem = new Map();
    this.esiIsCursor = false;
    this.trace = [];
  }
  get32(r) { return composeCells(this.regs.get(r), E.glob(0)); }
  put32(r, e) { this.regs.set(r, cellsOf(e)); }
  get8(name) { const [r, i] = BYTE_REGS[name]; const c = this.regs.get(r)[i];
    return c === null ? E.unknown() : (c.lane === null ? c.src : E.lane(c.src, c.lane)); }
  put8(name, e) { const [r, i] = BYTE_REGS[name]; this.regs.get(r)[i] = { src: e, lane: null }; }
  memGet32(addr) {
    const cells = [0, 1, 2, 3].map((i) => this.mem.get(addr + i) ?? null);
    return composeCells(cells, E.glob(addr));
  }
  memPut32(addr, e) { for (let i = 0; i < 4; i += 1) this.mem.set(addr + i, { src: e, lane: i }); }
  memGet8(addr) {
    const c = this.mem.get(addr);
    return c ? (c.lane === null ? c.src : E.lane(c.src, c.lane)) : E.globByte(addr);
  }
  memPut8(addr, e) { this.mem.set(addr, { src: e, lane: null }); }
}

function parseMem(text) {
  const size = /byte ptr/.test(text) ? 1 : 4;
  let m = /\[ESI(?: \+ (-?)(0x[0-9a-f]+))?\]/.exec(text);
  if (m) {
    const off = m[2] ? Number.parseInt(m[2], 16) * (m[1] === '-' ? -1 : 1) : 0;
    return { kind: 'esi', off, size };
  }
  m = /\[(0x[0-9a-f]{8})\]/.exec(text);
  if (m) return { kind: 'abs', addr: Number.parseInt(m[1], 16), size };
  return null;
}

// The interpreted window: from the cell-loop head to the instruction before the
// first light test. Everything after that is loop body, handled structurally.
const SETUP_LO = 0x004120f0;
const SETUP_HI = 0x00412253;
const M = new Machine();
const unmodelled = [];
for (const { va, mn, ops } of range(SETUP_LO, SETUP_HI)) {
  const [dst, src] = ops.split(',').map((s) => s.trim());
  const srcMem = src ? parseMem(src) : null;
  const dstMem = dst ? parseMem(dst) : null;
  const isReg32 = (t) => REG_NAMES.includes(t);
  const isReg8 = (t) => Object.hasOwn(BYTE_REGS, t);
  const readSrc = () => {
    if (srcMem) {
      if (srcMem.kind === 'esi') {
        if (!M.esiIsCursor) { unmodelled.push(`${hex(va)}: [ESI] read after ESI stopped being the cell cursor`); return E.unknown(); }
        return srcMem.size === 1 ? E.nodeByte(srcMem.off) : E.node(srcMem.off);
      }
      return srcMem.size === 1 ? M.memGet8(srcMem.addr) : M.memGet32(srcMem.addr);
    }
    if (isReg32(src)) return M.get32(src);
    if (isReg8(src)) return M.get8(src);
    return null;
  };
  let handled = true;
  switch (mn) {
    case 'MOV': {
      const value = readSrc();
      if (value === null) { handled = false; break; }
      if (isReg32(dst)) {
        M.put32(dst, value);
        // The cell cursor is whatever ESI last received from [0x0041e9b8]; the
        // moment it is overwritten with anything else, [ESI + n] stops naming a
        // grid node and the interpreter says so instead of guessing.
        if (dst === 'ESI') M.esiIsCursor = srcMem?.kind === 'abs' && srcMem.addr === 0x0041e9b8;
      } else if (isReg8(dst)) M.put8(dst, value);
      else if (dstMem?.kind === 'abs') {
        if (dstMem.size === 1 || isReg8(src)) M.memPut8(dstMem.addr, value);
        else M.memPut32(dstMem.addr, value);
      } else handled = false;
      break;
    }
    case 'MOVZX': {
      const value = readSrc();
      if (value === null || !isReg32(dst)) { handled = false; break; }
      M.put32(dst, E.zx8(value));
      break;
    }
    case 'SUB': case 'ADD': {
      const value = readSrc();
      if (value === null) { handled = false; break; }
      const op = mn === 'SUB' ? 'sub' : 'add';
      if (isReg32(dst)) M.put32(dst, E.bin(op, M.get32(dst), value));
      else handled = false;
      break;
    }
    case 'OR': case 'AND': {
      const value = readSrc();
      if (value === null) { handled = false; break; }
      const op = mn === 'OR' ? 'or' : 'and';
      if (isReg8(dst)) M.put8(dst, E.bin(op, M.get8(dst), value));
      else handled = false;
      break;
    }
    case 'SHL': case 'SAR': case 'SHR': {
      const n = Number.parseInt(src, 16);
      if (!isReg32(dst) || Number.isNaN(n)) { handled = false; break; }
      M.put32(dst, E.shift(mn.toLowerCase(), M.get32(dst), n));
      break;
    }
    default: handled = false;
  }
  if (!handled) unmodelled.push(`${hex(va)}: ${mn} ${ops}`);
}
for (const u of unmodelled) failures.push(`the setup interpreter did not model ${u}`);

// ============================================================================
// C. WHAT THE SETUP COMPUTES — the nine globals and the six patched immediates
// ============================================================================
// The nine interpolation slots, 8 bytes apart. Their contents are DERIVED
// above; the expected strings here are what this record claims, so a
// disassembly that no longer produces them fails rather than being re-typed.
const SLOT = {
  colU: 0x0041e94c, colV: 0x0041e954, colL: 0x0041e95c,
  rowU: 0x0041e964, rowV: 0x0041e96c, rowL: 0x0041e974,
  crossU: 0x0041e97c, crossV: 0x0041e984, crossL: 0x0041e98c,
};
const dU = `((node[0xc] - node[0x0]) << 0x8) >> ${hx(SEXT_SHIFT)}`;
const dV = `((node[0x10] - node[0x4]) << 0x8) >> ${hx(SEXT_SHIFT)}`;
const dL = 'node[0x14] - node[0x8]';
const bU = `((node[${hx(CROSS_OFF)}] - node[0x1ec]) << 0x8) >> ${hx(SEXT_SHIFT)}`;
const bV = `((node[${hx(CROSS_OFF + 4)}] - node[0x1f0]) << 0x8) >> ${hx(SEXT_SHIFT)}`;
const bL = `node[${hx(CROSS_OFF + 8)}] - node[0x1f4]`;
const EXPECT_SLOTS = {
  colU: `(${dU})`,
  colV: `(${dV})`,
  colL: `((${dL}) >> 0x3)`,
  rowU: `(((node[0x1ec] - node[0x0]) << 0x8) >> ${hx(SEXT_SHIFT)})`,
  rowV: `(((node[0x1f0] - node[0x4]) << 0x8) >> ${hx(SEXT_SHIFT)})`,
  rowL: `((node[0x1f4] - node[0x8]) >> 0x3)`,
  crossU: `(((${bU}) - (${dU})) >> 0x3)`,
  crossV: `(((${bV}) - (${dV})) >> 0x3)`,
  crossL: `((((${bL}) >> 0x3) - ((${dL}) >> 0x3)) >> 0x3)`,
};
const slots = {};
for (const [name, addr] of Object.entries(SLOT)) {
  const got = render(M.memGet32(addr));
  slots[name] = { address: hex(addr), expression: got };
  assertValue(`slot ${name} at ${hex(addr)}`, got, EXPECT_SLOTS[name],
    'derived by the setup interpreter, not transcribed');
}

// The self-patch bindings: the placeholder's byte offset inside each encoding,
// the write that fills it, the per-scanline adder that mutates it, and the
// expression the interpreter says arrives there.
const PATCH_ADDERS = {
  0x00412295: { site: 0x004122eb, ins: 'ADD dword ptr [0x00412295],EBX', carry: 'ADC DL,byte ptr [0x0041e97e]' },
  0x004122a1: { site: 0x004122fd, ins: 'ADD dword ptr [0x004122a1],EBX', carry: 'ADC DH,byte ptr [0x0041e986]' },
  0x004122b7: { site: 0x0041230f, ins: 'ADD dword ptr [0x004122b7],EBX', carry: 'ADC byte ptr [0x004122bd],BL' },
  0x004122bd: { site: 0x0041231b, ins: 'ADC byte ptr [0x004122bd],BL', carry: null },
  0x004123b1: { site: 0x004123e0, ins: 'ADD dword ptr [0x004123b1],EBX', carry: 'ADC DL,byte ptr [0x0041e97e]' },
  0x004123b9: { site: 0x004123f2, ins: 'ADD dword ptr [0x004123b9],EBX', carry: 'ADC DH,byte ptr [0x0041e986]' },
};
const EXPECT_PATCH = {
  0x00412295: `((${dU}) << 0x10)`,
  0x004122a1: `((${dV}) << 0x10)`,
  0x004122b7: `(((${dL}) >> 0x3) << 0x10)`,
  0x004122bd: `byte0((((${dL}) >> 0x3) >> 0x10))`,
  0x004123b1: `((${dU}) << 0x10)`,
  0x004123b9: `((${dV}) << 0x10)`,
};
const patchFields = new Map();
for (const e of body) {
  const want = e.ops.includes('0x11111111') ? ['11111111', 4]
    : (/,0x11$/.test(e.ops) ? ['11', 1] : null);
  if (!want) continue;
  const [ph, width] = want;
  const at = e.bytes.lastIndexOf(ph);
  if (at < 0 || at % 2 !== 0) {
    failures.push(`${hex(e.va)}: operand claims a ${width}-byte patch field the encoding does not carry`);
    continue;
  }
  patchFields.set(e.va + at / 2, { width, target: e });
}
const patches = [];
for (const [addr, field] of [...patchFields].sort((a, b) => a[0] - b[0])) {
  const writer = body.find((e) => e.mn === 'MOV'
    && new RegExp(`^(?:dword ptr )?\\[${hex(addr)}\\],(E?[A-Z]{2})$`).test(e.ops));
  if (!writer) { failures.push(`self-patch field ${hex(addr)} has no writer`); continue; }
  const adder = PATCH_ADDERS[addr];
  if (!adder) { failures.push(`self-patch field ${hex(addr)} has no per-scanline adder recorded`); continue; }
  const got = field.width === 1 ? render(M.memGet8(addr)) : render(M.memGet32(addr));
  assertValue(`patch field ${hex(addr)}`, got, EXPECT_PATCH[addr],
    'the expression the setup writes into the immediate, derived not transcribed');
  patches.push({
    field: hex(addr),
    fieldWidth: field.width,
    writtenAt: hex(writer.va),
    expression: got,
    patchedInstruction: { site: hex(field.target.va), instruction: `${field.target.mn} ${field.target.ops}` },
    perScanlineAdd: { site: hex(adder.site), instruction: adder.ins, carry: adder.carry },
    role: field.width === 1 ? 'the INTEGER byte of the per-pixel light step'
      : 'the FRACTION of a per-pixel step, mutated once per scanline by the cross term',
  });
}
for (const addr of Object.keys(PATCH_ADDERS).map(Number)) {
  if (!patchFields.has(addr)) failures.push(`recorded adder for ${hex(addr)} names no patch field`);
}
for (const [addr, a] of Object.entries(PATCH_ADDERS)) {
  const got = ins.get(a.site);
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== a.ins) failures.push(`${hex(a.site)}: expected "${a.ins}", found "${have}" (the per-scanline add to ${hex(Number(addr))})`);
}

// ============================================================================
// D. THE PADDING THE MISALIGNED READS PASS THROUGH
// ============================================================================
// `ADD EDX,dword ptr [0x0041e962]` reads a dword whose HIGH half is the row
// step's fraction and whose LOW half is the two bytes of .bss between two
// slots. Those two bytes are ADDED, so if anything in the image ever wrote them
// the accumulator would carry garbage into its fraction. Nothing does — and
// that is a scan of every memory operand in the image, not an assumption.
const TABLE_LO = 0x0041e94c;
const TABLE_HI = 0x0041e98f;
const paddingBytes = new Set();
for (const base of [0x0041e962, 0x0041e96a, 0x0041e972, 0x0041e97a, 0x0041e982, 0x0041e98a]) {
  paddingBytes.add(base); paddingBytes.add(base + 1);
}
// Every WRITE anywhere in the image whose destination overlaps the slot table,
// sized from the encoding rather than from the address: a dword store to a slot
// base spans four bytes and could reach a padding byte without ever naming it.
const BYTE_DST = /^byte ptr \[0x[0-9a-f]{8}\],|^\[0x[0-9a-f]{8}\],(?:A|B|C|D)(?:L|H)$/;
const tableWriters = [];
for (const e of stream) {
  const m = /^(?:(byte|dword) ptr )?\[(0x0041e9[0-9a-f]{2})\],/.exec(e.ops);
  if (!m) continue;
  const addr = Number.parseInt(m[2], 16);
  const width = (m[1] === 'byte' || BYTE_DST.test(e.ops)) ? 1 : 4;
  if (addr + width - 1 < TABLE_LO || addr > TABLE_HI) continue;
  tableWriters.push({
    site: hex(e.va), instruction: `${e.mn} ${e.ops}`, address: hex(addr), width,
  });
}
const padding = [];
for (const base of [0x0041e962, 0x0041e96a, 0x0041e972, 0x0041e97a, 0x0041e982, 0x0041e98a]) {
  const bytes = [base, base + 1];
  const contents = bytes.map((a) => byteAt(a));
  const writers = tableWriters.filter((w) => {
    const a = Number(w.address);
    return bytes.some((b) => b >= a && b < a + w.width);
  });
  if (writers.length) {
    failures.push(`${hex(base)}: ${writers.map((w) => w.site).join(', ')} writes a padding byte the misaligned read adds`);
  }
  for (const [i, c] of contents.entries()) {
    if (c.kind === 'file' && c.value !== 0) {
      failures.push(`${hex(bytes[i])}: initialised to 0x${c.value.toString(16)}, not zero`);
    }
    if (c.kind === 'outside') failures.push(`${hex(bytes[i])}: outside every PE section`);
  }
  padding.push({
    address: hex(base), bytes: 2, storage: contents[0].kind,
    writersInImage: writers.length, readBy: hex(base),
    why: 'the low half of a misaligned row-step read; nonzero here would carry into the fraction',
  });
}
// THE NINE SLOTS ARE SHARED SCRATCH, NOT THIS ROUTINE'S STATE. Other rasterisers
// in the image write the same addresses, so nothing about their contents
// survives a call boundary. What makes this routine's arithmetic self-contained
// is that its setup rewrites all nine at the top of EVERY cell, before any of
// them is read — which is counted here rather than assumed.
const setupSlotWrites = tableWriters.filter((w) => Number(w.site) >= SETUP_LO && Number(w.site) <= SETUP_HI);
assertValue('slot writes in the cell setup', setupSlotWrites.length, 9,
  'all nine interpolation slots are rewritten at the top of every cell');
for (const [name, addr] of Object.entries(SLOT)) {
  const n = setupSlotWrites.filter((w) => Number(w.address) === addr).length;
  if (n !== 1) failures.push(`slot ${name} (${hex(addr)}) is written ${n} times in the setup, expected 1`);
}
const sharedWith = [...new Set(tableWriters
  .filter((w) => Number(w.site) < F_LO || Number(w.site) > F_HI)
  .map((w) => w.site))];

// ============================================================================
// E. THE LOOPS — cells, scanlines, pixels, and their advances
// ============================================================================
const E_LOOPS = [
  assertSite(0x004120dc, 'MOV', 'dword ptr [0x0041e9ac],0x19', '25 cell rows'),
  assertSite(0x004120e6, 'MOV', 'dword ptr [0x0041e9b0],0x28', '40 cell columns'),
  assertSite(0x004120f0, 'MOV', 'ESI,dword ptr [0x0041e9b8]', 'the cell loop reloads the grid cursor'),
  assertSite(0x00412231, 'MOV', 'EDI,dword ptr [0x0041e9bc]', 'and the destination cursor'),
  assertSite(0x0041216a, 'MOV', 'ECX,dword ptr [ESI + 0x1ec]',
    'row stride 0x1ec = 492 = 41 nodes of 12 bytes: the grid is 41 WIDE'),
  assertSite(0x004121a5, 'MOV', `ECX,dword ptr [ESI + ${hx(CROSS_OFF)}]`,
    'the BOTTOM-RIGHT node, 0x1ec + 0xc: one row down and one column right'),
  assertSite(0x00412353, 'ADD', 'dword ptr [0x0041e9b8],0xc', 'one grid node per cell'),
  assertSite(0x0041235a, 'ADD', 'dword ptr [0x0041e9bc],0x20', 'the next cell is 8 pixels right'),
  assertSite(0x00412361, 'DEC', 'dword ptr [0x0041e9b0]', 'count the 40 cells of the row'),
  assertSite(0x0041236d, 'ADD', 'dword ptr [0x0041e9b8],0xc', 'skip the 41st node at the row end'),
  assertSite(0x00412374, 'ADD', 'dword ptr [0x0041e9bc],0x2300',
    '8960 = 7 * 320 * 4: the next cell row, its first scanline already counted'),
  assertSite(0x0041237e, 'DEC', 'dword ptr [0x0041e9ac]', 'count the 25 cell rows'),
  assertSite(0x00412266, 'MOV', 'BP,0x8', 'the lit path: 8 scanlines, counted in BP'),
  assertSite(0x00412288, 'MOV', 'SI,0x8', 'the lit path: 8 pixels, counted in SI'),
  assertSite(0x004122c0, 'ADD', 'EDI,0x4', 'one pixel is 4 bytes'),
  assertSite(0x004122df, 'ADD', `EDI,${hx(ROW_ADVANCE)}`,
    '1248 = 320*4 - 8*4: back to the cell, one scanline down'),
  assertSite(0x0041234b, 'DEC', 'BP', '8 scanlines per cell'),
];
// BP and SI are the loop counters AND the low halves of the v and light
// accumulators. That only works because every ADD to those accumulators has a
// zero low half, so the counters cannot be disturbed — which is asserted, not
// assumed, by the shape of the patched immediates above.
const E_COUNTER_ALIAS = [
  assertSite(0x00412240, 'MOV', 'EBP,dword ptr [ESI + 0x2]',
    'EBP high half = the v fraction; its low half is junk that MOV BP,0x8 then reuses as the scanline counter'),
  assertSite(0x00412246, 'MOV', 'ESI,dword ptr [ESI + 0x6]',
    'ESI high half = the light fraction; MOV SI,0x8 reuses its low half as the pixel counter'),
  assertSite(0x0041223a, 'MOV', 'EDX,dword ptr [ESI + -0x2]',
    'EDX high half = the u fraction; DL and DH then take the two integer steps'),
];

// ============================================================================
// F. TEXTURE ADDRESSING
// ============================================================================
const F_TEXTURE = [
  assertSite(0x004121ff, 'MOV', 'EBX,dword ptr [0x0041e9b4]', 'the texture base'),
  assertSite(0x00412205, 'MOVZX', 'EAX,byte ptr [ESI + 0x3]', 'byte 3 of u is the texture PAGE'),
  assertSite(0x00412209, 'SHL', 'EAX,0x12', 'page * 0x40000 bytes'),
  assertSite(0x0041220c, 'ADD', 'EBX,EAX', 'added to the base'),
  assertSite(0x0041220e, 'SHR', 'EBX,0x2',
    'the base becomes a TEXEL index, so BL and BH below ARE the u and v texel '
    + 'coordinates and the base must be 0x40000-aligned for them to be'),
  assertSite(0x00412237, 'MOV', 'BL,byte ptr [ESI + 0x2]', 'u integer = byte 2 of component 0'),
  assertSite(0x0041223d, 'MOV', 'BH,byte ptr [ESI + 0x6]', 'v integer = byte 2 of component 1'),
  assertSite(0x0041228c, 'MOV', 'EAX,dword ptr [EBX*0x4 + 0x0]',
    'the texel: EBX is a dword index whose low 16 bits are (v << 8) | u'),
  assertSite(0x00412249, 'MOV', 'DL,byte ptr [0x0041e94e]', 'byte 2 of the u step: its INTEGER part'),
  assertSite(0x0041224f, 'MOV', 'DH,byte ptr [0x0041e956]', 'byte 2 of the v step'),
  assertSite(0x00412293, 'ADD', 'EDX,0x11111111', 'the u fraction advances by the patched step'),
  assertSite(0x0041229b, 'ADC', COORD_ADC_U,
    'and the u TEXEL by the integer step plus the fraction carry, in a BYTE '
    + 'register, so it wraps modulo 256'),
  assertSite(0x0041229f, 'ADD', 'EBP,0x11111111', 'the v fraction likewise'),
  assertSite(0x004122a7, 'ADC', COORD_ADC_V, 'and the v texel, wrapping modulo 256'),
];
const F_FIXEDPOINT = [
  assertSite(0x004120ff, 'SUB', 'EAX,dword ptr [ESI]', 'the u delta along the cell top edge'),
  assertSite(0x00412107, 'SHL', 'EAX,0x8', 'shift the 24-bit component up so that'),
  assertSite(0x0041210a, 'SAR', `EAX,${hx(SEXT_SHIFT)}`,
    '...SAR 11 SIGN-EXTENDS FROM BIT 23 and divides by 8 in one instruction'),
  assertSite(0x0041210d, 'SHL', 'EBX,0x8', 'the v delta, same treatment'),
  assertSite(0x00412110, 'SAR', `EBX,${hx(SEXT_SHIFT)}`, 'v sign-extended from bit 23'),
  assertSite(0x00412113, LIGHT_DELTA.mn, LIGHT_DELTA.ops,
    'the light delta is a PLAIN 32-bit arithmetic shift, NOT sign-extended from '
    + '24 bits. The three components are not treated alike.'),
  assertSite(0x004121de, 'SAR', 'ECX,0x3', 'the cross term is divided by 8 a SECOND time'),
  assertSite(0x004121d8, 'SUB', 'ECX,EAX', 'bottom-edge step minus top-edge step'),
];

// ============================================================================
// G. THE THREE LIGHT PATHS
// ============================================================================
const G_PATHS = [
  assertSite(0x00412211, 'MOV', 'AL,byte ptr [ESI + 0xa]', 'light of the top-left node'),
  assertSite(0x00412214, 'MOV', 'AH,AL', 'AH starts the AND, AL starts the OR'),
  assertSite(0x00412216, 'MOV', 'CL,byte ptr [ESI + 0x16]', 'top-right node light'),
  assertSite(0x0041221d, 'MOV', 'CL,byte ptr [ESI + 0x1f6]', 'bottom-left node light'),
  assertSite(0x00412227, 'MOV', 'CL,byte ptr [ESI + 0x202]', 'bottom-right node light'),
  assertSite(0x00412219, 'OR', 'AL,CL', 'AL accumulates the OR of the four corner lights'),
  assertSite(0x0041221b, 'AND', 'AH,CL', 'AH accumulates their AND'),
  assertSite(0x00412255, UNLIT_MN, 'AL,AL', 'is any corner lit?'),
  assertSite(0x00412257, 'JZ', '0x0041238e', 'no: the UNLIT path, a straight texel copy'),
  assertSite(0x0041225d, 'CMP', 'AH,0xff', 'are all four corners fully lit?'),
  assertSite(0x00412260, 'JZ', '0x0041245f', 'yes: the SATURATED path'),
  assertSite(0x004121f9, 'MOV', 'ECX,dword ptr [0x0041f1a4]',
    'the lit path indexes the 64 KB blend table at the scratch base'),
  assertSite(0x00412243, 'MOV', `${LIGHT_LANE_REG},byte ptr [ESI + 0xa]`,
    'the light integer lands in the HIGH byte of the index, so the lookup is '
    + 'blend[light][channel] and not blend[channel][light]'),
  assertSite(0x00412299, 'MOV', 'CL,AL', 'channel 0 (blue) into the low index byte'),
  assertSite(0x0041229d, 'MOV', 'AL,byte ptr [ECX]', 'and back, blended'),
  assertSite(0x004122a5, 'MOV', 'CL,AH', 'channel 1 (green)'),
  assertSite(0x004122ab, 'ROR', 'EAX,0x8', 'rotate so that channel 2 (red) reaches AH'),
  assertSite(0x004122b2, 'ROL', 'EAX,0x8', 'and rotate back: byte 3 is never touched'),
  assertSite(0x004122be, 'MOV', 'dword ptr [EDI],EAX', 'the lit path stores all four bytes'),
  assertSite(0x004123bf, 'MOV', 'dword ptr [EDI],EAX', 'the unlit path stores the texel verbatim'),
  assertSite(0x00412467, 'MOV', 'dword ptr [EDI],0xffffff',
    'the saturated path writes white with a ZERO top byte, which the unlit path '
    + 'does not — the two disagree about byte 3'),
  assertSite(0x004122b5, 'ADD', 'ESI,0x11111111', 'the light fraction advances per pixel'),
  assertSite(0x004122bb, 'ADC', 'CH,0x11', 'and the light integer, wrapping modulo 256'),
];
// The unlit path advances u and v and NOT light; the saturated path advances
// nothing at all. Counted from the bodies rather than described.
const litBody = range(0x0041226a, 0x00412352);
const unlitBody = range(0x0041238e, 0x00412423);
const satBody = range(0x0041245f, 0x0041247d);
const countAdds = (b, needle) => b.filter((e) => e.ops.includes(needle)).length;
assertValue('unlit path light adds', countAdds(unlitBody, '0x0041e972'), 0,
  'the unlit path never advances the light accumulator');
assertValue('saturated path texel reads', satBody.filter((e) => e.ops.includes('EBX*0x4')).length, 0,
  'the saturated path reads no texel at all');
assertValue('lit path light adds', countAdds(litBody, '0x0041e972'), 1,
  'the lit path advances the light accumulator once per scanline');

// ============================================================================
// H. THE REFERENCE — and the re-measurement against the executable's own frames
// ============================================================================
const sar = (v, n) => v >> n;
const shl = (v, n) => (v << n) | 0;

function addFixed(frac, int, stepFrac, stepInt, mask) {
  const s = frac + stepFrac;
  return { frac: s & 0xffff, int: (int + stepInt + (s >>> 16)) & mask };
}

// A transcription of FUN_004120bc, parameterised ONLY by the knobs the sabotage
// modes move and by the degradations the anti-vacuity checks need. It reads no
// constant this file has not asserted above.
function rasterise(before, tex, grid, blend, opt = {}) {
  const fb = Uint8Array.from(before);
  const g = new DataView(grid.buffer, grid.byteOffset, grid.byteLength);
  const mask = opt.coordMask ?? (sab === 'wrap' ? 0xffff : 0xff);
  const stats = { unlit: 0, lit: 0, saturated: 0, pages: new Set(), lights: new Set() };
  let dst = 0;
  let cur = 0;
  for (let cellRow = 0; cellRow < 25; cellRow += 1) {
    for (let cellCol = 0; cellCol < 40; cellCol += 1) {
      const n = (o) => g.getInt32(cur + o, true);
      const u00 = n(0x0), v00 = n(0x4), l00 = n(0x8);
      const sx = (d) => sar(shl(d, 8), SEXT_SHIFT);
      const sl = (d) => (sab === 'lightsext' ? sar(shl(d, 8), SEXT_SHIFT) : sar(d, 3));
      const colU = sx(n(0xc) - u00);
      const colV = sx(n(0x10) - v00);
      const colL = sl(n(0x14) - l00);
      const rowU = sx(n(0x1ec) - u00);
      const rowV = sx(n(0x1f0) - v00);
      const rowL = sl(n(0x1f4) - l00);
      let crossU = sar(sx(n(CROSS_OFF) - n(0x1ec)) - colU, 3);
      let crossV = sar(sx(n(CROSS_OFF + 4) - n(0x1f0)) - colV, 3);
      let crossL = sar(sl(n(CROSS_OFF + 8) - n(0x1f4)) - colL, 3);
      if (opt.noCross) { crossU = 0; crossV = 0; crossL = 0; }
      const page = (u00 >>> 24) & 0xff;
      stats.pages.add(page);
      const corners = [l00, n(0x14), n(0x1f4), n(CROSS_OFF + 8)].map((x) => (x >>> 16) & 0xff);
      const orL = corners.reduce((a, b) => a | b, 0);
      const andL = corners.reduce((a, b) => a & b, 0xff);
      let path = 'lit';
      if ((sab === 'unlit' ? andL : orL) === 0) path = 'unlit';
      else if (andL === 0xff) path = 'saturated';
      if (opt.noLight && path === 'lit') path = 'unlit';
      stats[path] += 1;
      // The row-start accumulators, and the per-pixel steps, both 8.16.
      let accU = { frac: u00 & 0xffff, int: (u00 >>> 16) & mask };
      let accV = { frac: v00 & 0xffff, int: (v00 >>> 16) & mask };
      let accL = { frac: l00 & 0xffff, int: (l00 >>> 16) & 0xff };
      let stU = { frac: colU & 0xffff, int: (colU >>> 16) & 0xff };
      let stV = { frac: colV & 0xffff, int: (colV >>> 16) & 0xff };
      let stL = { frac: colL & 0xffff, int: (colL >>> 16) & 0xff };
      let p = dst;
      for (let scan = 0; scan < 8; scan += 1) {
        let u = { ...accU }, v = { ...accV }, l = { ...accL };
        for (let px = 0; px < 8; px += 1) {
          if (path === 'saturated') {
            fb[p] = 0xff; fb[p + 1] = 0xff; fb[p + 2] = 0xff; fb[p + 3] = 0x00;
          } else {
            const ti = ((page * 65536) + ((v.int << 8) | u.int)) * 4;
            let b = tex[ti], gg = tex[ti + 1], r = tex[ti + 2];
            if (path === 'lit') {
              stats.lights.add(l.int);
              const at = (c) => (sab === 'blend' ? ((c << 8) | l.int) : ((l.int << 8) | c));
              b = blend[at(b)]; gg = blend[at(gg)]; r = blend[at(r)];
            }
            fb[p] = b; fb[p + 1] = gg; fb[p + 2] = r; fb[p + 3] = tex[ti + 3];
          }
          p += 4;
          if (path !== 'saturated') {
            u = addFixed(u.frac, u.int, stU.frac, stU.int, mask);
            v = addFixed(v.frac, v.int, stV.frac, stV.int, mask);
            if (path === 'lit') l = addFixed(l.frac, l.int, stL.frac, stL.int, 0xff);
          }
        }
        p += ROW_ADVANCE;
        if (path !== 'saturated') {
          // The patched immediates are ADDED to, in place, once per scanline.
          stU = addFixed(stU.frac, stU.int, crossU & 0xffff, (crossU >>> 16) & 0xff, 0xff);
          stV = addFixed(stV.frac, stV.int, crossV & 0xffff, (crossV >>> 16) & 0xff, 0xff);
          if (path === 'lit') stL = addFixed(stL.frac, stL.int, crossL & 0xffff, (crossL >>> 16) & 0xff, 0xff);
          const rU = opt.noRow ? 0 : rowU;
          const rV = opt.noRow ? 0 : rowV;
          const rL = opt.noRow ? 0 : rowL;
          accU = addFixed(accU.frac, accU.int, rU & 0xffff, (rU >>> 16) & 0xff, mask);
          accV = addFixed(accV.frac, accV.int, rV & 0xffff, (rV >>> 16) & 0xff, mask);
          if (path === 'lit') accL = addFixed(accL.frac, accL.int, rL & 0xffff, (rL >>> 16) & 0xff, 0xff);
        }
      }
      dst += 0x20;
      cur += 12;
    }
    dst += 0x2300;
    cur += 12;
  }
  return { fb, stats };
}

const DUMP_FILES = {
  grid: 's04-raster-grid.i32',
  gridOrig: 's04-raster-grid-orig.i32',
  texture: 's04-raster-texture.bgra',
  blend: 's04-raster-blend.u8',
  warp: 's04-raster-warp.u16',
  before: 's04-raster-before.bgra',
  after: 's04-raster-after.bgra',
  layout: 's04-raster-layout.u32',
  clock: 's04-raster-clock.txt',
};
const HASH_KEY = {
  grid: 'gridSha256', gridOrig: 'gridOrigSha256', texture: 'textureSha256',
  blend: 'blendSha256', warp: 'warpSha256', before: 'beforeSha256',
  after: 'afterSha256', layout: 'layoutSha256', clock: 'clockSha256',
};
const measurements = [];
const dumpDirs = existsSync(runtimeDir)
  ? readdirSync(runtimeDir).sort().filter((d) => statSync(join(runtimeDir, d)).isDirectory()
    && existsSync(join(runtimeDir, d, 'run.json')))
  : [];
for (const name of dumpDirs) {
  const dir = join(runtimeDir, name);
  const run = JSON.parse(readFileSync(join(dir, 'run.json'), 'utf8'));
  const missing = Object.values(DUMP_FILES).filter((f) => !existsSync(join(dir, f)));
  if (missing.length) { failures.push(`${name}: incomplete dump, missing ${missing.join(', ')}`); continue; }
  const buf = {};
  for (const [key, file] of Object.entries(DUMP_FILES)) {
    buf[key] = readFileSync(join(dir, file));
    const got = sha256(buf[key]);
    if (run[HASH_KEY[key]] !== got) {
      failures.push(`${name}/${file}: sha256 ${got} but run.json records ${run[HASH_KEY[key]]}`);
    }
  }
  const L = new Uint32Array(buf.layout.buffer, buf.layout.byteOffset, 20);
  const layout = {
    width: L[0], height: L[1], gridColumns: L[2], gridRows: L[3], nodeBytes: L[4],
    gridBytes: L[5], textureBytes: L[6], blendBytes: L[7], wordTableBytes: L[8],
    lightInjected: L[9], injectionReadBack: L[10], callIndex: L[11],
    framebufferIsPrimary: L[12], textureOffsetFromScratch: L[13],
    scratchBaseLow16: L[14], nodes: L[15], order: L[16], row: L[17],
    target: hex(L[18]), site: hex(L[19]),
  };
  for (const [k, want] of Object.entries({
    width: 320, height: 200, gridColumns: 41, gridRows: 26, nodeBytes: 12,
    gridBytes: 12792, textureBytes: 0x40000, blendBytes: 0x10000, nodes: 1066,
    textureOffsetFromScratch: 0x40000, scratchBaseLow16: 0, framebufferIsPrimary: 1,
  })) {
    if (layout[k] !== want) failures.push(`${name}: layout.${k} is ${layout[k]}, expected ${want}`);
  }
  if (layout.target !== hex(F_LO) || layout.site !== hex(0x004026f6)) {
    failures.push(`${name}: dumped call ${layout.site} -> ${layout.target} is not the site this record derives`);
  }
  if (layout.lightInjected !== layout.injectionReadBack) {
    failures.push(`${name}: light injection ${layout.lightInjected} but read back ${layout.injectionReadBack}`);
  }
  // The blend table is dumped, so the closed form zilog.line-primitive proves is
  // held against the bytes the process actually had rather than depended on.
  let blendExact = 0;
  let blendAsymmetric = 0;
  for (let a = 0; a < 256; a += 1) {
    for (let b = 0; b < 256; b += 1) {
      if (buf.blend[(a << 8) | b] === (255 - (((255 - a) * (255 - b)) >> 8))) blendExact += 1;
      if (buf.blend[(a << 8) | b] !== buf.blend[(b << 8) | a]) blendAsymmetric += 1;
    }
  }
  if (blendExact !== 65536) failures.push(`${name}: the dumped blend table matches line-primitive's closed form at only ${blendExact}/65536 entries`);
  // THE PIXELS CANNOT SEE WHICH WAY ROUND THE INDEX GOES. The table is
  // symmetric in its two bytes, so blend[light][channel] and
  // blend[channel][light] produce IDENTICAL frames — measured here rather than
  // argued. Only 0x00412243 (`MOV CH`, not `MOV CL`) decides it, which is why
  // the `blend` sabotage mode has a static arm and no runtime one. A gate that
  // claimed a runtime arm for it would be reporting a pass it cannot earn.
  if (blendAsymmetric !== 0) {
    failures.push(`${name}: the blend table is asymmetric at ${blendAsymmetric} entries, so the record's note that the frame cannot distinguish the two index orders is wrong`);
  }

  const grid = new Int32Array(buf.grid.buffer, buf.grid.byteOffset, buf.grid.byteLength >> 2);
  // THE INJECTION IS CONFINED TO ONE CALL, MEASURED. The field probe dumps the
  // grid at PRESENTATION of the same frame, after this probe has restored it,
  // so those two files must agree in every arm — including the lit ones, where
  // the grid this routine SAW differs from both.
  const fieldGridPath = join(dir, 's04-field-grid.i32');
  const confinement = { fieldGridPresent: existsSync(fieldGridPath) };
  if (confinement.fieldGridPresent) {
    const fieldGrid = readFileSync(fieldGridPath);
    confinement.restoredGridMatchesPresentation = Buffer.compare(fieldGrid, buf.gridOrig) === 0;
    confinement.injectedGridDiffersFromOriginal = Buffer.compare(buf.grid, buf.gridOrig) !== 0;
    if (!confinement.restoredGridMatchesPresentation) {
      failures.push(`${name}: the grid at presentation differs from the grid this probe restored — the injection was not confined`);
    }
    if (confinement.injectedGridDiffersFromOriginal !== (run.lightInjected === true)) {
      failures.push(`${name}: lightInjected=${run.lightInjected} but the passed grid ${confinement.injectedGridDiffersFromOriginal ? 'differs from' : 'equals'} the original`);
    }
  }
  const { fb, stats } = rasterise(buf.before, buf.texture, buf.grid, buf.blend);
  if (stats.pages.size !== 1 || !stats.pages.has(0)) {
    failures.push(`${name}: texture pages ${[...stats.pages]} used, but only page 0 is dumped`);
  }
  let bad = 0;
  let changed = 0;
  for (let i = 0; i < 256000; i += 1) {
    if (fb[i] !== buf.after[i]) bad += 1;
    if (buf.before[i] !== buf.after[i]) changed += 1;
  }
  if (bad !== 0) failures.push(`${name}: the reference reproduces ${256000 - bad}/256000 framebuffer bytes, not all of them`);
  if (changed === 0) failures.push(`${name}: the call changed no framebuffer byte, so the comparison is vacuous`);
  // Anti-vacuity: each recovered mechanism must be LOAD-BEARING. A degraded
  // variant that still reproduced the frame would mean the frame does not
  // constrain that mechanism at all.
  const degraded = {};
  for (const [key, opt] of Object.entries({
    noCross: { noCross: true }, noRow: { noRow: true }, noLight: { noLight: true },
  })) {
    if (key === 'noLight' && stats.lit === 0) { degraded[key] = 'not applicable: no lit cell'; continue; }
    const alt = rasterise(buf.before, buf.texture, buf.grid, buf.blend, opt).fb;
    let d = 0;
    for (let i = 0; i < 256000; i += 1) if (alt[i] !== buf.after[i]) d += 1;
    degraded[key] = d;
    if (d === 0) failures.push(`${name}: dropping ${key} still reproduces the frame, so this dump does not constrain it`);
  }
  let lit = 0;
  for (let i = 2; i < grid.length; i += 3) if (grid[i] !== 0) lit += 1;
  measurements.push({
    dump: `productions/zilog/work/re/runtime/s04-raster/${name}`,
    runJson: { path: `productions/zilog/work/re/runtime/s04-raster/${name}/run.json`, sha256: sha256(readFileSync(join(dir, 'run.json'))) },
    order: run.order,
    T: run.T,
    lightInjected: run.lightInjected === true,
    layout,
    nodesWithNonZeroLight: lit,
    injectionConfinement: confinement,
    cells: { unlit: stats.unlit, lit: stats.lit, saturated: stats.saturated },
    texturePagesUsed: [...stats.pages].sort((a, b) => a - b),
    distinctLightValues: stats.lights.size,
    framebufferBytes: 256000,
    bytesReproduced: 256000 - bad,
    bytesChangedByTheCall: changed,
    blendTableEntriesMatchingClosedForm: blendExact,
    blendTableAsymmetricEntries: blendAsymmetric,
    degradedVariantMismatches: degraded,
  });
}

const covered = {
  unlit: measurements.some((m) => m.cells.unlit > 0),
  lit: measurements.some((m) => m.cells.lit > 0),
  saturated: measurements.some((m) => m.cells.saturated > 0),
};
if (measurements.length === 0) {
  console.error('s04-raster: no committed dump under runtime/s04-raster; the re-measurement is the proof obligation for a rasteriser and cannot be skipped');
  process.exit(1);
}
for (const [path, ok] of Object.entries(covered)) {
  if (!ok) failures.push(`no dump exercises the ${path} path`);
}

// ============================================================================
// I. EMIT
// ============================================================================
const evidence = {
  schema: 1,
  id: 'zilog.s04.raster',
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: {
    name: 'FUN_004120bc',
    range: [hex(F_LO), hex(F_HI)],
    instructions: body.length,
    x87Instructions: body.filter((e) => e.mn.startsWith('F')).length,
    selfModifying: true,
    callers,
    signature: [
      { argument: 1, stack: '[EBP + 0x8]', global: hex(0x0041e9bc), role: 'framebuffer A, the DESTINATION cursor, 320x200x4' },
      { argument: 2, stack: '[EBP + 0xc]', global: hex(0x0041e9b4), role: 'the 256x256 texture page, 0x40000-aligned' },
      { argument: 3, stack: '[EBP + 0x10]', global: hex(0x0041e9b8), role: 'the 41x26 warp grid, three int32 per node' },
    ],
    frame: A_FRAME,
  },
  layout: {
    cellRows: 25, cellColumns: 40, cellPixels: '8x8', framebuffer: '320x200x4',
    gridColumns: 41, gridRows: 26, nodeBytes: 12, gridRowStride: hex(0x1ec),
    scanlineAdvance: hex(ROW_ADVANCE), cellAdvance: hex(0x20), cellRowAdvance: hex(0x2300),
    sites: E_LOOPS,
    counterAliasing: E_COUNTER_ALIAS,
  },
  setup: {
    window: [hex(SETUP_LO), hex(SETUP_HI)],
    method: 'byte-addressed symbolic integer abstract interpretation; every '
      + 'expression below is the interpreter\'s output, none is transcribed',
    slots,
    fixedPoint: F_FIXEDPOINT,
    accumulators: [
      { component: 'u', fraction: 'EDX bits 16..31', integer: 'BL', stepFraction: 'the immediate at 0x00412295 / 0x004123b1', stepInteger: 'DL', wrapsAt: 256 },
      { component: 'v', fraction: 'EBP bits 16..31', integer: 'BH', stepFraction: 'the immediate at 0x004122a1 / 0x004123b9', stepInteger: 'DH', wrapsAt: 256 },
      { component: 'light', fraction: 'ESI bits 16..31', integer: 'CH', stepFraction: 'the immediate at 0x004122b7', stepInteger: 'the immediate at 0x004122bd', wrapsAt: 256 },
    ],
    rowStep: {
      readAt: ['0x0041e962', '0x0041e96a', '0x0041e972'],
      carryByteAt: ['0x0041e966', '0x0041e96e', '0x0041e976'],
      why: 'read TWO BYTES BELOW the slot, so the fraction lands in the high half '
        + 'of the 32-bit add and the integer byte is taken separately',
    },
    padding,
    slotWriters: tableWriters,
    slotsAreSharedScratch: {
      writtenOutsideThisRoutine: sharedWith,
      why: 'the nine slots at 0x0041e94c..0x0041e98c are a scratch area other '
        + 'rasterisers in the image write too, so NOTHING about their contents '
        + 'survives a call boundary. What makes this routine self-contained is '
        + 'that its setup rewrites all nine at the top of every cell.',
      rewrittenPerCell: setupSlotWrites.length,
    },
  },
  selfPatch: patches,
  interpolation: {
    shape: 'bilinear, in 8.16 fixed point, with the per-pixel step itself '
      + 'advancing once per scanline',
    perPixel: 'acc = acc + step (fraction 16 bits, integer 8 bits, ADD/ADC)',
    perScanline: 'step = step + cross; acc = rowStart + row; rowStart advances by `row`',
    identity: 'value(i, j) = N00 + j*row + i*col + i*j*cross, which reaches N11 at (8, 8)',
    corners: {
      topLeft: 'node[0x0]', topRight: 'node[0xc]',
      bottomLeft: 'node[0x1ec]', bottomRight: `node[${hx(CROSS_OFF)}]`,
    },
    crossTerm: {
      site: '0x004121a5',
      derivation: 'the per-pixel step along the BOTTOM edge minus the per-pixel '
        + 'step along the TOP edge, divided by 8',
      wasUnresolved: 'zilog.s04.field recorded [ESI + 0x1f8] as "a reading, not a '
        + 'measurement"; it is now derived from the arithmetic and re-measured',
    },
  },
  texture: {
    sites: F_TEXTURE,
    pageStride: 65536,
    pageSelect: { from: 'byte 3 of the node u component', site: '0x00412205', shift: 18,
      exercised: false, why: 'FUN_00415f2d masks u and v to 24 bits, so it is zero at every dumped node' },
    texelIndex: '(v & 0xff) << 8 | (u & 0xff)',
    wrap: 'by construction: the coordinates live in BL and BH and the adds are ADC on BYTE registers',
  },
  paths: {
    predicate: {
      unlit: 'the OR of the four corner light BYTES (bit 16..23 of each light word) is zero',
      saturated: 'their AND is 0xff',
      lit: 'otherwise',
      sites: G_PATHS,
    },
    unlit: { entry: '0x0041238e', writes: 'the texel verbatim, all four bytes including byte 3' },
    lit: { entry: '0x0041226a', writes: 'blend[light][channel] on channels 0, 1 and 2; byte 3 is carried through the ROR/ROL pair untouched',
      blendTable: { address: '0x0041f1a4', bytes: 65536, index: '(light << 8) | channel',
        closedForm: '255 - (((255 - light) * (255 - channel)) >> 8)',
        from: 'zilog.line-primitive, re-measured here against the dumped table',
        indexOrderIsInvisibleInPixels: 'the table is SYMMETRIC in its two bytes '
          + '(0 asymmetric entries of 65536, measured), so blend[light][channel] and '
          + 'blend[channel][light] produce identical frames. Only 0x00412243 — MOV CH, '
          + 'not MOV CL — decides it, which is why the `blend` sabotage mode has a '
          + 'static arm and no runtime one.' } },
    saturated: { entry: '0x0041245f', writes: '0x00ffffff, with a ZERO top byte' },
    coverage: covered,
  },
  reMeasurement: measurements,
  unresolved: [
    {
      what: 'the CONTENTS of the 0x20000 word table dumped beside every capture',
      why: 'FUN_00404e00 fills it at 0x00402618 from textures/pip_h.gfx and this '
        + 'record does not derive it. It is an input to the TEXTURE, not to this '
        + 'routine, and is dumped and hashed so the texture page has provenance.',
      nextProbe: 'the s04-warp-table unit: an extractor over FUN_00404e00 held '
        + 'bit-exact against s04-raster-warp.u16 / s04-field-warp.u16',
    },
    {
      what: 'the texture PAGE byte, byte 3 of the u component (0x00412205)',
      why: 'derived from the arithmetic and never exercised: it is zero at every '
        + 'one of the 1066 nodes at every dumped instant, because FUN_00415f2d '
        + 'masks both components to 24 bits. A port may implement it only as the '
        + 'derived expression and may not claim it measured.',
      nextProbe: 'a grid generator that writes a nonzero byte 3 — FUN_004161ab is '
        + 'the other one in the image — or an injection arm that sets it, which '
        + 'needs a dump of the whole 1 MB scratch rather than one page',
    },
    {
      what: 'whether any section ever takes the lit or saturated path',
      why: 'section 04 never does: its grid is unlit on all 1066 nodes at both '
        + 'dumped instants. The two paths are proven here as a FUNCTION, from '
        + 'light values the probe INJECTED for the duration of one call.',
      nextProbe: 'FUN_004161ab, the other grid generator, and the sections that '
        + 'call it',
    },
  ],
  dependsOn: ['zilog.s04.field', 'zilog.fpu.cw', 'zilog.line-primitive', 'zilog.clock.t'],
};

if (failures.length) {
  console.error(`s04-raster: ${failures.length} failure(s)${sab ? ` under sabotage "${sab}"` : ''}`);
  for (const f of failures.slice(0, 40)) console.error(`  ${f}`);
  process.exit(1);
}
const text = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  const have = existsSync(outPath) ? readFileSync(outPath, 'utf8') : '';
  if (have !== text) {
    console.error(`s04-raster: ${outPath} is stale; re-run without --check`);
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, text);
  console.log(`wrote ${outPath}`);
}
console.log(`${body.length} instructions, ${patches.length} self-patched immediates bound to expressions, `
  + `${Object.keys(SLOT).length} interpolation slots derived, ${padding.length} padding gaps scanned`);
for (const m of measurements) {
  console.log(`  re-measure ${m.dump.split('/').pop()} order=${m.order} T=${m.T} light=${m.lightInjected ? 'injected' : 'zero'}: `
    + `${m.bytesReproduced}/${m.framebufferBytes} framebuffer bytes exact, cells `
    + `${m.cells.unlit} unlit / ${m.cells.lit} lit / ${m.cells.saturated} saturated, `
    + `${m.bytesChangedByTheCall} bytes changed by the call`);
}
console.log(`  paths exercised: ${Object.entries(covered).filter(([, v]) => v).map(([k]) => k).join(', ')}`);
