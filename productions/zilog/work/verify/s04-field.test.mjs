// s04-field.test.mjs — micro-oracles for Section 04's field stage
// (FUN_004116b0, the root's scroll phase, FUN_00415f2d).
//
// Every expected value here is either read out of s04-field-evidence.json, or
// measured against the runtime dumps under work/re/runtime/s04-field/ — the
// 1,066 warp-grid nodes and the 262,144 texture-page bytes the executable
// itself wrote at order 20, and the second texture page it wrote at order 21
// under phase-discriminator/run-a and run-b — or is an invariant no dump can
// state: that the six readings the record names as traps each DISAGREE with
// that dump, that the scroll index wraps at sixteen bits, and that the channel
// adds clamp rather than wrap.
//
// THE PHASE'S SECOND _ftol IS DECIDED, NOT SURFACED. It truncates the SUM,
// once: FADDP at 0x004026bb runs immediately before the only _ftol in
// 0x0040269f-0x004026bd (0x004026bd), so the x term is never rounded on its
// own. The two readings differ by exactly 1 whenever cos(0.074T) and
// sin(0.061T) have opposite signs, and they COINCIDE at T = 61.163368398142893
// — the order-20 instant — which is why that dump could not decide it. The
// order-21 dump can: at T = 159.59613537434711 the executable's own texture
// page pins 0x56db, which is the one-truncation reading, against the
// two-truncation reading's 0x56dc. Both readings below are COMPILED OUT OF
// s04-field-evidence.json `composite.phase.derivation`, never re-typed.
//
// Every dump file this test reads is checked against the sha256 its own
// run.json records, so a silently re-recorded or truncated dump is a failure
// rather than a new baseline.
//
// THE GRID IS ASSERTED BIT-EXACT AT THE DUMPED T AND NOWHERE ELSE. float64
// reproducing x87 here is a measurement, not a guarantee: the process runs at
// 53-bit precision control (`zilog.fpu.cw`), but Math.sin/Math.cos are not
// FSIN/FCOS, and the agreement survives only because _ftol's granularity is
// ~1e7 times the transcendental error. A test that asserted bit-exactness at
// an arbitrary T would be asserting something the record does not claim.
//
// ZILOG_S04_FIELD_STATE_SABOTAGE flips one EXPECTED value (never the port) so
// the gate can be seen to fail on the property it names:
//   mask      — expect the grid components masked to 23 bits, not 24
//   light     — expect the third component to carry light on some node
//   scroll    — expect the scroll index to be a 32-bit add, not ADD BP,DX
//   saturate  — expect the channel adds to wrap at 256 instead of clamping
//   phase     — expect the scroll's y term to shift by 16 instead of 8
//   phase1    — expect the phase to be the REJECTED two-truncation reading
//               (A + trunc(x)) instead of one truncation of the sum
// Each mode must exit 1. A mode that exits 0 means this file stopped measuring.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  buildTexturePage,
  buildWarpGrid,
  sectionPhase,
} from '../../web/js/section04-field.js';

const SABOTAGE = process.env.ZILOG_S04_FIELD_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set([
  '', 'mask', 'light', 'scroll', 'saturate', 'phase', 'phase1',
]);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/s04-field-evidence.json', import.meta.url),
)));

// ---------------------------------------------------------------------------
// The runtime dumps. run.json pins the exe, the data, the stub and the Wine
// image every number below was measured under — and the sha256 of each of the
// four files it produced, which is what makes reading them a measurement of a
// named recording rather than of whatever happens to be on disk.

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// The four dump files, by the run.json key that pins each one.
const DUMP_FILES = [
  ['gridSha256', 's04-field-grid.i32'],
  ['warpSha256', 's04-field-warp.u16'],
  ['textureSha256', 's04-field-texture.bgra'],
  ['clockSha256', 's04-field-clock.txt'],
];

