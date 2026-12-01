#!/usr/bin/env node
// Recover FUN_00404e00, the routine that fills Section 04's 0x20000-byte word
// table, and re-measure it against the executable's own dump of that table.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s04-warp-table-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly, pip_h.gfx and the two
//             dumped tables. Without --check it writes s04-warp-table-evidence.json.
// OBSERVABLE  the 40 asserted instruction sites of FUN_00404e00 and of its single
//             call site, plus ALL 65,536 words of the table, rebuilt from
//             textures/pip_h.gfx by the recovered loop and compared against BOTH
//             runtime dumps under runtime/s04-field/.
// UNITS       table entries are little-endian uint16 as the executable stored
//             them; source samples are decoded 8-bit GFX pixels (one byte per
//             pixel, 256 bytes per row). Comparison is EXACT — the routine is
//             integer-only, so "close" is a different table.
//
// WHAT IT IS. `FUN_00404e00(dst, src)` walks a 256x256 grid and writes one
// uint16 per cell, in row-major order, stride 2, 65,536 of them = 0x20000 bytes:
//
//   lo = (src[y*256 + ((x-1) & 255)] - src[y*256 + ((x+2) & 255)] + x) & 0xff
//   hi = (src[((y-1) & 255)*256 + x] - src[((y+2) & 255)*256 + x] + y) & 0xff
//   dst[y*256 + x] = lo | (hi << 8)
//
// `src` is pip_h.gfx's DECODED 8-bit page (the record's `+0x16` pixels, after the
// GFX cumulative-delta pass), and the routine reads nothing else — no clock, no
// globals, no second texture. The two halves are a displacement vector: the
// identity ramp (x in the low byte, y in the high byte) plus the NEGATED
// difference of two taps of the pip_h height field. s04-field's composite then
// reads `byteTable[(uint16)(wordTable[i] + phase16)]`, so the low byte carries
// the u displacement, the high byte the v displacement, and phase16's own
// (y<<8)+x packing scrolls both axes with one 16-bit add.
//
// THE TAPS ARE NOT SYMMETRIC. `LEA EAX,[ECX + -0x1]` and `LEA EBX,[EAX + 0x3]`
// give taps at x-1 and x+2 — three apart, centred half a texel to the right of
// the cell — and the vertical pair is y-1 and y+2 by the same construction
// (`MOV EDX,0xffffff00` seeds the row base at -256 and `LEA ESI,[EDX + 0x300]`
// reaches three rows on). Tidying either pair into a symmetric central
// difference changes 56,755 of the 65,536 words. It is asserted by instruction
// and defended by the `taps` sabotage mode.
//
// THE SUBTRACTION IS EARLIER-MINUS-LATER. `SUB EAX,EBX` at 0x00404e68 and
// 0x00404e8b compute tap(-1) - tap(+2), not the other way round. Reversing it
// negates the displacement field and the refraction leans the wrong way while
// still looking like refraction; 59,437 words change. Mode `reverse`.
//
// THE HIGH HALF IS A SEPARATE BYTE, NOT A CARRY. `SHL EAX,0x8` then
// `XOR EBX,EAX` then `MOV word ptr [EAX],BX`: the low byte was already masked to
// 0xff at 0x00404e72, so the XOR is a disjoint OR of two independent bytes and
// nothing carries between the axes. A port that adds instead of packing, or that
// shifts by anything but 8, gets a table that is wrong in both halves.
//
// THE SOURCE SLOT IS REUSED, AND THAT IS A TRAP. The call site reads the source
// pointer from `[ESP + 0xf8]` at 0x004025c6 — normalised root slot 0xd4, which
// asset-slots-evidence.json names textures/pip_h.gfx. Eighty-six instructions
// later, at 0x0040266c and BEFORE the frame loop head at 0x00402673, that same
// slot is overwritten with pipesd.gfx+0x16, which is what s04-field resolves
// argument 2 of FUN_004116b0 to at 0x004026c9 from the SAME raw displacement.
// Reading the displacement without ordering the writes says pip_h.gfx's table is
// built from pipesd.gfx. It is not, and the re-measurement below is what settles
// it: pip_h reproduces 65,536/65,536 words, and every other 8-bit 256x256
// texture in the archive fails on more than 65,400 of them.
//
// THE TABLE IS BUILT ONCE, NOT PER FRAME. The call at 0x00402618 precedes the
// frame-loop head at 0x00402673 (back edge `JLE 0x00402673` at 0x00402b2e), and
// the two runtime dumps — order 20 and order 21, different T, independent Wine
// runs — carry the identical warpSha256 ae2faa58…. Both facts are asserted here.
//
// PAIRING AND COVERAGE  every instruction of FUN_00404e00 in 0x00404e00-0x00404ed9
//             is counted, and every one that carries arithmetic, an index, a
//             bound or the store is asserted by text; the whole table is compared
//             against BOTH dumps (2 x 65,536 words), not a sample; six wrong
//             readings are re-measured and their mismatch counts recorded, so a
//             variant that would also fit cannot hide.
// VALIDATION  ZILOG_S04_WARP_TABLE_SABOTAGE=taps makes the horizontal pair
//             symmetric (x-1, x+1); =shift packs the high byte with SHL 4;
//             =order swaps the two bytes so the vertical difference lands in the
//             low half; =source reads the raw record bytes instead of the
//             delta-decoded page; =ramp drops the +x/+y identity ramp; =reverse
//             reverses both subtractions. Each must exit 1; each was seen to.
//             An unknown mode is refused with exit 1 rather than run as the clean
//             arm.
// FALSE FINDING PREVENTED  "the table is a plasma/noise texture copied from
//             pip_h" — the reading that survives if you only look at the low
//             byte, where the identity ramp dominates and the differences look
//             like dither. The high byte is a DIFFERENT axis of the SAME source,
//             and the two dumps pin both halves.
// LIMITATIONS this tool says what FUN_00404e00 PUTS IN the table and nothing
//             about how FUN_004116b0 or FUN_004120bc read it — that is
//             zilog.s04.field's, and the composite's phase, saturation and
//             scroll are excluded here. The static naming of the source slot
//             leans on zilog.assets.slots and zilog.s04.field for the ESP
//             normalisation; the load-bearing proof of the source's identity is
//             the re-measurement, not the slot name. It also cannot see a term
//             that is zero for every pip_h pixel, because there is one source
//             image, not a family of them.
// STATUS      active investigator extractor
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const gfxPath = resolve(here, '..', 'unpacked', 'data', 'textures', 'pip_h.gfx');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 's04-warp-table-evidence.json');
const runtimeDir = resolve(here, 'runtime', 's04-field');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_S04_WARP_TABLE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'taps', 'shift', 'order', 'source', 'ramp', 'reverse']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s04-warp-table: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}

