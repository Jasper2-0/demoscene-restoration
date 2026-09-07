// rect.test.mjs — micro-oracles for FUN_004114b4, the cue-0x10 rectangle
//
// Every expected value here is either read out of rect-evidence.json, or is
// measured against the runtime dump under work/re/runtime/rect/ — the 0x2400
// colour table as the CALL SITE ITSELF passed it, the 24 logged argument
// tuples, and one whole-framebuffer before/after pair — or is an invariant no
// dump can state: that the y1 clamp can only ever fire on a rectangle whose row
// span is already negative, that byte 3 and every pixel outside the half-open
// span are untouched, that the routine is a pure function of the pixel it
// reads, and that no coordinate on this path survives a float32 rounding.
//
// ZILOG_RECT_STATE_SABOTAGE flips one EXPECTED value (never the port) so the
// gate can be seen to fail on the property it names:
//   clamp   — expect y1 to clamp DOWN to 199 rather than to 319
//   bias    — expect the post-shift bias to be 0x71 instead of 0x70
//   column  — expect output byte 2's red term to read column 7, not column 8
//   wrap    — expect the table products above 2^31 to SATURATE, not to wrap
// Each mode must exit 1. A mode that exits 0 means this file stopped measuring.
// An unknown mode is refused rather than run as the clean arm.
//
// THE FRAME PAIR DOES NOT EXERCISE THE WRAP. rect-evidence.json measures it: of
// the 30,033 table reads the replay performs, 0 land on any of the 236 entries
// above 2^31, because no pixel in that rectangle is bright enough. So the wrap
// is decided by the TABLE comparison below and not by the frame replay, which a
// saturating table would pass byte for byte.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  NATIVE_RECT_BIAS,
  NATIVE_RECT_COEFFICIENTS,
  NATIVE_RECT_COLUMNS,
  applyNativeRect,
  buildNativeRectTable,
  nativeRectDrivers,
  nativeRectSpans,
  rectDrawsOnCue,
  section04RectArguments,
  section05RectArguments,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/rect-evidence.json', import.meta.url),
)));

const SABOTAGE = process.env.ZILOG_RECT_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'clamp', 'bias', 'column', 'wrap']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// ---------------------------------------------------------------------------
// Expected values. Only these four are sabotaged.

