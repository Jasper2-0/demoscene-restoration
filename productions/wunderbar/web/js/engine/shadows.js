// shadows.js — Noir3D stencil shadow volumes (renderer.md §6), the stencil technique
// (Renderer+0x130 == 0) that FUN_00588ea0 runs before each light pass while
// Renderer+0x11a ("shadows enabled") is set. In this show only Squidy sets it.
//
// What is reproduced, and from where (renderer.md §6 has the full account):
//   * edge list   FUN_00552ae0 — a hash table of edges keyed by the unordered vertex
//                 pair, bucket count = the surface's INDEX count (+0x134), hash
//                 min·max·4 mod buckets, new edges appended to their bucket; the edge
//                 array is the table walked bucket by bucket.          PROVEN (decompile)
//   * face normals FUN_00552d20 — normalize(cross(p1 − p0, p2 − p0)).   PROVEN (decompile)
//   * silhouette  FUN_00552ea0 — back[t] = 0.0 < dot(n_t, p0_t − L); an edge with two
//                 triangles whose flags differ is emitted (a, b) when back[tri1], else
//                 reversed.                                             PROVEN (decompile)
//     L, the light in object space, is the renderer's osLightPosition (rows of the world
//     matrix dotted with (light, 1) — renderer.md §2.3), OBSERVED: with it the hash order
//     and this test reproduce all 1682 silhouette edges of g128 draw #2 in order; with the
//     true inverse only 4 of 1670 agree. The code that computes it (Light FUN_005b1c30 →
//     FUN_00636470, ShadowVolume) was NOT READ.
//   * volume      2N float4 positions: (p, 1) for every vertex, then (p, 0); per silhouette
//                 edge (a, b) the triangles (a, b, b+N) (a, b+N, a+N); one stream (2),
//                 declaration { stream 2, FLOAT4, POSITION }. Caps: none drawn.
//                 OBSERVED (g128 draw #2 buffers and declaration 0625C2F8); the builder in
//                 N3D_ShadowVolume.cpp was NOT READ.
//   * pass        "StencilShadow" FUN_0058de70 (fields PROVEN, renderer.md §6), colour
//                 write 0xffffffff (58deaa), extrusionFactor = Renderer+0x168 =
//                 0x51ba43b7 (ctor 0x588120). STENCILENABLE is NOT set by any of this:
//                 the g128 stream never writes STENCILENABLE = 1, so in the original the
//                 volume is drawn additively into the colour buffer with stencil off.
import { f, dot, sub, cross, normalize } from './math.js';
import { PASSES } from './renderer.js';

const DECL_SHADOW = [{ stream: 2, offset: 0, type: 3, usage: 0, usageIndex: 0 }];   // FLOAT4 POSITION
const EXTRUSION = new Float32Array(new Uint32Array([0x51ba43b7]).buffer)[0];      // Renderer+0x168

// FUN_00552d20 + FUN_00552ae0 — on the mesh, once (Squidy's constructor)
export function prepareShadowEdges(mesh) {
  const P = mesh.positions; const I = mesh.indices; const T = mesh.triangleCount;
  const p = (i) => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
  const normals = new Array(T);
  for (let t = 0; t < T; t++) {
    const p0 = p(I[3 * t]);
    normals[t] = normalize(cross(sub(p(I[3 * t + 1]), p0), sub(p(I[3 * t + 2]), p0)));
  }
  const nb = I.length;                                         // +0x134, the index count
  const buckets = Array.from({ length: nb }, () => []);
  for (let t = 0; t < T; t++) {
    for (const [a, b] of [[I[3 * t], I[3 * t + 1]], [I[3 * t + 1], I[3 * t + 2]], [I[3 * t + 2], I[3 * t]]]) {
      const lo = Math.min(a, b); const hi = Math.max(a, b);
      const bucket = buckets[((lo * hi * 4) >>> 0) % nb];
      const hit = bucket.find((r) => (r.a === b && r.b === a) || (r.a === a && r.b === b));   // FUN_00556870
      if (hit) hit.t2 = t; else bucket.push({ a, b, t1: t, t2: -1 });
    }
  }
  mesh.shadow = { normals, edges: buckets.flat() };
}

