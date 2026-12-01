// procedural.js — the procedural-geometry effects: StaticTunnel, Harmonics, BlobTunnel,
// Plasma (work/re/specs/effects-b.md §2–§5), and HierarchyTest (constructed, never shown).
//
// Every formula below is the spec's listing pseudocode, float32 per operation in the x87
// evaluation order (`f` = Math.fround). sin/cos/sqrt/pow/atan go through the C runtime in
// the original and are rounded to float32 when the wrapper returns (sinf/cosf in math.js);
// they are the only steps that are not guaranteed bit-reproducible (NOTES "Arithmetic").
import { Effect } from '../effect.js';
import { Scene, Camera, PointLight, Model } from '../../engine/scene.js';
import { TriangleList } from '../../engine/mesh.js';
import { addGrid } from '../../engine/geometry.js';
import { EDGE_TABLE, TRI_TABLE } from '../../engine/mc-tables.js';
import { f, PI, TWO_PI, sinf, cosf, sub, add, scale, cross, normalize } from '../../engine/math.js';

const sqrtf = (x) => f(Math.sqrt(x));     // FUN_0053c800 -> fsqrt
const powf = (x, y) => f(Math.pow(x, y)); // FUN_0053c890 -> CRT 0x6c0a10 (body NOT READ; OBSERVED-by-signature)
const atanf = (x) => f(Math.atan(x));     // FUN_0053c7b0 -> fld1 ; fpatan (one argument)
// FUN_005457a0: max (0x547160: x > lo ? x : lo) first, then min (0x547190: v < hi ? v : hi)
const clampMaxMin = (x, lo, hi) => { const m = x > lo ? x : lo; return m < hi ? m : hi; };

// a new empty scene (the effects' "scene <name> -> this+4"); its default material's
// textures are loaded as demo.loadScene does for a file scene
async function newScene(demo, name) {
  const scene = new Scene(name);
  await demo.renderer.loadMaterial(scene.defaultMaterial);
  return scene;
}

// the light colour setters that take a Vector4: FUN_005b2210 / FUN_005b2290. Which members
// they write was not read (effects-b.md §0); every use in this file passes (1,1,1,1), the
// PointLight constructor's diffuse and specular, and the recorded draws show the ambient
// unchanged (0.5) where these are the only setters (g65 Harmonics, g85 Plasma). Taken as
// the Vector4 forms of setDiffuse / setSpecular — HYPOTHESIS, observable only if they are not.
const setLightVec1 = (l, c) => l.setDiffuse(c[0], c[1], c[2], c[3]);
const setLightVec2 = (l, c) => l.setSpecular(c[0], c[1], c[2], c[3]);
const ONE4 = [1, 1, 1, 1];

// FUN_00566350(S, T) on a material: the bump texture matrix rows (effects-b.md §0, §9.1)
const setBumpTexMatrix = (m, k) => { m.texMatrix.bumpS = [f(k), 0, 0, 0]; m.texMatrix.bumpT = [0, f(k), 0, 0]; };

// =====================================================================================
// §2 StaticTunnel — ctor FUN_00532db0, geometry FUN_005334f0, frame FUN_00533b20
// =====================================================================================

// FUN_00533460(u, S) — the tunnel's centre curve
function tunnelPath(u, S) {
  const z = f(f(-sinf(f(1.0 * u))) * f(S * 13.0));
  const y = f(sinf(f(2.0 * u)) * f(S * -15.0));
  const x = f(cosf(f(1.0 * u)) * f(S * -1.0));
  return [x, y, z];
}