// CMP EBX,0x13f / MOV EBX,0x13f at 0x004114d8: 319, the X maximum, on the Y
// axis. Not 199, and not a bug to be corrected in the port.
const expectedY1Clamp = SABOTAGE === 'clamp' ? 199 : 319;
// ADD EAX,0x70 at 0x00411553 / 0x00411570 / 0x0041158e.
const expectedBias = SABOTAGE === 'bias' ? 0x71 : 0x70;
// The (output byte, input byte) -> column map derived at 0x0041153e..0x00411584.
const expectedColumns = SABOTAGE === 'column'
  ? [[0, 1, 2], [3, 4, 5], [6, 7, 7]]
  : [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
// _ftol keeps the low 32 bits of a qword FISTP: a product above 2^31 WRAPS.
const expectedEntry = (index, coefficient) => (SABOTAGE === 'wrap'
  ? Math.max(-2147483648, Math.min(2147483647, Math.trunc(index * coefficient)))
  : Math.trunc(index * coefficient) | 0);

// The per-pixel transform, written out independently of the port so the bias
// and the column map are expectations rather than a re-run of the code under
// test. Input bytes are (blue, green, red) = memory bytes 0, 1, 2.
const expectPixel = (table, blue, green, red) => expectedColumns.map((row) => {
  const sum = (table[row[0] * 256 + blue]
    + table[row[1] * 256 + green]
    + table[row[2] * 256 + red]) | 0;
  return ((sum >>> 24) + expectedBias) & 0xff;
});

// ---------------------------------------------------------------------------
// The runtime dump. run.json pins the exe, the data, the stub and the Wine
// image the numbers below were measured under -- AND the sha256 of each of the
// five files it produced. Those are checked here rather than taken on trust:
// without it this file measures whatever bytes happen to sit in the dump
// directory, and a silently re-recorded or truncated dump would arrive as a new
// baseline instead of as a failure. s04-field.test.mjs does the same.

const runtimeUrl = (name) => fileURLToPath(new URL(`../re/runtime/rect/${name}`, import.meta.url));
const run = JSON.parse(readFileSync(runtimeUrl('run.json')));
const dumpSha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const dumpFile = (name, key) => {
  const bytes = readFileSync(runtimeUrl(name));
  assert.equal(dumpSha256(bytes), run[key],
    `runtime/rect/${name} is not the file run.json pins under ${key}`);
  return bytes;
};
const dumpedTableBytes = dumpFile('rect-table.u32', 'tableSha256');
const layoutBytes = dumpFile('rect-layout.u32', 'layoutSha256');
const callBytes = dumpFile('rect-calls.u32', 'callsSha256');
const beforeFrame = dumpFile('rect-before.bgra', 'beforeSha256');
const afterFrame = dumpFile('rect-after.bgra', 'afterSha256');

const layout = Array.from(
  { length: layoutBytes.length / 4 },
  (_, index) => layoutBytes.readUInt32LE(index * 4),
);
const LOGGED_CALLS = layout[0];
const CALL_FIELDS = layout[2];
const loggedCalls = Array.from({ length: LOGGED_CALLS }, (_, index) => {
  const at = index * CALL_FIELDS * 4;
  const signed = (field) => callBytes.readInt32LE(at + field * 4);
  const unsigned = (field) => callBytes.readUInt32LE(at + field * 4);
  return {
    site: unsigned(0),
    x1: signed(1),
    y1: signed(2),
    x2: signed(3),
    y2: signed(4),
    order: signed(5),
    row: signed(6),
    cue: unsigned(7),
    frame: unsigned(10),
  };
});

// The table the intercepted CALL passed, as int32.
const dumpedTable = new Int32Array(2304);
for (let index = 0; index < dumpedTable.length; index += 1) {
  dumpedTable[index] = dumpedTableBytes.readInt32LE(index * 4);
}

// ---------------------------------------------------------------------------

// Six cdecl dwords in this order, then four clamps applied BEFORE the spans.
// The clamp set is asymmetric and one of it is against the wrong axis: y1 is
// lowered to 319, the X maximum. A port that "fixed" that to 199, or that
// added the missing x2 <= 319 and y1 >= 0 guards, would be a different
// routine — and the fix would be invisible on the 24 sampled calls, where
// every clamp is inert.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect clamps x1 and x2 up to 0, y2 down to 199 and y1 down to 319', () => {
  assert.equal(evidence.callConvention.signature, 'FUN_004114b4(dest, x1, y1, x2, y2, table)');
  assert.deepEqual(
    evidence.callConvention.arguments.slice(0, 6).map((entry) => [entry.argument, entry.stack]),
    [['dest', 'EBP+0x8'], ['x1', 'EBP+0xc'], ['y1', 'EBP+0x10'],
      ['x2', 'EBP+0x14'], ['y2', 'EBP+0x18'], ['table', 'EBP+0x1c']],
  );
  assert.match(evidence.clamps.order, /^clamped BEFORE the spans/);

  const clampOf = (argument) => {
    const entry = evidence.clamps.entries.find((item) => item.argument === argument);
    assert.ok(entry, `no clamp recorded for ${argument}`);
    return entry;
  };
  assert.equal(clampOf('x1').clampedTo, 0);
  assert.equal(clampOf('x1').testAt, '0x004114ce');
  assert.equal(clampOf('x2').clampedTo, 0);
  assert.equal(clampOf('x2').testAt, '0x004114e5');
  assert.equal(clampOf('y2').clampedTo, 199);
  assert.equal(clampOf('y2').testAt, '0x004114ef');
  assert.equal(clampOf('y1').clampedTo, expectedY1Clamp);
  assert.equal(clampOf('y1').testAt, '0x004114d8');

  // x1 and x2 are RAISED to 0 and never lowered; 400 stays 400.
  assert.equal(nativeRectSpans(-5, 10, 20, 30).x1, 0);
  assert.equal(nativeRectSpans(400, 10, 20, 30).x1, 400);
  assert.equal(nativeRectSpans(10, 10, -4, 30).x2, 0);
  assert.equal(nativeRectSpans(10, 10, 400, 30).x2, 400);
  // y2 is LOWERED to 199 and never raised; y1 is LOWERED to 319 and never
  // raised, so a negative y1 stays negative.
  assert.equal(nativeRectSpans(0, 0, 10, 250).y2, 199);
  assert.equal(nativeRectSpans(0, 0, 10, -8).y2, -8);
  assert.equal(nativeRectSpans(0, 400, 10, 500).y1, expectedY1Clamp);
  assert.equal(nativeRectSpans(0, -6, 10, 100).y1, -6);

  // THE INVARIANT NO DUMP CAN STATE. y1 clamps DOWN to 319 while y2 clamps
  // DOWN to 199, so whenever the y1 clamp fires the clamped y1 (319) is above
  // every possible clamped y2 (<= 199) and the row span is necessarily
  // negative. The clamp cannot produce a drawable rectangle: it can only turn
  // an off-screen one into the 2^32 row wrap.
  for (const y2 of [-1, 0, 199, 200, 4096]) {
    const span = nativeRectSpans(0, 320, 10, y2);
    assert.equal(span.y1, expectedY1Clamp);
    assert.ok(span.rows < 0, `y1 clamp with y2 ${y2} left rows ${span.rows}`);
  }
});

