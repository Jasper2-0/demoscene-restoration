// present.js — wonder's half of the ?remaster sizing story, and it is the
// smallest of the three because wonder has nothing to correct.
//
// THE PICK IS SHARED (./shared/backbuffer.js, from shared/present/js): the 4:3
// cell, the even-cell snap, the 640x480 floor, the pixel budget, and the rule
// that ?remaster=<width> ignores that budget so a gate can pin a size. lapsus
// reached it first, nowhere was the second, and wonder needs the identical
// arithmetic — all three are 640x480 at 4:3.
//
// WHAT IS DIFFERENT HERE is that neither resize hook is needed, and both
// absences are facts about this production rather than oversights:
//
//   * NO `beforeResize`. Wonder owns no size-dependent GPU resources — grep the
//     port for createFramebuffer / createRenderbuffer / bindFramebuffer /
//     readPixels / copyTexImage2D and there are no matches at all. Every effect
//     draws straight to the default framebuffer, whose depth the browser
//     reallocates on `canvas.width =`. lapsus needs one to free its feedback
//     ping-pong pair; there is no analogue.
//
//   * NO `afterResize`. nowhere hangs MiniD3D7.setRenderScale there because its
//     shim has to keep a LOGICAL viewport for hard-coded XYZRHW screen
//     coordinates. Wonder has no such coordinates: every 2D pass sets a
//     normalised ortho (wonder-backdrop.js:33 and introduction-poem.js:30 are
//     `ortho(-1, 1, -1, 1, -1, 1)`) and every 3D pass builds its frustum from
//     an aspect RATIO — `halfWidth * canvas.height / canvas.width` in ten
//     effects, `perspectiveMatrix(fov, width / height, ...)` in
//     shared/exp-renderer.js:140, and a literal 4:3 `(-0.5, 0.5, -0.375,
//     0.375)` in six more. Nothing anywhere reads the absolute pixel count, so
//     a 4:3 box of any size reproduces the geometry exactly and there is
//     nobody to tell about the scale.
//
// THE VIEWPORT IS THE ONE THING THAT MATTERS, and applySize already owns it.
// `mgl.viewport` (shared/minigl.js:863) is a bare passthrough called from
// exactly one place, shared/exp-renderer.js:129. The ten effects that never
// enter ExpSceneRenderer.render() — bubble, bubblebath, dark-horizon,
// design-tunnel, dust-tunnel, intro-overlay, introduction-poem,
// max-texture-tunnel, scene-mask, wonder-backdrop — ride whatever viewport is
// latched, which at boot is the implicit one WebGL sized from the drawing
// buffer at getContext time and never updates again. Sizing the canvas without
// a gl.viewport would put those ten in the bottom-left 640x480 corner of the
// buffer, silently, with no GL error. applySize makes the viewport part of the
// sizing operation rather than a separate step — lapsus learned that from a
// loading screen rendering into the corner — which is why this file is a
// binding and not a resize path. work/verify/remaster-native.mjs's `viewport`
// sabotage is what keeps it true.
import { createPresenter } from './shared/backbuffer.js';

/**
 * Size the drawing buffer and publish `window.__wonderPresent`.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals. That is
 * the structural half of the inertness claim; work/verify/remaster-inert.mjs is
 * the other half.
 *
 * It matters more than it looks, and for wonder it matters PROSPECTIVELY.
 * tools/inspect reads the canvas BACKING STORE via toDataURL() and rescales to
 * 640x480 with ffmpeg (compare.mjs:27,44-49), so a `remaster` leaking into a
 * plain `?inspect=1` would not break one harness — it would quietly move every
 * score in the corpus. Wonder has no blessed baseline_golden.json yet, so today
 * that would perturb nothing committed; the day one is blessed it would poison
 * it invisibly. The `leak` sabotage arms the guard now rather than then.
 */
export function applyBackbuffer(canvas, gl, qs) {
  return createPresenter(canvas, gl, qs, {
    globalName: '__wonderPresent',
    log: (m) => console.log(`[wonder] ${m}`),
  });
}
