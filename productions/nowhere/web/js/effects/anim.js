// anim.js — anim.srx, the PCX sprite-loop overlays.
//
// Read from re/plugins/anim.md: ctor FUN_10001000, Load @ 0x100015a0,
// OnCommand @ 0x10001840, Draw @ 0x100015c0.
//
// Six instances — animtext, animscale, animshooter, animbanner, animmeter,
// animsignal — run at layer 2 over several scenes at speed 12.
//
// The sprites are SHAPES, not pictures: Axiom's PCX loader throws the palette
// away and turns the palette index into alpha (see decodePcxAsAlpha), so each
// frame is a white silhouette that the vertex diffuse colour tints.
import { Effect, PARAM_FLOAT, PARAM_STRING, packColorNegative } from './base.js';
import { Set as AxSet } from '../materials.js';
import {
  D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, makeVertexScratch,
} from '../shared/minid3d7.js';

export class AnimEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;                 // script overrides every instance to 12

    this.filename = '';
    this.material = '';                // registered and NEVER used by Draw
    this.colora = 1; this.colorr = 1; this.colorg = 1; this.colorb = 1;
    this.zpos = 0;
    this.tlx = 0; this.tly = 0;
    this.brx = 0; this.bry = 0;        // overwritten every frame — script values are dead
    this.tlu = 0; this.tlv = 0; this.bru = 1; this.brv = 1;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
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
    // `reset` is registered but matches nothing in OnCommand — a no-op.
    this.registerCommand('reset');
    this.registerCommand('load');

    this.frames = [];                  // texture ids, one per listed .pcx
    this.scratch = makeVertexScratch(FVF_XYZRHW_DIFFUSE_TEX2, 4);
  }

  /**
   * OnCommand("load") — read the frame list, one filename per LINE, and add
   * each as a texture with the "ALPHA" keyword (which sets the has-alpha flag
   * without loading a separate mask, because the PCX itself IS the mask).
   */
  onCommand(name) {
    if (name !== 'load') return;
    const text = this.demo.loadText?.(this.filename);
    if (!text) return;
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    this.frames = [];
    for (const line of lines.slice(0, 15)) {          // array capacity is 15
      const id = this.demo.addSpriteTexture?.(line);
      if (id !== undefined && id !== -1) this.frames.push(id);
    }
  }

  draw() {
    if (!this.frames.length) return;
    this.beginFrame();

    const tex0 = this.demo.textures.textures[this.frames[0]];
    if (!tex0) return;

    // The quad's size comes from FRAME 0's texture, recomputed every frame —
    // which is why the script's brx/bry are dead.
    this.brx = this.tlx + tex0.width;
    this.bry = this.tly + tex0.height;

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
      // uv2 is never written by the original — heap garbage in a TEX2 format.
      // Left at whatever the scratch holds, which is the same class of value.
    }

    // Absolute frame index: trunc(phase) modulo the frame count, so a speed
    // change rescales the position rather than the rate alone.
    const frame = Math.trunc(this.phase) % this.frames.length;
    this.demo.textures.setTexture(this.frames[frame < 0 ? frame + this.frames.length : frame]);
    AxSet(this.device, 5, 1);
    this.device.DrawPrimitive(D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, s.bytes, 4, 0x18);
    AxSet(this.device, 5, 0);
  }
}
