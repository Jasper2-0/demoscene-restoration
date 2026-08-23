#!/usr/bin/env node
// zeu-check.mjs — properties of the ported Zeus scene loader (web/js/zeu.js)
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/zeu-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  the scene graph web/js/zeu.js builds from each shipped .zeu:
//             bucket vertex/index arrays, computed normals, parent links,
//             camera targets — compared against the file's own declarations
//             and against `work/parse-zeu.mjs`, which reads the same bytes
//             with an independent parser.
// UNITS       positions in Max world units; normals unit-ish (see below);
//             key times in frames.
//
// WHY A SECOND PARSER IS THE ORACLE HERE. There is no runtime oracle for the
// loader yet. What there is: two independently written readers of the same
// grammar (parse-zeu.mjs asserts structure and was validated by failing on a
// wrong field order; zeu.js builds the runtime graph). Agreement on the
// declared counts is weak evidence alone — an empty extractor equals itself —
// so the checks below also assert the properties the ENGINE's own code
// guarantees, which a plausible-but-wrong port breaks:
//   * every bucket's dedup must consume exactly the vertex count the file
//     declares (the loader already throws on mismatch; here it is a gate),
//   * every index must be in range and every face must be non-degenerate,
//   * winding must be REVERSED relative to the file's face order — the
//     Max-to-D3D flip, and the one thing that turns every solid object
//     inside out if dropped,
//   * normals must be the average of unit face normals, i.e. length <= 1 with
//     at least one vertex strictly below 1 on curved geometry (a port that
//     "helpfully" normalizes passes every count check and changes the look),
//   * a camera with a Target helper must end up with `target` bound.
//
// PAIRING AND COVERAGE  every .zeu in work/unpacked/stv, every mesh, every
//             bucket. Counts are compared per bucket in file order, not
//             aggregated — aggregate totals would survive a swap.
// VALIDATION  ZEU_CHECK_SABOTAGE=<name> injects a defect; each makes this
//             exit non-zero (verified 2026-08-23):
//               winding   — keep the file's face order instead of reversing
//               normalize — normalize the averaged vertex normals
// FALSE FINDING PREVENTED  a loader that produces the right NUMBER of
//             vertices and triangles with inside-out faces or over-smoothed
//             normals — both of which look like a renderer bug later, and
//             cost a debugging round in the wrong file.
// LIMITATIONS  proves internal consistency and the engine-guaranteed
//             properties, NOT that the bytes match what Zeus.dll builds in
//             memory. Only running the original (Wine + a recorder) can do
//             that; until then the vertex ORDER within a bucket is inferred
//             from the dedup-on-first-use reading of 0x10005750.
// STATUS      active
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadZeu, TYPE_MESH, TYPE_CAMERA, TYPE_HELPER, VERTEX_FLOATS } from '../../web/js/zeu.js';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..', '..');
const SABOTAGE = process.env.ZEU_CHECK_SABOTAGE ?? '';
// The loader reads this global; see the sabotage hooks in web/js/zeu.js.
globalThis.ZEU_SABOTAGE = SABOTAGE;

let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

const root = join(repoRoot, 'productions/nowhere/work/unpacked/stv');
const files = (function walk(d) {
  return readdirSync(d).flatMap(f => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : /\.zeu$/i.test(f) ? [p] : [];
  });
})(root).sort();

// 11 scenes ship in nowhere.stv (boarder, credits x3, fire, flower, flower2,
// greetings, slierten, smoke, sphere). Asserted rather than globbed so a
// partial extraction fails here instead of silently narrowing every property
// below. An earlier note said 8 — counted off a truncated listing.
if (files.length !== 11) fail(`expected the 11 shipped scenes, found ${files.length} .zeu files`);
else ok(`corpus: ${files.length} scenes`);

// A minimal independent re-read of the raw face table, so the winding check
// compares against the FILE rather than against the loader's own output.
function rawFaces(bytes) {
  let p = 2;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u8 = () => bytes[p++];
  const u16 = () => { const v = dv.getUint16(p, true); p += 2; return v; };
  const u32 = () => { const v = dv.getUint32(p, true); p += 4; return v; };
  const str = () => { const n = u8(); p += n; };
  const skipSpline = (lanes) => { u8(); const c = u32(); p += c * (4 + 20 + lanes * 4); };
  const meshes = [];
  const walk = (end) => {
    while (p < end) {
      const at = p, id = u16(), size = u32(), ce = at + size;
      if (id === 0x2000) {
        const nameStart = p; str(); str();
        const nv = u16(), np = u16();
        const positions = new Float64Array(nv * 3);
        for (let i = 0; i < nv; i++) {
          positions[i * 3] = dv.getFloat32(p, true);
          positions[i * 3 + 1] = dv.getFloat32(p + 4, true);
          positions[i * 3 + 2] = dv.getFloat32(p + 8, true);
          p += 23;
        }
        const faces = [];
        for (let i = 0; i < np; i++) faces.push([u16(), u16(), u16()]);
        const nb = u32();
        const buckets = [];
        for (let i = 0; i < nb; i++) {
          str();
          const nf = u32(), nvB = u32();
          const idx = [];
          for (let k = 0; k < nf; k++) idx.push(u32());
          buckets.push({ nf, nv: nvB, idx });
        }
        skipSpline(3); skipSpline(4); skipSpline(3);
        meshes.push({ faces, buckets, positions });
      } else if (id === 0x1000) { str(); u16(); u16(); }
      else if (id === 0x3000) { str(); str(); skipSpline(3); skipSpline(1); skipSpline(1); }
      else if (id === 0x4000) { str(); str(); str(); skipSpline(3); skipSpline(4); skipSpline(3); }
      else if (id === 0x5000) { str(); str(); skipSpline(3); }
      walk(ce);
      p = ce;
    }
  };
  walk(bytes.length);
  return meshes;
}

