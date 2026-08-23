// smoke.js — smoke.srx, five smoke rings riding a path.
//
// Read from re/plugins/smoke.md: ctor FUN_10001000, Draw @ 0x100012c0,
// DrawTrails @ 0x10001ff0, DrawOneTrail @ 0x10001d20, GenerateTorus
// @ 0x10002230, normals @ 0x100023c0, env UVs @ 0x100025e0.
//
// The .zeu's seven boxes are never drawn. Their PLACED transforms are sampled
// once at load and become the control points of a path, 100 frames apart;
// five tori then ride that path staggered 120 frames apart, each growing and
// fading in as it goes.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent, matMul, matIdentity, quatToMatrix } from '../scene.js';
import { VERTEX_FLOATS, FLAG_EXTERNAL, FLAG_HIDDEN } from '../zeu.js';
import { Spline, Key } from '../spline.js';
import { D3DTS_WORLD, D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2 } from '../shared/minid3d7.js';

const RINGS = 30;
const SEGS = 20;
const VERTS = RINGS * SEGS;          // 600
const TWO_PI = Math.PI * 2;

export class SmokeEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.straal = 25;
    this.bigstraal = 100;
    this.hoeveelbobbels = 4;        // script sets 6
    this.scene = null;
    this.box = null;
    this.posSpline = null;
    this.rotSpline = null;
    this.trails = [];

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    f('straal', () => this.straal, (v) => { this.straal = v; });
    f('bigstraal', () => this.bigstraal, (v) => { this.bigstraal = v; });
    f('hoeveelbobbels', () => this.hoeveelbobbels, (v) => { this.hoeveelbobbels = v; });
    this.registerCommand('reset');
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (this.scene) this.setup();
  }

  setup() {
    // Box01..Box07: their placed transforms, sampled at t = 0, become path
    // keys 100 frames apart. All seven are hidden and taken off spline
    // animation; Box01 is then reused purely as a transform holder.
    const keysPos = [], keysRot = [];
    for (let i = 0; i < 7; i++) {
      const obj = this.scene.get(`box0${i + 1}`);
      if (!obj) break;
      obj.flags |= FLAG_HIDDEN | FLAG_EXTERNAL;
      const p = new Float64Array(3);
      obj.posSpline?.evaluate(0, p);
      const q = new Float64Array(4);
      if (obj.rotSpline?.keys.length) obj.rotSpline.evaluate(0, q); else q.set([1, 0, 0, 0]);
      keysPos.push(new Key(i * 100, [0, 0, 0, 0, 0], p));
      keysRot.push(new Key(i * 100, [0, 0, 0, 0, 0], q));
      if (i === 0) this.box = obj;
    }
    this.posSpline = new Spline(keysPos, 'vector');
    this.rotSpline = new Spline(keysRot, 'quat');

    for (let k = 0; k < 5; k++) {
      const verts = new Float32Array(VERTS * VERTEX_FLOATS);
      const indices = new Uint16Array(RINGS * SEGS * 6);
      let o = 0;
      for (let i = 0; i < RINGS; i++) {
        for (let j = 0; j < SEGS; j++) {
          const a = i * SEGS + j;
          const b = i * SEGS + (j + 1) % SEGS;
          const c = ((i + 1) % RINGS) * SEGS + j;
          const d = ((i + 1) % RINGS) * SEGS + (j + 1) % SEGS;
          indices[o++] = a; indices[o++] = c; indices[o++] = b;
          indices[o++] = b; indices[o++] = c; indices[o++] = d;
        }
      }
      this.trails.push({ verts, indices, accum: new Float32Array(VERTS * 4), firstFrame: true });
    }
  }

  /** GenerateTorus @ 0x10002230 — a ring whose radii wobble with the clock. */
  generateTorus(trail, tp) {
    const v = trail.verts;
    for (let i = 0; i < RINGS; i++) {
      const theta = (TWO_PI / RINGS) * i;
      const bigR = (Math.cos(0.05 * this.phase + tp * (1 / 60) + theta) * 0.25 + 1.0) * this.bigstraal;
      // NB the second term is tp + phase, i.e. t + 2*phase — as written.
      const r = (Math.sin(theta * this.hoeveelbobbels + (tp + this.phase) * (1 / 30)) * 0.5 + 1.0) * this.straal;
      for (let j = 0; j < SEGS; j++) {
        const phi = (TWO_PI / SEGS) * j;
        const rho = bigR + Math.sin(phi) * r;
        const o = (i * SEGS + j) * VERTEX_FLOATS;
        v[o] = rho * Math.cos(theta);
        v[o + 1] = rho * Math.sin(theta);
        v[o + 2] = Math.cos(phi) * r;
      }
    }
    // FUN_100023c0 — the same averaging as Zeus's CalcNormals, but the face
    // normals are NEGATED before accumulation.
    const acc = trail.accum;
    acc.fill(0);
    const idx = trail.indices;
    for (let f = 0; f < idx.length; f += 3) {
      const i0 = idx[f], i1 = idx[f + 1], i2 = idx[f + 2];
      const a = i0 * VERTEX_FLOATS, b = i1 * VERTEX_FLOATS, c = i2 * VERTEX_FLOATS;
      const e1x = v[b] - v[a], e1y = v[b + 1] - v[a + 1], e1z = v[b + 2] - v[a + 2];
      const e2x = v[c] - v[a], e2y = v[c + 1] - v[a + 1], e2z = v[c + 2] - v[a + 2];
      let nx = -(e1y * e2z - e1z * e2y);
      let ny = -(e1z * e2x - e1x * e2z);
      let nz = -(e1x * e2y - e1y * e2x);
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= inv; ny *= inv; nz *= inv;
      for (const i of [i0, i1, i2]) {
        const p = i * 4;
        acc[p] += nx; acc[p + 1] += ny; acc[p + 2] += nz; acc[p + 3] += 1;
      }
    }
    for (let i = 0; i < VERTS; i++) {
      const p = i * 4, o = i * VERTEX_FLOATS, w = acc[p + 3] || 1;
      v[o + 3] = acc[p] / w; v[o + 4] = acc[p + 1] / w; v[o + 5] = acc[p + 2] / w;
    }
  }

  /** DrawOneTrail @ 0x10001d20. */
  drawTrail(t, trail) {
    const dev = this.device;
    this.generateTorus(trail, t + this.phase);

    const v = trail.verts;
    const u32 = new Uint32Array(v.buffer, v.byteOffset);

    // Fade in over the first 300 frames; no lower clamp (t is never negative).
    let alpha = Math.trunc(t * 255.0 * (1 / 300));
    if (alpha > 255) alpha = 255;
    const diffuse = ((alpha & 0xff) * 0x01010101) >>> 0;
    for (let i = 0; i < VERTS; i++) u32[i * VERTEX_FLOATS + 6] = diffuse;

    // Ride the path.
    this.posSpline.evaluate(t, this.box.pos);
    let s = t * 0.004;
    if (s > 1.0) s = 1.0;
    this.box.scale[0] = s; this.box.scale[1] = s; this.box.scale[2] = 1.0;

    const q = new Float64Array(4);
    this.rotSpline.evaluate(t, q);
    const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    for (let i = 0; i < 4; i++) q[i] /= len;   // the quat path is not fully ported; see spline.js
    this.box.rotation ??= new Float64Array(16);
    quatToMatrix(this.box.rotation, q);

    // SetupMatrices, then bind.
    const sm = new Float64Array(16);
    matIdentity(sm);
    sm[0] = this.box.scale[0]; sm[5] = this.box.scale[1]; sm[10] = this.box.scale[2];
    const local = new Float64Array(16);
    matMul(local, sm, this.box.rotation);
    local[12] = this.box.pos[0]; local[13] = this.box.pos[1]; local[14] = this.box.pos[2];
    this.box.local.set(local);
    this.box.world.set(local);
    dev.SetTransform(D3DTS_WORLD, this.box.world);

    // Env UVs from (camera x object). Written to tex1 every frame; tex0 only
    // on the trail's first frame, which freezes the smoke texture onto the
    // geometry while the environment keeps sliding.
    const cam = this.scene.currentCamera;
    if (cam) {
      const M = new Float64Array(16);
      matMul(M, cam.view, this.box.local);
      const acc = trail.accum;
      for (let i = 0; i < VERTS; i++) {
        const p = i * 4, o = i * VERTEX_FLOATS, w = acc[p + 3] || 1;
        const nx = acc[p] / w, ny = acc[p + 1] / w, nz = acc[p + 2] / w;
        const u = (M[0] * nx + M[4] * ny + M[8] * nz) * 0.5 + 0.5;
        const vv = (M[1] * nx + M[5] * ny + M[9] * nz) * 0.5 + 0.5;
        v[o + 9] = u; v[o + 10] = vv;
        if (trail.firstFrame) { v[o + 7] = u; v[o + 8] = vv; }
      }
      trail.firstFrame = false;
    }

    const bucket = this.box.buckets[0];
    if (bucket.materialId === -1) bucket.materialId = this.demo.materials.getMaterial(bucket.material);
    this.demo.materials.setMaterial(bucket.materialId);
    dev.DrawIndexedPrimitive(
      D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
      v, VERTS, trail.indices, trail.indices.length, 0,
    );
  }

  draw() {
    if (!this.scene || !this.box) return;
    this.beginFrame();
    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(this.device, this.scene, cam, 640, 480);
    renderScene(this.device, this.demo.materials, this.scene, this.phase);

    for (let k = 0; k < 5; k++) {
      const t = (this.phase + 120 * k) % 600;
      this.drawTrail(t, this.trails[k]);
    }
  }
}
