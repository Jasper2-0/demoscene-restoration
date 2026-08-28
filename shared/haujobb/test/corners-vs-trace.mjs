#!/usr/bin/env node
// corners-vs-trace.mjs — the ORDER every triangle corner is submitted in.
//
//   node corners-vs-trace.mjs <oracle-corners.json> <script.txt> <scene-dir>
//
// MODE:       CHECK — exits 1 when the port's corner order is not the original's.
// OBSERVABLE: per mesh, the sequence of vertex indices the reader produces, against
//             the sequence of glArrayElement indices the original compiled.
// UNITS:      vertex indices; the comparison is a 32-bit FNV-1a over the whole run.
//
// WHAT `geometry-vs-trace` CANNOT SEE. That gate is an accounting — every list claimed
// by a mesh and every mesh by its lists, 35,838 x 2 = 71,676 corners at one constant
// ratio. It proves the reader takes the right NUMBER of corners from the right meshes
// and says nothing about their ORDER, so a reversed winding, a rotated triangle or two
// swapped faces all pass it. Winding decides facing and facing decides culling, and a
// whole afternoon went into a culling "divergence" that a winding check would have
// closed in one command.
//
// PAIRED BY ORDER, NOT BY VALUE — METHOD.md's rule, and here it is not optional.
// Genoaux compiles TWO lists per mesh (a blended variant and an unblended one) with
// identical geometry, and meshes of the same topology produce IDENTICAL digests: the
// four twelve-face boxes all hash to 35393d55 and the two-face planes all to 0d9c63c6.
// Matching a mesh to a list by its digest would be pairing on a non-unique value. The
// lists are created in load order instead — the script's `[scenes]` order, and within a
// scene the node order — so the Nth mesh takes the Nth pair.
//
// VALIDATION: CORNERS_TRACE_SABOTAGE=reverse reverses each face's corners, which is a
//             flipped winding and the exact defect this exists for. =rotate rotates
//             each face by one corner, which keeps the winding and the vertex set and
//             changes only where the triangle starts. =swapfaces exchanges the first
//             two faces of every mesh. =scenereorder walks the scenes in reverse.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 every corner is in the recorded order · 1 one is not · 77 no artifact
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';

const [oraclePath, scriptPath, sceneDir] = process.argv.slice(2);
if (!oraclePath || !scriptPath || !sceneDir) {
  console.error('usage: corners-vs-trace.mjs <oracle-corners.json> <script.txt> <scene-dir>');
  process.exit(2);
}
for (const p of [oraclePath, scriptPath, sceneDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}
const SABOTAGE = process.env.CORNERS_TRACE_SABOTAGE ?? '';
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.entries?.length) { console.error(`${oraclePath}: no lists (absent)`); process.exit(77); }

const fnv1a = (nums) => {
  let h = 0x811c9dc5;
  for (const n of nums) {
    for (let s = 0; s < 32; s += 8) { h ^= (n >>> s) & 0xff; h = Math.imul(h, 0x01000193) >>> 0; }
  }
  return h >>> 0;
};

const script = parseScript(readFileSync(scriptPath, 'utf8'), { source: scriptPath.split('/').pop() });
const names = readdirSync(sceneDir);
const real = (n) => names.find((f) => f.toLowerCase() === n.toLowerCase()) ?? n;

let scenes = script.scenes;
if (SABOTAGE === 'scenereorder') scenes = [...scenes].reverse();

// The port's meshes, in load order: scenes in [scenes] order, nodes in tree order.
const meshes = [];
for (const name of scenes) {
  const path = `${sceneDir}/${real(name)}`;
  if (!existsSync(path)) continue;
  const sc = parseHjb(new Uint8Array(readFileSync(path)), { source: name });
  (function walk(ns) {
    for (const n of ns) { if (n.kind === 'mesh') meshes.push({ scene: name, node: n }); walk(n.children); }
  })(sc.nodes);
}

const cornersOf = (node) => {
  let faces = node.faces.map((f) => f.map((c) => c.v));
  if (SABOTAGE === 'reverse') faces = faces.map((f) => [...f].reverse());
  if (SABOTAGE === 'rotate') faces = faces.map((f) => [f[1], f[2], f[0]]);
  if (SABOTAGE === 'swapfaces' && faces.length > 1) { const t = faces[0]; faces[0] = faces[1]; faces[1] = t; }
  return faces.flat();
};

const fail = [];
const entries = [...o.entries].sort((a, b) => a.list - b.list);
const perMesh = entries.length / meshes.length;
if (!Number.isInteger(perMesh)) {
  fail.push(`${entries.length} recorded list(s) do not divide by ${meshes.length} mesh(es)`);
}
let checked = 0;
if (Number.isInteger(perMesh)) {
  for (const [i, m] of meshes.entries()) {
    const corners = cornersOf(m.node);
    const digest = fnv1a(corners);
    for (let k = 0; k < perMesh; k++) {
      const e = entries[i * perMesh + k];
      if (!e) { fail.push(`no recorded list for mesh ${i} (${m.node.name})`); continue; }
      checked += 1;
      if (e.corners !== corners.length) {
        fail.push(`${m.scene} ${m.node.name}: ${corners.length} corner(s), list ${e.list} has ${e.corners}`);
        continue;
      }
      if (e.digest !== digest) {
        const head = corners.slice(0, 12).join(',');
        fail.push(`${m.scene} ${m.node.name}: corner ORDER differs from list ${e.list} — port head [${head}], recorded head [${e.head.join(',')}]`);
      }
    }
  }
}

console.log(`corners-vs-trace: ${o.totalCorners} corner(s) across ${o.lists} list(s) from ${o.source}`);
console.log(`  ${meshes.length} mesh(es) in load order, ${perMesh} list(s) each, ${checked} compared`);
console.log(`  digests collide by topology on purpose — the four 12-face boxes share one, so the pairing is by ORDER`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 10)) console.error('  ' + m);
  if (fail.length > 10) console.error(`  … and ${fail.length - 10} more`);
  process.exit(1);
}
console.log('  every mesh submits its corners in exactly the order the original compiled');
process.exit(0);
