// compare.mjs — the comparison layer, once, for every tool.
//
// The metrics and their guards were inside sweep.mjs, so every other tool that
// scored a frame either reimplemented them or went without. Going without is
// the expensive option: each guard here exists because its absence produced a
// confident, wrong finding.
//
// Two metrics, and the relationship between them is the diagnosis:
//
//   * CORRELATION answers "is this the same picture" and is INVARIANT to the
//     affine level change that a fade, an exposure error or a missing additive
//     layer produces. A score-only harness is therefore structurally blind to a
//     colour or brightness fault — lapsus's flu2 sat at r 0.84 for weeks while
//     visibly the wrong colour.
//   * RMSE answers "is it the same brightness" and says nothing about whether
//     the content is right.
//
// So: high r + high RMSE is a LEVEL fault, and the list of things that scale a
// whole frame is short (a fade, exposure, a missing additive layer). Low r with
// matching mean luma is STRUCTURE or phase. That single distinction resolved
// flu2, kartonki, hulluolli, paleksi and higherbiing, and it used to live only
// in the head of whoever was reading the numbers. `classify()` makes it a
// property of every finding instead.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

export const W = 640, H = 480, N = W * H;

/**
 * The filter chain for one frame, with an optional CROP applied first.
 *
 * A production may draw into only part of its canvas. ptct's backing store is
 * square (960x960 under the harness) while the demo occupies a 960x800 band at
 * y=H/12 — the letterbox its own CSS crops away for display. The tooling took
 * the canvas to BE the frame, so it compared a letterboxed image against a
 * full-frame reference and scored a well-verified port at median r 0.14 while
 * the frames plainly showed the same scene. Geometry, not fidelity.
 *
 * The page knows this rect — it computes it to lay itself out — so the adapter
 * declares it via frameRect() and nothing here has to guess or detect bars.
 * Detection would be actively dangerous: a legitimately dark frame (lapsus's
 * empt ends on black) has no content to bound.
 */
const chain = (crop) => (crop ? `crop=${crop.w}:${crop.h}:${crop.x}:${crop.y},` : '')
  + `scale=${W}:${H},format=gray`;

/** One frame as 8-bit luma at the comparison resolution. */
export const grayOf = (png, crop = null) => execFileSync('ffmpeg',
  ['-v', 'error', '-i', png, '-vf', chain(crop), '-f', 'rawvideo', '-'],
  { maxBuffer: 1 << 28 });

/**
 * A REGION of the comparison frame, in 640x480 space; null means the whole
 * frame. Every metric below takes one, and it is NOT the same rectangle as the
 * `crop` above.
 *
 *   * `crop` is a GEOMETRY CORRECTION. It is in the input PNG's own pixels, it
 *     is applied by ffmpeg BEFORE the scale to 640x480, and it is applied to
 *     OURS ONLY -- the reference was already cropped when it was extracted.
 *   * a `box` is a MEASUREMENT RESTRICTION. It is in comparison space, it is
 *     applied AFTER the scale, and it applies to BOTH sides.
 *
 * Feeding a region-of-interest to `crop` would compare our box stretched to
 * fill the frame against the whole reference, which is not a weaker
 * measurement but a meaningless one. channels.mjs's --box already draws this
 * distinction the same way, and for the same reason.
 *
 * Clamped to the frame and rounded to whole pixels, so a rect dragged past an
 * edge measures the part that exists rather than reading out of bounds.
 */
const clampBox = (box) => {
  if (!box) return { x0: 0, y0: 0, x1: W, y1: H, n: N };
  const x0 = Math.max(0, Math.min(W, Math.round(box.x)));
  const y0 = Math.max(0, Math.min(H, Math.round(box.y)));
  const x1 = Math.max(x0, Math.min(W, x0 + Math.round(box.w)));
  const y1 = Math.max(y0, Math.min(H, y0 + Math.round(box.h)));
  return { x0, y0, x1, y1, n: (x1 - x0) * (y1 - y0) };
};

