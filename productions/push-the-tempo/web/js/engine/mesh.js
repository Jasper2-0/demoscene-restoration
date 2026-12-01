// mesh.js — how Noir3D 1.0 (Jul 2004) turns a scene mesh (.surf + its <SURFACE> XML
// element) into the vertex buffer and index buffer it draws. Recovered from
// ptt.unpacked.exe; the algorithm, VAs and asm quotes are in work/re/mesh.md, and
// work/verify/mesh-vs-oracle.mjs compares the result with the original's own dumped
// buffers.
//
// THE PIPELINE (each step names its original):
//   1. Surface::read FUN_00546d00 — loads indices, texIndices (v5) and positions ONLY.
//      The file's normals (tag 5) and texcoords (tag 0xA) are never read.
//   2. Surface XML FUN_005468e0 — BOUNDBOX -> the surface's box at +0x138.
//   3. TriangleList::prepare FUN_005acf10 (vtable +0x30), at model load:
//        a. FUN_005ae410  box.extend(p) for every position (box starts as the XML box)
//        b. FUN_005acfb0  normals    (no normals were loaded)
//        c. FUN_005adbd0  texcoords, cylindrical about X, (layer 0, 1.0, 1.0)
//        d. FUN_005ad280  tangents, UVs looked up through texIndices when present
//   4. RendererD3D upload FUN_005c2b10 (vtable +0x58): when the surface has texIndices,
//      unweld (p, t) pairs into new vertices, then interleave
//      POSITION · NORMAL · TANGENT · TEXCOORD0 into one 44-byte static stream.
//
// ARITHMETIC: x87 at 24-bit precision (device created without FPU_PRESERVE), so every
// + − × ÷ √ is rounded to float32 in the original's operand order. atan2 goes through the
// CRT (FUN_005f24e0, double) and is rounded when stored (`fst dword`).
//
// UNKNOWN VALUES. In the shipped v5 files every texIndex that differs from its position
// index is >= the number of positions (the seam copies). The engine generated the UV
// array with one entry PER POSITION (FUN_00545fb0 sizes it by +0x12c), so those texIndices
// read past the end of that array — in the tangent loop (FUN_005ad280) and when the
// unwelded vertex's UV is copied (FUN_005c2b10 @ 0x5c3606). What lies there is heap
// memory: not recoverable from the artifact. Such values are flagged in `unknown` (per
// float of the vertex stream) and filled with PLACEHOLDER values: UV (0, 0) for the
// out-of-range lookup, and whatever tangent follows from that. Nothing flagged may be
// presented as authentic.
const f = Math.fround;

export const STRIDE_FLOATS = 11;
export const STRIDE_BYTES = 44;
// the declaration the mesh draws use (recorded, e.g. g8 decl 00814400)
export const DECL_MESH = [
  { stream: 0, offset: 0, type: 2, usage: 0, usageIndex: 0 },    // POSITION float3
  { stream: 0, offset: 12, type: 2, usage: 3, usageIndex: 0 },   // NORMAL float3
  { stream: 0, offset: 24, type: 2, usage: 6, usageIndex: 0 },   // TANGENT float3
  { stream: 0, offset: 36, type: 1, usage: 5, usageIndex: 0 },   // TEXCOORD0 float2
];

// ---- Vector3 helpers, each the original's operation order ---------------------------
// FUN_0051e880 this -= v
export const sub3 = (A, a, B, b) => [f(A[a] - B[b]), f(A[a + 1] - B[b + 1]), f(A[a + 2] - B[b + 2])];
// FUN_00577af0 cross(this, v): x = this.y*v.z - this.z*v.y ... (fsubr: first product − second)
export const cross = (a, b) => [
  f(f(a[1] * b[2]) - f(a[2] * b[1])),
  f(f(a[2] * b[0]) - f(a[0] * b[2])),
  f(f(a[0] * b[1]) - f(a[1] * b[0])),
];
// FUN_0051e810 squared length: s = 0; s = x² + s; s = y² + s; s = z² + s
// FUN_0051a1f0 length = CRT sqrt (0x5ead24) of it, stored as float
// FUN_0055cdb0 normalise IN PLACE: inv = 1 / length (fdivr [1.0]); v[i] = inv * v[i].
//   NO zero-length guard: a zero vector becomes NaN (1/0 = inf, inf*0 = NaN), as here.
function normalizeAt(V, o) {
  let s = 0;
  s = f(f(V[o] * V[o]) + s);
  s = f(f(V[o + 1] * V[o + 1]) + s);
  s = f(f(V[o + 2] * V[o + 2]) + s);
  const inv = f(1 / f(Math.sqrt(s)));
  V[o] = f(inv * V[o]); V[o + 1] = f(inv * V[o + 1]); V[o + 2] = f(inv * V[o + 2]);
}
export const normalized = (v) => { const a = Float32Array.from(v); normalizeAt(a, 0); return a; };
// FUN_0055ce20 this += v
const addAt = (V, o, v) => { V[o] = f(V[o] + v[0]); V[o + 1] = f(V[o + 1] + v[1]); V[o + 2] = f(V[o + 2] + v[2]); };

