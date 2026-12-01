// Section 03 (orders 14-19): the generated ring mesh.
//
// The section copies spot.gfx to the primary buffer, deforms and projects
// b2.mob, sph1024.mob and a mesh the executable GENERATES at section entry, and
// draws that generated mesh through render mode 7. This module owns the
// generated mesh; the deformer and the raster primitives are shared and live in
// software-renderer.js.
//
// Every constant here is byte-confirmed; see work/re/section03-mesh-evidence.json
// (gate `section03-mesh-evidence`) and PIPELINE.md's Section 03 table.

import { applyMaskThresholdNative } from './simulcra-renderer.js';
import {
  POINT_FALLOFF, deformNativeMesh, drawMeshMode7, drawNativeAddSprite,
  drawNativeGradientLine, drawNativePointCloudHalf, drawNativeOverlay,
  projectNative, rotateNative, section03OverlayDraws,
} from './software-renderer.js';

const DEFAULT_WIDTH = 320;
const DEFAULT_HEIGHT = 200;

// FUN_0040cc9c's Section 03 call, 0x0040210c: PUSH 0x1a / PUSH 0x5 /
// PUSH 0x44480000. There is exactly one call site in the image.
export const SECTION03_MESH_STEPS = 26;
export const SECTION03_MESH_RINGS = 5;
export const SECTION03_MESH_RADIUS = 800;

// FUN_0040cc9c(26, 5, 800.0f) — five concentric closed rings in the z = 0 plane.
//
// THE RADIUS STEP IS AN FDIVR (0x0040ccd2), so it is radius / rings and not
// rings / radius, and the first ring is that step rather than zero. The loop
// then ACCUMULATES `radius += step` on the x87 stack and continues while the
// result is <= the radius argument, which is why 800/5 yields five rings and not
// four: the fifth ring is exactly 800 and the sixth, 960, fails the test.
//
// The vertex formula is measured, not assumed. Math.cos and Math.sin are not
// x87 oracles; the gate re-measures every one of the 390 float32 values this
// produces against the arrays the production runtime actually stored
// (work/re/runtime/section03-mesh/), and they are bit-identical.
// EVIDENCE: zilog.section03.mesh [PROVEN]
export function createSection03RingMesh({
  steps = SECTION03_MESH_STEPS,
  rings = SECTION03_MESH_RINGS,
  radius = SECTION03_MESH_RADIUS,
} = {}) {
  const pointCount = steps * rings;
  const points = new Float32Array(pointCount * 3);
  const edges = new Uint32Array(pointCount * 2);
  const step = radius / rings;
  let vertex = 0;
  for (let ringRadius = step; ringRadius <= radius; ringRadius += step) {
    for (let index = 0; index < steps; index += 1) {
      // FADD ST0,ST0 then FMUL by the PE double at 0x0041d3c8 (pi), then
      // FDIV by the step count: the angle is 2*i*pi/steps.
      const angle = 2 * index * Math.PI / steps;
      // FCOS stores x BEFORE FSIN runs; both products are rounded to float32
      // by the store, and z is a hard FLDZ.
      points[vertex * 3] = Math.fround(Math.cos(angle) * ringRadius);
      points[vertex * 3 + 1] = Math.fround(Math.sin(angle) * ringRadius);
      points[vertex * 3 + 2] = 0;
      vertex += 1;
    }
  }
  // The IDIV at 0x0040cd83 takes (i + 1) % steps, so every ring CLOSES and no
  // edge ever joins two rings. edgeCount equals pointCount for this call.
  for (let ring = 0; ring < rings; ring += 1) {
    for (let index = 0; index < steps; index += 1) {
      const edge = ring * steps + index;
      edges[edge * 2] = ring * steps + index;
      edges[edge * 2 + 1] = ring * steps + ((index + 1) % steps);
    }
  }
  return {
    pointCount,
    points,
    edgeCount: pointCount,
    edges,
    // The constructor allocates these and leaves them uninitialized; the
    // deformer fills `transformed` and the projection fills the other two.
    transformed: new Float32Array(pointCount * 3),
    projectedXY: new Float32Array(pointCount * 2),
    reciprocalDepth: new Float32Array(pointCount),
    faceCount: 0,
  };
}


