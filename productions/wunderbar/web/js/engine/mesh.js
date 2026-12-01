// mesh.js — Noir3D::TriangleList: vertex streams, the engine's "prepare" step, and upload.
//
// Sources: work/re/specs/renderer.md §5 and effects-b.md §1. Each function names its
// original. All arithmetic is float32 per operation (see math.js); the normal, UV and
// tangent generators reproduce the original's vertex buffers bit for bit (renderer.md §5.3,
// §5.4 and effects-b.md §9.1 checked them against dumped buffers).
import { f, TWO_PI, normalize, cross } from './math.js';
import { parseSurf } from './surf.js';

export const DECL_MODEL = [                       // OBSERVED: the declaration models are drawn with
  { stream: 0, offset: 0, type: 2, usage: 0, usageIndex: 0 },    // POSITION float3
  { stream: 0, offset: 12, type: 2, usage: 3, usageIndex: 0 },   // NORMAL float3
  { stream: 0, offset: 24, type: 2, usage: 6, usageIndex: 0 },   // TANGENT float3
  { stream: 0, offset: 36, type: 1, usage: 5, usageIndex: 0 },   // TEXCOORD0 float2
];
export const STRIDE_MODEL = 44;

// EVIDENCE: wunderbar.engine-generators [PROVEN]
export class TriangleList {
  constructor(name, vertexCount = 0, triangleCount = 0) {
    this.name = name;
    this.positions = null; this.normals = null; this.tangents = null; this.uvs = null; this.indices = null;
    this.resize(vertexCount, triangleCount);
    this.material = null;             // set by the scene loader or the effect
    this.dirty = true;                // FUN_005ae440(0): re-upload before the next draw
    this.gpu = null;
  }

  resize(vertexCount, triangleCount) {
    this.vertexCount = vertexCount;
    this.triangleCount = triangleCount;
  }

  static fromSurf(name, bytes) {
    const s = parseSurf(bytes);
    const m = new TriangleList(name, s.stream4.length / 3, s.indices.length / 3);
    m.positions = Float32Array.from(s.stream4);
    m.normals = Float32Array.from(s.stream5);
    m.indices = Uint16Array.from(s.indices);
    return m;
  }

  // FUN_00550a10 — per-component min/max of the positions
  bounds() {
    const p = this.positions;
    const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < this.vertexCount; i++) {
      for (let k = 0; k < 3; k++) { const v = p[3 * i + k]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
    }
    return { min, max };
  }

