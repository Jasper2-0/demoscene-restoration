// picture.js — picture.srx, a screen-space textured quad.
//
// Read from re/plugins/picture.md: ctor FUN_10001000, Draw @ 0x10001550.
//
// The plugin SHIPS UNUSED: no REGISTER line names it and no timeline event
// addresses it, so nothing in nowhere draws through it. Ported anyway because
// it is the ancestor of anim (which still carries picture's description
// string, "displays an picture on the screen"), and because a plugin that is
// present but never invoked is part of the release.
import { Effect, PARAM_FLOAT, PARAM_STRING, packColorNegative } from './base.js';
import {
  D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, makeVertexScratch,
} from '../shared/minid3d7.js';

export class PictureEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.material = '';                 // default "", which is != "NONE"
    this.colora = 1; this.colorr = 1; this.colorg = 1; this.colorb = 1;
    this.zpos = 0.99999;
    this.tlx = 0; this.tly = 0; this.brx = 640; this.bry = 480;
    this.tlu = 0; this.tlv = 0; this.bru = 1; this.brv = 1;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('material', PARAM_STRING, () => this.material, (v) => { this.material = v; });
    f('colora', () => this.colora, (v) => { this.colora = v; });
    f('colorr', () => this.colorr, (v) => { this.colorr = v; });
    f('colorg', () => this.colorg, (v) => { this.colorg = v; });
    f('colorb', () => this.colorb, (v) => { this.colorb = v; });
    f('zpos', () => this.zpos, (v) => { this.zpos = v; });
    f('tlx', () => this.tlx, (v) => { this.tlx = v; });
    f('tly', () => this.tly, (v) => { this.tly = v; });
    f('brx', () => this.brx, (v) => { this.brx = v; });
    f('bry', () => this.bry, (v) => { this.bry = v; });
    f('tlu', () => this.tlu, (v) => { this.tlu = v; });
    f('tlv', () => this.tlv, (v) => { this.tlv = v; });
    f('bru', () => this.bru, (v) => { this.bru = v; });
    f('brv', () => this.brv, (v) => { this.brv = v; });
    // Both commands are registered and both are no-ops in the original.
    this.registerCommand('reset');
    this.registerCommand('load');

    this.scratch = makeVertexScratch(FVF_XYZRHW_DIFFUSE_TEX2, 4);
  }

  draw() {
    this.beginFrame();          // phase is maintained and never used

    const diffuse = packColorNegative(this.colora, this.colorr, this.colorg, this.colorb);
    const s = this.scratch, f = s.f32, u32 = s.u32, stride = s.strideF;
    const corners = [
      [this.tlx, this.tly, this.tlu, this.tlv],
      [this.brx, this.tly, this.bru, this.tlv],
      [this.brx, this.bry, this.bru, this.brv],
      [this.tlx, this.bry, this.tlu, this.brv],
    ];
    for (let i = 0; i < 4; i++) {
      const b = i * stride;
      const [x, y, u, v] = corners[i];
      f[b] = x; f[b + 1] = y; f[b + 2] = this.zpos; f[b + 3] = 1;
      u32[s.colorIndex(i)] = diffuse;
      f[b + 5] = u; f[b + 6] = v;
      // uv2 is never written by the original either.
    }

    if (this.material !== 'NONE') {
      const id = this.demo.materials.getMaterial(this.material);
      if (id !== -1) this.demo.materials.setMaterial(id);
    }
    // No render states are touched: whether the quad blends depends entirely
    // on what the previous effect left behind.
    this.device.DrawPrimitive(D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, s.bytes, 4, 0x18);
  }
}
