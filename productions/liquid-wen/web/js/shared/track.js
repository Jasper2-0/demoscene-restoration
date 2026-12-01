// track.js — the Haujobb animation evaluator, as the engine computes it.
//
// Transcribed from Genoaux.exe, 2026-08-27. Every formula below cites the function
// it came from; the decompiles are in docs/haujobb/re/eval.c and the prose version
// is docs/haujobb/TRANSFORM_SPEC.md.
//
// WHY THIS EXISTS SEPARATELY FROM hjb.js. hjb.js reads the format; this samples it.
// hjb.js used to carry an evaluator of its own that got two things wrong — it
// interpolated a rotation track as four independent Hermite curves without
// renormalising, which is not slerp, and its tangents at track ends were Catmull-Rom
// clamps where the engine has distinct Kochanek-Bartels endpoint formulas. That
// evaluator was kept beside this one, unused, until this one was gated, so that
// nothing changed behaviour ahead of the check. matrices-vs-trace is that gate and it
// has been green since 2026-08-27, so the old evaluator was deleted on 2026-09-15
// rather than left as a second answer to a settled question. hjb.js parses keys; it
// does not sample them.
//
// THE ENGINE PRECOMPUTES TANGENTS AT LOAD. It does not derive them while sampling.
// `buildTangents` reproduces that pass; `evalValue`/`evalRotation` then read what it
// stored. Doing it in the other order is what makes the endpoints wrong.
//
// VERIFIED AGAINST THE ORIGINAL by shared/haujobb/test/matrices-vs-trace.mjs, which
// reconciles what this computes with the engine's own composed node matrices. Two
// recordings, at [mp3] offset 0 and offset 100, cover all three segments of a track
// whose keys sit at 0/1500/3001/4000 — so the first-key endpoint, both interior
// formulas and the last-key endpoint are each exercised. Median residual 3.1e-7.
//
// The out-tangent's time ratio was WRONG until the second segment was sampled: see
// buildRotationTangents. Nothing else here has been found wanting.

/** ACE-era engines store the quaternion as (w, x, y, z); so does the .HJB file. */
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

/**
 * Spherical linear interpolation — FUN_00409140.
 *
 *   θ = acos(dot(a, b));  out = a·sin(θ(1−u))/sin(θ) + b·sin(θu)/sin(θ)
 *
 * TWO DELIBERATE OMISSIONS, both matching the original:
 *
 *  - NO shortest-arc sign flip. The engine does not negate `b` when the dot product
 *    is negative, so a wide arc really does take the long way round. Adding the usual
 *    guard changes the animation.
 *  - `u` is NOT clamped to [0,1]. The tangent precompute calls this with −1/3 and
 *    with ±2w, i.e. it extrapolates along the great circle on purpose.
 *
 * ONE DEVIATION, because the original's arithmetic is undefined there: when sin(θ)
 * is 0 the engine divides by zero. Returning `a` is the limit as θ→0 and is what
 * this does; the original would produce inf/NaN and whatever the FPU then rasterised.
 */
export function slerp(a, b, u) {
  let d = dot4(a, b);
  if (d > 1) d = 1; else if (d < -1) d = -1;   // acos domain, not a shortest-arc fix
  const theta = Math.acos(d);
  const s = Math.sin(theta);
  if (s === 0) return Float32Array.from(a);
  const wa = Math.sin(theta * (1 - u)) / s;
  const wb = Math.sin(theta * u) / s;
  return Float32Array.of(
    wa * a[0] + wb * b[0], wa * a[1] + wb * b[1],
    wa * a[2] + wb * b[2], wa * a[3] + wb * b[3],
  );
}

const TENSION = 0, CONTINUITY = 1, BIAS = 2;    // tcb[0..2]; tcb[3..4] are read and unused
const tcb = (k, i) => k.tcb[i];

// The Kochanek-Bartels time correction both families apply, FUN_004150f0 and
// FUN_00408b40 alike: the tangent is scaled by how unevenly the two spans around
// this key are divided, damped by |continuity|.
const timeAdj = (k, dtPrev, dtNext) =>
  (dtPrev / (dtNext + dtPrev) - 0.5) * (1 - Math.abs(tcb(k, CONTINUITY))) + 0.5;

/**
 * Scalar / point3 tangents — FUN_004150f0, applied per component.
 *
 * With every shipped TCB zero and even key spacing this collapses to the
 * Catmull-Rom tangent 0.5·(v[i+1] − v[i−1]) in the interior, which is why the naive
 * reader agrees there and only there. The ends are 1.5·Δ − 0.5·(neighbour tangent),
 * and that is the discrepancy.
 */
