// compare-region.test.mjs — a marked region must measure the region.
//
//   node --test tools/test/compare-region.test.mjs
//
// THE FAILURE THIS SUITE EXISTS FOR is silent and extremely plausible: a
// region score that quietly reads the whole frame. It returns a number, the
// number is in range, it moves when the frame changes, and it is wrong. Every
// assertion below is therefore about LOCALITY — corruption confined to one
// side of a boundary must be visible on exactly one side of it.
//
// Fixtures are SYNTHESISED with ffmpeg so the suite runs on a fresh clone;
// captured frames are gitignored and must never be load-bearing for a gate.
// Same convention as compare-color.test.mjs, which is the sibling suite for
// the colour path.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { grayOf, corr, rmse, meanOf, scoreRegion, W, H } from '../inspect/compare.mjs';
import { validateRect, MIN_SIDE } from '../inspect/regions.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-region-'));
const SRC = 'gradients=n=2:c0=0xc08030:c1=0x402010:seed=7:speed=0';
const gen = (name, src, vf) => {
  const p = path.join(tmp, name);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi',
    '-i', `${src}:size=${W}x${H}`, '-frames:v', '1',
    ...(vf ? ['-vf', vf] : []), p]);
  return p;
};

// The region under test, and two disjoint corruptions: one wholly inside it,
// one wholly outside. Disjoint is the point — anything overlapping both would
// not separate the two failure modes.
const BOX = { x: 64, y: 64, w: 128, h: 128 };
const fill = (x, y, w, h) => `drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=white:t=fill`;

const base = gen('base.png', SRC);
const dirtyInside = gen('inside.png', SRC, fill(BOX.x, BOX.y, BOX.w, BOX.h));
const dirtyOutside = gen('outside.png', SRC, fill(400, 300, 200, 150));
const dark = gen('dark.png', 'color=c=0x0a0a0a');
const darkish = gen('darkish.png', 'color=c=0x0b0b0b');

const A = grayOf(base), IN = grayOf(dirtyInside), OUT = grayOf(dirtyOutside);

test('a box covering the whole frame equals the unbounded call, exactly', () => {
  // Not a formality: it is the invariant that lets every existing caller keep
  // passing no box and be certain nothing moved under them.
  const full = { x: 0, y: 0, w: W, h: H };
  assert.equal(corr(IN, A, full), corr(IN, A));
  assert.equal(rmse(IN, A, full), rmse(IN, A));
  assert.equal(meanOf(IN, full), meanOf(IN));
});

test('corruption OUTSIDE the box leaves the region perfect while the frame drops', () => {
  // The load-bearing one. A region score that secretly reads the whole frame
  // passes every other test in this file and fails this.
  const whole = corr(OUT, A);
  const inBox = corr(OUT, A, BOX);
  assert.ok(whole < 0.99, `the fixture did not damage the frame (r ${whole.toFixed(4)})`);
  assert.ok(inBox > 0.9999,
    `region r ${inBox.toFixed(4)} — the box is clean, so it must not see damage outside it`);
  assert.equal(rmse(OUT, A, BOX), 0, 'not one pixel inside the box should differ');
});

test('corruption INSIDE the box hits the region far harder than the frame', () => {
  const whole = corr(IN, A);
  const inBox = corr(IN, A, BOX);
  assert.ok(inBox < whole - 0.2,
    `region r ${inBox.toFixed(4)} vs frame ${whole.toFixed(4)} — a defect that fills the `
    + 'box must read worse there than diluted across the frame');
});

test('the flat guard survives at box scale: a dark box scores 1, not 0', () => {
  // A small box is far more likely to be flat than a whole frame — sky, a
  // shadow, any dark corner. Without the guard Pearson's r is 0/0 there and
  // reads 0.000, branding a perfect match a total failure. This is the trap
  // that made lapsus's empt the gate's headline "worst instant".
  const d = grayOf(dark), e = grayOf(darkish);
  assert.equal(corr(d, e, BOX), 1, 'two flat boxes at the same level must read as matching');
  assert.ok(rmse(d, e, BOX) < 3, 'and they really are near-identical, so r 1 is honest');
});

test('a region is clamped to the frame rather than reading out of bounds', () => {
  const over = { x: W - 40, y: H - 40, w: 200, h: 200 };
  const s = scoreRegion(A, A, over);
  assert.equal(s.px, 40 * 40, `clamped area ${s.px}, expected 1600`);
  assert.ok(Number.isFinite(s.r) && Number.isFinite(s.rmse));
});

test('scoreRegion reports how many pixels it measured', () => {
  // r over 400 pixels and r over 300,000 are not the same kind of claim, and
  // the reader cannot tell them apart from r alone.
  assert.equal(scoreRegion(A, A, BOX).px, BOX.w * BOX.h);
});

test('a region below the noise floor is refused, not scored', () => {
  // The rect is in 640x480 comparison space, where the reference is lossy
  // video: a sub-32px box is a handful of macroblocks and its score would
  // swing between runs for reasons unrelated to the port.
  assert.throws(() => validateRect({ x: 10, y: 10, w: 1, h: 1 }), /minimum is 32x32/);
  assert.throws(() => validateRect({ x: 10, y: 10, w: MIN_SIDE - 1, h: MIN_SIDE }), /minimum/);
  assert.deepEqual(validateRect({ x: 10.4, y: 10.6, w: MIN_SIDE, h: MIN_SIDE }),
    { x: 10, y: 11, w: MIN_SIDE, h: MIN_SIDE });
});

test('a region outside the frame is refused', () => {
  assert.throws(() => validateRect({ x: 600, y: 400, w: 100, h: 100 }), /outside/);
});
