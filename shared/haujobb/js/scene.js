// scene.js — draw a .HJB scene, the way the engine's frame loop does.
//
// Follows `FUN_00406df0` (the per-layer prologue), `FUN_00412980` (the per-scene
// state and the two passes) and `FUN_00412e20`/`FUN_00412eb0` (the node walk), all
// decompiled from Genoaux.exe. The prose version is docs/haujobb/TRANSFORM_SPEC.md.
//
// GL CALLS GO THROUGH AN INJECTED OBJECT, not a captured one. `gl` is a MiniGL in the
// browser and a recording stub in a test, which is what lets the draw stream be
// diffed against the original's in Node, with no WebGL context and no browser. It is
// the same boundary tools/record-minigl-draws.mjs records for the Sunflower ports:
// the original submits immediate-mode primitives while MiniGL batches them, so
// comparing at the WebGL level would report a difference on every frame and mean
// nothing.

import { evalRotation, evalValue, nodeMatrix } from './track.js';
import { usesTexGen } from './mesh.js';

const DEG = 180 / Math.PI;

/** gluPerspective's matrix, column-major. */
export function perspective(fovyDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovyDeg / DEG) / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f;
  m[10] = (far + near) / (near - far); m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

/** gluLookAt's matrix, column-major. */
export function lookAt(eye, center, up) {
  const fx = center[0] - eye[0], fy = center[1] - eye[1], fz = center[2] - eye[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  const f = [fx / fl, fy / fl, fz / fl];
  const ul = Math.hypot(up[0], up[1], up[2]) || 1;
  const u0 = [up[0] / ul, up[1] / ul, up[2] / ul];
  const s = [f[1] * u0[2] - f[2] * u0[1], f[2] * u0[0] - f[0] * u0[2], f[0] * u0[1] - f[1] * u0[0]];
  const sl = Math.hypot(s[0], s[1], s[2]) || 1;
  const sn = [s[0] / sl, s[1] / sl, s[2] / sl];
  const u = [sn[1] * f[2] - sn[2] * f[1], sn[2] * f[0] - sn[0] * f[2], sn[0] * f[1] - sn[1] * f[0]];
  const m = new Float32Array([
    sn[0], u[0], -f[0], 0,
    sn[1], u[1], -f[1], 0,
    sn[2], u[2], -f[2], 0,
    0, 0, 0, 1,
  ]);
  // The translation folds in as -(basis · eye), same as GLU's own glTranslated.
  m[12] = -(sn[0] * eye[0] + sn[1] * eye[1] + sn[2] * eye[2]);
  m[13] = -(u[0] * eye[0] + u[1] * eye[1] + u[2] * eye[2]);
  m[14] = f[0] * eye[0] + f[1] * eye[1] + f[2] * eye[2];
  return m;
}

/** Flatten a scene's node tree in the order the engine walks it. */
export function flattenNodes(scene) {
  const out = [];
  (function walk(ns) { for (const n of ns) { out.push(n); walk(n.children); } })(scene.nodes);
  return out;
}

/** A camera's target is linked BY IDENTICAL NAME, not by index. */
export function targetOf(scene, camera) {
  return flattenNodes(scene).find((n) => n.kind === 'target' && n.name === camera.name) ?? null;
}

/**
 * THE SCENE CAMERA'S ASPECT RATIO IS A CONSTANT IN THE BINARY, not the viewport's.
 *
 * `FUN_00410e90` passes a literal double to gluPerspective — 0x3ff46e46e46e46e4,
 * which is 1.2769230769230768 (83/65). All five of Genoaux's recorded scene cameras
 * carry it, at both the 512x256 render-texture viewport and the 632x453 window, while
 * the frame head and the tunnel use the viewport's own 632/453 = 1.395143. So the
 * engine does NOT derive this one, and a port that passes `vp.w / vp.h` here — as this
 * did — renders every scene at the wrong horizontal field of view.
 *
 * It is 9.3% wide, and it cost more than it sounds. Against the original at a pinned
 * t = 20 s, matched 632x453: mean |diff| 13.84 -> 7.12 and pixels within 8 levels
 * 63.6% -> 77.4%, from this one number.
 *
 * NO `aspect` PARAMETER. It used to take one, and that is how the viewport's got in.
 */
export const CAMERA_ASPECT = 1.2769230769230768;

/**
 * PICK THE CAMERA THE SCRIPT NAMES — `FUN_00412b70`, reached from the frame loop as
 * `FUN_00412b60(scene, &record[+0xc])`, whose non-null result is stored into the
 * scene's `+0x10c` and is the pointer `FUN_00412980` hands to `FUN_00410e90`.
 *
 * THE COMPARISON IS `std::string::find`, NOT EQUALITY. `FUN_00412b70` walks the node
 * tree depth-first, calls the node's name accessor (`FUN_00412b40`, the string at
 * node+4) and tests `find(wanted) != npos` — the same helper the frame loop uses to
 * test a scene name against `"standard"`. That is not a stylistic detail, it is the
 * only reason the lookup works at all: `.HJB` is a 3ds Max export and stores the node
 * name with the scene handle baked in — `"Camera02 (4C7A290)"` — while `script.txt`
 * writes the bare `"Camera02"`. An equality test would match nothing, ever.
 *
 * IT DOES NOT FILTER BY NODE KIND. Any node whose name contains the string wins, and
 * a camera's TARGET carries the byte-identical name, so the pair is separated only by
 * tree order — the camera precedes its target in all 252 .HJB files on hand. Kind is
 * NOT tested here either: reproducing the engine's answer means reproducing how it can
 * be surprised, and `camera-select` is what asserts no name in a shipped script lands
 * on a non-camera. Filtering here would hide that in the runtime instead of gating it.
 *
 * THE DEFAULT IS THE **LAST** CAMERA, NOT THE FIRST. `FUN_00413ea0` walks the tree at
 * load and, for every camera it passes, assigns it to `+0x10c` UNCONDITIONALLY — no
 * "only if unset" guard — so the survivor is the last camera in depth-first order.
 * This port took the first, which is the same node only in a single-camera scene.
 *
 * THE FALLBACK IS STICKY, and `cameraOfLayer` in show.js is where that lives — it
 * needs the part history, which this function cannot see. Splitting the primitive from
 * the history is what lets the history be reconstructed rather than accumulated: see
 * show.js for why that matters to a renderer that must be seekable.
 */
export function findNamedNode(scene, name) {
  // "standard" is not special-cased, because the engine does not special-case it: the
  // frame loop tests the SCENE name against "standard" and hands the CAMERA field
  // through untouched. It simply matches nothing, and the caller falls back.
  //
  // THE MATCH IS CASE-SENSITIVE, because `std::string::find` is, and that is not
  // pedantry — Liquid's SCRIPT.TXT asks part 13 for `camera01` in lower case while
  // `mountainr.hjb` holds `Camera01 (6520DA0)`. The engine finds nothing and falls
  // back to the scene's default, which is `Camera02`. A port that folded case here
  // would render a shot the original never showed, from a script that appears to ask
  // for it.
  const wanted = String(name ?? '').trim();
  if (!wanted) return null;
  return flattenNodes(scene).find((n) => String(n.name ?? '').includes(wanted)) ?? null;
}

/**
 * The scene's LOAD-TIME camera — `FUN_00413ea0`, which walks the tree and assigns
 * every camera it passes to `+0x10c` unconditionally, so the survivor is the LAST.
 * Not merely a tie-break: Liquid's `chunk.hjb` and `citytest.hjb` store their cameras
 * out of numeric order (`Camera02, Camera01` and `Camera03, Camera01`), so first and
 * last disagree about which NUMBER is the default as well as which node.
 */
export function defaultCamera(scene) {
  const cams = flattenNodes(scene).filter((n) => n.kind === 'camera');
  return cams.length ? cams[cams.length - 1] : null;
}

/** The name if it resolves, else the scene's load-time default. No history. */
export function pickCamera(scene, name) {
  return findNamedNode(scene, name) ?? defaultCamera(scene);
}

/**
 * Set the camera. Both the projection AND the view land on GL_PROJECTION, and
 * MODELVIEW is left identity — that is not a simplification, it is what
 * `FUN_00410e90` does, and a port that puts the view in the modelview looks right
 * until something reads the modelview (lighting, sphere-map texgen).
 *
 * `camera` is the RESOLVED camera node; see `cameraOfLayer` in show.js. It used
 * to be ignored, and Channel 5 played 37 of its 94 scene layers from the wrong camera
 * — reported by a viewer as "at ~80 seconds we keep seeing the 3d scene from the same
 * camera, while in the reference it switches cameras", which is Station.hjb drawn
 * thirteen times running through Camera01..05 and back.
 */
export function setCamera(gl, scene, frame, { near = 0.1, far = 10000, camera = null } = {}) {
  // `camera` is a resolved NODE, not a name: who the layer's camera is depends on the
  // parts BEFORE it, which only the caller can know. show.js's `cameraOfLayer` does
  // that resolution; a direct caller with no history gets the scene's default.
  const cam = camera ?? defaultCamera(scene);
  if (!cam) return null;
  const eye = evalValue(cam.pos, frame);
  const tgt = targetOf(scene, cam);
  const center = tgt ? evalValue(tgt.pos, frame) : [0, 0, 0];
  // fov is a track, and the engine converts it as fov * 360/PI before gluPerspective.
  const fovDeg = (evalValue(cam.fov, frame)?.[0] ?? 0.8) * 360 / Math.PI;
  const roll = evalValue(cam.roll, frame)?.[0] ?? 0;

  gl.matrixMode(gl.PROJECTION);
  gl.loadIdentity();
  gl.multMatrix(perspective(fovDeg, CAMERA_ASPECT, near, far));
  // Roll turns the up vector about the view axis before the look-at is built.
  const up = rollUp(eye, center, roll);
  gl.multMatrix(lookAt(eye, center, up));
  gl.matrixMode(gl.MODELVIEW);
  gl.loadIdentity();
  return { eye, center, fovDeg, roll, camera: cam };
}

/**
 * The up vector, rotated by the roll track about the eye→target axis.
 *
 * UP IS WORLD **Z**, because `.HJB` is a 3ds Max scene export and Max is Z-up. This
 * was `[0, 1, 0]` and every camera in both productions was consequently ROLLED about
 * its own view axis — reported by a viewer as "some objects and overlays are in the
 * wrong position, looks like they're rotated 90 degrees counter clockwise", which is
 * exactly what a Y-up basis does to a Z-up scene.
 *
 * Read off the original, not assumed. `+opengl` prints `glMultMatrixd`/`glMultMatrixf`
 * as POINTERS, so the camera basis is invisible to it and no gate here could see this;
 * apitrace serialises the values, and the engine's own view matrix for a level shot is
 *
 *     {1, 0, 0, 0,   0, 0, -1, 0,   0, 1, 0, 0,   0, 0, 0, 1}
 *
 * column-major — whose middle column, the view's UP axis, is world Z. A tilted shot in
 * the same recording has up (-0.016, -0.130, 0.991): still Z, overwhelmingly.
 */
function rollUp(eye, center, roll) {
  const fx = center[0] - eye[0], fy = center[1] - eye[1], fz = center[2] - eye[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  const f = [fx / fl, fy / fl, fz / fl];
  let up = [0, 0, 1];
  // Degenerate only when the view axis is ALONG up — for Z-up that is looking straight
  // down or straight up, not along Y as the Y-up version guarded.
  if (Math.abs(f[2]) > 0.999) up = [0, 1, 0];
  if (!roll) return up;
  const c = Math.cos(roll), s = Math.sin(roll);
  const d = up[0] * f[0] + up[1] * f[1] + up[2] * f[2];
  const cr = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]];
  return [
    up[0] * c + cr[0] * s + f[0] * d * (1 - c),
    up[1] * c + cr[1] * s + f[1] * d * (1 - c),
    up[2] * c + cr[2] * s + f[2] * d * (1 - c),
  ];
}