// FUN_005334f0(S, R, N, M) — "TunnelGeom", built once
function buildTunnel(S, R, N, M) {
  const uScale = f(2.0 / TWO_PI);
  const vScale = f(100.0 / TWO_PI);
  const nVerts = N * M; const nTris = (N - 1) * (M - 1) * 2;
  const s = new TriangleList('TunnelGeom', nVerts, nTris);
  const P = new Float32Array(3 * nVerts); const UV = new Float32Array(2 * nVerts);
  let up = [0, 1, 0];                                   // [0x8a0438], carried from ring to ring
  let k = 0;
  for (let i = 0; i < N; i++) {
    const a0 = f(f(i * TWO_PI) / (N - 1));
    const a1 = f(f((i + 1) * TWO_PI) / (N - 1));
    const P0 = tunnelPath(a0, S); const P1 = tunnelPath(a1, S);
    const T = normalize(sub(P1, P0));
    up = normalize(cross(up, T));
    up = cross(T, up);                                  // not normalised
    const W = cross(up, T);                             // not normalised
    for (let j = 0; j < M; j++) {
      const ang = f(f(j * TWO_PI) / (M - 1));
      const r = f(f(cosf(f(f(f(TWO_PI * 4.0) * j) / (M - 1))) * f(10.3)) + R);
      const c = cosf(ang); const sn = sinf(ang);
      const D = add(scale(W, c), scale(up, sn));
      const p = add(P0, scale(D, r));
      P[3 * k] = p[0]; P[3 * k + 1] = p[1]; P[3 * k + 2] = p[2];
      UV[2 * k] = f(ang * uScale); UV[2 * k + 1] = f(a0 * vScale);
      k++;
    }
  }
  const I = new Uint16Array(3 * nTris);
  let q = 0;
  for (let i = 0; i < N - 1; i++) {
    const r0 = i * M; const r1 = (i + 1) * M;
    for (let j = 0; j < M - 1; j++) {
      const j0 = j; const j1 = j + 1;
      I[q++] = r1 + j1; I[q++] = r0 + j1; I[q++] = r0 + j0;
      I[q++] = r1 + j0; I[q++] = r1 + j1; I[q++] = r0 + j0;
    }
  }
  s.positions = P; s.uvs = UV; s.indices = I;
  s.prepare();                                          // vtbl +0x2c: normals (§1.3), tangents (§1.4)
  return s;
}

// EVIDENCE: wunderbar.effects [PROVEN]
export class StaticTunnel extends Effect {
  static async create(demo) {
    const e = new StaticTunnel('StaticTunnel');            // no parameters (§2.1)
    e.demo = demo;
    const scene = e.scene = await newScene(demo, 'StaticTunnel');
    const surface = buildTunnel(f(1000.0), f(40.0), 400, 30);
    const model = e.model = scene.root.add(new Model('Tunnel', surface));
    const cam = e.cam = scene.root.add(new Camera('Camera'));
    const light = e.light = scene.root.add(new PointLight('Light'));
    // §2.1 step 5: GlowFilter, RadialBlurFilter, MosaicFilter objects of the effect's own.
    // Only the radial blur one is written per frame (§2.3) and nothing in this class hands
    // any of them to the effect manager: per postfx.md §0 only a FilterEffect's onStart
    // installs a filter, so these never reach a frame. DEPENDENCY NOTE for the post-
    // processing implementer (engine/postfx.js / nds/effects/filters.js): the per-frame
    // values are kept here as plain data, `this.radialBlur = { center: [x, y], zoom }`, in
    // the terms of RadialBlurFilter.setCenter (0x5bbec0) / setZoom (0x5bbe40). If a
    // RadialBlurFilter class appears and it is ever shown that these objects matter (e.g.
    // a material cache shared through them), construct them here from it.
    e.radialBlur = { center: [0, 0], zoom: f(0.03) };    // ctor 5bbd50 values (postfx.md §6.5)
    surface.material = await demo.loadMaterial('.\\materials\\Tunnel.xml');
    setBumpTexMatrix(surface.material, 1.0);
    surface.material.shininess = f(20.0);                 // FUN_00565ab0; overrides the file's 10
    model.setPosition(0, 0, 0);
    setLightVec1(light, ONE4); setLightVec2(light, ONE4);
    light.setRange(5000);
    light.enabled = true;                                 // FUN_005a38a0
    const x = 0.0;
    const a = clampMaxMin(f(0.5 + x), 0, 1);
    const b = clampMaxMin(f(f(2.0 * x) + 0.5), 0, 1);
    light.setDiffuse(a, a, a, 0);                         // FUN_005b21e0
    light.setAmbient(a, a, f(1.0 - a), 0);                // FUN_005b2160
    light.setSpecular(b, b, b, 0);                        // FUN_005b2260
    scene.setCamera(cam);
    return e;
  }

