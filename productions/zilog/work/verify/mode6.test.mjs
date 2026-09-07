import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  drawMeshMode6, drawNativeClippedGradientLine, meshMode6LineArguments,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mode6-evidence.json', import.meta.url),
)));

// ZILOG_MODE6_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   intensity — expect the FIRST vertex's shade in the high byte, which is the
//               reading a port that packed the pair the other way round takes,
//               and which still draws a plausible gradient.
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.
const SABOTAGE = process.env.ZILOG_MODE6_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'intensity']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

const FIXED_ONE = 0x10000;
const frame = () => new Uint8ClampedArray(320 * 200 * 4);
const lit = (rgba) => {
  let count = 0;
  for (let at = 0; at < rgba.length; at += 4) if (rgba[at] !== 0) count += 1;
  return count;
};

// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 matches extracted edge-to-line state oracles', () => {
  assert.ok(evidence.oracles.length >= 3, 'the extractor must supply its oracles');
  for (const oracle of evidence.oracles) {
    const { projected, shade, edges, adjacency, faceWinding, edgeCount } = oracle.input;
    const actual = meshMode6LineArguments(
      projected, shade, edges, adjacency, faceWinding, edgeCount,
    );
    assert.deepEqual(
      [...actual], oracle.calls.flat(),
      `${oracle.input.note}: edge order, endpoint order, 16.16 conversion and`
      + ' the packed intensity pair must match exactly',
    );
    assert.deepEqual(
      [...actual.drawnEdges], oracle.drawnEdges,
      `${oracle.input.note}: the surviving edges must be the extracted ones`,
    );
  }
});

// The rejection is the whole effect: mode 6 draws SILHOUETTES, not wireframes.
// The 3x3 table is the extractor's walk of the Jcc chain at 0x0040b591-0x0040b5a3,
// and the case an "opposite signs" reading gets wrong is the ZERO winding, which
// always draws — five of the nine entries involve one.
// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 rejects an edge only when both windings share a strict sign', () => {
  const table = evidence.rejection.table;
  assert.equal(Object.keys(table).length, 9, 'the extracted table must be complete');
  let drew = 0;
  for (const [key, verdict] of Object.entries(table)) {
    const [first, second] = key.split(',').map(Number);
    const calls = meshMode6LineArguments(
      [1, 2, 3, 4], [10, 0, 20, 0], [0, 1], [0, 1], [first, second], 1,
    );
    const expected = verdict === 'draw' ? 5 : 0;
    assert.equal(calls.length, expected, `windings (${key}) must ${verdict}`);
    if (verdict === 'draw') drew += 1;
  }
  assert.equal(drew, 7, 'seven of the nine sign pairs draw');
  // A zero on either side draws, whatever the other side is.
  for (const other of [-9, -1, 0, 1, 9]) {
    for (const pair of [[0, other], [other, 0]]) {
      assert.equal(
        meshMode6LineArguments([1, 2, 3, 4], [10, 0, 20, 0], [0, 1], [0, 1], pair, 1).length,
        5, `a zero winding draws against ${other}`,
      );
    }
  }
});

// The fifth argument is a PAIR, not a colour: AL is endpoint 1 and AH endpoint 2
// (zilog.line-primitive). Reordering it, or scaling the shades by 65536 the way
// the coordinates are scaled, still produces a picture — a wrong one.
// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 packs the second vertex intensity into the high byte, unscaled', () => {
  const projected = [1, 2, 3, 4];
  const shade = [17, 0, 200, 0];
  const forward = meshMode6LineArguments(projected, shade, [0, 1], [0, 1], [0, 0], 1);
  const reversed = meshMode6LineArguments(projected, shade, [1, 0], [0, 1], [0, 0], 1);
  assert.equal(forward[4], SABOTAGE === 'intensity' ? (17 << 8) | 200 : (200 << 8) | 17);
  assert.equal(reversed[4], (17 << 8) | 200, 'swapping the endpoints swaps the bytes');
  assert.notEqual(forward[4], reversed[4]);
  // Unscaled: a byte-ranged shade pair can never leave the low 16 bits. The
  // coordinates on the same call ARE scaled, so this is not a property of the
  // inputs.
  assert.ok(forward[4] < 0x10000, 'the intensities are not multiplied by 65536');
  assert.equal(forward[0], 1 * FIXED_ONE, 'while x1 is');
  // The endpoints also travel in cdecl order (x1, y1, x2, y2).
  assert.deepEqual([...forward].slice(0, 4), [
    1 * FIXED_ONE, 2 * FIXED_ONE, 3 * FIXED_ONE, 4 * FIXED_ONE,
  ]);
});

