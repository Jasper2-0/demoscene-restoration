// math.js — Noir 3D 1.0 (2004) Vector3 / Matrix3 / Matrix4 as the show uses them.
//
// CONVENTION. The 2004 engine keeps matrices row-major for COLUMN vectors (translation at
// float indices 3, 7, 11 — Matrix4::SetTranslation 0x51a360 -> 0x51e920) and its HLSL
// multiplies mul(M, v); D3DX uploads a float4x4 column-major, so shader register i holds
// COLUMN i of the engine's matrix. Here every matrix is kept TRANSPOSED — Direct3D's
// row-vector form, m[r*4+c], translation in row 3 — so that register i receives row i,
// exactly as recorded (g8: worldTransform c3 = the node's position).
//
// ROTATIONS (Matrix3::SetRotation 0x51d1a0): Rx(x), Ry(y), Rz(z) built by the 9-float
// constructor 0x520000 as the standard column-vector axis matrices — the wrappers
// 0x51d310 / 0x51d340 call 0x508ce0 = COS (CRT 0x5eab14 executes fcos) and 0x50ab30 =
// SIN (0x5eabf4, fsin) — and composed (Rx · Ry) · Rz (0x5201f0 twice). For column vectors
// that applies Rz first, then Ry, then Rx.
// NODE LOCAL MATRIX (Node vtable +0x18, 0x57bbd0): T(position) · R(rotation) · S(scale).
//
// ARITHMETIC. x87 at 24-bit precision (the device is created without FPU_PRESERVE), so
// every + − × ÷ √ rounds to float32 (Math.fround) in the original's order. sin/cos come
// from the CRT's fsin/fcos and are rounded where the caller stores them.
export const f = Math.fround;
export const sinf = (a) => f(Math.sin(a));        // 0x50ab30
export const cosf = (a) => f(Math.cos(a));        // 0x508ce0
export const PI = f(Math.PI);

// ---- Vector3: [x, y, z] of float32 values -------------------------------------------
export const v3 = (x = 0, y = 0, z = 0) => [f(x), f(y), f(z)];
export const sub = (a, b) => [f(a[0] - b[0]), f(a[1] - b[1]), f(a[2] - b[2])];
export const add = (a, b) => [f(a[0] + b[0]), f(a[1] + b[1]), f(a[2] + b[2])];
export const scale = (a, s) => [f(a[0] * s), f(a[1] * s), f(a[2] * s)];
export const dot = (a, b) => f(f(f(a[0] * b[0]) + f(a[1] * b[1])) + f(a[2] * b[2]));
export const length = (a) => f(Math.sqrt(dot(a, a)));
export const cross = (a, b) => [
  f(f(a[1] * b[2]) - f(a[2] * b[1])),
  f(f(a[2] * b[0]) - f(a[0] * b[2])),
  f(f(a[0] * b[1]) - f(a[1] * b[0])),
];
// 0x55cdb0: inv = 1 / length (fdivr 1.0), then each component × inv; no zero guard
export function normalize(a) {
  const inv = f(1 / length(a));
  return [f(inv * a[0]), f(inv * a[1]), f(inv * a[2])];
}

// ---- Matrix4 (row-vector form, see above) -------------------------------------------
export const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

// A × B, each element ((a0·b0 + a1·b1) + a2·b2) + a3·b3 in float32
// EVIDENCE: push-the-tempo.engine [PROVEN]
export function mul(A, B) {
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      let s = f(A[r * 4] * B[c]);
      s = f(s + f(A[r * 4 + 1] * B[4 + c]));
      s = f(s + f(A[r * 4 + 2] * B[8 + c]));
      s = f(s + f(A[r * 4 + 3] * B[12 + c]));
      o[r * 4 + c] = s;
    }
  }
  return o;
}

export function transpose(m) {
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = m[r * 4 + c];
  return o;
}

// out[r] = row r · v (four terms, float32) — with the WORLD matrix in row-vector form this
// is the engine's "object-space" position: transpose, not inverse (g8 osViewPosition,
// osLightPosition, including their w = position · translation + 1)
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

export function translationMatrix(x, y, z) { const m = identity(); m[12] = f(x); m[13] = f(y); m[14] = f(z); return m; }

// Matrix3::SetRotation(x, y, z) 0x51d1a0, returned as a 4x4 in row-vector form
// (= the transpose of the engine's (Rx·Ry)·Rz).
export function rotationMatrix(x, y, z) {
  const cx = cosf(x), sx = sinf(x), cy = cosf(y), sy = sinf(y), cz = cosf(z), sz = sinf(z);
  // engine (column-vector) matrices, row-major
  const Rx = [1, 0, 0, 0, cx, f(-sx), 0, sx, cx];
  const Ry = [cy, 0, sy, 0, 1, 0, f(-sy), 0, cy];
  const Rz = [cz, f(-sz), 0, sz, cz, 0, 0, 0, 1];
  const m3 = (A, B) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = f(f(f(A[r * 3] * B[c]) + f(A[r * 3 + 1] * B[3 + c])) + f(A[r * 3 + 2] * B[6 + c])); return o; };
  const R = m3(m3(Rx, Ry), Rz);
  const m = identity();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[c * 4 + r] = R[r * 3 + c];
  return m;
}

export function scaleMatrix(x, y, z) { const m = identity(); m[0] = f(x); m[5] = f(y); m[10] = f(z); return m; }

// Node local = T · R · S (column vectors) = S × R × T here
export const localMatrix = (pos, rot, scl) => mul(mul(scaleMatrix(scl[0], scl[1], scl[2]), rotationMatrix(rot[0], rot[1], rot[2])), translationMatrix(pos[0], pos[1], pos[2]));

// Left-handed look-at, Direct3D row-vector form (g8: camera (-330,500,400) -> target
// (-330,500,0): x axis (-1,0,0), the recorded projViewTransform)
export function lookAt(P, target, up) {
  const z = normalize(sub(target, P));
  const x = normalize(cross(up, z));
  const y = normalize(cross(z, x));                       // 0x5770e0 normalises all three (0x55cdb0)
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    f(-dot(x, P)), f(-dot(y, P)), f(-dot(z, P)), 1,
  ]);
}

// Left-handed perspective: m00 = m11·? (aspect), m11 = 1/tan(fov/2), q = far/(far-near)
// (g8: fov 0.785398, aspect 1 -> ±2.41421342, q 1.00020003, -q·near)
export function perspective(fov, aspect, near, far) {
  const P = new Float32Array(16);
  const yScale = f(1 / f(Math.tan(f(fov / 2))));
  P[0] = f(yScale / aspect); P[5] = yScale;
  const q = f(far / f(far - near));
  P[10] = q; P[11] = 1; P[14] = f(f(-q) * near);
  return P;
}
