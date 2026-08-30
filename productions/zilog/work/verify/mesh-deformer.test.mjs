import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  MESH_DEFORMER, deformNativeMesh, meshDeformerDrivers,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mesh-deformer-evidence.json', import.meta.url),
)));

// EVIDENCE-TEST: zilog.mesh.deformer [PROVEN]
test('Zilog mesh deformer constants come from the pinned PE doubles', () => {
  for (const [name, constant] of Object.entries(evidence.constants)) {
    assert.equal(MESH_DEFORMER[name], constant.value, `${name} @ ${constant.address}`);
  }
});

// EVIDENCE-TEST: zilog.mesh.deformer [PROVEN]
test('Zilog mesh deformer matches extracted per-vertex state oracles', () => {
  for (const oracle of evidence.oracles) {
    const drivers = meshDeformerDrivers(oracle.sectionRow);
    assert.deepEqual(drivers, oracle.drivers, `drivers at T=${oracle.sectionRow}`);
    const actual = deformNativeMesh(new Float32Array(oracle.points), oracle.sectionRow);
    // JSON cannot carry the sign of a zero, so the oracle stores +0 for both and
    // this normalises to match. The distinction is excluded from the claim
    // because nothing downstream can see it: the projection adds a centre and
    // mode 7 truncates into an Int32Array. Normalising anything else here would
    // be hiding a defect; this one is documented in the evidence record.
    const normalise = (values) => values.map((value) => (Object.is(value, -0) ? 0 : value));
    assert.deepEqual(
      normalise([...actual]), oracle.deformed,
      `deformed vertices at T=${oracle.sectionRow}`,
    );
  }
});

// The operand order at 0x0040a347 is UNOBSERVABLE, and this test says so out
// loud rather than leaving a future reader to re-derive it: cosine is even, and
// IEEE subtraction is exactly antisymmetric, so `r*b - d` and `d - r*b` are the
// same displaced radius. What a port CAN get wrong is the sign of d itself.
// EVIDENCE-TEST: zilog.mesh.deformer [PROVEN]
test('Zilog mesh deformer is invariant to the FSUB operand order and not to d\'s sign', () => {
  const points = new Float32Array([160, 0, 0, 0, 480, 0, -800, 0, 0, 12, -34, 56]);
  const sectionRow = 137.25;
  const { a, b, c, d } = meshDeformerDrivers(sectionRow);
  const variant = (inner) => {
    const output = new Float32Array(points.length);
    for (let at = 0; at < points.length; at += 3) {
      const x = points[at];
      const y = points[at + 1];
      const z = points[at + 2];
      const phi = Math.fround(Math.atan2(y, x));
      const yy = Math.fround(y * y);
      const xx = x * x;
      const theta = Math.fround(Math.atan2(Math.sqrt(xx + yy), z));
      const radius = Math.sqrt(z * z + xx + yy);
      const displaced = radius + MESH_DEFORMER.radialAmplitude
        * Math.sin(radius * a + c + Math.cos(inner(radius)));
      const sinTheta = Math.sin(theta);
      output[at] = Math.fround(displaced * Math.cos(phi) * sinTheta);
      output[at + 1] = Math.fround(displaced * Math.sin(phi) * sinTheta);
      output[at + 2] = Math.fround(displaced * Math.cos(theta));
    }
    return [...output];
  };
  const actual = [...deformNativeMesh(points, sectionRow)];
  assert.deepEqual(actual, variant((radius) => radius * b - d), 'the stream order');
  assert.deepEqual(actual, variant((radius) => d - radius * b),
    'and its reverse, because the term feeds an even function');
  assert.notDeepEqual(actual, variant((radius) => radius * b + d),
    'a sign error on d IS observable, so the phase is not free');
});

// The generated Section 03 mesh is entirely planar, so theta is pinned by
// atan2(+radius, +0). That is the one input shape the whole section depends on.
// EVIDENCE-TEST: zilog.mesh.deformer [PROVEN]
test('Zilog mesh deformer keeps a planar mesh very nearly planar', () => {
  const points = new Float32Array([160, 0, 0, 0, 800, 0, -480, 480, 0]);
  const deformed = deformNativeMesh(points, 88.5);
  for (let at = 2; at < deformed.length; at += 3) {
    assert.ok(Math.abs(deformed[at]) < 1e-3,
      `z stays within float32 noise of the plane, got ${deformed[at]}`);
  }
  // ...and the displacement is real: the wave moves points in the plane.
  const undeformed = deformNativeMesh(points, 88.5);
  assert.deepEqual([...deformed], [...undeformed], 'the deformer is a pure function of (points, T)');
  const later = deformNativeMesh(points, 89.5);
  assert.notDeepEqual([...deformed], [...later], 'and it advances with T');
});
