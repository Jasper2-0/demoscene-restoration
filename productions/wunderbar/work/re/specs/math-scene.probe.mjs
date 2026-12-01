#!/usr/bin/env node
// PURPOSE:    Numeric probe for specs/math-scene.md: re-derive recorded shader matrices of
//             wunderbar from the formulas read out of the listing (Matrix4f multiply
//             FUN_00592ab0, perspective FUN_00592240, Matrix3 Euler FUN_00591770, Node local
//             matrix FUN_005a56e0, renderer composites FUN_0058ca50) and compare with the
//             recorded D3D9 constants.
// INVOCATION: node productions/wunderbar/work/re/specs/math-scene.probe.mjs
// MODE:       REPORT (prints every comparison; exit 0 always unless a recording is missing -> 77)
// OBSERVABLE: per-number equality (float32 bit-exact, or max abs error) between a formula
//             and a recorded register value.
// UNITS:      angles in radians; matrices as 4 rows of 4 float32 (engine row r = register r).
// LIMITATIONS: the camera position/target and light-2 position are effect inputs that this
//             probe does NOT derive; it takes the recorded view matrix (particle draw, world
//             = identity) as V and only checks the algebra built on top of it. x87 precision
//             mode is tried both ways (round every op to float32 / round only on store).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const work = path.resolve(here, '..', '..');
const { drawStates } = await import(pathToFileURL(path.join(work, 'tools', 'drawstate.mjs')).href);
const load = (rec) => {
  const f = path.join(work, 'oracle', 'out', rec, 'frame.json');
  if (!fs.existsSync(f)) { console.log(`SKIP ${rec}: no frame.json`); process.exit(77); }
  // constants are keyed 'name@cN'; expose them by bare name
  const bare = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.split('@')[0], v]));
  return drawStates(JSON.parse(fs.readFileSync(f, 'utf8'))).map((d) => ({ ...d, vsConstants: bare(d.vsConstants), psConstants: bare(d.psConstants) }));
};

const f = Math.fround;
// two arithmetic models: P24 = every x87 result rounded to float32; P53 = double until stored
const models = {
  P24: { mul: (a, b) => f(a * b), add: (a, b) => f(a + b), div: (a, b) => f(a / b), sub: (a, b) => f(a - b) },
  P53: { mul: (a, b) => a * b, add: (a, b) => a + b, div: (a, b) => a / b, sub: (a, b) => a - b },
};
const bits = (x) => { const b = new DataView(new ArrayBuffer(4)); b.setFloat32(0, x); return b.getUint32(0); };
const same = (a, b) => bits(a) === bits(b) || (a === 0 && b === 0);