// FUN_00552ea0 — silhouette edges for an object-space light position
export function silhouette(mesh, L) {
  const { normals, edges } = mesh.shadow;
  const P = mesh.positions; const I = mesh.indices;
  const back = normals.map((n, t) => { const i = I[3 * t]; return f(0) < dot(n, sub([P[3 * i], P[3 * i + 1], P[3 * i + 2]], L)); });
  const out = [];
  for (const e of edges) if (e.t2 !== -1 && back[e.t1] !== back[e.t2]) out.push(back[e.t1] ? [e.a, e.b] : [e.b, e.a]);
  return out;
}

export function volumeGeometry(mesh, L) {
  const N = mesh.vertexCount; const P = mesh.positions;
  const v = new Float32Array(8 * N);
  for (let i = 0; i < N; i++) {
    v.set([P[3 * i], P[3 * i + 1], P[3 * i + 2], 1], 4 * i);
    v.set([P[3 * i], P[3 * i + 1], P[3 * i + 2], 0], 4 * (N + i));
  }
  const sil = silhouette(mesh, L);
  const idx = new Uint16Array(6 * sil.length);
  sil.forEach(([a, b], k) => idx.set([a, b, b + N, a, b + N, a + N], 6 * k));
  return { vertices: new Uint8Array(v.buffer), indices: idx, prims: 2 * sil.length, numVertices: 2 * N };
}

// install the hook FUN_00588ea0 calls; `lightIndex` > 0 clears the stencil first (0x58d580)
// EVIDENCE: wunderbar.engine [PROVEN]
export function installShadows(renderer) {
  if (renderer.shadowPass) return;
  const device = renderer.device;
  renderer.shadowPass = (light, models, lightPassesThisFrame) => {
    // 0x588ea0: the stencil is cleared (0x58d580) only when counter(3) > 0 — a light pass
    // has already been drawn in this FRAME, in any scene (Renderer+0xd0, reset per frame).
    if (lightPassesThisFrame > 0) device.clear(4, 0, 1, 0);
    renderer.passId = 1;                                       // FUN_0058de70
    renderer.applyPass(PASSES.StencilShadow);
    renderer.vars.extrusionFactor = EXTRUSION;                 // 0x58f690 with Renderer+0x168
    renderer.lightVars(light);
    // the casters, in the light's interaction-list order (PointLight.findInteractions, FUN_005b1c70)
    for (const mdl of light.interactions ?? []) {
      if (!mdl.surface?.shadow) continue;
      renderer.setWorld(mdl.world);
      renderer.transformVars();
      const L = renderer.vars.osLightPosition.slice(0, 3);
      const g = volumeGeometry(mdl.surface, L);
      if (!g.prims) continue;
      // FUN_005895e0 on the side sub-surface: setMaterial in pass 1 = the shadow shader
      renderer.setShader(renderer.program('Shadow'));
      renderer.materialVars(mdl.surface.material ?? renderer.defaultMaterial);
      renderer.transformVars();
      renderer.uploadVars();
      const gpu = mdl.surface.shadowGpu ??= { decl: device.createVertexDeclaration(DECL_SHADOW), vb: null, ib: null };
      if (gpu.vb) device.destroyBuffer(gpu.vb);
      if (gpu.ib) device.destroyBuffer(gpu.ib);
      gpu.vb = device.createBuffer(g.vertices);
      gpu.ib = device.createBuffer(g.indices, true);
      device.setVertexDeclaration(gpu.decl);
      device.setStreamSource(2, gpu.vb, 0, 16);
      device.setIndices(gpu.ib, 2);
      device.drawIndexedPrimitive(4, 0, 0, g.numVertices, 0, g.prims);
    }
  };
}