// SUB ECX,EAX at 0x004114fc and SUB EDX,EBX at 0x00411504 run AFTER the
// clamps, and the spans are half-open: columns x1..x2-1, rows y1..y2-1.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect spans are half-open and measured on the clamped rectangle', () => {
  assert.equal(evidence.geometry.columns, 'x1 .. x2-1 inclusive (half-open)');
  assert.equal(evidence.geometry.rows, 'y1 .. y2-1 inclusive (half-open)');
  assert.equal(evidence.geometry.pitchBytes, 1280);
  assert.equal(evidence.geometry.bytesPerPixel, 4);

  assert.deepEqual(
    { ...nativeRectSpans(2, 3, 5, 6) },
    { x1: 2, y1: 3, x2: 5, y2: 6, columns: 3, rows: 3 },
  );
  // The spans are of the CLAMPED rectangle: -4 becomes 0, so 10 columns, not 14.
  assert.equal(nativeRectSpans(-4, 0, 10, 4).columns, 10);
  assert.equal(nativeRectSpans(0, 0, 10, 400).rows, 199);

  const table = buildNativeRectTable();
  const frame = new Uint8Array(320 * 200 * 4);
  for (let at = 0; at < frame.length; at += 4) {
    const pixel = at >> 2;
    frame[at] = pixel & 0xff;
    frame[at + 1] = (pixel >> 3) & 0xff;
    frame[at + 2] = (pixel >> 6) & 0xff;
    frame[at + 3] = 0x5a;
  }
  const original = Uint8Array.from(frame);
  const result = applyNativeRect(frame, 2, 3, 5, 6, table);

  assert.deepEqual({ ...result }, {
    x1: 2,
    y1: 3,
    x2: 5,
    y2: 6,
    columns: 3,
    rows: 3,
    baseByte: (2 + 3 * 320) * 4,
    pixelsTransformed: 9,
    bytesAdvanced: 3 * 1280,
  });

  // Exactly columns 2..4 of rows 3..5, each byte the independent expectation.
  for (let y = 0; y < 200; y += 1) {
    for (let x = 0; x < 320; x += 1) {
      const at = (y * 320 + x) * 4;
      const inside = x >= 2 && x < 5 && y >= 3 && y < 6;
      const expected = inside
        ? expectPixel(table, original[at], original[at + 1], original[at + 2])
        : [original[at], original[at + 1], original[at + 2]];
      assert.deepEqual(
        [frame[at], frame[at + 1], frame[at + 2]], expected,
        `pixel ${x},${y}`,
      );
    }
  }
});