  frame(t) {
    this.model.setPosition(0, 0, 0);
    this.model.setRotation(0, 0, 0);                      // FUN_005a39e0
    this.scene.setCamera(this.cam);
    this.radialBlur.center = [cosf(f(t * f(0.84))), sinf(f(t * f(0.78)))];   // FUN_005bbec0
    this.radialBlur.zoom = f(f(0.2) * f(0.015));                              // FUN_005bbe40
    const a = f(f(t * f(0.05)) * 3.0);
    const b = f(a + f(0.05));
    const camPos = tunnelPath(a, f(1000.0));
    const target = tunnelPath(b, f(1000.0));
    this.scene.setCamera(this.cam);
    this.cam.setPosition(0, 150.0, 0);                    // immediately overwritten
    this.cam.setPosition(camPos[0], camPos[1], camPos[2]);          // FUN_005a3950
    this.cam.setTarget(target[0], target[1], target[2]);            // FUN_005a1f60
    this.light.setPosition(target[0], target[1], target[2]);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}

// =====================================================================================
// §3 Harmonics — ctor FUN_00535dc0, sphere FUN_00536480, deform FUN_00536a00, frame FUN_00536cc0
// =====================================================================================
export class Harmonics extends Effect {
  static async create(demo) {
    const e = new Harmonics('Harmonics');
    e.demo = demo;
    e.addFloat('Strengt', 0, 3.0, 1.0);
    e.addFloat('Movement', 0, 5.0, 1.0);
    e.addFloat('Displace 1', 0, 5.0, 3.0);
    e.addFloat('Displace 2', 0, 5.0, 3.0);
    e.addFloat('Displace 3', 0, 5.0, 3.0);
    const scene = e.scene = await newScene(demo, 'HarmonicsScene');
    const surface = e.surface = e.buildSphere(f(10.0), 35, 35);
    const model = e.model = scene.root.add(new Model('Sphere', surface));
    const cam = e.cam = scene.root.add(new Camera('Camera'));
    const light = e.light = scene.root.add(new PointLight('Light'));
    surface.material = await demo.loadMaterial('.\\materials\\Harmonics.xml');
    setBumpTexMatrix(surface.material, 2.0);
    surface.material.shininess = f(1.0);
    model.setPosition(0, 0, 0);
    setLightVec1(light, ONE4); setLightVec2(light, ONE4);
    light.setRange(5000);
    light.enabled = true;
    scene.setCamera(cam);
    return e;
  }

  // FUN_00536480(R, N, M) — topology and rest positions, once
  buildSphere(R, N, M) {
    this.N = N; this.M = M;
    const nVerts = N * M; const nTris = (N - 1) * M * 2;
    const base = this.base = new Float32Array(3 * nVerts);
    const s = new TriangleList('SphereGeom', nVerts, nTris);
    const UV = new Float32Array(2 * nVerts);
    const du = f(1.0 / M); const dv = f(1.0 / N);
    let k = 0;
    for (let i = 0; i < N; i++) {
      const th = f(f(i * PI) / (N - 1));
      const rs = f(sinf(th) * R);
      const y = f(cosf(th) * R);
      for (let j = 0; j < M; j++) {
        const ph = f(f(j * TWO_PI) / M);
        base[3 * k] = f(cosf(ph) * rs); base[3 * k + 1] = y; base[3 * k + 2] = f(sinf(ph) * rs);
        UV[2 * k] = f(i * du); UV[2 * k + 1] = f(j * dv);   // u from the RING index i
        k++;
      }
    }
    const I = new Uint16Array(3 * nTris);
    let q = 0;
    for (let i = 0; i < N - 1; i++) {
      const r0 = i * M; const r1 = ((i + 1) % N) * M;
      for (let j = 0; j < M; j++) {
        const j0 = j; const j1 = (j + 1) % M;
        I[q++] = r0 + j0; I[q++] = r0 + j1; I[q++] = r1 + j0;
        I[q++] = r1 + j1; I[q++] = r1 + j0; I[q++] = r0 + j1;
      }
    }
    s.positions = Float32Array.from(base); s.uvs = UV; s.indices = I;
    this.surface = s;
    this.deform(0.0);
    s.prepare();
    return s;
  }

