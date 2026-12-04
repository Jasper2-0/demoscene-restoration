import { refineGrid, immediateLayout, submitImmediate } from './refine.js';
import { Mat4 } from '../shared/mathlib.js';
// 0x411ba0 stores every rounded value with FISTP under the default control word (no FLDCW in the
// function): round to nearest, ties to EVEN. Math.round rounds ties up — at 8.0 s that sampled
// round(520.5) as 521 where the executable reads 520 (call stream, window s8).
import { fist32 } from '../shared/x87.mjs';

// The wave field's camera is Y-UP: right = normalize(forward × Y), up = right × forward. The
// shared lookAtMatrix is the EXP scenes' Z-up one, which rolled this camera ~126°.
// OBSERVED (call-stream oracle, 2026-12-03, window s20 = 20.0..20.4 s): this reproduces every
// glLoadMatrixf the original issues for both passes to < 6e-7, with the second pass's eye 300
// lower in x than the first's.
function lookAtYUp(eye, target) {
  const f = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
  const fl = Math.hypot(...f); f[0] /= fl; f[1] /= fl; f[2] /= fl;
  const r = [-f[2], 0, f[0]];                         // forward × (0,1,0)
  const rl = Math.hypot(...r); r[0] /= rl; r[2] /= rl;
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const m = new Mat4();
  m.m.set([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
  return m;
}

const CAMERA_BOUNDARIES = Object.freeze([0, 6, 7, 12, 45, 46, 66]);
const CAMERA_X = Object.freeze([400, 0, -3500, -5300, -6300, -5800, -5800]);
const CAMERA_Z = Object.freeze([0, -530, 0, 30, -330, 300, 400]);

function lerp(a, b, t) { return a + (b - a) * t; }

function cameraChannel(values, seconds) {
  let segment = CAMERA_BOUNDARIES.length - 2;
  for (let index = 0; index < CAMERA_BOUNDARIES.length - 1; index++) {
    if (seconds <= CAMERA_BOUNDARIES[index + 1]) {
      segment = index;
      break;
    }
  }
  const start = CAMERA_BOUNDARIES[segment];
  const end = CAMERA_BOUNDARIES[segment + 1];
  const progress = Math.max(0, Math.min(1, (seconds - start) / (end - start)));
  return lerp(values[segment], values[segment + 1], progress);
}

// THE TWO CHANNELS FEED THE OPPOSITE AXES. `CAMERA_X` drives the eye's Z and
// `CAMERA_Z` drives its X — they were wired to the axis their names suggest, and
// the names are the only thing that ever said so.
//
// Recovered from the executable's own modelview, not fitted: apitrace records
// glLoadMatrixf values (the +opengl channel logs only the pointer), and inverting
// one with eye = -R^T t gives the eye directly. Three instants, two of them at the
// SAME local time through different `cameraStart`s, agree to better than 0.005
// units on all three axes:
//
//   show     local    eye x        eye y       eye z
//   20.123   20.123     -9.56      713.72   -3746.15
//  102.100   20.100    -58.33      435.51   -3745.45
//  130.333   48.333    359.48     1451.35   -4000.00
//
// The z column is what exposes it. `CAMERA_Z` spans -530..400, so `CAMERA_Z + 1800`
// can only ever land in [1270, 2200] and could never produce -3746 — while
// `CAMERA_X + 1800` gives -3746.15, -3745.45 and exactly -4000.00 at those three
// local times. Two instants had looked like "z is roughly constant"; the third
// killed that reading and named the cause.
//
// The y term and the fixed target were CORRECT and are unchanged — y matches to
// 0.002 at all three instants, and eye - target reproduces the observed back vector.
export function energiaWaveCamera(seconds, cameraStart = 0) {
  const cameraSeconds = seconds - cameraStart;
  return {
    eye: [
      cameraChannel(CAMERA_Z, cameraSeconds) + Math.sin(seconds * 0.4) * 50 + 300,
      Math.sin(seconds * 0.3) * 600 + 860,
      cameraChannel(CAMERA_X, cameraSeconds) + 1800,
    ],
    target: [0, 1100, 0],
  };
}

// 0x411ba0(buffer, base, base, amp, amp, freqW, freqH): width = FISTP(sin(t · freqW) · amp + base)
// with t the float clock [0x55a1ac] and freq/amp FLOAT arguments (FMUL float ptr [ESP+…]); the
// callers push them as immediates — 0x411e10 (first pass) and 0x4123c7 (second pass). The double
// literal 0.853 sits 1.5e-8 off the float, which moves the rounding boundary of the dimension.
const FREQ_W1 = 0.853;    // [0x411e21]
const FREQ_H1 = 0.9854;   // [0x411e1c]
const FREQ_W2 = 2.853;    // [0x4123d3]
const FREQ_H2 = 2.9854;   // [0x4123ce]
const f32 = Math.fround;

export function energiaWaveDimensions(seconds, secondPass = false) {
  const t = f32(seconds);
  return secondPass
    ? [fist32(Math.sin(t * f32(FREQ_W2)) * 10 + 40),
      fist32(Math.sin(t * f32(FREQ_H2)) * 10 + 40)]
    : [fist32(Math.sin(t * f32(FREQ_W1)) * 14 + 24),
      fist32(Math.sin(t * f32(FREQ_H1)) * 14 + 24)];
}

function modulo(value, divisor) {
  const result = value % divisor;
  return result < 0 ? result + divisor : result;
}

// FUN_00401dd0(p, q, out): out = p × q, each component stored as a float. 0x411e10 calls it on two
// VERTEX POSITIONS — (row, col) × (row, col+1) for the first triangle, (row+1, col) × (row+1, col+1)
// for the second — not on edge vectors, and sends the result unnormalised (GL_NORMALIZE is on).
// Call stream s8: (−3000,−1253,−3000) × (−2800,−1463,−3000) = (−630000, −600000, 880600) as traced.
// The float products are exact in a double, so the double difference rounds once, as x87 does.
function positionCross(p, q) {
  return [
    Math.fround(q[2] * p[1] - q[1] * p[2]),
    Math.fround(q[0] * p[2] - p[0] * q[2]),
    Math.fround(p[0] * q[1] - q[0] * p[1]),
  ];
}

/** Energia's wave1.raw grid generator at 0x411ba0. */
function buildGrid(bytes, seconds, secondPass) {
  const [width, height] = energiaWaveDimensions(seconds, secondPass);
  const vertices = new Array(width * height);
  // 0x411c0f / 0x411c25 FSTP the steps to FLOAT: 255 / 18 in double makes column 3 an exact
  // 42.5 tie (FISTP rounds to even), the float step does not — s133 at 134 s showed it.
  const xStep = Math.fround(255 / (width - 1));
  const zStep = Math.fround(255 / (height - 1));
  for (let row = 0; row < height; row++) {
    const zFraction = row / (height - 1);
    const sampleY = modulo(fist32(seconds * 54 + zStep * row), 255);
    for (let column = 0; column < width; column++) {
      const xFraction = column / (width - 1);
      const sampleX = modulo(fist32(seconds * 64 + xStep * column), 255);
      const value = bytes[sampleY * 256 + sampleX];
      const gray = (fist32(value * 0.5 + 127) & 0xff) / 255;
      vertices[row * width + column] = {
        position: [xFraction * 6000 - 3000, value * 10 - 2333, zFraction * 6000 - 3000],
        color: [gray, gray, gray, 155 / 255],
      };
    }
  }
  return { width, height, vertices };
}

// ---- REMASTER ONLY (`?remaster`, mgl.meshDetail > 1). Never reached at detail 1, where
// buildGrid/drawGrid above run unchanged — remaster-inert holds that bit for bit.
//
// THE SAME FIELD, SMOOTHER (refine.js). The original grid is built exactly as above — its
// animated size, its FISTP'd samples — and only then refined: (w−1)·k+1 by (h−1)·k+1 vertices,
// heights and greys on a Catmull-Rom surface through every original vertex, x and z on the
// original's own linear spacing. The grid keeps breathing because the coarse grid does. The
// normal keeps the original's rule (a cross of two vertex POSITIONS, 0x401dd0), applied to the
// finer vertices, so the sphere map follows the smooth surface.
//
// Triangles, winding and per-triangle normals exactly as drawGrid above, at the finer size.
// Typed arrays and prebuilt immediate records (refine.js submitImmediate) rather than an object
// per vertex and three calls per corner (2026-12-04, bench-remaster.mjs): the first version's
// frames are reproduced bit for bit. MiniGL holds 65536 vertices, so the batch is split at
// triangle boundaries every few rows (the detail-1 path keeps its single, recorded batch).
const fine = { pos: null, gray: null, block: null };
function drawFinePass(mgl, bytes, seconds, secondPass, detail) {
  const coarse = buildGrid(bytes, seconds, secondPass);
  const { fineRows: H, fineCols: W, data } = refineGrid({
    rows: coarse.height, cols: coarse.width, components: 2, k: detail,
    get: (r, c, comp) => {
      const v = coarse.vertices[r * coarse.width + c];
      return comp === 0 ? v.position[1] : v.color[0];
    },
  });
  if (!fine.pos || fine.pos.length < W * H * 3) { fine.pos = new Float64Array(W * H * 3); fine.gray = new Float64Array(W * H); }
  const pos = fine.pos, gray = fine.gray;
  for (let row = 0; row < H; row++) for (let column = 0; column < W; column++) {
    const i = row * W + column;
    pos[i * 3] = column / detail / (coarse.width - 1) * 6000 - 3000;
    pos[i * 3 + 1] = data[i * 2];
    pos[i * 3 + 2] = row / detail / (coarse.height - 1) * 6000 - 3000;
    gray[i] = Math.max(0, Math.min(1, data[i * 2 + 1]));
  }
  const L = immediateLayout(mgl), S = L.stride, n = (W - 1) * (H - 1) * 6;
  if (!fine.block || fine.block.length < n * S) fine.block = new Float32Array(n * S);
  const B = fine.block, uv0 = mgl.curUV[0], uv1 = mgl.curUV[1], alpha = 155 / 255;
  let o = 0, nx = 0, ny = 0, nz = 0, lastGray = 0;
  const emit = (i) => {
    B[o + L.pos] = pos[i * 3]; B[o + L.pos + 1] = pos[i * 3 + 1]; B[o + L.pos + 2] = pos[i * 3 + 2];
    B[o + L.uv0] = uv0[0]; B[o + L.uv0 + 1] = uv0[1]; B[o + L.uv1] = uv1[0]; B[o + L.uv1 + 1] = uv1[1];
    const g = gray[i];
    B[o + L.color] = g; B[o + L.color + 1] = g; B[o + L.color + 2] = g; B[o + L.color + 3] = alpha;
    B[o + L.normal] = nx; B[o + L.normal + 1] = ny; B[o + L.normal + 2] = nz;
    o += S; lastGray = g;
  };
  // positionCross(p, q) for vertices i (p) and j (q), into nx ny nz
  const cross = (i, j) => {
    const p0 = pos[i * 3], p1 = pos[i * 3 + 1], p2 = pos[i * 3 + 2], q0 = pos[j * 3], q1 = pos[j * 3 + 1], q2 = pos[j * 3 + 2];
    nx = Math.fround(q2 * p1 - q1 * p2); ny = Math.fround(q0 * p2 - p0 * q2); nz = Math.fround(p0 * q1 - q0 * p1);
  };
  for (let row = 0; row < H - 1; row++) for (let column = 0; column < W - 1; column++) {
    const a = row * W + column, b = a + 1, c = a + W, d = c + 1;
    cross(a, b); emit(c); emit(b); emit(a);
    cross(c, d); emit(d); emit(b); emit(c);
  }
  // batches at triangle boundaries, a whole number of rows each
  const perBatch = Math.max(1, Math.floor(60000 / (6 * (W - 1)))) * (W - 1) * 6;
  for (let start = 0; start < n; start += perBatch) submitImmediate(mgl, mgl.TRIANGLES, B, start, Math.min(perBatch, n - start));
  // leave the current colour and normal where the per-corner calls would have
  mgl.color4(lastGray, lastGray, lastGray, alpha);
  mgl.normal3(nx, ny, nz);
}

function drawPass(mgl, bytes, seconds, secondPass) {
  const detail = mgl.meshDetail ?? 1;
  if (detail > 1) drawFinePass(mgl, bytes, seconds, secondPass, detail);
  else drawGrid(mgl, buildGrid(bytes, seconds, secondPass));
}

function emitVertex(mgl, vertex) {
  mgl.color4(...vertex.color);
  mgl.vertex3(...vertex.position);
}

function drawGrid(mgl, grid) {
  const { width, height, vertices } = grid;
  mgl.begin(mgl.TRIANGLES);
  for (let row = 0; row < height - 1; row++) {
    for (let column = 0; column < width - 1; column++) {
      const a = vertices[row * width + column];
      const b = vertices[row * width + column + 1];
      const c = vertices[(row + 1) * width + column];
      const d = vertices[(row + 1) * width + column + 1];
      mgl.normal3(...positionCross(a.position, b.position));
      emitVertex(mgl, c); emitVertex(mgl, b); emitVertex(mgl, a);
      mgl.normal3(...positionCross(c.position, d.position));
      emitVertex(mgl, d); emitVertex(mgl, b); emitVertex(mgl, c);
    }
  }
  mgl.end();
}

/** Energia's two-pass 0x411e10 height-field renderer. */
export class EnergiaWaveFieldEffect {
  constructor(mgl, waveBytes, { dust, gradient }) {
    if (waveBytes.byteLength !== 256 * 256) {
      throw new Error(`wave1.raw: expected 65536 bytes, found ${waveBytes.byteLength}`);
    }
    this.mgl = mgl;
    this.waveBytes = waveBytes;
    this.dust = dust;
    this.gradient = gradient;
  }

  render(seconds, { clear = false, cameraStart = 0 } = {}) {
    const { mgl } = this;
    if (clear) mgl.clear();
    const aspect = mgl.gl.drawingBufferHeight / mgl.gl.drawingBufferWidth;
    const camera = energiaWaveCamera(seconds, cameraStart);

    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadIdentity();
    // x half-width 2.9, y 2.9·aspect: the original's projection (x scale .3448, y .4598 at 4:3);
    // the two were swapped
    mgl.frustum(-2.9, 2.9, -aspect * 2.9, aspect * 2.9, 1, 5000);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadMatrix(lookAtYUp(camera.eye, camera.target));
    mgl.rotate(60, 1, 0, 0);

    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(true);
    mgl.bindTexture(this.dust);
    mgl.texEnv({ mode: 'modulate' });
    mgl.texGenSphereMap(true);
    // glEnable(GL_NORMALIZE) right after the texgen enables (s8 call 15509): the sphere map reads
    // the grid's huge unnormalised normals (|n| ~ 1e6) normalised, as GL does with it on.
    mgl.enableNormalize(true);
    // no GL_TEXTURE write: the original never selects it here, so the matrix left in force
    // (identity, or mode 4's from the previous frame — main.js) applies.
    mgl.enableLighting(false);
    mgl.enableCullFace(true);
    mgl.cullFace(mgl.BACK);
    mgl.enableDepthTest(true);
    mgl.depthMask(true);
    // The first pass is OPAQUE: glDisable(GL_BLEND), then the SRC_ALPHA factors are set for later
    // (trace s20 calls 15511/15512; every window s0–s125). Its colour alpha 0.61 is not used.
    mgl.enableBlend(false);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE_MINUS_SRC_ALPHA);
    mgl.shadeModel(mgl.FLAT);   // glShadeModel(GL_FLAT) before each pass (call streams s0–s125)
    drawPass(mgl, this.waveBytes, seconds, false);

    mgl.bindTexture(this.gradient);
    // the second pass loads its OWN camera (eye 300 lower in x), then scales, then rotates
    mgl.loadMatrix(lookAtYUp([camera.eye[0] - 300, camera.eye[1], camera.eye[2]], camera.target));
    mgl.scale(1.25, 1.25, 1.25);
    mgl.rotate(60, 1, 0, 0);
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_COLOR, mgl.ONE);
    mgl.shadeModel(mgl.FLAT);
    drawPass(mgl, this.waveBytes, seconds, true);
    // after the second pass: texgen off, SMOOTH, glDisable(GL_NORMALIZE) (s8 calls 44511–44514)
    mgl.texGenSphereMap(false);
    mgl.shadeModel(mgl.SMOOTH);
    mgl.enableNormalize(false);
  }
}