function buildValueTangents(keys, n) {
  const val = (k, c) => k.v[c];
  for (const k of keys) { k.in = new Float32Array(n); k.out = new Float32Array(n); }
  if (keys.length < 2) return;

  if (keys.length === 2) {
    const [a, b] = keys;
    for (let c = 0; c < n; c++) {
      const d = val(b, c) - val(a, c);
      a.out[c] = (1 - tcb(a, TENSION)) * d;
      b.in[c]  = (1 - tcb(b, TENSION)) * d;
    }
    return;
  }

  // Interior first: the endpoints below need the neighbour's out-tangent.
  for (let i = 1; i < keys.length - 1; i++) {
    const p = keys[i - 1], k = keys[i], q = keys[i + 1];
    const dtPrev = k.frame - p.frame, dtNext = q.frame - k.frame;
    const adjIn  = timeAdj(k, dtPrev, dtNext);
    const adjOut = timeAdj(k, q.frame - k.frame, k.frame - p.frame);
    const T = tcb(k, TENSION), C = tcb(k, CONTINUITY), B = tcb(k, BIAS);
    for (let c = 0; c < n; c++) {
      const d1 = val(k, c) - val(p, c);          // incoming span
      const d2 = val(q, c) - val(k, c);          // outgoing span
      // NOTE: the decompiler renders the IN weight as (1−B)(1+B). That is very
      // probably (1−C)(1+B) misattributed — the OUT line below reads +0x0c and +0x10
      // separately and is unmistakably Kochanek-Bartels. It cannot be decided from
      // the shipped data: every TCB float in all 252 corpus files is 0.0, where both
      // readings give (d1 + d2)·adj, so no recording can tell them apart either.
      k.in[c]  = (1 - T) * (1 - B) * (1 + B) * (d2 + d1) * adjIn;
      k.out[c] = (1 - T) * ((1 - C) * (1 - B) * d2 + (1 + C) * (1 + B) * d1) * adjOut;
    }
  }

  const a = keys[0], b = keys[1];
  const y = keys[keys.length - 2], z = keys[keys.length - 1];
  for (let c = 0; c < n; c++) {
    a.out[c] = (1 - tcb(a, TENSION)) * ((val(b, c) - val(a, c)) * 1.5 - b.in[c] * 0.5);
    z.in[c]  = (1 - tcb(z, TENSION)) * ((val(z, c) - val(y, c)) * 1.5 - y.out[c] * 0.5);
  }
}

/**
 * Rotation tangents — FUN_004082d0, with FUN_00408a40 / FUN_00408b40 / FUN_00408e40 /
 * FUN_00408ac0 for the four cases. The tangents are themselves slerps.
 *
 * `in` and `out` are exact mirrors through q[i] (the ±2 is literal in the binary,
 * `_DAT_0043cc28 = −2`), which is the internal check that the transcription holds.
 */
function buildRotationTangents(keys) {
  for (const k of keys) { k.in = Float32Array.from(k.v); k.out = Float32Array.from(k.v); }
  if (keys.length < 2) return;

  if (keys.length === 2) {
    const [a, b] = keys;
    a.out = slerp(a.v, b.v, (1 - tcb(a, TENSION)) / 3);
    b.in  = slerp(b.v, a.v, (1 - tcb(b, TENSION)) / 3);   // note the reversed pair
    return;
  }

  for (let i = 1; i < keys.length - 1; i++) {
    const p = keys[i - 1], k = keys[i], q = keys[i + 1];
    const T = tcb(k, TENSION), C = tcb(k, CONTINUITY), B = tcb(k, BIAS);
    const dtPrev = k.frame - p.frame, dtNext = q.frame - k.frame;
    // THE TIME RATIO IS NOT THE SAME FOR THE TWO TANGENTS. FUN_00408b40 divides by
    // dtPrev and FUN_00408e40 by dtNext — complements, not a shared term. They
    // coincide only when the keys are evenly spaced, which is why using dtPrev for
    // both survived every check until a recording reached the second segment of a
    // track whose keys sit at 0/1500/3001/4000: 1500 against 1501 differ by 3.3e-4
    // in the ratio and about 1e-5 in the matrix. The scalar path below always had
    // this right; only rotation did not.
    const wIn  = (T - 1) * timeAdj(k, dtPrev, dtNext);
    const wOut = (T - 1) * timeAdj(k, dtNext, dtPrev);
    const A = slerp(k.v, p.v, (B + 1) * (-1 / 3));
    const D = slerp(k.v, q.v, (1 - B) * (1 / 3));
    k.in  = slerp(k.v, slerp(A, D, (1 + C) / 2), 2 * wIn);
    k.out = slerp(k.v, slerp(A, D, (1 - C) / 2), -2 * wOut);
  }

  const a = keys[0], b = keys[1];
  const y = keys[keys.length - 2], z = keys[keys.length - 1];
  a.out = slerp(a.v, b.v,
    (1 - tcb(a, TENSION)) * (tcb(a, BIAS) * tcb(a, CONTINUITY) + 1) / 3);
  z.in = slerp(z.v, y.v,
    (1 - tcb(z, TENSION)) * (1 - tcb(z, BIAS) * tcb(z, CONTINUITY)) / 3);
}

