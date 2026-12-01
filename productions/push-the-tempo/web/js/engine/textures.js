// textures.js — the engine's texture cache: named textures, the generated identity maps,
// and the post-processing render targets.
//
// File-backed textures come from the baked assets with every mip level as the original
// built it (assets.js). The generated ones are generated here:
//   * the 1x1 "*_Identity" maps — bytes as read back from the original at g8 (B G R A):
//     white with alpha 255, the normal map (B 255, G 127, R 127, A 0);
//   * "TempN" render targets: window-sized X8R8G8B8 (format 21), one level.
const IDENTITY = {
  AmbientMap_Identity: [255, 255, 255, 255],
  DiffuseMap_Identity: [255, 255, 255, 255],
  SpecularMap_Identity: [255, 255, 255, 255],
  NormalMap_Identity: [255, 127, 127, 0],
  ReflectionMap_Identity: [255, 255, 255, 255],
  OpacityMap_Identity: [255, 255, 255, 255],
  RefractionMap_Identity: [255, 255, 255, 255],
};

// EVIDENCE: push-the-tempo.engine [PROVEN]
export class TextureManager {
  constructor(device, assets) {
    this.device = device;
    this.assets = assets;
    this.byName = new Map();
    this.missing = new Set();
  }

  static key(name) { return name.replace(/^.*[\\/]/, '').toLowerCase(); }

  make(name, width, height, levels, format, renderTarget = false) {
    const t = this.device.createTexture(width, height, renderTarget ? 1 : levels.length, format, renderTarget);
    if (!renderTarget) levels.forEach((l, i) => this.device.setTextureLevel(t, i, l.data));
    t.label = name;
    return t;
  }

  async load(name) {
    const k = TextureManager.key(name);
    if (this.byName.has(k)) return this.byName.get(k);
    let t;
    if (IDENTITY[name]) t = this.make(name, 1, 1, [{ data: new Uint8Array(IDENTITY[name]), width: 1, height: 1 }], 21);
    else if (!this.assets.hasTexture(name)) {
      // not in any recording yet (the engine uploads on first use): a flagged stand-in, so
      // a draw that samples it is a PLACEHOLDER the port reports, never a silent fake
      t = this.make(name, 1, 1, [{ data: new Uint8Array([255, 0, 255, 255]), width: 1, height: 1 }], 21);
      t.placeholder = true; this.missing.add(name);
    } else { const p = await this.assets.texturePixels(name); t = this.make(p.name, p.width, p.height, p.levels, p.format); }
    this.byName.set(k, t);
    return t;
  }

  get(name) {
    const t = this.byName.get(TextureManager.key(name));
    if (!t) throw new Error(`texture "${name}" was not loaded`);
    return t;
  }

  // "Temp<N>": a render target the size of the window (the post-processing graph's buffers)
  renderTarget(name) {
    const k = TextureManager.key(name);
    if (!this.byName.has(k)) this.byName.set(k, this.make(name, this.device.width, this.device.height, null, 21, true));
    return this.byName.get(k);
  }
}
