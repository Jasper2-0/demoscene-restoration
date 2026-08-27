// effects.js — the Haujobb effect drawers.
//
// The engine's registry holds sixteen names and its dispatch switch has sixteen
// cases, but ELEVEN OF THEM ARE DEAD: no shipped script across the whole family
// invokes them, and the four binaries that carry no registry at all (Art,
// Mikrostrange, Moments, Mosaik) cannot reach them from compiled-in sequences
// either. Only five are ever drawn:
//
//   render2texture   34 uses   Genoaux, Liquid x2, We Are     <-- implemented here
//   droid3            4        Liquid
//   griddistord3      3        Liquid x2
//   tunnel            2        Elements, Genoaux
//   griddistord2      1        Liquid
//
// So this module grows to five drawers, not sixteen. The dead eleven are recorded as
// measured-dead in docs/HAUJOBB_PORT_STUDY.md rather than stubbed here, because a
// stub that is never called is indistinguishable from one that is broken.

import { EFFECTS } from './script.js';
import { perspective } from './scene.js';

/** The render-texture size is hardcoded in the original's glCopyTexSubImage2D. */
export const RENDER_TEXTURE = Object.freeze({ width: 512, height: 256 });

/**
 * `render2texture` — case 6, and the only effect read straight out of the decompile
 * rather than inferred from a recording. Three calls, in this order:
 *
 *     glBindTexture(GL_TEXTURE_2D, tex)
 *     glCopyTexSubImage2D(GL_TEXTURE_2D, 0, 0,0, 0,0, 512, 256)
 *     glClear(GL_COLOR_BUFFER_BIT)
 *
 * THE CLEAR IS PART OF THE EFFECT, not tidying up after it. Every layer before this
 * one in the chain has drawn into the colour buffer; the copy captures them and the
 * clear wipes them, so the layers that follow composite onto black while the captured
 * image survives as a texture. Genoaux's Tunnel_Plane then samples it at three
 * different material amounts (0.99, 0.34, 0.11) — which is how the show gets its
 * feedback without a framebuffer object anywhere.
 *
 * Confirmed in the recording: exactly one mid-frame glClear(COLOR) per frame, inside
 * the layer whose glCopyTexSubImage2D is 512x256.
 */
export function renderToTexture(gl, texture) {
  if (texture == null) return false;
  gl.copyTexSubImage(texture, { x: 0, y: 0, ...RENDER_TEXTURE });
  gl.clear({ depth: false });          // COLOUR only — the depth range is the layer's
  return true;
}

/**
 * `tunnel` — case 4, and `droid1`/`droid2` are the same function with a mode flag.
 *
 * 120 rings of 4 instances, each replaying STAR.OB3's geometry. Every constant below
 * is a double in the binary, and the placement was then checked against the original's
 * own recorded stream: ONE fitted time phase reproduces all 8 sampled rings x 4
 * instances — 64 constraints against 1 unknown — to a relative error of 6.3e-7.
 *
 *   phase(ring, i) = time + ring*0.4291845 + i
 *   radius(i)      = ((2000 - 250*i) + 3000) * 0.5
 *   x = (cos(phase*0.7856145) + 0.5*cos(phase*3.142458)) * radius(i)
 *   y = (sin(phase*0.7856145) + 0.5*sin(phase*3.142458)) * radius(i)
 *
 * THE PER-RING PHASE STEP HID BEHIND THE PERIOD. Fitting each ring separately gave
 * steps of 8.42698, -31.562 and 80.407, which look unrelated — until you notice the
 * placement repeats every 2*PI/0.7856145 = 7.9976 in phase, so each fit is only
 * determined modulo that. Reduced, all three collapse to 0.4291845, which is a
 * constant already sitting in the binary.
 *
 * The two frequencies are exactly 4:1 (3.142458 / 0.7856145 = 4.0000), which is what
 * gives the ring its four-lobed shape rather than a circle.
 *
 * ROTATIONS: the four glRotatef calls per instance step by 45, 0, 360 and 230 degrees
 * respectively, and the (4,5,7) axis is UNNORMALISED — GL normalises it, so pass it
 * as it stands. Their per-frame BASE angles are time-dependent and are not derived
 * here; `rotationBase` is supplied by the caller. The steps are verified, the bases
 * are not.
 */
