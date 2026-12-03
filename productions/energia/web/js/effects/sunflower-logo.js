function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

/**
 * The 0x412750 s.raw/sb.raw logo, from the disassembly (0x412827..0x4129d6; constants read from
 * the executable):
 *   t = time − 6.0 [0x43761c]
 *   env = clamp(t·0.5 [0x4371f0]) · (1 − clamp(t − 11.0 [0x437810]))      — nothing drawn when 0
 *   u = t − 5.0 [0x437410];  mix = clamp(0.054 [0x437808]·u);  f = clamp(u·0.4 [0x4371e8])
 *   sharp  s.raw  alpha = mix · env          (0x412942)
 *   blurred sb.raw alpha = (1 − mix) · env   (0x41299c..0x4129b7)
 *   width = 800 − 380·f,  height = 100 − 25·f
 * The port had blurred = (1 − f)·mix·env: invisible until 11 s where the original shows the
 * blurred logo at full alpha from 6 s on (call stream, window s8: sharp 0, blurred 1 at 8.0–8.6).
 */
export function energiaSunflowerLogoState(seconds) {
  const time = Math.fround(seconds);
  const local = time - 6;
  const envelope = clamp01(local * 0.5) * (1 - clamp01(local - 11));
  if (envelope === 0) {
    return { local, envelope: 0, mix: 0, alpha: 0, blurredAlpha: 0, width: 800, height: 100 };
  }
  const u = local - 5;
  const mix = clamp01(u * 0.054);
  const f = clamp01(u * 0.4);
  return {
    local,
    envelope,
    mix,
    alpha: mix * envelope,
    blurredAlpha: (1 - mix) * envelope,
    width: 800 - 380 * f,
    height: 100 - 25 * f,
  };
}

export class EnergiaSunflowerLogoEffect {
  constructor(mgl, { sharp, blurred }) {
    this.mgl = mgl;
    this.sharp = sharp;
    this.blurred = blurred;
  }

  // Drawn whenever the envelope is open, at alpha 0 too (the executable does). Texcoord t = 0 is
  // the TOP edge: corners (−,+)(−,−)(+,−)(+,+) carry (0,0)(0,1)(1,1)(1,0) — call stream s8. The
  // port had t = 0 at the bottom, which drew the logo upside down.
  _quad(texture, alpha, width, height) {
    const { mgl } = this;
    const halfWidth = width * 0.5;
    const halfHeight = height * 0.5;
    mgl.bindTexture(texture);
    mgl.color4(1, 1, 1, alpha);
    mgl.begin(mgl.QUADS);
    mgl.texCoord2(0, 0); mgl.vertex3(-halfWidth, halfHeight, 0);
    mgl.texCoord2(0, 1); mgl.vertex3(-halfWidth, -halfHeight, 0);
    mgl.texCoord2(1, 1); mgl.vertex3(halfWidth, -halfHeight, 0);
    mgl.texCoord2(1, 0); mgl.vertex3(halfWidth, halfHeight, 0);
    mgl.end();
  }

  render(seconds) {
    const state = energiaSunflowerLogoState(seconds);
    if (state.envelope === 0) return state;
    const { mgl } = this;
    const width = mgl.gl.drawingBufferWidth;
    const height = mgl.gl.drawingBufferHeight;
    const aspect = height / width;
    mgl.viewport(0, 0, width, height);
    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadIdentity();
    mgl.frustum(-0.5, 0.5, -aspect * 0.5, aspect * 0.5, 1, 5000);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadIdentity();
    mgl.translate(0, 0, -500);
    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(true);
    mgl.texGenSphereMap(false);
    mgl.texEnv({ mode: 'modulate' });
    mgl.matrixMode(mgl.TEXTURE);
    mgl.loadIdentity();
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.enableLighting(false);
    mgl.enableCullFace(false);
    mgl.enableDepthTest(false);
    mgl.depthMask(false);
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    this._quad(this.sharp, state.alpha, state.width, state.height);
    this._quad(this.blurred, state.blurredAlpha, state.width, state.height);
    mgl.depthMask(true);
    return state;
  }
}
