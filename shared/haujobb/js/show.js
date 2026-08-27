// show.js — one frame of a Haujobb show, in the order the engine draws it.
//
// THE ORDER IS THE WHOLE POINT OF THIS FILE. It lived in two productions' page code
// as an identical `renderAt`, and it was WRONG in both: the title overlay was drawn
// after the layer chain instead of before it. `FUN_00406df0` emits, every frame:
//
//     glViewport(window) · glClearColor · glClear(COLOR)      <- the one colour clear
//     [ the overlay, if the part names one ]                  <- BEFORE the chain
//     for each link in the part's chain, IN SCRIPT ORDER:
//         glViewport(512x256 if rendertexturesize else window)
//         glPushMatrix · glClear(DEPTH) · ... body ... · glPopMatrix
//
// The script's own field is called `overlayBefore`, and it means what it says.
//
// HOW THE MISTAKE SURVIVED, because the shape of it recurs. `overlay-vs-trace`
// checks the overlay's emitted stream exactly — ortho box, state, all sixteen
// vertices in submission order — by running the drawer ON ITS OWN. A drawer running
// on its own has no position relative to anything else, so the gate was structurally
// incapable of seeing that it was called in the wrong place, and it passed. On
// Genoaux it also LOOKED right: its one overlay part draws `Black.hjb` over a black
// background, so titles-then-scene and scene-then-titles are indistinguishable in the
// picture. Channel 5 puts title cards over 77 real scenes, where the difference is
// the whole frame.
//
// So the frame structure moved here, where `frame-order.mjs` can run it against a
// recording stub and compare the ORDER of the structural calls with the original's.
// A gate that tests a part cannot test where the part goes.

import { RENDER_TEXTURE, drawEffect, drawOverlay } from './effects.js';
import { drawScene, setCamera } from './scene.js';
import { msToFrame, partAt } from './clock.js';
import { textureKey } from './textures.js';

/**
 * Draw one frame.
 *
 * Everything the frame needs is injected, so this is a pure function of its
 * arguments — `tools/inspect/ADAPTER.md` requires `render()` to be one, and a
 * sampler that carries state between samples produced a fully-formed false defect
 * once (METHOD.md).
 *
 * @param {object} gl        MiniGL
 * @param {object} script    a parsed script.txt
 * @param {number} showMs    show time
 * @param {object} deps
 * @param {number} deps.width           drawing buffer width
 * @param {number} deps.height          drawing buffer height
 * @param {Map}    deps.textures        scene textures, by textureKey
 * @param {Map}    deps.overlays        overlay tile quads, by textureKey
 * @param {Function} deps.sceneOf       (name) => {scene, meshes} | null
 * @param {*}      [deps.starMesh]      the tunnel's geometry, when the production has one
 * @param {number} [deps.only]          draw only this link of the chain, for isolating one
 * @param {object} [deps.counters]      incremented in place: scenes, effects, effectsSkipped, overlays
 */
export function drawFrame(gl, script, showMs, deps) {
  const { width: w, height: h, textures, overlays, sceneOf, starMesh = null, only = null } = deps;
  const c = deps.counters ?? {};
  const part = script.parts[partAt(script.parts, showMs)] ?? script.parts[script.parts.length - 1];
  if (!part) return;

  // The frame head: full viewport, and the ONE colour clear.
  gl.viewport(0, 0, w, h);
  gl.clear();

  // The overlay, BEFORE the chain. `standard` means none, and a part may name a
  // texture the production does not ship — Channel 5's part 0 asks for `Start.jpg`,
  // which is in neither of its archives nor its own [textures] list. Skipping is what
  // the engine's own lookup does; inventing something would be worse.
  const name = part.overlayBefore;
  if (name && name.toLowerCase() !== 'standard') {
    const tiles = overlays.get(textureKey(name));
    if (tiles && drawOverlay(gl, tiles, w, h)) c.overlays = (c.overlays ?? 0) + 1;
  }

  for (const [i, link] of part.layers.entries()) {
    if (only !== null && i !== only) continue;
    const vp = link.renderTexture ? { w: RENDER_TEXTURE.width, h: RENDER_TEXTURE.height } : { w, h };
    gl.viewport(0, 0, vp.w, vp.h);
    gl.pushMatrix();
    gl.clear({ color: false });          // DEPTH only — this is what layers the scenes

    if (link.kind === 'scene') {
      const entry = sceneOf(link.scene);
      if (entry) {
        const frame = msToFrame(showMs);
        setCamera(gl, entry.scene, frame, vp.w / vp.h);
        c.scenes = (c.scenes ?? 0) + 1;
        drawScene(gl, entry.scene, frame, {
          meshOf: (n) => entry.meshes.get(n) ?? null,
          textureOf: (mat) => textures.get(textureKey(mat?.maps?.[0]?.path ?? '')) ?? null,
        });
      }
    } else if (link.kind === 'effect') {
      // drawEffect returns false for an effect that is specified but not written.
      // The layer is then left alone rather than approximated, so what is missing is
      // missing rather than wrong.
      const did = drawEffect(gl, link, {
        textureOf: (n) => textures.get(textureKey(n)) ?? null,
        starMesh,
        // The tunnel's time phase advances with the show. Its rotation BASES are
        // time-dependent and underived (see effects.js), so they are left at rest
        // rather than invented — the starfield places correctly and does not spin.
        timePhase: (showMs / 1000) * 0.1,
        aspect: vp.w / vp.h,
      });
      if (did) c.effects = (c.effects ?? 0) + 1;
      else c.effectsSkipped = (c.effectsSkipped ?? 0) + 1;
    }
    gl.popMatrix();
  }
}
