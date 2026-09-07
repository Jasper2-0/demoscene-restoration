#!/usr/bin/env node
// Extract FUN_004114b4, the cue-0x10 rectangle recolour of Sections 04 and 05.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-rect-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, disassembly and runtime dump.
// OBSERVABLE  the six-argument signature and the four asymmetric clamps of
//             FUN_004114b4; the 3x3 column layout of its per-pixel transform,
//             derived from the body rather than transcribed; the nine doubles
//             FUN_00404d20 turns into the 0x2400 table; the coordinate
//             expressions both call sites build, derived by abstract
//             interpretation of the x87 stack and the integer registers; and
//             the bit-exact agreement of a re-derived table and a replayed
//             rectangle with the runtime dump.
// UNITS       x1/y1/x2/y2 are signed screen pixels in a 320x200 viewport, and
//             the spans are HALF-OPEN: the routine writes columns x1..x2-1 and
//             rows y1..y2-1. Pixels are little-endian 0x00RRGGBB, so memory byte
//             0 is blue, 1 is green, 2 is red and 3 is untouched padding.
//             Table entries are int32; T is the section-local clock in ROWS.
//
// WHAT IT IS. Section 04 (0x00402a1a) and Section 05 (0x00402e62) call
// FUN_004114b4(dest, x1, y1, x2, y2, table) when the synchro byte at
// 0x0041f1a0 has bit 0x10 set. It rewrites the three colour bytes of every
// pixel of that rectangle IN PLACE through a 3x3 matrix held as nine 256-entry
// int32 columns: out[c] = ((col[3c+0][B] + col[3c+1][G] + col[3c+2][R]) >>> 24)
// + 0x70, truncated to a byte. It is not a fill, not an invert and not a
// darken; it is a colour-matrix pass over an existing image.
//
// THE CLAMPS ARE ASYMMETRIC AND ONE OF THEM IS AGAINST THE WRONG AXIS.
// 0x004114ce clamps x1 UP to 0, 0x004114e5 clamps x2 UP to 0, 0x004114ef clamps
// y2 DOWN to 199 — and 0x004114d8 clamps y1 DOWN to 0x13f, which is 319, the X
// maximum. So y1 is guarded against the wrong bound and neither x2 nor y1 is
// guarded on the side that would matter. There is also NO rejection test: both
// loops are do-while (DEC/JNZ at 0x00411598 and 0x004115aa), so a zero or
// negative span does not draw nothing, it wraps the counter and runs 2^32
// iterations. A port that "fixes" any of this is not the same routine.
//
// THE TABLE IS GENERATED, SO IT IS DUMPED. FUN_00404d20 fills the 0x2400 block
// allocated at 0x004013ce with trunc(i * c_k) for i in 0..255 and nine doubles
// at 0x0041d370..0x0041d3b0, through MSVCRT `_ftol` — 0x00407036 is a
// six-byte JMP through IAT slot 0x0041d034, which the import table names. 236 of
// the 2,304 products exceed 2^31 and are kept only modulo 2^32, and every
// negative column distinguishes truncation toward zero from flooring. Neither
// fact is safe to assume, so the table is compared BIT-FOR-BIT against the
// runtime dump rather than argued from the CRT's documented behaviour.
//
// PAIRING AND COVERAGE  every one of the nine table columns is paired with the
//             double it is built from AND with the (output byte, input byte)
//             slot that reads it, both derived from the two function bodies; a
//             column that appeared in one derivation and not the other would be
//             an unpaired class and is reported as a failure, not dropped.
//             Both call sites are derived, not one and a copy.
// VALIDATION  ZILOG_RECT_SABOTAGE=clamp claims y1 clamps to 199 rather than
//             319; =bias claims the post-shift bias is 0x71; =column claims the
//             red term of output byte 2 reads column 7; =caller claims Section
//             05's x1 comes from the 1.3-frequency sine; =ftol claims the
//             conversion rounds to nearest instead of truncating toward zero;
//             =fsubr claims Section 04's x1 subtraction is reversed.
//             Each must make --check exit 1.
// FALSE FINDING PREVENTED  reading argument 5 as a colour and the routine as a
//             fill. Every other rectangle primitive in this production takes a
//             colour or an intensity, this one takes a 9,216-byte table
//             pointer, and a filled rectangle in roughly the right place scores
//             well against a compressed capture while being the wrong effect.
//             Also prevented: emitting the closed form 0.7197*B - 0.5503*G -
//             0.1069*R as the port's arithmetic. That form is a DESCRIPTION of
//             the table, accurate to a few 1e-7, and it does not reproduce the
//             wrapped entries at all.
// LIMITATIONS the clock T at 0x0041f190 and the order at 0x0041f1d4 are inputs
//             here, not results; they belong to zilog.clock.t and
//             zilog.clock-sites. The section-base rebasing that turns fmodMs
//             into T is not logged by the probe, so the logged coordinate
//             tuples are checked as INTERVAL constraints on the two sines
//             rather than reproduced exactly. Nothing about what the rectangle
//             looks like in the reference capture is claimed.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 'rect-evidence.json');
const runtimeDir = resolve(here, 'runtime', 'rect');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_RECT_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'clamp', 'bias', 'column', 'caller', 'ftol', 'fsubr']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`rect: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`rect: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v, n = 8) => `0x${(v >>> 0).toString(16).padStart(n, '0')}`;

// ---- the disassembly index -------------------------------------------------
const ins = new Map();
const owner = new Map();
{
  let fn = null;
  for (const raw of asm.split('\n')) {
    const h = /^\/\/ ==== (\S+) @ ([0-9a-f]+) ====/.exec(raw.trim());
    if (h) { fn = h[1]; continue; }
    const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
    if (m) {
      const va = parseInt(m[1], 16);
      ins.set(va, { mn: m[2], ops: m[3].trim() });
      owner.set(va, fn);
    }
  }
}
const ordered = [...ins.entries()].sort((a, b) => a[0] - b[0]);
const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) {
    failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  }
  return { site: hex(va), instruction: want, why };
}

// ---- PE section map, so a VA can be read as bytes --------------------------
const peOff = exe.readUInt32LE(0x3c);
const optSize = exe.readUInt16LE(peOff + 20);
const imageBase = exe.readUInt32LE(peOff + 24 + 28);
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOff + 6); i += 1) {
  const o = peOff + 24 + optSize + i * 40;
  sections.push({
    name: exe.toString('ascii', o, o + 8).replace(/\0+$/, ''),
    vsize: exe.readUInt32LE(o + 8),
    rva: exe.readUInt32LE(o + 12),
    rawSize: exe.readUInt32LE(o + 16),
    raw: exe.readUInt32LE(o + 20),
  });
}
function fileOffset(va) {
  const rva = va - imageBase;
  for (const s of sections) {
    if (rva >= s.rva && rva < s.rva + Math.max(s.vsize, s.rawSize)) return s.raw + (rva - s.rva);
  }
  return null;
}
const readF32 = (va) => exe.readFloatLE(fileOffset(va));
const readF64 = (va) => exe.readDoubleLE(fileOffset(va));

