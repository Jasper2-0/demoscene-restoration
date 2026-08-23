// kaleido.js — kaleido.srx, the ten-triangle disc drawn six times.
//
// Read from re/plugins/kaleido.md: ctor FUN_10001000, Draw @ 0x10001310,
// fan mesh FUN_10001b50. Uses no Zeus scene at all — Zeus.dll is imported
// only for its matrix helpers.
//
// One 10-triangle disc, its UVs spinning about the texture centre, drawn once
// opaque and then five more times additively at various rotations. Two of
// those five are the identity (the inline rotation matrix is built with an
// angle of 0.0), so the base wedge is drawn twice and shows up brighter.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { Set as AxSet } from '../materials.js';
import { matIdentity, matMul } from '../scene.js';
import {
  D3DRS_CULLMODE, D3DRS_ZWRITEENABLE, D3DRS_SRCBLEND, D3DRS_DESTBLEND,
  D3DCULL_NONE, D3DCULL_CCW, D3DBLEND_ONE,
  D3DTS_WORLD, D3DTS_VIEW, D3DTS_PROJECTION,
  D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2, makeVertexScratch,
} from '../shared/minid3d7.js';

const TWO_PI = Math.PI * 2;

export class KaleidoEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.material = 'NONE';
    this.vtlx = 0; this.vtly = 0; this.vbrx = 640; this.vbry = 480;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('material', PARAM_STRING, () => this.material, (v) => { this.material = v; });
    f('vtlx', () => this.vtlx, (v) => { this.vtlx = v; });
    f('vtly', () => this.vtly, (v) => { this.vtly = v; });
    f('vbrx', () => this.vbrx, (v) => { this.vbrx = v; });
    f('vbry', () => this.vbry, (v) => { this.vbry = v; });
    this.registerCommand('reset');    // both commands are no-ops
    this.registerCommand('load');

    this.scratch = makeVertexScratch(FVF_XYZ_NORMAL_DIFFUSE_TEX2, 30);
    this.indices = new Uint16Array(30);
    for (let i = 0; i < 30; i++) this.indices[i] = i;
    this.view = new Float64Array(16);
    this.proj = new Float64Array(16);
  }

  /** FUN_10001b50 — 30 vertices, 10 triangles, rim/rim/centre. */
  buildFan() {
    const t = this.phase;
    const p = 0.5 * t;
    const U = 200 * Math.cos(p * (TWO_PI / 256))
            + 130 * Math.sin(p * (TWO_PI / 260))
            + 128 * Math.cos(p * (TWO_PI / 456));
    // The third term reuses the 456 period rather than a fourth one — an
    // author slip that is part of the motion, so it stays.
    const V = 130 * Math.cos(p * (TWO_PI / 660))
            + 128 * Math.sin(p * (TWO_PI / 456))
            + 200 * Math.sin(p * (TWO_PI / 456));
    const uu = U * (TWO_PI / 652);
    const s = Math.sin(uu), c = Math.cos(uu);
    const R = (V * 0.1) * (TWO_PI / 656);

    const sc = this.scratch, f32 = sc.f32, u32 = sc.u32, stride = sc.strideF;
    let vi = 0;
    const put = (x, y, u, v) => {
      const b = vi * stride;
      f32[b] = x; f32[b + 1] = y; f32[b + 2] = 0;
      f32[b + 3] = 0; f32[b + 4] = 0; f32[b + 5] = -1;   // normal, unread
      u32[sc.colorIndex(vi)] = 0xffffffff;
      f32[b + 7] = u; f32[b + 8] = v;
      f32[b + 9] = 0.5; f32[b + 10] = 0.5;               // uv2 stays at the fill value
      vi++;
    };
    const rim = (k) => {
      const th = k * (TWO_PI / 10);
      return [-100 * Math.cos(th + R), 100 * Math.sin(th + R)];
    };
    for (let i = 0; i < 10; i++) {
      const a = rim(i), b = rim(i + 1);
      put(a[0], a[1], 0.5 + 0.25 * (c - s), 0.5 - 0.25 * (s + c));
      put(b[0], b[1], 0.5 - 0.25 * (s + c), 0.5 + 0.25 * (s - c));
      put(0, 0, 0.5 + 0.25 * (s - c), 0.5 + 0.25 * (s + c));
    }
    if (vi !== 30) throw new Error(`kaleido: built ${vi} vertices, expected 30`);
  }

  drawFan(world) {
    this.device.SetTransform(D3DTS_WORLD, world);
    this.device.DrawIndexedPrimitive(
      D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
      this.scratch.bytes, 30, this.indices, 30, 0,
    );
  }

  draw() {
    this.beginFrame();
    const dev = this.device;

    if (this.material !== 'NONE') {
      const id = this.demo.materials.getMaterial(this.material);
      if (id !== -1) this.demo.materials.setMaterial(id);
    }
    dev.SetRenderState(D3DRS_CULLMODE, D3DCULL_NONE);
    dev.SetRenderState(D3DRS_ZWRITEENABLE, 0);

    const rot = this.phase * 0.02;

    // VIEW is the identity with _43 = 100, and the projection is built inline
    // from cos(60.0)/sin(60.0) with 60.0 taken as RADIANS — a degrees slip
    // that gives ~3.1246 rather than cot(30 deg). Shipped behaviour.
    matIdentity(this.view);
    this.view[14] = 100.0;
    const cot = Math.cos(60.0) / Math.sin(60.0);
    this.proj.fill(0);
    this.proj[0] = cot;
    // _22 at 0x1000158f is `FDIVR double [esp+0x5c]` — memory DIVIDED BY st0,
    // i.e. cot / (demo[0]/demo[1]). demo+0 is the HEIGHT and demo+4 the WIDTH
    // (NOTES.md, AxiomMain stores them in that order), so the divisor is h/w
    // and this multiplies by w/h. Getting it the other way round squashes the
    // disc to an ellipse: the viewport already scales y by H/2 and x by W/2,
    // so only _22 = _11·(W/H) puts the two pixel scales at 320·cot each.
    this.proj[5] = cot * (640 / 480);
    this.proj[10] = 1.0;
    this.proj[11] = 1.0;
    dev.SetTransform(D3DTS_VIEW, this.view);
    dev.SetTransform(D3DTS_PROJECTION, this.proj);

    this.buildFan();

    const rotZ = (angle) => {
      const m = new Float64Array(16);
      matIdentity(m);
      const c = Math.cos(angle), s = Math.sin(angle);
      m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
      return m;
    };

    const id = new Float64Array(16);
    matIdentity(id);
    this.drawFan(id);                       // #1, opaque

    AxSet(dev, 5, 1);
    dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_ONE);
    dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_ONE);
    this.drawFan(rotZ(rot));                // #2
    this.drawFan(rotZ(-rot));               // #3
    this.drawFan(id);                       // #4 — the base wedge, drawn twice
    this.drawFan(rotZ(2 * rot));            // #5
    this.drawFan(rotZ(-2 * rot));           // #6

    AxSet(dev, 5, 0);
    dev.SetRenderState(D3DRS_CULLMODE, D3DCULL_CCW);
    dev.SetRenderState(D3DRS_ZWRITEENABLE, 1);
  }
}
