// s04-warp-table.test.mjs — micro-oracles for FUN_00404e00, the routine that
// fills Section 04's 0x20000-byte word table at 0x00402618, from the PROVEN
// record `zilog.s04.warp-table`.
//
// The load-bearing measurement is the same one the extractor makes and it is
// repeated here against the PORT: all 65,536 words of BOTH committed runtime
// dumps — work/re/runtime/s04-field/s04-field-warp.u16 (order 20) and
// .../phase-discriminator/run-a/s04-field-warp.u16 (order 21, a different T, an
// independent Wine run) — rebuilt by buildWarpTable from textures/pip_h.gfx.
// EXACT integer equality, because the routine is integer-only and "close" is a
// different table.
//
// WHICH ABSENCES ARE FAILURES AND WHICH ARE SKIPS. The two dumps are COMMITTED,
// so a missing one is a defect and this file FAILS on it (docs/EVIDENCE.md:
// `node --test` turns a child exit 77 into its own exit 1, so a state test
// cannot carry the precondition guard). textures/pip_h.gfx lives under the
// gitignored work/unpacked/, so the arms that need it SKIP with a printed
// reason. Everything else here runs on a synthetic GFX record built in this
// file and is hermetic on a fresh clone.
//
// WHAT A DUMP CANNOT STATE, and why each of these is a test rather than a
// remark. Both dumps are one source image through one routine, so they pin the
// answer without exhibiting its shape; four asymmetries in that shape are what a
// tidying port gets wrong, and each is measured on a page constructed to decide
// it by itself:
//
//   * THE TAPS ARE THREE APART AND OFF-CENTRE (x-1 and x+2, y-1 and y+2). A page
//     lit in exactly one column moves exactly two columns of the table, and
//     WHICH two names both offsets. A symmetric central difference moves a
//     different pair.
//   * THE SUBTRACTION IS EARLIER MINUS LATER. On that same page the two moved
//     columns carry +40 and -40, which is the opposite of what the reversed
//     reading gives, so the sign is read off the values and not asserted.
//   * THE LOW BYTE IS THE HORIZONTAL PAIR AND THE HIGH BYTE THE VERTICAL ONE.
//     One changed source pixel moves the LOW byte of the cell one column on and
//     the HIGH byte of the cell one row on — and neither the other half of
//     either cell.
//   * THE TWO HALVES ARE DISJOINT. The low half is masked at 0x00404e72 before
//     the shift, so a horizontal difference that leaves 0..255 cannot carry into
//     the vertical byte. Exhibited on cells where the unmasked low expression
//     really does leave that range.
//
// The identity ramp gets the cleanest statement of all: on an ALL-ZERO page the
// table must be exactly `x | (y << 8)`, which pins the ramp, the shift and which
// half is which in one equality.
//
// The bulk expectation is not re-typed either: `transfer.lowByte`,
// `.highByte` and `.word` are COMPILED OUT OF s04-warp-table-evidence.json, so a
// wrong expression in the record fails this file instead of being silently
// corrected by a second transcription.
//
// ZILOG_S04_WARP_TABLE_STATE_SABOTAGE flips one EXPECTED value (never the port)
// so the gate can be seen to fail on the property it names:
//   taps     — expect the horizontal pair symmetric (x-1, x+1)
//   reverse  — expect the subtraction to be later minus earlier
//   order    — expect the vertical difference in the LOW byte
//   shift    — expect the high byte packed with SHL 4
//   ramp     — expect no identity ramp
// Each mode must exit 1. An unknown mode is refused rather than run as the clean
// arm: a typo that quietly produced a green run is how a mode goes blind.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildWarpTable } from '../../web/js/section04-field.js';

const SABOTAGE = process.env.ZILOG_S04_WARP_TABLE_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'taps', 'reverse', 'order', 'shift', 'ramp']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// The ONE reading every expectation below is derived from. The clean arm is the
// record's; each sabotage mode replaces it with a reading the record refutes.
const EXPECTED_READING = {
  taps: { hTapB: 1 },
  reverse: { reversed: true },
  order: { swapHalves: true },
  shift: { shift: 4 },
  ramp: { ramp: false },
}[SABOTAGE] ?? {};

