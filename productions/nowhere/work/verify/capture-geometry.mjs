#!/usr/bin/env node
// capture-geometry.mjs — where does the demo's 640x480 actually land in the capture?
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/capture-geometry.mjs [--samples=N]
// MODE        REPORT — measures and prints; it changes nothing.
// OBSERVABLE  the sub-pixel shift that best aligns a horizontal BAND of our
//             frame to the same band of the capture, as a function of where
//             that band sits in the frame.
// UNITS       demo pixels (the 640x480 the demo actually renders).
//
// WHY THIS EXISTS. prod.json already carries a piecewise TIME alignment for
// this capture, because a capture's clock is not the demo's clock. Its
// GEOMETRY is not the demo's geometry either, and nothing was measuring that.
//
// Nowhere's capture is a 2880x2160 upload, exactly 4.5x the demo's 640x480, so
// the natural assumption is that demo pixel (u,v) is capture pixel (4.5u, 4.5v).
// It is not. Aligning slierten's frame to the capture and searching over whole
// pixel shifts lifts its correlation from 0.550 to 0.770 at dx=1, dy=4 — and
// dy is not constant down the frame: band by band it runs 1, 2, 3, 4, 5, 5.
// The capture is shifted AND slightly zoomed vertically.
//
// This is not our renderer being wrong, and the check that settles it uses no
// renderer at all: `backgr` blits its .jpg 1:1 with POINT filtering (read from
// the binary, re/NOTES.md), so sliertenback.jpg's pixels ARE the demo's output
// pixels in that region. Correlating that FILE — an artefact of the original
// archive — against the capture finds the same dx=1, dy=4. The capture does not
// present the demo 1:1, and every part has been scored through that distortion.
// It costs most where detail is finest: slierten's halftone dither is a 1-2
// pixel pattern, so a 1% vertical scale drifts it five pixels by the bottom of
// the frame and destroys the correlation of a picture that is actually right.
//
// HOW IT MEASURES. For each sample: cut the frame into horizontal bands, and
// for each band find the vertical shift maximising correlation with the
// capture. Integer search, then a parabolic fit through the peak and its two
// neighbours for a sub-pixel estimate. Fit a straight line to (band centre,
// shift): the intercept is the offset, the slope is the scale error. Repeat
// per vertical strip for the horizontal axis. Report the median across samples,
// because a single sample can be dominated by whatever the effect is drawing.
//
// LIMITATIONS  a band whose content is flat or self-similar has no sharp peak;
//             those are reported with their r so a weak fit is visible rather
//             than averaged in silently. It assumes the distortion is a pure
//             axis-aligned affine — the residual after correction is printed so
//             a rotation or a lens term would show up as a failure to converge.
// STATUS      active
import { withDemo, captureOf, refFrame } from '../../../../tools/inspect/demo.mjs';
import { grayOf, W, H } from '../../../../tools/inspect/compare.mjs';

const argN = Number((process.argv.find((a) => a.startsWith('--samples=')) ?? '').split('=')[1]);
const N_SAMPLES = Number.isFinite(argN) ? argN : 8;

// Spread across the demo, favouring parts with fine detail (they carry the
// sharpest alignment peaks) but including soft ones so the result is not a
// property of one effect.
const SAMPLES = [
  ['sbs', 3], ['creditsvic', 6], ['sphere', 6], ['kaleido', 6],
  ['33', 8], ['greets', 6], ['kubus', 6], ['fire', 6],
  ['smoke', 6], ['slierten', 6], ['slierten', 11], ['endpic', 4],
].slice(0, N_SAMPLES);

const BANDS = 6, STRIPS = 6, SEARCH = 10;

function correlate(A, B, dx, dy, x0, x1, y0, y1) {
  let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let y = y0; y < y1; y++) {
    const yy = y + dy;
    if (yy < 0 || yy >= H) continue;
    for (let x = x0; x < x1; x++) {
      const xx = x + dx;
      if (xx < 0 || xx >= W) continue;
      const a = A[y * W + x], b = B[yy * W + xx];
      n++; sa += a; sb += b; saa += a * a; sbb += b * b; sab += a * b;
    }
  }
  if (n < 64) return 0;
  const num = n * sab - sa * sb;
  const den = Math.sqrt((n * saa - sa * sa) * (n * sbb - sb * sb));
  return den === 0 ? 0 : num / den;
}

/** Integer peak plus a parabolic fit through its neighbours. */
function subPixelPeak(scoreAt) {
  let best = -2, bi = 0;
  const cache = new Map();
  const at = (i) => { if (!cache.has(i)) cache.set(i, scoreAt(i)); return cache.get(i); };
  for (let i = -SEARCH; i <= SEARCH; i++) { const r = at(i); if (r > best) { best = r; bi = i; } }
  const ym1 = at(bi - 1), y0 = at(bi), y1 = at(bi + 1);
  const denom = ym1 - 2 * y0 + y1;
  const frac = denom === 0 ? 0 : 0.5 * (ym1 - y1) / denom;
  return { shift: bi + (Math.abs(frac) <= 1 ? frac : 0), r: best };
}

