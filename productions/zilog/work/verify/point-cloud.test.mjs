import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  POINT_FALLOFF, SUBTRACT_FALLOFF, drawNativePointCloudHalf, drawNativeSubtractSprite,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/point-cloud-evidence.json', import.meta.url),
)));

const frame = (fill = 128) => {
  const rgba = new Uint8ClampedArray(320 * 200 * 4);
  for (let at = 0; at < rgba.length; at += 4) {
    rgba[at] = fill; rgba[at + 1] = fill; rgba[at + 2] = fill; rgba[at + 3] = 255;
  }
  return rgba;
};

// EVIDENCE-TEST: zilog.section03.point-cloud [PROVEN]
test('Zilog subtract falloff table is the separable cosine one, floor 16', () => {
  let minimum = 255;
  let maximum = 0;
  for (const value of SUBTRACT_FALLOFF) {
    if (value < minimum) minimum = value;
    if (value > maximum) maximum = value;
  }
  assert.equal(minimum, evidence.table.minimum);
  assert.equal(maximum, evidence.table.maximum);
  // THE FLOOR IS THE POINT. FUN_00414b2f skips a zero coverage byte, and with a
  // minimum of 16 that branch never fires, so the sprite has hard edges.
  assert.equal(minimum, 16, 'a zero floor would give the point cloud soft edges');
  assert.equal(evidence.table.minimumIsZero, false);
  // It is separable, so every entry is the product of its two axis factors.
  const axis = (index) => Math.cos(index * 2 * Math.PI / 256 + Math.PI) + 1;
  for (const [row, column] of [[0, 0], [7, 91], [128, 128], [200, 33], [255, 255]]) {
    assert.equal(
      SUBTRACT_FALLOFF[row * 256 + column],
      Math.trunc(axis(column) * axis(row) * 56 + 16),
      `table[${row}][${column}]`,
    );
  }
  // And it is NOT the section-01 falloff, which is radial and does reach zero.
  assert.notDeepEqual([...SUBTRACT_FALLOFF.subarray(0, 64)], [...POINT_FALLOFF.subarray(0, 64)]);
});

// EVIDENCE-TEST: zilog.section03.point-cloud [PROVEN]
test('Zilog subtract sprite darkens, saturating at zero', () => {
  for (const oracle of evidence.blendOracles) {
    const [red, green, blue] = oracle.pixel;
    const applied = [red, green, blue].map((channel) => Math.max(0, channel - oracle.coverage));
    assert.deepEqual(applied, oracle.expected, `coverage ${oracle.coverage}`);
  }

  // The whole-sprite direction, not just the arithmetic: every touched pixel of
  // a fully contained sprite must end up darker, never brighter. A port that
  // reused the section-02 ADD would pass the blend oracles above only by not
  // being run, so this exercises the real routine.
  const rgba = frame(200);
  const drew = drawNativeSubtractSprite(rgba, 320, 200, 160 << 8, 100 << 8, 20 << 8, SUBTRACT_FALLOFF);
  assert.equal(drew, true);
  let darker = 0;
  let brighter = 0;
  for (let at = 0; at < rgba.length; at += 4) {
    if (rgba[at] < 200) darker += 1;
    if (rgba[at] > 200) brighter += 1;
  }
  assert.ok(darker > 0, 'the sprite must actually mark the frame');
  assert.equal(brighter, 0, 'and it must never brighten a pixel');

  // Saturation: over a black frame nothing can go below zero or wrap.
  const black = new Uint8ClampedArray(320 * 200 * 4);
  drawNativeSubtractSprite(black, 320, 200, 160 << 8, 100 << 8, 20 << 8, SUBTRACT_FALLOFF);
  for (let at = 0; at < black.length; at += 4) assert.equal(black[at], 0);
});

