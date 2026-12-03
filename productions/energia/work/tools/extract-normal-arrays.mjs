#!/usr/bin/env node
// extract-normal-arrays.mjs — take an EXP scene's vertex +0x18 directions from the ORIGINAL's
// glNormalPointer arrays (scenes drawn without the streak pass, e.g. nowheretorun's boxes).
//
//   node productions/energia/work/tools/extract-normal-arrays.mjs <blob-dir> <scene> [--out file]
//   node productions/energia/work/tools/extract-normal-arrays.mjs /tmp/boxblobs nowheretorun.exp
//
// PURPOSE / INVOCATION: 0x41bb50 hands GL each mesh's render-vertex array (stride 64) with the
//             normal pointer at +0x18 and the vertex pointer at +0x24; under GL_SPHERE_MAP that
//             +0x18 decides what the mesh samples. The rule that computes +0x18 at load is UNKNOWN
//             (extract-normal-lines.mjs, RUNTIME_MESH.md), so for a scene without a streak pass
//             the directions are read from the arrays themselves. <blob-dir> holds an
//             `apitrace dump --blobs` of ONE frame, grep'd to glNormalPointer|glVertexPointer|
//             glDrawElements (calls.txt) plus its blob_call*.bin. Draws pair with the scene's
//             meshes in list order (0x414a00 draws translucent meshes in list order; every
//             nowheretorun mesh is translucent at alpha 0.055).
// MODE:       EXTRACT (merges scenes[<scene>] into productions/energia/web/data/normal-lines.json,
//             or --out; exit 1 when a draw is not stride 64, the draw count differs from the
//             mesh count, or an array's positions differ from the port's render-vertex positions
//             for that mesh by more than 1e-4; 2 on bad invocation).
// OBSERVABLE: per mesh, per render vertex: the float32 triple at +0x18 of the original's vertex
//             record, and (checked, not written) the position at +0x24.
// UNITS:      direction vectors in mesh-local space, as stored (not renormalised).
// PAIRING AND COVERAGE: draw k ↔ mesh k; render vertex j ↔ the port's _renderVertexOrder entry j
//             (first appearance of each (position, texcoord) corner). The position check is what
//             makes the pairing a fact rather than an assumption.
// VALIDATION: run against the s200 frame at 200.1 s: 256 draws, 8 render vertices each, every
//             position within tolerance (printed).
// FALSE FINDING PREVENTED: the port sphere-mapping the boxes with its own per-face normals
//             (one flat normal per cube face) where the original uses one direction per shared
//             corner — a box layer of a different colour with every draw-level check agreeing.
// LIMITATIONS: written from one frame (200.1 s). Re-extracted from window s178 (178.6 s) on
//             2026-12-03: all 256 × 8 directions identical (max |Δ| 0), so the array does not
//             move over the part; earlier instants of the part are not checked; the order trusts list order, which the
//             position check can only confirm up to meshes of identical geometry.
// STATUS:     2026-12-03 — OBSERVED data standing in for the unrecovered +0x18 rule.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const outFile = outIdx >= 0 ? args.splice(outIdx, 2)[1] : path.join(repo, 'productions/energia/web/data/normal-lines.json');
const [blobDir, sceneName] = args;
if (!blobDir || !sceneName || args.length !== 2) {
  console.error('usage: extract-normal-arrays.mjs <blob-dir> <scene> [--out file]');
  process.exit(2);
}
const { parseExp } = await import(path.join(repo, 'shared/sunflower/js/exp.js'));
const scene = parseExp(fs.readFileSync(path.join(repo, 'productions/energia/web/assets', sceneName)), { variant: 'energia', source: sceneName });

// the port's render-vertex order (ExpSceneRenderer._renderVertexOrder, restated: first appearance
// of each (position, texcoord) corner through the face list)
const renderOrder = (mesh) => {
  const seen = new Set(), order = [];
  const uv = mesh.texcoordCount > 0 ? mesh.texcoordIndices : null;
  for (let c = 0; c < mesh.indices.length; c++) {
    const key = uv ? `${mesh.indices[c]}:${uv[c]}` : `${mesh.indices[c]}`;
    if (!seen.has(key)) { seen.add(key); order.push(mesh.indices[c]); }
  }
  return order;
};

const lines = fs.readFileSync(path.join(blobDir, 'calls.txt'), 'utf8').split('\n').filter(Boolean);
const blob = (l) => fs.readFileSync(path.join(blobDir, l.match(/blob\("([^"]+)"\)/)[1]));
const draws = [];
let normal = null, vertex = null;
for (const l of lines) {
  if (l.includes('glNormalPointer')) normal = l;
  else if (l.includes('glVertexPointer')) vertex = l;
  else if (l.includes('glDrawElements')) {
    if (!normal || !vertex) { console.error(`draw without both pointers: ${l.slice(0, 80)}`); process.exit(1); }
    for (const p of [normal, vertex]) {
      if (!/stride = 64,/.test(p)) { console.error(`not a stride-64 vertex record: ${p.slice(0, 100)}`); process.exit(1); }
    }
    draws.push({ normals: blob(normal), positions: blob(vertex) });
    normal = vertex = null;
  }
}
if (draws.length !== scene.meshes.length) {
  console.error(`${draws.length} draws in the dump, ${scene.meshes.length} meshes in ${sceneName}`);
  process.exit(1);
}

let worst = 0;
const directions = draws.map((d, k) => {
  const mesh = scene.meshes[k], order = renderOrder(mesh);
  const count = (d.positions.length - 12) / 64 + 1;
  if (count !== order.length) { console.error(`mesh ${k}: ${count} render vertices in the original, ${order.length} in the port`); process.exit(1); }
  return order.map((pi, j) => {
    for (let a = 0; a < 3; a++) {
      const diff = Math.abs(d.positions.readFloatLE(j * 64 + 4 * a) - mesh.positions[pi * 3 + a]);
      worst = Math.max(worst, diff);
      if (diff > 1e-4) { console.error(`mesh ${k} vertex ${j}: position differs by ${diff}`); process.exit(1); }
    }
    return [0, 1, 2].map((a) => +d.normals.readFloatLE(j * 64 + 4 * a).toPrecision(7));
  });
});

const data = JSON.parse(fs.readFileSync(outFile, 'utf8'));
data.scenes[sceneName] = directions;
if (!data.provenance.includes('extract-normal-arrays.mjs')) {
  data.provenance += ` ${sceneName}: read from its glNormalPointer arrays (vertex +0x18) by productions/energia/work/tools/extract-normal-arrays.mjs (window s200, 200.1 s).`;
}
fs.writeFileSync(outFile, JSON.stringify(data) + '\n');
console.log(`${sceneName}: ${directions.length} meshes × ${directions[0].length} render vertices; worst position |Δ| ${worst.toExponential(2)} -> ${path.relative(repo, outFile)}`);