// The table is GENERATED, so it is compared bit-for-bit against the block the
// call site itself passed rather than argued from the CRT's documented
// behaviour. Two readings that are wrong exactly where the effect is most
// visible are ruled out by the same dump: flooring and saturating.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect builds its table by truncation toward zero, wrapping modulo 2^32', () => {
  assert.equal(evidence.table.builder, 'FUN_00404d20');
  assert.equal(evidence.table.allocation.bytes, 9216);
  assert.equal(evidence.table.conversion.imports.dll, 'MSVCRT.dll');
  assert.equal(evidence.table.conversion.imports.name, '_ftol');
  assert.equal(evidence.table.conversion.thunk, '0x00407036');
  assert.equal(evidence.table.conversion.slot, '0x0041d034');
  // The nine doubles, and which column each one builds. A transcription slip
  // here is the whole effect, so the port's array is checked term by term
  // against the PE reading the extractor recorded, including the address.
  assert.equal(NATIVE_RECT_COEFFICIENTS.length, 9);
  for (const [column, entry] of evidence.table.columns.entries()) {
    assert.equal(entry.column, column);
    assert.equal(entry.constant, `0x${(0x0041d3b0 - 8 * column).toString(16).padStart(8, '0')}`);
    assert.equal(NATIVE_RECT_COEFFICIENTS[column], entry.value, `column ${column}`);
  }

  const table = buildNativeRectTable();
  assert.equal(table.length, 2304);
  assert.equal(table.constructor, Int32Array);

  let mismatches = 0;
  let wrapped = 0;
  let flooringWouldDiffer = 0;
  let saturatingWouldDiffer = 0;
  for (let column = 0; column < 9; column += 1) {
    const coefficient = NATIVE_RECT_COEFFICIENTS[column];
    for (let index = 0; index < 256; index += 1) {
      const dumped = dumpedTable[column * 256 + index];
      const built = table[column * 256 + index];
      if (built !== dumped) mismatches += 1;
      assert.equal(built, expectedEntry(index, coefficient), `column ${column} entry ${index}`);
      const product = Math.trunc(index * coefficient);
      if (product !== built) wrapped += 1;
      if (Math.floor(index * coefficient) !== product) flooringWouldDiffer += 1;
      if (Math.max(-2147483648, Math.min(2147483647, product)) !== dumped) {
        saturatingWouldDiffer += 1;
      }
    }
  }
  assert.equal(mismatches, 0, 'the built table must equal the dumped table');
  assert.equal(mismatches, evidence.runtime.tableMismatches);
  // 236 entries exceed 2^31 and are kept modulo 2^32; those are exactly the
  // entries a saturating reading gets wrong. 1,530 entries distinguish
  // truncation toward zero from flooring.
  assert.equal(wrapped, evidence.table.precision.entriesAbove2pow31);
  assert.equal(saturatingWouldDiffer, evidence.runtime.mismatchedIfSaturated);
  assert.equal(flooringWouldDiffer, evidence.runtime.mismatchedIfFloored);
  assert.equal(wrapped, 236);
  assert.equal(flooringWouldDiffer, 1530);
  // Measured with BigInt by the extractor: no entry depends on the x87
  // precision-control setting, which is why a plain double multiply is exact.
  assert.equal(evidence.table.precision.entriesWhoseExactAndDoubleRoundedProductsDiffer, 0);

  // The column map, derived from the two bodies and paired. Output byte c
  // reads columns 3c, 3c+1, 3c+2, always indexed (blue, green, red).
  assert.deepEqual(NATIVE_RECT_COLUMNS.map((row) => [...row]), expectedColumns);
  assert.deepEqual(
    evidence.perPixel.matrix.map((row) => row.terms.map((term) => term.column)),
    [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
  );
  assert.deepEqual(
    evidence.perPixel.matrix.map((row) => row.terms.map((term) => term.inputByte)),
    [[0, 1, 2], [0, 1, 2], [0, 1, 2]],
  );
  assert.equal(NATIVE_RECT_BIAS, expectedBias);
});