  // FUN_005520d0 — unweighted unit face normals, accumulated, then normalised per vertex
  computeNormals() {
    const P = this.positions; const I = this.indices; const n = this.vertexCount;
    const N = this.normals && this.normals.length === 3 * n ? this.normals : new Float32Array(3 * n);
    N.fill(0);
    const v = (i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
    const tri = Math.floor(I.length / 3);
    for (let t = 0; t < tri; t++) {
      const i0 = I[3 * t]; const i1 = I[3 * t + 1]; const i2 = I[3 * t + 2];
      const p0 = v(i0); const p1 = v(i1); const p2 = v(i2);
      const e1 = [f(p1[0] - p0[0]), f(p1[1] - p0[1]), f(p1[2] - p0[2])];
      const e2 = [f(p2[0] - p0[0]), f(p2[1] - p0[1]), f(p2[2] - p0[2])];
      const fn = normalize(cross(e1, e2));
      for (const i of [i0, i1, i2]) for (let k = 0; k < 3; k++) N[3 * i + k] = f(N[3 * i + k] + fn[k]);
    }
    for (let i = 0; i < n; i++) {
      const r = normalize([N[3 * i], N[3 * i + 1], N[3 * i + 2]]);
      N[3 * i] = r[0]; N[3 * i + 1] = r[1]; N[3 * i + 2] = r[2];
    }
    this.normals = N;
  }

  // FUN_00552990(layer 0, scaleU, scaleV) — cylindrical map about the X axis
  cylindricalUVs(scaleU = 1, scaleV = 1) {
    const P = this.positions; const n = this.vertexCount;
    const { min, max } = this.bounds();
    const width = f(max[0] - min[0]);
    if (!(width > 0)) throw new Error(`${this.name}: cylindrical UVs need a non-zero x extent`);
    const UV = new Float32Array(2 * n);
    for (let i = 0; i < n; i++) {
      UV[2 * i] = f(f(f(P[3 * i] - min[0]) * scaleU) / width);
      const a = f(Math.atan2(P[3 * i + 1], P[3 * i + 2]));
      UV[2 * i + 1] = f(f(scaleV * a) / TWO_PI);
    }
    this.uvs = UV;
  }

  // FUN_005522d0 — per-axis plane-equation tangents, unit per triangle, accumulated
  // unweighted on the POSITION indices, normalised per vertex. No orthogonalisation.
  computeTangents() {
    const P = this.positions; const UV = this.uvs; const I = this.indices; const n = this.vertexCount;
    const T = this.tangents && this.tangents.length === 3 * n ? this.tangents : new Float32Array(3 * n);
    T.fill(0);
    const tri = this.triangleCount;
    for (let t = 0; t < tri; t++) {
      const i0 = I[3 * t]; const i1 = I[3 * t + 1]; const i2 = I[3 * t + 2];
      const du1 = f(UV[2 * i1] - UV[2 * i0]); const dv1 = f(UV[2 * i1 + 1] - UV[2 * i0 + 1]);
      const du2 = f(UV[2 * i2] - UV[2 * i0]); const dv2 = f(UV[2 * i2 + 1] - UV[2 * i0 + 1]);
      const tan = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const c = cross([f(P[3 * i1 + k] - P[3 * i0 + k]), du1, dv1], [f(P[3 * i2 + k] - P[3 * i0 + k]), du2, dv2]);
        tan[k] = Math.abs(c[0]) > 0 ? f(f(-c[1]) / c[0]) : 0;
      }
      const u = normalize(tan);
      for (const i of [i0, i1, i2]) for (let k = 0; k < 3; k++) T[3 * i + k] = f(T[3 * i + k] + u[k]);
    }
    for (let i = 0; i < n; i++) {
      const r = normalize([T[3 * i], T[3 * i + 1], T[3 * i + 2]]);
      T[3 * i] = r[0]; T[3 * i + 1] = r[1]; T[3 * i + 2] = r[2];
    }
    this.tangents = T;
  }

  // FUN_00552050 — order is load-bearing: UVs first, tangents from those UVs
  prepare() {
    if (!this.normals) this.computeNormals();
    if (!this.uvs) this.cylindricalUVs(1, 1);
    if (!this.tangents) this.computeTangents();
    this.dirty = true;
  }

  // interleave into the 44-byte model vertex
  vertexBytes() {
    const n = this.vertexCount;
    const out = new Float32Array(n * 11);
    for (let i = 0; i < n; i++) {
      const o = 11 * i;
      out[o] = this.positions[3 * i]; out[o + 1] = this.positions[3 * i + 1]; out[o + 2] = this.positions[3 * i + 2];
      if (this.normals) { out[o + 3] = this.normals[3 * i]; out[o + 4] = this.normals[3 * i + 1]; out[o + 5] = this.normals[3 * i + 2]; }
      if (this.tangents) { out[o + 6] = this.tangents[3 * i]; out[o + 7] = this.tangents[3 * i + 1]; out[o + 8] = this.tangents[3 * i + 2]; }
      if (this.uvs) { out[o + 9] = this.uvs[2 * i]; out[o + 10] = this.uvs[2 * i + 1]; }
    }
    return new Uint8Array(out.buffer);
  }

  // -> { vb, ib, decl } on the device, re-uploading the vertices when dirty
  upload(device) {
    if (!this.gpu) this.gpu = { decl: device.createVertexDeclaration(DECL_MODEL), vb: null, ib: null, ibCount: -1 };
    if (this.dirty || !this.gpu.vb) {
      if (this.gpu.vb) device.destroyBuffer(this.gpu.vb);
      this.gpu.vb = device.createBuffer(this.vertexBytes());
      this.dirty = false;
    }
    if (!this.gpu.ib || this.gpu.ibCount !== this.indices.length || this.indicesDirty) {
      if (this.gpu.ib) device.destroyBuffer(this.gpu.ib);
      this.gpu.ib = device.createBuffer(this.indices, true);
      this.gpu.ibCount = this.indices.length;
      this.indicesDirty = false;
    }
    return this.gpu;
  }
}

