// kubus.js — kubus.srx, nested rotating wireframe cubes.
//
// Read from re/NOTES.md (kubus was specified there before the plugins/
// directory existed) plus the disassembly of the plate helper FUN_100019a0
// and the camera helper FUN_100012c0. Draw is FUN_100015e0, which Ghidra
// merged into FUN_100012c0 and which ForceDisasm recovered.
//
// Each iteration draws one cube of half-size i as a wireframe: two closed
// squares (5-vertex LINESTRIPs) and the four edges joining them (an 8-vertex
// LINELIST). `cubes` of them, nested, all rotating on the same three axes at
// angles a step of `rotation` apart, additively blended.
//
// FIDELITY NOTE: the original rewrites one 8-vertex buffer between the three
// draws, and the exact order in which it assigns corners to slots was not
// reconstructed instruction by instruction. The SET of lines drawn is the
// same, and the blend is additive and therefore order-independent, so the
// image is identical; the draw-call sequence (LINESTRIP 5, LINESTRIP 5,
// LINELIST 8, in that order, per cube) is preserved.
import { Effect, PARAM_FLOAT, PARAM_INT, packColorNegative } from './base.js';
import { Set as AxSet } from '../materials.js';
import { matIdentity, matMul } from '../scene.js';
import {
  D3DRS_SRCBLEND, D3DRS_DESTBLEND, D3DBLEND_ONE,
  D3DTS_WORLD, D3DTS_VIEW, D3DTS_PROJECTION,
  D3DPT_LINESTRIP, D3DPT_LINELIST,
  FVF_XYZ_NORMAL_DIFFUSE_TEX2, makeVertexScratch,
} from '../shared/minid3d7.js';

export class KubusEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.rotation = 0.01;      // 0x3c23d70a
    this.cubes = 100;
    this.colora = 1.0;         // 0x3f800000
    this.colorr = 0.5;         // 0x3f000000
    this.colorg = 0.1;         // 0x3dcccccd
    this.colorb = 0.1;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    f('rotation', () => this.rotation, (v) => { this.rotation = v; });
    this.registerParam('cubes', PARAM_INT, () => this.cubes, (v) => { this.cubes = v; });
    f('colora', () => this.colora, (v) => { this.colora = v; });
    f('colorr', () => this.colorr, (v) => { this.colorr = v; });
    f('colorg', () => this.colorg, (v) => { this.colorg = v; });
    f('colorb', () => this.colorb, (v) => { this.colorb = v; });
    this.registerCommand('reset');
    this.registerCommand('load');

    this.strip = makeVertexScratch(FVF_XYZ_NORMAL_DIFFUSE_TEX2, 5);
    this.list = makeVertexScratch(FVF_XYZ_NORMAL_DIFFUSE_TEX2, 8);
    this.view = new Float64Array(16);
    this.proj = new Float64Array(16);
    this.world = new Float64Array(16);
  }

  /** FUN_100012c0 — the shared camera setup, run once per frame. */
  setupCamera(color) {
    const dev = this.device;
    const id = new Float64Array(16);
    matIdentity(id);
    dev.SetTransform(D3DTS_WORLD, id);

    // The clear colour is the effect's own colour: kubus repaints the
    // background every frame through ID3DXContext::SetClearColor.
    this.demo.clearColor = color;

    matIdentity(this.view);
    this.view[14] = 400.0;                 // 0x43c80000
    dev.SetTransform(D3DTS_VIEW, this.view);

    // Same radians-for-degrees slip as kaleido: cos(60.0)/sin(60.0).
    const cot = Math.cos(60.0) / Math.sin(60.0);
    this.proj.fill(0);
    this.proj[0] = cot;
    this.proj[5] = cot * (640 / 480);      // divisor is demo[0]/demo[1] = h/w
    this.proj[10] = 1.0;
    this.proj[11] = 1.0;
    dev.SetTransform(D3DTS_PROJECTION, this.proj);
  }

  /** Fill a scratch with corners; normal.z is -11.0 as the original leaves it. */
  static fill(scratch, points, color) {
    const f = scratch.f32, u32 = scratch.u32, stride = scratch.strideF;
    for (let i = 0; i < points.length; i++) {
      const b = i * stride;
      f[b] = points[i][0]; f[b + 1] = points[i][1]; f[b + 2] = points[i][2];
      f[b + 3] = 0; f[b + 4] = 0; f[b + 5] = -11.0;
      u32[scratch.colorIndex(i)] = color;
      f[b + 7] = 0; f[b + 8] = 0; f[b + 9] = 0; f[b + 10] = 0;
    }
  }

  drawCube(i, color) {
    const dev = this.device;
    const p = (sx, sy, sz) => [sx * i, sy * i, sz * i];

    // front square, closed
    KubusEffect.fill(this.strip, [
      p(-1, -1, -1), p(+1, -1, -1), p(+1, +1, -1), p(-1, +1, -1), p(-1, -1, -1),
    ], color);
    dev.DrawPrimitive(D3DPT_LINESTRIP, FVF_XYZ_NORMAL_DIFFUSE_TEX2, this.strip.bytes, 5, 0);

    // back square, closed
    KubusEffect.fill(this.strip, [
      p(-1, -1, +1), p(+1, -1, +1), p(+1, +1, +1), p(-1, +1, +1), p(-1, -1, +1),
    ], color);
    dev.DrawPrimitive(D3DPT_LINESTRIP, FVF_XYZ_NORMAL_DIFFUSE_TEX2, this.strip.bytes, 5, 0);

    // the four edges joining them
    KubusEffect.fill(this.list, [
      p(-1, -1, -1), p(-1, -1, +1),
      p(+1, -1, -1), p(+1, -1, +1),
      p(+1, +1, -1), p(+1, +1, +1),
      p(-1, +1, -1), p(-1, +1, +1),
    ], color);
    dev.DrawPrimitive(D3DPT_LINELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2, this.list.bytes, 8, 0);
  }

  draw() {
    this.beginFrame();
    const dev = this.device;

    // Unclamped ARGB from the four colour parameters. The script sets
    // colorR/G/B to 255/230/200 rather than 0..1, so these multiply out far
    // past a byte and wrap into the neighbouring channels — the original does
    // exactly this, and the resulting colour is the one on screen.
    const color = packColorNegative(this.colora, this.colorr, this.colorg, this.colorb);

    AxSet(dev, 5, 1);
    dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_ONE);
    dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_ONE);
    this.setupCamera(color);

    let a = this.phase * (1 / 30);       // 0x10009160
    const rot = (m, ax, ang) => {
      const r = new Float64Array(16);
      matIdentity(r);
      const c = Math.cos(ang), s = Math.sin(ang);
      if (ax === 0) { r[5] = c; r[6] = s; r[9] = -s; r[10] = c; }
      else if (ax === 1) { r[0] = c; r[2] = -s; r[8] = s; r[10] = c; }
      else { r[0] = c; r[1] = s; r[4] = -s; r[5] = c; }
      const out = new Float64Array(16);
      matMul(out, m, r);
      return out;
    };

    for (let i = 0; i < this.cubes; i++) {
      let w = new Float64Array(16);
      matIdentity(w);
      w = rot(w, 0, a);
      w = rot(w, 1, a);
      w = rot(w, 2, a);
      dev.SetTransform(D3DTS_WORLD, w);
      this.drawCube(i + 1, color);
      a += this.rotation;
    }
  }
}
