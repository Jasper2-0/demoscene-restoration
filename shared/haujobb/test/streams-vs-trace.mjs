#!/usr/bin/env node
// streams-vs-trace.mjs — check the mesh reader's ORDERED corner stream against the
// display lists the original compiled.
//
//   node streams-vs-trace.mjs <oracle-streams.json> <data-dir>
//
// MODE:       CHECK — exits 1 when a compiled list has no mesh that reproduces it.
// OBSERVABLE: the sha256 of the ordered (vertexIndex, u, v) stream of every mesh,
//             against the same digest taken from the original's display lists.
// UNITS:      display lists and meshes, paired one to one. Never a count of either.
//
// WHAT THIS ADDS OVER geometry-vs-trace.mjs. That gate is an accounting: it pairs
// meshes to lists on (corner count, vertex bound) and proves the bijection closes.
// Three of these meshes share 2004 corners and three more share 2280, so it is a
// real check but a coarse one — it cannot see a mesh whose corners come out in the
// wrong ORDER, or with the wrong UV on the right vertex. Hashing the ordered stream
// can, and METHOD.md is explicit that ordering beats counting wherever both sides
// preserve it. Here both do: the engine walks faces and emits a texcoord then a
// glArrayElement per corner, so the Nth corner really is the Nth corner.
//
// V IS NOT FLIPPED, and that is a measurement rather than a convention borrowed from
// the sibling format. `.OB3` flips V relative to GL; `.HJB` does not. 26 of 28 lists
// reproduce exactly with the UVs as stored and zero reproduce with `1 − v`.
//
// THE OTHER TWO ARE SPHERE-MAP TEXGEN, and the exclusion is DERIVED, not counted.
// A material whose only map sits outside slot 1 is drawn with GL_SPHERE_MAP on S and
// T, and the engine then submits no per-corner UV at all — the recorded coordinate is
// one stale constant repeated for every corner. Such a mesh is checked on its INDEX
// stream alone. The rule is read from the material, so a production with three such
// meshes needs no change here and a production with none loses no coverage.
//
// VALIDATION: STREAMS_TRACE_SABOTAGE=vflip flips V, which is the convention error
//             this gate exists to rule out. =order reverses each face's corners,
//             which every count-based check would pass. =uvswap exchanges u and v,
//             the classic transcription slip, which no count and no vertex bound can
//             see. All exit 1; a clean run exits 0.
//
// Exit: 0 every list is reproduced · 1 one is not, or coverage is too thin
//       · 77 no oracle artifact (absent)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseHjb } from '../js/hjb.js';
import { cornerStream, usesTexGen } from '../js/mesh.js';

