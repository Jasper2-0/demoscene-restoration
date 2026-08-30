import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  SECTION03_MESH_RADIUS, SECTION03_MESH_RINGS, SECTION03_MESH_STEPS,
  createSection03RingMesh,
} from '../../web/js/section03-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/section03-mesh-evidence.json', import.meta.url),
)));
const runtimeFile = (name) => readFileSync(fileURLToPath(
  new URL(`../re/runtime/section03-mesh/${name}`, import.meta.url),
));
const pointsBuffer = runtimeFile('section03-mesh-points.f32');
const edgesBuffer = runtimeFile('section03-mesh-edges.u32');
const dumpedPoints = new Float32Array(
  pointsBuffer.buffer, pointsBuffer.byteOffset, pointsBuffer.length / 4,
);
const dumpedEdges = new Uint32Array(
  edgesBuffer.buffer, edgesBuffer.byteOffset, edgesBuffer.length / 4,
);

// THE ORACLE IS THE PRODUCTION RUNTIME, not this test's own arithmetic. A closed
// form that merely looks like the disassembly is worth nothing here: the whole
// reason the obligation refused a decompiled constructor is that JS trigonometry
// is not an x87 oracle. It is admissible only while it reproduces what the
// executable STORED, so that is what this asserts, bit for bit.
// EVIDENCE-TEST: zilog.section03.mesh [PROVEN]
test('Zilog Section 03 generated mesh is bit-identical to the production runtime', () => {
  const mesh = createSection03RingMesh();
  assert.equal(mesh.pointCount, 130, 'FUN_0040cc9c(26,5,800) stores 26*5 vertices');
  assert.equal(mesh.edgeCount, 130, '+0x3c is pointCount for this call');
  assert.equal(dumpedPoints.length, mesh.points.length);
  assert.equal(dumpedEdges.length, mesh.edges.length);

  let differingFloats = 0;
  for (let index = 0; index < dumpedPoints.length; index += 1) {
    if (!Object.is(mesh.points[index], dumpedPoints[index])) differingFloats += 1;
  }
  assert.equal(differingFloats, 0, 'every stored float32 must match the runtime dump');
  assert.deepEqual([...mesh.edges], [...dumpedEdges], 'edge topology must match the runtime dump');
});

// EVIDENCE-TEST: zilog.section03.mesh [PROVEN]
test('Zilog Section 03 generated mesh matches the extracted structural facts', () => {
  const mesh = createSection03RingMesh();
  assert.equal(SECTION03_MESH_STEPS, evidence.callSite.arguments.steps);
  assert.equal(SECTION03_MESH_RINGS, evidence.callSite.arguments.rings);
  assert.equal(SECTION03_MESH_RADIUS, evidence.callSite.arguments.radius);

  for (const { index, x, y, z } of evidence.oracles.sampledVertices) {
    assert.equal(mesh.points[index * 3], x, `vertex ${index} x`);
    assert.equal(mesh.points[index * 3 + 1], y, `vertex ${index} y`);
    assert.equal(mesh.points[index * 3 + 2], z, `vertex ${index} z`);
  }
  for (const { index, members } of evidence.oracles.sampledEdges) {
    assert.deepEqual(
      [mesh.edges[index * 2], mesh.edges[index * 2 + 1]], members, `edge ${index}`,
    );
  }

  // The ring radii come from an ACCUMULATION, not from step*(ring+1), and the
  // loop's <= test is what admits the outermost ring at exactly the argument.
  const radii = evidence.radius.ringRadii;
  assert.equal(radii.length, SECTION03_MESH_RINGS);
  assert.equal(radii.at(-1), SECTION03_MESH_RADIUS, 'the last ring sits exactly on the radius');
  assert.equal(radii[0], SECTION03_MESH_RADIUS / SECTION03_MESH_RINGS,
    'the first ring is the step, not zero');

  // z is a hard FLDZ at 0x0040cd1b: the generated mesh is planar before the
  // deformer runs, and a port that leaves it unset would still project.
  for (let index = 0; index < mesh.pointCount; index += 1) {
    assert.equal(mesh.points[index * 3 + 2], 0, `vertex ${index} is in the z = 0 plane`);
  }

  // No edge crosses a ring boundary; each of the five rings closes on itself.
  for (let edge = 0; edge < mesh.edgeCount; edge += 1) {
    const first = mesh.edges[edge * 2];
    const second = mesh.edges[edge * 2 + 1];
    assert.equal(
      Math.floor(first / SECTION03_MESH_STEPS), Math.floor(second / SECTION03_MESH_STEPS),
      `edge ${edge} stays inside one ring`,
    );
  }
});
