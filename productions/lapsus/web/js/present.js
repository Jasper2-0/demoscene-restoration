// present.js — how many pixels the demo is drawn into, and how they reach the
// screen. `?remaster` renders at the display's native resolution instead of the
// original's 640x480; absent the flag this module writes NOTHING and the page
// is byte-for-byte what it was.
//
// SAME NAME AS state-of-mind/web/js/present.js, AND DELIBERATELY SO — same
// layer, same job. But that one is a presenter: state-of-mind's engine renders
// 320x200 on the CPU and present.js uploads the RGB565 buffer and blits it up.
// Lapsus renders on the GPU already, so there is nothing to present. This file
// only decides how big the drawing buffer is; the demo then draws into it at
// that size, natively, and the browser fits the canvas to the window. Every
// pixel is real.
//
// WHY THIS IS A SEPARATE MODULE and not thirty lines in main.js: the arithmetic
// below is the part that has to be right, and it is checkable without a GPU, a
// browser or a demo. `penWidth(1) === 3.0` and the cap algebra are pure
// functions of numbers. main.js is 2667 lines and none of it is testable that
// way.

// The original's mode: Display ctor at FUN_0040b050 takes 0x280 x 0x1e0
// (ENGINE.md §2), square pixels at 4:3. Unlike state-of-mind's 320x200-shown-
// at-4:3 there is NO pixel-aspect correction to make here and no integer ladder
// to preserve — an honest 4:3 box of any size is faithful.
export const BASE_W = 640, BASE_H = 480;

// The 4:3 primitive cell. Every size this module picks is w = 4c, h = 3c, which
// makes the aspect exactly 4:3 with integer dimensions for free. 640x480 is
// c = 160, which is also the floor: `?remaster` in a small window must never
// render WORSE than the artifact, and that floor is what guarantees scale >= 1,
// which penWidth() below depends on to stay positive.
const CELL_W = 4, CELL_H = 3;
export const MIN_CELLS = 160;

// Total device pixels the auto pick will not exceed.
//
// This is a DEFAULT, not a ceiling — ?remaster=<width> ignores it — and it is
// currently reasoned from memory rather than measured from frame time. The two
// framebuffers are what set the scale of the cost: at this budget the acc
// ping-pong pair (2 x RGBA8 + 2 x DEPTH_COMPONENT16, allocated whenever a
// feedback part first draws) is ~133 MB, and the 4x MSAA default framebuffer,
// which is the browser's to size and not ours, is another ~354 MB.
//
// The knee in that table is nearer 4 Mpx (2304x1728, scale 3.6), where the pair
// totals ~175 MB and a 2560x1440 display at DPR 1 still renders EXACTLY
// natively. Lowering it wants frame-time evidence, not a bigger table: see
// work/re/RESOLUTION.md for the measurement that should decide this.
export const DEFAULT_BUDGET_PX = 8_300_000;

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
// is the whole reason a naive `3 * scale` is wrong.
//
// FITTED, not derived — work/verify/penfit.mjs. Until that measurement lands
// this is 0, i.e. naive linear scaling: honest about being unfitted, and inert
// at scale 1 either way.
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
 * for c gives 0.556, about two AA taps. Expect something similar here.
 *
 * Written as `3s + C(s-1)` rather than the algebraically identical
 * `s(3+C) - C` because this form returns EXACTLY 3.0 at s = 1 in floating
 * point for any C. Inertness by construction rather than by luck — and
 * remaster-inert.mjs asserts precisely that.
 */
export const penWidth = (scale) => PEN_BASE * scale + PEN_AA_MARGIN * (scale - 1);

// ---------------------------------------------------------------- the pick

/** Largest even cell count that satisfies every constraint. */
function clampCells(c, { budgetPx, maxDim }) {
  // w*h = 4c * 3c = 12c^2
  if (budgetPx > 0) c = Math.min(c, Math.floor(Math.sqrt(budgetPx / 12)));
  if (maxDim > 0) c = Math.min(c, Math.floor(maxDim / CELL_W));
  // EVEN, so both axes are even. A backing store odd in either axis cannot map
  // to a whole number of device pixels under any centred fit, which puts the
  // browser's resampler back in the path we are trying to remove.
  c -= c & 1;
  return Math.max(MIN_CELLS, c);
}

/**
 * Decide the drawing-buffer size.
 *
 * @param {object}  o
 * @param {string|null} o.request      raw `?remaster` value, or null for auto
 * @param {number}  o.innerWidth       window.innerWidth, CSS px
 * @param {number}  o.innerHeight      window.innerHeight, CSS px
 * @param {number}  o.dpr              window.devicePixelRatio
 * @param {number} [o.budgetPx]        auto-pick pixel budget
 * @param {number} [o.maxDim]          hardware limit on either axis, 0 = none
 * @returns {{w:number,h:number,scale:number,cells:number,capped:boolean,
 *            explicit:boolean,floored:boolean}}
 */
