// present.js — energia's half of the ?remaster sizing story.
//
// THE PICK IS SHARED (./shared/backbuffer.js, from shared/present/js): the 4:3
// cell, the even-cell snap, the 640x480 floor, the pixel budget, and the rule
// that ?remaster=<width> ignores that budget so a gate can pin a size. Energia
// ran 640x480 at 4:3 like lapsus, nowhere and wonder, so the arithmetic is theirs.
//
// NEITHER RESIZE HOOK IS NEEDED, and both absences are facts about this port
// (grep of web/js on 2026-12-03):
//
//   * NO `beforeResize`. No createFramebuffer / createRenderbuffer /
//     bindFramebuffer / readPixels / copyTexImage2D anywhere: every effect draws
//     to the default framebuffer, whose depth the browser reallocates on
//     `canvas.width =`.
//
//   * `afterResize` ONLY FOR THE PEN (below). For geometry, every pass sizes by
//     RATIO: the 2D passes use normalised
//     or logical orthos (fade-overlay, texture-overlay: ortho(-1,1,-1,1);
//     opening-dots: the exe's own glOrtho in 640x480 units), and the 3D passes
//     take their aspect from drawingBufferWidth / drawingBufferHeight. The five
//     effects that call mgl.viewport (hardcoded-cylinder, late-cylinder,
//     late-overlay, opening-dots, sunflower-logo) pass the drawing-buffer size,
//     so they follow the buffer.
//
// WHAT IS NOT SCALE-FREE: LINE WIDTHS, which GL counts in device pixels. Mode 2
// draws GL_LINES at widths 1, 4 and 12, mode 4 and the scene line layer at 1, so at
// scale 3 every line is a third as heavy. remaster-native measured it before this
// correction existed (2026-12-03, 1920x1440): mode 2 and the scenes sharing its
// span at 0.3498 of the 640x480 light — 1/3 within its antialiasing — main_effect
// 0.68, kurwa_scene 0.87, every line-free part 0.997–1.02.
//
// THE CORRECTION is MiniGL.lineScale = the render scale, set in afterResize so it
// follows every resize. MiniGL multiplies each requested width by it and routes
// LINES through its wide-line expansion whenever it is not 1; on the default path
// it is never written, so 640x480 is untouched (remaster-inert).
//
// The pen scales with the RESOLUTION, not with taste: a width-1 line at 640x480
// covers 1/640 of the width, and so does a width-3 line at 1920. The remaster
// draws the same picture with finer sampling; it does not make lines bolder.
//
// MESH DETAIL (remaster, 2026-12-04). The wave field and both cylinders are procedural meshes
// whose facets grow with the resolution like the lines do: a 40-ring cylinder that read as round
// at 640x480 shows its corners at 1920x1440 (the inspector's facet panel measured the late
// cylinder at 15–20 px of outline error there). mgl.meshDetail = the render scale, rounded, so
// the facets keep their 640x480 size on screen; `?detail=N` (1–6) overrides it. The effects
// refine their own meshes from it (see each effect's REMASTER ONLY block); at scale 1 it is 1
// and they run the original code path, which remaster-inert holds.
import { createPresenter } from './shared/backbuffer.js';

const MAX_DETAIL = 6;
function detailFor(scale, qs) {
  const asked = qs.get('detail');
  if (asked !== null && /^[1-9]\d*$/.test(asked)) return Math.min(MAX_DETAIL, Number(asked));
  return Math.max(1, Math.min(MAX_DETAIL, Math.round(scale)));
}

/**
 * Size the drawing buffer and publish `window.__energiaPresent`.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals. That is
 * the structural half of the inertness claim; work/verify/remaster-inert.mjs is
 * the other half. It matters because tools/inspect reads the canvas backing store
 * and energia HAS a blessed baseline_golden.json: a `remaster` leaking into a plain
 * ?inspect=1 would move every score against it.
 */
export function applyBackbuffer(canvas, mgl, qs) {
  return createPresenter(canvas, mgl.gl, qs, {
    globalName: '__energiaPresent',
    log: (m) => console.log(`[energia] ${m}`),
    // Through `extend`, so the hook is in place before the FIRST sizing, which
    // createPresenter performs before it returns.
    extend: () => ({ afterResize: (pick) => {
      mgl.lineScale = pick.scale;
      mgl.meshDetail = detailFor(pick.scale, qs);
    } }),
  });
}
