// remaster-spheres.js — REMASTER ONLY (`?remaster`, mgl.meshDetail > 1): EXP spheres drawn finer.
//
// WHAT. Installed as ExpSceneRenderer.refineDraw on every scene renderer. For a mesh that IS a
// sphere — every vertex at one radius about a fitted centre, closed, and no two adjacent faces
// folded more than 60° — each drawn triangle is split k×k (k = mgl.meshDetail) and the new
// points are pushed onto that sphere. In the show that is freak.exp's 54 geospheres (52 × 42
// vertices, 2 × 92). Every other mesh returns null and draws exactly as recorded.
//
// WHAT IS KEPT (decided 2026-12-04 with the maintainer):
//   - Lines are design elements and are never refined: 0x41b490's vertex-normal streaks (kurwa2,
//     kurwa, freak) are drawn by ExpSceneRenderer._normalLines from the ORIGINAL vertices and do
//     not pass through this hook, so each sphere keeps its 42 / 92 streaks. kurwa's and scene6's
//     cylinders and nowheretorun's boxes are not spheres and are left alone.
//   - The shading keeps the original's scale: the CPU-lit colours (0x41b8c0, one per original
//     corner) are interpolated across the ORIGINAL triangle — what GL's Gouraud interpolation
//     already did there — and so are the texgen normals and texcoords (normals re-normalised,
//     so the sphere map follows the rounder surface). Original corners keep their exact values.
//   - Same shape, smoother: only positions move, and only onto the mesh's own sphere.
//
// Never active at detail 1: the hook returns null and ExpSceneRenderer issues the very same
// drawElements call — remaster-inert holds that bit for bit.

const SPHERE_MAX_TURN_COS = Math.cos(60 * Math.PI / 180);
const ROUND = 1e-4;   // relative radius spread below which the vertices are "on one sphere"

/** The mesh's sphere { centre, radius }, or null if it is not one (see the header). */
export function meshSphere(mesh) {
  const p = mesh.positions, V = mesh.vertexCount, F = mesh.faceCount, idx = mesh.indices;
  if (V < 12) return null;
  // algebraic least-squares sphere: |x|² = 2c·x + d
  const M = Array.from({ length: 4 }, () => [0, 0, 0, 0]), r = [0, 0, 0, 0];
  for (let i = 0; i < V; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
    const row = [2 * x, 2 * y, 2 * z, 1], rhs = x * x + y * y + z * z;
    for (let a = 0; a < 4; a++) { r[a] += row[a] * rhs; for (let b = 0; b < 4; b++) M[a][b] += row[a] * row[b]; }
  }
  const sol = solve4(M, r);
  if (!sol) return null;
  const centre = sol.slice(0, 3);
  let rMin = Infinity, rMax = 0;
  for (let i = 0; i < V; i++) {
    const d = Math.hypot(p[i * 3] - centre[0], p[i * 3 + 1] - centre[1], p[i * 3 + 2] - centre[2]);
    rMin = Math.min(rMin, d); rMax = Math.max(rMax, d);
  }
  if (!(rMax > 0) || (rMax - rMin) / rMax > ROUND) return null;
  // closed, and gently folded
  const normals = [];
  for (let f = 0; f < F; f++) {
    const a = idx[f * 3] * 3, b = idx[f * 3 + 1] * 3, c = idx[f * 3 + 2] * 3;
    const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n); if (!(l > 0)) return null;
    normals.push(n.map((x) => x / l));
  }
  const edges = new Map();
  for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
    const a = idx[f * 3 + j], b = idx[f * 3 + (j + 1) % 3], key = a < b ? a * V + b : b * V + a;
    (edges.get(key) ?? edges.set(key, []).get(key)).push(f);
  }
  for (const faces of edges.values()) {
    if (faces.length !== 2) return null;
    const [m, n] = [normals[faces[0]], normals[faces[1]]];
    if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < SPHERE_MAX_TURN_COS) return null;
  }
  return { centre, radius: (rMin + rMax) / 2 };
}