// Reads a dump directory, refusing any file whose bytes are not the ones its
// own run.json recorded.
function loadDump(dir) {
  const at = (name) => fileURLToPath(new URL(`../re/runtime/s04-field/${dir}${name}`, import.meta.url));
  const manifest = JSON.parse(readFileSync(at('run.json')));
  const files = new Map();
  for (const [key, name] of DUMP_FILES) {
    const bytes = readFileSync(at(name));
    assert.equal(sha256(bytes), manifest[key],
      `${dir}${name} is not the file run.json pins under ${key}`);
    files.set(name, bytes);
  }
  // T comes back as raw IEEE-754 bits as well as text; the BITS are the input,
  // the decimal rendering is a courtesy.
  const clockRow = files.get('s04-field-clock.txt').toString('utf8')
    .split('\n').find((line) => line.trim() && !line.startsWith('#'));
  assert.ok(clockRow, `${dir}: the clock record has no data row`);
  const fields = clockRow.trim().split(/\s+/);
  const bits = Buffer.alloc(8);
  bits.writeUInt32LE(Number.parseInt(fields[5], 16), 0);
  bits.writeUInt32LE(Number.parseInt(fields[4], 16), 4);
  const T = bits.readDoubleLE(0);
  assert.equal(T, Number(fields[6]), `${dir}: the recorded T bits and text disagree`);
  const warpBytes = files.get('s04-field-warp.u16');
  return {
    dir,
    manifest,
    T,
    order: Number(fields[1]),
    row: Number(fields[2]),
    grid: files.get('s04-field-grid.i32'),
    texture: files.get('s04-field-texture.bgra'),
    warp: new Uint16Array(warpBytes.buffer, warpBytes.byteOffset, warpBytes.length / 2),
  };
}

const orderTwenty = loadDump('');
const run = orderTwenty.manifest;
const gridDump = orderTwenty.grid;
const textureDump = orderTwenty.texture;
const warpDump = orderTwenty.warp;
const DUMPED_T = orderTwenty.T;
assert.equal(DUMPED_T, 61.163368398142893);
assert.equal(orderTwenty.order, 20, 'the dump is the order-20 frame');

// The second, deliberately chosen instant: two independent runs of the same
// request, at an order-21 T where the two readings of the phase's second _ftol
// do NOT coincide.
const DISCRIMINATOR = ['phase-discriminator/run-a/', 'phase-discriminator/run-b/']
  .map(loadDump);

// ---------------------------------------------------------------------------
// Both readings of the phase, COMPILED OUT OF the derivation the extractor's
// x87 machine emitted — not re-typed here, so a wrong expression in the record
// fails this file rather than being accidentally corrected by a second
// transcription.

const phaseDerivation = evidence.composite.phase.derivation;
const compilePhase = (expr) => new Function('T', `return (${expr
  .replace(/\bsin\(/g, 'Math.sin(')
  .replace(/\bcos\(/g, 'Math.cos(')
  .replace(/\btrunc\(/g, 'Math.trunc(')
  .replace(/\(double\)/g, '')
  .replace(/\(int32\)/g, '')}) | 0;`);
// One truncation, of the sum: the second _ftol's own operand.
const evalDerived = compilePhase(`trunc(${phaseDerivation.ftolCalls[1].truncates})`);
// The rejected reading, assembled from the same two addends: A + trunc(x).
const evalRejected = compilePhase(
  `(${phaseDerivation.addends.yTermIntegral} + trunc(${phaseDerivation.addends.xTerm}))`,
);
// The only expected value the phase1 mode flips.
const expectedReading = SABOTAGE === 'phase1' ? evalRejected : evalDerived;

const { rows, columns, nodeStrideBytes } = evidence.gridGenerator;
const NODES = rows.count * columns.count;
const GRID_INTS = NODES * 3;

// ---------------------------------------------------------------------------
// Expected values. Only these four are sabotaged.

// MOV EDI,0xffffff at 0x00416052 — a 24-bit mask, which is what forces the
// texture-page byte (the top byte of component 0) to zero on every node.
const expectedMask = SABOTAGE === 'mask' ? 0x7fffff : 0xffffff;
// AND dword ptr [ESI + 0x4],0x0 at 0x00416177.
const expectedLitNodes = SABOTAGE === 'light' ? 1 : 0;
// ADD BP,DX at 0x004116e7 — sixteen bit, so the low byte carries into the high.
const scrollIndex = (word, phase) => (SABOTAGE === 'scroll'
  ? word + phase
  : (word + phase) & 0xffff);
// JNC over MOV reg,0xff at 0x004116f9 / 0x004116ff / 0x00411708.
const channelAdd = (value, add) => (SABOTAGE === 'saturate'
  ? (value + add) & 0xff
  : Math.min(255, value + add));
// SHL EAX,0x8 at 0x00402698, round-tripped through [ESP+0x74] as a SIGNED
// int32. 0xe9be is the phase the dumped texture page pins uniquely — 65,535 of
// the 65,536 candidates do not reproduce it.
const expectedPhase = SABOTAGE === 'phase'
  ? (((Math.trunc(Math.cos(DUMPED_T * 0.074) * 120) << 16)
      + Math.trunc(Math.sin(DUMPED_T * 0.061) * 120)) | 0) & 0xffff
  : 0xe9be;