// FUN_00401040 with everything clamped at both ends. Section 03 uses it once.
// All five parameters are `float ptr` and the caller rounds the clock at
// `FSTP float ptr [ESP]`, so the argument crosses as float32; the body is
// `(t - t0) * (v1 - v0) / (t1 - t0) + v0` with FDIVP ST(1)/ST(0) at 0x00401082.
// The RESULT is not rounded here: FUN_00401040 has no store instruction at all
// and returns in ST(0), so the boundary belongs to the caller's own store —
// five of the fifteen sites keep the unrounded double on purpose.
// EVIDENCE: zilog.clock.t [PROVEN]
function mapClamped(value, start, end, from, to) {
  const t = Math.fround(value);
  const t0 = Math.fround(start);
  const t1 = Math.fround(end);
  const v0 = Math.fround(from);
  const v1 = Math.fround(to);
  if (t < t0) return v0;
  if (t > t1) return v1;
  return (t - t0) * (v1 - v0) / (t1 - t0) + v0;
}

// S3-R02. The threshold state starts at -32.0f (0x0040220a) and is replaced
// every frame by this map of the ABSOLUTE clock G, not the section-local T.
// The mask2.gfx pass runs only while the result is below 260, so it fades out
// about sixty rows into the section.
//
// The result is rounded to float32 because the caller stores it that way:
// ramp site 0x00402259 pops into `FSTP float ptr [0x0041f1b8]` at 0x0040225e,
// and both back-reads are f32 — `FLD float` at 0x00402559 (the `< 260` test)
// and at 0x0040256c (then _ftol, then the mask call). Authority for the
// boundary is zilog.clock.t [PROVEN], roles.gRole.resultBoundary.
// EVIDENCE: zilog.section03.root [PROVEN]
export function section03MaskThreshold(globalRow) {
  return Math.fround(mapClamped(Number(globalRow) || 0, 848, 1181, 32, 1298));
}
export const SECTION03_MASK_LIMIT = 260;  // 0x0041d2c4

// S3-R03 and S3-R04, both on T. All five are stored as float32 before use.
// The three angles go to FUN_0040ab71 for meshes A and B; the centre is copied
// into all THREE renderer states, including the generated mesh's, so the ring
// figure swims around the frame with the other two.
// EVIDENCE: zilog.section03.root [PROVEN]
export function section03Camera(sectionRow) {
  const t = Number(sectionRow) || 0;
  return {
    angleA: Math.fround(Math.sin(0.009 * t + Math.cos(0.008 * t)) * 3),
    angleB: Math.fround(Math.sin(0.018 * t + Math.cos(0.007 * t)) * 3),
    angleC: Math.fround(Math.sin(0.017 * t + Math.cos(0.006 * t)) * 3),
    centerX: Math.fround(Math.sin(0.0151 * t - Math.sin(0.05 * t)) * 50 + 160),
    centerY: Math.fround(Math.cos(0.0123 * t - Math.sin(0.043 * t)) * 50 + 100),
  };
}

// The generated mesh's own projection constants, written once at section entry
// (0x004021c9-0x004021f5). The centre pair here is the ENTRY value: the root
// overwrites both every frame from the camera above, at 0x004023ba/0x004023c1.
// EVIDENCE: zilog.section03.root [PROVEN]
export const SECTION03_GENERATED_STATE = Object.freeze({
  centerX: 220, centerY: 100, zOffset: 6, focalLength: 100, mode: 7,
});

// Mesh B is sph1024.mob, and it shares the generated mesh's projection
// constants but not its mode: 9 with submode 6, which routes its points to the
// SUBTRACTING sprite. The 17.0f is the scale pushed at both call sites.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
export const SECTION03_MESH_B_STATE = Object.freeze({
  centerX: 220, centerY: 100, zOffset: 6, focalLength: 100, mode: 9, submode: 6,
});
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
export const SECTION03_POINT_SCALE = 17;   // 0x004023fb and 0x0040252a