function solve4(M, r) {
  const n = 4, A = M.map((row, i) => [...row, r[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
    if (Math.abs(A[piv][c]) < 1e-12) return null;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let i = c + 1; i < n; i++) { const f = A[i][c] / A[c][c]; for (let j = c; j <= n; j++) A[i][j] -= f * A[c][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let v = A[i][n]; for (let j = i + 1; j < n; j++) v -= A[i][j] * x[j]; x[i] = v / A[i][i]; }
  return x;
}

/** Barycentric grid of one triangle split k×k: weights (3 per sub-corner) and, per sub-corner,
 *  which original corner it IS (0–2), or −1. Same order and winding as the first version. */
function splitPattern(k) {
  const pts = [];
  const pt = (a, b) => [(k - a - b) / k, a / k, b / k];
  for (let b = 0; b < k; b++) for (let a = 0; a + b < k; a++) {
    pts.push(pt(a, b), pt(a + 1, b), pt(a, b + 1));                                  // same winding
    if (a + b < k - 1) pts.push(pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1));
  }
  const w = new Float64Array(pts.length * 3), exact = new Int8Array(pts.length);
  pts.forEach((p, i) => { w.set(p, i * 3); exact[i] = p.indexOf(1); });
  return { w, exact, count: pts.length };
}

/**
 * dst[o] = Σ_j w_j · src[v_j] per sub-corner, `size` wide; an original corner copies exactly.
 * The same expression, in the same order, as the first (closure-per-vertex) version.
 */
function interpolate(src, size, indices, pattern, dst) {
  const { w, exact, count } = pattern, tris = indices.length / 3;
  let o = 0;
  for (let t = 0; t < tris; t++) {
    const v0 = indices[t * 3] * size, v1 = indices[t * 3 + 1] * size, v2 = indices[t * 3 + 2] * size;
    for (let p = 0; p < count; p++, o += size) {
      const x = exact[p];
      if (x >= 0) {
        const s = x === 0 ? v0 : x === 1 ? v1 : v2;
        for (let e = 0; e < size; e++) dst[o + e] = src[s + e];
        continue;
      }
      const w0 = w[p * 3], w1 = w[p * 3 + 1], w2 = w[p * 3 + 2];
      for (let e = 0; e < size; e++) dst[o + e] = w0 * src[v0 + e] + w1 * src[v1 + e] + w2 * src[v2 + e];
    }
  }
}

/**
 * ExpSceneRenderer.refineDraw for one scene. `drawArgs` is the renderer's drawElements argument
 * list: [positions, uvs, indices, colors, normals, mode, uvs1], positions in MODEL space.
 *
 * PERFORMANCE (2026-12-04, bench-remaster.mjs): the first version re-interpolated every attribute
 * of all 54 spheres every frame through per-vertex closures — ~9 ms of a 1920 freak frame. Only
 * the CPU-lit colours change per frame. Positions and normals are cached per source array (the
 * renderer replaces, never rewrites, both); texcoords are compared by CONTENT, because
 * geometry.environmentTexcoords is rewritten in place. Same values as before, bit for bit.
 */
export function createSphereRefiner(scene, mgl) {
  const spheres = scene.meshes.map(meshSphere);
  const patterns = new Map(), scratch = new Map();
  // what it actually did — read by remaster-native's DETAIL check, so a refiner that never ran
  // (or always returned null) fails there rather than passing on a flag
  const stats = { spheres: spheres.filter(Boolean).length, refinedDraws: 0, refinedCorners: 0 };
  const sameContent = (a, copy) => {
    if (!copy || a.length !== copy.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== copy[i]) return false;
    return true;
  };
  const refine = (index, mesh, drawArgs) => {
    const k = mgl.meshDetail ?? 1;
    const sphere = spheres[index];
    if (k <= 1 || !sphere) return null;
    const [positions, uvs, indices, colors, normals, mode, uvs1] = drawArgs;
    if (mode !== null && mode !== undefined) return null;
    const vertexCount = positions.length / 3;
    // every attribute must be per vertex of `positions`, or this is not the layout we expect
    if ((uvs && uvs.length !== vertexCount * 2) || (uvs1 && uvs1.length !== vertexCount * 2)
        || (colors && colors.length !== vertexCount * 4) || (normals && normals.length !== vertexCount * 3)) return null;

    const pattern = patterns.get(k) ?? patterns.set(k, splitPattern(k)).get(k);
    const n = (indices.length / 3) * pattern.count;
    const key = `${index}|${k}|${n}`;
    let out = scratch.get(key);
    if (!out) {
      out = {
        positions: new Float32Array(n * 3), uvs: null, uvs1: null, colors: null, normals: null,
        indices: Uint32Array.from({ length: n }, (_, i) => i),
      };
      scratch.set(key, out);
    }
    // positions: interpolated, then onto the mesh's own sphere — once per source array
    if (out.positionSource !== positions || out.indexSource !== indices) {
      interpolate(positions, 3, indices, pattern, out.positions);
      const { centre: c, radius: R } = sphere, P = out.positions, { exact, count } = pattern;
      for (let i = 0; i < n; i++) {
        if (exact[i % count] >= 0) continue;   // an original corner: untouched
        const dx = P[i * 3] - c[0], dy = P[i * 3 + 1] - c[1], dz = P[i * 3 + 2] - c[2];
        const s = R / (Math.hypot(dx, dy, dz) || 1);
        P[i * 3] = c[0] + dx * s; P[i * 3 + 1] = c[1] + dy * s; P[i * 3 + 2] = c[2] + dz * s;
      }
      out.positionSource = positions; out.indexSource = indices;
      out.normalSource = out.uvCopy = out.uv1Copy = null;   // the corner layout may have moved
    }
    if (uvs && !sameContent(uvs, out.uvCopy)) {
      out.uvs ??= new Float32Array(n * 2);
      interpolate(uvs, 2, indices, pattern, out.uvs);
      out.uvCopy = Float32Array.from(uvs);
    }
    if (uvs1 && uvs1 !== uvs && !sameContent(uvs1, out.uv1Copy)) {
      out.uvs1 ??= new Float32Array(n * 2);
      interpolate(uvs1, 2, indices, pattern, out.uvs1);
      out.uv1Copy = Float32Array.from(uvs1);
    }
    if (colors) {   // CPU lighting: every frame
      out.colors ??= new Float32Array(n * 4);
      interpolate(colors, 4, indices, pattern, out.colors);
    }
    if (normals && out.normalSource !== normals) {
      // direction interpolated, magnitude kept as the corners' weighted magnitude
      out.normals ??= new Float32Array(n * 3);
      interpolate(normals, 3, indices, pattern, out.normals);
      const N = out.normals, { w, exact, count } = pattern, tris = indices.length / 3;
      for (let t = 0, o = 0; t < tris; t++) {
        const v = [indices[t * 3] * 3, indices[t * 3 + 1] * 3, indices[t * 3 + 2] * 3];
        const m = v.map((b) => Math.hypot(normals[b], normals[b + 1], normals[b + 2]));
        for (let p = 0; p < count; p++, o++) {
          if (exact[p] >= 0) continue;
          let mag = 0;
          for (let j = 0; j < 3; j++) mag += w[p * 3 + j] * m[j];
          const l = Math.hypot(N[o * 3], N[o * 3 + 1], N[o * 3 + 2]) || 1;
          for (let e = 0; e < 3; e++) N[o * 3 + e] *= mag / l;
        }
      }
      out.normalSource = normals;
    }
    stats.refinedDraws++; stats.refinedCorners += n;
    return [out.positions, uvs ? out.uvs : uvs, out.indices, colors ? out.colors : colors, normals ? out.normals : normals, mode,
      uvs1 ? (uvs1 === uvs ? out.uvs : out.uvs1) : uvs1];
  };
  refine.stats = stats;
  return refine;
}