// ---- 0x00407036 is MSVCRT _ftol, proven from the bytes and the import table --
function importedNameAt(slotVa) {
  const dd = peOff + 24 + 96;
  const impRva = exe.readUInt32LE(dd + 8);
  const cstr = (rva) => {
    const o = fileOffset(rva + imageBase);
    let e = o;
    while (exe[e]) e += 1;
    return exe.toString('ascii', o, e);
  };
  let p = fileOffset(impRva + imageBase);
  for (;;) {
    const oft = exe.readUInt32LE(p);
    const nameRva = exe.readUInt32LE(p + 12);
    const first = exe.readUInt32LE(p + 16);
    if (!oft && !nameRva && !first) return null;
    let t = fileOffset((oft || first) + imageBase);
    let iat = first;
    for (;;) {
      const th = exe.readUInt32LE(t);
      if (!th) break;
      if (imageBase + iat === slotVa) {
        return { dll: cstr(nameRva), name: (th & 0x80000000) ? `ord#${th & 0xffff}` : cstr(th + 2) };
      }
      t += 4; iat += 4;
    }
    p += 20;
  }
}
const FTOL_THUNK = 0x00407036;
const ftolBytes = exe.subarray(fileOffset(FTOL_THUNK), fileOffset(FTOL_THUNK) + 6);
const FTOL_SLOT = ftolBytes[0] === 0xff && ftolBytes[1] === 0x25 ? ftolBytes.readUInt32LE(2) : 0;
const ftolImport = FTOL_SLOT ? importedNameAt(FTOL_SLOT) : null;
if (!ftolImport || ftolImport.name !== '_ftol') {
  failures.push(`${hex(FTOL_THUNK)}: not a JMP through an IAT slot naming _ftol `
    + `(bytes ${ftolBytes.toString('hex')}, resolved ${JSON.stringify(ftolImport)})`);
}

// ---- the callee: FUN_004114b4 ----------------------------------------------
const ARGS = [
  { slot: '0x8', reg: 'EDI', va: 0x004114b9, role: 'dest', note: 'destination framebuffer base' },
  { slot: '0xc', reg: 'EAX', va: 0x004114bc, role: 'x1', note: 'left column, inclusive' },
  { slot: '0x10', reg: 'EBX', va: 0x004114bf, role: 'y1', note: 'top row, inclusive' },
  { slot: '0x14', reg: 'ECX', va: 0x004114c2, role: 'x2', note: 'right column, EXCLUSIVE' },
  { slot: '0x18', reg: 'EDX', va: 0x004114c5, role: 'y2', note: 'bottom row, EXCLUSIVE' },
  { slot: '0x1c', reg: 'ESI', va: 0x004114c8, role: 'table', note: '0x2400-byte colour table' },
];
const signature = ARGS.map((a) => ({
  ...assertSite(a.va, 'MOV', `${a.reg},dword ptr [EBP + ${a.slot}]`, `argument ${a.role}`),
  argument: a.role,
  stack: `EBP+${a.slot}`,
  register: a.reg,
  meaning: a.note,
}));
signature.push(assertSite(0x004114cc, 'MOV', 'EBP,ESI',
  'the table pointer becomes the index base for every lookup'));

const CLAMPS = [
  {
    role: 'x1', reg: 'EAX', cmp: 0x004114ce, bound: '0x0', jcc: 'JGE', target: 0x004114d8,
    set: 0x004114d3, value: 0,
    why: 'x1 is raised to 0. Correct guard, correct axis.',
  },
  {
    role: 'y1', reg: 'EBX', cmp: 0x004114d8, bound: sab === 'clamp' ? '0xc7' : '0x13f',
    jcc: 'JLE', target: 0x004114e5, set: 0x004114e0, value: sab === 'clamp' ? 199 : 319,
    why: 'y1 is LOWERED to 319 — the X maximum, on the Y axis, on the wrong side.',
  },
  {
    role: 'x2', reg: 'ECX', cmp: 0x004114e5, bound: '0x0', jcc: 'JGE', target: 0x004114ef,
    set: 0x004114ea, value: 0,
    why: 'x2 is raised to 0, never lowered to 319.',
  },
  {
    role: 'y2', reg: 'EDX', cmp: 0x004114ef, bound: '0xc7', jcc: 'JLE', target: 0x004114fc,
    set: 0x004114f7, value: 199,
    why: 'y2 is lowered to 199. Correct guard, correct axis.',
  },
];
const clamps = CLAMPS.map((c) => {
  assertSite(c.cmp, 'CMP', `${c.reg},${c.bound}`, `${c.role} clamp test`);
  assertSite(c.set, 'MOV', `${c.reg},${c.bound === '0x0' ? '0x0' : c.bound}`,
    `${c.role} clamp assignment`);
  return {
    argument: c.role, testAt: hex(c.cmp), assignAt: hex(c.set),
    condition: `${c.jcc} ${hex(c.target)}`, clampedTo: c.value,
    direction: c.jcc === 'JGE' ? 'raise to the bound' : 'lower to the bound',
    note: c.why,
  };
});
const spans = [
  assertSite(0x004114fc, 'SUB', 'ECX,EAX', 'columns = x2 - x1, AFTER clamping'),
  assertSite(0x004114fe, 'MOV', 'dword ptr [0x0041e7f8],ECX', 'the column count global'),
  assertSite(0x00411504, 'SUB', 'EDX,EBX', 'rows = y2 - y1, AFTER clamping'),
  assertSite(0x00411506, 'MOV', 'dword ptr [0x0041e7fc],EDX', 'the row count global'),
  assertSite(0x0041151b, 'MOV', 'EDX,dword ptr [0x0041e7fc]', 'the row counter is copied'),
  assertSite(0x00411521, 'MOV', 'dword ptr [0x0041e800],EDX', 'into its own countdown global'),
];
const address = [
  assertSite(0x0041150c, 'SHL', 'EBX,0x6', 'y1 * 64'),
  assertSite(0x0041150f, 'ADD', 'EAX,EBX', 'x1 + y1*64'),
  assertSite(0x00411511, 'SHL', 'EBX,0x2', 'y1 * 256'),
  assertSite(0x00411514, 'ADD', 'EAX,EBX', 'x1 + y1*320'),
  assertSite(0x00411516, 'SHL', 'EAX,0x2', 'four bytes per pixel'),
  assertSite(0x00411519, 'ADD', 'EDI,EAX', 'EDI = dest + (x1 + y1*320)*4'),
];
const loop = [
  assertSite(0x0041152d, 'MOV', 'ESI,dword ptr [0x0041e7f8]', 'the column count is reloaded per row'),
  assertSite(0x00411594, 'ADD', 'EDI,0x4', 'one pixel forward'),
  assertSite(0x00411597, 'DEC', 'ESI', 'the column countdown'),
  assertSite(0x00411598, 'JNZ', '0x00411533',
    'DO-WHILE: a zero column count wraps to 0xffffffff, it does not draw nothing'),
  assertSite(0x0041159a, 'MOV', 'EAX,[0x0041e7f8]', 'rewind by the column count'),
  assertSite(0x0041159f, 'SHL', 'EAX,0x2', 'in bytes'),
  assertSite(0x004115a2, 'SUB', 'EDI,EAX', 'back to the left edge'),
  assertSite(0x004115a4, 'ADD', 'EDI,0x500', 'one row down: 320 pixels * 4 bytes'),
  assertSite(0x004115aa, 'DEC', 'dword ptr [0x0041e800]', 'the row countdown'),
  assertSite(0x004115b0, 'JNZ', '0x0041152d',
    'DO-WHILE: a zero row count wraps too. There is no rejection test in this routine.'),
];
const fetch = [
  assertSite(0x00411533, 'MOV', 'EAX,dword ptr [EDI]', 'the whole destination pixel, once'),
  assertSite(0x00411535, 'MOV', 'BL,AL', 'byte 0 (blue) indexes with EBX'),
  assertSite(0x00411537, 'MOV', 'CL,AH', 'byte 1 (green) indexes with ECX'),
  assertSite(0x00411539, 'ROR', 'EAX,0x8', 'bring byte 2 into AH'),
  assertSite(0x0041153c, 'MOV', 'DL,AH', 'byte 2 (red) indexes with EDX'),
];