// ---------------------------------------------------------------------------
// A second transcription of the grid, parameterised by READING, written out
// independently of the port. Its default arm must reproduce the dump; the six
// named arms are the readings s04-field-evidence.json calls traps, and each
// must be shown to DISAGREE with the executable's own state. Two transcriptions
// agreeing would prove nothing — this exists so the traps can be measured.
function referenceGrid(T, reading = 'as-recorded') {
  const raw = reading === 'nofround' ? (value) => value : Math.fround;
  const f32 = Math.fround;
  const { sin, cos, trunc } = Math;
  const milli = f32(0.001);
  const bias = f32(0.2);
  const scale = 196608;

  const t1 = T * 0.013;
  const b = sin(sin(T * 0.013) + T * 0.012) * 3;
  const t2 = raw(cos(b));
  const t3 = raw(sin(b));
  const t4 = sin(T * 0.02);
  const t5 = raw(sin(T * 0.01 - t4) * 14);
  const t6 = sin(T * 0.026);
  const t7 = raw(cos(t1 - t6) * 11);
  const t8 = raw(sin(T * 0.09) * 0.5 + 1);
  const t9 = raw(sin(T * 0.07) * 0.5 + 1);
  const t10 = raw(sin(T * 0.07) * 0.5 + 1);
  const t11 = raw(sin(T * 0.01 + 0.3 - t4) * 14);
  const t12 = raw(cos(t1 + 0.3 - t6) * 11);
  const t13 = raw(sin(T * 0.05) * 0.5 + 1);
  const t14 = raw(sin(T * 0.05) * 0.5 + 1);
  const t15 = raw(sin(T * 0.03) * 0.5 + 1);
  // Lobe 3 swaps the two factors and re-tunes them; `sharedlobe3` is the tidy
  // that gives it lobe 1's frequency pair with lobe 2's phase offset.
  const t16 = reading === 'sharedlobe3'
    ? raw(sin(T * 0.01 + 0.3 - sin(T * 0.02)) * 14)
    : raw(sin(T * 0.02 + 0.3 - sin(T * 0.01)) * 14);
  const t17 = reading === 'sharedlobe3'
    ? raw(cos(T * 0.013 + 0.3 - sin(T * 0.026)) * 11)
    : raw(cos(T * 0.033 + 0.3 - sin(T * 0.036)) * 11);

  const out = new Int32Array(GRID_INTS);
  let at = 0;
  for (let row = rows.from; row < rows.toExclusive; row += 1) {
    const y = row * 1.2;
    const yF1 = y + t7;
    const t18 = raw(yF1);
    // `roundedp1` squares the f32-ROUNDED (y + F1); the FST at 0x004160b4 does
    // not pop, so the original squares the EXTENDED one.
    const squared = reading === 'roundedp1' ? t18 : yF1;
    const t19 = raw(squared * squared * t10);
    const yF2 = y + t12;
    const t20 = raw(yF2 * yF2 * t15);
    const t21 = raw(t18 * t2);
    const yF3 = y + t17;
    // `swapaniso` pairs lobe 3's coefficients the other way round.
    const p3 = yF3 * yF3 * (reading === 'swapaniso' ? t9 : t13);
    for (let col = columns.from; col < columns.toExclusive; col += 1) {
      const t22 = raw(col + t5);
      const t23 = raw(col + t5);
      const t24 = raw(col + t11);
      const s3 = col + t16;

      const d1 = (t23 * t23 * t8 + t19) * milli + bias;
      const d2 = (t24 * t24 * t14 + t20) * milli + bias;
      const d3 = (s3 * s3 * (reading === 'swapaniso' ? t13 : t9) + p3) * milli + bias;
      // `fdiv` reads FDIVR ST0,ST(i) as FDIV: ST(0)/ST(i) rather than
      // ST(i)/ST(0), so the lobes stop being reciprocals.
      const recip = reading === 'fdiv'
        ? (denominator) => denominator
        : (denominator) => f32(1) / denominator;
      const field = reading === 'addlobe3'
        ? recip(d1) - recip(d2) + recip(d3)
        : recip(d1) - recip(d2) - recip(d3);

      out[at] = trunc((t22 * t2 - t18 * t3) * field * scale) & 0xffffff;
      out[at + 1] = trunc((t22 * t3 + t21) * field * scale) & 0xffffff;
      out[at + 2] = 0;
      at += 3;
    }
  }
  return out;
}

const dumpedNode = (node) => [
  gridDump.readInt32LE(node * nodeStrideBytes),
  gridDump.readInt32LE(node * nodeStrideBytes + 4),
  gridDump.readInt32LE(node * nodeStrideBytes + 8),
];

const mismatchesAgainstDump = (candidate) => {
  let count = 0;
  for (let node = 0; node < NODES; node += 1) {
    const [u, v] = dumpedNode(node);
    if (candidate[node * 3] !== u || candidate[node * 3 + 1] !== v) count += 1;
  }
  return count;
};