// The direct FUN_0041479c call at 0x00402441: one radius-70 ADDING sprite at the
// camera centre, sampling the same table the point cloud does. 0x4600 is 8.8.
// EVIDENCE: zilog.section03.overlay [PROVEN]
export const SECTION03_GLOW_RADIUS_FIXED = 0x4600;

// The four FUN_00413fdb calls at 0x0040247d-0x00402511, in issue order. Every
// one of the eight coordinate loads resolves to the SAME camera centre once ESP
// is normalised across the root's cdecl pushes, so the four arms are a CROSS
// through it, each running from a viewport edge to the middle with the lit end
// alternating. `lit` names which endpoint carries the intensity: the pair is
// (endpoint1 | endpoint2 << 8), so 0xff00 lights endpoint 2.
// EVIDENCE: zilog.section03.overlay [PROVEN]
export const SECTION03_CROSS = Object.freeze([
  { axis: 'horizontal', from: [0, 'centerY'], to: ['centerX', 'centerY'], lit: 2 },
  { axis: 'horizontal', from: ['centerX', 'centerY'], to: [319, 'centerY'], lit: 1 },
  { axis: 'vertical', from: ['centerX', 0], to: ['centerX', 'centerY'], lit: 2 },
  { axis: 'vertical', from: ['centerX', 'centerY'], to: ['centerX', 199], lit: 1 },
].map(Object.freeze));

// THE DEFORMER'S OUTPUT FOR MESH B IS DISCARDED, and that is not an omission.
// FUN_0040ab71 selects its SOURCE on the mode (0x0040ac28): modes 0 and 2 read
// mesh+0x08, every other mode reads mesh+0x04, and all of them write mesh+0x08.
// Mesh B is mode 9, so its transform reads the MODEL points and overwrites what
// FUN_0040a298 had just written there. Mesh A is mode 0, so its transform reads
// the deformer's output and the two chain. The generated mesh is never
// transformed at all and keeps the deformer's output as-is.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
export const SECTION03_TRANSFORM_SOURCES = Object.freeze({
  meshA: 'deformed (mode 0 reads mesh+0x08)',
  meshB: 'model (mode 9 reads mesh+0x04, discarding the deformer)',
  generated: 'deformed (never transformed)',
});

// Packs projectNative's (x, y, 1/z) triples down to the mesh+0x44 layout mode 7
// actually reads: float32 x and y at an 8-byte stride, with the reciprocal
// depth living in a separate array at mesh+0x50.
// EVIDENCE: zilog.section03.root [PROVEN]
export function packProjectedXY(projected) {
  const count = projected.length / 3;
  const xy = new Float32Array(count * 2);
  for (let point = 0; point < count; point += 1) {
    xy[point * 2] = projected[point * 3];
    xy[point * 2 + 1] = projected[point * 3 + 1];
  }
  return xy;
}

// EVIDENCE: zilog.section03.cue-overlay [PROVEN]
export function drawSection03CueOverlay(rgba, cue, record) {
  if (!section03OverlayDraws(cue) || !record) return false;
  drawNativeOverlay(rgba, record);
  return true;
}