export const TUNNEL = Object.freeze({
  rings: 120, perRing: 4, ringStep: -600, instanceStep: 100, baseDepth: 36000,
  phaseStep: 0.4291845, freqLow: 0.7856145, freqHigh: 3.142458, mix: 0.5,
  radiusBase: 2000, radiusStep: 250, radiusOffset: 3000, radiusScale: 0.5,
  angleStep: [45, 0, 360, 230],
  // The drawer sets its OWN projection and leaves MODELVIEW identity — it draws in
  // view space rather than through the scene camera. Read out of the recorded
  // projection matrix: fovY exactly 45 (which is _DAT_0043c8f8, the same constant
  // that steps the per-instance rotation), near 0.1, far 10000.
  fov: 45, near: 0.1, far: 10000,
});

/** The world position of one instance, in the effect's own space. */
export function tunnelPlacement(ring, i, timePhase = 0) {
  const T = TUNNEL;
  const p = timePhase + ring * T.phaseStep + i;
  const r = ((T.radiusBase - T.radiusStep * i) + T.radiusOffset) * T.radiusScale;
  return [
    (Math.cos(p * T.freqLow) + T.mix * Math.cos(p * T.freqHigh)) * r,
    (Math.sin(p * T.freqLow) + T.mix * Math.sin(p * T.freqHigh)) * r,
    T.instanceStep * i,
  ];
}

/**
 * Draw the tunnel. `mesh` is STAR.OB3 as a MiniGL mesh; without one the effect
 * declines rather than drawing nothing invisibly.
 */
export function drawTunnel(gl, { mesh, texture, aspect = 4 / 3, timePhase = 0, rotationBase = [0, 90, 0, 0], scale = 1 }) {
  if (!mesh) return false;
  const T = TUNNEL;
  // Its own projection, identity modelview. With the base at z=+36000 and rings
  // stepping -600, only the slice that lands within [near, far] is visible — about
  // seventeen of the hundred and twenty. The rest are clipped, as they are in the
  // original.
  gl.matrixMode(gl.PROJECTION);
  gl.loadIdentity();
  gl.multMatrix(perspective(T.fov, aspect, T.near, T.far));
  gl.matrixMode(gl.MODELVIEW);
  gl.loadIdentity();
  if (texture != null) { gl.enableTexture(true); gl.bindTexture(texture); }
  gl.enableBlend(true);
  gl.blendFunc(770, 770);            // GL_SRC_ALPHA, GL_SRC_ALPHA — unusual, and what it asks for
  gl.enableDepthTest(false);
  gl.depthMask(false);
  gl.enableCullFace(false);
  gl.translate(0, 0, T.baseDepth);
  for (let ring = 0; ring < T.rings; ring++) {
    gl.pushMatrix();
    gl.translate(0, 0, T.ringStep * ring);
    for (let i = 0; i < T.perRing; i++) {
      const [x, y, z] = tunnelPlacement(ring, i, timePhase);
      gl.pushMatrix();
      gl.translate(x, y, z);
      gl.rotate(rotationBase[0] + i * T.angleStep[0], 0, 0, 1);
      gl.rotate(90, 0, 1, 0);
      gl.rotate(rotationBase[2] + i * T.angleStep[2], 0, 0, 1);
      gl.rotate(rotationBase[3] + i * T.angleStep[3], 4, 5, 7);
      gl.scale(scale, scale, scale);
      gl.drawMesh(mesh);
      gl.popMatrix();
    }
    gl.popMatrix();
  }
  gl.enableBlend(false);
  gl.enableDepthTest(true);
  gl.depthMask(true);
  return true;
}

/**
 * Draw one `[addeffect]` link. Returns false when the effect is known but not yet
 * written, so a caller can leave the layer alone rather than approximate it.
 */
export function drawEffect(gl, effect, { textureOf = () => null, starMesh = null, timePhase = 0, rotationBase, aspect } = {}) {
  switch (EFFECTS[String(effect.name).toLowerCase()]) {
    case 4: return drawTunnel(gl, {
      mesh: starMesh, texture: textureOf(effect.texture), timePhase, rotationBase, aspect,
      // [addeffect] tunnel / Star.jpg / 0 / 90 / 85 — p2 and p3 are the effect's own
      // speed and a third parameter whose use is stored but unverified, so neither is
      // wired in here rather than being guessed at.
      scale: 1,
    });
    case 6: return renderToTexture(gl, textureOf(effect.texture));
    default: return false;             // droid3, griddistord2/3 — specified, not drawn
  }
}