// ---------------------------------------------------------------------------

// The whole point of this unit: the two 24-bit components of every node of a
// real section-04 frame, as the executable wrote them, reproduced by
// arithmetic derived from the instruction stream. EXACT integer equality — the
// original truncates through _ftol and masks, so "close" is a different
// picture, and a value that is right only modulo 2^24 is caught by comparing
// the masked components rather than a difference.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field reproduces all 1066 dumped warp-grid nodes at the dumped T', () => {
  assert.equal(gridDump.length, NODES * nodeStrideBytes);
  assert.equal(gridDump.length, 0x31f8);
  assert.equal(run.exeSha256, evidence.artifact.sha256);

  const grid = new Int32Array(GRID_INTS);
  buildWarpGrid(grid, DUMPED_T);

  let exact = 0;
  for (let node = 0; node < NODES; node += 1) {
    const [u, v] = dumpedNode(node);
    if (grid[node * 3] === (u & expectedMask) && grid[node * 3 + 1] === (v & expectedMask)) {
      exact += 1;
    }
  }
  assert.equal(exact, NODES, `${NODES - exact} of ${NODES} nodes disagree with the dump`);

  // Both components really are masked: at least one node has bit 23 set, so a
  // 23-bit reading cannot pass by the mask never mattering.
  let highBit = 0;
  for (let node = 0; node < NODES; node += 1) {
    const [u, v] = dumpedNode(node);
    if ((u & 0x800000) !== 0 || (v & 0x800000) !== 0) highBit += 1;
  }
  assert.ok(highBit > 0, 'no dumped component has bit 23 set; the mask is untested');
});

// The third component is a LIGHT byte, not a field value, and this section
// writes it zero on every node — which is why FUN_004120bc's unlit path is the
// only one that runs here and why the two lit paths are deliberately absent
// from the port. Measured, not argued: 0 of 1066 nodes are lit.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field writes a zero light component on every node', () => {
  assert.equal(evidence.gridGenerator.componentWrites[2].value, '0');
  assert.equal(evidence.gridGenerator.componentWrites[2].site, '0x00416177');
  assert.equal(evidence.rasteriser.lightPaths.inSection04.startsWith('ALWAYS unlit'), true);

  const grid = new Int32Array(GRID_INTS);
  buildWarpGrid(grid, DUMPED_T);

  let dumpedLit = 0;
  let portLit = 0;
  for (let node = 0; node < NODES; node += 1) {
    if (dumpedNode(node)[2] !== 0) dumpedLit += 1;
    if (grid[node * 3 + 2] !== 0) portLit += 1;
  }
  assert.equal(dumpedLit, expectedLitNodes);
  assert.equal(portLit, expectedLitNodes);
});

// Six readings the record names as traps. Each is evaluated against the SAME
// dump and must disagree with it; a trap that stopped disagreeing would mean
// this frame no longer discriminates, and that is a finding rather than a pass.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field rules out the six readings the record names as traps', () => {
  assert.equal(mismatchesAgainstDump(referenceGrid(DUMPED_T)), 0,
    'the independent transcription does not reproduce the dump');

  const traps = ['fdiv', 'nofround', 'roundedp1', 'sharedlobe3', 'addlobe3', 'swapaniso'];
  const measured = traps.map((reading) => [
    reading, mismatchesAgainstDump(referenceGrid(DUMPED_T, reading)),
  ]);
  for (const [reading, count] of measured) {
    assert.ok(count > 0, `reading ${reading} reproduces the dump; it is no longer ruled out`);
  }
  // The subtlest one is the FST/FSTP boundary: it moves few nodes, and a port
  // that got it wrong would look right in a thumbnail. Name its count so a
  // future change that quietly collapses the two precisions is visible.
  const roundedP1 = measured.find(([reading]) => reading === 'roundedp1')[1];
  assert.ok(roundedP1 > 0 && roundedP1 < NODES,
    `the extended/rounded (y + F1) split moves ${roundedP1} nodes`);
});