// THE DIFFERENTIAL ORACLE. One whole framebuffer captured immediately before
// an intercepted Section 04 call and one immediately after, from the original
// running under Wine. The port replays the call on the before-frame and must
// reproduce every one of the 256,000 bytes — including the 10,011 the call
// changed and the 245,989 it did not.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect reproduces the runtime before/after pair in all 256,000 bytes', () => {
  assert.equal(run.exeSha256, evidence.artifact.sha256);
  assert.deepEqual(run.patchedCallSites, [
    '0x00402a1a -> FUN_004114b4', '0x00402e62 -> FUN_004114b4',
  ]);
  assert.equal(beforeFrame.length, 320 * 200 * 4);
  assert.equal(afterFrame.length, 320 * 200 * 4);

  const pair = loggedCalls[0];
  assert.deepEqual(
    { x1: pair.x1, y1: pair.y1, x2: pair.x2, y2: pair.y2, order: pair.order, row: pair.row, cue: pair.cue },
    evidence.runtime.pairArguments,
  );

  // Replayed twice: once with the table the call site passed, once with the
  // table the port builds. Both must land on the original's own bytes.
  for (const [label, table] of [['dumped', dumpedTable], ['built', buildNativeRectTable()]]) {
    const replay = new Uint8Array(beforeFrame);
    const result = applyNativeRect(replay, pair.x1, pair.y1, pair.x2, pair.y2, table);
    assert.equal(result.columns, pair.x2 - pair.x1);
    assert.equal(result.rows, pair.y2 - pair.y1);

    let differ = 0;
    let changed = 0;
    let changedOutside = 0;
    let laneThreeTouched = 0;
    for (let at = 0; at < afterFrame.length; at += 1) {
      if (replay[at] !== afterFrame[at]) differ += 1;
      if (beforeFrame[at] !== afterFrame[at]) {
        changed += 1;
        const pixel = at >> 2;
        const x = pixel % 320;
        const y = (pixel / 320) | 0;
        if (!(x >= pair.x1 && x < pair.x2 && y >= pair.y1 && y < pair.y2)) changedOutside += 1;
        if ((at & 3) === 3) laneThreeTouched += 1;
      }
    }
    assert.equal(differ, 0, `${label} table: replay differs from the original's frame`);
    assert.equal(differ, evidence.runtime.replayMismatchedBytes);
    assert.equal(changed, evidence.runtime.bytesChangedByTheCall);
    assert.equal(changed, 10011);
    assert.equal(changedOutside, evidence.runtime.bytesChangedOutsideTheRectangle);
    assert.equal(changedOutside, 0);
    assert.equal(laneThreeTouched, 0, `${label} table: the original changed a byte 3`);

    // And the same frame against the independently written expectation, so the
    // bias and the column map are measured here too and not only inherited
    // from the runtime bytes.
    for (let y = pair.y1; y < pair.y2; y += 1) {
      for (let x = pair.x1; x < pair.x2; x += 1) {
        const at = (y * 320 + x) * 4;
        assert.deepEqual(
          [replay[at], replay[at + 1], replay[at + 2]],
          expectPixel(table, beforeFrame[at], beforeFrame[at + 1], beforeFrame[at + 2]),
          `${label} table: pixel ${x},${y}`,
        );
      }
    }
  }
});

// Byte 3 is never read and never written (the fetch at 0x00411533-3c takes
// bytes 0, 1 and 2 into EBX/ECX/EDX and nothing else), and the whole pixel is
// read before any store, so the transform is a pure function of the pixel that
// was there. A port that recomputed the red term from the blue byte it had
// just written would agree on grey pixels and disagree on everything else.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect leaves byte 3 alone and is a pure function of the pixel it read', () => {
  assert.equal(evidence.perPixel.inputBytes[3].channel, 'padding');
  assert.equal(evidence.perPixel.inputBytes[3].note, 'never read, never written');
  assert.match(evidence.perPixel.inPlace, /^the pixel is read once/);

  const table = buildNativeRectTable();
  // Two pixels differing only in byte 3, and a third that is the FIRST pixel's
  // colour: identical inputs must give identical outputs, and byte 3 must come
  // through untouched in every case.
  const frame = new Uint8Array(4 * 4);
  frame.set([200, 30, 90, 0x00], 0);
  frame.set([200, 30, 90, 0xff], 4);
  frame.set([1, 2, 3, 0x7e], 8);
  frame.set([1, 2, 3, 0x11], 12);
  applyNativeRect(frame, 0, 0, 4, 1, table);

  assert.deepEqual([frame[0], frame[1], frame[2]], expectPixel(table, 200, 30, 90));
  assert.deepEqual([frame[4], frame[5], frame[6]], expectPixel(table, 200, 30, 90));
  assert.deepEqual([frame[8], frame[9], frame[10]], expectPixel(table, 1, 2, 3));
  assert.deepEqual([frame[3], frame[7], frame[11], frame[15]], [0x00, 0xff, 0x7e, 0x11]);

  // No clamping of the result anywhere: the byte store is a modulo-256 keep,
  // so an output above 255 comes back low rather than pinned at 255. Over the
  // whole 256-cube of inputs the port and the expectation agree byte for byte,
  // and the result really does wrap.
  let wrappedOutputs = 0;
  for (let blue = 0; blue < 256; blue += 17) {
    for (let green = 0; green < 256; green += 13) {
      for (let red = 0; red < 256; red += 11) {
        const pixel = new Uint8Array([blue, green, red, 0x33]);
        applyNativeRect(pixel, 0, 0, 1, 1, table);
        const expected = expectPixel(table, blue, green, red);
        assert.deepEqual([pixel[0], pixel[1], pixel[2]], expected, `${blue},${green},${red}`);
        for (const [channel, row] of NATIVE_RECT_COLUMNS.entries()) {
          const sum = (table[row[0] * 256 + blue]
            + table[row[1] * 256 + green]
            + table[row[2] * 256 + red]) | 0;
          if ((sum >>> 24) + NATIVE_RECT_BIAS > 255) {
            wrappedOutputs += 1;
            assert.equal(pixel[channel], ((sum >>> 24) + NATIVE_RECT_BIAS) & 0xff);
          }
        }
      }
    }
  }
  assert.ok(wrappedOutputs > 0, 'the modulo-256 store must actually be exercised');
});

