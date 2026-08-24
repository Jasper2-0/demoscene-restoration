// compare-color.test.mjs — the colour channel must see what the luma path cannot.
//
//   node --test tools/test/compare-color.test.mjs
//
// This is the colour path's sabotage suite, permanent: each test injects the
// defect class and asserts the metric fires (or stays quiet) the way its
// design claims. Fixtures are SYNTHESISED with ffmpeg so the suite runs on a
// fresh clone — captured frames are gitignored and must not be load-bearing
// for a repo gate. Thresholds cited here were measured on nowhere's run.json
// 2026-08-24: castDelta over 119 believed-good (r >= 0.9, castValid) samples
// was median 0.040, p97 0.081, max 0.091 — so 0.15 clears the observed noise
// with headroom; a 120-degree hue rotation of a real greets frame measured
// 0.590 against its reference while moving luma r by only 0.012.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { grayOf, corr, rgbOf, colorStats } from '../inspect/compare.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-color-'));
// The fixture must have a DOMINANT palette, like a real frame: testsrc2 is a
// rainbow of every hue, so rotating it permutes colours while the frame MEANS
// stay grey and the cast detector rightly reads "no cast". A warm two-colour
// gradient behaves like actual content (greets is amber, flu2 was green).
const gen = (name, src, vf) => {
  const p = path.join(tmp, name);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi',
    '-i', `${src}:size=640x480`, '-frames:v', '1',
    ...(vf ? ['-vf', vf] : []), p]);
  return p;
};
const SRC = 'gradients=n=2:c0=0xc08030:c1=0x402010:seed=7:speed=0';

const base = gen('base.png', SRC);
const hueShifted = gen('hue.png', SRC, 'hue=h=120');
// MULTIPLICATIVE, because that is what a fade or a missing additive layer is.
// An additive darkening (eq=brightness=-N) clips the weakest channel to zero,
// which really IS a cast — the first draft of this fixture proved the metric
// right by failing against it.
const dimmed = gen('dim.png', SRC, "lutrgb=r='val*0.7':g='val*0.7':b='val*0.7'");
const dark = gen('dark.png', 'color=c=0x0a0a0a');

test('a hue rotation barely moves luma r — the blindness this channel exists for', () => {
  const drift = Math.abs(corr(grayOf(base), grayOf(base))
    - corr(grayOf(hueShifted), grayOf(base)));
  assert.ok(drift < 0.2, `r moved ${drift.toFixed(3)} — expected the luma path to mostly miss it`);
});

test('castDelta fires on the hue rotation, well past the 0.15 threshold', () => {
  const c = colorStats(rgbOf(hueShifted), rgbOf(base));
  assert.ok(c.castValid, 'the fixture must be lit enough to measure');
  assert.ok(c.castDelta > 0.15, `castDelta ${c.castDelta.toFixed(3)} <= 0.15 — the cast detector went blind`);
});

test('castDelta is LEVEL-invariant: a plain dimming stays under threshold', () => {
  const c = colorStats(rgbOf(dimmed), rgbOf(base));
  assert.ok(c.castValid);
  assert.ok(c.castDelta < 0.15,
    `castDelta ${c.castDelta.toFixed(3)} fired on a brightness change — that is classify()'s LEVEL job, not a cast`);
});

test('a near-dark frame is an absent measurement, not a finding', () => {
  const c = colorStats(rgbOf(dark), rgbOf(dark));
  assert.equal(c.castValid, false,
    `litShare ${(c.litShare * 100).toFixed(1)}% was accepted — nowhere's sbs read cast 0.27 from exactly this`);
});

test('identical frames measure no cast at all', () => {
  const c = colorStats(rgbOf(base), rgbOf(base));
  assert.ok(c.castDelta < 0.005, `castDelta ${c.castDelta} on identity`);
});