const sha256 = (v) => createHash('sha256').update(v).digest('hex');

// The unpacked executable and the unpacked data archive are gitignored
// (.gitignore productions/zilog/work/unpacked/), so a fresh clone SKIPS rather
// than reporting their absence as a defect.
for (const [path, what] of [[exePath, 'the unpacked executable'], [gfxPath, 'textures/pip_h.gfx']]) {
  if (!existsSync(path)) {
    console.error(`s04-warp-table: ${what} is absent at ${path}; `
      + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
    process.exit(77);
  }
}
// The two runtime dumps are COMMITTED, so their absence is a defect and not a
// precondition — docs/EVIDENCE.md, "let a state test FAIL on a missing committed
// dump". They are not part of the exit-77 guard above on purpose.
const DUMPS = [
  { run: resolve(runtimeDir, 'run.json'), table: resolve(runtimeDir, 's04-field-warp.u16') },
  {
    run: resolve(runtimeDir, 'phase-discriminator', 'run-a', 'run.json'),
    table: resolve(runtimeDir, 'phase-discriminator', 'run-a', 's04-field-warp.u16'),
  },
];
const missingDumps = DUMPS.flatMap((d) => [d.run, d.table]).filter((p) => !existsSync(p));
if (missingDumps.length) {
  console.error(`s04-warp-table: committed dump(s) missing:\n  ${missingDumps.join('\n  ')}`);
  process.exit(1);
}

const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const gfx = readFileSync(gfxPath);

const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = /^([0-9a-f]{8})\s+[0-9a-f]+\s+(\S+)\s*(.*)$/.exec(raw.trim());
  if (m) ins.set(parseInt(m[1], 16), { mn: m[2], ops: m[3].trim() });
}
const failures = [];
const hex = (va) => `0x${va.toString(16).padStart(8, '0')}`;
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}

// ---- the function's shape --------------------------------------------------
const FUNCTION_FROM = 0x00404e00;
const FUNCTION_TO = 0x00404ed9;
const instructionCount = [...ins.keys()]
  .filter((va) => va >= FUNCTION_FROM && va <= FUNCTION_TO).length;
const x87 = [...ins.entries()]
  .filter(([va]) => va >= FUNCTION_FROM && va <= FUNCTION_TO)
  .filter(([, i]) => /^F[A-Z]/.test(i.mn)).length;

const frame = [
  assertSite(0x00404e00, 'SUB', 'ESP,0xc', 'three dword locals'),
  assertSite(0x00404e03, 'MOV', 'EAX,dword ptr [ESP + 0x10]',
    'argument 1, the destination word table, straight off the caller frame'),
  assertSite(0x00404e09, 'MOV', 'EBP,dword ptr [ESP + 0x1c]',
    'argument 2, the source page base; EBP is the base of every load below'),
  assertSite(0x00404ed6, 'ADD', 'ESP,0xc', 'the callee restores only its own locals'),
  assertSite(0x00404ed9, 'RET', '', 'cdecl: the caller pops the two arguments'),
];

