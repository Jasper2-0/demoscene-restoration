// assets.js — load what work/tools/bake-assets.mjs wrote into web/assets/.
//
// Nothing is decoded by the browser's image codecs: textures arrive as deflated raw rows
// in Direct3D's byte order, read back from the original after ITS decoders ran, so the
// port starts from the same level-0 pixels as the original and builds the same mip chain
// (engine/texture-data.js).
import { mipChain } from './engine/texture-data.js';

const inflate = async (response) => new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());

export class Assets {
  constructor(base = './assets/') { this.base = base; this.manifest = null; this.cache = new Map(); }

  async init() {
    this.manifest = await (await this.fetch('manifest.json')).json();
    this.shaderByKey = new Map(this.manifest.shaders.map((s) => [`${s.source.toLowerCase()}|${s.macros}`, s]));
    this.textureByName = new Map(Object.entries(this.manifest.textures).map(([name, t]) => [Assets.textureKey(name), { name, ...t }]));
    return this;
  }

  async fetch(rel) {
    const r = await fetch(this.base + rel);
    if (!r.ok) throw new Error(`asset ${rel}: HTTP ${r.status}`);
    return r;
  }

  once(key, make) { if (!this.cache.has(key)) this.cache.set(key, make()); return this.cache.get(key); }

  // the engine names textures as it was asked for them ("040metal.jpg", ".\misc\text1.png");
  // lookups are case-insensitive on Windows, so they are here
  static textureKey(name) { return name.replace(/^\.[\\/]/, '').replace(/\\/g, '/').toLowerCase(); }

  hasTexture(name) { return this.textureByName.has(Assets.textureKey(name)); }

  // -> { name, width, height, format, levels: [{data, width, height}] }
  texturePixels(name) {
    const t = this.textureByName.get(Assets.textureKey(name));
    if (!t) throw new Error(`texture "${name}" was not baked`);
    return this.once(`tex:${t.file}`, async () => {
      const level0 = await inflate(await this.fetch(t.file));
      if (level0.length !== t.width * t.height * 4) throw new Error(`texture ${name}: ${level0.length} bytes for ${t.width}x${t.height}`);
      return { name: t.name, width: t.width, height: t.height, format: t.format, levels: t.levels > 1 ? mipChain(level0, t.width, t.height) : [{ data: level0, width: t.width, height: t.height }] };
    });
  }

  // compiled bytecode of (source file, macro string) exactly as the original compiled it
  shaderBytecode(source, macros = '') {
    const s = this.shaderByKey.get(`${source.toLowerCase()}|${macros}`);
    if (!s) throw new Error(`shader ${source} [${macros}] was not compiled in the recording the assets were baked from`);
    return this.once(`sh:${s.file}`, async () => new Uint8Array(await (await this.fetch(s.file)).arrayBuffer()));
  }

  // the left channel of the original's decoded track, int16, as baked (manifest.pcm)
  pcmLeft() {
    const p = this.manifest.pcm;
    return this.once('pcm', async () => {
      const raw = await inflate(await this.fetch(p.file));
      if (raw.length !== p.frames * 2) throw new Error(`pcm: ${raw.length} bytes for ${p.frames} frames`);
      return raw;
    });
  }

  text(rel) { return this.once(`txt:${rel}`, async () => new TextDecoder('latin1').decode(await (await this.fetch(rel)).arrayBuffer())); }
  bytes(rel) { return this.once(`bin:${rel}`, async () => new Uint8Array(await (await this.fetch(rel)).arrayBuffer())); }
}