/**
 * The composed 4x4 of one node at `frame`.
 *
 * EVERY NODE HAS ONE, not just meshes — the engine's walk multiplies a matrix in for
 * each node it visits, and Silhuets' six matrices per layer are four meshes plus the
 * camera and its target. A node with only a position track (camera, target) gets an
 * identity rotation and unit scale, which the recording confirms: the camera's matrix
 * is identity plus its position.
 *
 * Reproducing the SLOT matters even where the value does not. The target's recorded
 * matrix has m[0] = 0 — a degenerate matrix the engine evidently never initialises,
 * harmless because nothing is drawn under it. A port that skips the node instead
 * shifts every later matrix in the stream and misaligns the comparison.
 */
export function transformOf(node, frame, ev = {}) {
  const { evalRot = evalRotation, evalVal = evalValue, quat = (q) => q } = ev;
  if (!node.pos) return null;
  const q = node.rot ? evalRot(node.rot, frame) : Float32Array.of(1, 0, 0, 0);
  const s = node.scale ? evalVal(node.scale, frame) : Float32Array.of(1, 1, 1);
  return nodeMatrix(quat(q), s, evalVal(node.pos, frame));
}

/**
 * Walk the tree and draw, in the engine's two passes.
 *
 * `FUN_00412980` runs the opaque pass, then `glDepthMask(0)`, then the blended pass,
 * then `glDepthMask(1)`. `resources.meshOf(node)` returns whatever `gl.createMesh`
 * produced for that node, and `resources.blended(node)` says which pass it belongs
 * to — the engine reads a per-node flag at +0x2e that this reader does not yet
 * recover, so a caller that has no opinion gets one pass and a note in the output
 * rather than a silent guess.
 *
 * BLENDING IS NOT ENABLED HERE, and measurement says that is CORRECT for a scene
 * layer rather than a gap. `FUN_00406df0` passes NULL as `FUN_00412980`'s blend
 * argument for every scene link, so the enable/blendFunc/disable block is skipped
 * entirely — and the recording agrees: across 123 frames the only per-frame
 * glBlendFunc is the tunnel effect's (SRC_ALPHA, SRC_ALPHA), 123 of them, while the
 * additive (SRC_ALPHA, ONE) appears just 7 times in the whole run. Scene geometry
 * here is opaque, and drawing it opaque matches.
 *
 * The `blended` hook stays because the engine's second pass is real — it exists for
 * the productions and parts that do pass a blend spec — but Genoaux does not exercise
 * it, so nothing here is validated against it. Implement it when a production needs
 * it, and do not claim it is checked.
 */
