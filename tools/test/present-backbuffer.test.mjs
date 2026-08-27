// The shared ?remaster backbuffer pick, checked without a GPU.
//
// THE CANONICAL COPY. tools/test/lapsus-present.test.mjs runs the same
// assertions through lapsus's re-export, which is deliberate for one landing:
// if the wrapper ever stops resolving to this file, or starts shadowing it, the
// two suites disagree and say so. Delete the duplicates there once that has
// held for a while.
//
// These are the properties a browser gate is bad at asserting and `node --test`
// is good at: 4:3 exactly, never below the artifact's own size, an explicit
// width honoured over the budget, junk values meaning auto.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pickBackbuffer, BASE_W, BASE_H, MIN_CELLS, DEFAULT_BUDGET_PX,
} from '../../shared/present/js/backbuffer.js';

const pick = (o) => pickBackbuffer({ innerWidth: 1920, innerHeight: 1080, dpr: 1, ...o });

test('every pick is exactly 4:3 with integer, even dimensions', () => {
  const cases = [
    { innerWidth: 1920, innerHeight: 1080, dpr: 1 },
    { innerWidth: 1728, innerHeight: 1117, dpr: 2 },
    { innerWidth: 1366, innerHeight: 768, dpr: 1.5 },
    { innerWidth: 3440, innerHeight: 1440, dpr: 1 },   // ultrawide: height-bound
    { innerWidth: 800, innerHeight: 1200, dpr: 1 },    // portrait: width-bound
    { innerWidth: 640, innerHeight: 480, dpr: 1 },
  ];
  for (const c of cases) {
    const p = pick(c);
    assert.equal(p.w * 3, p.h * 4, `${JSON.stringify(c)} -> ${p.w}x${p.h} is not 4:3`);
    assert.equal(p.w % 2, 0, `${p.w} is odd`);
    assert.equal(p.h % 2, 0, `${p.h} is odd`);
    assert.equal(p.w, Math.floor(p.w));
  }
});

test('the pick never renders worse than the artifact', () => {
  // ?remaster in a small window must not be a downgrade, and the floor is also
  // what guarantees scale >= 1 -- which penWidth() depends on to stay positive.
  for (const c of [{ innerWidth: 320, innerHeight: 200, dpr: 1 },
                   { innerWidth: 100, innerHeight: 100, dpr: 0.5 },
                   { innerWidth: 640, innerHeight: 480, dpr: 1 }]) {
    const p = pick(c);
    assert.ok(p.w >= BASE_W && p.h >= BASE_H, `${p.w}x${p.h} is below the artifact`);
    assert.ok(p.scale >= 1);
  }
  assert.equal(pick({ innerWidth: 320, innerHeight: 200, dpr: 1 }).cells, MIN_CELLS);
});

test('the auto pick fills the window and respects devicePixelRatio', () => {
  // 1920x1080 at dpr 1: height-bound, 1080/3 = 360 cells -> 1440x1080.
  const a = pick({ innerWidth: 1920, innerHeight: 1080, dpr: 1 });
  assert.deepEqual([a.w, a.h], [1440, 1080]);
  // The same window at dpr 2 must ask for twice as many device pixels.
  const b = pick({ innerWidth: 1920, innerHeight: 1080, dpr: 2 });
  assert.deepEqual([b.w, b.h], [2880, 2160]);
});

test('the budget caps the auto pick, and says so', () => {
  const small = pick({ innerWidth: 3840, innerHeight: 2160, dpr: 2, budgetPx: 1_000_000 });
  assert.ok(small.w * small.h <= 1_000_000, `${small.w}x${small.h} over budget`);
  assert.equal(small.capped, true);
  const roomy = pick({ innerWidth: 800, innerHeight: 600, dpr: 1, budgetPx: DEFAULT_BUDGET_PX });
  assert.equal(roomy.capped, false);
});

test('an explicit width is honoured and IGNORES the budget', () => {
  // The gates pin their widths (remaster-native asks for 1920) and must get them
  // on every machine. A budget that silently overrode an explicit request would
  // make every pinned number a lie.
  const p = pick({ request: '1920', budgetPx: 1000 });
  assert.deepEqual([p.w, p.h], [1920, 1440]);
  assert.equal(p.scale, 3);
  assert.equal(p.explicit, true);
  assert.equal(p.capped, false);
  assert.equal(pick({ request: '640' }).scale, 1);
  assert.equal(pick({ request: '2304' }).w, 2304);
});

test('presence-idiom and junk values mean auto, not a 1-pixel demo', () => {
  // ?remaster, ?remaster=1 and ?remaster=auto are all "just turn it on". `=1`
  // is the idiom every other flag in main.js uses and must not be read as a
  // width, or the demo renders one pixel wide.
  const auto = pick({ request: null });
  for (const r of [null, '', '1', 'auto', 'yes', 'NaN', '-500', '320']) {
    const p = pick({ request: r });
    assert.equal(p.explicit, false, `"${r}" was taken as an explicit width`);
    assert.deepEqual([p.w, p.h], [auto.w, auto.h], `"${r}" did not fall back to auto`);
  }
});

test('the hardware limit clamps below everything else', () => {
  const p = pick({ innerWidth: 8000, innerHeight: 6000, dpr: 1, maxDim: 2048 });
  assert.ok(p.w <= 2048, `${p.w} exceeds MAX_TEXTURE_SIZE`);
  // and it binds an explicit request too, which the budget does not
  const e = pick({ request: '4096', maxDim: 2048 });
  assert.ok(e.w <= 2048, `${e.w} exceeds MAX_TEXTURE_SIZE on an explicit request`);
});

test('the artifact\'s own size is a fixed point of the pick', () => {
  const p = pick({ request: String(BASE_W) });
  assert.deepEqual([p.w, p.h, p.scale, p.cells], [BASE_W, BASE_H, 1, MIN_CELLS]);
});
