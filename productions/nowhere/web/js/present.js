// present.js — nowhere's half of the ?remaster sizing story, which is small
// because the shim does the work.
//
// THE PICK IS SHARED (./shared/backbuffer.js, from shared/present/js): the 4:3
// cell, the even-cell snap, the 640x480 floor, the pixel budget, and the rule
// that ?remaster=<width> ignores that budget so a gate can pin a size. lapsus
// reached it first and nowhere needs the identical arithmetic — both are
// 640x480 at 4:3.
//
// WHAT IS DIFFERENT HERE is what happens after the canvas is sized. lapsus owns
// its own GL and has to re-point a viewport, free a feedback ping-pong pair and
// restart a trail. nowhere owns none of that: it draws through MiniD3D7, and
// that shim already knows how to render at a scale — setRenderScale keeps the
// GL viewport covering the whole buffer while `uViewport` stays LOGICAL, so
// every hard-coded XYZRHW coordinate in every effect lands exactly where it did
// and the 3D simply gets more samples. So the entire wiring is: size the
// buffer, tell the shim the scale. `afterResize` carries the second half.
//
// The shim also owns NO size-dependent GPU resources — no FBOs, no
// renderbuffers, no render targets; its only depth is the default
// framebuffer's, which the browser reallocates on `canvas.width =`. That is why
// there is no `beforeResize` here where lapsus needs one.
import { createPresenter } from './shared/backbuffer.js';

/**
 * Size the drawing buffer and publish `window.__nowherePresent`.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals — and
 * that is load-bearing beyond tidiness. tools/inspect reads the canvas BACKING
 * STORE via toDataURL() and rescales to 640x480 with ffmpeg, so a `remaster`
 * that leaked into a plain `?inspect=1` would not break one harness: it would
 * silently move every score in a corpus that IS committed here (unlike lapsus,
 * baseline_golden.json and inspect/run.json are real files that verdict and
 * disagree score against on every run). work/verify/remaster-inert.mjs asserts
 * it directly.
 */
export function applyBackbuffer(canvas, gl, qs) {
  return createPresenter(canvas, gl, qs, {
    globalName: '__nowherePresent',
    log: (m) => console.log(`[nowhere] ${m}`),
  });
}
