// REMASTER ONLY (`?remaster`, mgl.meshDetail > 1). Mode 4's metaballs, the same blobs, smoother.
// Never reached at detail 1, where mode4-metaballs.js submits 0x404610's arrays unchanged —
// remaster-inert holds that bit for bit.
//
// WHAT IS REFINED. 0x404610 polygonises a sampled field on a 32³ grid (7.42 units a cell), so the
// blobs are faceted at that cell size. Here every original triangle is split k×k and each new
// point is moved onto the FIELD ITSELF — the executable's own kernel, Σ (1 − d²/1024)² over the
// particles within d² ≤ 1024 (0x4040f0), evaluated exactly at the point instead of on the grid:
//
//   • Original vertices are kept exactly (positions and normals: the polygoniser's own floats).
//   • A new point starts at its barycentric position and takes Newton steps along the gradient
//     to the level the CORNERS sit at, interpolated: the marching-cubes vertices lie on the
//     grid-interpolated surface, not exactly on f = 0.5, so aiming at 0.5 would dimple every
//     original vertex. Interpolating the corners' own levels passes through them exactly.
//   • A point on an original edge depends only on that edge's two vertices (cached by index
//     pair, endpoints in a fixed order), so neighbouring triangles share it bit for bit: no cracks.
//   • The normal is the field's, at the moved point (its last Newton iterate): Σ (v − p)(1 − d²/1024), normalised — the
//     direction 0x4044d0 computes — so the sotku2 texture, read from the normals, follows the
//     round surface (as the refined spheres' reflections do).
//
// THE WIREFRAME IS A DESIGN ELEMENT, NOT REFINED. 0x404bc0 resubmits the index stream as GL_LINES,
// pairing consecutive indices; the same pairs are drawn here, no more and no fewer. Each is only
// BENT through the same edge points as the surface, in k pieces. Left straight, a line would be a
// chord under a surface that now bulges past it, and the depth test would hide the wireframe on
// every convex part of every blob — the pattern would change, which is what refining it would do.
//
// The black shell (0x406ed0's 2.1× scaled pass) is the same refined mesh, as the original's is
// the same mesh.

const R2 = 1024, INV_R2 = 1 / 1024;
// Two steps are within 0.1 units of converged (six) over the show's mode-4 meshes — against blobs
// ~30 units across, with corners up to 2 units off the iso-level themselves — and each step is a
// field evaluation per point. The cap keeps a step local, and bounds how far a point can travel,
// which is what makes the per-triangle particle cull below exact.
const NEWTON_STEPS = 2;
const MAX_STEP = 2.5;

/**
 * @param {{positions: Float32Array, normals: Float32Array, indices: Uint32Array}} mesh 0x404610's arrays
 * @param {Array<{p: number[]}>} particles the live particles the mesh was built from
 * @param {number} k subdivisions per edge (mgl.meshDetail)
 * @returns {{positions: Float64Array, normals: Float64Array, lines: Float64Array,
 *            coarseTriangles: number, fineTriangles: number, lineSegments: number}}
 *   positions/normals: the fine triangle stream, expanded (3 entries a corner);
 *   lines: the bent wireframe, expanded GL_LINES vertex pairs.
 */