// Shape facts a dump cannot state on its own: the loop bounds, the write
// order, and that the routine writes exactly 3,198 int32 and not one more.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field grid is 26 rows of 41 nodes written row-major and nothing else', () => {
  assert.deepEqual([rows.from, rows.toExclusive, rows.count], [-13, 13, 26]);
  assert.deepEqual([columns.from, columns.toExclusive, columns.count], [-20, 21, 41]);
  assert.equal(nodeStrideBytes, 12);
  assert.equal(evidence.rasteriser.grid.rowStride, columns.count * nodeStrideBytes);
  assert.equal(evidence.gridGenerator.scaleConstant.value, 3 << 16);

  const guard = -123456789;
  const grid = new Int32Array(GRID_INTS + 4).fill(guard);
  buildWarpGrid(grid, DUMPED_T);
  for (let extra = 0; extra < 4; extra += 1) {
    assert.equal(grid[GRID_INTS + extra], guard, 'the generator wrote past the grid');
  }

  // Row-major: the node the rasteriser reads at grid + row*492 + col*12 is the
  // node this loop wrote for (row - 13, col - 20).
  const single = new Int32Array(GRID_INTS);
  buildWarpGrid(single, DUMPED_T);
  const at = (13 - 13) * columns.count * 3 + (5 + 20) * 3;
  assert.deepEqual(
    [single[at], single[at + 1]],
    [gridDump.readInt32LE(at * 4), gridDump.readInt32LE(at * 4 + 4)],
  );

  // A pure function of T: same T, same bytes; a different T, different bytes.
  const again = new Int32Array(GRID_INTS);
  buildWarpGrid(again, DUMPED_T);
  assert.deepEqual(Array.from(again), Array.from(single));
  const moved = new Int32Array(GRID_INTS);
  buildWarpGrid(moved, DUMPED_T + 1);
  assert.notDeepEqual(Array.from(moved), Array.from(single));
});

// The composite, on inputs chosen so that each property decides the answer by
// itself. The original indexes an 8-bit table with a SIXTEEN-bit sum and
// clamps three channels independently; a 32-bit index reads past lites2 and a
// wrapping add turns a highlight into a hole.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field composite scrolls sixteen-bit, clamps at 255 and keeps byte 3', () => {
  assert.equal(evidence.composite.scrollIsSixteenBit, true);
  assert.equal(evidence.composite.texels, 0x10000);

  // The byte table is deliberately larger than 16 bits of index, so a 32-bit
  // add reads a DIFFERENT defined value rather than falling off the end.
  const byteTable = new Uint8Array(0x20000);
  byteTable[0x0100] = 5;
  byteTable[0x10100] = 6;
  byteTable[0x1000] = 100;

  const wordTable = new Uint16Array(0x10000);
  wordTable[0] = 0xff00;   // + 0x0200 carries out of sixteen bits
  wordTable[1] = 0x0e00;   // + 0x0200 = 0x1000, inside either reading
  const phase = 0x0200;

  const src = new Uint8Array(0x40000);
  src.set([10, 20, 30, 0x5a], 0);
  src.set([200, 250, 0, 0x11], 4);
  for (let texel = 2; texel < 0x10000; texel += 1) src[texel * 4 + 3] = texel & 0xff;

  const dst = new Uint8Array(0x40000).fill(0xcd);
  const returned = buildTexturePage(dst, src, byteTable, wordTable, phase);
  assert.equal(returned, dst);

  const addAt = (texel) => byteTable[scrollIndex(wordTable[texel], phase)];
  assert.deepEqual(Array.from(dst.subarray(0, 4)), [
    channelAdd(10, addAt(0)), channelAdd(20, addAt(0)), channelAdd(30, addAt(0)), 0x5a,
  ]);
  assert.deepEqual(Array.from(dst.subarray(4, 8)), [
    channelAdd(200, addAt(1)), channelAdd(250, addAt(1)), channelAdd(0, addAt(1)), 0x11,
  ]);
  // Both properties are decisive on these two texels rather than inert.
  assert.notEqual(byteTable[0x0100], byteTable[0x10100]);
  assert.equal(Math.min(255, 200 + 100), 255);
  assert.notEqual(Math.min(255, 200 + 100), (200 + 100) & 0xff);

  // Byte 3 is never touched, on every one of the 65,536 texels.
  for (let texel = 0; texel < 0x10000; texel += 1) {
    assert.equal(dst[texel * 4 + 3], src[texel * 4 + 3]);
  }

  // Only DX reaches ADD BP,DX, so an unmasked int32 phase is the same call.
  const wide = new Uint8Array(0x40000).fill(0xcd);
  buildTexturePage(wide, src, byteTable, wordTable, phase | 0x7fff0000);
  assert.deepEqual(Array.from(wide.subarray(0, 8)), Array.from(dst.subarray(0, 8)));
});