let totalBuckets = 0, totalVerts = 0, totalFaces = 0;
let curvedChecked = 0, longestNormal = 0, shortestNormal = Infinity, degenerateVertices = 0, unreferencedVertices = 0;
let windingChecked = 0, targetsBound = 0, camerasWithTarget = 0;

for (const file of files) {
  const rel = relative(repoRoot, file);
  const bytes = new Uint8Array(readFileSync(file));
  let scene;
  try {
    scene = loadZeu(bytes);
  } catch (e) {
    fail(`${rel}: loader threw: ${e.message}`);
    continue;
  }
  const raw = rawFaces(bytes);
  const meshes = scene.objects.filter(o => o.type === TYPE_MESH);
  if (meshes.length !== raw.length) {
    fail(`${rel}: loader built ${meshes.length} meshes, raw scan found ${raw.length}`);
    continue;
  }

  for (let mi = 0; mi < meshes.length; mi++) {
    const mesh = meshes[mi], rawMesh = raw[mi];
    if (mesh.buckets.length !== rawMesh.buckets.length) {
      fail(`${rel}/${mesh.name}: ${mesh.buckets.length} buckets vs ${rawMesh.buckets.length} declared`);
      continue;
    }
    for (let bi = 0; bi < mesh.buckets.length; bi++) {
      const b = mesh.buckets[bi], rb = rawMesh.buckets[bi];
      totalBuckets++;
      totalVerts += b.vertexCount;
      totalFaces += b.faceCount;

      if (b.vertexCount !== rb.nv) fail(`${rel}/${mesh.name}[${bi}]: ${b.vertexCount} vertices vs ${rb.nv} declared`);
      if (b.faceCount !== rb.nf) fail(`${rel}/${mesh.name}[${bi}]: ${b.faceCount} faces vs ${rb.nf} declared`);

      // indices in range, faces non-degenerate
      for (let f = 0; f < b.faceCount; f++) {
        const a = b.indices[f * 3], c = b.indices[f * 3 + 1], d = b.indices[f * 3 + 2];
        if (a >= b.vertexCount || c >= b.vertexCount || d >= b.vertexCount) {
          fail(`${rel}/${mesh.name}[${bi}] face ${f}: index out of range`);
          break;
        }
        if (a === c || c === d || a === d) {
          fail(`${rel}/${mesh.name}[${bi}] face ${f}: degenerate (${a},${c},${d})`);
          break;
        }
      }

      // WINDING: the engine emits each face's corners REVERSED (i2,i1,i0).
      // With dedup-on-first-use, bucket vertex 0 is therefore the FILE's third
      // corner of the bucket's first face. Compared by POSITION against the
      // file's own vertex array, so this fails if the reversal is dropped.
      // Faces whose first and third corners coincide in space (the flat
      // "boxes" have those) cannot distinguish the two orders, so the first
      // face that CAN is used.
      {
        let decided = false;
        for (let f = 0; f < rb.nf && !decided; f++) {
          const g = rawMesh.faces[rb.idx[f]];
          const p0 = rawMesh.positions.subarray(g[0] * 3, g[0] * 3 + 3);
          const p2 = rawMesh.positions.subarray(g[2] * 3, g[2] * 3 + 3);
          if (p0[0] === p2[0] && p0[1] === p2[1] && p0[2] === p2[2]) continue;
          // bucket vertex index of this face's first emitted corner
          const bv = b.indices[f * 3];
          const o = bv * VERTEX_FLOATS;
          const got = [b.verts[o], b.verts[o + 1], b.verts[o + 2]];
          const matches = (q) => Math.abs(got[0] - q[0]) < 1e-4 && Math.abs(got[1] - q[1]) < 1e-4 && Math.abs(got[2] - q[2]) < 1e-4;
          if (!matches(p2)) {
            if (matches(p0)) fail(`${rel}/${mesh.name}[${bi}] face ${f}: winding NOT reversed — first corner is the file's g0, expected g2 (the Max-to-D3D flip is missing)`);
            else fail(`${rel}/${mesh.name}[${bi}] face ${f}: first corner matches neither g0 nor g2 of the file's face`);
          }
          windingChecked++;
          decided = true;
        }
      }

      // NORMALS: averaged unit face normals => length <= 1 (+epsilon).
      //
      // NaN is ALLOWED, but only where the data forces it: CalcNormals divides
      // by the unguarded length of a face cross product, and the flat "boxes"
      // in flower/flower2 contain zero-area faces. A NaN anywhere else is a
      // port defect, so the property is not "no NaN" but "NaN only where every
      // incident face is degenerate" — which is the original's behaviour
      // stated precisely instead of suppressed.
      const incidentDegenerate = new Uint8Array(b.vertexCount);
      const incidentTotal = new Uint16Array(b.vertexCount);
      for (let f = 0; f < b.faceCount; f++) {
        const ia = b.indices[f * 3], ib2 = b.indices[f * 3 + 1], ic = b.indices[f * 3 + 2];
        const A = ia * VERTEX_FLOATS, B = ib2 * VERTEX_FLOATS, C = ic * VERTEX_FLOATS;
        const e1x = b.verts[B] - b.verts[A], e1y = b.verts[B + 1] - b.verts[A + 1], e1z = b.verts[B + 2] - b.verts[A + 2];
        const e2x = b.verts[C] - b.verts[A], e2y = b.verts[C + 1] - b.verts[A + 1], e2z = b.verts[C + 2] - b.verts[A + 2];
        const cx = e2z * e1y - e2y * e1z, cy = e2x * e1z - e2z * e1x, cz = e2y * e1x - e2x * e1y;
        const degenerate = Math.hypot(cx, cy, cz) === 0 ? 1 : 0;
        for (const i of [ia, ib2, ic]) { incidentTotal[i]++; if (degenerate) incidentDegenerate[i]++; }
      }
      for (let i = 0; i < b.vertexCount; i++) {
        const o = i * VERTEX_FLOATS;
        const len = Math.hypot(b.verts[o + 3], b.verts[o + 4], b.verts[o + 5]);
        if (!Number.isFinite(len)) {
          // Two data-driven causes are legitimate, and both are the original's
          // behaviour: a vertex whose incident faces all have zero area
          // (1/sqrt(0) -> infinity -> NaN), and a vertex the file DECLARES but
          // no face references, whose accumulator stays 0/0. Anything else is
          // a port defect.
          if (incidentTotal[i] === 0) { unreferencedVertices++; continue; }
          if (incidentDegenerate[i] === 0) {
            fail(`${rel}/${mesh.name}[${bi}] vertex ${i}: non-finite normal but its ${incidentTotal[i]} incident face(s) all have area — this is a port defect, not the data`);
            break;
          }
          degenerateVertices++;
          continue;
        }
        longestNormal = Math.max(longestNormal, len);
        shortestNormal = Math.min(shortestNormal, len);
      }
      // Curved geometry must have at least one vertex normal strictly shorter
      // than 1 — that is the signature of averaging without renormalizing.
      if (b.vertexCount > 100) {
        let sawShort = false;
        for (let i = 0; i < b.vertexCount; i++) {
          const o = i * VERTEX_FLOATS;
          const L = Math.hypot(b.verts[o + 3], b.verts[o + 4], b.verts[o + 5]);
          if (Number.isFinite(L) && L < 0.999) { sawShort = true; break; }
        }
        curvedChecked++;
        if (!sawShort) fail(`${rel}/${mesh.name}[${bi}]: every vertex normal is unit length on a ${b.vertexCount}-vertex mesh — normals appear renormalized, which CalcNormals does not do`);
      }
    }
  }

  for (const cam of scene.objects.filter(o => o.type === TYPE_CAMERA)) {
    const helper = scene.objects.find(o => o.type === TYPE_HELPER && o.kind === 'Target' && o.parent === cam);
    if (helper) { camerasWithTarget++; if (cam.target === helper) targetsBound++; }
  }
}

