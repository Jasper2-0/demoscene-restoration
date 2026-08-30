import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  SECTION03_GENERATED_STATE, SECTION03_MASK_LIMIT, packProjectedXY,
  section03Camera, section03MaskThreshold,
} from '../../web/js/section03-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/section03-root-evidence.json', import.meta.url),
)));

// The four scalar-driver oracles the root extractor composed. All five values
// are float32 stores in the original, so the comparison is exact, not epsilon:
// an implementation that keeps them in double fails here.
// EVIDENCE-TEST: zilog.section03.root [PROVEN]
test('Zilog Section 03 camera matches the extracted scalar-driver oracles', () => {
  for (const oracle of evidence.oracles.scalarDrivers) {
    const camera = section03Camera(oracle.localRow);
    assert.deepEqual(
      [camera.angleA, camera.angleB, camera.angleC], oracle.angles,
      `angles at T=${oracle.localRow}`,
    );
    assert.deepEqual(
      [camera.centerX, camera.centerY], oracle.center,
      `centre at T=${oracle.localRow}`,
    );
  }
});

// S3-R02 reads the ABSOLUTE clock while everything above it reads the
// section-local one. The window is what makes that visible: at the section
// boundary G is about 848 and T is about 0, and only one of those is in range.
// EVIDENCE-TEST: zilog.section03.root [PROVEN]
test('Zilog Section 03 mask threshold maps G over 848..1181 and clamps both ends', () => {
  assert.equal(section03MaskThreshold(0), 32, 'below the window the map holds at 32');
  assert.equal(section03MaskThreshold(848), 32);
  assert.equal(section03MaskThreshold(1181), 1298);
  assert.equal(section03MaskThreshold(9999), 1298, 'above the window it holds at 1298');
  const middle = section03MaskThreshold((848 + 1181) / 2);
  assert.ok(Math.abs(middle - (32 + 1298) / 2) < 1e-9, 'and is linear between them');

  // The mask2.gfx pass stops about sixty rows in; find the crossing rather than
  // asserting a remembered number.
  let crossing = 848;
  while (section03MaskThreshold(crossing) < SECTION03_MASK_LIMIT) crossing += 0.01;
  assert.ok(crossing > 900 && crossing < 915,
    `the 260 limit is crossed at G ~= ${crossing.toFixed(2)}, expected inside 900..915`);
});

// The generated mesh's entry state, and the field the root overwrites every
// frame. Getting zOffset or focalLength from section 01 instead (6.5 and 140)
// scales every ring by 8%.
// EVIDENCE-TEST: zilog.section03.root [PROVEN]
test('Zilog Section 03 generated-mesh state carries its own projection constants', () => {
  const generated = evidence.rendererStates.values.find((s) => s.name === 'generated');
  assert.equal(SECTION03_GENERATED_STATE.zOffset, generated.zOffset);
  assert.equal(SECTION03_GENERATED_STATE.focalLength, generated.focalLength);
  assert.equal(SECTION03_GENERATED_STATE.mode, generated.mode);
  assert.deepEqual(
    [SECTION03_GENERATED_STATE.centerX, SECTION03_GENERATED_STATE.centerY], generated.center,
  );
  assert.notEqual(SECTION03_GENERATED_STATE.zOffset, 6.5, 'section 01 uses 6.5; this section uses 6');
});

// mesh+0x44 is float32 x,y at an 8-byte stride, so the reciprocal depth
// projectNative packs as a third component has to be dropped, not passed
// through: mode 7 would read it as the next point's x.
// EVIDENCE-TEST: zilog.section03.root [PROVEN]
test('Zilog Section 03 packs projected XY to the 8-byte stride mode 7 reads', () => {
  const projected = new Float32Array([10, 20, 0.5, 30, 40, 0.25, 50, 60, 0.125]);
  assert.deepEqual([...packProjectedXY(projected)], [10, 20, 30, 40, 50, 60]);
});