// <SURFACE> element attributes the mesh build needs, from the scene XML text.
// Returns { boundBox: { min: [x,y,z], max: [x,y,z] } } as float32 (the engine stores the
// parsed attribute in a float member).
export function surfaceAttrsFromXml(xml, nodeName) {
  const node = new RegExp(`<NODE NAME="${nodeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" TYPE="model"[^>]*>([\\s\\S]*?)</NODE>`).exec(xml);
  if (!node) throw new Error(`no <NODE NAME="${nodeName}" TYPE="model">`);
  const box = /<BOUNDBOX>\s*<MIN X="([^"]+)" Y="([^"]+)" Z="([^"]+)"\/>\s*<MAX X="([^"]+)" Y="([^"]+)" Z="([^"]+)"\/>/.exec(node[1]);
  if (!box) throw new Error(`${nodeName}: no <BOUNDBOX><MIN/><MAX/>`);
  const v = box.slice(1).map((s) => f(Number(s)));
  if (v.some((x) => !Number.isFinite(x))) throw new Error(`${nodeName}: BOUNDBOX is not numeric`);
  return { boundBox: { min: v.slice(0, 3), max: v.slice(3, 6) } };
}

// FUN_005acfb0 — face normals: e1 = p[i1] − p[i0], e2 = p[i2] − p[i0], n = normalise(
// cross(e1, e2)), added to all three corners (unweighted); then each vertex normalised.
// Loop bound: index count / 3 (+0x134 / 3).
function computeNormals(P, I, nPos) {
  const N = new Float32Array(3 * nPos);              // memset 0 (call 0x5ec660)
  const tri = Math.floor(I.length / 3);
  for (let t = 0; t < tri; t++) {
    const i0 = I[3 * t]; const i1 = I[3 * t + 1]; const i2 = I[3 * t + 2];
    const n = normalized(cross(sub3(P, 3 * i1, P, 3 * i0), sub3(P, 3 * i2, P, 3 * i0)));
    addAt(N, 3 * i0, n); addAt(N, 3 * i1, n); addAt(N, 3 * i2, n);
  }
  for (let i = 0; i < nPos; i++) normalizeAt(N, 3 * i);
  return N;
}

// FUN_005ae410 + FUN_0059c4b0 — box.extend(p): max = (p <= max ? max : p) [0x59d080],
// min = (p < min ? p : min) [0x59d0b0], per axis; the box starts as the XML's BOUNDBOX.
function extendedBox(P, nPos, boundBox) {
  const min = Float32Array.from(boundBox.min); const max = Float32Array.from(boundBox.max);
  for (let i = 0; i < nPos; i++) {
    for (let k = 0; k < 3; k++) {
      const p = P[3 * i + k];
      max[k] = p <= max[k] ? max[k] : p;
      min[k] = p < min[k] ? p : min[k];
    }
  }
  return { min, max };
}

// FUN_005adbd0(layer 0, scaleU 1.0, scaleV 1.0) — one UV per POSITION:
//   width = box.max.x − box.min.x (FUN_005aed60, fsubr); assert width > 0
//   u = ((p.x − min.x) * scaleU) / width
//   v = (scaleV * atan2(p.y, p.z)) / (2.0 * PI)      [0x6ea57c = 2.0, 0x6f1e08 = PI]
function cylindricalUVs(P, nPos, box, scaleU = f(1), scaleV = f(1)) {
  const width = f(box.max[0] - box.min[0]);
  if (!(width > 0)) throw new Error('width > 0.0f (N3D_TriangleList.cpp:0x114)');
  const twoPi = f(f(2) * f(Math.PI));
  const UV = new Float32Array(2 * nPos);
  for (let i = 0; i < nPos; i++) {
    UV[2 * i] = f(f(f(P[3 * i] - box.min[0]) * scaleU) / width);
    const a = f(Math.atan2(P[3 * i + 1], P[3 * i + 2]));
    UV[2 * i + 1] = f(f(scaleV * a) / twoPi);
  }
  return UV;
}

// FUN_005ad280 — tangents. Positions through the position indices, UVs through the
// texIndices when the surface has a non-empty texIndices list (else the position
// indices). For each axis k: c = cross((dPk1, du1, dv1), (dPk2, du2, dv2)) with
// d·1 = corner1 − corner0, d·2 = corner2 − corner0; tangent[k] = |c.x| > 0 ? −c.y / c.x
// : 0. The tangent is normalised (no guard), added to the three POSITION corners, and
// every position's sum is normalised at the end (no guard). Loop bound: +0x17c, which
// FUN_005ae4f0 sets to index count / 3.
// Returns { T, unknownT } — unknownT[p] is 1 when a UV read past the UV array fed p.
export function computeTangents(P, UV, I, UI, nPos) {
  const T = new Float32Array(3 * nPos);              // memset 0
  const unknownT = new Uint8Array(nPos);
  const tri = Math.floor(I.length / 3);
  const uv = (t, c) => (t < nPos ? UV[2 * t + c] : 0);   // PLACEHOLDER past the array
  for (let t = 0; t < tri; t++) {
    const i0 = I[3 * t]; const i1 = I[3 * t + 1]; const i2 = I[3 * t + 2];
    const t0 = UI[3 * t]; const t1 = UI[3 * t + 1]; const t2 = UI[3 * t + 2];
    const du1 = f(uv(t1, 0) - uv(t0, 0)); const dv1 = f(uv(t1, 1) - uv(t0, 1));
    const du2 = f(uv(t2, 0) - uv(t0, 0)); const dv2 = f(uv(t2, 1) - uv(t0, 1));
    const tan = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const c = cross([f(P[3 * i1 + k] - P[3 * i0 + k]), du1, dv1], [f(P[3 * i2 + k] - P[3 * i0 + k]), du2, dv2]);
      tan[k] = Math.abs(c[0]) > 0 ? f(f(-c[1]) / c[0]) : 0;
    }
    const u = normalized(tan);
    addAt(T, 3 * i0, u); addAt(T, 3 * i1, u); addAt(T, 3 * i2, u);
    if (t0 >= nPos || t1 >= nPos || t2 >= nPos) { unknownT[i0] = 1; unknownT[i1] = 1; unknownT[i2] = 1; }
  }
  for (let i = 0; i < nPos; i++) normalizeAt(T, 3 * i);
  return { T, unknownT };
}