/**
 * GL_SRC_ALPHA and GL_ONE — the additive blend the engine compiles into a display
 * list for any material whose map `amount` is below 1.
 */
export const BLEND_SRC_ALPHA = 770, BLEND_ONE = 1;

/**
 * Whether a mesh draws in the BLENDED pass.
 *
 * THE MAP'S `amount` IS BOTH THE FLAG AND THE ALPHA. A material whose slot-1 map has
 * `amount < 1` is compiled into a display list that enables blending, sets
 * `glBlendFunc(GL_SRC_ALPHA, GL_ONE)`, turns depth writes off and calls
 * `glColor4f(1, 1, 1, amount)`. A material at `amount == 1` gets none of that.
 *
 * Measured, not guessed. The engine compiles TWO display lists per mesh and calls the
 * one the material selects; in the recorded part-2 trace 14 of 30 lists blend, every
 * one of them additively, with alphas 0.99, 0.99, 0.99, 0.34, 0.11, 0.99 and 0.99.
 * The files hold exactly those numbers: `Tunnel_Plane.HJB`'s four materials are
 * 0.99, 0.99, 0.34 and 0.11, and 0.34 and 0.11 each appear in exactly one material
 * and exactly one display list. `Black.HJB` is 0.99; `Silhuets.HJB`'s two materials
 * are both 1 and neither of its lists blends.
 *
 * WHY THIS MATTERED SO MUCH. `Black.HJB` is a box textured with a BLACK image. Drawn
 * additively it contributes nothing and is invisible, which is the point of it. Drawn
 * opaque — which is what this did until the rule was found — it is a black slab that
 * covers whatever is behind it, and what is behind it in that part is the end titles.
 * The same box is in Channel 5, over its title cards, which is where it was reported.
 *
 * AND THE COUNTING TRAP THAT HID IT. An earlier pass through this counted
 * `glBlendFunc` calls PER FRAME, found almost none, and concluded blending was
 * essentially unused. In a display-list engine the blend state is compiled INSIDE the
 * lists at load and replayed by `glCallList`, so per-frame counts see none of it. The
 * state has to be read from inside `glNewList`/`glEndList`.
 */
