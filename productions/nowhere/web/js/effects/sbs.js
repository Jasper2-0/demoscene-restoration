// sbs.js — sbs.srx, the rippling two-layer full-screen grid.
//
// Read from re/plugins/sbs.md (Draw @ 0x10001230 and DrawGrid @ 0x100014d0
// were recovered with raw ndisasm — they sit in a Ghidra export gap). Every
// constant below is the one in sbs.srx's .rdata, at the address named.
//
// This is the demo's opening and closing image: sbs1.jpg stretched over the
// screen on stage 0 and modulated by sbs2.jpg on stage 1 (`envmodulate` in
// sbs.txt), with the two layers rippling on independent sine fields.
import { Effect, PARAM_STRING } from './base.js';
import {
  D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, makeVertexScratch,
} from '../shared/minid3d7.js';

const COLS = 40;
const ROWS = 20;
const Z = 0.999;                    // 0x3f7fbe77 — just inside the far plane

export class SbsEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.material = 'NONE';
    this.registerParam('material', PARAM_STRING, () => this.material, (v) => { this.material = v; });
    // Both commands exist and BOTH ARE NO-OPS in the original: OnCommand is a
    // literal `ret`. Registered so `execute load` is still accepted.
    this.registerCommand('reset');
    this.registerCommand('load');

    // 40x20 nodes of {u1,v1,u2,v2}. Allocated once, as the original allocates
    // it at REGISTER time and never frees it.
    this.grid = new Float64Array(COLS * ROWS * 4);
    this.scratch = makeVertexScratch(FVF_XYZRHW_DIFFUSE_TEX2, 4);
  }

  /** The UV field. Angles in radians; x87 fsin/fcos in the original. */
  updateGrid() {
    const p = this.phase, g = this.grid;
    for (let iy = 0; iy < ROWS; iy++) {
      for (let ix = 0; ix < COLS; ix++) {
        const o = (iy * COLS + ix) * 4;
        g[o] = 0.025 * ix + 0.0125 * Math.sin(0.05 * p + 0.52 * ix + 0.423 * iy);
        g[o + 1] = 0.05 * iy + 0.025 * Math.cos(0.05 * p + 0.22 * ix + 0.821 * iy);
        g[o + 2] = 0.025 * ix - 0.0125 * Math.cos(0.025 * p + 0.12 * ix + 0.907 * iy);
        g[o + 3] = 0.05 * iy - 0.025 * Math.sin(0.0416666679 * p + 0.72 * ix + 0.642 * iy);
      }
    }
  }

  /**
   * DrawGrid @ 0x100014d0 — one TRIANGLEFAN per cell, 39 x 19 = 741 draw
   * calls a frame. Kept as separate draws rather than batched: the point of
   * the shim is that ported code reads like the disassembly, and the cost is
   * the original's own.
   */
  draw() {
    this.beginFrame();

    if (this.material !== 'NONE') {
      const id = this.demo.materials.getMaterial(this.material);
      if (id !== -1) this.demo.materials.setMaterial(id);
    }

    this.updateGrid();

    const dev = this.device;
    const s = this.scratch, f = s.f32, u32 = s.u32, stride = s.strideF;
    const dx = 640 / (COLS - 1);
    const dy = 480 / (ROWS - 1);
    const g = this.grid;

    for (let i = 0; i < ROWS - 1; i++) {
      for (let j = 0; j < COLS - 1; j++) {
        const corners = [
          [j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1],
        ];
        for (let k = 0; k < 4; k++) {
          const [cx, cy] = corners[k];
          const o = (cy * COLS + cx) * 4;
          const b = k * stride;
          f[b] = cx * dx; f[b + 1] = cy * dy; f[b + 2] = Z; f[b + 3] = 1;
          u32[s.colorIndex(k)] = 0xffffffff;
          f[b + 5] = g[o]; f[b + 6] = g[o + 1];       // stage 0
          f[b + 7] = g[o + 2]; f[b + 8] = g[o + 3];   // stage 1
        }
        dev.DrawPrimitive(D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, s.bytes, 4, 0x18);
      }
    }
  }
}
