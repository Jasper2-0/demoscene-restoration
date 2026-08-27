// present.js — lapsus's half of the ?remaster sizing story.
//
// THE PICK ITSELF IS SHARED, in shared/present/js/backbuffer.js and vendored
// here as ./shared/backbuffer.js: the 4:3 cell, the even-cell snap, the
// 640x480 floor, the pixel budget, and the fact that ?remaster=<width> ignores
// that budget so a gate can pin a size. nowhere needs the identical
// arithmetic, so it stopped being lapsus's.
//
// WHAT STAYED IS THE PEN, and it stayed because it is a MEASUREMENT rather
// than arithmetic — glLineWidth(3.0f) @0x424173 plus an AA margin fitted
// against this demo's own hair, at three scales, by work/verify/penfit.mjs.
// nowhere has no analogue: its wireframe problem lives one layer down, in the
// D3D7 shim, because GL lines cannot be widened at all.
//
// Every call site in main.js imports from HERE and did not change when the
// pick moved: the shared names are re-exported below.
import {
  BASE_W, BASE_H, MIN_CELLS, DEFAULT_BUDGET_PX,
  pickBackbuffer, applySize, createPresenter,
} from './shared/backbuffer.js';

export {
  BASE_W, BASE_H, MIN_CELLS, DEFAULT_BUDGET_PX, pickBackbuffer, applySize,
};

// ---------------------------------------------------------------- the pen
//
// glLineWidth(3.0f) @0x424173. HAIR_VS expands wide lines to triangles and
// offsets them by this many DEVICE pixels, so it is the one quantity in the
// renderer that a change of resolution invalidates. At scale 3 a strand keeps
// its 3 pixels and loses two thirds of its angular thickness; krediili and
// hairball are nothing but hair, and they go dim and wispy.
export const PEN_BASE = 3.0;

// The per-edge partial-coverage margin, in device pixels — the ink MSAA lays
// down outside the geometric stroke. It does NOT scale with resolution, which
// is the whole reason a naive `3 * scale` CAN be wrong.
//
// MEASURED ZERO, 2026-08-26, work/verify/penfit.mjs. Naive linear scaling is
// correct for lapsus. Fitted independently at three scales:
//
//     scale 2.0 (1280)   c* = 0.003     ink at c=0: 0.9997
//     scale 3.0 (1920)   c* = 0.004     ink at c=0: 0.9997
//     scale 3.6 (2304)   c* = 0.005     ink at c=0: 0.9996
//
// spread 0.002 across all three, so one constant holds and the model's shape is
// right. Coarse-block structure agrees independently: r@20x15 PEAKS at c = 0
// (1.0000) and falls off either side (0.9993 at c=-0.5, 0.9981 at c=1), so ink
// and structure choose the same pen.
//
// THE ZERO IS A RESULT, NOT A DEFAULT, and it is worth knowing why lapsus is
// not state-of-mind — which fitted a pen of 8 where the pixel aspect said 5.5
// (that campaign's RESOLUTION.md:313-330). Two reasons, both specific:
//
//   1. the base pen here is 3, not 1, so a fixed ~0.5 px margin is 14% of the
//      inked width rather than 36% of it;
//   2. HAIR_VS expands lines AXIS-ALIGNED -- `off = (d.x >= d.y) ? (0,1) :
//      (1,0)` -- so a stroke quad's long edges are always axis-aligned and 4x
//      MSAA lays down almost no coverage ramp. state-of-mind's line drawer
//      wrote an explicit AA ramp through a palette, and that ramp IS its
//      margin.
//
// So the trap is real and the correction is production-specific. Transplanting
// their constant here would have rendered the hair ~8% too bright; assuming
// linear without checking would have been right by luck. Neither was knowable
// without the measurement.
export const PEN_AA_MARGIN = 0;

/**
 * Hair pen width, in device pixels, at a given linear scale.
 *
 * Ink conservation, not geometry. A stroke lays down `length_px * (pen + c)` of
 * light where `c` is the AA margin above. Compare frames by MEAN luminance —
 * the scale-free form, since the sum grows as scale^2 and so does the pixel
 * count:
 *
 *     mean(s, p)  ~  s*L*(p + c) / (s^2 * N)  =  L*(p + c) / (s*N)
 *     mean(1, 3)  ~  L*(3 + c) / N
 *     equal   =>   p = s*(3 + c) - c
 *
 * MEAN, NOT SUM, is what makes this work; a sum-based ink ratio is off by a
 * factor of s by construction and would "prove" any pen right.
 *
 * The model is not invented here — it reproduces state-of-mind's measured
 * number. That campaign fitted a pen of 8 where the pixel aspect suggested 5.5
 * (work/re/RESOLUTION.md:313-330, base pen 1 at scale 5.5); solving the above
 * for c gives 0.556, about two AA taps, which is why the shape is trusted.
 * Lapsus's own c measured 0.004 — see PEN_AA_MARGIN for why the two differ.
 *
 * Written as `3s + C(s-1)` rather than the algebraically identical
 * `s(3+C) - C` because this form returns EXACTLY 3.0 at s = 1 in floating
 * point for any C. Inertness by construction rather than by luck — and
 * remaster-inert.mjs asserts precisely that.
 */
export const penWidth = (scale) => PEN_BASE * scale + PEN_AA_MARGIN * (scale - 1);


/**
 * Size the drawing buffer and publish `window.__lapsusPresent`.
 *
 * A thin binding of the shared presenter: the only lapsus-specific parts are
 * the global's name, the log prefix, and `penWidth`, which is merged through
 * `extend` so the published object is one object — remaster-inert.mjs reads
 * `window.__lapsusPresent.penWidth()` and asserts it is exactly 3.0 at scale 1.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals. That is
 * the structural half of the inertness claim; work/verify/remaster-inert.mjs is
 * the other half. It matters more than it looks: tools/inspect reads the CANVAS
 * BACKING STORE via toDataURL() and rescales to 640x480 with ffmpeg, so a
 * `remaster` that leaked into `?inspect=1` would not break a single harness --
 * it would silently move every score in the corpus.
 */
export function applyBackbuffer(canvas, gl, qs) {
  return createPresenter(canvas, gl, qs, {
    globalName: '__lapsusPresent',
    log: (m) => console.log(`[lapsus] ${m}`),
    extend: (state) => ({ penWidth: () => penWidth(state.scale) }),
  });
}