export function isBlended(scene, node) {
  const mat = scene.materials[node.groups?.[0]?.mat] ?? scene.materials[0];
  return (mat?.maps?.[0]?.amount ?? 1) < 1;
}

/**
 * The material the engine sets for every layer: `glMaterialfv(GL_FRONT, GL_DIFFUSE,
 * {0.8, 0.8, 0.8, 1})`, and nothing else. Ambient and specular are therefore GL's own
 * defaults — 0.2 grey and black — because the engine never touches them.
 */
export const MATERIAL_DIFFUSE = Object.freeze([0.8, 0.8, 0.8]);
export const MATERIAL_AMBIENT = Object.freeze([0.2, 0.2, 0.2]);
/** GL_LIGHT_MODEL_AMBIENT's default, which the engine never overrides. */
export const LIGHT_MODEL_AMBIENT = Object.freeze([0.2, 0.2, 0.2]);

const F32 = new Float32Array(1);
const U32 = new Uint32Array(F32.buffer);

/**
 * An omni light's colour. The `.HJB` omni record carries three u32 words which are
 * float BIT PATTERNS, not integers: `1065353216` is `0x3F800000`, which is 1.0f.
 * Genoaux's single omni is (1, 1, 1) and the recording's GL_DIFFUSE is {1, 1, 1, 1};
 * Channel 5's are tinted, e.g. (1, 0.8627, 0.9490).
 */
