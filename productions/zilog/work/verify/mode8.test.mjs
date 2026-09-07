import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  drawMeshMode8, drawNativeClippedGradientLine, meshMode7LineArguments,
  meshMode8LineArguments,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mode8-evidence.json', import.meta.url),
)));

// ZILOG_MODE8_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   mask — expect the intensity pair to SATURATE at 255 before the OR, which is
//          what a port that clamped the byte would produce and what the 300.5
//          oracle exists to distinguish.
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.
const SABOTAGE = process.env.ZILOG_MODE8_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'mask']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

const FIXED_ONE = 0x10000;
const frame = () => new Uint8ClampedArray(320 * 200 * 4);
const lit = (rgba) => {
  let count = 0;
  for (let at = 0; at < rgba.length; at += 4) if (rgba[at] !== 0) count += 1;
  return count;
};

// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 matches extracted element-to-line state oracles', () => {
  assert.ok(evidence.oracles.length >= 5, 'the extractor must supply its oracles');
  for (const oracle of evidence.oracles) {
    const { projXY, vertexIntensity, edges } = oracle.input;
    const actual = meshMode8LineArguments(
      projXY, vertexIntensity, edges, oracle.edgeCount,
    );
    assert.equal(
      actual.length, oracle.calls.length * 5,
      `${oracle.why}: one five-argument line call per element, no more and no fewer`,
    );
    oracle.calls.forEach((call, index) => {
      const at = index * 5;
      assert.deepEqual(
        [...actual].slice(at, at + 5),
        [call.x1, call.y1, call.x2, call.y2, call.intensityPair],
        `${oracle.why}: element ${index} argument tuple must match exactly`,
      );
      // FUN_00413d11 reads only AX, zero-extending AL (0x00413d3a) as endpoint 1
      // and AH (0x00413d2e) as endpoint 2.
      assert.equal(actual[at + 4] & 0xff, call.endpoint1Intensity);
      assert.equal((actual[at + 4] >> 8) & 0xff, call.endpoint2Intensity);
      // OR AX,AX / JZ at 0x00413d25-0x00413d28: a zero low word draws nothing.
      assert.equal((actual[at + 4] & 0xffff) !== 0, call.drawnByPrimitive);
    });
  }
});

// The fifth argument is a PAIR, and the pack is a full 32-bit SHL/OR
// (0x0040b755, 0x0040b76f) with no mask, no clamp and no saturation. Neither
// producer of mesh+0x48 clamps above 255 and the array contents are not
// extracted, so a port that "tidies" this is a different function. The two
// oracle cases below are the ones that catch it.
// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 packs the pair unmasked: values outside 0..255 alias, never saturate', () => {
  const above = evidence.oracles.find((oracle) => oracle.input.vertexIntensity[0] === 300.5);
  assert.ok(above, 'the extractor must keep the above-255 oracle');
  const carried = meshMode8LineArguments(
    above.input.projXY, above.input.vertexIntensity, above.input.edges, above.edgeCount,
  );
  assert.equal(carried[4], SABOTAGE === 'mask' ? (2 << 8) | 255 : (2 << 8) | 300,
    'the low operand is NOT masked before the OR');
  assert.equal(carried[4], 812);
  assert.equal(carried[4] & 0xff, 44, 'AL keeps only the low byte of 300');
  assert.equal((carried[4] >> 8) & 0xff, 3, 'and 300 carries 0x01 into AH, on top of 2');
  assert.notEqual(carried[4] & 0xff, 255, 'a saturating port would put 255 here');

  const negative = evidence.oracles.find((oracle) => oracle.input.vertexIntensity[0] === -1.5);
  assert.ok(negative, 'the extractor must keep the negative oracle');
  const signed = meshMode8LineArguments(
    negative.input.projXY, negative.input.vertexIntensity,
    negative.input.edges, negative.edgeCount,
  );
  assert.equal(signed[4], -1, 'the sign bits of a negative intensity fill the whole pair');
  assert.equal(signed[4] & 0xff, 255);
  assert.equal((signed[4] >> 8) & 0xff, 255, 'and swamp the other endpoint entirely');

  // Endpoint 1 is the element's FIRST index in all three places: x1/y1 and AL.
  const projXY = [1, 2, 3, 4];
  const intensity = [17, 200];
  const forward = meshMode8LineArguments(projXY, intensity, [0, 1], 1);
  const reversed = meshMode8LineArguments(projXY, intensity, [1, 0], 1);
  assert.equal(forward[4], (200 << 8) | 17);
  assert.equal(reversed[4], (17 << 8) | 200, 'swapping the endpoints swaps the bytes');
  assert.deepEqual([...forward].slice(0, 4), [FIXED_ONE, 2 * FIXED_ONE, 3 * FIXED_ONE, 4 * FIXED_ONE]);
  assert.deepEqual([...reversed].slice(0, 4), [3 * FIXED_ONE, 4 * FIXED_ONE, FIXED_ONE, 2 * FIXED_ONE]);
});