const at = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const evidence = JSON.parse(readFileSync(at('../re/s04-warp-table-evidence.json')));

// ---------------------------------------------------------------------------
// The committed dumps. readFileSync throwing here is the intended behaviour: a
// committed dump that is not on disk is a defect, not a missing precondition.

const DUMPS = [
  { dir: '', order: 20 },
  { dir: 'phase-discriminator/run-a/', order: 21 },
].map(({ dir, order }) => {
  const base = `../re/runtime/s04-field/${dir}`;
  const manifest = JSON.parse(readFileSync(at(`${base}run.json`)));
  const bytes = readFileSync(at(`${base}s04-field-warp.u16`));
  return {
    dir: dir || './',
    expectedOrder: order,
    manifest,
    bytes,
    words: new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2),
  };
});

// ---------------------------------------------------------------------------
// The expectation, in three forms: compiled out of the record, transcribed
// independently of the port, and constructed by hand on decisive pages.

const { lowByte, highByte, word } = evidence.transfer;
const compiledLow = new Function('src', 'x', 'y', `return (${lowByte});`);
const compiledHigh = new Function('src', 'x', 'y', `return (${highByte});`);
const compiledWord = new Function('lowByte', 'highByte', `return (${word});`);

// The record's own expressions, evaluated cell by cell. Not parameterised: this
// is what the evidence says, verbatim.
function recordTable(page) {
  const out = new Uint16Array(0x10000);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      out[y * 256 + x] = compiledWord(compiledLow(page, x, y), compiledHigh(page, x, y)) & 0xffff;
    }
  }
  return out;
}

// A second transcription, written out independently of the port and
// parameterised by the readings the record refutes. Two transcriptions agreeing
// proves nothing on its own — this exists so the refuted readings can be
// MEASURED rather than asserted.
function referenceTable(page, reading = {}) {
  const {
    hTapA = -1, hTapB = 2, vTapA = -1, vTapB = 2,
    ramp = true, shift = 8, swapHalves = false, reversed = false,
  } = reading;
  const out = new Uint16Array(0x10000);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const h = reversed
        ? page[y * 256 + ((x + hTapB) & 255)] - page[y * 256 + ((x + hTapA) & 255)]
        : page[y * 256 + ((x + hTapA) & 255)] - page[y * 256 + ((x + hTapB) & 255)];
      const v = reversed
        ? page[(((y + vTapB) & 255) * 256) + x] - page[(((y + vTapA) & 255) * 256) + x]
        : page[(((y + vTapA) & 255) * 256) + x] - page[(((y + vTapB) & 255) * 256) + x];
      const lo = (h + (ramp ? x : 0)) & 0xff;
      const hi = (v + (ramp ? y : 0)) & 0xff;
      out[y * 256 + x] = (swapHalves ? (hi | (lo << shift)) : (lo | (hi << shift))) & 0xffff;
    }
  }
  return out;
}

const mismatches = (a, b) => {
  let bad = 0;
  for (let i = 0; i < 0x10000; i += 1) if (a[i] !== b[i]) bad += 1;
  return bad;
};

// ---------------------------------------------------------------------------
// Synthetic GFX records. The port takes the RECORD, not the page, so every
// hermetic arm below has to build one — which also means the 22-byte header and
// the cumulative-delta pass are exercised on every one of these tests rather
// than only where pip_h.gfx happens to be present.

function encodeGfx8(page) {
  const record = new Uint8Array(22 + page.length);
  record.set([0x47, 0x46, 0x58, 0x3a], 0);          // 'GFX:'
  const view = new DataView(record.buffer);
  view.setUint32(4, 256, true);                      // width
  view.setUint32(8, 256, true);                      // height
  record[12] = 8;                                    // depth
  record[13] = 2;                                    // encoding: delta only
  view.setUint32(14, page.length, true);             // decodedBytes
  view.setUint32(18, 0, true);                       // dataOffset
  let previous = 0;
  for (let i = 0; i < page.length; i += 1) {
    record[22 + i] = (page[i] - previous) & 0xff;
    previous = page[i];
  }
  return record;
}