// The scroll phase at the dumped instant. 0xe9be is not a chosen number: it is
// the single 16-bit value that reproduces the dumped texture page, and the two
// rates and the two functions are read out of .rdata by address.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field phase is the 0xe9be the dumped texture page pins', () => {
  const { cosRate, sinRate, amplitude } = evidence.composite.phase.constants;
  assert.deepEqual([cosRate.address, cosRate.value], ['0x0041d230', 0.074]);
  assert.deepEqual([sinRate.address, sinRate.value], ['0x0041d220', 0.061]);
  assert.deepEqual([amplitude.address, amplitude.type, amplitude.value],
    ['0x0041d228', 'float', 120]);
  assert.notEqual(cosRate.value, sinRate.value);

  assert.equal(sectionPhase(DUMPED_T), expectedPhase);

  // The y term is a COSINE and the x term a SINE, at rates that are not
  // interchangeable: swapping either would move the phase at this T.
  const swappedFunctions = ((Math.trunc(Math.sin(DUMPED_T * 0.074) * 120) << 8)
    + Math.trunc(Math.cos(DUMPED_T * 0.061) * 120)) & 0xffff;
  const sharedRate = ((Math.trunc(Math.cos(DUMPED_T * 0.074) * 120) << 8)
    + Math.trunc(Math.sin(DUMPED_T * 0.074) * 120)) & 0xffff;
  assert.notEqual(swappedFunctions, 0xe9be);
  assert.notEqual(sharedRate, 0xe9be);

  // The y term is negative here, so the signed round trip through [ESP+0x74]
  // is load-bearing rather than inert at the instant that was measured.
  assert.ok(Math.trunc(Math.cos(DUMPED_T * 0.074) * 120) < 0);
});

// DECIDED: ONE TRUNCATION, OF THE SUM. `zilog.s04.field` [PROVEN] derives the
// phase with the same symbolic x87 machine that emits gridGenerator.terms, and
// it reports truncationsOfTheSum: 1 — FADDP at 0x004026bb runs immediately
// before the only _ftol in 0x0040269f-0x004026bd (0x004026bd), so the x term is
// never rounded on its own. The rejected two-truncation reading A + trunc(x) is
// kept in composite.phase.rejected rather than deleted, and this test is where
// the port is held to the right one of the two.
//
// This instant cannot decide it: the readings COINCIDE at T = 61.163368398142893
// (they differ only when cos(0.074T) and sin(0.061T) have opposite signs, which
// is not the case here), which is exactly why a green runtime check once sat on
// the wrong reading. Away from it — T = 21.34, well inside section 04's range —
// they differ by exactly 1, and the PORT FOLLOWS THE ONE-TRUNCATION READING.
// The executable's own verdict at a separating instant is the next test.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field phase readings coincide at the dumped T and diverge elsewhere', () => {
  assert.equal(phaseDerivation.truncationsOfTheSum, 1);
  assert.equal(phaseDerivation.ftolCalls.length, 2);
  assert.equal(phaseDerivation.ftolCalls[1].site, '0x004026bd');
  assert.equal(
    evidence.composite.phase.sites.find((s) => s.site === '0x004026bb').instruction,
    'FADDP',
  );

  const twoFtol = evalRejected(DUMPED_T);
  const oneFtol = evalDerived(DUMPED_T);
  assert.equal(twoFtol, oneFtol,
    'the dumped instant no longer separates the two readings');
  assert.equal(oneFtol & 0xffff, 0xe9be);

  const apartTwo = evalRejected(21.34);
  const apartOne = evalDerived(21.34);
  assert.notEqual(apartTwo, apartOne);
  assert.equal(Math.abs(apartTwo - apartOne), 1);
  // The port implements the truncation of the SUM, so it is apartOne it must
  // reproduce — 0xff74, not the rejected reading's 0xff73.
  assert.equal(sectionPhase(21.34) & 0xffff, expectedReading(21.34) & 0xffff);
  assert.equal(sectionPhase(21.34) & 0xffff, apartOne & 0xffff);

  // The divergence, measured rather than asserted, over the range section 04
  // actually reaches. Opposite signs is NECESSARY (the y term is an exact
  // integer, so the two readings can only part when the x term's truncation
  // crosses zero in the other direction) but not sufficient — the x term also
  // needs a nonzero fraction — which is why this asserts the implication in the
  // direction that holds and pins the COUNT rather than an iff.
  let samples = 0;
  let separated = 0;
  let opposite = 0;
  for (let T = 12; T <= 234 + 1e-9; T += 0.125) {
    const differs = evalDerived(T) !== evalRejected(T);
    const signsOppose = Math.cos(T * 0.074) * Math.sin(T * 0.061) < 0;
    samples += 1;
    if (differs) separated += 1;
    if (signsOppose) opposite += 1;
    assert.ok(!differs || signsOppose,
      `at T = ${T} the readings differ while cos(0.074T) and sin(0.061T) agree in sign`);
  }
  assert.equal(samples, 1777);
  assert.equal(separated, 1404, 'the two readings no longer part where the record says');
  assert.equal(opposite, 1408);
  // Not a rare corner: 79% of the section's own range decides between them, so
  // the order-20 dump's coincidence was luck, not a property of the section.
  assert.ok(separated / samples > 0.78);
});