  // FUN_00536a00(t) — every frame
  deform(t) {
    const tm = f(this.param('Movement') * t);
    const A = f(tm * f(0.35));
    const B = f(f(-tm) * f(0.4));
    const m0 = f(f(cosf(B) * f(sinf(A) * this.param('Displace 1'))) + 4.0);
    const m1 = 3.0;
    const m2 = f(f(cosf(A) * f(sinf(A) * this.param('Displace 2'))) + 4.0);
    const m3 = 3.0; const m4 = 2.0; const m5 = 2.0;
    const m6 = f(f(sinf(A) * f(sinf(B) * this.param('Displace 3'))) + 4.0);
    const m7 = 0.0;                                       // pow(x, 0) = 1: Displace 3 has no effect
    const strengt = this.param('Strengt');
    const P = this.surface.positions; const base = this.base;
    let k = 0;
    for (let i = 0; i < this.N; i++) {
      const phi = f(f(i * TWO_PI) / this.N);
      for (let j = 0; j < this.M; j++) {
        const theta = f(f(j * PI) / this.M);
        let r = powf(sinf(f(m0 * theta)), m1);
        r = f(powf(cosf(f(m2 * theta)), m3) + r);
        r = f(powf(sinf(f(m4 * phi)), m5) + r);
        r = f(powf(cosf(f(m6 * phi)), m7) + r);
        const s = f(strengt * r);
        P[3 * k] = f(s * base[3 * k]); P[3 * k + 1] = f(s * base[3 * k + 1]); P[3 * k + 2] = f(s * base[3 * k + 2]);
        k++;
      }
    }
    this.surface.computeNormals();                        // vtbl +0x18
    this.surface.computeTangents();                       // vtbl +0x1c
    this.surface.dirty = true;                            // FUN_005ae440(0)
  }

  frame(t) {
    this.demo.device.clear(2, 0xff000000, 1, 0);          // vtbl +0x148 (0,1,0,0): depth only; colour/z/stencil as recorded (g65)
    this.deform(t);
    const x = f(cosf(t) * 10.0);
    const y = f(cosf(f(t * f(0.7))) * -10.0);
    const c7 = cosf(f(t * f(0.7)));
    const z = f(sinf(f(f(c7 + c7) + t)) * 10.0);
    this.cam.setPosition(x, y, z);
    this.cam.setTarget(0, 0, 0);
    this.model.setPosition(0, 0, 0);
    this.model.setScale(f(0.1));
    const lp = scale(this.cam.position, 50.0);
    this.light.setPosition(lp[0], lp[1], lp[2]);
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}

// =====================================================================================
// §4 Plasma — ctor FUN_00536e80, deform FUN_005375c0, frame FUN_00537a40
// =====================================================================================
export class Plasma extends Effect {
  static async create(demo) {
    const e = new Plasma('Plasma');
    e.demo = demo;
    e.addFloat('Radius 1', 0, 1.0, 0.5);
    e.addFloat('Radius 2', 0, 1.0, 0.3);
    e.addFloat('Height', 0, 2.5, 1.5);
    e.addFloat('Movement A', 1.0, 1.5, 1.25);
    e.addFloat('Movement B', 1.0, 1.5, 1.25);
    const scene = e.scene = await newScene(demo, 'PlasmaScene');
    const model = e.model = addGrid(scene.root, 'PlasmaGrid', 50, 50, f(13.0), f(10.0));
    e.surface = model.surface;
    const cam = e.cam = scene.root.add(new Camera('Camera'));
    const light = e.light = scene.root.add(new PointLight('Light'));
    const m = model.surface.material = await demo.loadMaterial('.\\materials\\Plasma.xml');
    setBumpTexMatrix(m, 1.5);
    // FUN_00566490 and FUN_005663f0 write identity rows into two texture matrices whose
    // identity is UNKNOWN (effects-b.md §0); Plasma.xml has identity in every non-bump
    // matrix, so either way nothing changes and nothing is written here.
    m.shininess = f(1.0);
    model.setPosition(0, 0, 0);
    setLightVec1(light, ONE4); setLightVec2(light, ONE4);
    light.setRange(1000);
    light.enabled = true;
    scene.setCamera(cam);
    // FUN_0054d5e0(1) on positions, normals, tangents (byte [array+9]): meaning UNKNOWN, no port effect
    return e;
  }

