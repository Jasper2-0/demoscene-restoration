// math.js — Noir3D's Matrix4f / Matrix3f / Vector3, ported operation for operation.
//
// Source of every formula: work/re/specs/math-scene.md (addresses given per function
// below), checked float32-identically against recorded shader constants by
// work/re/specs/math-scene.probe.mjs. Three things are deliberately "wrong" here because
// the original is: mul() is reversed, the Euler angles are named against their axes, and
// there is no inverse — "object space" uses a transpose.
//
// ARITHMETIC. The render thread runs x87 at 24-bit precision and the rest is scalar SSE,
// so every + − × ÷ √ is rounded to float32 (Math.fround) immediately, in the original's
// order. sin/cos/tan/atan2 go through the C runtime and are rounded when stored; they
// are the only operations that are not bit-reproducible (NOTES "Arithmetic").
export const f = Math.fround;
export const PI = f(3.1415927410125732);          // [0x7b49b8]
export const TWO_PI = f(2 * PI);                   // 0x8a6858, set at run time by FUN_0076ef90
export const HALF_PI = f(0.5 * PI);                // 0x8a672c
export const QUARTER_PI = f(0.25 * PI);            // 0x8a67fc

export const sinf = (a) => f(Math.sin(a));         // FUN_0053bfe0 -> fsin
export const cosf = (a) => f(Math.cos(a));         // FUN_0053bf50 -> fcos
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);   // FUN_005457a0

// ---- Vector3: plain [x, y, z] arrays of float32 values ------------------------------
export const v3 = (x = 0, y = 0, z = 0) => [f(x), f(y), f(z)];
export const sub = (a, b) => [f(a[0] - b[0]), f(a[1] - b[1]), f(a[2] - b[2])];            // FUN_0053d1e0: this - v
export const add = (a, b) => [f(a[0] + b[0]), f(a[1] + b[1]), f(a[2] + b[2])];            // FUN_0053d140
export const scale = (a, s) => [f(a[0] * s), f(a[1] * s), f(a[2] * s)];                   // FUN_0053d2b0
export const dot = (a, b) => f(f(f(a[0] * b[0]) + f(a[1] * b[1])) + f(a[2] * b[2]));      // FUN_00554800
export const length = (a) => f(Math.sqrt(dot(a, a)));                                     // FUN_0053d0b0
// FUN_0053d220 — cross(this, v)
export const cross = (a, b) => [
  f(f(a[1] * b[2]) - f(a[2] * b[1])),
  f(f(a[2] * b[0]) - f(a[0] * b[2])),
  f(f(a[0] * b[1]) - f(a[1] * b[0])),
];
// FUN_0053d030 — a zero (or non-positive, or NaN) length leaves the vector UNCHANGED
export function normalize(a) {
  const l = length(a);
  if (!(l > 0)) return [a[0], a[1], a[2]];
  const inv = f(1 / l);
  return [f(inv * a[0]), f(inv * a[1]), f(inv * a[2])];
}

// ---- Matrix4f: 16 float32 in rows of 4, Direct3D row-vector convention ---------------
// m[r*4 + c]; the translation is row 3. Shader registers receive ROWS.
export const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);   // FUN_00591da0

// FUN_00592ab0 — `self.mul(B)` returns B × self. Each element is
// ((c0*r0 + c1*r1) + c2*r2) + c3*r3 with c = a column of self and r = a row of B.
// EVIDENCE: wunderbar.engine [PROVEN]
export function mul(self, B) {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = f(self[i] * B[j * 4]);
      s = f(s + f(self[4 + i] * B[j * 4 + 1]));
      s = f(s + f(self[8 + i] * B[j * 4 + 2]));
      s = f(s + f(self[12 + i] * B[j * 4 + 3]));
      out[j * 4 + i] = s;
    }
  }
  return out;
}

export function transpose(m) {                                   // FUN_00592610
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = m[r * 4 + c];
  return o;
}

// FUN_00592b50 — Vector4 through a matrix as the engine does it: out[r] = row r · v.
// Used with transpose(world) for the "object-space" positions, which is why those are
// NOT inverse-transformed (math-scene.md §6.4).
export function rowsDot(m, v) {
  const o = [0, 0, 0, 0];
  for (let r = 0; r < 4; r++) {
    let s = f(m[r * 4] * v[0]);
    s = f(s + f(m[r * 4 + 1] * v[1]));
    s = f(s + f(m[r * 4 + 2] * v[2]));
    s = f(s + f(m[r * 4 + 3] * v[3]));
    o[r] = s;
  }
  return o;
}

export const translation = (m) => [m[12], m[13], m[14]];         // FUN_00592740

// ---- rotations (Matrix3f builders at 0x591650 / 0x5916b0 / 0x591710), as 3x3 rows ----
const rotX = (a) => { const c = cosf(a); const s = sinf(a); return [1, 0, 0, 0, c, s, 0, f(-s), c]; };
const rotY = (a) => { const c = cosf(a); const s = sinf(a); return [c, 0, f(-s), 0, 1, 0, s, 0, c]; };
const rotZ = (a) => { const c = cosf(a); const s = sinf(a); return [c, s, 0, f(-s), c, 0, 0, 0, 1]; };
// FUN_00591c70 — Matrix3f `self.mul(B)` = B × self, dot = (c0*r0 + c1*r1) + c2*r2
function mul3(self, B) {
  const o = new Array(9);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = f(self[j] * B[i * 3]);
      s = f(s + f(self[3 + j] * B[i * 3 + 1]));
      s = f(s + f(self[6 + j] * B[i * 3 + 2]));
      o[i * 3 + j] = s;
    }
  }
  return o;
}
// FUN_00591770(a1, a2, a3) = Rz(a1) × Ry(a2) × Rx(a3): the FIRST angle turns about Z and
// the THIRD about X.
export const euler3 = (a1, a2, a3) => mul3(mul3(rotX(a3), rotY(a2)), rotZ(a1));

// FUN_005a56e0 — Node local matrix = S × (T × R): the position is rotated by the node's
// own rotation, and the upper 3x3 is diag(scale) × R.
export function localMatrix(position, rotation, scl) {
  const T = identity(); T[12] = position[0]; T[13] = position[1]; T[14] = position[2];
  const R3 = euler3(rotation[0], rotation[1], rotation[2]);
  const R = identity();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r * 4 + c] = R3[r * 3 + c];
  const S = identity(); S[0] = scl[0]; S[5] = scl[1]; S[10] = scl[2];
  return mul(mul(R, T), S);
}

// FUN_00592240(fovA, fovB, near, far): m00 = 1/tan(fovA/2), m11 = 1/tan(fovB/2).
// The camera calls it with fovB = AspectRatio * FieldOfView (FUN_005a2df0) — the aspect
// scales the ANGLE, not the tangent.
export function perspective(fovA, fovB, near, far) {
  const P = new Float32Array(16);
  P[0] = f(1 / Math.tan(f(fovA * 0.5)));
  P[5] = f(1 / Math.tan(f(fovB * 0.5)));
  const q = f(far / f(far - near));
  P[10] = q; P[14] = f(f(-q) * near); P[11] = 1;
  return P;
}

// FUN_005a2c50, mode 1 — look-at (left-handed) from the camera's POSITION MEMBER, not
// from its world matrix
export function lookAt(P, target, up) {
  const z = normalize(sub(target, P));
  const x = normalize(cross(up, z));
  const y = normalize(cross(z, x));
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    f(-dot(x, P)), f(-dot(y, P)), f(-dot(z, P)), 1,
  ]);
}
