// assets.js — load what work/tools/bake-assets.mjs wrote into web/assets/.
//
// Nothing is decoded by the browser's image codecs: a texture arrives as deflated raw rows
// in Direct3D's byte order, EVERY mip level, read back from the original after ITS
// decoders (ijl10, libpng13), its power-of-two resize and its mip build ran — so the port
// samples exactly the texels the original sampled.
const inflate = async (response) => new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());

export class Assets {
  constructor(base = './assets/') { this.base = base; this.manifest = null; this.cache = new Map(); }

  async init() {
    this.manifest = await (await this.fetch('manifest.json')).json();
    this.shaderBySource = new Map(this.manifest.shaders.map((s) => [s.source.toLowerCase(), s]));
    this.textureByName = new Map(Object.entries(this.manifest.textures).map(([name, t]) => [Assets.textureKey(name), { name, ...t }]));
    this.files = new Map(this.manifest.files.map((p) => [p.toLowerCase(), p]));
    return this;
  }

  async fetch(rel) {
    const r = await fetch(this.base + rel);
    if (!r.ok) throw new Error(`asset ${rel}: HTTP ${r.status}`);
    return r;
  }

  once(key, make) { if (!this.cache.has(key)) this.cache.set(key, make()); return this.cache.get(key); }

  // names are case-insensitive (the original runs on Windows) and may carry ./ or a path
  static textureKey(name) { return name.replace(/^.*[\\/]/, '').toLowerCase(); }
  hasTexture(name) { return this.textureByName.has(Assets.textureKey(name)); }

  // -> { name, width, height, format, levels: [{data, width, height}] }
  texturePixels(name) {
    const t = this.textureByName.get(Assets.textureKey(name));
    if (!t) throw new Error(`texture "${name}" was not baked`);
    return this.once(`tex:${t.file}`, async () => {
      const all = await inflate(await this.fetch(t.file));
      const levels = []; let o = 0;
      for (let lv = 0, w = t.width, h = t.height; lv < t.levels; lv++, w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) {
        levels.push({ data: all.subarray(o, o + w * h * 4), width: w, height: h }); o += w * h * 4;
      }
      if (o !== all.length) throw new Error(`texture ${name}: ${all.length} bytes for ${t.levels} levels of ${t.width}x${t.height}`);
      return { name: t.name, width: t.width, height: t.height, format: t.format, levels };
    });
  }

  // the compiled bytecode of a DX9Shaders source file, exactly as the original compiled it
  shaderBytecode(source) {
    const s = this.shaderBySource.get(source.toLowerCase());
    if (!s) throw new Error(`shader ${source} was not created in any recording the assets were baked from`);
    return this.once(`sh:${s.file}`, async () => new Uint8Array(await (await this.fetch(s.file)).arrayBuffer()));
  }

  path(p) {
    const k = p.replace(/^\.[\\/]/, '').replace(/\\/g, '/').toLowerCase();
    const real = this.files.get(k);
    if (!real) throw new Error(`asset "${p}" is not in the baked set`);
    return real;
  }
  text(p) { const r = this.path(p); return this.once(`txt:${r}`, async () => new TextDecoder('latin1').decode(await (await this.fetch(r)).arrayBuffer())); }
  bytes(p) { const r = this.path(p); return this.once(`bin:${r}`, async () => new Uint8Array(await (await this.fetch(r)).arrayBuffer())); }
}