  // FUN_005375c0(t) — z of vertices 0 … 2549 only; the last grid row keeps z = 0
  deform(t) {
    const P = this.surface.positions;
    const MA = this.param('Movement A'); const MB = this.param('Movement B');
    const R1 = this.param('Radius 1'); const R2 = this.param('Radius 2'); const H = this.param('Height');
    const ax = f(cosf(f(MA * t)) * 25);
    const ay = f(sinf(f(MA * t)) * 25);
    const by = f(sinf(f(MB * t)) * 25);                  // bx = cos(MB*t)*25 is computed and never used
    const ph1 = f(t * f(0.2)); const ph2 = f(t * f(0.2));
    let k = 0;
    for (let j = 0; j < 50; j++) {
      const fy1 = f(j + ay); const fy2 = f(j + by);
      for (let i = 0; i < 51; i++) {
        const fx1 = f(i + ax); const fx2 = f(i + by);    // by again, not bx (0x53775c)
        const d1 = f(sqrtf(f(f(f(fx1 - 25) * f(fx1 - 25)) + f(f(fy1 - 25) * f(fy1 - 25)))) * R1);
        const d2 = f(sqrtf(f(f(f(fx2 - 25) * f(fx2 - 25)) + f(f(fy2 - 25) * f(fy2 - 25)))) * R2);
        const c1 = cosf(f(f(t + t) + f(i * f(0.2))));
        const h1 = f(clampMaxMin(f(H - 0.5), 0, 1.0) * c1);
        const s1 = sinf(f(f(t + t) + f(j * f(0.2))));
        const h2 = f(clampMaxMin(f(H - 0.5), 0, 1.0) * s1);
        const cA = cosf(f(d2 + ph2));
        const cB = cosf(f(d1 + ph1));
        P[3 * k + 2] = f(f(f(f(H * cB) * cA) + h2) + h1);
        k++;
      }
    }
    this.surface.computeNormals();
    this.surface.computeTangents();
    this.surface.dirty = true;
  }

  frame(t) {
    this.deform(t);
    this.cam.setPosition(0, 0, f(5.4));
    this.cam.setTarget(0, 0, 0);
    this.model.setPosition(0, 0, 0);
    this.model.setScale(f(0.4));
    const lp = scale(this.cam.position, 5.0);
    this.light.setPosition(lp[0], lp[1], lp[2]);
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}

// =====================================================================================
// §5 BlobTunnel — ctor FUN_005347c0, field FUN_005359a0, polygonise FUN_00534f60, frame FUN_00535c90
// =====================================================================================

// FUN_00535900(s) — a Vector2
function blobCentre(s) {
  const A = f(f(cosf(s) * f(0.02)) + f(0.12));
  const Bv = f(f(sinf(f(f(1.245) * s)) * f(0.05)) + f(0.14));
  const y = f(sinf(f(1.5 * s)) * Bv);
  const x = f(sinf(f(f(s + s) + f(0.5 * PI))) * A);
  return [x, y];
}

// (A,B) corner pairs of the 12 edges, in edge-bit order (§5.3)
const EDGE_CORNERS = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

export class BlobTunnel extends Effect {
  static async create(demo, a1, a2, n, sx, sy, sz) {
    const e = new BlobTunnel('BlobTunnel');
    e.demo = demo;
    e.n = n;                                              // only the third int is used (+0x44)
    e.size = [f(sx), f(sy), f(sz)];                       // +0x84 +0x88 +0x8c
    const scene = e.scene = await newScene(demo, 'BlobTunnel');
    // capacity n³·12 vertices / n³·16 triangles; the counts change per frame
    const surface = e.surface = new TriangleList('TunnelGeom', 0, 0);
    e.model = scene.root.add(new Model('BlobTunnel', surface));
    e.cam = scene.root.add(new Camera('Camera'));
    const light = e.light = scene.root.add(new PointLight('Light1'));
    light.setPosition(0, 0, 0);
    light.setRange(5000);                                 // no colour setters, no FUN_005a38a0
    surface.material = await demo.loadMaterial('.\\materials\\green.xml');
    surface.material.shininess = f(5.0);
    e.addFloat('IsoValue', 0, 1.0, 0.2);
    // cells: position (Vector3) and value, idx = (a*n + b)*n + c
    const N3 = n * n * n;
    e.cellPos = new Float32Array(3 * N3); e.cellVal = new Float32Array(N3);
    const origin = [f(-0.5 * e.size[0]), f(-0.5 * e.size[1]), f(0.5 * e.size[2])];
    const dx = f(e.size[0] / n); const dy = f(e.size[1] / n); const dz = f(e.size[2] / n);
    let idx = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) {
      const p = add(origin, [f(a * dx), f(b * dy), f((-c) * dz)]);
      e.cellPos[3 * idx] = p[0]; e.cellPos[3 * idx + 1] = p[1]; e.cellPos[3 * idx + 2] = p[2];
      idx++;
    }
    e.field(0.0);
    surface.prepare();
    return e;
  }

