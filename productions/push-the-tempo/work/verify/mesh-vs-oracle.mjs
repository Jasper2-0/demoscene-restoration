#!/usr/bin/env node
// mesh-vs-oracle.mjs — does the port submit the vertices and indices the original
// submits for every scene mesh it draws?
//
//   node productions/push-the-tempo/work/verify/mesh-vs-oracle.mjs [--verbose]
//
// PURPOSE / INVOCATION: as above, no arguments. Reads every recording
//             work/oracle/out/{g,f}<T>/frame.json (work/tools/d3dframe.mjs) and the dumped
//             vertex/index bytes under its draws/, and every shipped scenes/<Scene>/*.surf
//             with its scene XML; builds each mesh with web/js/engine/{surf,mesh}.js, the
//             Spikes grid with grid.js buildGrid(5, 5, 2500, 2500), and one shadow volume
//             per mesh with shadows.js.
// MODE:       CHECK — exits 1 if any mesh draw cannot be paired to a mesh file, or any
//             checked float or index differs.
// OBSERVABLE: per mesh draw (DrawIndexedPrimitive whose vertex declaration begins with the
//             model declaration POSITION f3 @0, NORMAL f3 @12, TANGENT f3 @24, TEXCOORD0
//             f2 @36 on stream 0): the stream-0 dump and the index dump, against
//             buildSurface() of the paired mesh. Two layouts are known and must match the
//             declaration EXACTLY: the 44-byte mesh vertex (11 floats) and the 52-byte one
//             with BLENDWEIGHT0/1 FLOAT1 @44/@48 (13 floats, buildSurface(.., {blendWeights:
//             true}), FUN_00507140); any other declaration with that prefix is a FAIL.
//             Shadow-volume draws (declaration exactly stream 1 FLOAT4 POSITION — the
//             m_shadowDecl): the stream-1 dump (4 floats per vertex) and the index dump
//             against shadows.js, plus numVertices == 2N. The shadow index list is the
//             silhouette for a light position; the recorded pointshadow constant c4
//             (osLightPosition) of that draw is taken as the INPUT and the list computed
//             from it must equal the dump. Shadow draws pair by the vertex stream alone.
// UNITS:      vertex elements are float32 in the mesh's own object space; a float matches
//             when |port − oracle| <= 2e-5 + 2e-5·|oracle| or both are NaN. Indices are
//             integers and must be EQUAL after subtracting each list's own minimum. The
//             "bit-exact" counts are a stricter, reported-only measure (same float32 bits,
//             or both NaN).
//
// PAIRING AND COVERAGE: a draw is paired to a mesh by (stream-0 vertex count, index count,
//             the positions of vertices 0, 1, 2 and the last vertex, bit-equal). Positions
//             are copied unchanged from the file into the vertex buffer — that is checked
//             here for every vertex, not assumed — so the key is the cheapest identity the
//             artifact offers. A key matching no mesh, or more than one, is a FAIL (a mesh
//             draw this tool cannot account for). Coverage: every mesh draw in every
//             recording is checked, and an indexed draw under ANY other declaration whose
//             vertex and index counts equal a built mesh's is a FAIL (a mesh drawn in a way
//             this tool would otherwise skip). It prints how many recordings, mesh draws and
//             distinct mesh files were checked, and which shipped mesh files no recording
//             drew. It exits 77 if there is no recording with a frame.json, so an empty
//             glob cannot pass. Non-indexed draws are not looked at (meshes are indexed).
//
// VALIDATION: MESH_SABOTAGE=<mode> injects a defect into the PORT's result before the
//             comparison; each must exit 1:
//               filenormals — use the normals stored in the .surf (which the engine never
//                             reads) instead of the generated ones;
//               bucketorder — (meshes with texIndices) reverse every run of consecutive
//                             vertices with equal positions — the unwelded copies of one
//                             position, earliest corner first instead of latest — and
//                             remap the indices consistently: a plausible unweld, wrong
//                             order;
//               noweld      — skip the unweld (one vertex per position, as for v3);
//               nudge       — move one float of one draw by 3× the tolerance;
//               blendswap   — swap the two blend weights (52-byte draws);
//               shadoworder — shadow-volume quads in reverse edge order;
//               alledges    — a quad for every edge instead of the silhouette;
//               noextrude   — every shadow vertex with w = 1;
//               gridcentre  — a centred grid (positions over segs−1), the conventional
//                             reading of CreateGrid.
//             shadoworder, alledges and noextrude need a recording with a shadow draw
//             (Greeble: f57, f66, f78); the tool says when there is none.
//             All five were seen to exit 1 on the recordings of 2026-11-29 (noweld and
//             bucketorder need a drawn mesh with texIndices, blendswap a 52-byte draw: Bot/GeoSphere02).
//
// FALSE FINDING PREVENTED: "the mesh matches" from a comparison that only looked at
//             counts, or at positions (which are a copy of the file), or that silently
//             skipped draws it could not pair. The generated normals/tangents/texcoords and
//             the unweld ORDER are what this checks; a draw it cannot pair fails.
//
// LIMITATIONS: values derived from memory past the end of the engine's UV array
//             (texIndices >= the position count, see web/js/engine/mesh.js and
//             work/re/mesh.md §5) are heap contents, not recoverable from the artifact; the
//             port flags them (`unknown`) and this tool EXCLUDES exactly those floats from
//             the pass/fail decision, prints how many there were, and how many of them
//             happen to agree. The stale 16-byte stream 1 (never read by any mesh
//             declaration) is not checked. Says nothing about how the effects transform or
//             draw the mesh.
// STATUS:     check, first run 2026-11-29. Not yet in a gates.json.
//
// Exit: 0 pass · 1 fail · 77 no recordings / extraction absent.
// EVIDENCE-TEST: push-the-tempo.engine-generators [PROVEN]
// test: mesh-vs-oracle — evidence for push-the-tempo.engine-generators
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSurf } from '../../web/js/engine/surf.js';
import { buildSurface, surfaceAttrsFromXml, DECL_MESH, DECL_MESH_BLEND, STRIDE_FLOATS } from '../../web/js/engine/mesh.js';
import { buildGrid } from '../../web/js/engine/grid.js';
import { shadowVolumeOf, shadowIndices, DECL_SHADOW } from '../../web/js/engine/shadows.js';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCENES = path.join(WORK, 'unpacked', 'push-the-tempo', 'Push_the_tempo_by_Solar', 'scenes');
const OUT = path.join(WORK, 'oracle', 'out');
const SABOTAGE = process.env.MESH_SABOTAGE ?? '';
const VERBOSE = process.argv.includes('--verbose');
const SABOTAGES = ['', 'filenormals', 'bucketorder', 'noweld', 'nudge', 'blendswap', 'shadoworder', 'noextrude', 'gridcentre', 'alledges'];
if (!SABOTAGES.includes(SABOTAGE)) { console.error(`MESH_SABOTAGE=${SABOTAGE}: unknown (${SABOTAGES.filter(Boolean).join(', ')})`); process.exit(2); }
if (!fs.existsSync(SCENES)) { console.error('SKIP  extraction absent — node productions/push-the-tempo/work/unpack.mjs'); process.exit(77); }
const recordings = fs.existsSync(OUT)
  ? fs.readdirSync(OUT).filter((n) => /^[gf][\d.]+$/.test(n) && fs.existsSync(path.join(OUT, n, 'frame.json')))
    .sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)))
  : [];