// Deterministic and structureless, so no symmetry of the page can hide a tidied
// tap: an xorshift, not an image.
function noisePage() {
  const page = new Uint8Array(0x10000);
  let state = 0x9e3779b9;
  for (let i = 0; i < page.length; i += 1) {
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5; state >>>= 0;
    page[i] = state & 0xff;
  }
  return page;
}

const NOISE_PAGE = noisePage();
const NOISE_TABLE = buildWarpTable(encodeGfx8(NOISE_PAGE));

// ---------------------------------------------------------------------------

// The dumps themselves, before anything is built from them. Checked against the
// sha256 each run.json recorded, so a silently re-recorded or truncated dump is
// a failure rather than a new baseline — and checked against each other, which
// is the measurement behind "the table carries no clock dependence".
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table dumps are the tables their run.json pins and carry no clock', () => {
  assert.equal(DUMPS.length, 2);
  for (const dump of DUMPS) {
    assert.equal(dump.bytes.length, 0x20000,
      `${dump.dir}: the dump is ${dump.bytes.length} bytes, not 0x20000`);
    assert.equal(sha256(dump.bytes), dump.manifest.warpSha256,
      `${dump.dir}s04-field-warp.u16 is not the file run.json pins under warpSha256`);
    assert.equal(dump.manifest.order, dump.expectedOrder);
    assert.equal(dump.manifest.exeSha256, evidence.artifact.sha256);
  }

  // Different tracker orders, different T, independent Wine runs — and the same
  // bytes. This is the measured half of "built once per section entry".
  const [twenty, twentyOne] = DUMPS;
  assert.notEqual(twenty.manifest.order, twentyOne.manifest.order);
  assert.notEqual(twenty.manifest.T, twentyOne.manifest.T);
  assert.equal(twenty.manifest.warpSha256, twentyOne.manifest.warpSha256,
    'the two dumps disagree: the table is not time-invariant after all');
  assert.equal(evidence.builtOncePerSectionEntry.call, '0x00402618');
  assert.equal(evidence.builtOncePerSectionEntry.frameLoopHead, '0x00402673');
  assert.ok(Number(evidence.builtOncePerSectionEntry.call)
    < Number(evidence.builtOncePerSectionEntry.frameLoopHead),
    'the call no longer precedes the frame-loop head');
});

// The whole point of the unit: the executable's own table, rebuilt from the
// original texture by the port. 65,536 of 65,536 words, twice, exactly.
const gfxPath = at('../unpacked/data/textures/pip_h.gfx');
const gfxPresent = existsSync(gfxPath);

// A second, independent transcription of the container — the loader's rules at
// 0x00409e04 — so the dump arm does not lean on the same gfx.js code path the
// port uses to decide what the source page is.
function decodePageIndependently(record, applyDelta = true) {
  const view = new DataView(record.buffer, record.byteOffset, record.byteLength);
  const length = view.getUint32(14, true);
  const offset = view.getUint32(18, true);
  const page = Uint8Array.prototype.slice.call(record, 22 + offset, 22 + offset + length);
  if (applyDelta) {
    let sum = 0;
    for (let i = 0; i < page.length; i += 1) { sum = (sum + page[i]) & 0xff; page[i] = sum; }
  }
  return page;
}

// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table reproduces all 65536 words of both dumped tables from pip_h.gfx', {
  skip: gfxPresent ? false : 'work/unpacked/data/textures/pip_h.gfx is absent (gitignored)',
}, () => {
  const record = readFileSync(gfxPath);
  assert.equal(sha256(record), evidence.source.sha256,
    'pip_h.gfx is not the file the record pins');

  const table = buildWarpTable(record);
  assert.equal(table.length, 0x10000);
  assert.equal(table.constructor, Uint16Array);

  const page = decodePageIndependently(record);
  assert.equal(sha256(page), evidence.source.pageSha256,
    'the independently decoded page is not the one the record pins');
  const expected = referenceTable(page, EXPECTED_READING);

  for (const dump of DUMPS) {
    assert.equal(mismatches(table, dump.words), 0,
      `${dump.dir}: ${mismatches(table, dump.words)} of 65536 words disagree with the port`);
    assert.equal(mismatches(expected, dump.words), 0,
      `${dump.dir}: the expected reading disagrees with the executable's own table`);
  }

  // Every reading the record refutes, re-measured against the same dump rather
  // than trusted: a count that drifted means the record and the tree have
  // parted, and a count of zero would mean the measurement stopped separating.
  const READINGS = new Map([
    ['the source is the RAW record bytes, without the GFX delta pass', 'raw'],
    ['the horizontal taps are symmetric (x-1, x+1)', { hTapB: 1 }],
    ['the vertical taps are symmetric (y-1, y+1)', { vTapB: 1 }],
    ['the subtraction is later minus earlier', { reversed: true }],
    ['there is no identity ramp', { ramp: false }],
    ['the vertical difference is the LOW byte', { swapHalves: true }],
    ['the high byte is shifted by 4', { shift: 4 }],
  ]);
  assert.equal(evidence.refuted.length, READINGS.size);
  const raw = decodePageIndependently(record, false);
  for (const entry of evidence.refuted) {
    const reading = READINGS.get(entry.reading);
    assert.ok(reading !== undefined, `the record refutes an unmapped reading "${entry.reading}"`);
    const candidate = reading === 'raw' ? referenceTable(raw) : referenceTable(page, reading);
    const bad = mismatches(candidate, DUMPS[0].words);
    assert.ok(bad > 0, `"${entry.reading}" reproduces the dump; it is no longer ruled out`);
    assert.equal(bad, entry.words,
      `"${entry.reading}" is wrong on ${bad} words, the record recorded ${entry.words}`);
  }
});

// The bulk shape, hermetically: the port against the record's own expressions,
// and against a second transcription, on a page with no structure to hide in.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table follows the record transfer expressions on a synthetic page', () => {
  assert.equal(evidence.transfer.entries, 0x10000);
  assert.equal(evidence.transfer.entryBytes, 2);
  assert.equal(evidence.function.x87Instructions, 0);

  assert.equal(mismatches(NOISE_TABLE, recordTable(NOISE_PAGE)), 0,
    'the port disagrees with the record\'s own lowByte/highByte/word expressions');
  assert.equal(mismatches(NOISE_TABLE, referenceTable(NOISE_PAGE, EXPECTED_READING)), 0,
    'the port disagrees with the expected reading');

  // The delta pass is load-bearing rather than incidental: reading the record's
  // stored bytes as the page is one of the readings the record refutes, and it
  // has to be visible here too, where pip_h.gfx may be absent.
  const stored = encodeGfx8(NOISE_PAGE).slice(22);
  assert.ok(mismatches(NOISE_TABLE, referenceTable(stored)) > 0,
    'the stored bytes and the delta-decoded page give the same table');
});

// The identity ramp, the shift and which half is which, in one equality: on an
// ALL-ZERO page every difference vanishes and the table must be exactly the
// identity displacement map `x | (y << 8)`. Without the ramp it would be 65,536
// zeros; with the halves swapped it would be `y | (x << 8)`; with SHL 4 it would
// alias the two axes together.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table is the identity ramp x | (y << 8) on a flat page', () => {
  const flat = new Uint8Array(0x10000);
  const table = buildWarpTable(encodeGfx8(flat));

  const { ramp = true, shift = 8, swapHalves = false } = EXPECTED_READING;
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const lo = ramp ? x : 0;
      const hi = ramp ? y : 0;
      const expected = (swapHalves ? (hi | (lo << shift)) : (lo | (hi << shift))) & 0xffff;
      assert.equal(table[y * 256 + x], expected,
        `cell (${x}, ${y}) is 0x${table[y * 256 + x].toString(16)}`);
    }
  }

  // Decisive rather than inert: the three readings this equality rules out give
  // a different table on this very page.
  assert.ok(mismatches(table, referenceTable(flat, { ramp: false })) > 0);
  assert.ok(mismatches(table, referenceTable(flat, { swapHalves: true })) > 0);
  assert.ok(mismatches(table, referenceTable(flat, { shift: 4 })) > 0);
});