// FUN_00592ab0: this.mul(B) -> result[j][i] = dot(this.column(i), B.row(j))  ==  (B x this)
// dot (FUN_00592f00): ((c0*r0 + c1*r1) + c2*r2) + c3*r3, fld this-element, fmul arg-element.
const mul = (m, self, B) => {
  const out = [[], [], [], []];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let s = m.mul(self[0][i], B[j][0]);
    s = m.add(s, m.mul(self[1][i], B[j][1]));
    s = m.add(s, m.mul(self[2][i], B[j][2]));
    s = m.add(s, m.mul(self[3][i], B[j][3]));
    out[j][i] = f(s);
  }
  return out;
};
const ident = () => [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const cosf = (a) => f(Math.cos(a)), sinf = (a) => f(Math.sin(a));
// Matrix3 rotations as read at 591650 / 5916b0 / 591710 (rows)
const rotX = (a) => { const c = cosf(a), s = sinf(a); return [[1, 0, 0], [0, c, s], [0, -s, c]]; };
const rotY = (a) => { const c = cosf(a), s = sinf(a); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; };
const rotZ = (a) => { const c = cosf(a), s = sinf(a); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };
// FUN_00591c70: this.mul(B) = B x this ; dot = (c0*r0 + c1*r1) + c2*r2 (FUN_00554800)
const mul3 = (m, self, B) => {
  const out = [[], [], []];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    let s = m.mul(self[0][j], B[i][0]);
    s = m.add(s, m.mul(self[1][j], B[i][1]));
    s = m.add(s, m.mul(self[2][j], B[i][2]));
    out[i][j] = f(s);
  }
  return out;
};
// FUN_00591770(a1,a2,a3): rotX(a3).mul(rotY(a2)).mul(rotZ(a1)) = Rz(a1) x Ry(a2) x Rx(a3)
const euler = (m, a1, a2, a3) => mul3(m, mul3(m, rotX(a3), rotY(a2)), rotZ(a1));
// FUN_005a56e0: local = R.mul(T).mul(S) = S x (T x R)
const local = (m, pos, rot, scl) => {
  const T = ident(); T[3][0] = pos[0]; T[3][1] = pos[1]; T[3][2] = pos[2];
  const R3 = euler(m, rot[0], rot[1], rot[2]);
  const R = ident(); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r][c] = R3[r][c];
  const S = ident(); S[0][0] = scl[0]; S[1][1] = scl[1]; S[2][2] = scl[2];
  return mul(m, mul(m, R, T), S);
};
// FUN_00592240(fovA, fovB, near, far)
const persp = (m, fovA, fovB, near, far) => {
  const P = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  P[0][0] = f(1 / Math.tan(f(fovA * 0.5)));
  P[1][1] = f(1 / Math.tan(f(fovB * 0.5)));
  const q = f(m.div(far, m.sub(far, near)));
  P[2][2] = q; P[3][2] = f(m.mul(-q, near)); P[2][3] = 1;
  return P;
};

const report = (label, got, want) => {
  const g = got.flat(), w = want.flat();
  let exact = 0, maxErr = 0;
  for (let k = 0; k < w.length; k++) { if (same(g[k], w[k])) exact++; maxErr = Math.max(maxErr, Math.abs(g[k] - w[k])); }
  console.log(`${exact === w.length ? 'EXACT ' : 'APPROX'} ${label}: ${exact}/${w.length} float32-identical, max abs err ${maxErr.toExponential(2)}`);
};