// The part of Section 03 that has evidence, and only that part.
//
// Ported: spot.gfx into A, the generated mesh through the deformer, the
// projection and render mode 7, the mask2.gfx threshold while it is below 260,
// and presentation of A.
//
// NOT ported, and therefore missing from every frame this returns: mesh A
// (b2.mob) with its two unrecovered face passes FUN_0040c2a6 / FUN_0040c40c,
// whose inputs and rasterizer remain under investigation. The cue-1 jp09.gfx
// overlay follows the near point cloud and precedes the mask, as in the root.
// EVIDENCE: zilog.section03.mesh [PROVEN]
export function renderSection03Native(mesh, options = {}) {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const expected = width * height * 4;
  const sectionRow = Number(options.sectionRow) || 0;
  const globalRow = Number(options.globalRow ?? sectionRow) || 0;

  const rgba = new Uint8ClampedArray(expected);
  if (options.background && options.background.length >= expected) {
    rgba.set(options.background.subarray(0, expected));
  } else {
    for (let at = 3; at < rgba.length; at += 4) rgba[at] = 255;
  }

  // The sprite table both the point cloud and the centre glow sample. It is
  // base + 0x20000, filled by FUN_00404b80 (0x00401365 pushes it) -- the same
  // radial falloff section 01 mode 9 uses, not the separable cosine one.
  const spriteTable = options.spriteTable ?? POINT_FALLOFF;

  const camera = section03Camera(sectionRow);
  const deformed = deformNativeMesh(mesh.points, sectionRow);
  const projected = projectNative(deformed, {
    centerX: camera.centerX,
    centerY: camera.centerY,
    zOffset: SECTION03_GENERATED_STATE.zOffset,
    focalLength: SECTION03_GENERATED_STATE.focalLength,
  });
  // Mesh B, the sph1024 point cloud, in two halves either side of the rings.
  // Its transform reads the MODEL, not the deformer's output — see
  // SECTION03_TRANSFORM_SOURCES.
  let pointsFar = 0;
  let pointsNear = 0;
  let meshBProjected = null;
  let meshBTransformed = null;
  if (options.meshB) {
    meshBTransformed = rotateNative(
      options.meshB.points, camera.angleA, camera.angleB, camera.angleC,
    );
    meshBProjected = projectNative(meshBTransformed, {
      centerX: camera.centerX,
      centerY: camera.centerY,
      zOffset: SECTION03_MESH_B_STATE.zOffset,
      focalLength: SECTION03_MESH_B_STATE.focalLength,
    });
    pointsFar = drawNativePointCloudHalf(
      rgba, width, height, meshBTransformed, meshBProjected, spriteTable,
      { half: 'far', scale: SECTION03_POINT_SCALE, count: options.meshB.pointCount },
    );
  }

  // The centre glow, before the rings and after the mesh-A passes (0x00402441).
  drawNativeAddSprite(
    rgba, width, height,
    Math.trunc(Math.fround(camera.centerX * 256)),
    Math.trunc(Math.fround(camera.centerY * 256)),
    SECTION03_GLOW_RADIUS_FIXED, spriteTable,
  );

  const projectedXY = packProjectedXY(projected);
  drawMeshMode7(rgba, width, height, projectedXY, mesh.edges, mesh.edgeCount);

  // The cross, after the rings and before the mesh-A second pass.
  const FIXED_ONE = 65536;
  const resolve = (value) => (value === 'centerX' ? camera.centerX
    : value === 'centerY' ? camera.centerY : value);
  for (const arm of SECTION03_CROSS) {
    const x1 = resolve(arm.from[0]);
    const y1 = resolve(arm.from[1]);
    const x2 = resolve(arm.to[0]);
    const y2 = resolve(arm.to[1]);
    drawNativeGradientLine(
      rgba,
      Math.trunc(x1 * FIXED_ONE), Math.trunc(y1 * FIXED_ONE),
      Math.trunc(x2 * FIXED_ONE), Math.trunc(y2 * FIXED_ONE),
      arm.lit === 2 ? 0xff00 : 0x00ff, width,
    );
  }

  if (meshBProjected) {
    pointsNear = drawNativePointCloudHalf(
      rgba, width, height, meshBTransformed, meshBProjected, spriteTable,
      { half: 'near', scale: SECTION03_POINT_SCALE, count: options.meshB.pointCount },
    );
  }

  const cueOverlayDrawn = drawSection03CueOverlay(rgba, options.cue, options.cueOverlay);
  const maskThreshold = section03MaskThreshold(globalRow);
  const maskApplied = maskThreshold < SECTION03_MASK_LIMIT && Boolean(options.mask);
  if (maskApplied) applyMaskThresholdNative(rgba, options.mask, maskThreshold);

  return {
    rgba, width, height, camera, maskThreshold, maskApplied,
    edgesDrawn: mesh.edgeCount, pointsFar, pointsNear, cueOverlayDrawn,
  };
}