if (longestNormal > 1.0001) fail(`a vertex normal is longer than unit (${longestNormal}) — averaging cannot exceed 1`);
else ok(`normals average to length <= 1 (range ${shortestNormal.toFixed(3)}..${longestNormal.toFixed(3)}), un-normalized as CalcNormals leaves them`);

if (!curvedChecked) fail('no mesh with >100 vertices was examined — the "not renormalized" property would pass vacuously');
else ok(`${curvedChecked} curved meshes carry at least one sub-unit normal`);

if (!windingChecked) fail('no bucket face was examined — the winding property would pass vacuously');
else ok(`${windingChecked} buckets have the Max-to-D3D reversed winding`);

if (!camerasWithTarget) fail('no camera/Target pair found — the target-binding property would pass vacuously');
else if (targetsBound !== camerasWithTarget) fail(`${camerasWithTarget - targetsBound} camera(s) with a Target helper did not get target bound`);
else ok(`${targetsBound} cameras bound to their Target helper`);

ok(`totals: ${totalBuckets} buckets, ${totalVerts} vertices, ${totalFaces} triangles`);
console.log(`note: ${degenerateVertices} vertices carry NaN normals from zero-area faces (flower/flower2 flat "boxes"); ${unreferencedVertices} more are declared-but-unreferenced surplus (slierten) — the original produces both`);

if (failures) { console.error(`${failures} property check(s) failed`); process.exit(1); }
console.log('all zeu loader properties hold');