/**
 * Pearson correlation: "is this the same picture", over `box` (default: all).
 *
 * The row-span loop is used even for the whole frame rather than keeping a
 * separate flat `i < N` version. Two loop bodies for one metric is how the
 * region path drifts from the full-frame path, and here the identity of the
 * two is a property of the code rather than something a test has to catch.
 */
export function corr(a, b, box = null) {
  const { x0, y0, x1, y1, n } = clampBox(box);
  if (n === 0) return 0;
  let ma = 0, mb = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0, i = y * W + x0; x < x1; x++, i++) { ma += a[i]; mb += b[i]; }
  }
  ma /= n; mb /= n;
  let d = 0, sa = 0, sb = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0, i = y * W + x0; x < x1; x++, i++) {
      const u = a[i] - ma, v = b[i] - mb; d += u * v; sa += u * u; sb += v * v;
    }
  }
  // A FLAT FRAME HAS NO VARIANCE, so Pearson's r is 0/0 and reads 0 — which
  // brands a PERFECT match as a total failure. lapsus's empt ends on black: it
  // matched the capture exactly (RMSE 0.0) and scored r 0.000, and that number
  // became the gate's headline "worst instant". When BOTH frames are flat the
  // only question correlation could answer is whether they are flat at the same
  // level, so answer that instead. One flat and one not is a real mismatch and
  // still scores 0.
  //
  // THE GUARD MATTERS MORE FOR A REGION THAN FOR A FRAME. A whole frame is
  // rarely flat; a small box very often is -- a rect drawn over sky, a shadow,
  // or any dark corner has almost no variance, and without this every such
  // region would report r 0.000 and read as a total failure on content that
  // matches perfectly. The tolerance is a property of the reference's
  // compression noise, not of how many pixels are being asked about, so it
  // carries over to a box unchanged.
  const varA = sa / n, varB = sb / n;
  // The tolerance is a property of the REFERENCE, not a taste setting. A
  // YouTube-compressed capture moves mean luma by around a unit on a flat field,
  // so 1.0 sits exactly ON the noise floor and decides matches by coin flip:
  // lost-vegas's intro_titles is a flat blue field whose two frames differ by
  // RMSE 1.11-1.14 with means 163.0 vs 164.0-164.1, and it scored r 0.0000 —
  // three samples of a visibly identical picture branded total failures because
  // the means differed by 1.0 to 1.1 instead of 0.9. 2.5 clears compression
  // noise while still separating flats that sit at genuinely different levels.
  if (varA < 0.25 && varB < 0.25) return Math.abs(ma - mb) <= 2.5 ? 1 : 0;
  return d / Math.sqrt(sa * sb || 1);
}

/** RMSE: "is it the same brightness", over `box` (default: the whole frame). */
export function rmse(a, b, box = null) {
  const { x0, y0, x1, y1, n } = clampBox(box);
  if (n === 0) return 0;
  let s = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0, i = y * W + x0; x < x1; x++, i++) { const d = a[i] - b[i]; s += d * d; }
  }
  return Math.sqrt(s / n);
}

export function meanOf(a, box = null) {
  const { x0, y0, x1, y1, n } = clampBox(box);
  if (n === 0) return 0;
  let s = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0, i = y * W + x0; x < x1; x++, i++) s += a[i];
  }
  return s / n;
}

/**
 * Score one marked REGION of an already-decoded pair. Both buffers are the
 * 640x480 output of grayOf, so this costs no ffmpeg call and no decode -- the
 * sweep already holds them at the moment it scores, which is what makes
 * tracking a region on every sample nearly free.
 *
 * `px` rides along because a score over 400 pixels and a score over 300,000 of
 * them are not the same kind of claim, and the reader cannot tell from r.
 */
export function scoreRegion(a, b, box) {
  const { n } = clampBox(box);
  return {
    r: corr(a, b, box), rmse: rmse(a, b, box),
    meanOurs: meanOf(a, box), meanRef: meanOf(b, box), px: n,
  };
}

