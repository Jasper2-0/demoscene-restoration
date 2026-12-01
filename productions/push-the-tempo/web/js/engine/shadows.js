// shadows.js — Noir3D 1.0 stencil shadow volumes as the original draws them with
// PointShadow.vsh + Shadow.psh. Recovered from ptt.unpacked.exe; algorithm, VAs and asm
// in work/re/mesh.md §8; checked by work/verify/mesh-vs-oracle.mjs.
//
// WHERE THE PIECES COME FROM
//   * Vertex buffer (static) — built for EVERY surface with static positions, at upload
//     (RendererD3D FUN_005c2b10, 0x5c3a22..0x5c3c1b), whether or not it casts a shadow:
//     two passes over the first N = (position count +0x12c, taken BEFORE the unweld)
//     entries of the upload's position array — which, for a surface with texIndices, is
//     the UNWELDED array — writing (x, y, z, 1.0 − pass): pass 0 w = 1, pass 1 w = 0
//     (`fild pass; fsubr [1.0]`). 2N float4, bound as stream 1, stride 16
//     (FUN_005c1f90: SetStreamSource(1, vb, 0, 16); SetVertexDeclaration(m_shadowDecl)).
//   * Edge list (static) — TriangleList prepare FUN_005acf10 -> FUN_005adda0 into +0x190:
//     a hash set with bucket count = index count (+0x134); for each triangle t < +0x17c
//     the edges (i0,i1), (i1,i2), (i2,i0); hash = max·min·4 (FUN_005af720) mod bucket
//     count; equality unordered (FUN_005af800); a new edge {a, b, t1 = t, t2 = −1} is
//     appended to its bucket's list (0x5b0380); a repeat sets t2 = t (0x5adf20). Copied
//     out bucket 0..n−1, each front to back, orientation of the first occurrence.
//   * Face normals (static) — FUN_005adff0 into the face array (16 bytes per triangle,
//     normal at +4): normalise(cross(P[i1] − P[i0], P[i2] − P[i0])) — the same face normal
//     as the vertex normals (no zero guard).
//   * Silhouette (per light position, DYNAMIC) — surface vtable +0x2c = FUN_005ae1e0(
//     out = ShadowVolume+8, osLight), called by ShadowVolume::update FUN_005b5ec0:
//       facing[t] = dot(n_t, P[i0] − L) > 0        (0x5ae2d6 dot: ((0+x·x')+y·y')+z·z';
//                                                   `fcomp [0.0]; test ah,0x41`)
//       for each edge in list order: if t2 != −1 and facing[t1] != facing[t2]
//         (FUN_005aeef0): emit (b, a) if facing[t1] == 0 (FUN_005aee40 swaps), else (a, b).
//     Boundary edges (t2 = −1) never emit.
//   * Index list — FUN_005b61c0, per emitted edge (a, b):  a, b, b+N, a, b+N, a+N  (u16;
//     N = caster +0x12c, assert N < 65536). Caps (FUN_005b63f0 / FUN_005b65e0) are dead
//     code: the guard byte is set to 0 right before its test (0x5b6095, 0x5b60a8).
//     ShadowVolume::update only runs when its counter +0x38 was even (every 2nd call).
//   * Draw — FUN_005c1400 -> FUN_005c1490(mode 0, flag 1): DrawIndexedPrimitive(
//     TRIANGLELIST, 0, 0, numVertices = 2N, 0, indexCount / 3).
import { sub3, cross, normalized } from './mesh.js';

const f = Math.fround;

export const DECL_SHADOW = [{ stream: 1, offset: 0, type: 3, usage: 0, usageIndex: 0 }];   // POSITION float4 on stream 1

// FUN_005adda0 — edges in the engine's order: Int32Array [a, b, t1, t2] per edge.
export function shadowEdges(indices) {
  const buckets = indices.length;                         // +0x134
  if (buckets === 0) return new Int32Array(0);
  const lists = Array.from({ length: buckets }, () => []);
  const tri = Math.floor(indices.length / 3);             // +0x17c = +0x134 / 3
  for (let t = 0; t < tri; t++) {
    const i0 = indices[3 * t]; const i1 = indices[3 * t + 1]; const i2 = indices[3 * t + 2];
    for (const [a, b] of [[i0, i1], [i1, i2], [i2, i0]]) {
      const lo = a < b ? a : b; const hi = b < a ? a : b;
      const h = (Math.imul(Math.imul(hi & 0xffff, lo & 0xffff), 4) >>> 0) % buckets;
      const list = lists[h];
      const e = list.find((x) => (x[0] === b && x[1] === a) || (x[0] === a && x[1] === b));
      if (e) e[3] = t; else list.push([a, b, t, -1]);
    }
  }
  const out = [];
  for (const list of lists) for (const e of list) out.push(...e);
  return Int32Array.from(out);
}

