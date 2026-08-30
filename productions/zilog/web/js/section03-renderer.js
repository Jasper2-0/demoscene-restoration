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