/**
 * Is an ALREADY-DECODED frame blank? The same question `isFlat` answers, on a
 * buffer that is already in hand.
 *
 * `isFlat` shells out to ffmpeg, which is why the sweep never called it — one
 * more process per sample, on top of the three it already runs. So the guard
 * existed, was documented as load-bearing, and was used by nobody on the path
 * that needed it most: 27 of state-of-mind's 368 samples were scored against a
 * blank reference and every one of them counted as a renderer failure. This
 * version costs a pass over 307,200 bytes the caller already has.
 */
export const isBlankGray = (buf, max = 4) => {
  for (let i = 0; i < N; i++) if (buf[i] > max) return false;
  return true;
};

/**
 * Is a REFERENCE frame blank? A blank reference is an ABSENT MEASUREMENT, not a
 * mismatch — and it reads as a catastrophic failure if you do not check.
 *
 * Parts that run into the tail of a truncated capture, or that are sampled
 * inside a fade, get compared against solid black. lapsus's hedi does exactly
 * this: its midpoint lands 2.3s before the capture ends, and the side-by-side
 * showed a full picture against nothing.
 *
 * Two implementation traps, both real, both found by testing this against a
 * known-flat AND a known-good frame rather than trusting it:
 *   * ffmpeg's `signalstats` emits NOTHING at all on an RGB input without an
 *     explicit `format=yuv420p` — so the guard silently never fires.
 *   * not every ffmpeg build reports `YSTD`. `YMIN`/`YMAX` are always there,
 *     and a luma RANGE is a better flatness test than a stddev threshold.
 */
export function isFlat(png, range = 4) {
  try {
    const out = execFileSync('ffmpeg', ['-v', 'error', '-i', png, '-vf',
      'format=yuv420p,signalstats,metadata=print:file=-', '-f', 'null', '-'],
      { encoding: 'utf8' });
    const y = (k) => Number(new RegExp(`signalstats\\.${k}=([\\d.]+)`).exec(out)?.[1]);
    const [lo, hi] = [y('YMIN'), y('YMAX')];
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null;   // unknown, not "fine"
    return { flat: hi - lo < range, min: lo, max: hi };
  } catch { return null; }
}

/**
 * LEVEL or STRUCTURE — the single most useful thing the two metrics say
 * together. Returns a short kind plus a one-line reason fit for an issue body.
 *
 * `r` is level-invariant, so:
 *   r high + luma ratio far from 1  -> LEVEL: something scales the whole frame
 *   r low  + luma ratio near 1      -> STRUCTURE: the content or its phase
 *   both bad                        -> STRUCTURE dominates; fixing level first
 *                                      will not move the score much
 */
export function classify({ r, meanOurs, meanRef }) {
  const ratio = meanRef > 0.5 ? meanOurs / meanRef : (meanOurs > 0.5 ? Infinity : 1);
  const levelOff = ratio > 1.35 || ratio < 0.74;
  if (r >= 0.75 && levelOff) {
    return { kind: 'level', ratio,
      reason: `structure matches (r ${r.toFixed(3)}) but luma is ${ratio.toFixed(2)}x the reference` +
              ` — something scales the whole frame: a fade, exposure, or a missing additive layer` };
  }
  if (r < 0.75 && !levelOff) {
    return { kind: 'structure', ratio,
      reason: `luma matches (${meanOurs.toFixed(1)} vs ${meanRef.toFixed(1)}) but r is ${r.toFixed(3)}` +
              ` — the content or its phase is wrong, not its brightness` };
  }
  if (r < 0.75 && levelOff) {
    return { kind: 'structure', ratio,
      reason: `r ${r.toFixed(3)} AND luma ${ratio.toFixed(2)}x — structure is wrong too, so fixing` +
              ` the level alone will not move the score much` };
  }
  return { kind: 'ok', ratio, reason: `r ${r.toFixed(3)}, luma ${ratio.toFixed(2)}x` };
}

