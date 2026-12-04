// backbuffer.js — how many pixels a 640x480 production is drawn into.
//
// `?remaster` renders at the display's native resolution instead of the
// original's 640x480; absent the flag this module writes NOTHING and the page
// is byte-for-byte what it was. That inertness is structural (see
// createPresenter) and is what every consumer's remaster-inert gate asserts.
//
// SHARED because two productions now need the identical arithmetic and would
// otherwise carry two copies of it. lapsus reached this first; nowhere is the
// second, and the pick is the same for both because both are 640x480 at 4:3.
// What is NOT here is anything a production had to measure for itself --
// lapsus's hair pen stays in lapsus, because it is a fit against that demo's
// own geometry and nowhere has no analogue.
//
// WHY IT IS A MODULE AT ALL, rather than thirty lines in a main.js: the
// arithmetic below is the part that has to be right, and it is checkable
// without a GPU, a browser or a demo. `pickBackbuffer` and the cap algebra are
// pure functions of numbers -- see tools/test/present-backbuffer.test.mjs.
//
// Vendored by tools/sync-shared-runtime.mjs. Edit shared/present/js/, never a
// copy under productions/, or check:shared-runtime fails.

// The mode both consumers shipped in, and both originals ran: 640x480, square
// pixels at 4:3. Unlike state-of-mind's 320x200-shown-at-4:3 there is no
// pixel-aspect correction to make and no integer ladder to preserve — an
// honest 4:3 box of any size is faithful.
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
 * Size the drawing buffer and the CSS box, and publish the handle on
 * `window[globalName]`.
 *
 * Returns a live handle the caller reads at DRAW time, so a resize takes effect
 * on the next frame without re-plumbing anything.
 *
 * @param {object} o
 * @param {string} o.globalName  e.g. '__lapsusPresent' / '__nowherePresent'
 * @param {string} [o.flag]      query parameter that activates it
 * @param {number} [o.budgetPx]  auto-pick pixel budget
 * @param {function} [o.log]     one-line notice, production-prefixed
 * @param {function} [o.extend]  (state) => extra fields, merged BEFORE publish
 *   so the published object is ONE object -- a consumer's gate reads
 *   `window[globalName].penWidth()` and must not get a half-built handle.
 *
 * ON THE DEFAULT PATH THIS WRITES NOTHING — no DOM, no GL, no globals. That is
 * the structural half of the inertness claim; work/verify/remaster-inert.mjs is
 * the other half. It matters more than it looks: tools/inspect reads the CANVAS
 * BACKING STORE via toDataURL() and rescales to 640x480 with ffmpeg, so a
 * `remaster` that leaked into `?inspect=1` would not break a single harness --
 * it would silently move every score in the corpus.
 */
export function createPresenter(canvas, gl, qs, {
  globalName, flag = 'remaster', budgetPx = DEFAULT_BUDGET_PX,
  log = () => {}, extend = null,
} = {}) {
  const active = qs.has(flag);

  const state = {
    active,
    w: canvas.width, h: canvas.height,
    scale: canvas.width / BASE_W,
    cells: canvas.width / CELL_W,
    capped: false, explicit: false, floored: false, fallback: false,
    // Called before the drawing buffer changes size, so whoever owns
    // size-dependent GPU resources can drop them. main.js registers accFree
    // here. Without it `set()` would be a trap: it resizes the canvas and the
    // viewport while the feedback ping-pong pair keeps its old dimensions, and
    // ACC_FS's texelFetch(ivec2(gl_FragCoord.xy)) then reads outside a stale
    // texture -- a corner of the previous image, silently, with no GL error.
    beforeResize: null,
    // Called AFTER the drawing buffer changes size, for whoever has to be told
    // the new scale -- nowhere hangs MiniD3D7.setRenderScale here. lapsus needs
    // nothing, because its viewport is set inside applySize itself.
    afterResize: null,
    // Load-bearing for a consumer that box-downsamples a native frame back to
    // 640x480 and expects integer equality: that only holds with MSAA off.
    // Cheap to read, and better asserted in a gate than re-derived.
    samples: gl.getParameter(gl.SAMPLES),
    set: null,
  };
  if (extend) Object.assign(state, extend(state));

  if (!active) return state;

  const maxDim = hardwareMaxDim(gl);

  const size = (request) => {
    const pick = pickBackbuffer({
      request, dpr: window.devicePixelRatio || 1, budgetPx,
      innerWidth: window.innerWidth, innerHeight: window.innerHeight, maxDim,
    });
    applySize(canvas, gl, state, pick);
    return pick;
  };

  state.set = (request) => size(request == null ? null : String(request));
  state.request = qs.get(flag);
  const pick = size(state.request);

  if (pick.capped) {
    log(`remaster capped at ${pick.w}x${pick.h} by the ${
      (budgetPx / 1e6).toFixed(1)} Mpx budget — ?${flag}=<width> overrides`);
  }
  window[globalName] = state;
  return state;
}

/**
 * Resize the drawing buffer. Exported because the resize path in main.js has to
 * do this from its own apply point, between frames.
 *
 * THE VIEWPORT IS PART OF THE OPERATION, NOT A SEPARATE STEP. WebGL sets the
 * viewport once, from the drawing-buffer size at getContext time, and NEVER
 * updates it again — resizing the canvas does not move it. In lapsus the three
 * gl.viewport calls all sit inside renderAt/accDecay/accBlit, but the boot
 * loading screen draws before any of them run and sets no viewport of its own,
 * so sizing the canvas without this line put loading.jpg in the bottom-left
 * 640x480 corner of a 2304x1728 buffer.
 *
 * AND THE BROWSER MAY NOT GIVE WHAT WAS ASKED FOR. A drawing buffer can be
 * clamped below the requested canvas size, silently -- canvas.width keeps the
 * value that was set. Anything computing a flip or a scale from canvas.width
 * would then be wrong with no error anywhere, so this checks and falls back to
 * the base size rather than rendering subtly askew.
 */
export function applySize(canvas, gl, state, pick) {
  if (pick.w !== canvas.width || pick.h !== canvas.height) state.beforeResize?.(pick);
  canvas.width = pick.w;
  canvas.height = pick.h;
  if (gl.drawingBufferWidth !== pick.w || gl.drawingBufferHeight !== pick.h) {
    state.fallback = true;
    canvas.width = BASE_W;
    canvas.height = BASE_H;
    pick = { w: BASE_W, h: BASE_H, scale: 1, cells: MIN_CELLS,
             capped: true, explicit: false, floored: true };
  }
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

  state.afterResize?.(pick);
}
