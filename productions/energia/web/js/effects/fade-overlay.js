/**
 * Energia's transition overlay, 0x40f930 — called last in every frame.
 *
 * The executable keeps an event table ([0x5572a0] types, [0x558248] times, count [0x55a258]),
 * but the count is stored once, as 0, at 0x40db0e and never written again: the table is empty,
 * so only the two built-in events ever fire. State: type [0x44074c] = −1, event time
 * [0x440748] = 0.001 at load.
 *
 *   t ≤ 233 [0x437638] and event time == 0  → nothing is drawn (the frame returns)
 *   t > 233                                 → event time := 233
 *   type −1:     p = (t − 4.0 [0x437208]) · 0.3 [0x4376e0]
 *   type 10000:  p = (t − 233) · 0.01 [0x4376d8]
 *   p > 1 → event time := 0 (THIS frame still draws, with p clamped — the last, alpha-0 frame)
 *   p := clamp(p) (0x411400)
 *   t > 233 → p := clamp((t − 233) · 0.051 [0x4376c0, double]); type := 10000
 *
 * Draw (0x40fc32..0x41001d): ortho(−1,1,−1,1,−1,1), identity modelview, depth mask off, blend
 * SRC_ALPHA / ONE_MINUS_SRC_ALPHA. Type −1: texture off, colour (1,1,1,1−p) then (0,0,0,1−p) — a
 * fade from black. Type 10000: D4_3.jpg bound, blend SRC_ALPHA / ONE, colour (1,1,1,1−p) twice.
 * One quad: texcoord (0,0)(1,0)(1,1)(0,1) at (−1,1)(1,1)(1,−1)(−1,−1). Depth mask back on.
 *
 * The "last alpha-0 frame" depends on which frames were DISPLAYED, so `history` (the absolute
 * show seconds of earlier displayed frames, in order) decides it when given; without it, the
 * overlay is drawn while p ≤ 1 (the alpha-0 frame is invisible either way).
 */
const FADE_START = 4.0;
const FADE_RATE = Math.fround(0.30000001192092896);
const END_TIME = 233.0;
const END_RATE = 0.051;

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Whether 0x40f930 draws at `seconds` given the displayed frames before it, and with what. */
export function energiaFadeOverlayState(seconds, history = null) {
  const t = Math.fround(seconds);
  if (t > END_TIME) {
    return { draw: true, type: 10000, progress: clamp01((t - END_TIME) * END_RATE) };
  }
  // The opening event stays armed until a displayed frame computes p > 1.
  const ended = history
    ? history.some((h) => h < seconds && h <= END_TIME && (Math.fround(h) - FADE_START) * FADE_RATE > 1)
    : (t - FADE_START) * FADE_RATE > 1;
  if (ended) return { draw: false, type: -1, progress: 1 };
  return { draw: true, type: -1, progress: clamp01((t - FADE_START) * FADE_RATE) };
}

export class EnergiaFadeOverlayEffect {
  constructor(mgl, endTexture) {
    this.mgl = mgl;
    this.endTexture = endTexture;   // D4_3.jpg ([0x55a23c])
  }

  render(seconds, { history = null } = {}) {
    const state = energiaFadeOverlayState(seconds, history);
    if (!state.draw) return state;
    const { mgl } = this;
    const alpha = 1 - state.progress;
    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadIdentity();
    mgl.ortho(-1, 1, -1, 1, -1, 1);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadIdentity();
    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.texGenSphereMap(false);
    mgl.enableDepthTest(false);
    mgl.enableCullFace(false);
    mgl.enableLighting(false);
    mgl.enableBlend(true);
    mgl.depthMask(false);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE_MINUS_SRC_ALPHA);
    if (state.type === 10000) {
      mgl.enableTexture(true);
      mgl.bindTexture(this.endTexture);
      mgl.texEnv({ mode: 'modulate' });
      mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    } else {
      mgl.enableTexture(false);
    }
    mgl.begin(mgl.QUADS);
    mgl.color4(1, 1, 1, alpha);
    if (state.type === -1) mgl.color4(0, 0, 0, alpha);
    mgl.texCoord2(0, 0); mgl.vertex3(-1, 1, 0);
    mgl.texCoord2(1, 0); mgl.vertex3(1, 1, 0);
    mgl.texCoord2(1, 1); mgl.vertex3(1, -1, 0);
    mgl.texCoord2(0, 1); mgl.vertex3(-1, -1, 0);
    mgl.end();
    mgl.depthMask(true);
    return state;
  }
}