export function omniColor(node) {
  const w = node.words ?? [];
  return [0, 1, 2].map((i) => { U32[0] = w[i] >>> 0; return F32[0]; });
}

/**
 * The scene's lights: one per `omni` node, at its animated world position.
 *
 * THE ENGINE LIGHTS A LAYER ONLY IF ITS SCENE HAS AN OMNI. In the recorded Genoaux
 * frame four of the five layers `glDisable(GL_LIGHTING)` and the fifth enables it —
 * the fifth is `Twist.HJB`, the one scene of the six with a light. Its omni sits at
 * (0, 738.3776, 18.8793) and the recorded GL_LIGHT0 position is
 * (3.227551e-05, 738.3776, 18.87929): the same point.
 *
 * Positional (w = 1), white-or-tinted diffuse, and NO falloff — the recording sets
 * constant attenuation 1, linear 0, quadratic 0, which is GL's default and means
 * distance does not attenuate at all.
 *
 * The position is passed in WORLD coordinates on purpose. `glLightfv(GL_POSITION)`
 * transforms by the modelview at call time, and this engine leaves modelview identity
 * and puts the view on GL_PROJECTION — so the original's lighting is computed in world
 * space, and MiniGL's shader, reading a modelview that is also identity, agrees.
 */
export function sceneLights(scene, frame, ev = {}) {
  const out = [];
  for (const node of flattenNodes(scene)) {
    if (node.kind !== 'omni') continue;
    const M = transformOf(node, frame, ev);
    if (!M) continue;
    out.push({ pos: [M[12], M[13], M[14], 1], diffuse: omniColor(node) });
  }
  return out;
}

/** Whether a scene is lit at all — the layer-level GL_LIGHTING decision. */
export const sceneIsLit = (scene) => flattenNodes(scene).some((n) => n.kind === 'omni');