// The body holds exactly four FMULs against 0x0041d258 (all four coordinates),
// so the two intensity operands are unscaled. Scaling them would pack zero into
// both bytes and make the primitive's OR AX,AX early-out draw literally nothing.
// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 scales the four coordinates by 65536 and the two intensities by nothing', () => {
  assert.equal(evidence.conversion.scale, 65536);
  assert.equal(evidence.negatives.counts.fmulAgainstScale, 4);
  assert.equal(evidence.negatives.counts.ftolCalls, 6, 'four coordinates and two intensities');
  const calls = meshMode8LineArguments([1, 2, 3, 4], [17, 200], [0, 1], 1);
  assert.equal(calls[0], 1 * FIXED_ONE, 'x1 is 16.16');
  assert.ok(calls[4] < 0x10000, 'while a byte-ranged pair never leaves the low 16 bits');
  assert.equal(calls[4], (200 << 8) | 17);

  // Mode 7's literal 0xff at the same argument slot is what mode 8 replaces;
  // the four coordinates are produced identically (same arrays, same strides,
  // same 16.16 conversion), so only argument 5 may differ.
  assert.equal(evidence.negatives.counts.immediateIntensityPushes, 0);
  const projXY = [22.25, 22.5, 213.5, 108.25, 97.75, 31.5];
  const edges = [0, 1, 2, 1];
  const seven = meshMode7LineArguments(projXY, edges, 2);
  const eight = meshMode8LineArguments(projXY, [255, 255, 255], edges, 2);
  for (let at = 0; at < seven.length; at += 5) {
    assert.deepEqual(
      [...eight].slice(at, at + 4), [...seven].slice(at, at + 4),
      'mode 8 produces mode 7\'s coordinates',
    );
  }
  assert.equal(seven[4], 255, 'mode 7 pushes the literal 0xff');
  assert.equal(eight[4], (255 << 8) | 255, 'mode 8 lights BOTH ends instead');
  assert.notEqual(eight[4], seven[4]);
});

// The FLD float ptr loads are the only float32 rounding boundaries; 65536.0 is
// exactly representable so the product introduces none, and _ftol at 0x00407036
// truncates toward zero — not floor, not round.
// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 rounds every load to float32 and truncates toward zero', () => {
  // trunc(-1.5) = -1, floor(-1.5) = -2; trunc(2.5) = 2, round(2.5) = 3.
  const edge = meshMode8LineArguments(
    [-1.5 / FIXED_ONE, 2.5 / FIXED_ONE, -2.5 / FIXED_ONE, 1.5 / FIXED_ONE],
    [0, 0], [0, 1], 1,
  );
  assert.deepEqual([...edge].slice(0, 4), [-1, 2, -2, 1]);

  // A double just below 1/65536 that float32 rounds UP to it: the f32 load makes
  // the product exactly 1, the raw double makes it 0.99999...
  const belowByADouble = 1 / FIXED_ONE - 1e-13;
  assert.equal(Math.trunc(belowByADouble * FIXED_ONE), 0, 'the double truncates to 0');
  assert.equal(Math.fround(belowByADouble), 1 / FIXED_ONE, 'and float32 rounds it up');
  const quantised = meshMode8LineArguments([belowByADouble, 0, 0, 0], [0, 0], [0, 1], 1);
  assert.equal(quantised[0], 1, 'the coordinate load is the float32 rounding boundary');

  // mesh+0x48 holds float32 too, so its load is a boundary as well: a double a
  // tenth of a millionth below 8 truncates to 7, the float32 it rounds to to 8.
  const nearlyEight = 8 - 1e-7;
  assert.equal(Math.trunc(nearlyEight), 7);
  assert.equal(Math.fround(nearlyEight), 8);
  const quantisedIntensity = meshMode8LineArguments(
    [0, 0, 0, 0], [nearlyEight, nearlyEight], [0, 1], 1,
  );
  assert.equal(quantisedIntensity[4], (8 << 8) | 8, 'both intensity loads round to float32 first');

  // And the intensities truncate toward zero as well, which is what makes the
  // zero-pair oracle a zero pair rather than a lit line.
  const fractional = meshMode8LineArguments([0, 0, 0, 0], [0.5, 0.25], [0, 1], 1);
  assert.equal(fractional[4], 0);
});

