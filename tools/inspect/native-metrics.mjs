// native-metrics.mjs — how to score a frame that is DELIBERATELY not 640x480.
//
// Shared by lapsus's penfit.mjs and remaster-native.mjs and by nowhere's
// remaster-native.mjs. It started production-local and moved here when a
// SECOND production needed the same observable, which is METHOD.md's rule for
// promotion; the two productions must agree about what "the same image,
// sharper" means or one gate cannot hold what the other's fit produced.
//
// WHY NONE OF THIS IS tools/inspect/compare.mjs. Every reader there runs
// `scale=640:480` as the first filter, by design — that module's whole job is to
// bring OUR frame and a video capture into one comparison space. For this
// measurement that resample is fatal twice over: bicubic does not conserve total
// light, which is exactly the quantity being measured, and rescaling a native
// render to 640x480 throws away the detail the mode exists to produce before
// anything looks at it.
//
// AND DO NOT GATE NATIVE RENDERING ON PER-PIXEL CORRELATION. state-of-mind's
// RESOLUTION.md:345-372 is explicit: a native render resolves genuinely finer
// detail, so per-pixel r falls with scale BY DESIGN — that campaign measured the
// city at 0.77 per-pixel, 0.93 at 20x13 blocks and 0.99 at 5x3. A per-pixel bar
// would punish precisely what the mode is for. Gate on COARSE-BLOCK structure
// plus INK, and read the direction: coarse correlation WORSE than fine is a real
// large-scale bug; correlation rising with block size is just detail.
import { execFileSync } from 'node:child_process';

/** One frame as raw RGB at ITS OWN resolution. No scale filter, ever. */
export const rawRGB = (png) => execFileSync('ffmpeg',
  ['-v', 'error', '-i', png, '-vf', 'format=rgb24', '-f', 'rawvideo', '-'],
  { maxBuffer: 1 << 30 });

/**
 * BT.601 mean luma over the whole frame, its variance, and the saturated
 * fraction.
 *
 * MEAN, NOT SUM. Total light grows as scale^2 and so does the pixel count, so
 * the mean is the scale-free form and the only one that can be compared across
 * resolutions. A sum-based ink ratio is off by a factor of `scale` by
 * construction, and it is the easiest thing here to get backwards.
 *
 * Ink is a TRUE integral for this renderer: the acc textures are RGBA8, the
 * default framebuffer carries no sRGB conversion, and the additive passes blend
 * ONE/ONE, so the stored bytes are the additive quantity itself. That would not
 * hold against the video capture, which is why every comparison in these
 * harnesses is against our own 640x480 render.
 *
 * `sat` is reported because differencing is exact under an additive blend only
 * where it does not clip; a non-trivial saturated fraction biases an ink ratio
 * low and the reader should be told rather than left to assume.
 */
export function stats(png) {
  const b = rawRGB(png);
  const n = b.length / 3;
  let sum = 0, sq = 0, sat = 0;
  for (let i = 0; i < b.length; i += 3) {
    const r = b[i], g = b[i + 1], bl = b[i + 2];
    const y = 0.299 * r + 0.587 * g + 0.114 * bl;
    sum += y; sq += y * y;
    if (r === 255 || g === 255 || bl === 255) sat++;
  }
  const mean = sum / n;
  return { mean, variance: sq / n - mean * mean, sat: sat / n, n };
}

/**
 * Mean luma per block on a bx x by grid.
 *
 * 20x15 is the default: it is exactly 32x32 in 640x480 space and it is 4:3, so
 * a block is square at every size this production picks (state-of-mind used
 * 20x13 because its source is 8:5).
 */
export function blocks(png, w, h, bx = 20, by = 15) {
  const b = rawRGB(png);
  const out = new Float64Array(bx * by);
  // COUNT THE PIXELS, do not assume w/bx is a whole number. 640x480 and
  // 1920x1440 divide exactly; 2304x1728 does not (2304/20 = 115.2), and a
  // uniform cw*ch divisor would then mis-scale the edge blocks — a bias living
  // at the frame border, which is where a wrong pen shows up first.
  const cnt = new Float64Array(bx * by);
  const cw = w / bx, ch = h / by;
  for (let y = 0; y < h; y++) {
    const byi = Math.min(by - 1, Math.floor(y / ch));
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const k = byi * bx + Math.min(bx - 1, Math.floor(x / cw));
      out[k] += 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2];
      cnt[k]++;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = cnt[i] ? out[i] / cnt[i] : 0;
  return out;
}

/**
 * Pearson r, or null when either side has no variance.
 *
 * ZERO VARIANCE MAKES r UNDEFINED, NOT ZERO. A flat frame matched perfectly
 * would otherwise score as total disagreement — allparts.mjs records exactly
 * that happening on lapsus's empt, which ends on black.
 */
export function pearson(a, b) {
  const n = a.length;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let sa = 0, sb = 0, sab = 0;
  for (let i = 0; i < n; i++) { const u = a[i] - ma, v = b[i] - mb; sa += u * u; sb += v * v; sab += u * v; }
  if (sa <= 1e-12 || sb <= 1e-12) return null;
  return sab / Math.sqrt(sa * sb);
}