// FUN_005c2b10, texIndices branch (0x5c2e20..0x5c3789) — the unweld.
//   bucket[p] = linked list; for i = 0 .. indexCount−1: node{tex: texIndices[i], i} is
//   PREPENDED to bucket[indices[i]] (so a bucket lists its corners latest-first).
//   n = 0; for p ascending, for each node still in bucket[p] (list order): newIndex[node.i]
//   = n, and every LATER node of that bucket with the same tex also gets n and is removed;
//   n++. Then for p ascending, for each remaining node (same order): vertex n copies
//   position[p], normal[p], tangent[p], texcoord[node.tex]. New indices are u16.
// Returns { map: Int32Array of [p, tex] per new vertex, indices: Uint16Array }.
function unweld(I, TI, nPos) {
  const occ = Array.from({ length: nPos }, () => []);
  for (let i = 0; i < I.length; i++) occ[I[i]].push(i);
  const newIndex = new Uint16Array(I.length);
  const map = [];
  let n = 0;
  for (let p = 0; p < nPos; p++) {
    const seen = new Map();
    const list = occ[p];
    for (let j = list.length - 1; j >= 0; j--) {       // prepended: latest corner first
      const i = list[j]; const t = TI[i];
      let v = seen.get(t);
      if (v === undefined) { v = n++; seen.set(t, v); map.push(p, t); }
      newIndex[i] = v & 0xffff;
    }
  }
  return { map: Int32Array.from(map), indices: newIndex };
}

// The 52-byte form: the mesh declaration plus two blend-weight layers.
export const DECL_MESH_BLEND = [
  ...DECL_MESH,
  { stream: 0, offset: 44, type: 0, usage: 1, usageIndex: 0 },   // BLENDWEIGHT0 float1
  { stream: 0, offset: 48, type: 0, usage: 1, usageIndex: 1 },   // BLENDWEIGHT1 float1
];

