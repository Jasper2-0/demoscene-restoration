// textures.js — Noir3D's TextureManager: named textures, the generated ones, and the pool
// of temporary render targets.
//
// Named, file-backed textures come from the baked assets (pixels as the original's own
// decoders produced them, work/tools/bake-assets.mjs) with the engine's mip chain rebuilt by
// texture-data.js (gate mips-vs-oracle). The generated ones are generated here:
//   * the 1x1 "*_Identity" maps — renderer.md §3.4; bytes as read back from the original
//     (B G R A, and the alpha byte reads back 0 for all of them);
//   * AttenuationMap1/2 — renderer.md §4.1, reproduced pixel for pixel there;
//   * "TempN" render targets — postfx.md §2: a pool of window-sized A8R8G8B8 targets.
import { f, clamp } from './math.js';
import { mipChain } from './texture-data.js';

const IDENTITY = {                               // name -> [B, G, R, A] as the original holds it
  AmbientMap_Identity: [0xff, 0xff, 0xff, 0],
  DiffuseMap_Identity: [0xff, 0xff, 0xff, 0],
  SpecularMap_Identity: [0xff, 0xff, 0xff, 0],
  OpacityMap_Identity: [0, 0, 0, 0],
  NormalMap_Identity: [0xff, 0x7f, 0x7f, 0],
  ReflectionMap_Identity: [0xff, 0xff, 0xff, 0],
  RefractionMap_Identity: [0, 0, 0, 0],
};
// map number (material layer index) -> identity texture, renderer.md §3.4
export const IDENTITY_BY_MAP = ['AmbientMap_Identity', 'DiffuseMap_Identity', 'SpecularMap_Identity', null,
  'OpacityMap_Identity', 'NormalMap_Identity', 'ReflectionMap_Identity', 'RefractionMap_Identity'];

// FUN_00574740 — mode 0: exp(-2(b² + a²)); mode 1: exp((-2·b)·b); b = column, a = row
// EVIDENCE: wunderbar.engine-generators [PROVEN]
export function attenuationMapPixels(mode, width = 256, height = 256) {
  const K = -2.0;
  const halfY = f(height * 0.5); const halfX = f(width * 0.5);
  const invY = f(1 / halfY); const invX = f(1 / halfX);
  const px = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const a = f(f(y - halfY) * invY);
    for (let x = 0; x < width; x++) {
      const b = f(f(x - halfX) * invX);
      const e = mode === 0 ? f(Math.exp(f(f(f(b * b) + f(a * a)) * K))) : f(Math.exp(f(f(K * b) * b)));
      const v = Math.trunc(f(clamp(e, 0, 1) * 255));
      const o = (y * width + x) * 4;
      px[o] = v; px[o + 1] = v; px[o + 2] = v; px[o + 3] = 0;   // the fourth byte reads back as 0
    }
  }
  return px;
}

export class TextureManager {
  constructor(device, assets) {
    this.device = device;
    this.assets = assets;
    this.byName = new Map();
    this.pool = [];                     // free render targets
    this.temps = 0;
  }

  static key(name) { return name.replace(/^\.[\\/]/, '').replace(/\\/g, '/').toLowerCase(); }

  // upload [{data,width,height}] levels to a new device texture
  make(name, width, height, levels, format) {
    const t = this.device.createTexture(width, height, levels.length, format);
    levels.forEach((l, i) => this.device.setTextureLevel(t, i, l.data));
    t.label = name;
    return t;
  }

  async load(name) {
    const k = TextureManager.key(name);
    if (this.byName.has(k)) return this.byName.get(k);
    let t;
    if (IDENTITY[name]) {
      t = this.make(name, 1, 1, [{ data: new Uint8Array(IDENTITY[name]), width: 1, height: 1 }], 21);
    } else if (name === 'AttenuationMap1' || name === 'AttenuationMap2') {
      const px = attenuationMapPixels(name === 'AttenuationMap1' ? 0 : 1);
      t = this.make(name, 256, 256, mipChain(px, 256, 256), 22);
    } else {
      const p = await this.assets.texturePixels(name);
      t = this.make(p.name, p.width, p.height, p.levels, p.format);
    }
    this.byName.set(k, t);
    return t;
  }

  get(name) {
    const t = this.byName.get(TextureManager.key(name));
    if (!t) throw new Error(`texture "${name}" was not loaded`);
    return t;
  }

  // postfx.md §2: lazily created "TempN" targets, reused last-in first-out
  acquireTarget() {
    if (this.pool.length) return this.pool.pop();
    const t = this.device.createTexture(this.device.width, this.device.height, 1, 21, true);
    t.label = `Temp${this.temps++}`;
    return t;
  }

  releaseTarget(t) { this.pool.push(t); }
}