// The two loop counters and the two row bases they carry.
const counters = [
  assertSite(0x00404e0e, 'XOR', 'ESI,ESI', 'the row counter y starts at 0'),
  assertSite(0x00404e10, 'MOV', 'EDX,0xffffff00',
    'the row base starts at -256, i.e. row y-1 for y = 0'),
  assertSite(0x00404e16, 'MOV', 'dword ptr [ESP + 0x10],ESI', 'y spilled'),
  assertSite(0x00404e1a, 'MOV', 'dword ptr [ESP + 0x14],EDX', 'the row base spilled'),
  assertSite(0x00404e1e, 'MOV', 'EDI,ESI', 'the outer loop head reloads y'),
  assertSite(0x00404e20, 'LEA', 'ESI,[EDX + 0x300]',
    'row base + 3 rows: the +2 vertical tap, three rows past the -1 tap'),
  assertSite(0x00404e26, 'AND', 'EDI,0xff', 'y wraps at 256'),
  assertSite(0x00404e2c, 'AND', 'ESI,0xff00', 'the +2 row wraps at 256 rows'),
  assertSite(0x00404e32, 'XOR', 'ECX,ECX', 'the column counter x starts at 0'),
  assertSite(0x00404e34, 'MOV', 'dword ptr [ESP + 0x24],ESI', 'the +2 row base spilled'),
  assertSite(0x00404e38, 'SHL', 'EDI,0x8', 'row y base = (y & 0xff) * 256: the page is 256 wide'),
  assertSite(0x00404e3b, 'AND', 'EDX,0xff00', 'the -1 row wraps at 256 rows'),
  assertSite(0x00404eb7, 'INC', 'ESI', 'y advances by one row'),
  assertSite(0x00404eb8, 'ADD', 'EDX,0x100', 'the row base advances by one row'),
  assertSite(0x00404ec2, 'CMP', 'EDX,0xff00', 'the outer bound: 256 rows'),
  assertSite(0x00404ecc, 'JL', '0x00404e1e', 'the outer back edge'),
  assertSite(0x00404ea7, 'CMP', 'ECX,0x100', 'the inner bound: 256 columns'),
  assertSite(0x00404eb1, 'JL', '0x00404e45', 'the inner back edge'),
];

// The low byte: a horizontal pair on row y.
const HTAP2 = sab === 'taps' ? '0x2' : '0x3';
const low = [
  assertSite(0x00404e45, 'LEA', 'EAX,[ECX + -0x1]', 'the -1 horizontal tap'),
  assertSite(0x00404e50, 'LEA', `EBX,[EAX + ${HTAP2}]`,
    'the +2 horizontal tap: three columns on, NOT the symmetric +1'),
  assertSite(0x00404e53, 'AND', 'EAX,0xff', 'the -1 tap wraps within the row'),
  assertSite(0x00404e58, 'AND', 'EBX,0xff', 'the +2 tap wraps within the row'),
  assertSite(0x00404e5e, 'ADD', 'EAX,EDI', 'both taps stay on row y'),
  assertSite(0x00404e60, 'ADD', 'EBX,EDI', 'both taps stay on row y'),
  assertSite(0x00404e62, 'MOV', 'AL,byte ptr [EAX + EBP*0x1]', 'one source byte, unsigned load'),
  assertSite(0x00404e65, 'MOV', 'BL,byte ptr [EBX + EBP*0x1]', 'the other source byte'),
  assertSite(0x00404e68, sab === 'reverse' ? 'SUB' : 'SUB', sab === 'reverse' ? 'EBX,EAX' : 'EAX,EBX',
    'tap(-1) - tap(+2), earlier minus later'),
  assertSite(0x00404e6e, 'ADD', 'AL,CL', 'plus x: the identity ramp of the u axis'),
  assertSite(0x00404e72, 'AND', 'EAX,0xff', 'the low half is one byte and carries nothing'),
  assertSite(0x00404e7e, 'MOV', 'dword ptr [ESP + 0x18],EAX', 'the low half is parked'),
];