// FUN_005adff0 — per-triangle unit normals.
export function faceNormals(positions, indices) {
  const tri = Math.floor(indices.length / 3);
  const F = new Float32Array(3 * tri);
  for (let t = 0; t < tri; t++) {
    const i0 = indices[3 * t]; const i1 = indices[3 * t + 1]; const i2 = indices[3 * t + 2];
    F.set(normalized(cross(sub3(positions, 3 * i1, positions, 3 * i0), sub3(positions, 3 * i2, positions, 3 * i0))), 3 * t);
  }
  return F;
}

// FUN_005ae1e0 — silhouette edges for an object-space light position L ([x, y, z]).
// Returns Uint16Array [a0, b0, a1, b1, …].
export function silhouetteEdges(positions, indices, edges, faces, L) {
  const tri = Math.floor(indices.length / 3);
  const facing = new Uint8Array(tri);
  for (let t = 0; t < tri; t++) {
    const p = 3 * indices[3 * t];
    const d = [f(positions[p] - L[0]), f(positions[p + 1] - L[1]), f(positions[p + 2] - L[2])];
    let s = 0;
    s = f(f(faces[3 * t] * d[0]) + s); s = f(f(faces[3 * t + 1] * d[1]) + s); s = f(f(faces[3 * t + 2] * d[2]) + s);
    facing[t] = s > 0 ? 1 : 0;
  }
  const out = [];
  for (let k = 0; k < edges.length; k += 4) {
    const a = edges[k]; const b = edges[k + 1]; const t1 = edges[k + 2]; const t2 = edges[k + 3];
    if (t2 === -1 || facing[t1] === facing[t2]) continue;
    if (facing[t1] === 0) out.push(b, a); else out.push(a, b);
  }
  return Uint16Array.from(out);
}

// The static part: { vertices (2N float4), positionCount, edges, faces, positions, indices }.
// positions: the upload's position array (unwelded for a surface with texIndices);
// sourcePositions/indices: the surface's own positions and position indices (what the
// edge list, face normals and silhouette use).
// EVIDENCE: push-the-tempo.engine-generators [PROVEN]
export function buildShadowVolume({ positions, positionCount, sourcePositions, indices }) {
  const N = positionCount;
  if (!(N < 65536)) throw new Error('m_caster.getSurface()->getNumVertices() < 65536 (N3D_ShadowVolume.cpp:0x72)');
  // When the upload array is SHORTER than N (an unweld that dropped an unused position,
  // e.g. TestMesh/Hedra02: 29862 < 29863) the loop reads past its end: heap memory,
  // UNKNOWN. Those floats are flagged and left 0 (PLACEHOLDER).
  const have = Math.floor(positions.length / 3);
  const vertices = new Float32Array(2 * N * 4);
  const unknown = new Uint8Array(vertices.length);
  let o = 0;
  for (let pass = 0; pass < 2; pass++) {
    const w = f(1 - pass);
    for (let i = 0; i < N; i++) {
      if (i < have) { vertices[o] = positions[3 * i]; vertices[o + 1] = positions[3 * i + 1]; vertices[o + 2] = positions[3 * i + 2]; } else unknown.fill(1, o, o + 3);
      vertices[o + 3] = w; o += 4;
    }
  }
  const src = sourcePositions ?? positions;
  return {
    vertices, strideFloats: 4, vertexCount: 2 * N, unknown, decl: DECL_SHADOW, positionCount: N,
    edges: shadowEdges(indices), faces: faceNormals(src, indices), sourcePositions: src, surfaceIndices: indices,
  };
}

// The index list for one object-space light position (FUN_005ae1e0 + FUN_005b61c0).
export function shadowIndices(volume, osLight) {
  const N = volume.positionCount;
  const E = silhouetteEdges(volume.sourcePositions, volume.surfaceIndices, volume.edges, volume.faces, osLight);
  const out = new Uint16Array(3 * E.length);
  for (let k = 0, j = 0; k < E.length; k += 2) {
    const a = E[k]; const b = E[k + 1];
    out[j++] = a; out[j++] = b; out[j++] = (b + N) & 0xffff;
    out[j++] = a; out[j++] = (b + N) & 0xffff; out[j++] = (a + N) & 0xffff;
  }
  return out;
}

// Convenience: from a parseSurf() result and its buildSurface() result.
export function shadowVolumeOf(surf, built) {
  const N = surf.positions.length / 3;
  let positions = surf.positions;
  if (surf.texIndices) {                      // upload positions are the unwelded ones
    positions = new Float32Array(3 * built.vertexCount);
    for (let v = 0; v < built.vertexCount; v++) positions.set(built.vertices.subarray(v * built.strideFloats, v * built.strideFloats + 3), 3 * v);
  }
  return buildShadowVolume({ positions, positionCount: N, sourcePositions: surf.positions, indices: surf.indices });
}