const [oraclePath, dataDir] = process.argv.slice(2);
if (!oraclePath || !dataDir) {
  console.error('usage: streams-vs-trace.mjs <oracle-streams.json> <data-dir>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.STREAMS_TRACE_SABOTAGE ?? '';
const MIN_LISTS = 20;

const lists = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!Array.isArray(lists) || !lists.length) {
  console.error(`${oraclePath}: no lists (absent)`);
  process.exit(77);
}

// 1e-6 is the precision Wine and apitrace print; see extract-lists.mjs --streams-out.
const q = (x) => Math.round(x * 1e6);
const h = (a) => createHash('sha256').update(a.join(',')).digest('hex').slice(0, 16);

const meshes = [];
for (const f of readdirSync(dataDir).filter((x) => /\.hjb$/i.test(x)).sort()) {
  const scene = parseHjb(readFileSync(join(dataDir, f)), { source: f });
  (function walk(ns) {
    for (const n of ns) {
      if (n.kind === 'mesh') {
        // A mesh's material is whichever its first group names; every Genoaux mesh
        // has exactly one group, and a multi-group mesh would need this per group.
        const mat = scene.materials[n.groups[0]?.mat] ?? scene.materials[0];
        meshes.push({ scene: f, name: n.name.split(' ')[0], node: n, texgen: usesTexGen(mat) });
      }
      walk(n.children);
    }
  })(scene.nodes);
}
if (!meshes.length) { console.error(`no meshes under ${dataDir} (absent)`); process.exit(77); }

const digests = (m) => {
  const stream = [], index = [];
  const corners = cornerStream(m.node);
  for (const c of corners) {
    let u = c.u, v = c.t;
    if (SABOTAGE === 'vflip') v = 1 - v;
    if (SABOTAGE === 'uvswap') { const t = u; u = v; v = t; }
    stream.push(c.v, q(u), q(v));
    index.push(c.v);
  }
  if (SABOTAGE === 'order') {
    stream.length = 0; index.length = 0;
    for (let f = 0; f < m.node.faces.length; f++) {
      for (const c of [...m.node.faces[f]].reverse()) { stream.push(c.v, q(c.u), q(c.t)); index.push(c.v); }
    }
  }
  return { stream: h(stream), index: h(index), n: corners.length };
};

// IDENTICAL MESHES HASH IDENTICALLY, and three of Genoaux's do — Silhuets' Line01,
// Line02 and Line03 are the same geometry. So this cannot be a hash -> mesh map with
// an assignment: it has to be an ACCOUNTING, grouping both sides by digest and
// requiring the list count in each group to be one constant multiple of the mesh
// count. The first cut of this gate used a plain Map, silently kept the last mesh of
// each identical trio, and reported one mesh claiming six lists while two claimed
// none — the same "two producers share a value" trap geometry-vs-trace.mjs documents
// for corner counts.
const meshGroups = new Map();     // digest -> meshes that produce it
for (const m of meshes) {
  m.d = digests(m);
  const key = m.texgen ? 'i:' + m.d.index : 's:' + m.d.stream;
  if (!meshGroups.has(key)) meshGroups.set(key, []);
  meshGroups.get(key).push(m);
}

const fail = [];
const listGroups = new Map();     // digest -> how many lists carry it
let full = 0, viaIndex = 0;
for (const [i, l] of lists.entries()) {
  const asStream = 's:' + l.stream, asIndex = 'i:' + l.index;
  let key = null;
  if (meshGroups.has(asStream)) { key = asStream; full++; }
  else if (meshGroups.has(asIndex)) { key = asIndex; viaIndex++; }
  if (!key) {
    fail.push(`list ${i} (${l.ncorners} corners, maxIndex ${l.maxIndex}): no mesh reproduces it`);
    continue;
  }
  listGroups.set(key, (listGroups.get(key) ?? 0) + 1);
}

const ratios = new Set();
for (const [key, group] of meshGroups) {
  const n = listGroups.get(key) ?? 0;
  if (!n) {
    fail.push(`${group.length} mesh(es) reproduced by no display list: ` +
              group.map((m) => `${m.scene}:${m.name}`).join(', '));
    continue;
  }
  if (n % group.length !== 0) {
    fail.push(`${n} list(s) for ${group.length} identical mesh(es) — not a whole ratio: ` +
              group.map((m) => `${m.scene}:${m.name}`).join(', '));
    continue;
  }
  ratios.add(n / group.length);
}
if (ratios.size > 1) fail.push(`lists-per-mesh is not constant: ${[...ratios].sort().join(', ')}`);

const texgen = meshes.filter((m) => m.texgen);
console.log(`streams-vs-trace: ${lists.length} display list(s), ${meshes.length} mesh(es)`);
console.log(`  reproduced with index AND UV   ${full}`);
console.log(`  index only (sphere-map texgen) ${viaIndex}` +
            (texgen.length ? `  [${texgen.map((m) => m.scene + ':' + m.name).join(', ')}]` : ''));
console.log(`  lists per mesh                 ${[...ratios].join(', ') || '—'}`);

if (lists.length < MIN_LISTS) {
  console.error(`FAIL precondition: ${lists.length} list(s), expected >= ${MIN_LISTS}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} unreproduced`);
  for (const m of fail.slice(0, 20)) console.error('  ' + m);
  if (fail.length > 20) console.error(`  … and ${fail.length - 20} more`);
  process.exit(1);
}
console.log('  every list is reproduced by a mesh, in order, and every mesh by its lists');
process.exit(0);