// THE EXECUTABLE DECIDES. run-a and run-b are two independent runs of the probe
// at an instant CHOSEN because cos(0.074T) and sin(0.061T) have opposite signs
// there — the condition under which the two readings differ. Their grid,
// texture, warp and clock sha256 are identical (only the mingw build's own DLL
// hash differs), so this is a reproducible second instant and not a one-off.
//
// Hermetic half: the dumps are committed, so the T, the order and the two
// readings' disagreement are checked on a fresh clone. The half that needs
// pipesd.gfx and lites2.gfx — solving the page for the phase it pins — is the
// test below this one, because work/unpacked/ is gitignored.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field phase discriminator dumps are reproducible and separate the two readings', () => {
  assert.equal(DISCRIMINATOR.length, 2);
  const [a, b] = DISCRIMINATOR;
  for (const key of ['gridSha256', 'warpSha256', 'textureSha256', 'clockSha256']) {
    assert.equal(a.manifest[key], b.manifest[key],
      `run-a and run-b disagree on ${key}; the instant is not reproducible`);
  }
  // The word table is the same opaque input at both instants.
  assert.equal(a.manifest.warpSha256, run.warpSha256);
  // Same executable, same data, same container as the order-20 dump.
  for (const key of ['exeSha256', 'dataSha256', 'wineImage']) {
    assert.equal(a.manifest[key], run[key]);
  }
  assert.equal(a.manifest.exeSha256, evidence.artifact.sha256);

  for (const dump of DISCRIMINATOR) {
    assert.equal(dump.T, 159.59613537434711);
    assert.equal(dump.T, dump.manifest.T);
    assert.equal(dump.order, 21);
    assert.equal(dump.manifest.tMinRequested, 150);
    assert.equal(dump.texture.length, 0x40000);
    assert.equal(dump.grid.length, NODES * nodeStrideBytes);

    // This instant SEPARATES them, which is the whole reason it was dumped.
    const derived = evalDerived(dump.T) & 0xffff;
    const rejected = evalRejected(dump.T) & 0xffff;
    assert.notEqual(derived, rejected);
    assert.equal(Math.abs(derived - rejected), 1);
    assert.equal(derived, 0x56db);
    assert.equal(rejected, 0x56dc);
    assert.equal(sectionPhase(dump.T), expectedReading(dump.T) & 0xffff);
  }
});

// The composite against the executable's own texture page: pipesd.gfx plus a
// scrolled lookup into lites2.gfx, through the dumped word table, at the phase
// the clock implies. The two GFX files live under work/unpacked/, which is
// gitignored, so this arm skips on a fresh clone rather than lying.
const texturesDir = fileURLToPath(new URL('../unpacked/data/textures/', import.meta.url));
const textureInputs = ['pipesd.gfx', 'lites2.gfx'].map((name) => `${texturesDir}${name}`);
const inputsPresent = textureInputs.every((path) => existsSync(path));

// The container decodes before any comparison — a delta pass, a plane
// deinterleave, then a 24->32 expansion. Reading the file bytes straight would
// compare against an image the executable never held.
const loadGfx = (path) => {
  const file = readFileSync(path);
  const bits = file[0xc];
  const flags = file[0xd];
  const length = file.readUInt32LE(0xe);
  const offset = file.readUInt32LE(0x12);
  let data = Buffer.from(file.subarray(0x16 + offset, 0x16 + offset + length));
  if (flags & 2) {
    let sum = 0;
    for (let i = 0; i < length; i += 1) { sum += data[i]; data[i] = sum & 0xff; }
  }
  const bpp = (bits + 1) >> 3;
  if ((flags & 4) && bpp > 1) {
    const planar = Buffer.alloc(length);
    for (let pixel = 0; pixel * bpp < length; pixel += 1) {
      for (let lane = 0; lane < bpp; lane += 1) {
        planar[pixel * bpp + lane] = data[Math.trunc((length * lane + pixel * bpp) / bpp)];
      }
    }
    data = planar;
  }
  if (bits === 0x18) {
    const pixels = length / 3;
    const wide = Buffer.alloc(pixels * 4);
    for (let i = 0; i < pixels; i += 1) {
      wide[i * 4] = data[i * 3];
      wide[i * 4 + 1] = data[i * 3 + 1];
      wide[i * 4 + 2] = data[i * 3 + 2];
      wide[i * 4 + 3] = 0;
    }
    data = wide;
  }
  return data;
};