const PI = f(3.1415927410125732);            // 0x7b49b8 / 0x7ac020
const FOV = f(0.25 * PI);                    // 0x8a67fc = [7b1fd4]*[7b49b8], Camera ctor default
for (const rec of ['f25', 'f5']) {
  const ds = load(rec);
  const d1 = ds[1].vsConstants, d3 = ds[3].vsConstants, d2 = ds[2].vsConstants;
  console.log(`\n== ${rec}`);
  for (const [name, m] of Object.entries(models)) {
    console.log(`-- arithmetic model ${name}`);
    const P = persp(m, FOV, f(0.75 * FOV), 1, 5000);
    report('projTransform = persp(pi/4, 0.75*pi/4, 1, 5000)          [draw 3]', P, d3.projTransform);
    const W = local(m, [0, 0, 0], [0, 0, f(0.5 * PI)], [f(0.1), f(0.1), f(0.1)]);
    report('worldTransform = S x T x R, rot=(0,0,pi/2), scale 0.1    [draw 1]', W, d1.worldTransform);
    const V = d3.viewWorldTransform;         // particle draw: world = identity (assumed), so this is V
    const Wr = d1.worldTransform, Pr = d3.projTransform;
    const WV = mul(m, V, Wr);                // view.mul(world) = W x V
    report('viewWorldTransform rows 0..2 = view.mul(world)           [draw 1]', WV.slice(0, 3), d1.viewWorldTransform);
    const WVP = mul(m, mul(m, Pr, V), Wr);   // proj.mul(view).mul(world) = W x (V x P)
    report('transform = proj.mul(view).mul(world)                    [draw 1]', WVP, d1.transform);
    // FUN_0058ca50: os position = Vector4(p,1) transformed by transpose(world) (FUN_00592b50)
    const os = (p) => { const v = [p[0], p[1], p[2], 1]; return [0, 1, 2, 3].map((r) => { let s = m.mul(Wr[r][0], v[0]); s = m.add(s, m.mul(Wr[r][1], v[1])); s = m.add(s, m.mul(Wr[r][2], v[2])); s = m.add(s, m.mul(Wr[r][3], v[3])); return f(s); }); };
    report('osLightPosition = (lightPosition,1) . transpose(world)   [draw 1]', [os(d1.lightPosition[0])], d1.osLightPosition);
    report('osLightPosition = (lightPosition,1) . transpose(world)   [draw 2]', [os(d2.lightPosition[0])], d2.osLightPosition);
    // camera position recovered from V (not exact): p_j = -sum_i V[3][i]*V[j][i]
    const p = [0, 1, 2].map((j) => -(V[3][0] * V[j][0] + V[3][1] * V[j][1] + V[3][2] * V[j][2]));
    report('osViewPosition = (camPos,1) . transpose(world), camPos from V^-1 [draw 1]', [os(p)], d1.osViewPosition);
    // look-at structure (FUN_005a2c50): x = normalize(cross(up, z)), y = normalize(cross(z, x)), up=(0,1,0)
    const z = [V[0][2], V[1][2], V[2][2]];
    const cross = (a, b) => [f(f(a[1] * b[2]) - f(a[2] * b[1])), f(f(a[2] * b[0]) - f(a[0] * b[2])), f(f(a[0] * b[1]) - f(a[1] * b[0]))];
    const norm = (a) => { const l = f(Math.sqrt(f(f(f(a[0] * a[0]) + f(a[1] * a[1])) + f(a[2] * a[2])))); const i = f(1 / l); return a.map((c) => f(i * c)); };
    const x = norm(cross([0, 1, 0], z)), y = norm(cross(z, x));
    report('view column 0 = normalize(cross((0,1,0), zaxis))         [draw 3]', [x], [[V[0][0], V[1][0], V[2][0]]]);
    report('view column 1 = normalize(cross(zaxis, xaxis))           [draw 3]', [y], [[V[0][1], V[1][1], V[2][1]]]);
    console.log(`       camera position implied by V: (${p.map((c) => c.toFixed(4)).join(', ')})`);
  }
}
{
  const ds = load('g45');
  console.log('\n== g45 draw 3 (transform only; eye (0,0,200) -> target (0,0,0) is an ASSUMED input)');
  const m = models.P24;
  const P = persp(m, FOV, f(0.75 * FOV), 1, 5000);
  const V = [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, -1, 0], [0, 0, 200, 1]]; // lookAtLH rows for that eye/target, up (0,1,0)
  report('transform = proj.mul(view)  (world = identity)', mul(m, P, V), ds[3].vsConstants.transform);
  const d1 = ds[1].vsConstants;
  const inv = d1.lightInvRange ?? ds[1].psConstants.lightInvRange;
  console.log(`       lightInvRange recorded ${inv[0][0]} ; 1/Range(XML 1000) = ${f(1 / 1000)}`);
  const Wr = d1.worldTransform; const L = d1.lightPosition[0];
  const os = [0, 1, 2, 3].map((r) => f(f(f(f(Wr[r][0] * L[0]) + f(Wr[r][1] * L[1])) + f(Wr[r][2] * L[2])) + f(Wr[r][3] * 1)));
  report('osLightPosition = (lightPosition,1) . transpose(world)   [draw 1]', [os], d1.osLightPosition);
  const s = Wr.slice(0, 3).map((r) => Math.hypot(r[0], r[1], r[2]));
  console.log(`       worldTransform row lengths ${s.map((c) => c.toFixed(5)).join(' ')} (XML Scale 3.84934)`);
}