// THE TAPS ARE THREE APART AND OFF-CENTRE, and the subtraction is earlier minus
// later. A page lit in exactly one column can only move the cells whose taps
// land on it, so the SET of moved columns names both offsets and the VALUES name
// the sign. This is what the dumps cannot say: they are one image, and a
// symmetric central difference over it is merely a different table, not a
// visibly different construction.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table horizontal taps are x-1 and x+2, earlier minus later', () => {
  const LIT_COLUMN = 100;
  const VALUE = 40;
  const page = new Uint8Array(0x10000);
  for (let y = 0; y < 256; y += 1) page[y * 256 + LIT_COLUMN] = VALUE;
  const table = buildWarpTable(encodeGfx8(page));

  const {
    hTapA = -1, hTapB = 2, reversed = false, ramp = true,
  } = EXPECTED_READING;
  // A tap at offset d reads column x + d, so the cell it moves is x = c - d.
  const expectedMoved = [(LIT_COLUMN - hTapA) & 0xff, (LIT_COLUMN - hTapB) & 0xff].sort((a, b) => a - b);

  const moved = [];
  for (let x = 0; x < 256; x += 1) {
    if ((table[x] & 0xff) !== ((ramp ? x : 0) & 0xff)) moved.push(x);
  }
  assert.deepEqual(moved, expectedMoved,
    `columns ${moved.join(', ')} moved; the taps say ${expectedMoved.join(', ')}`);
  assert.equal(moved.length, 2);
  assert.equal(Math.abs(moved[1] - moved[0]), 3,
    'the two taps are no longer three columns apart');

  // The sign, read off the values rather than asserted. The earlier tap enters
  // with a PLUS and the later one with a MINUS, so the cell at c - (-1) = c + 1
  // gains VALUE and the cell at c - 2 loses it.
  const sign = reversed ? -1 : 1;
  const gains = (LIT_COLUMN - hTapA) & 0xff;
  const loses = (LIT_COLUMN - hTapB) & 0xff;
  assert.equal(table[gains] & 0xff, ((ramp ? gains : 0) + sign * VALUE) & 0xff);
  assert.equal(table[loses] & 0xff, ((ramp ? loses : 0) - sign * VALUE) & 0xff);
  // Not a wash: the two readings of the sign differ on this page.
  assert.notEqual((VALUE) & 0xff, (-VALUE) & 0xff);

  // Every row behaves identically, because the horizontal pair never leaves its
  // own row — 65,536 cells checked, not the first 256.
  for (let y = 1; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      assert.equal(table[y * 256 + x] & 0xff, table[x] & 0xff,
        `row ${y} column ${x} disagrees with row 0: the horizontal pair left its row`);
    }
  }
});

// The same construction turned ninety degrees: a page lit in exactly one ROW
// moves exactly the cells whose VERTICAL taps land on it, and it moves their
// HIGH byte. y-1 and y+2, three rows apart, seeded by MOV EDX,0xffffff00 and
// reached by LEA ESI,[EDX + 0x300].
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table vertical taps are y-1 and y+2 and land in the high byte', () => {
  const LIT_ROW = 70;
  const VALUE = 33;
  const page = new Uint8Array(0x10000);
  for (let x = 0; x < 256; x += 1) page[LIT_ROW * 256 + x] = VALUE;
  const table = buildWarpTable(encodeGfx8(page));

  const {
    vTapA = -1, vTapB = 2, reversed = false, ramp = true, swapHalves = false,
  } = EXPECTED_READING;
  const half = (cell) => (swapHalves ? (cell & 0xff) : (cell >> 8));
  const expectedMoved = [(LIT_ROW - vTapA) & 0xff, (LIT_ROW - vTapB) & 0xff].sort((a, b) => a - b);

  const moved = [];
  for (let y = 0; y < 256; y += 1) {
    if (half(table[y * 256]) !== ((ramp ? y : 0) & 0xff)) moved.push(y);
  }
  assert.deepEqual(moved, expectedMoved,
    `rows ${moved.join(', ')} moved; the taps say ${expectedMoved.join(', ')}`);
  assert.equal(Math.abs(moved[1] - moved[0]), 3);

  const sign = reversed ? -1 : 1;
  const gains = (LIT_ROW - vTapA) & 0xff;
  const loses = (LIT_ROW - vTapB) & 0xff;
  assert.equal(half(table[gains * 256]), ((ramp ? gains : 0) + sign * VALUE) & 0xff);
  assert.equal(half(table[loses * 256]), ((ramp ? loses : 0) - sign * VALUE) & 0xff);

  // The vertical pair never leaves its own column: every column of a given row
  // carries the same high byte.
  for (let y = 0; y < 256; y += 1) {
    for (let x = 1; x < 256; x += 1) {
      assert.equal(half(table[y * 256 + x]), half(table[y * 256]),
        `row ${y} column ${x} disagrees with column 0: the vertical pair left its column`);
    }
  }
});