// A surface with an arbitrary vertex layout — overlay quads (POSITION + TEXCOORD0, stride
// 20), particle geometry, anything built by an effect. The owner fills `vertices`
// (Uint8Array of vertexCount * stride bytes) and `indices` (Uint16Array), sets `dirty`
// after changing them, and may set `drawCount` (triangles to draw) / `drawVertices`.
// `matrix` is the surface's own matrix (FUN_005508c0), used when drawn as an overlay.
// `streams` overrides the default single stream 0: [[stream, Uint8Array, stride], ...].
export class Surface {
  constructor(name, decl, stride, vertexCount = 0, triangleCount = 0) {
    this.name = name;
    this.decl = decl;
    this.stride = stride;
    this.vertexCount = vertexCount;
    this.triangleCount = triangleCount;
    this.vertices = new Uint8Array(vertexCount * stride);
    this.indices = new Uint16Array(triangleCount * 3);
    this.material = null;
    this.matrix = null;
    this.dirty = true;
    this.indicesDirty = true;
    this.colorElements = decl.filter((e) => e.type === 4).map((e) => ({ stream: e.stream, offset: e.offset }));
    this.extraStreams = null;
    this.gpu = null;
  }

  upload(device) {
    if (!this.gpu) this.gpu = { decl: device.createVertexDeclaration(this.decl), vb: null, ib: null, stride: this.stride, streams: null };
    if (this.dirty || !this.gpu.vb) {
      for (const [, b] of this.gpu.streams ?? []) if (b && b !== this.gpu.vb) device.destroyBuffer(b);
      if (this.gpu.vb) device.destroyBuffer(this.gpu.vb);
      const make = (stream, bytes, stride) => {
        const copy = new Uint8Array(bytes);
        const swapped = new Set();
        for (const c of this.colorElements) if (c.stream === stream) { swapIn(copy, stride, c.offset); swapped.add(`${c.offset}/${stride}`); }
        const b = device.createBuffer(copy); b.bgraSwapped = swapped; return b;
      };
      this.gpu.vb = make(0, this.vertices, this.stride);
      this.gpu.streams = [[0, this.gpu.vb, this.stride], ...(this.extraStreams ?? []).map(([s, bytes, stride]) => [s, make(s, bytes, stride), stride])];
      this.dirty = false;
    }
    if (this.indicesDirty || !this.gpu.ib) {
      if (this.gpu.ib) device.destroyBuffer(this.gpu.ib);
      this.gpu.ib = device.createBuffer(this.indices, true);
      this.indicesDirty = false;
    }
    return this.gpu;
  }
}

function swapIn(bytes, stride, offset) {
  for (let p = offset; p + 3 < bytes.length; p += stride) { const b = bytes[p]; bytes[p] = bytes[p + 2]; bytes[p + 2] = b; }
}

export const DECL_OVERLAY = [
  { stream: 0, offset: 0, type: 2, usage: 0, usageIndex: 0 },    // POSITION float3
  { stream: 0, offset: 12, type: 1, usage: 5, usageIndex: 0 },   // TEXCOORD0 float2
];

// FUN_00581970(name, hw, hh, uv) — the engine's quad: v0 (-hw,+hh) v1 (+hw,+hh)
// v2 (-hw,-hh) v3 (+hw,-hh), uv (0,0) (1,0) (0,1) (1,1), indices 3,1,0, 2,3,0
// (effects-a.md "Shared building blocks").
export function makeQuad(name, hw, hh) {
  const s = new Surface(name, DECL_OVERLAY, 20, 4, 2);
  const v = new Float32Array(s.vertices.buffer);
  const P = [[-hw, hh, 0, 0, 0], [hw, hh, 0, 1, 0], [-hw, -hh, 0, 0, 1], [hw, -hh, 0, 1, 1]];
  P.forEach((row, i) => row.forEach((x, k) => { v[i * 5 + k] = Math.fround(x); }));
  s.indices.set([3, 1, 0, 2, 3, 0]);
  return s;
}
