// exp-analysis.js — what a Sunflower EXP scene's meshes ARE, measured from the parsed file.
//
// MODE:       REPORT
// OBSERVABLE: the mesh records of a parsed .exp (shared/sunflower/js/exp.js): positions, index
//             triples, per-face smoothing flags, texcoords, transform tracks. Nothing rendered.
// UNITS:      model units (the file's own) for lengths; degrees for angles; counts for the rest;
//             `sphereErr` / `ellipsoidErr` are RELATIVE (fraction of the fitted radius).
//
// Shared by the terminal report (tools/inspect/exp.mjs) and the browser page
// (tools/inspect/web/exp.html), so both print the same numbers. Plain ES module, no DOM.
//
// FALSE FINDINGS PREVENTED: (0) round vertices taken for a round surface — nowheretorun.exp's
// 256 boxes (8 corners on a sphere) were "sphere"; a fold limit (SPHERE_MAX_TURN) now separates
// them. (1) deciding how to refine a mesh from its NAME — the shape class
// here comes from the vertices. (2) Centring the fit on the vertex centroid: freak.exp's
// Sphere01/28 are exact spheres whose vertices are spread unevenly; a centroid fit (and before
// it, a bbox-ellipsoid fit) reported them 14% / 2.7% out of round, which would have argued
// against projecting them onto their sphere — the right refinement for them.
//
// LIMITATIONS: one centre (the algebraic least-squares sphere's) serves both the sphere and the
// axis-aligned ellipsoid fit; a rotated ellipsoid reads as "mesh". Enough to separate "exactly
// round" from "not", not to describe a lopsided mesh. Smoothing
// semantics follow mesh-geometry.js's reading (flag 0 = faceted face, else adjacent faces share
// a normal when their flags share a bit); whether a given executable honours them is that
// production's question, not this module's.

const EPS = 1e-6;
/** Largest fold between adjacent faces that still counts as a curved surface, degrees. */
export const SPHERE_MAX_TURN = 60;

/** Geodesic (icosahedral) sphere frequency f if (V, F) = (10f²+2, 20f²), else 0. */
export function geosphereFrequency(vertices, faces) {
  const f = Math.round(Math.sqrt(faces / 20));
  return f > 0 && faces === 20 * f * f && vertices === 10 * f * f + 2 ? f : 0;
}

function faceNormal(p, a, b, c) {
  const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
  const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz);
  return { n: len > EPS ? [nx / len, ny / len, nz / len] : null, area: len / 2 };
}

function fitEllipsoid(p, V, c) {
  // normal equations M·[A B C] = r for rows (x², y², z²), target 1
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0];
  for (let i = 0; i < V; i++) {
    const q = [0, 1, 2].map((a) => (p[i * 3 + a] - c[a]) ** 2);
    for (let a = 0; a < 3; a++) { r[a] += q[a]; for (let b = 0; b < 3; b++) M[a][b] += q[a] * q[b]; }
  }
  const sol = solve3(M, r);
  if (!sol || sol.some((x) => !(x > 0))) return { axes: null, ellipsoidErr: Infinity };
  let err = 0;
  for (let i = 0; i < V; i++) {
    const s = [0, 1, 2].reduce((acc, a) => acc + sol[a] * (p[i * 3 + a] - c[a]) ** 2, 0);
    err = Math.max(err, Math.abs(Math.sqrt(s) - 1));
  }
  return { axes: sol.map((x) => 1 / Math.sqrt(x)), ellipsoidErr: err };
}

/** Algebraic sphere fit: |x|² = 2c·x + d, least squares; null if degenerate (flat mesh). */
function fitSphereCentre(p, V) {
  if (V < 4) return null;
  const M = Array.from({ length: 4 }, () => [0, 0, 0, 0]), r = [0, 0, 0, 0];
  for (let i = 0; i < V; i++) {
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
    const row = [2 * x, 2 * y, 2 * z, 1], rhs = x * x + y * y + z * z;
    for (let a = 0; a < 4; a++) { r[a] += row[a] * rhs; for (let b = 0; b < 4; b++) M[a][b] += row[a] * row[b]; }
  }
  const sol = solveN(M, r);
  return sol && sol.slice(0, 3).every(Number.isFinite) ? sol.slice(0, 3) : null;
}