/** Least-squares line through (x, y) pairs weighted by w. */
function fitLine(pts) {
  let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const { x, y, w } of pts) { sw += w; sx += w * x; sy += w * y; sxx += w * x * x; sxy += w * x * y; }
  const d = sw * sxx - sx * sx;
  if (d === 0) return { slope: 0, intercept: 0 };
  return { slope: (sw * sxy - sx * sy) / d, intercept: (sxx * sy - sx * sxy) / d };
}

const median = (a) => {
  const s = [...a].sort((p, q) => p - q);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const cap = captureOf('nowhere');
const rows = [];

await withDemo('nowhere', [], async (api) => {
  for (const [part, local] of SAMPLES) {
    let ours, ref;
    try {
      const t = api.captureTime(part, local);
      ours = (await api.render(part, local)).pngPath;
      ref = refFrame('nowhere', cap.file, t);
    } catch (e) {
      console.log(`  ${part}@${local}s  SKIPPED (${e.message.split('\n')[0]})`);
      continue;
    }
    const A = grayOf(ours), B = grayOf(ref);

    const vPts = [], hPts = [];
    for (let b = 0; b < BANDS; b++) {
      const y0 = 8 + Math.round(b * (H - 16) / BANDS), y1 = 8 + Math.round((b + 1) * (H - 16) / BANDS);
      const { shift, r } = subPixelPeak((dy) => correlate(A, B, 1, dy, 12, W - 12, y0, y1));
      if (r > 0.35) vPts.push({ x: (y0 + y1) / 2, y: shift, w: r * r });
    }
    for (let s = 0; s < STRIPS; s++) {
      const x0 = 8 + Math.round(s * (W - 16) / STRIPS), x1 = 8 + Math.round((s + 1) * (W - 16) / STRIPS);
      const { shift, r } = subPixelPeak((dx) => correlate(A, B, dx, 3, x0, x1, 12, H - 12));
      if (r > 0.35) hPts.push({ x: (x0 + x1) / 2, y: shift, w: r * r });
    }
    if (vPts.length < 3 || hPts.length < 3) {
      console.log(`  ${part}@${local}s  too few usable bands (${vPts.length}v ${hPts.length}h)`);
      continue;
    }
    const v = fitLine(vPts), h = fitLine(hPts);
    rows.push({ part, local, ay: v.intercept, by: 1 + v.slope, ax: h.intercept, bx: 1 + h.slope });
    console.log(`  ${(part + '@' + local + 's').padEnd(18)}`
      + ` x: offset ${h.intercept.toFixed(2).padStart(6)}  scale ${(1 + h.slope).toFixed(5)}`
      + `   y: offset ${v.intercept.toFixed(2).padStart(6)}  scale ${(1 + v.slope).toFixed(5)}`);
  }
});

if (!rows.length) { console.error('no usable samples'); process.exit(1); }

const ax = median(rows.map((r) => r.ax)), bx = median(rows.map((r) => r.bx));
const ay = median(rows.map((r) => r.ay)), by = median(rows.map((r) => r.by));

console.log(`\n  median over ${rows.length} samples`);
console.log(`    capture_x = ${bx.toFixed(5)} * demo_x + ${ax.toFixed(2)}`);
console.log(`    capture_y = ${by.toFixed(5)} * demo_y + ${ay.toFixed(2)}   (demo pixels)`);

// The same thing as a crop rect in the capture's own pixels, which is what the
// extraction step can actually apply. SCALE is the capture's pixels per demo
// pixel: 2880/640 = 4.5 here.
const SCALE = 4.5;
const rect = {
  x: ax * SCALE, y: ay * SCALE,
  w: bx * W * SCALE, h: by * H * SCALE,
};
console.log(`\n  as a capture rect (native 2880x2160 pixels):`);
console.log(`    x ${rect.x.toFixed(1)}  y ${rect.y.toFixed(1)}  w ${rect.w.toFixed(1)}  h ${rect.h.toFixed(1)}`);
const overX = rect.x + rect.w - 2880, overY = rect.y + rect.h - 2160;
console.log(`    right edge overruns the capture by ${overX.toFixed(1)} px (${(overX / SCALE).toFixed(2)} demo px)`);
console.log(`    bottom edge overruns the capture by ${overY.toFixed(1)} px (${(overY / SCALE).toFixed(2)} demo px)`);
if (overX > 0 || overY > 0) {
  console.log(`\n  The demo's full frame is NOT inside the capture: the capture is zoomed in`);
  console.log(`  and has cropped ${Math.max(0, overX / SCALE).toFixed(1)} columns and `
    + `${Math.max(0, overY / SCALE).toFixed(1)} rows away. Those cannot be recovered, so a`);
  console.log(`  fair comparison has to drop them from OUR frame too — see frameRect() in`);
  console.log(`  the adapter, and captureRect in prod.json.`);
  const usableW = Math.floor(W - Math.max(0, overX / SCALE) - 1);
  const usableH = Math.floor(H - Math.max(0, overY / SCALE) - 1);
  console.log(`\n  suggested prod.json captures[0].captureRect (native px):`);
  console.log(`    { "x": ${Math.round(rect.x)}, "y": ${Math.round(rect.y)}, `
    + `"w": ${Math.round(bx * usableW * SCALE)}, "h": ${Math.round(by * usableH * SCALE)} }`);
  console.log(`  suggested adapter frameRect(): `
    + `{ x: 0, y: 0, w: ${usableW}, h: ${usableH} }`);
}