// Two conversion facts an oracle blob of whole-number inputs cannot state: the
// coordinate is rounded to float32 ON THE LOAD (the array is float32 in the
// original) and the product is then truncated TOWARD ZERO by _ftol at
// 0x00407036 — not floored, which is what the line primitive's own SHRD does,
// and not rounded.
// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 rounds the load to float32 and truncates the product toward zero', () => {
  assert.equal(evidence.conversion.scale, 65536);
  // trunc(-1.5) = -1, floor(-1.5) = -2; trunc(2.5) = 2, round(2.5) = 3.
  const edge = meshMode6LineArguments(
    [-1.5 / FIXED_ONE, 2.5 / FIXED_ONE, -2.5 / FIXED_ONE, 1.5 / FIXED_ONE],
    [0, 0, 0, 0], [0, 1], [0, 1], [0, 0], 1,
  );
  assert.deepEqual([...edge].slice(0, 4), [-1, 2, -2, 1]);

  // A double just below 1/65536 that float32 rounds UP to it: the f32 load makes
  // the product exactly 1, the raw double makes it 0.99999...
  const belowByADouble = 1 / FIXED_ONE - 1e-13;
  assert.equal(Math.trunc(belowByADouble * FIXED_ONE), 0, 'the double truncates to 0');
  assert.equal(Math.fround(belowByADouble), 1 / FIXED_ONE, 'and float32 rounds it up');
  const quantised = meshMode6LineArguments(
    [belowByADouble, 0, 0, 0], [0, 0, 0, 0], [0, 1], [0, 1], [0, 0], 1,
  );
  assert.equal(quantised[0], 1, 'the load is the float32 rounding boundary');

  // The intensities go through the same truncation with NO multiply, and the
  // body does not mask them to bytes either: SHL EAX,0x8 (0x0040b5e0) shifts the
  // whole register and OR (0x0040b5e3) folds the other in, so a negative shade
  // reaches the callee as a negative pair. Masking here would be a repair the
  // executable does not make.
  const shaded = meshMode6LineArguments(
    [0, 0, 0, 0], [7.9, 0, -3.9, 0], [0, 1], [0, 1], [0, 0], 1,
  );
  assert.equal(shaded[4], ((-3 << 8) | 7) | 0);
  assert.equal(shaded[4], -761);

  // And the shade array is float32 in the original too (mesh+0x48 record +0), so
  // its load is a rounding boundary as well: a double a tenth of a millionth
  // below 8 truncates to 7, while the float32 it rounds to truncates to 8.
  const nearlyEight = 8 - 1e-7;
  assert.equal(Math.trunc(nearlyEight), 7);
  assert.equal(Math.fround(nearlyEight), 8);
  const quantisedShade = meshMode6LineArguments(
    [0, 0, 0, 0], [nearlyEight, 0, nearlyEight, 0], [0, 1], [0, 1], [0, 0], 1,
  );
  assert.equal(quantisedShade[4], (8 << 8) | 8, 'both shade loads round to float32 first');
});

// mesh+0x38 and mesh+0x40 are both edgeCount int32 pairs at stride 8, walked by
// the same cursor, and the executable computes the adjacency address as
// `[p + EBX]` with p = adjacency - edges. Reading that as an edges access, or
// swapping the two arrays, renders a plausible wrong picture and nothing fails.
// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 indexes windings by the adjacency pair and points by the edge pair', () => {
  assert.equal(evidence.meshLayout.adjacency.startsWith('mesh+0x38'), true);
  assert.equal(evidence.meshLayout.edges.startsWith('mesh+0x40'), true);
  const projected = [10, 20, 30, 40];
  const shade = [7, 0, 9, 0];
  const faceWinding = [1, -1, 0];
  const adjacency = [0, 0];       // both adjacent faces are face 0, winding +1
  const edges = [0, 1];
  const correct = meshMode6LineArguments(
    projected, shade, edges, adjacency, faceWinding, 1,
  );
  assert.equal(correct.length, 0, 'faces (0,0) are both front-facing, so the edge is dropped');
  const swapped = meshMode6LineArguments(
    projected, shade, adjacency, edges, faceWinding, 1,
  );
  assert.equal(swapped.length, 5, 'and swapping the two arrays silently draws it');
});

// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 draws every surviving edge through the clipped gradient line', () => {
  const projected = [20, 30, 200, 150, 100, 60];
  const shade = [255, 0, 64, 0, 180, 0];
  const edges = [0, 1, 1, 2];
  const adjacency = [0, 1, 1, 2];
  const faceWinding = [1, -1, 0];
  const calls = meshMode6LineArguments(
    projected, shade, edges, adjacency, faceWinding, 2,
  );
  assert.equal(calls.length, 10, 'both edges cross the silhouette');

  const actual = frame();
  const drawn = drawMeshMode6(
    actual, 320, 200, projected, shade, edges, adjacency, faceWinding, 2, 0,
  );
  assert.equal(drawn, 2);
  const expected = frame();
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeClippedGradientLine(
      expected, calls[at], calls[at + 1], calls[at + 2], calls[at + 3],
      calls[at + 4], undefined, 320,
    );
  }
  assert.deepEqual(actual, expected, 'the renderer must issue every proven line call');
  assert.ok(lit(actual) > 100, 'and the lines must reach the framebuffer');

  // The tuples are already 16.16 and FUN_00413d11 clips in 16.16. Handing it
  // pixel units instead — the shape mode 7 needs for its pixel-unit callee —
  // puts every endpoint inside the one-pixel clip inset and draws nothing.
  const rescaled = frame();
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeClippedGradientLine(
      rescaled, calls[at] / FIXED_ONE, calls[at + 1] / FIXED_ONE,
      calls[at + 2] / FIXED_ONE, calls[at + 3] / FIXED_ONE,
      calls[at + 4], undefined, 320,
    );
  }
  assert.equal(lit(rescaled), 0, 'dividing back to pixels would draw nothing at all');
});

// 0x0040b5cf compares renderer+0x20 against 5. The argument tuple is identical
// on both branches, but the submode-5 callee is FUN_00414257 — 1348 bytes with
// NO evidence record — so this port produces the arguments and rasterises
// nothing. Section 04 sets submode 5 at 0x0040294e and therefore cannot be drawn.
// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 rasterises nothing at submode 5, and says so identically', () => {
  const branch = evidence.call.branches.find((entry) => entry.when === 'renderer+0x20 == 5');
  assert.equal(branch.target, '0x00414257');
  assert.equal(branch.evidence, null, 'the submode-5 callee has no evidence record');
  assert.equal(evidence.call.argumentsIdenticalOnBothBranches, true);

  const projected = [20, 30, 200, 150];
  const shade = [255, 0, 64, 0];
  const edges = [0, 1];
  const adjacency = [0, 1];
  const faceWinding = [1, -1];
  const blank = frame();
  assert.equal(drawMeshMode6(
    blank, 320, 200, projected, shade, edges, adjacency, faceWinding, 1, 5,
  ), 0);
  assert.equal(lit(blank), 0, 'submode 5 leaves the framebuffer untouched');

  const drawnFrame = frame();
  assert.equal(drawMeshMode6(
    drawnFrame, 320, 200, projected, shade, edges, adjacency, faceWinding, 1, 0,
  ), 1);
  assert.ok(lit(drawnFrame) > 0, 'every other submode draws through FUN_00413d11');

  // Section 04 is the call site that sets 5; section 11 is the one proven to
  // set 0. Sections 09 and 10 are unresolved and must stay that way.
  const sites = Object.fromEntries(evidence.callSites.map((s) => [s.section, s.submode]));
  assert.equal(sites['04'], 5);
  assert.equal(sites['11'], 0);
  assert.equal(sites['09'], null, 'section 09 submode is UNKNOWN');
  assert.equal(sites['10'], null, 'section 10 submode is UNKNOWN');
});

// EVIDENCE-TEST: zilog.mode6 [PROVEN]
test('Zilog mode 6 draws nothing for a non-positive edge count', () => {
  const projected = [20, 30, 200, 150];
  const shade = [255, 0, 255, 0];
  for (const count of [0, -1]) {
    assert.equal(meshMode6LineArguments(projected, shade, [0, 1], [0, 1], [0, 0], count).length, 0);
    const rgba = frame();
    assert.equal(drawMeshMode6(
      rgba, 320, 200, projected, shade, [0, 1], [0, 1], [0, 0], count, 0,
    ), 0);
    assert.equal(lit(rgba), 0);
  }
});