// ---- the 3x3 column layout, DERIVED from the body --------------------------
// All three source bytes are captured before any write, so there is no
// read-after-write hazard and the transform is a pure function of the pixel.
const INDEX_REG = { EBX: 0, ECX: 1, EDX: 2 };      // blue, green, red
const BIAS_SITES = [0x00411553, 0x0041156d + 0x03, 0x0041158b + 0x03];
const matrixRows = [];
{
  const body = ordered.filter(([va]) => va >= 0x00411533 && va <= 0x00411598);
  let terms = [];
  for (const [va, { mn, ops }] of body) {
    let m = /^EAX,dword ptr \[EBP \+ (E[A-Z]X)\*0x4(?: \+ 0x([0-9a-f]+))?\]$/.exec(ops);
    if ((mn === 'MOV' || mn === 'ADD') && m) {
      const disp = m[2] ? parseInt(m[2], 16) : 0;
      if (mn === 'MOV') terms = [];
      terms.push({ site: hex(va), inputByte: INDEX_REG[m[1]], column: disp / 0x400, displacement: hex(disp, 4) });
      continue;
    }
    if (mn === 'SHR' && ops === 'EAX,0x18') { terms.shr = true; continue; }
    m = /^byte ptr \[EDI(?: \+ 0x([0-9a-f]+))?\],AL$/.exec(ops);
    if (mn === 'MOV' && m) {
      matrixRows.push({ outputByte: m[1] ? parseInt(m[1], 16) : 0, storeAt: hex(va), terms: terms.slice() });
      terms = [];
    }
  }
}
if (matrixRows.length !== 3) {
  failures.push(`expected three output bytes, derived ${matrixRows.length}`);
}
const derivedMatrix = matrixRows.map((r) => r.terms.map((t) => t.column));
const EXPECT_MATRIX = sab === 'column'
  ? [[0, 1, 2], [3, 4, 5], [6, 7, 7]]
  : [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
if (JSON.stringify(derivedMatrix) !== JSON.stringify(EXPECT_MATRIX)) {
  failures.push(`column layout: expected ${JSON.stringify(EXPECT_MATRIX)}, `
    + `derived ${JSON.stringify(derivedMatrix)}`);
}
for (const r of matrixRows) {
  if (r.terms.length !== 3) failures.push(`${r.storeAt}: ${r.terms.length} terms, expected 3`);
  if (r.terms.map((t) => t.inputByte).join(',') !== '0,1,2') {
    failures.push(`${r.storeAt}: input bytes ${r.terms.map((t) => t.inputByte)} out of order`);
  }
}
const BIAS = sab === 'bias' ? '0x71' : '0x70';
const combine = [
  assertSite(0x00411550, 'SHR', 'EAX,0x18',
    'UNSIGNED shift: a negative sum becomes a large positive index, it does not sign-extend'),
  assertSite(0x00411553, 'ADD', `EAX,${BIAS}`, 'the constant bias, 112'),
  assertSite(0x0041156d, 'SHR', 'EAX,0x18', 'output byte 1'),
  assertSite(0x00411570, 'ADD', `EAX,${BIAS}`, 'the same bias'),
  assertSite(0x0041158b, 'SHR', 'EAX,0x18', 'output byte 2'),
  assertSite(0x0041158e, 'ADD', `EAX,${BIAS}`, 'the same bias'),
];
void BIAS_SITES;

// ---- the table builder: FUN_00404d20, columns DERIVED ----------------------
const builder = [
  assertSite(0x004013c5, 'PUSH', '0x2400', 'nine columns of 256 int32'),
  assertSite(0x004013ce, 'CALL', '0x00407030', 'operator new, through its jump thunk'),
  assertSite(0x004013d4, 'MOV', 'dword ptr [ESP + 0x68],EAX', 'the pointer goes to a root frame slot'),
  assertSite(0x004013d8, 'CALL', '0x00404d20', 'and the block is filled immediately'),
  assertSite(0x00404d2d, 'LEA', 'ESI,[EAX + 0x800]', 'the walking pointer starts at base + 0x800'),
  assertSite(0x00404d33, 'FILD', 'dword ptr [ESP + 0x8]', 'i, as an integer, once per iteration'),
  assertSite(0x00404ddc, 'INC', 'EDI', 'i += 1'),
  assertSite(0x00404ddd, 'ADD', 'ESI,0x4', 'one int32 per column per iteration'),
  assertSite(0x00404de0, 'CMP', 'EDI,0x100', '256 entries per column'),
  assertSite(0x00404dea, 'JL', '0x00404d33', 'the fill loop'),
];
const columns = [];
{
  let pendingConst = null;
  let eaxConst = null;
  for (const [va, { mn, ops }] of ordered) {
    if (va < 0x00404d20 || va > 0x00404df3) continue;
    let m = /^double ptr \[(0x[0-9a-f]+)\]$/.exec(ops);
    if (mn === 'FMUL' && m) { pendingConst = m[1]; continue; }
    if (mn === 'CALL' && ops === hex(FTOL_THUNK)) { eaxConst = pendingConst; continue; }
    m = /^dword ptr \[ESI(?: \+ 0x([0-9a-f]+))?\],EAX$/.exec(ops);
    if (mn === 'MOV' && m) {
      const raw = m[1] ? parseInt(m[1], 16) : 0;
      const disp = raw >= 0x80000000 ? raw - 0x100000000 : raw;
      columns.push({
        column: (disp + 0x800) / 0x400,
        storeAt: hex(va),
        storeDisplacement: `ESI${disp < 0 ? '-' : '+'}0x${Math.abs(disp).toString(16)}`,
        baseOffset: hex(disp + 0x800, 4),
        constant: eaxConst,
        value: eaxConst === null ? null : readF64(parseInt(eaxConst, 16)),
      });
      eaxConst = null;
    }
  }
}
if (columns.length !== 9) failures.push(`expected nine table columns, derived ${columns.length}`);
columns.sort((a, b) => a.column - b.column);
for (let k = 0; k < columns.length; k += 1) {
  if (columns[k].column !== k) failures.push(`column ${k}: derived index ${columns[k].column}`);
  const want = hex(0x0041d3b0 - 8 * k);
  if (columns[k].constant !== want) {
    failures.push(`column ${k}: expected the double at ${want}, derived ${columns[k].constant}`);
  }
}
// PAIRING: every column derived from the builder must be read by the body, and
// every column the body reads must be built. An unpaired column is where the
// defect would live, so it fails rather than being dropped.
{
  const built = new Set(columns.map((c) => c.column));
  const read = new Set(derivedMatrix.flat());
  for (const k of built) if (!read.has(k)) failures.push(`column ${k} is built but never read`);
  for (const k of read) if (!built.has(k)) failures.push(`column ${k} is read but never built`);
}
// The pinned constant table must agree with the PE. Two independent readings of
// the same nine doubles.
{
  const pinned = JSON.parse(readFileSync(resolve(here, 'pipeline-evidence.json'), 'utf8')).constants;
  for (const c of columns) {
    const rec = pinned.find((k) => k.address === c.constant);
    if (!rec) failures.push(`${c.constant}: not in the pinned constant table`);
    else if (rec.value !== c.value) {
      failures.push(`${c.constant}: pinned as ${rec.value}, the PE reads ${c.value}`);
    }
  }
}

// ---- re-derive the table, and settle truncation and precision --------------
// trunc(i*c) is computed twice: once as a rounded double product and once
// EXACTLY, over the dyadic rational the double is, so the x87 precision-control
// setting is answered by measurement instead of assumed.
function exactTrunc(i, c) {
  const buf = Buffer.alloc(8);
  buf.writeDoubleLE(c);
  const bits = buf.readBigUInt64LE();
  const sign = (bits >> 63n) & 1n;
  const be = Number((bits >> 52n) & 0x7ffn);
  const frac = bits & ((1n << 52n) - 1n);
  const m = be === 0 ? frac : frac | (1n << 52n);
  const e = be === 0 ? -1074 : be - 1075;
  const num = m * BigInt(i);
  const v = e >= 0 ? num << BigInt(e) : num >> BigInt(-e);
  return sign ? -v : v;
}
const ROUND_TO_NEAREST = sab === 'ftol';
const table = new Int32Array(9 * 256);
// Which entries are the 236 whose exact product overflows int32 and is kept
// modulo 2^32. Recorded per entry, not only counted, so the replay arm below
// can report how many of them the captured frame actually READS -- the
// difference between "the wrap is proven" and "the wrap is exercised".
const wrappedAt = new Uint8Array(9 * 256);
let precisionDifferences = 0;
let wrappedEntries = 0;
let flooringWouldDiffer = 0;
for (let k = 0; k < 9; k += 1) {
  const c = readF64(0x0041d3b0 - 8 * k);
  for (let i = 0; i < 256; i += 1) {
    const exact = exactTrunc(i, c);
    if (BigInt(Math.trunc(i * c)) !== exact) precisionDifferences += 1;
    if (BigInt.asIntN(32, exact) !== exact) { wrappedEntries += 1; wrappedAt[k * 256 + i] = 1; }
    if (Math.floor(i * c) !== Math.trunc(i * c)) flooringWouldDiffer += 1;
    const v = ROUND_TO_NEAREST ? BigInt(Math.round(i * c)) : exact;
    table[k * 256 + i] = Number(BigInt.asIntN(32, v));
  }
}
if (precisionDifferences !== 0) {
  failures.push(`${precisionDifferences} table entries depend on the x87 precision-control `
    + 'setting; the double-rounded product and the exact product disagree');
}
const tableBytes = Buffer.from(table.buffer, table.byteOffset, table.byteLength);

// The per-pixel transform, as the body performs it.
function applyPixel(b, g, r) {
  const out = [];
  for (let c = 0; c < 3; c += 1) {
    const sum = (table[derivedMatrix[c][0] * 256 + b]
      + table[derivedMatrix[c][1] * 256 + g]
      + table[derivedMatrix[c][2] * 256 + r]) | 0;
    out.push(((sum >>> 24) + 0x70) & 0xff);
  }
  return out;
}

// ---- the two call sites, derived by abstract interpretation ----------------
const GLOBAL = {
  '0x0041f190': 'T',
  '0x0041f1d4': 'order',
  '0x0041f1c4': 'primaryFramebuffer',
  '0x0041f1a0': 'cue',
};
const num = (v) => (Number.isInteger(v) ? String(v) : String(v));
const linear = (a, b) => {
  if (a === 0) return String(b);
  const head = a === 1 ? 'order' : `order*${a}`;
  return b === 0 ? head : `${head} + ${b}`;
};
function deriveSite(from, to, callVa) {
  let st = [];                       // x87 stack, ST0 first
  const reg = new Map();             // integer registers -> {a,b} linear in `order`
  const slot = new Map();            // ESP-relative locals -> the same
  const sym = new Map();             // integer registers -> a symbol string
  const pending = [];
  let guard = null;
  for (const [va, { mn, ops }] of ordered) {
    if (va < from || va > to) continue;
    let m;
    if (mn === 'FLD' && (m = /^(?:double|float) ptr \[(0x[0-9a-f]+)\]$/.exec(ops))) {
      const g = GLOBAL[m[1]];
      st.unshift(g ?? String(ops.startsWith('float') ? readF32(parseInt(m[1], 16)) : readF64(parseInt(m[1], 16))));
      continue;
    }
    if (mn === 'FLD' && (m = /^ST(\d)$/.exec(ops))) { st.unshift(st[Number(m[1])]); continue; }
    if (mn === 'FILD' && (m = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\]$/.exec(ops))) {
      const v = slot.get(parseInt(m[1], 16));
      st.unshift(v ? linear(v.a, v.b) : null);
      continue;
    }
    if (mn === 'FSIN') { st[0] = `sin(${st[0]})`; continue; }
    if (mn === 'FADD' && ops === 'ST0,ST0') { st[0] = `(${st[0]} + ${st[0]})`; continue; }
    if (mn === 'FADD' && (m = /^ST0,ST(\d)$/.exec(ops))) { st[0] = `(${st[0]} + ${st[Number(m[1])]})`; continue; }
    if (mn === 'FSUB' && (m = /^ST0,ST(\d)$/.exec(ops))) { st[0] = `(${st[0]} - ${st[Number(m[1])]})`; continue; }
    if ((mn === 'FADD' || mn === 'FSUB' || mn === 'FMUL')
      && (m = /^(double|float) ptr \[(0x[0-9a-f]+)\]$/.exec(ops))) {
      const va2 = parseInt(m[2], 16);
      const k = num(m[1] === 'float' ? readF32(va2) : readF64(va2));
      const op = mn === 'FADD' ? '+' : mn === 'FSUB' ? '-' : '*';
      st[0] = `(${st[0]} ${op} ${k})`;
      continue;
    }
    if (mn === 'FSTP' && ops === 'ST0') { st.shift(); continue; }
    if (mn === 'CALL' && ops === hex(FTOL_THUNK)) { sym.set('EAX', `trunc(${st.shift()})`); continue; }
    if (mn === 'MOV' && (m = /^(E[A-Z][A-Z]),dword ptr \[(0x[0-9a-f]+)\]$/.exec(ops))) {
      const g = GLOBAL[m[2]];
      sym.set(m[1], g ?? m[2]);
      reg.set(m[1], g === 'order' ? { a: 1, b: 0 } : null);
      continue;
    }
    if (mn === 'MOV' && (m = /^(E[A-Z][A-Z]),dword ptr \[ESP \+ 0x([0-9a-f]+)\]$/.exec(ops))) {
      sym.set(m[1], `frameSlot[ESP+0x${m[2]}]`);
      continue;
    }
    if (mn === 'MOV' && (m = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\],(E[A-Z][A-Z])$/.exec(ops))) {
      slot.set(parseInt(m[1], 16), reg.get(m[2]) ?? null);
      continue;
    }
    if (mn === 'LEA' && (m = /^(E[A-Z][A-Z]),\[(E[A-Z][A-Z])(?: \+ (E[A-Z][A-Z])\*0x(\d))?(?: \+ 0x([0-9a-f]+))?\]$/.exec(ops))) {
      const base = reg.get(m[2]);
      const idx = m[3] ? reg.get(m[3]) : { a: 0, b: 0 };
      const scale = m[4] ? Number(m[4]) : 0;
      const disp = m[5] ? parseInt(m[5], 16) : 0;
      reg.set(m[1], base && idx
        ? { a: base.a + idx.a * scale, b: base.b + idx.b * scale + disp }
        : null);
      continue;
    }
    if (mn === 'SHL' && (m = /^(E[A-Z][A-Z]),0x([0-9a-f]+)$/.exec(ops))) {
      const v = reg.get(m[1]);
      reg.set(m[1], v ? { a: v.a * (1 << parseInt(m[2], 16)), b: v.b * (1 << parseInt(m[2], 16)) } : null);
      continue;
    }
    if (mn === 'PUSH' && /^E[A-Z][A-Z]$/.test(ops)) { pending.push(sym.get(ops) ?? null); continue; }
    if (mn === 'TEST' && (m = /^AL,0x([0-9a-f]+)$/.exec(ops))) {
      guard = { testAt: hex(va), bit: `0x${m[1]}`, of: 'the synchro byte at 0x0041f1a0' };
      continue;
    }
    if (mn === 'JZ' && guard && !guard.skipTo) { guard.skipTo = ops; guard.branchAt = hex(va); continue; }
    if (mn === 'CALL' && ops === '0x004114b4') {
      if (va !== callVa) failures.push(`unexpected FUN_004114b4 call at ${hex(va)}`);
      const a = pending.slice(-6).reverse();
      return { guard, dest: a[0], x1: a[1], y1: a[2], x2: a[3], y2: a[4], table: a[5], stackDepthAtCall: st.length };
    }
  }
  failures.push(`no FUN_004114b4 call derived in ${hex(from)}..${hex(to)}`);
  return null;
}
// THE ASYMMETRIC x87 OPS OF THE TWO CALLERS, ASSERTED BY MNEMONIC.
// Four subtractions decide the sign of two of the four coordinates at each
// site. FSUB ST0,ST1 is ST(0) - ST(1); FSUBR would be ST(1) - ST(0) and the
// rectangle would travel the other way. Both of nowhere's shipped visual bugs
// were exactly one reversed x87 op, so these are named rather than inferred
// from the derived expression alone.
const x87 = [
  assertSite(0x004029eb, 'FSUB', 'ST0,ST1', 'Section 04 y1: NOT reversed, 100.0 - b'),
  assertSite(0x00402a09, sab === 'fsubr' ? 'FSUBR' : 'FSUB', 'ST0,ST1',
    'Section 04 x1: NOT reversed, order*10 - a'),
  assertSite(0x00402e40, 'FSUB', 'ST0,ST1', 'Section 05 y1: NOT reversed, 20.0 - b'),
  assertSite(0x00402e50, 'FSUB', 'ST0,ST1', 'Section 05 x1: NOT reversed, 20.0 - a'),
  assertSite(0x00402995, 'FADD', 'ST0,ST0', 'a is sin(T+T), symmetric'),
  assertSite(0x004029de, 'FADD', 'ST0,ST2', 'Section 04 x2 adds a, symmetric'),
  assertSite(0x00402df8, 'FADD', 'ST0,ST0', 'a is sin(T+T), symmetric'),
];
// NO f32 BOUNDARY ON THE COORDINATES. The sine chain never leaves the register:
// there is no FST/FSTP to memory anywhere between the clock load and _ftol, so
// nothing is rounded to float32 and nothing is rounded to double either. A port
// that stores an intermediate to Math.fround computes different pixels at the
// truncation boundary.
{
  const stores = ordered.filter(([va, i]) => (
    ((va >= 0x0040298f && va <= 0x00402a1a) || (va >= 0x00402df2 && va <= 0x00402e62))
    && (i.mn === 'FST' || i.mn === 'FSTP') && /ptr \[/.test(i.ops)));
  if (stores.length !== 0) {
    failures.push(`${stores.length} x87 memory stores inside the caller windows: `
      + stores.map(([va, i]) => `${hex(va)} ${i.mn} ${i.ops}`).join(', '));
  }
}
const site04 = deriveSite(0x0040298f, 0x00402a1a, 0x00402a1a);
const site05 = deriveSite(0x00402df2, 0x00402e62, 0x00402e62);
const EXPECT_SITES = {
  '0x00402a1a': {
    dest: 'primaryFramebuffer',
    x1: 'trunc((order*10 - (sin((T + T)) * 7)))',
    y1: 'trunc((100 - (sin((T * 1.3)) * 7)))',
    x2: 'trunc((order*10 + 60 + (sin((T + T)) * 7)))',
    y2: 'trunc(((sin((T * 1.3)) * 7) + 160))',
    table: 'frameSlot[ESP+0x58]',
  },
  '0x00402e62': {
    dest: 'primaryFramebuffer',
    x1: sab === 'caller'
      ? 'trunc((20 - (sin((T * 1.3)) * 7)))'
      : 'trunc((20 - (sin((T + T)) * 7)))',
    y1: 'trunc((20 - (sin((T * 1.3)) * 7)))',
    x2: 'trunc(((sin((T + T)) * 7) + 300))',
    y2: 'trunc(((sin((T * 1.3)) * 7) + 40))',
    table: 'frameSlot[ESP+0x58]',
  },
};
const callers = [
  { site: '0x00402a1a', section: '04', derived: site04 },
  { site: '0x00402e62', section: '05', derived: site05 },
].map(({ site, section, derived }) => {
  const want = EXPECT_SITES[site];
  if (derived) {
    for (const k of Object.keys(want)) {
      if (derived[k] !== want[k]) {
        failures.push(`${site}: argument ${k}: expected "${want[k]}", derived "${derived[k]}"`);
      }
    }
    if (derived.stackDepthAtCall !== 0) {
      failures.push(`${site}: the x87 stack is ${derived.stackDepthAtCall} deep at the call`);
    }
    if (!derived.guard || derived.guard.bit !== '0x10') {
      failures.push(`${site}: the cue guard is ${JSON.stringify(derived.guard)}`);
    }
  }
  return { site, section, ...(derived ?? {}) };
});

// ---- the table pointer's provenance, by ESP tracking over the whole root ----
// Ghidra merges the slot with a later Section 06 local, and it is right to: the
// slot IS reused. That matters, so it is derived rather than dismissed.
const frameSlot = (() => {
  const rootFrom = 0x00401170;
  const rootTo = 0x00404a76;
  let esp = 0;
  const hits = [];
  for (const [va, { mn, ops }] of ordered) {
    if (va < rootFrom || va > rootTo) continue;
    const m = /\[ESP \+ 0x([0-9a-f]+)\]/.exec(ops);
    if (m && parseInt(m[1], 16) - esp === 52) {
      hits.push({ site: hex(va), instruction: `${mn} ${ops}`, espDelta: esp });
    }
    if (mn === 'PUSH') esp += 4;
    else if (mn === 'POP') esp -= 4;
    else {
      const a = /^ESP,0x([0-9a-f]+)$/.exec(ops);
      if (a && mn === 'ADD') esp -= parseInt(a[1], 16);
      if (a && mn === 'SUB') esp += parseInt(a[1], 16);
    }
  }
  return hits;
})();
{
  const sites = frameSlot.map((h) => h.site);
  for (const need of ['0x004013d4', '0x004029b7', '0x00402e1a', '0x0040316e']) {
    if (!sites.includes(need)) failures.push(`frame slot 52: ${need} did not resolve to it`);
  }
}

// ---- the runtime dump ------------------------------------------------------
const unresolved = [];
let runtime = null;
const runPath = resolve(runtimeDir, 'run.json');
if (!existsSync(runPath)) {
  unresolved.push({
    what: 'the generated 0x2400 table and the per-pixel result are re-derived, not measured',
    why: '`_ftol` truncation, the x87 precision-control setting and the 32-bit wrap of the '
      + '236 products above 2^31 are all read off the CRT contract rather than off the process',
    nextProbe: 'sh productions/zilog/work/oracle/dump-rect.sh productions/zilog/work/re/runtime/rect',
  });
} else {
  const run = JSON.parse(readFileSync(runPath, 'utf8'));
  const rd = (n) => readFileSync(resolve(runtimeDir, n));
  const dumped = rd('rect-table.u32');
  const layoutRaw = rd('rect-layout.u32');
  const layout = Array.from({ length: layoutRaw.length / 4 }, (_, i) => layoutRaw.readUInt32LE(i * 4));
  const callsRaw = rd('rect-calls.u32');
  const before = rd('rect-before.bgra');
  const after = rd('rect-after.bgra');

  let tableMismatches = 0;
  for (let i = 0; i < 9 * 256; i += 1) {
    if (dumped.readInt32LE(i * 4) !== table[i]) tableMismatches += 1;
  }
  if (tableMismatches !== 0) {
    failures.push(`${tableMismatches} of 2304 re-derived table entries disagree with the runtime dump`);
  }
  // How wrong the two rival readings would be, measured on the same dump.
  let flooringMismatches = 0;
  let saturatingMismatches = 0;
  for (let k = 0; k < 9; k += 1) {
    const c = readF64(0x0041d3b0 - 8 * k);
    for (let i = 0; i < 256; i += 1) {
      const got = dumped.readInt32LE((k * 256 + i) * 4);
      if (Number(BigInt.asIntN(32, BigInt(Math.floor(i * c)))) !== got) flooringMismatches += 1;
      const sat = Math.max(-2147483648, Math.min(2147483647, Math.trunc(i * c)));
      if (sat !== got) saturatingMismatches += 1;
    }
  }

  const fields = layout[2];
  const logged = layout[0];
  const calls = [];
  for (let i = 0; i < logged; i += 1) {
    const o = i * fields * 4;
    const s = (n) => callsRaw.readInt32LE(o + n * 4);
    const u = (n) => callsRaw.readUInt32LE(o + n * 4);
    calls.push({
      site: u(0), x1: s(1), y1: s(2), x2: s(3), y2: s(4),
      order: s(5), row: s(6), cue: u(7), fbIsPrimary: u(8), tableNonNull: u(9),
      frame: u(10), fmodMs: u(11),
    });
  }
  // Every intercepted call must satisfy the static claim: cue bit set, primary
  // framebuffer, positive half-open spans, and the section's order window.
  // The section windows from PIPELINE.md are [start, end). A call at `end`
  // itself is not a violation and is counted separately: the section loop tests
  // the order it sampled on the PREVIOUS frame, so each section's last frame
  // runs with the next section's order already in 0x0041f1d4. Measured, not
  // assumed — see boundaryOvershootCalls below.
  const WINDOW = [[19, 23], [23, 27]];
  let cueViolations = 0; let windowViolations = 0; let spanViolations = 0; let fbViolations = 0;
  let boundaryOvershootCalls = 0;
  for (const c of calls) {
    if (!(c.cue & 0x10)) cueViolations += 1;
    const w = WINDOW[c.site];
    if (c.order === w[1]) boundaryOvershootCalls += 1;
    else if (!(c.order >= w[0] && c.order < w[1])) windowViolations += 1;
    if (!(c.x2 > c.x1 && c.y2 > c.y1)) spanViolations += 1;
    if (!c.fbIsPrimary || !c.tableNonNull) fbViolations += 1;
  }
  if (cueViolations) failures.push(`${cueViolations} logged calls without cue bit 0x10`);
  if (spanViolations) failures.push(`${spanViolations} logged calls with a non-positive span`);
  if (fbViolations) failures.push(`${fbViolations} logged calls not on the primary framebuffer`);
  if (windowViolations) failures.push(`${windowViolations} logged calls outside their section's orders`);

  // The coordinate expressions, as INTERVAL constraints. The section base that
  // turns fmodMs into T is not logged, so the two sines are solved for instead:
  // each pair of coordinates must admit the same sine value, inside +/-7.
  const AMPL = readF32(0x0041d2c8);
  const solve = (lo, hi) => (lo <= hi ? [lo, hi] : null);
  let coordinateViolations = 0;
  for (const c of calls) {
    // x1 = trunc(k - A), x2 = trunc(k + w + A) with k, w the site's constants.
    const K = c.site === 0 ? c.order * 10 : 20;
    const W = c.site === 0 ? 60 : 280;
    const KY = c.site === 0 ? 100 : 20;
    const WY = c.site === 0 ? 60 : 20;
    const aFromX1 = [K - c.x1 - 1, K - c.x1];
    const aFromX2 = [c.x2 - K - W, c.x2 - K - W + 1];
    const bFromY1 = [KY - c.y1 - 1, KY - c.y1];
    const bFromY2 = [c.y2 - KY - WY, c.y2 - KY - WY + 1];
    const a = solve(Math.max(aFromX1[0], aFromX2[0], -AMPL), Math.min(aFromX1[1], aFromX2[1], AMPL));
    const b = solve(Math.max(bFromY1[0], bFromY2[0], -AMPL), Math.min(bFromY2[1], bFromY1[1], AMPL));
    if (!a || !b) coordinateViolations += 1;
  }
  if (coordinateViolations) {
    failures.push(`${coordinateViolations} of ${calls.length} logged tuples admit no sine value `
      + `in [-${AMPL}, ${AMPL}] consistent with the derived expressions`);
  }

  // Replay the whole routine on the captured before-frame and compare BYTES.
  const pair = calls[0];
  const replay = Buffer.from(before);
  // Every table read the replay performs, classified: a read of one of the 236
  // wrapped entries is the only kind of read that can tell this table apart
  // from a saturating one.
  const wrappedRead = new Set();
  let wrappedReads = 0;
  let tableReads = 0;
  const noteReads = (b0, g0, r0) => {
    for (let c = 0; c < 3; c += 1) {
      for (const [column, value] of [
        [derivedMatrix[c][0], b0], [derivedMatrix[c][1], g0], [derivedMatrix[c][2], r0],
      ]) {
        const at = column * 256 + value;
        tableReads += 1;
        if (wrappedAt[at]) { wrappedReads += 1; wrappedRead.add(at); }
      }
    }
  };
  {
    let x1 = Math.max(pair.x1, 0);
    let y1 = Math.min(pair.y1, 319);
    let x2 = Math.max(pair.x2, 0);
    let y2 = Math.min(pair.y2, 199);
    const cols = x2 - x1;
    const rows = y2 - y1;
    for (let ry = 0; ry < rows; ry += 1) {
      for (let rx = 0; rx < cols; rx += 1) {
        const p = ((y1 + ry) * 320 + (x1 + rx)) * 4;
        noteReads(replay[p], replay[p + 1], replay[p + 2]);
        const [b, g, r] = applyPixel(replay[p], replay[p + 1], replay[p + 2]);
        replay[p] = b; replay[p + 1] = g; replay[p + 2] = r;
      }
    }
  }
  let frameMismatches = 0;
  let outsideChanged = 0;
  for (let i = 0; i < after.length; i += 1) {
    if (replay[i] !== after[i]) frameMismatches += 1;
    if (before[i] !== after[i]) {
      const px = (i >> 2) % 320;
      const py = (i >> 2) / 320 | 0;
      if (!(px >= pair.x1 && px < pair.x2 && py >= pair.y1 && py < pair.y2)) outsideChanged += 1;
    }
  }
  if (frameMismatches !== 0) {
    failures.push(`${frameMismatches} of ${after.length} bytes differ between the replayed `
      + 'rectangle and the runtime after-frame');
  }
  if (outsideChanged !== 0) {
    failures.push(`${outsideChanged} bytes outside the rectangle changed in the runtime dump`);
  }
  let changedInside = 0;
  for (let i = 0; i < after.length; i += 1) if (before[i] !== after[i]) changedInside += 1;

  runtime = {
    run: 'productions/zilog/work/re/runtime/rect/run.json',
    exeSha256: run.exeSha256,
    tableSha256: run.tableSha256,
    patchedCallSites: run.patchedCallSites,
    loggedCalls: logged,
    totalCalls: layout[1],
    overflow: layout[3],
    section04Calls: layout[4],
    section05Calls: layout[5],
    pairCapturedAtSite: layout[10] === 1 ? '0x00402a1a' : '0x00402e62',
    pairArguments: { x1: pair.x1, y1: pair.y1, x2: pair.x2, y2: pair.y2, order: pair.order, row: pair.row, cue: pair.cue },
    tableMismatches,
    tableEntriesWrapped: wrappedEntries,
    tableEntriesWhereFlooringWouldDiffer: flooringWouldDiffer,
    mismatchedIfFloored: flooringMismatches,
    mismatchedIfSaturated: saturatingMismatches,
    replayMismatchedBytes: frameMismatches,
    replayTableReads: tableReads,
    replayWrappedEntryReads: wrappedReads,
    replayDistinctWrappedEntries: wrappedRead.size,
    replayWrapNote: 'the before/after pair does not exercise the wrap: of the table reads the '
      + 'replay performs, this many land on one of the entries above 2^31. The wrap is proven '
      + 'at TABLE level -- bit for bit against the 2,304 entries the intercepted CALL passed, '
      + 'against 236 mismatches for a saturating derivation -- and NOT at pixel level on this '
      + 'frame, where a saturating table would replay identically. The frame arm proves the '
      + 'address arithmetic, the clamps, the span and the in-place byte transform.',
    bytesChangedByTheCall: changedInside,
    bytesChangedOutsideTheRectangle: outsideChanged,
    cueViolations,
    windowViolations,
    boundaryOvershootCalls,
    boundaryOvershootNote: 'Section 04 issues its cue-0x10 pass on one frame at order 23, the '
      + 'order Section 05 starts on. The section loop tests the order sampled on the previous '
      + 'frame, so each section runs one frame past its window. A port that dispatches strictly '
      + 'on order < 23 drops that frame.',
    spanViolations,
    coordinateViolations,
    orderRange: [Math.min(...calls.map((c) => c.order)), Math.max(...calls.map((c) => c.order))],
  };
}
unresolved.push({
  what: 'whether either call site can ever produce a span that reaches a clamp',
  why: `the derived expressions give x in [10*order-${readF32(0x0041d2c8)}, `
    + `10*order+60+${readF32(0x0041d2c8)}] for Section 04 and y in [20-a, 40+a] for Section 05, `
    + 'so on the measured orders every clamp is inert — but that is a property of the '
    + 'orders that were sampled, not a proof over the whole show',
  nextProbe: 'raise ZRECT_MAX_CALLS and lower ZILOG_STEP_NUM to 50 in dump-rect.sh, then assert '
    + 'min/max of each coordinate against the clamp bounds over every row of orders 19-27',
});
unresolved.push({
  what: 'what the rectangle is FOR',
  why: 'the transform is recovered as arithmetic; the closed form it approximates is '
    + 'out[c] = c - 0.94*luma + 112, i.e. a chroma-only mid-grey pass, but that reading is '
    + 'inference from the coefficients and is not needed by, and must not enter, the port',
  nextProbe: 'compare the after-frame against the aligned reference capture once Section 04 renders',
});

if (failures.length) {
  console.error(`rect evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  function: { name: 'FUN_004114b4', range: ['0x004114b4', '0x004115b9'], bytes: 262 },
  callConvention: {
    convention: 'cdecl, six dword arguments, caller cleans (ADD ESP,0x18 at both sites)',
    signature: 'FUN_004114b4(dest, x1, y1, x2, y2, table)',
    preserves: 'PUSHAD/POPAD and ENTER/LEAVE: every register is restored',
    returns: 'nothing',
    arguments: signature,
  },
  clamps: {
    order: 'clamped BEFORE the spans are computed, so the spans are of the clamped rectangle',
    entries: clamps,
    rejection: 'NONE. Both loops are do-while; a zero or negative span wraps its counter.',
  },
  geometry: {
    spans, address,
    columns: 'x1 .. x2-1 inclusive (half-open)',
    rows: 'y1 .. y2-1 inclusive (half-open)',
    pitchBytes: 0x500,
    bytesPerPixel: 4,
    loop,
  },
  perPixel: {
    fetch,
    inputBytes: [
      { byte: 0, channel: 'blue', register: 'EBX' },
      { byte: 1, channel: 'green', register: 'ECX' },
      { byte: 2, channel: 'red', register: 'EDX' },
      { byte: 3, channel: 'padding', register: null, note: 'never read, never written' },
    ],
    matrix: matrixRows.map((r) => ({
      outputByte: r.outputByte,
      channel: ['blue', 'green', 'red'][r.outputByte],
      storeAt: r.storeAt,
      terms: r.terms,
    })),
    combine,
    formula: 'out[c] = (((col[3c][B] + col[3c+1][G] + col[3c+2][R]) | 0) >>> 24) + 0x70, '
      + 'kept modulo 256 by the byte store. The sum is 32-bit wrapping and the shift is UNSIGNED.',
    inPlace: 'the pixel is read once into EBX/ECX/EDX before any store, so the transform is a '
      + 'pure function of the original pixel',
  },
  table: {
    builder: 'FUN_00404d20',
    allocation: { site: '0x004013ce', bytes: 0x2400, through: 'operator new via the thunk at 0x00407030' },
    layout: '9 columns of 256 int32, column k at base + k*0x400',
    entry: 'column[k][i] = int32(trunc(i * c_k)), kept modulo 2^32',
    conversion: {
      thunk: hex(FTOL_THUNK),
      bytes: ftolBytes.toString('hex'),
      slot: hex(FTOL_SLOT),
      imports: ftolImport,
      semantics: 'truncate toward zero; the qword FISTP means a product above 2^31 wraps '
        + 'rather than becoming the integer indefinite',
    },
    sites: builder,
    columns,
    precision: {
      entriesWhoseExactAndDoubleRoundedProductsDiffer: precisionDifferences,
      note: 'zero, so the x87 precision-control setting cannot change any entry and a plain '
        + 'double multiply reproduces the column',
      entriesAbove2pow31: wrappedEntries,
      entriesWhereFlooringWouldDiffer: flooringWouldDiffer,
    },
    sha256: sha256(tableBytes),
  },
  callers,
  x87: {
    sites: x87,
    f32Boundaries: 'NONE. No FST or FSTP to memory occurs in either caller window, so the two '
      + 'sines and the four coordinate expressions stay in the x87 register from the clock '
      + 'load until _ftol truncates them. Nothing here is rounded to float32.',
    note: 'FMUL/FADD against a float ptr operand widens the memory operand, it does not '
      + 'narrow the register.',
  },
  tablePointerProvenance: {
    slot: 'root frame slot 52',
    derivedBy: 'ESP tracking across FUN_00401170',
    accesses: frameSlot,
    note: 'written once at 0x004013d4 with the 0x2400 allocation, read at both call sites, '
      + 'and REUSED by Section 06 at 0x0040316e. The pointer is only the table during '
      + 'Sections 04 and 05, which is all the show needs because orders only increase.',
  },
  clock: {
    T: { global: '0x0041f190', unit: 'rows', scope: 'SECTION-LOCAL', from: 'zilog.clock.t' },
    order: {
      global: '0x0041f1d4',
      from: 'FUN_004010a0 at 0x004010b4',
      note: 'the ORDER this record names is the global at 0x0041f1d4; the order and row '
        + 'columns of the logged tuples come from the stub\'s own FMOD tracker, which is a '
        + 'second reading of the same position and is not asserted to agree with it '
        + 'instruction for instruction. Nothing here rests on that agreement: the '
        + 'order-23 overshoot is pinned by the argument TUPLE the call carried '
        + '(x1 = 230, x2 = 289), not by the order column beside it.',
    },
    cue: {
      global: '0x0041f1a0',
      from: 'synchros[order*100 + row], a byte, zero-extended at 0x00401126',
      gate: 'bit 0x10',
    },
  },
  runtime,
  note: 'FUN_004114b4 is a colour-matrix pass over an existing rectangle, not a fill, not an '
    + 'inversion and not a darken. Argument 5 is a 9,216-byte generated table, not a colour. '
    + 'Its clamps guard two sides correctly, clamp y1 against the X maximum, and leave the '
    + 'other two sides open; there is no rejection test at all.',
  unresolved,
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('rect-evidence.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${signature.length} argument sites, ${clamps.length} clamps, `
  + `${columns.length} table columns paired with ${derivedMatrix.flat().length} matrix terms, `
  + `${callers.length} call sites derived; ${precisionDifferences} precision-dependent entries, `
  + `${wrappedEntries} wrapped entries`);
if (runtime) {
  console.log(`runtime: ${runtime.loggedCalls} calls (S04 ${runtime.section04Calls}, `
    + `S05 ${runtime.section05Calls}), table mismatches ${runtime.tableMismatches}, `
    + `replay mismatched bytes ${runtime.replayMismatchedBytes}, `
    + `bytes changed outside the rectangle ${runtime.bytesChangedOutsideTheRectangle}`);
}