// There is NO rejection test in this routine. Both loops are do-while, so a
// zero or negative span wraps its counter and runs 2^32 iterations. Drawing
// nothing would be a behaviour the executable does not have, so the port
// refuses the call and names the instructions — the same choice
// drawNativeOverlay makes for its zero-length run.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect refuses the spans the original loops 2^32 times on', () => {
  assert.equal(evidence.clamps.rejection,
    'NONE. Both loops are do-while; a zero or negative span wraps its counter.');
  const loopAt = (site) => evidence.geometry.loop.find((entry) => entry.site === site);
  assert.equal(loopAt('0x00411598').instruction, 'JNZ 0x00411533');
  assert.equal(loopAt('0x00411597').instruction, 'DEC ESI');
  assert.equal(loopAt('0x004115aa').instruction, 'DEC dword ptr [0x0041e800]');
  assert.equal(loopAt('0x004115b0').instruction, 'JNZ 0x0041152d');

  const table = buildNativeRectTable();
  const frame = new Uint8Array(320 * 200 * 4);
  for (const [x1, y1, x2, y2] of [[10, 10, 10, 20], [10, 10, 20, 10], [20, 10, 10, 20], [10, 20, 20, 10]]) {
    assert.throws(
      () => applyNativeRect(frame, x1, y1, x2, y2, table),
      /loops 2\^32 times here/,
      `${x1},${y1},${x2},${y2}`,
    );
  }
  // The rectangle the y1 clamp produces is one of them, by the invariant above.
  assert.throws(() => applyNativeRect(frame, 10, 400, 20, 500, table), /loops 2\^32 times here/);
  assert.deepEqual(Array.from(frame.slice(0, 8)), [0, 0, 0, 0, 0, 0, 0, 0]);

  // Argument 6 is a 9,216-byte table pointer. A colour, an intensity or an
  // intensity pair is refused rather than indexed.
  assert.throws(() => applyNativeRect(frame, 0, 0, 4, 4, 0xff8040), /Int32Array of 2304 entries/);
  assert.throws(() => applyNativeRect(frame, 0, 0, 4, 4, new Int32Array(256)),
    /Int32Array of 2304 entries/);
});