export function drawScene(gl, scene, frame, resources = {}) {
  const { meshOf = () => null, textureOf = () => null } = resources;
  const blended = resources.blended ?? ((node) => isBlended(scene, node));
  const nodes = flattenNodes(scene);
  // The evaluators are injectable for the same reason `gl` is: a gate has to be able
  // to substitute a deliberately wrong one and see this module carry the defect
  // through. Without the seam, routing the check through scene.js silently bypassed
  // the sabotage wrappers and two modes went BLIND — caught by the sabotage suite,
  // which is what it is for.
  const ev = resources.evaluators ?? {};

  const pass = (wantBlended) => {
    for (const node of nodes) {
      const m = transformOf(node, frame, ev);
      gl.pushMatrix();
      if (m) gl.multMatrix(m);
      if (node.kind === 'mesh' && blended(node) === wantBlended) {
        // The frame is passed so a caller can hand back MORPHED geometry: a mesh
        // with a morph track changes its vertices every frame and the engine cannot
        // compile it into a display list, so the port cannot build it once either.
        const mesh = meshOf(node, frame);
        if (mesh) {
          const mat = scene.materials[node.groups[0]?.mat] ?? scene.materials[0];
          const tex = textureOf(mat);
          if (tex != null) { gl.enableTexture(true); gl.bindTexture(tex); }
          // A map outside slot 1 is drawn with sphere-map texgen and no UVs at all.
          gl.texGenSphereMap(usesTexGen(mat));
          // The map's `amount` is the alpha the engine passes to glColor4f.
          const amount = mat?.maps?.[0]?.amount ?? 1;
          gl.color4(1, 1, 1, amount);
          gl.drawMesh(mesh);
        }
      }
      gl.popMatrix();
    }
  };

  // Lighting, per layer. The engine sets the same 0.8 grey diffuse every time and
  // enables GL_LIGHTING only when the scene has an omni; everything else runs unlit,
  // taking its colour from the texture and glColor. Lit scenes need vertex NORMALS,
  // which is why a caller must supply them for a lit scene and not only for a
  // sphere-mapped one.
  const lights = sceneLights(scene, frame, ev);
  gl.material({ ambient: MATERIAL_AMBIENT, diffuse: MATERIAL_DIFFUSE, specular: [0, 0, 0] });
  gl.lightModelAmbient(...LIGHT_MODEL_AMBIENT);
  if (lights.length) { gl.setLights(lights); gl.enableLighting(true); }
  else { gl.enableLighting(false); }

  gl.enableDepthTest(true);
  gl.depthMask(true);
  // THE OPAQUE PASS DOES NOT TOUCH GL_BLEND, and that is not an oversight.
  //
  // An opaque material's display list contains no blend call at all — it enables
  // texture and cull, draws, and disables them again. So an opaque mesh INHERITS
  // whatever blend state is in force. A blended material's list does enable and
  // disable, so lists tidy up after each other; but the `tunnel` effect is immediate
  // mode and does NOT, and it is the last link in Genoaux's chain. Its
  // glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA) therefore survives into the NEXT frame,
  // where the first thing drawn is Silhuets — whose materials are amount 1, so
  // glColor4f(1,1,1,1), so alpha 1, so `src + dst`.
  //
  // The consequence is not subtle: an "opaque" BLACK mesh adds nothing and stops
  // OCCLUDING. Silhuets' black silhouettes disappear, its white sphere saturates, and
  // the render-to-texture capture that Tunnel_Plane's three spheres resample is a much
  // brighter image. That is most of the difference between the port and the original,
  // and forcing blend off here is what hid it.
  //
  // It only exists from FRAME TWO — the first frame starts with blend disabled. The
  // port rendered `?t=` as a single cold frame, so nothing showed it there either.
  // Measured at a pinned t = 20 s over the rectangle where the frame differed most:
  // frame 1 gives 172.4 and frame 2 onward 218.3, against the original's 218.7.
  pass(false);
  // The blended pass: additive, depth-tested but not depth-writing, exactly as the
  // engine compiles it into the list.
  gl.depthMask(false);
  gl.enableBlend(true);
  gl.blendFunc(BLEND_SRC_ALPHA, BLEND_ONE);
  pass(true);
  gl.enableBlend(false);
  gl.depthMask(true);
  gl.texGenSphereMap(false);
  gl.enableLighting(false);
}
