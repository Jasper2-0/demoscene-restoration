#!/usr/bin/env node
// normals-vs-trace.mjs — check computed vertex normals against the ones the original
// submitted.
//
//   node normals-vs-trace.mjs <oracle-normals.json> <data-dir>
//
// MODE:       CHECK — exits 1 when a computed normal differs from the recorded one.
// OBSERVABLE: the three components of each sampled vertex normal, in absolute error
//             (they are unit vectors, so absolute is the right scale here).
// UNITS:      vertices, and the components within a normal.
//
// .HJB STORES NO NORMALS. The engine computes them at load, and the rule was decided
// by measurement rather than convention — against the values the original actually
// submitted, over 596 sampled vertices of Twist.HJB's torus:
//
//   summed unnormalised cross products, file winding   1.72e-7   <-- this one
//   summed unnormalised cross products, flipped        2.00e+0
//   summed NORMALISED face normals, file winding       1.73e+0
//   summed NORMALISED face normals, flipped            2.00e+0
//
// So faces are weighted by area (an unnormalised cross product carries 2x the area)
// and the winding is the file's. Normalising each face normal first is not a subtler
// smoothing, it is wrong by order one — which is why this gate exists rather than a
// comment saying "standard smoothed normals".
//
// WHY ONLY ONE MESH IS COVERED, and why that is not a gap worth papering over: of
// Genoaux's 28 compiled display lists only two carry normals at all, one per corner,
// and both are the sphere-map pair. GL_SPHERE_MAP derives texture coordinates from
// the normal and the eye vector, so a texgen mesh needs them and an unlit textured
// mesh does not. There is nothing else in this production to check against.
//
// THE VALUES COME FROM apitrace, NOT FROM WINEDEBUG=+opengl, which logs glNormal3fv's
// argument as a pointer. extract-lists.mjs was blind to those calls entirely until
// 2026-08-27 and reported hasNormals=false for the only two lists that had them.
//
// VALIDATION: NORMALS_TRACE_SABOTAGE=equalweight normalises each face normal before
//             summing. =flip reverses the winding. =raw skips the final normalise.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 normals reproduced · 1 they are not · 77 no oracle artifact (absent)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseHjb } from '../js/hjb.js';

const [oraclePath, dataDir] = process.argv.slice(2);
if (!oraclePath || !dataDir) {
  console.error('usage: normals-vs-trace.mjs <oracle-normals.json> <data-dir>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.NORMALS_TRACE_SABOTAGE ?? '';
const TOL = 1e-5;
const MIN_VERTS = 100;

const oracle = JSON.parse(readFileSync(oraclePath, 'utf8'));
const recorded = oracle?.normals;
if (!recorded || !Object.keys(recorded).length) {
  console.error(`${oraclePath}: no normals (absent)`);
  process.exit(77);
}
const [sceneName, meshName] = String(oracle.mesh ?? '').split(':');

// Locate the mesh the artifact names, case-insensitively.
let mesh = null;
for (const f of readdirSync(dataDir).filter((x) => /\.hjb$/i.test(x))) {
  if (sceneName && f.toLowerCase() !== sceneName.toLowerCase()) continue;
  const scene = parseHjb(readFileSync(join(dataDir, f)), { source: f });
  (function walk(ns) {
    for (const n of ns) {
      if (n.kind === 'mesh' && (!meshName || n.name.split(' ')[0] === meshName)) mesh ??= n;
      walk(n.children);
    }
  })(scene.nodes);
}
if (!mesh) { console.error(`${oracle.mesh} not found under ${dataDir} (absent)`); process.exit(77); }

// The rule under test, with the alternatives available as sabotage.
const compute = () => {
  const V = mesh.verts;
  const acc = new Float64Array(mesh.nv * 3);
  for (const face of mesh.faces) {
    let a = face[0].v, b = face[1].v, c = face[2].v;
    if (SABOTAGE === 'flip') { const t = b; b = c; c = t; }
    const ax = V[a * 3], ay = V[a * 3 + 1], az = V[a * 3 + 2];
    const ux = V[b * 3] - ax, uy = V[b * 3 + 1] - ay, uz = V[b * 3 + 2] - az;
    const vx = V[c * 3] - ax, vy = V[c * 3 + 1] - ay, vz = V[c * 3 + 2] - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (SABOTAGE === 'equalweight') { const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; }
    for (const i of [a, b, c]) { acc[i * 3] += nx; acc[i * 3 + 1] += ny; acc[i * 3 + 2] += nz; }
  }
  const out = new Float32Array(mesh.nv * 3);
  for (let i = 0; i < mesh.nv; i++) {
    const x = acc[i * 3], y = acc[i * 3 + 1], z = acc[i * 3 + 2];
    const L = SABOTAGE === 'raw' ? 1 : (Math.hypot(x, y, z) || 1);
    out[i * 3] = x / L; out[i * 3 + 1] = y / L; out[i * 3 + 2] = z / L;
  }
  return out;
};

const mine = compute();
const fail = [];
let checked = 0, worst = 0;
for (const [k, want] of Object.entries(recorded)) {
  const v = Number(k);
  if (!Number.isFinite(v) || v * 3 + 2 >= mine.length) { fail.push(`vertex ${k} is outside the mesh`); continue; }
  checked++;
  const d = Math.max(
    Math.abs(mine[v * 3] - want[0]),
    Math.abs(mine[v * 3 + 1] - want[1]),
    Math.abs(mine[v * 3 + 2] - want[2]),
  );
  if (d > worst) worst = d;
  if (d > TOL) {
    fail.push(`vertex ${v}: computed (${[0, 1, 2].map((c) => mine[v * 3 + c].toFixed(6)).join(', ')}) ` +
              `vs recorded (${want.map((x) => x.toFixed(6)).join(', ')})`);
  }
}

console.log(`normals-vs-trace: ${oracle.mesh}, ${checked} sampled vertex normal(s) of ${mesh.nv}`);
console.log(`  worst |err|   ${worst.toExponential(2)}  (tolerance ${TOL})`);

if (checked < MIN_VERTS) {
  console.error(`FAIL precondition: ${checked} vertex normal(s), expected >= ${MIN_VERTS}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} normal(s) differ`);
  for (const m of fail.slice(0, 12)) console.error('  ' + m);
  if (fail.length > 12) console.error(`  … and ${fail.length - 12} more`);
  process.exit(1);
}
console.log('  every sampled normal matches the one the original submitted');
process.exit(0);