  // FUN_005359a0(T) — three 1/distance fields, then the polygoniser with the same T
  field(T) {
    const n = this.n; const V = this.cellVal;
    const inv = f(1.0 / n);
    const dz = f(PI / n);
    let idx = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) {
      const cz = f(c * dz);
      const s = f(cz + T);
      const p0 = blobCentre(s);
      const p1x = f(sinf(f(s + s)) * f(sinf(f(f(3.0 * T) + cz)) * f(0.2)));
      const p1y = f(f(-cosf(s)) * f(0.2));
      const p2x = f(f(-cosf(s)) * f(0.2));
      const p2y = f(f(-sinf(f(s * 3.0))) * f(0.2));
      const gx = f(f(a * inv) + -0.5); const gy = f(f(b * inv) + -0.5);
      const d0x = f(gx + p0[0]); const d0y = f(gy + p0[1]);
      const d1x = f(gx + p1x); const d1y = f(gy + p1y);
      const d2x = f(gx + p2x); const d2y = f(gy + p2y);
      let v = f(1.0 / f(sqrtf(f(f(d0x * d0x) + f(d0y * d0y))) * 60.0));
      v = f(f(1.0 / f(sqrtf(f(f(d1x * d1x) + f(d1y * d1y))) * 55.0)) + v);
      v = f(f(1.0 / f(sqrtf(f(f(d2x * d2x) + f(d2y * d2y))) * 50.0)) + v);
      V[idx++] = v;
    }
    this.polygonise(T);
  }

  // FUN_00534f60(T) — the walk with its slab drift (§5.3), then normals toward the origin,
  // UVs (atan(n.y/n.x), z·0.05 + T), tangents
  polygonise(T) {
    const n = this.n; const iso = this.param('IsoValue');
    const CP = this.cellPos; const CV = this.cellVal;
    const off = [0, 1, 1 + n * n, n * n, n, 1 + n, n * n + 1 + n, n * n + n];   // v0 … v7
    const P = []; const I = [];
    const edgeVert = new Int32Array(12);
    let g = 0;                                            // the eight walking pointers, as cell index of v0
    for (let a = 0; a !== n - 1; a++) {
      for (let b = 0; b < n - 1; b++) {
        for (let c = 0; c < n - 1; c++) {
          let cube = 0;
          for (let k = 0; k < 8; k++) if (CV[g + off[k]] < iso) cube |= 1 << k;
          const e = EDGE_TABLE[cube];
          if (e !== 0) {
            for (let k = 0; k < 12; k++) {
              if (!(e & (1 << k))) continue;
              const A = g + off[EDGE_CORNERS[k][0]]; const B = g + off[EDGE_CORNERS[k][1]];
              const mu = f(f(iso - CV[A]) / f(CV[B] - CV[A]));     // FUN_005358a0
              const pa = [CP[3 * A], CP[3 * A + 1], CP[3 * A + 2]];
              const pb = [CP[3 * B], CP[3 * B + 1], CP[3 * B + 2]];
              const p = add(pa, scale(sub(pb, pa), mu));
              edgeVert[k] = P.length / 3;
              P.push(p[0], p[1], p[2]);
            }
            for (let q = 16 * cube; TRI_TABLE[q] !== -1; q += 3) I.push(edgeVert[TRI_TABLE[q]], edgeVert[TRI_TABLE[q + 1]], edgeVert[TRI_TABLE[q + 2]]);
          }
          g += 1;
        }
        g += 1;                                           // skips the last c of the row
      }
      // NOTHING here: the pointers are not advanced past the last b row
    }
    const nv = P.length / 3; const nt = I.length / 3;
    const s = this.surface;
    s.positions = Float32Array.from(P);
    const Nrm = new Float32Array(3 * nv); const UV = new Float32Array(2 * nv);
    // centre = copy of [0x8a0418] (0,0,0) with z = -sz: 535749 fld [this+0x8c] ; fchs ;
    // fstp [ebp-0x74] (= centre+8). Not in effects-b.md §5.3 as first written; g118's
    // normals point at (0,0,-100), which is how it was found.
    const centre = [0, 0, f(-this.size[2])];
    for (let v = 0; v < nv; v++) {
      const d = normalize(sub(centre, [s.positions[3 * v], s.positions[3 * v + 1], s.positions[3 * v + 2]]));
      Nrm[3 * v] = d[0]; Nrm[3 * v + 1] = d[1]; Nrm[3 * v + 2] = d[2];
      UV[2 * v + 1] = f(f(s.positions[3 * v + 2] * f(0.05)) + T);
      UV[2 * v] = atanf(f(d[1] / d[0]));
    }
    if (nv > 0xffff) throw new Error(`BlobTunnel: ${nv} vertices do not fit the uint16 indices (behaviour of the checked narrowing at 0x6bfee0 not established)`);
    s.normals = Nrm; s.uvs = UV; s.indices = Uint16Array.from(I);
    s.resize(nv, nt);                                     // FUN_00553070(nt) ; FUN_0054ea40(nv)
    s.tangents = null;
    s.computeTangents();                                  // vtbl +0x1c only; normals are NOT recomputed
    s.dirty = true; s.indicesDirty = true;                // FUN_005ae440(0)
  }

