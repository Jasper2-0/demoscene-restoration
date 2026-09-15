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

import { RENDER_TEXTURE, drawEffect, drawOverlay, tunnelBase, tunnelTimePhase } from './effects.js';
import { drawScene, setCamera, sceneIsLit, findNamedNode, defaultCamera } from './scene.js';
import { hasMorph, morphGeometry } from './mesh.js';
import { msToFrame, partAt } from './clock.js';
import { textureKey } from './textures.js';

/** The show time at which a part begins: the previous part's end, or 0 for the first. */
export const partStart = (parts, index) => (index > 0 ? parts[index - 1].endMs : 0);

/**
 * The scene-track frame a layer is drawn at.
 *
 *     layer.param + (showMs - partStartMs) * 30/1000
 *
 * `FUN_00406df0` passes `(float)(int)puVar5[1] + fStack_30` to the scene draw:
 * `puVar5[1]` is the layer's own integer — the third field of its `[part]` or
 * `[addpart]` block — and `fStack_30` is the part's running time. Exported so
 * `scene-clock.mjs` can test the rule without re-deriving it.
 */
/**
 * WHICH CAMERA A LAYER IS DRAWN FROM — the engine's `+0x10c`, reconstructed.
 *
 * `FUN_00412b60(scene, &record[+0xc])` looks the layer's camera name up in the scene
 * and stores a non-null result into the scene's `+0x10c`. A FAILED lookup leaves the
 * field ALONE. That field lives on the shared scene OBJECT, loaded once, so a layer
 * whose name does not resolve — `standard`, or a name nothing contains — inherits
 * whatever camera the last part to name one on that scene left behind.
 *
 * THE HISTORY IS RECONSTRUCTED, NOT ACCUMULATED, and that distinction is the whole
 * design. Carrying a mutable per-scene camera across frames would reproduce the engine
 * exactly and make `render()` depend on which frames were drawn before it — so seeking
 * to t=100 would give a different picture from playing to t=100, and every gate that
 * draws pinned instants would be measuring the harness. Scanning the parts up to this
 * one instead is a PURE function of (script, position) with the same answer.
 *
 * IT COSTS NOTHING TO SKIP. `standard` is 81 of Liquid's 115 scene layers and 46 of
 * Channel 5's 94, so most layers take the walk; it is a few dozen string compares over
 * a script that never changes.
 *
 * NO PRODUCTION SEPARATED THIS UNTIL LIQUID. Channel 5 has zero fallback layers on a
 * multi-camera scene and Genoaux has no multi-camera scene at all, so for both the
 * sticky answer and the stateless one are the same node, and the shipped code took the
 * stateless one. Liquid has FIVE, plus two layers whose names cannot resolve at all
 * (`camera01` in lower case against `Camera01 (...)`, and a `Camera02` in a scene that
 * only has `Camera01`), which is where the two rules part company.
 */
export function cameraOfLayer(parts, partIndex, layerIndex, sceneOf) {
  const key = (n) => String(n).toLowerCase();
  const held = new Map();                    // scene -> the node last named for it
  for (let p = 0; p <= partIndex; p++) {
    const layers = parts[p]?.layers ?? [];
    const last = p === partIndex ? layerIndex : layers.length - 1;
    for (let i = 0; i <= last && i < layers.length; i++) {
      const l = layers[i];
      if (l.kind !== 'scene') continue;
      const entry = sceneOf(l.scene);
      if (!entry?.scene) continue;
      const hit = findNamedNode(entry.scene, l.camera);
      if (hit) held.set(key(l.scene), hit);
    }
  }
  const layer = parts[partIndex]?.layers?.[layerIndex];
  const entry = layer ? sceneOf(layer.scene) : null;
  if (!entry?.scene) return null;
  return held.get(key(layer.scene)) ?? defaultCamera(entry.scene);
}

export function sceneFrame(parts, index, layer, showMs) {
  return (layer?.param ?? 0) + msToFrame(Math.max(0, showMs - partStart(parts, index)));
}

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
 * @param {number} [deps.upto]          draw links 0..upto, for a CUMULATIVE comparison
 *   against the original with its chain truncated to the same length. `only` isolates
 *   a layer but cannot be compared against anything: cutting the original's script to
 *   one link is not the same picture, because a render-to-texture link's output is only
 *   visible through the layer that samples it. Truncating both sides at the same point
 *   is comparable, and it is how a per-layer difference gets attributed.
 * @param {object} [deps.counters]      incremented in place: scenes, effects, effectsSkipped, overlays
 */