if (!recordings.length) { console.error('SKIP  no recording with a frame.json under work/oracle/out'); process.exit(77); }

const tol = (b) => 2e-5 + 2e-5 * Math.abs(b);
const same = (a, b) => (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= tol(b);
const bitSame = (a, b, ua, ub) => ua === ub || (Number.isNaN(a) && Number.isNaN(b));
const f32 = (buf) => new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

// ---- the port's meshes ------------------------------------------------------------------
const meshes = [];
for (const scene of fs.readdirSync(SCENES).sort()) {
  const dir = path.join(SCENES, scene);
  if (!fs.statSync(dir).isDirectory()) continue;
  const xmls = fs.readdirSync(dir).filter((n) => /\.xml$/i.test(n)).map((n) => fs.readFileSync(path.join(dir, n), 'utf8'));
  for (const file of fs.readdirSync(dir).filter((n) => /\.surf$/i.test(n)).sort()) {
    const name = file.replace(/\.surf$/i, '');
    const id = `${scene}/${name}`;
    const surf = parseSurf(fs.readFileSync(path.join(dir, file)));
    const xml = xmls.find((x) => x.includes(`<NODE NAME="${name}" TYPE="model"`));
    if (!xml) { meshes.push({ id, surf, built: null, why: 'no <NODE TYPE="model"> in the scene XML' }); continue; }
    const attrs = surfaceAttrsFromXml(xml, name);
    meshes.push({ id, surf, built: buildSurface(surf, attrs), blend: buildSurface(surf, attrs, { blendWeights: true }) });
  }
}

// ---- sabotage: a defect in the PORT's output -------------------------------------------
function sabotaged(m, b) {
  const S = b.strideFloats;
  if (SABOTAGE === 'filenormals') {
    const v = Float32Array.from(b.vertices);
    const N = m.surf.fileNormals; const I = m.surf.indices;
    // vertex -> position: the position of a vertex is its first 3 floats; find via indices
    const posOf = new Int32Array(b.vertexCount);
    for (let i = 0; i < I.length; i++) posOf[b.indices[i]] = I[i];
    for (let k = 0; k < b.vertexCount; k++) for (let c = 0; c < 3; c++) v[k * S + 3 + c] = N[3 * posOf[k] + c];
    return { ...b, vertices: v };
  }
  if (SABOTAGE === 'noweld' && m.surf.texIndices) {
    const n = m.surf.positions.length / 3; const I = m.surf.indices;
    const v = new Float32Array(n * S);
    for (let i = 0; i < I.length; i++) v.set(b.vertices.subarray(b.indices[i] * S, (b.indices[i] + 1) * S), I[i] * S);
    return { ...b, vertices: v, indices: Uint16Array.from(I), vertexCount: n, unknown: new Uint8Array(v.length) };
  }
  if (SABOTAGE === 'bucketorder' && m.surf.texIndices) {
    // the copies of one position are consecutive; reverse each run
    const n = b.vertexCount; const perm = new Int32Array(n);
    const P = b.vertices; let s = 0;
    const key = (k) => `${P[k * S]},${P[k * S + 1]},${P[k * S + 2]}`;
    while (s < n) { let e = s + 1; while (e < n && key(e) === key(s)) e++; for (let k = s; k < e; k++) perm[k] = s + e - 1 - k; s = e; }
    const v = new Float32Array(P.length); const u = new Uint8Array(P.length);
    for (let k = 0; k < n; k++) { v.set(P.subarray(k * S, (k + 1) * S), perm[k] * S); u.set(b.unknown.subarray(k * S, (k + 1) * S), perm[k] * S); }
    return { ...b, vertices: v, unknown: u, indices: b.indices.map((i) => perm[i]) };
  }
  if (SABOTAGE === 'blendswap' && S > STRIDE_FLOATS) {
    const v = Float32Array.from(b.vertices);
    for (let k = 0; k < b.vertexCount; k++) { v[k * S + 11] = b.vertices[k * S + 12]; v[k * S + 12] = b.vertices[k * S + 11]; }
    return { ...b, vertices: v };
  }
  return b;
}
for (const m of meshes) {
  if (!m.built) continue;
  m.family = 'mesh';
  m.ports = new Map([[DECL_MESH, sabotaged(m, m.built)], [DECL_MESH_BLEND, sabotaged(m, m.blend)]]);
  m.port = m.ports.get(DECL_MESH);
}
// the Spikes grid (Scene::CreateGrid FUN_00565050 with the arguments Spikes' Load pushes:
// 5, 5, 2500, 2500 — work/re/effects-b.md) and one shadow volume per drawable mesh
{
  let grid = buildGrid(5, 5, 2500, 2500);
  if (SABOTAGE === 'gridcentre') {             // the "obvious" centred grid: x, y over (segs − 1)
    const v = Float32Array.from(grid.vertices);
    for (let k = 0; k < 25; k++) { const i = k % 5; const j = Math.floor(k / 5); v[k * 11] = Math.fround(-1250 + (i * 2500) / 4); v[k * 11 + 1] = Math.fround(1250 - (j * 2500) / 4); }
    grid = { ...grid, vertices: v };
  }
  meshes.push({ id: 'Grid(5,5,2500,2500)', label: 'grid', family: 'mesh', ports: new Map([[DECL_MESH, grid]]), port: grid });
}
for (const m of meshes.filter((x) => x.surf && x.built)) {
  let vol = shadowVolumeOf(m.surf, m.built);
  if (SABOTAGE === 'noextrude') { const v = Float32Array.from(vol.vertices); for (let k = 3; k < v.length; k += 4) v[k] = 1; vol = { ...vol, vertices: v }; }
  vol.indices = new Uint16Array(0);            // per draw: shadowIndices(vol, osLightPosition)
  meshes.push({ id: `shadow:${m.id}`, label: 'shadow', family: 'shadow', ports: new Map([[DECL_SHADOW, vol]]), port: vol });
}

const keyOf = (family, count, idxCount, posAt) => [family, count, idxCount, ...[0, 1, 2, count - 1].flatMap((k) => [0, 1, 2].map((c) => posAt(k, c)))].join(',');
const byKey = new Map();
for (const m of meshes) {
  if (!m.port) continue;
  const v = m.port.vertices; const n = m.port.vertexCount; const S = m.port.strideFloats;
  const k = keyOf(m.family, n, m.family === 'shadow' ? -1 : m.port.indices.length, (i, c) => v[i * S + c]);
  byKey.set(k, [...(byKey.get(k) ?? []), m]);
}

// ---- compare -----------------------------------------------------------------------------
const declEq = (decl, want) => decl.length === want.length && want.every((e, i) => ['stream', 'offset', 'type', 'usage', 'usageIndex'].every((p) => decl[i][p] === e[p]));
const declIsMesh = (decl) => decl && DECL_MESH.every((e, i) => decl[i] && ['stream', 'offset', 'type', 'usage', 'usageIndex'].every((p) => decl[i][p] === e[p]));
const familyOf = (decl) => (declIsMesh(decl) ? 'mesh' : decl && declEq(decl, DECL_SHADOW) ? 'shadow' : null);
let failed = 0; const familyDraws = { mesh: 0, shadow: 0 }; let otherDraws = 0; let nudged = false;
const fail = (msg) => { console.log(`FAIL  ${msg}`); failed++; };
const stats = new Map();   // item id -> aggregate
const COLS = { mesh: ['px', 'py', 'pz', 'nx', 'ny', 'nz', 'tx', 'ty', 'tz', 'u', 'v', 'w0', 'w1'], shadow: ['x', 'y', 'z', 'w'] };

for (const g of recordings) {
  const dir = path.join(OUT, g);
  const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
  let decl = null; let drawNo = -1; const vc = new Map();
  for (const op of frame.ops) {
    if (op.op === 'decl') decl = frame.decls[op.decl] ?? null;
    if (op.op === 'vc') for (let k = 0; k < op.values.length / 4; k++) vc.set(op.reg + k, op.values.slice(4 * k, 4 * k + 4));
    if (op.op !== 'drawIndexed') continue;
    drawNo++;
    const family = familyOf(decl);
    const where = `${g} draw #${drawNo}`;
    if (!family) {
      // a draw with a checked item's exact counts under another declaration would be one
      // this tool silently skipped: refuse instead
      for (const st of [0, 1]) {
        const s = op.streams.find((x) => x.stream === st);
        const hit = meshes.find((m) => m.port && s && m.port.vertexCount === s.vertices && m.port.indices.length === op.index?.count);
        if (hit) { fail(`${where}: has ${hit.id}'s counts but neither the mesh nor the shadow declaration — unchecked draw`); break; }
      }
      otherDraws++;
      continue;
    }
    familyDraws[family]++;
    const streamNo = family === 'mesh' ? 0 : 1;
    const sd = op.streams.find((s) => s.stream === streamNo);
    if (!sd || sd.stride % 4) { fail(`${where}: ${family} declaration but stream ${streamNo} stride ${sd?.stride}`); continue; }
    if (op.index?.bytesPerIndex !== 2) { fail(`${where}: index size ${op.index?.bytesPerIndex}, expected 2`); continue; }
    const sf = sd.stride / 4;
    const V = f32(fs.readFileSync(path.join(dir, sd.file))); const VU = new Uint32Array(V.buffer);
    const ib = fs.readFileSync(path.join(dir, op.index.file));
    const IX = new Uint16Array(ib.buffer.slice(ib.byteOffset, ib.byteOffset + ib.byteLength));
    const n = V.length / sf;
    if (n !== sd.vertices || IX.length !== op.index.count) { fail(`${where}: dump sizes ${n} vertices / ${IX.length} indices disagree with frame.json ${sd.vertices} / ${op.index.count}`); continue; }
    const cands = byKey.get(keyOf(family, n, family === 'shadow' ? -1 : IX.length, (i, c) => V[i * sf + c])) ?? [];
    if (cands.length !== 1) { fail(`${where}: ${family} draw, ${n} vertices / ${IX.length} indices pairs with ${cands.length} items${cands.length ? ` (${cands.map((m) => m.id).join(', ')})` : ''}`); continue; }
    const m = cands[0];
    const layout = [...m.ports.keys()].find((d) => declEq(decl, d));
    if (!layout) { fail(`${where}: ${m.id} drawn with a declaration of ${decl.length} elements this tool has no port layout for`); continue; }
    let port = m.ports.get(layout); const PS = port.strideFloats;
    if (family === 'shadow') {
      // the index list is the silhouette for the object-space light position the draw was
      // sent with (pointshadow c4 = osLightPosition; recorded, the input of this check)
      const L = vc.get(4);
      if (!L) { fail(`${where}: shadow draw without osLightPosition (c4)`); continue; }
      let I = shadowIndices(port, L.slice(0, 3).map(Math.fround));
      if (SABOTAGE === 'shadoworder') { const R = new Uint16Array(I.length); for (let q = 0, Q = I.length / 6; q < Q; q++) R.set(I.subarray(6 * (Q - 1 - q), 6 * (Q - q)), 6 * q); I = R; }
      if (SABOTAGE === 'alledges') { const N = port.positionCount; const E = port.edges; const A = []; for (let k = 0; k < E.length; k += 4) A.push(E[k], E[k + 1], E[k + 1] + N, E[k], E[k + 1] + N, E[k] + N); I = Uint16Array.from(A); }
      port = { ...port, indices: I };
      if (I.length !== IX.length) { fail(`${where}: ${m.id}: port silhouette has ${I.length} indices, oracle ${IX.length}`); }
    }
    if (sd.stride !== 4 * PS) { fail(`${where}: stride ${sd.stride} != ${4 * PS} of the port layout`); continue; }
    if (family === 'shadow' && op.numVertices !== port.vertexCount) { fail(`${where}: numVertices ${op.numVertices} != 2N ${port.vertexCount}`); }
    const cols = COLS[family];
    const st = stats.get(m.id) ?? { draws: 0, recs: new Set(), checked: 0, bit: 0, bad: 0, unknown: 0, unknownAgree: 0, maxErr: new Array(cols.length).fill(0), layouts: new Set(), first: null, idxBad: 0, cols };
    stats.set(m.id, st); st.draws++; st.recs.add(g); st.layouts.add(4 * PS);
    if (SABOTAGE === 'nudge' && !nudged) { nudged = true; port.vertices = Float32Array.from(port.vertices); port.vertices[3] = Math.fround(V[3] + 3 * tol(V[3])); }
    const PU = new Uint32Array(port.vertices.buffer, port.vertices.byteOffset, port.vertices.length);
    for (let k = 0; k < n; k++) {
      for (let c = 0; c < PS; c++) {
        const a = port.vertices[k * PS + c]; const b = V[k * sf + c];
        const ok = same(a, b);
        if (port.unknown[k * PS + c]) { st.unknown++; if (ok) st.unknownAgree++; continue; }
        st.checked++;
        if (bitSame(a, b, PU[k * PS + c], VU[k * sf + c])) st.bit++;
        const e = Number.isNaN(a) && Number.isNaN(b) ? 0 : Math.abs(a - b);
        if (!(e <= st.maxErr[c])) st.maxErr[c] = Number.isNaN(e) ? Infinity : e;
        if (!ok) { st.bad++; if (!st.first) st.first = `${where} vertex ${k} ${cols[c]}: port ${a} oracle ${b} (|d| ${Math.abs(a - b)})`; }
      }
    }
    const minP = port.indices.reduce((x, y) => Math.min(x, y), Infinity);
    const minO = IX.reduce((x, y) => Math.min(x, y), Infinity);
    let firstIdx = -1;
    for (let i = 0; i < IX.length; i++) if (port.indices[i] - minP !== IX[i] - minO) { st.idxBad++; if (firstIdx < 0) firstIdx = i; }
    if (firstIdx >= 0 && !st.firstIdx) st.firstIdx = `${where} index ${firstIdx}: port ${port.indices[firstIdx] - minP} oracle ${IX[firstIdx] - minO}`;
    if (VERBOSE) console.log(`      ${where}: ${m.id}`);
  }
}

const nFiles = meshes.filter((m) => m.surf).length;
console.log(`recordings ${recordings.length} (${recordings.join(' ')}); mesh draws ${familyDraws.mesh}, shadow-volume draws ${familyDraws.shadow} (other indexed draws ${otherDraws}); items checked ${stats.size} (${[...stats.keys()].filter((k) => !k.startsWith('shadow:') && !k.startsWith('Grid')).length} of ${nFiles} shipped mesh files)${SABOTAGE ? `; SABOTAGE=${SABOTAGE}` : ''}`);
for (const [id, st] of [...stats].sort()) {
  const m = meshes.find((x) => x.id === id);
  const verdict = st.bad || st.idxBad ? 'FAIL' : 'ok  ';
  const label = m.surf ? `v${m.surf.version}` : m.label;
  console.log(`${verdict}  ${id.padEnd(22)} ${label} ${String(m.port.vertexCount).padStart(5)} vertices ${String(m.port.indices.length).padStart(6)} indices · ${[...st.layouts].join('/')}-byte · ${st.draws} draws in ${st.recs.size} recordings · floats ${st.checked} checked, ${st.bit} bit-exact, ${st.bad} outside tolerance · indices ${st.idxBad} differ · unknown ${st.unknown} (${st.unknownAgree} agree)`);
  console.log(`      max |d| ${st.cols.slice(0, Math.max(...[...st.layouts]) / 4).map((c, i) => `${c} ${st.maxErr[i].toExponential(1)}`).join(' ')}`);
  if (st.first) console.log(`      first float outside tolerance: ${st.first}`);
  if (st.firstIdx) console.log(`      first index difference: ${st.firstIdx}`);
  if (st.bad || st.idxBad) failed++;
}
const unseen = meshes.filter((m) => m.family !== 'shadow' && !stats.has(m.id)).map((m) => m.id + (m.why ? ` (${m.why})` : ''));
if (unseen.length) console.log(`not drawn in any recording: ${unseen.join(', ')}`);
if (!familyDraws.mesh) fail('no mesh draw in any recording');
if (!familyDraws.shadow) console.log('note: no shadow-volume draw in any recording — shadows.js is unchecked by this run');
if (failed) { console.log(`FAIL  ${failed} finding(s)`); process.exit(1); }
console.log('PASS  every mesh draw paired and matched');
process.exit(0);