  frame(t) {
    this.field(f(t * 1.5));
    const p = blobCentre(t);                              // the UNSCALED t
    const px = f(p[0] * this.size[0]); const py = f(p[1] * this.size[1]);
    this.cam.setPosition(-px, -py, f(this.size[2] * f(0.455)));
    this.cam.setTarget(-px, -py, 0);
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}

// =====================================================================================
// HierarchyTest — ctor FUN_00538540, frame 0x538be0 region. Constructed at startup,
// never scheduled (demo.xml does not name it; NOTES), so only the constructor's effects on
// shared state could matter. What was checked (2026-11-28, work/re/out/wb.asm):
//  - the direct-call closure of 0x538540 (2391 functions) does not reach rand 0x6bffd0,
//    srand 0x6bffb0, the random helper 0x53c050 or the scene update 0x59c660 (whose
//    particle path is the other rand route); the same closure from the Morpher ctor
//    0x5302c0 does reach rand (positive control). 292 indirect call sites in the closure
//    are not followed; the only other rand caller, 0x5bca60, is reached only from
//    ScanlineFilter's produce (vtable 0x7b5904), which HierarchyTest never constructs.
//  - it loads .\materials\green.xml through its OWN scene's material manager (scene+0x48,
//    0x59c5e0) and sets that material's bump matrix to 3.0; BlobTunnel's green.xml draw in
//    g118 shows bumpTexMatrixS = (1,0,0,0), so the setting does not leak.
// It registers one parameter, "TorusScale" (0.5, 2.0, initial 0.5; pushes at 0x53868c).
// Its toroids, camera and light are invisible to the show and are not built (the toroid
// generator 0x59adc4 is NOT READ).
// =====================================================================================
// FUN_00582320(name, rings, sides, outer, inner, texcoords) — "Creating toroid", reached
// through root.FUN_005a4270 -> FUN_0059acf0, which makes a model node "Toroid" of it.
// x87 at 24-bit precision: every product and sum rounded to float32, in this order.
function buildToroid(name, rings, sides, outer, inner) {
  const n = rings * sides; const nTris = (rings * 2 - 2) * (sides - 1);
  const s = new TriangleList(name, n, nTris);
  const P = new Float32Array(3 * n); const UV = new Float32Array(2 * n);
  const du = f(1 / (rings - 1)); const dv = f(1 / (sides - 1));      // 0x582403 FDIVR [1.0]
  let k = 0;
  for (let i = 0; i < rings; i++) {                                  // float counter, +1.0
    const u = f(f(TWO_PI * i) / (rings - 1));                         // [0x8a5154] = 2.0 * PI (0x76bf00)
    const cu = cosf(u); const su = sinf(u);
    for (let j = 0; j < sides; j++) {
      const v = f(f(TWO_PI * j) / (sides - 1));
      const r = f(f(cosf(v) * inner) + outer);                       // 0x5824be FMUL [inner]; FADD [outer]
      P[3 * k] = f(r * cu); P[3 * k + 1] = f(r * su); P[3 * k + 2] = f(f(-sinf(v)) * inner);
      k++;
    }
  }
  k = 0;
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { UV[2 * k] = f(j * du); UV[2 * k + 1] = f(i * dv); k++; }
  const I = new Uint16Array(3 * nTris); let q = 0;
  for (let i = 0; i < rings - 1; i++) {
    const r0 = i * sides; const r1 = (i + 1) * sides;
    for (let j = 0; j < sides - 1; j++) {
      I[q++] = r0 + j; I[q++] = r0 + j + 1; I[q++] = r1 + j;
      I[q++] = r1 + j + 1; I[q++] = r1 + j; I[q++] = r0 + j + 1;
    }
  }
  s.positions = P; s.uvs = UV; s.indices = I;
  s.prepare();                                                       // vtbl +0x2c
  return s;
}

// =====================================================================================
// HierarchyTest — ctor FUN_00538540, frame FUN_00538be0. The release's demo.xml never
// schedules it; its oracle is a run of the original with work/oracle/timelines/unscheduled.xml.
// =====================================================================================
export class HierarchyTest extends Effect {
  static async create(demo) {
    const e = new HierarchyTest('HierarchyTest');
    e.demo = demo;
    e.addFloat('TorusScale', 0.5, 2.0, 0.5);
    const scene = e.scene = await newScene(demo, 'HierarchyTest');
    const toroid = e.toroid = scene.root.add(new Model('Toroid', buildToroid('Toroid', 50, 50, f(10.0), f(5.0))));   // +0x48
    const cam = e.cam = scene.root.add(new Camera('Camera'));         // +0x58
    const light = e.light = scene.root.add(new PointLight('Light'));  // +0x60
    const mat = toroid.surface.material = await demo.loadMaterial('.\\materials\\green.xml');   // the scene's own manager (scene+0x48)
    setBumpTexMatrix(mat, 3.0);                                       // FUN_00566350(&[0x8a0448]*3, &[0x8a045c]*3)
    toroid.setPosition(0, 0, 0);
    toroid.visible = true;                                            // FUN_005ae8d0(1)
    scene.setCamera(cam);                                             // FUN_0059baf0
    // child of the Toroid, sharing its surface (FUN_005ae740), and never drawn
    const t2 = e.toroid2 = toroid.add(new Model('Toroid2', toroid.surface));   // +0x50
    t2.setPosition(10.0, 15.0, 0);
    t2.visible = false;                                               // FUN_005ae8d0(0)
    light.setAmbient(0.5, 0.5, 0.5, 0.5);                             // FUN_005b2190(Color4(0.5 x4))
    setLightVec1(light, ONE4); setLightVec2(light, ONE4);             // [0x8a03f0]
    light.setRange(5000.0);                                           // 0x459c4000
    light.enabled = true;                                             // FUN_005a38a0
    light.squaredAttenuation = 0;                                     // FUN_005b2970(0)
    return e;
  }

  frame(t) {
    this.cam.setPosition(f(cosf(0) * 50.0), 0, f(sinf(0) * 50.0));  // [0x7b1934] = 50.0
    this.cam.setTarget(0, 0, 0);                                      // FUN_005a1f30
    this.cam.setRoll(0);                                              // FUN_005a20c0
    this.toroid.setRotation(0, 0, 0);                                 // FUN_005a39e0
    this.toroid.setPosition(0, 0, 0);
    const k = this.param('TorusScale');
    this.toroid.setScale3(k, k, k);                                   // FUN_005a3ad0
    this.light.setPosition(f(sinf(t) * 100.0), f(cosf(t) * 100.0), 100.0);   // [0x7b1548] = 100.0
    this.scene.update(this.demo.engineTime);                          // FUN_0059c660
    this.scene.render(this.demo.renderer);                            // FUN_0059c6d0
  }
}