// The two call sites. Four subtractions decide the sign of two coordinates at
// each site and all four are FSUB ST0,ST1 = ST(0) - ST(1); FSUBR would send
// each rectangle the other way, and both of nowhere's shipped visual bugs were
// exactly one reversed x87 op. Nothing on this path crosses a float32
// boundary: the extractor asserts there is no FST/FSTP to memory in either
// caller window, and the last assertion here shows that a port which rounded
// the sines to float32 would compute a different rectangle.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect call sites build both rectangles from two sines with FSUB ST0,ST1', () => {
  const x87At = (site) => evidence.x87.sites.find((entry) => entry.site === site);
  for (const site of ['0x004029eb', '0x00402a09', '0x00402e40', '0x00402e50']) {
    assert.equal(x87At(site).instruction, 'FSUB ST0,ST1', site);
  }
  assert.equal(x87At('0x00402995').instruction, 'FADD ST0,ST0');
  assert.equal(x87At('0x004029de').instruction, 'FADD ST0,ST2');
  assert.match(evidence.x87.f32Boundaries, /^NONE\./);

  const site04 = evidence.callers.find((entry) => entry.site === '0x00402a1a');
  const site05 = evidence.callers.find((entry) => entry.site === '0x00402e62');
  assert.equal(site04.section, '04');
  assert.equal(site05.section, '05');
  assert.deepEqual(
    [site04.x1, site04.y1, site04.x2, site04.y2],
    ['trunc((order*10 - (sin((T + T)) * 7)))',
      'trunc((100 - (sin((T * 1.3)) * 7)))',
      'trunc((order*10 + 60 + (sin((T + T)) * 7)))',
      'trunc(((sin((T * 1.3)) * 7) + 160))'],
  );
  assert.deepEqual(
    [site05.x1, site05.y1, site05.x2, site05.y2],
    ['trunc((20 - (sin((T + T)) * 7)))',
      'trunc((20 - (sin((T * 1.3)) * 7)))',
      'trunc(((sin((T + T)) * 7) + 300))',
      'trunc(((sin((T * 1.3)) * 7) + 40))'],
  );
  for (const caller of [site04, site05]) {
    assert.equal(caller.dest, 'primaryFramebuffer');
    assert.equal(caller.guard.bit, '0x10');
    assert.equal(caller.guard.of, 'the synchro byte at 0x0041f1a0');
    assert.equal(caller.table, 'frameSlot[ESP+0x58]');
  }
  assert.equal(site04.guard.testAt, '0x00402997');
  assert.equal(site05.guard.testAt, '0x00402dfa');

  // The amplitude is 7.0f (0x0041d2c8) on both sines: at T = pi/4 the first
  // sine is exactly 1, so a must be exactly 7.
  assert.equal(nativeRectDrivers(Math.PI / 4).a, 7);
  for (const T of [0, 0.5, 1.75, 12.25, 91.5]) {
    const drivers = nativeRectDrivers(T);
    assert.equal(drivers.a, Math.sin(T + T) * 7);
    assert.equal(drivers.b, Math.sin(T * 1.3) * 7);
    // The subtraction direction, at the port: NOT reversed.
    assert.deepEqual(section04RectArguments(21, drivers), {
      x1: Math.trunc(210 - drivers.a),
      y1: Math.trunc(100 - drivers.b),
      x2: Math.trunc(270 + drivers.a),
      y2: Math.trunc(drivers.b + 160),
    });
    assert.deepEqual(section05RectArguments(drivers), {
      x1: Math.trunc(20 - drivers.a),
      y1: Math.trunc(20 - drivers.b),
      x2: Math.trunc(drivers.a + 300),
      y2: Math.trunc(drivers.b + 40),
    });
    // A reversed FSUB would put x1 the other side of the left edge whenever
    // the sine is not zero, which is what the mnemonic assertions above rule
    // out at the instruction and this one shows in pixels.
    if (drivers.a !== 0) {
      assert.notEqual(section05RectArguments(drivers).x1, Math.trunc(drivers.a - 20));
    }
  }

  // NO f32 BOUNDARY. Search a fixed grid for a clock where rounding the sines
  // to float32 would move a coordinate, then assert the port takes the
  // unrounded one. The search is deterministic and must succeed — if it ever
  // stops finding a witness this assertion says so instead of passing quietly.
  let witness = null;
  for (let step = 0; step < 20000 && witness === null; step += 1) {
    const T = step * 0.001;
    const drivers = nativeRectDrivers(T);
    const rounded = { a: Math.fround(drivers.a), b: Math.fround(drivers.b) };
    const exact = section04RectArguments(19, drivers);
    const froundedX1 = Math.trunc(Math.fround(190 - rounded.a));
    const froundedY1 = Math.trunc(Math.fround(100 - rounded.b));
    if (froundedX1 !== exact.x1 || froundedY1 !== exact.y1) {
      witness = { T, drivers, exact, froundedX1, froundedY1 };
    }
  }
  assert.ok(witness, 'no clock found where float32 rounding changes a coordinate');
  const recomputed = section04RectArguments(19, nativeRectDrivers(witness.T));
  assert.deepEqual(recomputed, witness.exact);
  assert.ok(
    recomputed.x1 !== witness.froundedX1 || recomputed.y1 !== witness.froundedY1,
    'the port must take the unrounded coordinate',
  );
});