// FUN_00507140(surface, &centre, 0.01f) — called at Load by the EnormBot, IetsMinderBot
// and Spikes effects (0x509fc0, 0x510213, 0x511f3f), each with centre = Vector3(0, 0, 0)
// (`push 0 ×3; call ->51a0c0` just before) and a third argument 0x3c23d70a that the
// function never reads. It creates blend-weight layers 0 and 1 (FUN_00546120, sized by
// the POSITION count +0x12c) and for every position p:
//   d = p − centre                       (FUN_0051a280)
//   w = length(d)                        (FUN_0051a1f0: CRT sqrt of ((0 + x²) + y²) + z²)
//   w = w * 0.005f                       (fmul [0x6ea320] = 0x3ba3d70a)
//   w = w − 0.3f                         (fsub [0x6ea31c] = 0x3e99999a)
//   if !(w <= 1) w = 1                   (fcomp [1.0]; test ah,0x41; jne)
//   if (w < 0)   w = 0                   (fcomp [0.0]; test ah,5; jp)  — NaN stays NaN
//   weight0[p] = 1 − w; weight1[p] = w   (fld [1.0]; fsub w)
// The upload copies weights by POSITION (507320(p) at 0x5c3661), like normals.
function blendWeights(P, nPos) {
  const W = new Float32Array(2 * nPos);
  const k = f(0.005); const c = f(0.3);
  for (let i = 0; i < nPos; i++) {
    let s = 0;
    for (let a = 0; a < 3; a++) { const d = f(P[3 * i + a] - 0); s = f(f(d * d) + s); }
    let w = f(Math.sqrt(s));
    w = f(w * k);
    w = f(w - c);
    if (!(w <= 1) && !Number.isNaN(w)) w = 1;
    if (w < 0) w = 0;
    W[2 * i] = f(1 - w); W[2 * i + 1] = w;
  }
  return W;
}

// surf: parseSurf() result. attrs: surfaceAttrsFromXml() result (the BOUNDBOX is part of
// the UV computation, so it is required). opts.blendWeights: also produce the two
// FUN_00507140 weights (the 52-byte vertex, DECL_MESH_BLEND) — the effects that call it
// say when.
// Returns { vertices: Float32Array (strideFloats per vertex), strideFloats (11 or 13),
//           indices: Uint16Array, vertexCount, unknown: Uint8Array (1 per float) }.
// EVIDENCE: push-the-tempo.engine-generators [PROVEN]
export function buildSurface(surf, attrs, opts = {}) {
  if (!attrs?.boundBox) throw new Error('buildSurface needs the <SURFACE> BOUNDBOX (surfaceAttrsFromXml)');
  const P = surf.positions; const I = surf.indices; const nPos = P.length / 3;
  for (let i = 0; i < I.length; i++) if (I[i] >= nPos) throw new Error(`index ${I[i]} at ${i} >= ${nPos} positions`);
  const hasTexIndices = surf.texIndices !== null;           // FUN_00545780: tag 2 was present
  const UI = hasTexIndices && surf.texIndices.length > 0 ? surf.texIndices : I;
  const box = extendedBox(P, nPos, attrs.boundBox);
  const N = computeNormals(P, I, nPos);
  const UV = cylindricalUVs(P, nPos, box);
  const { T, unknownT } = computeTangents(P, UV, I, UI, nPos);

  let map; let indices;
  if (hasTexIndices) {
    // an empty texIndices list is first replaced by a copy of the indices (0x5c2e3d..0x5c2e57)
    ({ map, indices } = unweld(I, UI, nPos));
  } else {
    map = new Int32Array(2 * nPos);
    for (let p = 0; p < nPos; p++) { map[2 * p] = p; map[2 * p + 1] = p; }
    indices = Uint16Array.from(I);
  }
  const vertexCount = map.length / 2;
  const W = opts.blendWeights ? blendWeights(P, nPos) : null;
  const sf = W ? STRIDE_FLOATS + 2 : STRIDE_FLOATS;
  const vertices = new Float32Array(vertexCount * sf);
  const unknown = new Uint8Array(vertices.length);
  for (let v = 0; v < vertexCount; v++) {
    const p = map[2 * v]; const t = map[2 * v + 1]; const o = v * sf;
    if (W) { vertices[o + 11] = W[2 * p]; vertices[o + 12] = W[2 * p + 1]; }
    vertices[o] = P[3 * p]; vertices[o + 1] = P[3 * p + 1]; vertices[o + 2] = P[3 * p + 2];
    vertices[o + 3] = N[3 * p]; vertices[o + 4] = N[3 * p + 1]; vertices[o + 5] = N[3 * p + 2];
    vertices[o + 6] = T[3 * p]; vertices[o + 7] = T[3 * p + 1]; vertices[o + 8] = T[3 * p + 2];
    if (unknownT[p]) unknown.fill(1, o + 6, o + 9);
    if (t < nPos) { vertices[o + 9] = UV[2 * t]; vertices[o + 10] = UV[2 * t + 1]; } else unknown.fill(1, o + 9, o + 11);
  }
  return { vertices, strideFloats: sf, indices, vertexCount, unknown };
}