/**
 * Run the load-time pass over a parsed track. Idempotent; safe to call twice.
 * `track.kind` is what hjb.js recorded: 'point3' | 'rot' | 'float' | 'morph'.
 */
export function buildTangents(track) {
  if (!track?.keys?.length || track.keys[0].in) return track;
  if (track.kind === 'rot') buildRotationTangents(track.keys);
  else buildValueTangents(track.keys, track.keys[0].v.length);
  return track;
}

/** The segment containing `frame`, or null when the early-out applies. */
function segment(keys, frame) {
  if (keys.length < 2) return null;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].frame <= frame) i++;
  // The engine returns the key value outright when the cursor reaches the last key.
  if (i >= keys.length - 1) return null;
  if (frame <= keys[0].frame) return null;
  return i;
}

/**
 * Sample a non-rotation track — FUN_004153c0 (scalar) and FUN_00414ab0 (point3),
 * which are the same cubic Hermite over the stored tangents:
 *
 *   (u³−u²)·b.in + (3u²−2u³)·b.value + (2u³−3u²+1)·a.value + (u³−2u²+u)·a.out
 */
export function evalValue(track, frame) {
  const k = track.keys;
  if (!k.length) return null;
  buildTangents(track);
  const i = segment(k, frame);
  if (i === null) {
    return Float32Array.from(frame <= k[0].frame ? k[0].v : k[k.length - 1].v);
  }
  const a = k[i], b = k[i + 1];
  const span = b.frame - a.frame;
  const u = span > 0 ? (frame - a.frame) / span : 0;
  const u2 = u * u, u3 = u2 * u;
  const h11 = u3 - u2, h01 = 3 * u2 - 2 * u3, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u;
  const out = new Float32Array(a.v.length);
  for (let c = 0; c < out.length; c++) {
    out[c] = h11 * b.in[c] + h01 * b.v[c] + h00 * a.v[c] + h10 * a.out[c];
  }
  return out;
}

/**
 * Sample a rotation track — FUN_00408740. Six slerps in three de Casteljau levels
 * over { value[i], out[i], in[i+1], value[i+1] }, the SAME u at every level. This is
 * plain de Casteljau on a cubic quaternion Bézier, not squad's 2u(1−u).
 */
export function evalRotation(track, frame) {
  const k = track.keys;
  if (!k.length) return null;
  buildTangents(track);
  const i = segment(k, frame);
  if (i === null) {
    return Float32Array.from(frame <= k[0].frame ? k[0].v : k[k.length - 1].v);
  }
  const a = k[i], b = k[i + 1];
  const span = b.frame - a.frame;
  const u = span > 0 ? (frame - a.frame) / span : 0;
  const q0 = slerp(a.v, a.out, u);
  const q1 = slerp(a.out, b.in, u);
  const q2 = slerp(b.in, b.v, u);
  return slerp(slerp(q0, q1, u), slerp(q1, q2, u), u);
}

/**
 * Compose a node's 4×4 — the tail of the node update (forced_00411a60).
 *
 * ALL FOUR QUATERNION COMPONENTS ARE PRE-MULTIPLIED BY √2, which is what removes the
 * factor of 2 from every product: 2xy becomes x'y'. Scale multiplies each basis
 * COLUMN, so M = R·diag(sx,sy,sz) — scale first, then rotate.
 *
 * The signs are the transpose of the convention most references print. Transcribe
 * them; "fixing" them inverts every rotation.
 *
 * @returns {Float32Array} 16 floats, column-major, ready for glMultMatrixf verbatim.
 */
export function nodeMatrix(q, scale, pos) {
  const R = Math.SQRT2;
  const w = R * q[0], x = R * q[1], y = R * q[2], z = R * q[3];
  const [sx, sy, sz] = scale;
  const m = new Float32Array(16);
  m[0] = (1 - y * y - z * z) * sx;  m[1] = (y * x - w * z) * sx;      m[2] = (w * y + z * x) * sx;
  m[4] = (w * z + y * x) * sy;      m[5] = (1 - x * x - z * z) * sy;  m[6] = (z * y - x * w) * sy;
  m[8] = (z * x - w * y) * sz;      m[9] = (x * w + z * y) * sz;      m[10] = (1 - x * x - y * y) * sz;
  m[12] = pos[0]; m[13] = pos[1]; m[14] = pos[2]; m[15] = 1;
  return m;
}