// Mode 8 has NO rejection: no FUN_0040b23b pre-pass and no mesh+0x4c read,
// unlike modes 4, 5 and 6. Every element becomes exactly one line call in
// stored order. A port that "helpfully" drops degenerate or duplicate elements
// draws a different picture through a blending primitive.
// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 emits one call per element with no visibility, backface or degenerate test', () => {
  assert.equal(evidence.negatives.counts.lineCalls, 1);
  assert.equal(evidence.negatives.counts.otherCalls, 0, 'no pre-pass');
  assert.equal(evidence.negatives.counts.prePassCalls, 0);
  assert.equal(evidence.negatives.counts.readsOfMeshVisibility, 0, 'mesh+0x4c is never read');
  assert.equal(evidence.boundary.perElementRejection, 'none in the body');

  const projXY = [10, 20, 10, 20, 30, 40];
  const intensity = [64, 128, 192];
  // A zero-length element, a duplicate of it, and a reversed duplicate: nine
  // arguments' worth of nothing a culling port would emit.
  const degenerate = meshMode8LineArguments(projXY, intensity, [0, 1, 0, 1, 1, 0, 2, 2], 4);
  assert.equal(degenerate.length, 20, 'four elements, four calls');
  assert.deepEqual(
    [...degenerate].slice(0, 5), [...degenerate].slice(5, 10),
    'the duplicate element is emitted again, unchanged',
  );
  assert.deepEqual(
    [...degenerate].slice(15, 20),
    [30 * FIXED_ONE, 40 * FIXED_ONE, 30 * FIXED_ONE, 40 * FIXED_ONE, (192 << 8) | 192],
    'and an element joining a vertex to itself is emitted too',
  );

  // Stored order, and only stored order: reversing the element array reverses
  // the tuples. The primitive blends, so this is observable.
  const forward = meshMode8LineArguments(projXY, intensity, [0, 1, 1, 2], 2);
  const backward = meshMode8LineArguments(projXY, intensity, [1, 2, 0, 1], 2);
  assert.deepEqual([...backward].slice(0, 5), [...forward].slice(5, 10));
  assert.deepEqual([...backward].slice(5, 10), [...forward].slice(0, 5));
});

// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 draws every element through the clipped gradient line, in 16.16', () => {
  const projXY = [20, 30, 200, 150, 100, 60];
  const vertexIntensity = [255, 64, 180];
  const elements = [0, 1, 1, 2];
  const calls = meshMode8LineArguments(projXY, vertexIntensity, elements, 2);
  assert.equal(calls.length, 10);

  const actual = frame();
  const drawn = drawMeshMode8(actual, 320, 200, projXY, vertexIntensity, elements, 2);
  assert.equal(drawn, 2, 'one FUN_00413d11 call per element, unconditionally');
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
  // pixel units instead puts every endpoint inside the one-pixel clip inset.
  const rescaled = frame();
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeClippedGradientLine(
      rescaled, calls[at] / FIXED_ONE, calls[at + 1] / FIXED_ONE,
      calls[at + 2] / FIXED_ONE, calls[at + 3] / FIXED_ONE,
      calls[at + 4], undefined, 320,
    );
  }
  assert.equal(lit(rescaled), 0, 'dividing back to pixels would draw nothing at all');

  // The zero-pair oracle is geometry that WOULD draw: it is the pair that stops
  // it, at 0x00413d25, not the clip.
  const zeroPair = evidence.oracles.find((oracle) => oracle.calls.some(
    (call) => call.drawnByPrimitive === false,
  ));
  assert.ok(zeroPair, 'the extractor must keep the zero-pair oracle');
  const blank = frame();
  assert.equal(drawMeshMode8(
    blank, 320, 200, zeroPair.input.projXY, zeroPair.input.vertexIntensity,
    zeroPair.input.edges, zeroPair.edgeCount,
  ), 1, 'the call is still issued');
  assert.equal(lit(blank), 0, 'and the primitive returns before drawing');
  const oneLit = frame();
  drawMeshMode8(
    oneLit, 320, 200, zeroPair.input.projXY, [200.5, 100.25],
    zeroPair.input.edges, zeroPair.edgeCount,
  );
  assert.ok(lit(oneLit) > 0, 'the same geometry draws once the pair survives truncation');
});

// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 draws nothing for a non-positive element count', () => {
  const projXY = [20, 30, 200, 150];
  const vertexIntensity = [255, 255];
  for (const count of [0, -1]) {
    assert.equal(meshMode8LineArguments(projXY, vertexIntensity, [0, 1], count).length, 0);
    const rgba = frame();
    assert.equal(drawMeshMode8(rgba, 320, 200, projXY, vertexIntensity, [0, 1], count), 0);
    assert.equal(lit(rgba), 0);
  }
  // The body loads mesh+0x48 at 0x0040b70e but tests the count at 0x0040b714,
  // so an empty mesh never indexes any array — the extractor's oracles[4] is
  // exactly that case, with all four arrays empty.
  const empty = evidence.oracles.find((oracle) => oracle.edgeCount === 0);
  assert.ok(empty, 'the extractor must keep the empty-mesh oracle');
  assert.equal(meshMode8LineArguments(
    empty.input.projXY, empty.input.vertexIntensity, empty.input.edges, empty.edgeCount,
  ).length, 0);
});

// The abstract interpreter derived an ORDER as well as five expressions:
// intensity(i1), intensity(i0), y2, x2, y1, x1, one _ftol each. A pure function
// cannot show it in its return value, so it is pinned here against the array
// reads themselves. The expected sequence is PARSED out of
// mode8-evidence.json `evaluationOrder` rather than transcribed, so a re-derived
// order moves the test with it. Byte offsets become port indices through the
// extractor's own strides: `projectedPoint` is 8 bytes of two float32, and an
// `intensitySlot` is 8 bytes of which only the float32 at +0 is read, so the
// port's intensity array is one entry per vertex.
// EVIDENCE-TEST: zilog.mode8 [PROVEN]
test('Zilog mode 8 evaluates its six conversions in the derived order', () => {
  assert.equal(
    evidence.evaluationOrder.length, evidence.negatives.counts.ftolCalls,
    'one _ftol per evaluated operand',
  );
  assert.equal(evidence.evaluationOrder.length, 6);

  const floatsPerPoint = evidence.meshLayout.projectedPoint.strideBytes / 4;
  const indices = { 'edge.i0': 0, 'edge.i1': 1 };
  const expected = evidence.evaluationOrder.map((step) => {
    const parsed = /f32\[\((edge\.i[01]) << 3\) \+ (projXY|vertexIntensity)(?: \+ (0x[0-9a-f]+))?\]/
      .exec(step);
    assert.ok(parsed, `evaluationOrder step must name its array and index: ${step}`);
    const [, which, array, offset] = parsed;
    const vertex = indices[which];
    const slot = offset === undefined ? 0 : Number(offset) / 4;
    return array === 'projXY'
      ? `projXY[${vertex * floatsPerPoint + slot}]`
      : `vertexIntensity[${vertex}]`;
  });
  assert.deepEqual(expected, [
    'vertexIntensity[1]', 'vertexIntensity[0]',
    'projXY[3]', 'projXY[2]', 'projXY[1]', 'projXY[0]',
  ], 'the parse of evaluationOrder must be the order the extractor derived');

  const reads = [];
  const record = (name, values) => new Proxy(values, {
    get(target, key) {
      if (typeof key === 'string' && /^\d+$/.test(key)) reads.push(`${name}[${key}]`);
      return target[key];
    },
  });
  // One element, i0 = 0 and i1 = 1, every operand distinct so no read is
  // ambiguous about which slot produced it.
  const elements = record('elements', [0, 1]);
  const projXY = record('projXY', [11, 22, 33, 44]);
  const vertexIntensity = record('vertexIntensity', [7, 9]);
  const calls = meshMode8LineArguments(projXY, vertexIntensity, elements, 1);
  assert.deepEqual(
    [...calls], [11 * FIXED_ONE, 22 * FIXED_ONE, 33 * FIXED_ONE, 44 * FIXED_ONE, (9 << 8) | 7],
  );

  // MOV EDX,[EAX] (0x0040b732) then MOV EAX,[EAX+0x4] (0x0040b734): both element
  // indices are loaded before the first conversion, and each exactly once.
  assert.deepEqual(
    reads.slice(0, 2), ['elements[0]', 'elements[1]'],
    'the element pair is read first, first index before second',
  );
  assert.deepEqual(reads.slice(2), expected, 'then the six operands, in the derived order');
});