export function pickBackbuffer({ request = null, innerWidth, innerHeight, dpr,
                                budgetPx = DEFAULT_BUDGET_PX, maxDim = 0 }) {
  const asked = request == null ? NaN : parseFloat(request);
  // `?remaster`, `?remaster=1`, `?remaster=auto` and anything unparseable all
  // mean auto. `=1` is the presence idiom every other flag in main.js uses and
  // would otherwise mean a 1-pixel-wide demo.
  const explicit = Number.isFinite(asked) && asked >= BASE_W;

  let want;
  if (explicit) {
    want = Math.round(asked / CELL_W);
  } else {
    const dw = Math.floor(innerWidth * dpr), dh = Math.floor(innerHeight * dpr);
    want = Math.floor(Math.min(dw / CELL_W, dh / CELL_H));
  }

  // AN EXPLICIT WIDTH IGNORES THE BUDGET. It is a deliberate request, and a
  // budget that silently overrode it would make the gates' pinned widths a lie
  // -- remaster-native asks for 1920 and must get 1920 on every machine.
  const cells = clampCells(want, { budgetPx: explicit ? 0 : budgetPx, maxDim });

  return {
    w: cells * CELL_W,
    h: cells * CELL_H,
    scale: (cells * CELL_W) / BASE_W,
    cells,
    capped: !explicit && cells < want,
    explicit,
    floored: cells === MIN_CELLS && want < MIN_CELLS,
  };
}

/** The largest axis any of our render targets may take, per this context. */
function hardwareMaxDim(gl) {
  const dims = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  return Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    dims ? Math.min(dims[0], dims[1]) : Infinity);
}

// ---------------------------------------------------------------- applying it

/**
 * Size the drawing buffer and the CSS box, and publish `window.__lapsusPresent`.
 *
 * Returns a live handle whose `penWidth()` main.js reads at DRAW time, so a
 * resize takes effect on the next frame without re-plumbing a uniform.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals. That is
 * the structural half of the inertness claim; work/verify/remaster-inert.mjs is
 * the other half. It matters more than it looks: tools/inspect reads the CANVAS
 * BACKING STORE via toDataURL() and rescales to 640x480 with ffmpeg, so a
 * `remaster` that leaked into `?inspect=1` would not break a single harness --
 * it would silently move every score in the corpus.
 */
export function applyBackbuffer(canvas, gl, qs) {
  const active = qs.has('remaster');

  const state = {
    active,
    w: canvas.width, h: canvas.height,
    scale: canvas.width / BASE_W,
    cells: canvas.width / CELL_W,
    capped: false, explicit: false, floored: false, fallback: false,
    samples: gl.getParameter(gl.SAMPLES),
    penWidth: () => penWidth(state.scale),
    set: null,
  };

  if (!active) return state;

  const maxDim = hardwareMaxDim(gl);

  const size = (request) => {
    const pick = pickBackbuffer({
      request, dpr: window.devicePixelRatio || 1,
      innerWidth: window.innerWidth, innerHeight: window.innerHeight, maxDim,
    });
    applySize(canvas, gl, state, pick);
    return pick;
  };

  state.set = (request) => size(request == null ? null : String(request));
  state.request = qs.get('remaster');
  const pick = size(state.request);

  if (pick.capped) {
    console.log(`[lapsus] remaster capped at ${pick.w}x${pick.h} by the ${
      (DEFAULT_BUDGET_PX / 1e6).toFixed(1)} Mpx budget — ?remaster=<width> overrides`);
  }
  window.__lapsusPresent = state;
  return state;
}

/**
 * Resize the drawing buffer. Exported because the resize path in main.js has to
 * do this from its own apply point, between frames.
 *
 * THE VIEWPORT IS PART OF THE OPERATION, NOT A SEPARATE STEP. WebGL sets the
 * viewport once, from the drawing-buffer size at getContext time, and NEVER
 * updates it again — resizing the canvas does not move it. main.js has only
 * three gl.viewport calls and all three are inside renderAt/accDecay/accBlit,
 * but the boot loading screen (drawLoadingScreen, via drawPicture) draws before
 * any of them run and sets no viewport of its own. Size the canvas without
 * this line and the loading screen renders into the bottom-left 640x480 corner
 * of a 2304x1728 buffer.
 */
export function applySize(canvas, gl, state, pick) {
  canvas.width = pick.w;
  canvas.height = pick.h;
  gl.viewport(0, 0, pick.w, pick.h);

  state.w = pick.w; state.h = pick.h;
  state.scale = pick.scale; state.cells = pick.cells;
  state.capped = pick.capped; state.explicit = pick.explicit;
  state.floored = pick.floored;

  // The marker drops `image-rendering: pixelated` (index.html) and tells the
  // gates, and anyone with devtools open, that the flag took effect. An inline
  // style.imageRendering would do the first job and neither of the others.
  canvas.dataset.remaster = String(pick.w);

  // PIN THE CSS BOX so the browser resamples nothing. w and h are whole device
  // pixels, so w/dpr CSS px maps back to exactly w device px and the present is
  // truly 1:1. Without this the even-cell snap leaves a few device pixels of
  // slack against the window's own 4:3 box and the browser rescales the entire
  // frame to close it -- undoing the point of rendering natively.
  //
  // When the pick was capped the box is deliberately SMALLER than the window's
  // 4:3 box, and #wrap's place-items:center lets the browser upscale it once,
  // with its own filter. That is display fitting, not image reconstruction, and
  // is the one place smoothing is wanted.
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${pick.w / dpr}px`;
  canvas.style.height = `${pick.h / dpr}px`;
}
