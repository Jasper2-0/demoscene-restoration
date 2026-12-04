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

/** Barycentric grid of one triangle split k×k: [w0, w1, w2] per sub-triangle corner. */
function splitPattern(k) {
  const pt = (a, b) => [(k - a - b) / k, a / k, b / k];
  const out = [];
  for (let b = 0; b < k; b++) for (let a = 0; a + b < k; a++) {
    out.push(pt(a, b), pt(a + 1, b), pt(a, b + 1));                                  // same winding
    if (a + b < k - 1) out.push(pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1));
  }
  return out;
}

/**
 * ExpSceneRenderer.refineDraw for one scene. `drawArgs` is the renderer's drawElements argument
 * list: [positions, uvs, indices, colors, normals, mode, uvs1], positions in MODEL space.
 */
export function createSphereRefiner(scene, mgl) {
  const spheres = scene.meshes.map(meshSphere);
  const patterns = new Map(), scratch = new Map();
  // what it actually did — read by remaster-native's DETAIL check, so a refiner that never ran
  // (or always returned null) fails there rather than passing on a flag
  const stats = { spheres: spheres.filter(Boolean).length, refinedDraws: 0, refinedCorners: 0 };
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
    const tris = indices.length / 3, n = tris * pattern.length;
    const key = `${index}|${k}|${n}`;
    let out = scratch.get(key);
    if (!out) {
      out = {
        positions: new Float32Array(n * 3), uvs: uvs ? new Float32Array(n * 2) : null,
        uvs1: uvs1 && uvs1 !== uvs ? new Float32Array(n * 2) : null,
        colors: colors ? new Float32Array(n * 4) : null, normals: normals ? new Float32Array(n * 3) : null,
        indices: Uint32Array.from({ length: n }, (_, i) => i),
      };
      scratch.set(key, out);
    }
    const { centre: c, radius: R } = sphere;
    // Positions are model-space and constant per mesh (geometry.positions is built once); only
    // the colours (CPU lighting) and normals change per frame. Re-derived if the array changes.
    const positionsDone = out.positionSource === positions;
    out.positionSource = positions;
    let o = 0;
    for (let t = 0; t < tris; t++) {
      const v = [indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2]];
      for (const w of pattern) {
        const exact = w.indexOf(1);   // an original corner: copy every attribute untouched
        if (exact >= 0) {
          const s = v[exact];
          if (!positionsDone) out.positions.set(positions.subarray(s * 3, s * 3 + 3), o * 3);
          if (out.uvs) out.uvs.set(uvs.subarray(s * 2, s * 2 + 2), o * 2);
          if (out.uvs1) out.uvs1.set(uvs1.subarray(s * 2, s * 2 + 2), o * 2);
          if (out.colors) out.colors.set(colors.subarray(s * 4, s * 4 + 4), o * 4);
          if (out.normals) out.normals.set(normals.subarray(s * 3, s * 3 + 3), o * 3);
          o++; continue;
        }
        const lerp = (src, size, dst) => {
          for (let e = 0; e < size; e++) dst[o * size + e] = w[0] * src[v[0] * size + e] + w[1] * src[v[1] * size + e] + w[2] * src[v[2] * size + e];
        };
        if (!positionsDone) {   // position: on the mesh's own sphere
          lerp(positions, 3, out.positions);
          const dx = out.positions[o * 3] - c[0], dy = out.positions[o * 3 + 1] - c[1], dz = out.positions[o * 3 + 2] - c[2];
          const s = R / (Math.hypot(dx, dy, dz) || 1);
          out.positions[o * 3] = c[0] + dx * s; out.positions[o * 3 + 1] = c[1] + dy * s; out.positions[o * 3 + 2] = c[2] + dz * s;
        }
        if (out.uvs) lerp(uvs, 2, out.uvs);
        if (out.uvs1) lerp(uvs1, 2, out.uvs1);
        if (out.colors) lerp(colors, 4, out.colors);
        if (out.normals) {
          // direction interpolated, magnitude kept as the corners' weighted magnitude
          lerp(normals, 3, out.normals);
          let mag = 0;
          for (let j = 0; j < 3; j++) mag += w[j] * Math.hypot(normals[v[j] * 3], normals[v[j] * 3 + 1], normals[v[j] * 3 + 2]);
          const l = Math.hypot(out.normals[o * 3], out.normals[o * 3 + 1], out.normals[o * 3 + 2]) || 1;
          for (let e = 0; e < 3; e++) out.normals[o * 3 + e] *= mag / l;
        }
        o++;
      }
    }
    stats.refinedDraws++; stats.refinedCorners += n;
    return [out.positions, out.uvs ?? uvs, out.indices, out.colors, out.normals, mode,
      uvs1 ? (uvs1 === uvs ? out.uvs : out.uvs1) : uvs1];
  };
  refine.stats = stats;
  return refine;
}