// THE TWO HALVES ARE DISJOINT. One changed source pixel moves the LOW byte of
// the cell one column on and the HIGH byte of the cell one row on, and neither
// touches the other half of either cell — so the low byte is a function of the
// horizontal pair alone and the high byte of the vertical pair alone. The mask
// at 0x00404e72 is then exhibited where it matters: on cells whose UNMASKED low
// expression leaves 0..255, where an unmasked packing would carry into the
// vertical byte.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table packs two disjoint halves and carries nothing between them', () => {
  const PX = 128;
  const PY = 90;
  const before = new Uint8Array(0x10000);
  const after = new Uint8Array(0x10000);
  after[PY * 256 + PX] = 200;
  const a = buildWarpTable(encodeGfx8(before));
  const b = buildWarpTable(encodeGfx8(after));

  const { hTapA = -1, vTapA = -1, swapHalves = false } = EXPECTED_READING;
  const lowHalf = (cell) => (swapHalves ? (cell >> 8) : (cell & 0xff));
  const highHalf = (cell) => (swapHalves ? (cell & 0xff) : (cell >> 8));

  // The cell whose EARLIER horizontal tap is that pixel.
  const hCell = (PY * 256) + ((PX - hTapA) & 0xff);
  assert.notEqual(lowHalf(b[hCell]), lowHalf(a[hCell]), 'the horizontal tap did not move');
  assert.equal(highHalf(b[hCell]), highHalf(a[hCell]),
    'a horizontal-only change moved the vertical byte');

  // The cell whose EARLIER vertical tap is that pixel.
  const vCell = (((PY - vTapA) & 0xff) * 256) + PX;
  assert.notEqual(highHalf(b[vCell]), highHalf(a[vCell]), 'the vertical tap did not move');
  assert.equal(lowHalf(b[vCell]), lowHalf(a[vCell]),
    'a vertical-only change moved the horizontal byte');

  // The mask, exhibited. On the noise page the unmasked low expression really
  // does leave 0..255 — and where it does, the high byte is still exactly the
  // vertical expression, so nothing carried.
  let outOfRange = 0;
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const unmasked = NOISE_PAGE[y * 256 + ((x - 1) & 0xff)]
        - NOISE_PAGE[y * 256 + ((x + 2) & 0xff)] + x;
      if (unmasked >= 0 && unmasked <= 0xff) continue;
      outOfRange += 1;
      assert.equal(NOISE_TABLE[y * 256 + x] >> 8, compiledHigh(NOISE_PAGE, x, y) & 0xff,
        `cell (${x}, ${y}): an out-of-range low half carried into the high byte`);
    }
  }
  assert.ok(outOfRange > 0, 'no cell exercises the mask; the disjointness is untested');
  assert.equal(evidence.transfer.packing.startsWith('the two halves are disjoint'), true);
});