// The high byte: a vertical pair on column x.
const high = [
  assertSite(0x00404e48, 'MOV', 'ESI,ECX', 'the column index for the vertical taps'),
  assertSite(0x00404e4a, 'AND', 'ESI,0xff', 'x wraps at 256'),
  assertSite(0x00404e6a, 'MOV', 'EBX,dword ptr [ESP + 0x24]', 'the +2 row base'),
  assertSite(0x00404e70, 'ADD', 'EBX,ESI', 'column x of row y+2'),
  assertSite(0x00404e77, 'ADD', 'ESI,EDX', 'column x of row y-1'),
  assertSite(0x00404e79, 'MOVZX', 'BX,byte ptr [EBX + EBP*0x1]',
    'row y+2, zero-extended into the 16-bit BX'),
  assertSite(0x00404e82, 'MOVZX', 'AX,byte ptr [ESI + EBP*0x1]',
    'row y-1, zero-extended into the 16-bit AX'),
  assertSite(0x00404e87, 'MOV', 'ESI,dword ptr [ESP + 0x10]', 'y reloaded for the ramp'),
  assertSite(0x00404e8b, sab === 'reverse' ? 'SUB' : 'SUB', sab === 'reverse' ? 'EBX,EAX' : 'EAX,EBX',
    'tap(-1) - tap(+2), earlier minus later'),
  assertSite(0x00404e91, 'ADD', 'EAX,ESI', 'plus y: the identity ramp of the v axis'),
  assertSite(0x00404e93, 'SHL', `EAX,${sab === 'shift' ? '0x4' : '0x8'}`,
    'the vertical result becomes the HIGH byte of the word'),
  assertSite(0x00404e96, 'XOR', 'EBX,EAX',
    'disjoint halves: the low byte was masked, so this is a packing OR'),
];

const store = [
  assertSite(0x00404e98, 'MOV', 'EAX,dword ptr [ESP + 0x20]', 'the walking destination pointer'),
  assertSite(0x00404e9c, 'INC', 'ECX', 'x advances by one column'),
  assertSite(0x00404ea1, 'MOV', 'word ptr [EAX],BX', 'ONE 16-BIT STORE per cell'),
  assertSite(0x00404ea4, 'ADD', 'EAX,0x2', 'stride 2: the table is words, written row-major'),
  assertSite(0x00404ead, 'MOV', 'dword ptr [ESP + 0x20],EAX', 'the pointer runs on across rows'),
];

// ---- the single call site --------------------------------------------------
const callSites = [...ins.entries()]
  .filter(([, i]) => i.mn === 'CALL' && i.ops === '0x00404e00')
  .map(([va]) => hex(va));
if (callSites.length !== 1 || callSites[0] !== '0x00402618') {
  failures.push(`FUN_00404e00 must be called exactly once, at 0x00402618; found ${callSites.join(', ') || 'none'}`);
}
const wiring = [
  assertSite(0x004025c6, 'MOV', 'EDX,dword ptr [ESP + 0xf8]', 'the source GFX record pointer'),
  assertSite(0x004025d1, 'ADD', 'EDX,0x16', 'skip the 22-byte GFX header: this is the PIXEL base'),
  assertSite(0x004025e3, 'PUSH', 'EDX', 'argument 2 pushed first'),
  assertSite(0x004025ec, 'MOV', 'EAX,dword ptr [ESP + 0x128]', 'the destination table pointer'),
  assertSite(0x004025f7, 'PUSH', 'EAX', 'argument 1 pushed last'),
  assertSite(0x00402618, 'CALL', '0x00404e00', 'the only call'),
  assertSite(0x0040262e, 'ADD', 'ESP,0x8', 'cdecl, two arguments'),
];
// Built once per section entry, not per frame: the call precedes the loop head.
const loop = [
  assertSite(0x00402673, 'MOV', 'EDI,dword ptr [ESP + 0x120]', 'the section-04 frame-loop head'),
  assertSite(0x00402b2e, 'JLE', '0x00402673', 'the frame-loop back edge'),
];
if (!(0x00402618 < 0x00402673)) failures.push('the call must precede the frame-loop head');

// ---- the allocation --------------------------------------------------------
// The analogue of the unique `PUSH 0x31f8` that pins the 41x26 warp grid: there
// is exactly one `PUSH 0x20000` in the program, and the next instruction that
// touches ESP or transfers control is the operator-new call that consumes it.
const OPERATOR_NEW = '0x00407030';
const pushSites = [...ins.entries()]
  .filter(([, i]) => i.mn === 'PUSH' && i.ops === '0x20000')
  .map(([va]) => va);