// Solve a dumped texture page for the ONE 16-bit scroll phase that reproduces
// it: dst[i] = satRGB(src[i] + byteTable[(uint16)(wordTable[i] + phase16)]), so
// 24 unsaturated texels are enough to reject 65,535 of the 65,536 candidates.
// The phase is never read out of the page and compared to itself — it is solved
// from the page and then required to be what sectionPhase(T) computes.
const solvePhase = (texture, warp, source, byteTable) => {
  const probe = [];
  for (let texel = 0; texel < 0x10000 && probe.length < 24; texel += 1) {
    const delta = texture[texel * 4] - source[texel * 4];
    if (delta > 0 && texture[texel * 4] < 255) probe.push([texel, delta]);
  }
  assert.equal(probe.length, 24, 'not enough unsaturated texels to pin the phase');
  const candidates = [];
  for (let candidate = 0; candidate < 0x10000; candidate += 1) {
    let ok = true;
    for (const [texel, delta] of probe) {
      if (byteTable[(warp[texel] + candidate) & 0xffff] !== delta) { ok = false; break; }
    }
    if (ok) candidates.push(candidate);
  }
  return candidates;
};

// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field composite reproduces all 262144 dumped texture-page bytes', {
  skip: inputsPresent ? false : 'work/unpacked/data/textures is absent (gitignored)',
}, () => {
  const [source, byteTable] = textureInputs.map(loadGfx);
  assert.equal(source.length, 0x40000);
  assert.equal(byteTable.length, 0x10000);
  assert.equal(textureDump.length, 0x40000);
  assert.equal(warpDump.length, 0x10000);

  const page = new Uint8Array(0x40000);
  buildTexturePage(page, source, byteTable, warpDump, sectionPhase(DUMPED_T));

  let bad = 0;
  for (let byte = 0; byte < textureDump.length; byte += 1) {
    if (page[byte] !== textureDump[byte]) bad += 1;
  }
  assert.equal(bad, 0, `${bad} of ${textureDump.length} texture bytes disagree`);

  // The phase must be the ONLY 16-bit value that reproduces the page: if
  // several did, the agreement above would be weak evidence.
  const candidates = solvePhase(textureDump, warpDump, source, byteTable);
  assert.equal(candidates.length, 1,
    `${candidates.length} scroll phases reproduce the sampled texels`);
  assert.equal(candidates[0], 0xe9be);
});

// THE MEASUREMENT THAT DECIDES THE TRUNCATION. At T = 159.59613537434711 the
// two readings differ, so the page the executable wrote is a verdict rather
// than a coincidence: it pins 0x56db, which is ONE truncation of the sum, and
// refutes the two-truncation reading's 0x56dc. Both dumped runs are solved
// independently, and the answer is required to be the port's sectionPhase — not
// merely "a phase that reproduces the page".
//
// pipesd.gfx and lites2.gfx are needed to solve, and work/unpacked/ is
// gitignored, so this skips on a fresh clone. The hermetic half of the same
// finding — that the two readings disagree at this T at all, and that the port
// follows the derived one — is asserted above without any gitignored input.
// EVIDENCE-TEST: zilog.s04.field [PROVEN]
test('Zilog s04 field phase at the discriminator instant is the 0x56db both dumped pages pin', {
  skip: inputsPresent ? false : 'work/unpacked/data/textures is absent (gitignored)',
}, () => {
  const [source, byteTable] = textureInputs.map(loadGfx);
  assert.equal(source.length, 0x40000);
  assert.equal(byteTable.length, 0x10000);

  for (const dump of DISCRIMINATOR) {
    const candidates = solvePhase(dump.texture, dump.warp, source, byteTable);
    assert.equal(candidates.length, 1,
      `${dump.dir}: ${candidates.length} scroll phases reproduce the sampled texels`);
    const pinned = candidates[0];
    assert.equal(pinned, 0x56db, `${dump.dir}: the page pins 0x${pinned.toString(16)}`);

    // The port reproduces what the executable wrote…
    assert.equal(sectionPhase(dump.T), expectedReading(dump.T) & 0xffff);
    assert.equal(expectedReading(dump.T) & 0xffff, pinned,
      `${dump.dir}: the expected reading does not reproduce the page`);
    // …and the rejected two-truncation reading does NOT.
    assert.notEqual(evalRejected(dump.T) & 0xffff, pinned);
    assert.equal(evalRejected(dump.T) & 0xffff, 0x56dc);

    // Not merely a phase that fits: the whole page, byte for byte, from the
    // dumped word table at that phase.
    const page = new Uint8Array(0x40000);
    buildTexturePage(page, source, byteTable, dump.warp, sectionPhase(dump.T));
    let bad = 0;
    for (let byte = 0; byte < dump.texture.length; byte += 1) {
      if (page[byte] !== dump.texture[byte]) bad += 1;
    }
    assert.equal(bad, 0, `${dump.dir}: ${bad} of ${dump.texture.length} texture bytes disagree`);
  }
});