// Every argument tuple the original actually produced. The probe does not log
// T — the section base that turns fmodMs into a clock is not in the record —
// so each tuple is solved for the sine pair it implies and the port must then
// reproduce ALL FOUR coordinates from that single pair. A wrong constant, a
// wrong width or a reversed subtraction leaves no pair that does.
// EVIDENCE-TEST: zilog.rect [PROVEN]
test('Zilog rect coordinates reproduce every logged argument tuple exactly', () => {
  assert.equal(LOGGED_CALLS, evidence.runtime.loggedCalls);
  assert.equal(LOGGED_CALLS, 24);
  assert.equal(layout[3], 0, 'the probe log overflowed');
  assert.equal(layout[4], evidence.runtime.section04Calls);
  assert.equal(layout[5], evidence.runtime.section05Calls);

  const zero = { a: 0, b: 0 };
  let boundaryOvershoot = 0;
  for (const call of loggedCalls) {
    // The cue guard is a BIT test, and every logged call passed it.
    assert.ok(rectDrawsOnCue(call.cue), `frame ${call.frame} cue ${call.cue}`);
    assert.equal(call.cue & 0x10, 16);

    // The site's constants come from the PORT at a = b = 0, not from a second
    // transcription of them: every coordinate is linear in one sine with
    // coefficient -1 or +1, so base +/- sine is the whole expression.
    const base = call.site === 0
      ? section04RectArguments(call.order, zero)
      : section05RectArguments(zero);
    const aLow = Math.max(base.x1 - call.x1 - 1, call.x2 - base.x2, -7);
    const aHigh = Math.min(base.x1 - call.x1, call.x2 - base.x2 + 1, 7);
    const bLow = Math.max(base.y1 - call.y1 - 1, call.y2 - base.y2, -7);
    const bHigh = Math.min(base.y1 - call.y1, call.y2 - base.y2 + 1, 7);
    assert.ok(aLow < aHigh, `frame ${call.frame}: no sine a in [-7, 7] fits x ${call.x1}..${call.x2}`);
    assert.ok(bLow < bHigh, `frame ${call.frame}: no sine b in [-7, 7] fits y ${call.y1}..${call.y2}`);

    const drivers = { a: (aLow + aHigh) / 2, b: (bLow + bHigh) / 2 };
    const produced = call.site === 0
      ? section04RectArguments(call.order, drivers)
      : section05RectArguments(drivers);
    assert.deepEqual(
      produced,
      { x1: call.x1, y1: call.y1, x2: call.x2, y2: call.y2 },
      `frame ${call.frame}, site ${call.site}, order ${call.order}`,
    );

    // Every logged rectangle is drawable as it stands: no clamp fires on any
    // of them, which is why the clamps are ported as written rather than
    // "simplified" against the sampled evidence.
    const span = nativeRectSpans(call.x1, call.y1, call.x2, call.y2);
    assert.deepEqual(
      { x1: span.x1, y1: span.y1, x2: span.x2, y2: span.y2 },
      { x1: call.x1, y1: call.y1, x2: call.x2, y2: call.y2 },
      `frame ${call.frame}: a clamp fired`,
    );
    assert.ok(span.columns > 0 && span.rows > 0);

    if (call.site === 0 && call.order === 23) boundaryOvershoot += 1;
  }

  // THE SECTION WINDOW OVERSHOOTS BY ONE FRAME. Section 04's window is orders
  // 19-23 and one of its cue-0x10 rectangles ran at order 23 — Section 05's
  // first order — because the section loop tests the order sampled on the
  // PREVIOUS frame. A dispatcher written as `order < 23` drops that frame, so
  // nothing here bakes a window into the coordinates.
  assert.equal(boundaryOvershoot, evidence.runtime.boundaryOvershootCalls);
  assert.equal(boundaryOvershoot, 1);
  const overshoot = loggedCalls.find((call) => call.site === 0 && call.order === 23);
  assert.deepEqual({ frame: overshoot.frame, row: overshoot.row }, { frame: 406, row: 1 });
  const firstSection05 = loggedCalls.find((call) => call.site === 1);
  assert.deepEqual({ frame: firstSection05.frame, row: firstSection05.row }, { frame: 407, row: 5 });
  assert.deepEqual(
    section04RectArguments(23, zero),
    { x1: 230, y1: 100, x2: 290, y2: 160 },
  );

  assert.equal(evidence.runtime.cueViolations, 0);
  assert.equal(evidence.runtime.spanViolations, 0);
  assert.equal(evidence.runtime.windowViolations, 0);
  assert.equal(evidence.runtime.coordinateViolations, 0);
  assert.deepEqual(evidence.runtime.orderRange, [19, 25]);
});