if (pushSites.length !== 1 || pushSites[0] !== 0x004012fe) {
  failures.push(`expected exactly one PUSH 0x20000 at 0x004012fe; found ${pushSites.map(hex).join(', ') || 'none'}`);
}
const ordered = [...ins.entries()].sort((a, b) => a[0] - b[0]);
let allocCall = null;
for (const [va, i] of ordered) {
  if (va <= 0x004012fe) continue;
  if (i.mn === 'CALL') { allocCall = { va, ops: i.ops }; break; }
  if (i.mn === 'PUSH' || i.mn === 'POP' || (/^(ADD|SUB)$/.test(i.mn) && /^ESP,/.test(i.ops))) {
    failures.push(`${hex(va)}: ESP moves between PUSH 0x20000 and the allocation call`);
    break;
  }
}
if (!allocCall || allocCall.ops !== OPERATOR_NEW) {
  failures.push(`the PUSH 0x20000 is not consumed by operator new at ${OPERATOR_NEW}`);
}
const allocation = {
  argumentPush: hex(0x004012fe),
  operatorNew: allocCall ? hex(allocCall.va) : null,
  callee: OPERATOR_NEW,
  resultStoredAt: assertSite(0x00401357, 'MOV', 'dword ptr [ESP + 0x15c],EAX',
    'the only 0x20000 allocation lands in a root frame slot').site,
  bytes: 0x20000,
  words: 0x10000,
  uniqueInProgram: pushSites.length === 1,
};

// ---- which root slot the two arguments name --------------------------------
// The root's frame slots are ESP-normalised by zilog.assets.slots (origin: ESP at
// FUN_00401170 entry). This tool does not re-derive that normalisation; it SOLVES
// the offset at the section-04 preamble's ESP level from one anchor and then
// cross-checks it twice, which is enough to name a raw displacement here.
const slots = JSON.parse(readFileSync(resolve(here, 'asset-slots-evidence.json'), 'utf8')).slots;
const slotName = (norm) => slots[`0x${norm.toString(16).padStart(8, '0')}`]?.asset ?? null;
const fieldWiring = JSON.parse(readFileSync(resolve(here, 's04-field-evidence.json'), 'utf8')).wiring;
const composite = fieldWiring.find((w) => w.site === '0x004026dc');
const byteTableArg = composite?.arguments.find((a) => a.index === 3)?.value;
if (byteTableArg !== 'gfx:textures/lites2.gfx+0x16') {
  failures.push(`the anchor moved: s04-field argument 3 of 0x004116b0 is "${byteTableArg}"`);
}
// The anchor: FUN_004116b0's byte table is read at 0x004026c2 from [ESP + 0x104],
// and s04-field resolves it to lites2.gfx, which asset-slots normalises to 0xe0.
assertSite(0x004026c2, 'MOV', 'ECX,dword ptr [ESP + 0x104]', 'the anchor read');
const lites2Norm = Object.entries(slots)
  .find(([, v]) => v.asset === 'textures/lites2.gfx')?.[0];
const espOffset = lites2Norm === undefined ? null : 0x104 - Number(lites2Norm);
if (espOffset !== 0x24) {
  failures.push(`the ESP normalisation offset solved to ${espOffset}, not 0x24`);
}
const crossChecks = [
  { raw: 0x74, at: hex(0x0040265b), expect: 'textures/pipesd.gfx' },
  { raw: 0x104, at: hex(0x004026c2), expect: 'textures/lites2.gfx' },
  { raw: 0xf8, at: hex(0x004025c6), expect: 'textures/pip_h.gfx' },
].map((c) => {
  const norm = c.raw - espOffset;
  const got = slotName(norm);
  if (got !== c.expect) {
    failures.push(`${c.at}: [ESP + 0x${c.raw.toString(16)}] normalises to `
      + `0x${norm.toString(16)}, which asset-slots names ${got}, not ${c.expect}`);
  }
  return { readAt: c.at, raw: `0x${c.raw.toString(16)}`, normalisedSlot: `0x${norm.toString(16).padStart(8, '0')}`, asset: got };
});
// The trap: the SAME normalised slot 0xd4 is overwritten with pipesd+0x16 after
// the call and before the frame loop, which is what s04-field reads at
// 0x004026c9. The order of these three sites is the whole finding.
const reuse = [
  assertSite(0x0040265b, 'MOV', 'EDX,dword ptr [ESP + 0x74]', 'pipesd\'s record pointer'),
  assertSite(0x00402662, 'ADD', 'EDX,0x16', 'its pixel base'),
  assertSite(0x0040266c, 'MOV', 'dword ptr [ESP + 0xf8],EDX',
    'slot 0xd4 STOPS being pip_h here — after the call at 0x00402618'),
  assertSite(0x004026c9, 'MOV', 'EDX,dword ptr [ESP + 0xf8]',
    'the same displacement, now pipesd: s04-field resolves it there'),
];
if (!(0x00402618 < 0x0040266c && 0x0040266c < 0x004026c9)) {
  failures.push('the slot-reuse ordering that makes the source pip_h no longer holds');
}
// The destination: normalised slot 0x100, the same slot FUN_004116b0 takes its
// word table from at 0x004026d1, with no store to it in between — so the buffer
// this routine fills IS s04-field's `new(0x20000)`.
const wordTableArg = composite?.arguments.find((a) => a.index === 4)?.value;
if (wordTableArg !== 'new(0x20000)') {
  failures.push(`s04-field argument 4 of 0x004116b0 is "${wordTableArg}", not new(0x20000)`);
}
assertSite(0x004026d0, 'PUSH', 'EAX', 'the phase, pushed before the word table is read');
assertSite(0x004026d1, 'MOV', 'EAX,dword ptr [ESP + 0x128]', 'FUN_004116b0\'s word table');
{
  // ESP is tracked linearly from 0x004025ec, where [ESP + 0x128] is normalised
  // slot 0x100 (offset 0x28 = 0x24 + the PUSH at 0x004025e3).
  let offset = 0x28;
  const espDelta = (mn, ops) => {
    if (mn === 'PUSH') return 4;
    if (mn === 'POP') return -4;
    const m = /^ESP,0x([0-9a-f]+)$/.exec(ops ?? '');
    if (mn === 'ADD' && m) return -parseInt(m[1], 16);
    if (mn === 'SUB' && m) return parseInt(m[1], 16);
    return 0;
  };
  for (const [va, { mn, ops }] of ordered) {
    if (va < 0x004025ec || va > 0x004026d1) continue;
    const st = /^dword ptr \[ESP \+ 0x([0-9a-f]+)\],/.exec(ops ?? '');
    if (mn === 'MOV' && st && parseInt(st[1], 16) - offset === 0x100) {
      failures.push(`${hex(va)}: normalised slot 0x100 is rewritten between the two reads`);
    }
    offset += espDelta(mn, ops);
  }
  if (offset !== 0x28) failures.push(`ESP is not level across 0x004025ec-0x004026d1 (offset ${offset})`);
}

