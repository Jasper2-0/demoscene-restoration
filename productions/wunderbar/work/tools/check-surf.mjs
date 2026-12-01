#!/usr/bin/env node
// check-surf.mjs — does surf.mjs account for every byte of the shipped meshes, and do
// its counts agree with what the scene files declare?
//
//   node productions/wunderbar/work/tools/check-surf.mjs
//
// MODE:       CHECK — exits 1 if any mesh fails to parse, leaves bytes unaccounted,
//             or disagrees with its scene XML.
// OBSERVABLE: scenes/Hedra0{1,2,3}.surf and the <Surface NumVertices NumIndices>
//             attribute of the same-named <Node> in scenes/*.xml. Two independent
//             artifacts: the binary never states a vertex count as such, and the XML
//             never states a byte.
// UNITS:      counts in elements; lengths are Euclidean norms of float32 triples,
//             computed in float64.
//
// PAIRING AND COVERAGE: mesh <-> node is by NAME (Hedra01.surf <-> Node Name="Hedra01").
//             That pairing is OBSERVED from the file names, not recovered from the
//             loader; if it were wrong the three counts would not all agree, and each
//             mesh has a different count. The number of pairs checked is asserted (3),
//             so a glob that matches nothing cannot pass.
//
// VALIDATION: SURF_SABOTAGE=stride parses the float streams at 16 bytes per vertex;
//             SURF_SABOTAGE=truncate drops the file's last two bytes;
//             SURF_SABOTAGE=count expects one vertex more than the XML says.
//             Each must exit 1 (declared in work/verify/gates.json).
//
// FALSE FINDING PREVENTED: a parser that reads a plausible prefix and stops. A wrong
//             chunk size or stride still yields triangles that look like a mesh; only
//             exact consumption plus an independently stated count shows it.
//
// LIMITATIONS: says nothing about what the streams MEAN. "max |len-1|" for tag 5 is
//             reported, and bounded, because unit length is the one property that
//             distinguishes a direction stream from a position stream — it does not
//             distinguish normals from tangents. Winding, handedness and units are
//             untouched.
// STATUS:     gate, first run 2026-11-27.
//
// Exit: 0 pass · 1 fail · 77 extraction absent (run work/unpack.mjs).
// EVIDENCE-TEST: wunderbar.engine-generators [PROVEN]
// test: check-surf — evidence for wunderbar.engine-generators
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseSurf, TAG_INDICES, TAG_STREAM4, TAG_STREAM5 } from './surf.mjs';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCENES = path.join(WORK, 'unpacked', 'wunderbar', 'scenes');
const SABOTAGE = process.env.SURF_SABOTAGE ?? '';
if (!fs.existsSync(SCENES)) { console.error('SKIP  extraction absent — node productions/wunderbar/work/unpack.mjs'); process.exit(77); }

// what the scene files declare, per node name
const declared = new Map();
for (const f of fs.readdirSync(SCENES).filter((n) => /\.xml$/i.test(n)).sort()) {
  const xml = fs.readFileSync(path.join(SCENES, f), 'utf8');
  const re = /<Node Name="([^"]+)" Type="model"[^>]*>[\s\S]*?<Surface [^>]*NumVertices="(\d+)" NumIndices="(\d+)"/g;
  for (let m; (m = re.exec(xml));) declared.set(m[1], { file: f, vertices: Number(m[2]), indices: Number(m[3]) });
}

let failed = 0;
let pairs = 0;
const fail = (msg) => { console.log(`FAIL  ${msg}`); failed++; };
for (const f of fs.readdirSync(SCENES).filter((n) => /\.surf$/i.test(n)).sort()) {
  const name = f.replace(/\.surf$/i, '');
  let buf = fs.readFileSync(path.join(SCENES, f));
  const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
  if (SABOTAGE === 'truncate') buf = buf.subarray(0, buf.length - 2);
  const want = declared.get(name);
  if (!want) { fail(`${f}: no <Node Name="${name}" Type="model"> in any scene file`); continue; }
  pairs++;
  let s;
  try { s = parseSurf(buf, SABOTAGE === 'stride' ? { vec3Bytes: 16 } : {}); } catch (e) { fail(`${f}: ${e.message}`); continue; }
  const tags = s.chunks.map((c) => c.tag);
  const expectVertices = want.vertices + (SABOTAGE === 'count' ? 1 : 0);
  const problems = [];
  if (!(tags.length === 3 && tags[0] === TAG_INDICES && tags[1] === TAG_STREAM4 && tags[2] === TAG_STREAM5)) problems.push(`chunk tags ${tags.map((t) => t.toString(16))}`);
  if (s.version !== 3) problems.push(`version ${s.version}`);
  if (s.indices?.length !== want.indices) problems.push(`indices ${s.indices?.length} != XML ${want.indices}`);
  if (s.stream4?.length !== expectVertices * 3) problems.push(`stream4 vertices ${s.stream4?.length / 3} != XML ${expectVertices}`);
  if (s.stream5?.length !== expectVertices * 3) problems.push(`stream5 vertices ${s.stream5?.length / 3} != XML ${expectVertices}`);
  if (want.indices % 3) problems.push('index count is not a multiple of 3');
  let maxIndex = -1;
  const used = new Set();
  for (const i of s.indices ?? []) { if (i > maxIndex) maxIndex = i; used.add(i); }
  if (maxIndex >= want.vertices) problems.push(`index ${maxIndex} out of range`);
  let dev = 0;
  let finite = true;
  for (let i = 0; s.stream5 && i < s.stream5.length; i += 3) {
    const l = Math.hypot(s.stream5[i], s.stream5[i + 1], s.stream5[i + 2]);
    if (!Number.isFinite(l)) finite = false;
    dev = Math.max(dev, Math.abs(l - 1));
  }
  for (const v of s.stream4 ?? []) if (!Number.isFinite(v)) finite = false;
  if (!finite) problems.push('non-finite float');
  if (dev > 1e-5) problems.push(`stream5 not unit length: max |len-1| = ${dev}`);
  const line = `${f} (${sha}…, ${want.file})  ${want.indices} indices = ${want.indices / 3} triangles, ${want.vertices} vertices, ${used.size} referenced, max index ${maxIndex}, stream5 max |len-1| = ${dev.toExponential(2)}`;
  if (problems.length) fail(`${line}\n      ${problems.join('; ')}`); else console.log(`ok    ${line}`);
}
if (pairs !== 3) fail(`checked ${pairs} mesh/node pairs, expected 3`);
console.log(failed ? `FAIL  ${failed} problem(s)` : `PASS  ${pairs} meshes: every byte consumed, counts equal the scene XML`);
process.exit(failed ? 1 : 0);