// The rejection that differs from FUN_00414ec2. A sprite whose bottom edge lands
// exactly on y = 0 is DRAWN by this routine (JL at 0x00414cd2) and dropped by
// the section-02 one (JLE at 0x004150a8).
// EVIDENCE-TEST: zilog.section03.point-cloud [PROVEN]
test('Zilog subtract sprite draws the y + r == 0 case the section-02 sprite drops', () => {
  const rgba = frame(200);
  // yi = -10, ri = 10, so yi + ri is exactly 0.
  const drew = drawNativeSubtractSprite(rgba, 320, 200, 160 << 8, (-10) << 8, 10 << 8, SUBTRACT_FALLOFF);
  assert.equal(drew, true, 'JL admits y + r == 0');
  // ...and one row lower is rejected by the y - r >= 199 test on the other side.
  assert.equal(
    drawNativeSubtractSprite(rgba, 320, 200, 160 << 8, (-11) << 8, 10 << 8, SUBTRACT_FALLOFF),
    false, 'y + r < 0 is rejected',
  );
});

// EVIDENCE-TEST: zilog.section03.point-cloud [PROVEN]
test('Zilog point-cloud halves are complementary depth predicates', () => {
  // Four points: two in front of the plane, two behind, all at a usable size.
  const transformed = new Float32Array([0, 0, 50, 0, 0, -50, 0, 0, 25, 0, 0, -25]);
  const projected = new Float32Array([
    100, 100, 0.4, 140, 100, 0.4, 180, 100, 0.4, 220, 100, 0.4,
  ]);
  const options = { scale: evidence.depthSplit.scale, count: 4 };
  const far = drawNativePointCloudHalf(
    frame(), 320, 200, transformed, projected, SUBTRACT_FALLOFF, { ...options, half: 'far' },
  );
  const near = drawNativePointCloudHalf(
    frame(), 320, 200, transformed, projected, SUBTRACT_FALLOFF, { ...options, half: 'near' },
  );
  assert.equal(far, 2, 'z > 0 only');
  assert.equal(near, 2, 'z < 0 only');
  assert.equal(far + near, 4, 'and together they cover every point exactly once');

  // A point exactly ON the plane belongs to NEITHER half: the far test is
  // strictly greater and the near test strictly less.
  const onPlane = new Float32Array([0, 0, 0]);
  const at = new Float32Array([160, 100, 0.4]);
  assert.equal(drawNativePointCloudHalf(frame(), 320, 200, onPlane, at, SUBTRACT_FALLOFF,
    { ...options, count: 1, half: 'far' }), 0);
  assert.equal(drawNativePointCloudHalf(frame(), 320, 200, onPlane, at, SUBTRACT_FALLOFF,
    { ...options, count: 1, half: 'near' }), 0);
});

// The size gate is strict, and it is on the PROJECTED reciprocal depth while the
// half is chosen on the TRANSFORMED z. Conflating the two draws the wrong points
// at the wrong sizes without erring anywhere.
// EVIDENCE-TEST: zilog.section03.point-cloud [PROVEN]
test('Zilog point cloud draws nothing at size 1.0 or below', () => {
  const transformed = new Float32Array([0, 0, 50]);
  // Chosen so the product is EXACTLY 1.0 in binary: 16 * 0.0625. Using the
  // section's own 17 would land a fraction above or below one by rounding and
  // test the arithmetic of 1/17 rather than the strictness of the comparison.
  const scale = 16;
  const exactlyOne = new Float32Array([160, 100, 0.0625]);
  const justAbove = new Float32Array([160, 100, 0.125]);
  assert.equal(drawNativePointCloudHalf(frame(), 320, 200, transformed, exactlyOne,
    SUBTRACT_FALLOFF, { scale, count: 1, half: 'far' }), 0, 'JBE rejects 1.0 itself');
  assert.equal(drawNativePointCloudHalf(frame(), 320, 200, transformed, justAbove,
    SUBTRACT_FALLOFF, { scale, count: 1, half: 'far' }), 1);
  // And the section's own scale is the one the extractor pinned.
  assert.equal(evidence.depthSplit.scale, 17);
});