/** Gaussian elimination with partial pivoting. */
function solveN(M, r) {
  const n = r.length, A = M.map((row, i) => [...row, r[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
    if (Math.abs(A[piv][c]) < 1e-12 * (1 + Math.abs(A[c][c]))) return null;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let i = c + 1; i < n; i++) { const f = A[i][c] / A[c][c]; for (let j = c; j <= n; j++) A[i][j] -= f * A[c][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let v = A[i][n]; for (let j = i + 1; j < n; j++) v -= A[i][j] * x[j]; x[i] = v / A[i][i]; }
  return x;
}

function solve3(M, r) {
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
    - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(M);
  if (Math.abs(d) < 1e-30) return null;
  return [0, 1, 2].map((col) => det(M.map((row, i) => row.map((v, j) => (j === col ? r[i] : v)))) / d);
}

/** Every edge with the faces on it, keyed "lo,hi" by vertex index. */
export function edgeMap(mesh) {
  const edges = new Map();
  const idx = mesh.indices;
  for (let f = 0; f < mesh.faceCount; f++) {
    for (let j = 0; j < 3; j++) {
      const a = idx[f * 3 + j], b = idx[f * 3 + (j + 1) % 3];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      let e = edges.get(key);
      if (!e) edges.set(key, e = { a: Math.min(a, b), b: Math.max(a, b), faces: [] });
      e.faces.push(f);
    }
  }
  return edges;
}

/** Per-mesh measurements. Everything is in the mesh's own (untransformed) model space. */
export function analyzeMesh(mesh) {
  const p = mesh.positions, V = mesh.vertexCount, F = mesh.faceCount;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < V; i++) for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], p[i * 3 + a]); max[a] = Math.max(max[a], p[i * 3 + a]);
  }
  const half = min.map((v, a) => (max[a] - v) / 2);
  // centre: the LEAST-SQUARES SPHERE's centre, not the vertex centroid. freak.exp's Sphere01 is
  // exact (all 92 vertices at r = 108.147 about its pivot) but its vertices are spread unevenly,
  // so their centroid sits 8.4 units off and a centroid fit read it as 14% out of round.
  const centroid = [0, 0, 0];
  for (let i = 0; i < V; i++) for (let a = 0; a < 3; a++) centroid[a] += p[i * 3 + a] / V;
  const center = fitSphereCentre(p, V) ?? centroid;

  // round? — radius spread about the centre
  let rMin = Infinity, rMax = 0;
  for (let i = 0; i < V; i++) {
    const r = Math.hypot(p[i * 3] - center[0], p[i * 3 + 1] - center[1], p[i * 3 + 2] - center[2]);
    rMin = Math.min(rMin, r); rMax = Math.max(rMax, r);
  }
  const sphereErr = rMax > EPS ? (rMax - rMin) / rMax : Infinity;
  // axis-aligned ellipsoid, least squares: A·x² + B·y² + C·z² = 1 about the centre. (A bbox
  // ellipsoid reads an exact geosphere as 9% off: its box does not reach the radius on every axis.)
  const { axes, ellipsoidErr: ellErr } = fitEllipsoid(p, V, center);

  // faces: normals, degenerates, area
  const normals = new Array(F);
  let degenerate = 0, area = 0;
  for (let f = 0; f < F; f++) {
    const { n, area: a } = faceNormal(p, mesh.indices[f * 3], mesh.indices[f * 3 + 1], mesh.indices[f * 3 + 2]);
    normals[f] = n; area += a; if (!n) degenerate++;
  }

  // topology and the angles across edges
  const edges = edgeMap(mesh);
  let boundary = 0, nonManifold = 0, hard = 0, maxTurn = 0, sumTurn = 0, turns = 0;
  let edgeLenMin = Infinity, edgeLenMax = 0, edgeLenSum = 0;
  const flags = mesh.faceFlags ?? [];
  for (const e of edges.values()) {
    const len = Math.hypot(p[e.a * 3] - p[e.b * 3], p[e.a * 3 + 1] - p[e.b * 3 + 1], p[e.a * 3 + 2] - p[e.b * 3 + 2]);
    edgeLenMin = Math.min(edgeLenMin, len); edgeLenMax = Math.max(edgeLenMax, len); edgeLenSum += len;
    if (e.faces.length === 1) { boundary++; continue; }
    if (e.faces.length > 2) { nonManifold++; continue; }
    const [f0, f1] = e.faces, n0 = normals[f0], n1 = normals[f1];
    if (n0 && n1) {
      const t = Math.acos(Math.max(-1, Math.min(1, n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]))) * 180 / Math.PI;
      maxTurn = Math.max(maxTurn, t); sumTurn += t; turns++;
    }
    const s0 = flags[f0] ?? 0, s1 = flags[f1] ?? 0;
    if (s0 === 0 || s1 === 0 || (s0 & s1) === 0) hard++;
  }
  const euler = V - edges.size + F;
  const closed = boundary === 0 && nonManifold === 0;

  // duplicate positions (split vertices: seams, smoothing splits)
  const seen = new Map(); let duplicates = 0;
  for (let i = 0; i < V; i++) {
    const k = `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`;
    if (seen.has(k)) duplicates++; else seen.set(k, i);
  }

  const flagCounts = {};
  for (let f = 0; f < F; f++) { const s = flags[f] ?? 0; flagCounts[s] = (flagCounts[s] ?? 0) + 1; }

  const geo = closed ? geosphereFrequency(V, F) : 0;
  // Round VERTICES are not a round SURFACE: a box's 8 corners lie on a sphere too (nowheretorun's
  // 256 boxes read as "sphere" before this). A surface approximating a sphere folds gently
  // between faces — an icosahedron, the coarsest, by 41.8°; an octahedron by 70.5°, a box by 90°.
  const curved = closed && maxTurn < SPHERE_MAX_TURN;
  let shape = 'mesh';
  if (sphereErr < 1e-4) shape = curved ? 'sphere' : 'vertices on a sphere';
  else if (ellErr < 1e-4) shape = curved ? 'ellipsoid' : 'vertices on an ellipsoid';
  else if (sphereErr < 0.05 && curved) shape = 'near-sphere';
  if (geo) shape += ` (geosphere f${geo})`;

  const tr = mesh.tracks ?? {};
  return {
    name: mesh.name, objectId: mesh.objectId, parentId: mesh.parentId, materialIndex: mesh.materialIndex,
    vertices: V, faces: F, texcoords: mesh.texcoordCount, edges: edges.size,
    bbox: { min, max, size: half.map((h) => h * 2) }, center, centroid, ellipsoidAxes: axes,
    radius: { min: rMin, max: rMax }, sphereErr, ellipsoidErr: ellErr, shape, geosphere: geo,
    closed, euler, boundaryEdges: boundary, nonManifoldEdges: nonManifold, duplicatePositions: duplicates,
    degenerateFaces: degenerate, area,
    edgeLength: { min: edgeLenMin, max: edgeLenMax, mean: edges.size ? edgeLenSum / edges.size : 0 },
    turn: { max: maxTurn, mean: turns ? sumTurn / turns : 0 },
    smoothing: { flags: flagCounts, hardEdges: hard, allFaceted: (flagCounts[0] ?? 0) === F },
    keys: {
      translation: tr.translation?.keys?.length ?? 0, rotation: tr.rotation?.keys?.length ?? 0,
      scale: tr.scale?.keys?.length ?? 0,
    },
  };
}