export function refineMetaballMesh({ positions: P, normals: N, indices }, particles, k, scratch = {}) {
  // `scratch`: an object the caller keeps between frames; the big arrays are reused from it
  // (a frame's fresh ones were MBs of garbage, bench 2026-12-04). Results are views into it,
  // valid until the next call with the same scratch.
  const buffer = (name, Type, length) => {
    if (!scratch[name] || scratch[name].length < length) scratch[name] = new Type(Math.ceil(length * 1.25));
    return scratch[name];
  };
  const np = particles.length;
  const px = new Float64Array(np), py = new Float64Array(np), pz = new Float64Array(np);
  particles.forEach((particle, i) => { [px[i], py[i], pz[i]] = particle.p; });

  // The particles that can reach the current triangle (or line), in their original order. A
  // particle beyond d² = 1024 adds exactly nothing, and a point can move at most NEWTON_STEPS ×
  // MAX_STEP from the triangle, so the culled sums are the full sums (bench: 80 particles, the
  // whole list per point was 20–36 ms a frame).
  const near = new Int32Array(np);
  let nearCount = np;
  for (let i = 0; i < np; i++) near[i] = i;
  const reach = (x, y, z, radius) => {
    const r = radius + NEWTON_STEPS * MAX_STEP + 32 + 1e-3, r2 = r * r;
    nearCount = 0;
    for (let i = 0; i < np; i++) {
      const dx = x - px[i], dy = y - py[i], dz = z - pz[i];
      if (dx * dx + dy * dy + dz * dz <= r2) near[nearCount++] = i;
    }
  };
  const reachVertices = (a, b, c) => {
    const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3;
    const z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3;
    let radius = 0;
    for (const v of [a, b, c]) radius = Math.max(radius, Math.hypot(P[v * 3] - x, P[v * 3 + 1] - y, P[v * 3 + 2] - z));
    reach(x, y, z, radius);
  };

  // the field and its "normal" sum Σ (v − p)·w, w = 1 − d²/1024 (∇f = −(4/1024)·that)
  let fv = 0, gx = 0, gy = 0, gz = 0;
  const evaluate = (x, y, z) => {
    // accumulate in locals: the captured lets are context slots, ~3× slower to sum into
    let f = 0, sx = 0, sy = 0, sz = 0;
    for (let n = 0; n < nearCount; n++) {
      const i = near[n];
      const dx = x - px[i], dy = y - py[i], dz = z - pz[i];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > R2) continue;
      const w = 1 - d2 * INV_R2;
      f += w * w; sx += dx * w; sy += dy * w; sz += dz * w;
    }
    fv = f; gx = sx; gy = sy; gz = sz;
  };

  const vertexCount = P.length / 3;
  const level = buffer('level', Float64Array, vertexCount);
  for (let v = 0; v < vertexCount; v++) { evaluate(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); level[v] = fv; }

  // A fine point: weights (wa, wb, wc) over vertices a, b, c, in that order.
  const out = [0, 0, 0, 0, 0, 0];
  const solve = (a, b, c, wa, wb, wc) => {
    let x = wa * P[a * 3] + wb * P[b * 3] + wc * P[c * 3];
    let y = wa * P[a * 3 + 1] + wb * P[b * 3 + 1] + wc * P[c * 3 + 1];
    let z = wa * P[a * 3 + 2] + wb * P[b * 3 + 2] + wc * P[c * 3 + 2];
    const target = wa * level[a] + wb * level[b] + wc * level[c];
    for (let s = 0; s < NEWTON_STEPS; s++) {
      evaluate(x, y, z);
      // ∇f = −(4/1024)·g, so the Newton step x − (f − target)∇f/|∇f|² is x + (f − target)·g·256/|g|²
      const g2 = gx * gx + gy * gy + gz * gz;
      if (!(g2 > 1e-12)) break;
      let t = (fv - target) * 256 / g2;
      const len = Math.abs(t) * Math.sqrt(g2);
      if (len > MAX_STEP) t *= MAX_STEP / len;
      x += t * gx; y += t * gy; z += t * gz;
    }
    // The normal is the gradient at the last iterate, before its (sub-0.1-unit) final step: one
    // field evaluation fewer per point, a third of this function's cost, no visible difference.
    let len = Math.hypot(gx, gy, gz), nx = gx, ny = gy, nz = gz;
    if (!(len > 1e-12)) {   // no gradient: the corners' normals, interpolated
      nx = wa * N[a * 3] + wb * N[b * 3] + wc * N[c * 3];
      ny = wa * N[a * 3 + 1] + wb * N[b * 3 + 1] + wc * N[c * 3 + 1];
      nz = wa * N[a * 3 + 2] + wb * N[b * 3 + 2] + wc * N[c * 3 + 2];
      len = Math.hypot(nx, ny, nz) || 1;
    }
    out[0] = x; out[1] = y; out[2] = z; out[3] = nx / len; out[4] = ny / len; out[5] = nz / len;
    return out;
  };

  // Edge points, by vertex pair, lower index first: k − 1 points of 6 numbers, at an offset into
  // one pool (an edge is shared by two triangles, so there are at most ~1.5 per triangle, plus
  // the wireframe's pairs across triangles).
  // The lookup is an open-addressed table of (lo, hi) → pool offset, sized for every pair the
  // index stream can name (a Map was a third of this function's time).
  const edgeStride = (k - 1) * 6, maxEdges = indices.length + (indices.length >> 1);
  const pool = buffer('pool', Float64Array, Math.max(1, maxEdges * edgeStride));
  let used = 0, size = 1;
  while (size < maxEdges * 2) size <<= 1;
  const keyLo = buffer('keyLo', Int32Array, size), keyHi = buffer('keyHi', Int32Array, size), slot = buffer('slot', Int32Array, size);
  keyLo.fill(-1, 0, size);
  const edge = (a, b) => {
    const lo = a < b ? a : b, hi = a < b ? b : a;
    let h = (Math.imul(lo, 0x9e3779b1) ^ Math.imul(hi, 0x85ebca77)) & (size - 1);
    while (keyLo[h] !== -1) {
      if (keyLo[h] === lo && keyHi[h] === hi) return slot[h];
      h = (h + 1) & (size - 1);
    }
    const e = used; used += edgeStride;
    for (let i = 1; i < k; i++) pool.set(solve(lo, hi, hi, 1 - i / k, i / k, 0), e + (i - 1) * 6);
    keyLo[h] = lo; keyHi[h] = hi; slot[h] = e;
    return e;
  };
  const hasEdge = (a, b) => {
    const lo = a < b ? a : b, hi = a < b ? b : a;
    let h = (Math.imul(lo, 0x9e3779b1) ^ Math.imul(hi, 0x85ebca77)) & (size - 1);
    while (keyLo[h] !== -1) { if (keyLo[h] === lo && keyHi[h] === hi) return true; h = (h + 1) & (size - 1); }
    return false;
  };
  // point i (0..k) along a → b, written to dst at o
  const along = (a, b, i, dst, o) => {
    if (i === 0 || i === k) {
      const v = i === 0 ? a : b;
      dst[o] = P[v * 3]; dst[o + 1] = P[v * 3 + 1]; dst[o + 2] = P[v * 3 + 2];
      dst[o + 3] = N[v * 3]; dst[o + 4] = N[v * 3 + 1]; dst[o + 5] = N[v * 3 + 2];
      return;
    }
    const e = edge(a, b) + ((a < b ? i : k - i) - 1) * 6;
    for (let c = 0; c < 6; c++) dst[o + c] = pool[e + c];
  };

  const triangles = indices.length / 3, perTriangle = k * k;
  const positions = buffer('positions', Float64Array, triangles * perTriangle * 9).subarray(0, triangles * perTriangle * 9);
  const normals = buffer('normals', Float64Array, triangles * perTriangle * 9).subarray(0, triangles * perTriangle * 9);
  // the triangle's (k+1)(k+2)/2 lattice points, row r from a toward b, column c toward c
  const lattice = new Float64Array(((k + 1) * (k + 2) / 2) * 6);
  const at = (r, c) => ((r * (r + 1)) / 2 + c) * 6;
  let o = 0;
  const emit = (L) => {
    positions[o] = lattice[L]; positions[o + 1] = lattice[L + 1]; positions[o + 2] = lattice[L + 2];
    normals[o] = lattice[L + 3]; normals[o + 1] = lattice[L + 4]; normals[o + 2] = lattice[L + 5];
    o += 3;
  };
  for (let t = 0; t < triangles; t++) {
    const a = indices[t * 3], b = indices[t * 3 + 1], c = indices[t * 3 + 2];
    reachVertices(a, b, c);
    // point (r, col): weights a = 1 − r/k, b = (r − col)/k, c = col/k
    for (let r = 0; r <= k; r++) {
      for (let col = 0; col <= r; col++) {
        const L = at(r, col);
        if (col === 0) along(a, b, r, lattice, L);              // edge a–b (and corners a, b)
        else if (col === r) along(a, c, r, lattice, L);         // edge a–c (and corner c)
        else if (r === k) along(b, c, col, lattice, L);         // edge b–c
        else lattice.set(solve(a, b, c, 1 - r / k, (r - col) / k, col / k), L);
      }
    }
    // the original's winding, a b c: (r,col) → (r+1,col) → (r+1,col+1) has it; so does the other
    for (let r = 0; r < k; r++) {
      for (let col = 0; col <= r; col++) {
        emit(at(r, col)); emit(at(r + 1, col)); emit(at(r + 1, col + 1));
        if (col < r) { emit(at(r, col)); emit(at(r + 1, col + 1)); emit(at(r, col + 1)); }
      }
    }
  }

  // 0x404bc0's pairs: consecutive indices of the stream (0,1) (2,3) …, each bent in k pieces
  const pairs = Math.floor(indices.length / 2);
  const lines = buffer('lines', Float64Array, pairs * k * 6).subarray(0, pairs * k * 6);
  const point = new Float64Array(12);
  let l = 0;
  for (let p = 0; p < pairs; p++) {
    const a = indices[p * 2], b = indices[p * 2 + 1];
    if (!hasEdge(a, b)) reachVertices(a, b, b);   // a pair across triangles
    for (let i = 0; i < k; i++) {
      along(a, b, i, point, 0); along(a, b, i + 1, point, 6);
      lines[l] = point[0]; lines[l + 1] = point[1]; lines[l + 2] = point[2];
      lines[l + 3] = point[6]; lines[l + 4] = point[7]; lines[l + 5] = point[8];
      l += 6;
    }
  }

  return { positions, normals, lines, coarseTriangles: triangles, fineTriangles: triangles * perTriangle,
    lineSegments: pairs * k };
}