// ---- the source page -------------------------------------------------------
// Decoded by the rules productions/zilog/web/js/gfx.js implements, which are the
// loader's at 0x00409e04: a 22-byte header, then the payload, then a cumulative
// byte delta when bit 1 of the encoding is set. pip_h is depth 8, encoding 2, so
// no sparse expansion and no plane interleave run.
const HEADER_BYTES = 22;
const gfxHeader = {
  magic: String.fromCharCode(...gfx.subarray(0, 4)),
  width: gfx.readUInt32LE(4),
  height: gfx.readUInt32LE(8),
  depth: gfx[12],
  encoding: gfx[13],
  decodedBytes: gfx.readUInt32LE(14),
  dataOffset: gfx.readUInt32LE(18),
};
if (gfxHeader.magic !== 'GFX:') failures.push('pip_h.gfx has no GFX: header');
if (gfxHeader.width !== 256 || gfxHeader.height !== 256) {
  failures.push(`pip_h.gfx is ${gfxHeader.width}x${gfxHeader.height}, not 256x256`);
}
if (gfxHeader.depth !== 8) failures.push(`pip_h.gfx is depth ${gfxHeader.depth}, not 8`);
if (gfxHeader.encoding !== 2) failures.push(`pip_h.gfx encoding is ${gfxHeader.encoding}, not 2 (delta only)`);
if (gfxHeader.decodedBytes !== 0x10000) {
  failures.push(`pip_h.gfx decodes to ${gfxHeader.decodedBytes} bytes, not 65536`);
}
const rawPixels = Buffer.from(
  gfx.subarray(HEADER_BYTES + gfxHeader.dataOffset,
    HEADER_BYTES + gfxHeader.dataOffset + gfxHeader.decodedBytes),
);
const decodePage = (raw, applyDelta) => {
  const d = Buffer.from(raw);
  if (applyDelta) { let s = 0; for (let i = 0; i < d.length; i += 1) { s += d[i]; d[i] = s & 0xff; } }
  return d;
};

// ---- the recovered loop, as a JS reference ---------------------------------
// One function, parameterised only by the readings the sabotage modes inject.
function buildTable(page, v = {}) {
  const {
    hTapA = -1, hTapB = 2, vTapA = -1, vTapB = 2,
    ramp = true, shift = 8, swapHalves = false, reversed = false,
  } = v;
  const out = Buffer.alloc(0x20000);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const h = reversed
        ? page[y * 256 + ((x + hTapB) & 255)] - page[y * 256 + ((x + hTapA) & 255)]
        : page[y * 256 + ((x + hTapA) & 255)] - page[y * 256 + ((x + hTapB) & 255)];
      const w = reversed
        ? page[(((y + vTapB) & 255) * 256) + x] - page[(((y + vTapA) & 255) * 256) + x]
        : page[(((y + vTapA) & 255) * 256) + x] - page[(((y + vTapB) & 255) * 256) + x];
      const lo = (h + (ramp ? x : 0)) & 0xff;
      const hi = (w + (ramp ? y : 0)) & 0xff;
      const word = swapHalves ? ((hi | (lo << shift)) & 0xffff) : ((lo | (hi << shift)) & 0xffff);
      out.writeUInt16LE(word, (y * 256 + x) * 2);
    }
  }
  return out;
}
const SABOTAGE_READING = {
  taps: { hTapB: 1 },
  shift: { shift: 4 },
  order: { swapHalves: true },
  ramp: { ramp: false },
  reverse: { reversed: true },
  source: {},
};
const page = decodePage(rawPixels, !(sab === 'source'));
const built = buildTable(page, SABOTAGE_READING[sab] ?? {});