/** Meshes with identical topology (counts + index list) — and, within those, identical shape. */
export function groupMeshes(meshes) {
  const groups = new Map();
  for (const m of meshes) {
    const topo = `${m.vertexCount}/${m.faceCount}/${hashArray(m.indices)}`;
    const shape = hashArray(m.positions);
    const key = `${topo}`;
    let g = groups.get(key);
    if (!g) groups.set(key, g = { vertices: m.vertexCount, faces: m.faceCount, names: [], shapes: new Set() });
    g.names.push(m.name); g.shapes.add(shape);
  }
  return [...groups.values()].map((g) => ({ ...g, identicalShape: g.shapes.size === 1, shapes: g.shapes.size }));
}

function hashArray(a) {
  // FNV-1a over the raw bytes — equality grouping only, not a content address
  const bytes = new Uint8Array(a.buffer ?? new Float32Array(a).buffer, a.byteOffset ?? 0, a.byteLength ?? a.length * 4);
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16);
}

/** Parse with the first variant that accepts the file (Energia's material layout fails on KEXP). */
export function parseAnyVariant(parseExp, bytes, source, variants = ['energia', 'wonder']) {
  const errors = [];
  for (const variant of variants) {
    try { return parseExp(bytes, { variant, source }); } catch (e) { errors.push(`${variant}: ${e.message}`); }
  }
  throw new Error(`${source}: no variant parses it — ${errors.join('; ')}`);
}

export function analyzeScene(scene) {
  return {
    variant: scene.variant, magic: scene.magic, frameEnd: scene.frameEnd, byteLength: scene.byteLength,
    meshes: scene.meshes.map(analyzeMesh),
    groups: groupMeshes(scene.meshes),
    cameras: scene.cameras.map((c) => ({ name: c.name, target: c.targetName,
      keys: Object.fromEntries(Object.entries(c.tracks ?? {}).map(([k, v]) => [k, v?.keys?.length ?? 0])) })),
    lights: scene.lights.map((l) => l.name),
    materials: scene.materials.map((m, i) => ({ index: i, name: m.name, maps: (m.maps ?? []).filter(Boolean),
      doubleSided: m.doubleSided, blendMode: m.blendMode })),
  };
}