export function drawFrame(gl, script, showMs, deps) {
  const { width: w, height: h, textures, overlays, sceneOf, starMesh = null, only = null, upto = null } = deps;
  const c = deps.counters ?? {};
  const partIndex = partAt(script.parts, showMs);
  const part = script.parts[partIndex] ?? script.parts[script.parts.length - 1];
  if (!part) return;
  // THE SCENE'S CLOCK IS THE PART'S, NOT THE SHOW'S, plus a per-layer offset.
  //
  //     sceneFrame = layer.param + (showMs - partStartMs) * 30/1000
  //
  // `FUN_00406df0` passes `(float)(int)puVar5[1] + fStack_30` to the scene draw:
  // `puVar5[1]` is the LAYER's own integer — the third field of its `[part]` or
  // `[addpart]` block, which script.js already keeps as `param` — and `fStack_30` is
  // the part's running time.
  //
  // WHY IT MATTERS, AND WHY GENOAUX COULD NOT SHOW IT. Every `.HJB` is authored to a
  // short per-scene `nframes` (Channel 5: Noise1 38, Station 120, Flower 160, Torso
  // 500) and all its keys lie inside it. Driving a scene with the ABSOLUTE show frame
  // — 3000 at 100 s — clamps every track at its last key within seconds, and the scene
  // holds one pose for the rest of the show. Genoaux's part 0 begins at 0 and runs
  // frames 0..4323 against scenes authored at nframes 4000, so for it the two are the
  // same thing and it animated correctly throughout.
  //
  // THE OFFSET IS AN EDITING DEVICE, not a detail. Channel 5 uses `Cartoon.hjb`
  // (nframes 1000) in seventeen parts, cycling param 700, 600, 500, 400 — each
  // roughly 1.2-second part shows a different WINDOW of one animation. On absolute
  // time all seventeen collapse to the same clamped pose.
  const partMs = Math.max(0, showMs - partStart(script.parts, partIndex));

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
    if (upto !== null && i > upto) break;
    const vp = link.renderTexture ? { w: RENDER_TEXTURE.width, h: RENDER_TEXTURE.height } : { w, h };
    gl.viewport(0, 0, vp.w, vp.h);
    gl.pushMatrix();
    gl.clear({ color: false });          // DEPTH only — this is what layers the scenes

    if (link.kind === 'scene') {
      const entry = sceneOf(link.scene);
      if (entry) {
        const frame = sceneFrame(script.parts, partIndex, link, showMs);
        // No aspect argument: the scene camera's is a constant in the binary, not
        // the viewport's. See CAMERA_ASPECT in scene.js.
        //
        // THE LAYER NAMES ITS OWN CAMERA, and the frame loop resolves it per layer:
        // `FUN_00412b60(scene, &record[+0xc])`, the fourth field of the [part]/
        // [addpart] block, which `script.js` already kept as `camera`. Channel 5's
        // Station.hjb runs thirteen consecutive parts cycling Camera01..05 and back
        // over 79.9-95.5 s; without this they are all one shot. See cameraOfLayer.
        setCamera(gl, entry.scene, frame, {
          camera: cameraOfLayer(script.parts, partIndex, i, sceneOf),
        });
        c.scenes = (c.scenes ?? 0) + 1;
        drawScene(gl, entry.scene, frame, {
          // A MORPHING MESH IS REBUILT EVERY FRAME. Its morph track is a list of baked
          // full-mesh vertex snapshots, so its surface moves without its transform
          // moving, and the engine cannot compile it into a display list — the
          // recording is one list-pair short for exactly the one mesh that morphs.
          // Normals are recomputed with it when the scene is lit, or the surface would
          // be lit as its rest pose while its silhouette moved.
          meshOf: (n, f) => {
            const mesh = entry.meshes.get(n) ?? null;
            if (mesh && hasMorph(n)) {
              const g = morphGeometry(n, f, { normals: sceneIsLit(entry.scene) });
              if (g) gl.updateMesh(mesh, { positions: g.positions, normals: g.normals });
            }
            return mesh;
          },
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
        timePhase: tunnelTimePhase(partMs, link.speed ?? 90),
        // The rotation bases advance linearly with the PART's running time. The
        // decompile passes the effect branch `fStack_30` — the same part clock the
        // scene branch gets, without a layer offset — and the measurement was taken
        // inside Genoaux's part 0, which starts at zero, so show time and part time
        // coincided there and could not be told apart. The decompile is what settles
        // it; the measurement fixes the rate. See TUNNEL.angleBaseRate.
        rotationBase: tunnelBase(partMs, link.speed ?? 90),
        aspect: vp.w / vp.h,
      });
      if (did) c.effects = (c.effects ?? 0) + 1;
      else c.effectsSkipped = (c.effectsSkipped ?? 0) + 1;
    }
    gl.popMatrix();
  }
}