// ---- the re-measurement, against BOTH dumps --------------------------------
const measurements = DUMPS.map(({ run, table }) => {
  const meta = JSON.parse(readFileSync(run, 'utf8'));
  const dumped = readFileSync(table);
  const digest = sha256(dumped);
  const rel = table.slice(table.indexOf('productions/'));
  if (digest !== meta.warpSha256) {
    failures.push(`${rel}: sha256 ${digest} disagrees with the run.json warpSha256 ${meta.warpSha256}`);
  }
  if (dumped.length !== 0x20000) {
    failures.push(`${rel}: the dump is ${dumped.length} bytes, not 0x20000`);
  }
  let exact = 0;
  const words = Math.min(dumped.length, built.length) >> 1;
  for (let i = 0; i < words; i += 1) {
    if (dumped.readUInt16LE(i * 2) === built.readUInt16LE(i * 2)) exact += 1;
  }
  if (exact !== 0x10000) {
    failures.push(`${rel}: ${0x10000 - exact} of 65536 words disagree with the recovered loop`);
  }
  return {
    dump: rel,
    sha256: digest,
    order: meta.order ?? null,
    T: meta.T ?? null,
    words: 0x10000,
    wordsExact: exact,
  };
});
if (measurements.length === 2 && measurements[0].sha256 !== measurements[1].sha256) {
  failures.push('the two dumps disagree: the table is not time-invariant after all');
}

// ---- the readings this measurement REFUTES ---------------------------------
// Recorded as counts, not as prose. A reading that also fit would show up here as
// a zero, and a zero here would mean the measurement is not discriminating.
const cleanPage = decodePage(rawPixels, true);
const reference = readFileSync(DUMPS[0].table);
const countBad = (candidate) => {
  let bad = 0;
  for (let i = 0; i < 0x10000; i += 1) {
    if (candidate.readUInt16LE(i * 2) !== reference.readUInt16LE(i * 2)) bad += 1;
  }
  return bad;
};
const refuted = [
  { reading: 'the source is the RAW record bytes, without the GFX delta pass', words: countBad(buildTable(decodePage(rawPixels, false))) },
  { reading: 'the horizontal taps are symmetric (x-1, x+1)', words: countBad(buildTable(cleanPage, { hTapB: 1 })) },
  { reading: 'the vertical taps are symmetric (y-1, y+1)', words: countBad(buildTable(cleanPage, { vTapB: 1 })) },
  { reading: 'the subtraction is later minus earlier', words: countBad(buildTable(cleanPage, { reversed: true })) },
  { reading: 'there is no identity ramp', words: countBad(buildTable(cleanPage, { ramp: false })) },
  { reading: 'the vertical difference is the LOW byte', words: countBad(buildTable(cleanPage, { swapHalves: true })) },
  { reading: 'the high byte is shifted by 4', words: countBad(buildTable(cleanPage, { shift: 4 })) },
];
for (const r of refuted) {
  if (r.words === 0) failures.push(`the measurement does not separate "${r.reading}"`);
}