// Shape facts the dump states only by its length: 65,536 words, row-major, one
// entry per cell, and both source axes wrapping toroidally rather than clamping
// — asserted where it is decisive, at the four corners of the page.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table is 65536 words row-major and samples the page toroidally', () => {
  assert.equal(NOISE_TABLE.length, 0x10000);
  assert.equal(NOISE_TABLE.BYTES_PER_ELEMENT * NOISE_TABLE.length, 0x20000);
  assert.equal(evidence.allocation.bytes, 0x20000);
  assert.equal(evidence.allocation.words, 0x10000);
  assert.equal(evidence.allocation.uniqueInProgram, true);

  // Row-major: cell (x, y) is at y * 256 + x, decided on a page whose only lit
  // pixel makes exactly one cell of one row differ from its neighbours.
  const page = new Uint8Array(0x10000);
  page[17 * 256 + 200] = 250;
  const table = buildWarpTable(encodeGfx8(page));
  assert.equal(mismatches(table, recordTable(page)), 0);
  assert.notEqual(table[17 * 256 + 201] & 0xff, 201);
  assert.equal(table[201] & 0xff, 201, 'the change leaked into row 0: the table is not row-major');

  // Toroidal, not clamped: column 0's earlier tap is column 255 and row 0's is
  // row 255. A page lit only on the far edge must therefore move the near one.
  const edge = new Uint8Array(0x10000);
  for (let y = 0; y < 256; y += 1) edge[y * 256 + 255] = 90;
  for (let x = 0; x < 256; x += 1) edge[255 * 256 + x] = 90;
  const wrapped = buildWarpTable(encodeGfx8(edge));
  assert.notEqual(wrapped[0] & 0xff, 0, 'column 0 does not wrap to column 255');
  assert.notEqual(wrapped[0] >> 8, 0, 'row 0 does not wrap to row 255');
  assert.equal(mismatches(wrapped, recordTable(edge)), 0);

  // A pure function of the record: no clock, no global, no hidden state.
  const again = buildWarpTable(encodeGfx8(NOISE_PAGE));
  assert.deepEqual(Array.from(again), Array.from(NOISE_TABLE));
  assert.equal(evidence.callSites.length, 1);
  assert.equal(evidence.callSites[0], '0x00402618');

  // …and it does not consume its argument. gfx.js writes the cumulative-delta
  // result back into `payload.slice(...)`, which COPIES for a plain Uint8Array
  // and ALIASES for a node Buffer, so a Buffer record would be delta-decoded in
  // place and the second call would read an already-decoded page. Both shapes
  // are exercised, and the bytes are required to survive the call.
  const asArray = encodeGfx8(NOISE_PAGE);
  const asBuffer = Buffer.from(asArray);
  const untouched = Buffer.from(asArray);
  const fromBuffer = buildWarpTable(asBuffer);
  assert.deepEqual(Array.from(fromBuffer), Array.from(NOISE_TABLE));
  assert.deepEqual(Array.from(asBuffer), Array.from(untouched),
    'buildWarpTable decoded its argument in place');
  assert.deepEqual(Array.from(buildWarpTable(asBuffer)), Array.from(NOISE_TABLE),
    'a second call on the same record gives a different table');
});

// The routine has no bounds check of its own — it indexes a 256-wide, 256-high,
// one-byte-per-pixel page unconditionally — so the header the record pins is a
// precondition of the port rather than a formality, and a record of another
// shape is refused instead of read past.
// EVIDENCE-TEST: zilog.s04.warp-table [PROVEN]
test('Zilog s04 warp table refuses a record that is not the shape the record pins', () => {
  const header = evidence.source.header;
  assert.deepEqual(
    [header.magic, header.width, header.height, header.depth,
      header.encoding, header.decodedBytes, header.dataOffset],
    ['GFX:', 256, 256, 8, 2, 0x10000, 0],
  );

  const good = encodeGfx8(NOISE_PAGE);
  assert.doesNotThrow(() => buildWarpTable(good));

  const mutate = (change) => {
    const record = good.slice();
    change(record, new DataView(record.buffer));
    return record;
  };
  const cases = [
    ['magic', mutate((r) => { r[0] = 0x48; }), /missing GFX: header/],
    ['width', mutate((r, v) => v.setUint32(4, 128, true)), /not 256x256/],
    ['height', mutate((r, v) => v.setUint32(8, 128, true)), /not 256x256/],
    ['depth', mutate((r) => { r[12] = 24; }), /not 8/],
    ['encoding', mutate((r) => { r[13] = 3; }), /not 2/],
    ['decodedBytes', mutate((r, v) => v.setUint32(14, 0x8000, true)), /not 65536/],
    ['dataOffset', mutate((r, v) => v.setUint32(18, 4, true)), /not 0/],
  ];
  for (const [what, record, message] of cases) {
    assert.throws(() => buildWarpTable(record), message,
      `a record with a wrong ${what} was accepted`);
  }
});
