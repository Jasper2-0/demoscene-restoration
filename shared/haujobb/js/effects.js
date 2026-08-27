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
 * Draw one `[addeffect]` link. Returns false when the effect is known but not yet
 * written, so a caller can leave the layer alone rather than approximate it.
 */
export function drawEffect(gl, effect, { textureOf = () => null } = {}) {
  switch (EFFECTS[String(effect.name).toLowerCase()]) {
    case 6: return renderToTexture(gl, textureOf(effect.texture));
    default: return false;             // tunnel, droid3, griddistord2/3 — specified, not drawn
  }
}