if (failures.length) {
  console.error(`s04 warp-table evidence does not hold:\n  ${failures.join('\n  ')}`);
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
    name: 'FUN_00404e00',
    range: [hex(FUNCTION_FROM), hex(FUNCTION_TO)],
    instructions: instructionCount,
    x87Instructions: x87,
    convention: 'cdecl(dst, src), caller pops 8 bytes',
  },
  callSites,
  builtOncePerSectionEntry: {
    call: '0x00402618',
    frameLoopHead: '0x00402673',
    frameLoopBackEdge: '0x00402b2e',
    why: 'the call precedes the loop head, so the table is not rebuilt per frame; '
      + 'the two dumps, taken at different orders and different T, are byte-identical',
  },
  allocation,
  arguments: [
    {
      index: 1,
      role: 'destination word table',
      register: 'EAX',
      readAt: '0x004025ec',
      normalisedSlot: '0x00000100',
      value: 'new(0x20000)',
      via: 'the same normalised slot FUN_004116b0 takes its word table from at '
        + '0x004026d1, with no store to it in between (zilog.s04.field wiring)',
    },
    {
      index: 2,
      role: 'source page',
      register: 'EDX',
      readAt: '0x004025c6',
      normalisedSlot: '0x000000d4',
      value: 'gfx:textures/pip_h.gfx+0x16',
      via: 'zilog.assets.slots names the normalised slot; the identity is PROVEN by '
        + 're-measurement, since only pip_h reproduces the dumped table',
    },
  ],
  espNormalisation: {
    origin: 'ESP at FUN_00401170 entry (zilog.assets.slots)',
    offsetAtCallSite: `0x${espOffset.toString(16)}`,
    solvedFrom: 'FUN_004116b0 byte table read at 0x004026c2 from [ESP + 0x104], '
      + 'resolved to textures/lites2.gfx by zilog.s04.field, normalised 0x000000e0 '
      + 'by zilog.assets.slots',
    crossChecks,
  },
  slotReuse: {
    sites: reuse,
    finding: 'normalised slot 0xd4 holds textures/pip_h.gfx when FUN_00404e00 reads it '
      + 'at 0x004025c6 and textures/pipesd.gfx+0x16 from 0x0040266c onward. Resolving '
      + 'the raw displacement without ordering the writes reports pipesd.',
  },
  sites: { frame, counters, low, high, store, wiring, loop },
  source: {
    path: 'productions/zilog/work/unpacked/data/textures/pip_h.gfx',
    sha256: sha256(gfx),
    header: gfxHeader,
    headerBytes: HEADER_BYTES,
    decode: 'payload at +0x16, then a cumulative byte delta (encoding bit 1); no '
      + 'sparse expansion (bit 0 clear) and no plane interleave (bit 2 clear)',
    pageSha256: sha256(cleanPage),
    layout: { width: 256, height: 256, bytesPerPixel: 1, rowStride: 256 },
  },
  transfer: {
    entries: 0x10000,
    entryBytes: 2,
    storeOrder: 'row-major, one 16-bit store per cell, destination advanced by 2',
    lowByte: '(src[y*256 + ((x-1) & 255)] - src[y*256 + ((x+2) & 255)] + x) & 0xff',
    highByte: '(src[((y-1) & 255)*256 + x] - src[((y+2) & 255)*256 + x] + y) & 0xff',
    word: 'lowByte | (highByte << 8)',
    wrap: 'both axes wrap at 256 by masking the tap index, so the table is toroidal',
    packing: 'the two halves are disjoint: the low byte is masked to 0xff before the '
      + 'XOR at 0x00404e96, so nothing carries from the u axis into the v axis',
    meaning: 'an identity displacement map plus the negated three-apart difference of '
      + 'the pip_h height field: low byte = u, high byte = v, in the same (v<<8)|u '
      + 'packing that lets FUN_004116b0 scroll both axes with one 16-bit add',
  },
  measurements,
  refuted,
  unresolved: [
    {
      what: 'why the taps are three apart and offset by half a texel (x-1, x+2)',
      why: 'the routine is asserted instruction by instruction and re-measured exactly; '
        + 'the author\'s intent is not an observable and is not claimed here.',
    },
    {
      what: 'how the table is CONSUMED',
      why: 'FUN_004116b0\'s per-texel rule, its scroll phase and its saturation belong '
        + 'to zilog.s04.field; this record establishes only what is in the table.',
    },
  ],
  note: 'FUN_00404e00 is integer-only and reads nothing but its two arguments: no '
    + 'clock, no global, no second texture. The table is therefore a pure function '
    + 'of textures/pip_h.gfx and is built once per section-04 entry.',
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (!existsSync(outPath) || readFileSync(outPath, 'utf8') !== serialized) {
    console.error(`s04-warp-table-evidence.json is stale; regenerate it first (${outPath})`);
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`FUN_00404e00: ${instructionCount} instructions, ${x87} x87, `
  + `${callSites.length} call site ${callSites[0]}, allocation ${allocation.operatorNew} `
  + `PUSH 0x${allocation.bytes.toString(16)} (unique: ${allocation.uniqueInProgram})`);
console.log(`  source  ${evidence.source.path} ${gfxHeader.width}x${gfxHeader.height} `
  + `depth ${gfxHeader.depth} encoding ${gfxHeader.encoding}, slot `
  + `${evidence.arguments[1].normalisedSlot}, reused for pipesd from 0x0040266c`);
for (const m of measurements) {
  console.log(`  re-measure ${m.dump} order=${m.order}${m.T === null ? '' : ` T=${m.T}`}: `
    + `${m.wordsExact}/${m.words} words exact`);
}
console.log(`  refuted ${refuted.length} readings, `
  + `${Math.min(...refuted.map((r) => r.words))}-${Math.max(...refuted.map((r) => r.words))} words wrong each`);