/** One frame as rgb24 at the comparison resolution, same crop rule as grayOf. */
export const rgbOf = (png, crop = null) => execFileSync('ffmpeg',
  ['-v', 'error', '-i', png, '-vf', chain(crop).replace('format=gray', 'format=rgb24'),
    '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 });

/**
 * COLOUR, the fault the luma path is structurally blind to. lapsus's flu2 sat
 * at r 0.84 for weeks while visibly the wrong colour, because correlation is
 * invariant to the affine change a cast produces and grayOf() has already
 * thrown the channels away by the time anything is measured. channels.mjs
 * could see it — but only when pointed at an instant someone already
 * suspected. This makes the cast a per-sample number the sweep can threshold.
 *
 * castDelta is LEVEL-INVARIANT by construction: each channel's ours/ref mean
 * ratio is divided by the overall luma ratio before the deviation is taken,
 * so a fade or an exposure error — which classify() already names as LEVEL —
 * cancels, and only a DIFFERENTIAL channel shift survives. 0 = the channels
 * agree up to a level change; 0.3 = one channel is 30% off relative to the
 * others, a visible cast.
 *
 * Means are taken over pixels lit on EITHER side (channels.mjs's rule, kept:
 * "we are black where the capture is not" must be included rather than
 * dropped by the very condition it violates).
 */
export function colorStats(A, B, lit = 40) {
  const luma = (b, i) => 0.2126 * b[i] + 0.7152 * b[i + 1] + 0.0722 * b[i + 2];
  let n = 0;
  const a = [0, 0, 0], b = [0, 0, 0];
  for (let p = 0; p < N; p++) {
    const i = p * 3;
    if (luma(A, i) < lit && luma(B, i) < lit) continue;
    n++;
    for (let c = 0; c < 3; c++) { a[c] += A[i + c]; b[c] += B[i + c]; }
  }
  if (!n) return { castDelta: 0, castValid: false, litShare: 0, ours: [0, 0, 0], ref: [0, 0, 0] };
  const ours = a.map((x) => x / n), ref = b.map((x) => x / n);
  const lumaOf = ([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  // +1 on BOTH sides of every ratio: a channel that is 0 in both frames is
  // agreement, and an asymmetric guard (max(ref,1)) read it as total
  // disagreement — castDelta 1 on two IDENTICAL dark frames.
  const level = (lumaOf(ours) + 1) / (lumaOf(ref) + 1);
  const castDelta = Math.max(...ours.map((x, c) =>
    Math.abs(((x + 1) / (ref[c] + 1)) / level - 1)));
  // A cast needs light to be measured in. On a mostly-dark frame the means
  // cover a handful of pixels of 4:2:0 compression chroma, and the number is
  // noise wearing a unit: nowhere's sbs read castDelta 0.27 at r 0.98 from
  // frames under 2% lit. Below the floor the cast is an ABSENT MEASUREMENT,
  // exactly like a flat reference in corr() — reported, never thresholded.
  const litShare = n / N;
  return {
    castDelta, castValid: litShare >= 0.02, litShare,
    ours: ours.map((x) => +x.toFixed(1)), ref: ref.map((x) => +x.toFixed(1)),
  };
}

/** Score one pair of PNGs, with the flat-reference guard applied. */
export function scorePair(oursPng, refPng, crop = null) {
  const flat = isFlat(refPng);
  // Only OURS is cropped: the reference is already the frame a viewer saw.
  const a = grayOf(oursPng, crop), b = grayOf(refPng);
  const meanOurs = meanOf(a), meanRef = meanOf(b);
  const r = corr(a, b), e = rmse(a, b);
  return {
    r, rmse: e, meanOurs, meanRef,
    refFlat: flat?.flat ?? null,
    ...classify({ r, meanOurs, meanRef }),
  };
}

export const exists = (p) => fs.existsSync(p);
