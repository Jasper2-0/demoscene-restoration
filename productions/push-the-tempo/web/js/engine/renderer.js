// renderer.js — Noir3D 1.0 RendererD3D as Push the Tempo drives it, on d3d/device.js.
//
// What is reproduced is the Direct3D state AT EACH DRAW (the observable the recorder
// keeps). The device applies its whole state at each draw, so the passes below list the
// final values the recordings show for every state port-vs-oracle compares.
//
// PASSES (OBSERVED: every draw of every recording, g1 … g82 — work/tools/opstream.mjs):
//   Overlay   transformed.vsh + ambient.psh  Z off, no z-write, blend ONE/ONE, cull none, scissor 0
//   Overlay3  overlay.vsh + overlay.psh      Z off, no z-write, blend SRCALPHA/INVSRCALPHA, cull none, scissor 0xcd
//   Ambient   ambient.vsh (blend_ambient.vsh for "Blend" materials) + ambient.psh
//             Z on, z-write, blend off (ONE/ZERO), cull CCW; scissor 0 (Blend: 0xcd)
//   Light     pointphong.vsh (blend_pointphong.vsh) + pointphong.psh
//             Z on, no z-write, blend ONE/ONE, cull CCW, stencil on EQUAL ref 0; scissor 0 (Blend: 0xcd)
//   Blur / Subtract  blur.vsh+blur.psh / transformed.vsh+subtract.psh: Z off, blend off, cull none, scissor 0xcd
// 0xcd (205) is the debug heap's fill: a pass field the engine never initialised, sent as is.
// Constant across every draw: ZFUNC LESSEQUAL, BLENDOP ADD, stencil ops KEEP, func ALWAYS
// (except Light), ref 0, masks ~0, colour write ~0, two-sided stencil 0xcd, CCW ops KEEP/ALWAYS,
// alpha test off (ref 0, func ALWAYS). Samplers: wrap/wrap, linear/linear/linear everywhere.
//
// SCENE RENDER (Scene::Render 0x5672b0; g8, g27.5): an ambient pass over every model
// (lightAmbient = the sum of all lights' ambient colours), then per light in AddLight order
// a light pass over every model. Lights here never cast shadows except Greeble's.
import { f, mul, rowsDot } from './math.js';
import { shadowIndices } from './shadows.js';

const RS = { ZENABLE: 7, FILLMODE: 8, ZWRITEENABLE: 14, ALPHATESTENABLE: 15, SRCBLEND: 19, DESTBLEND: 20, CULLMODE: 22, ZFUNC: 23, ALPHAREF: 24, ALPHAFUNC: 25, ALPHABLENDENABLE: 27, STENCILENABLE: 52, STENCILFAIL: 53, STENCILZFAIL: 54, STENCILPASS: 55, STENCILFUNC: 56, STENCILREF: 57, STENCILMASK: 58, STENCILWRITEMASK: 59, COLORWRITEENABLE: 168, BLENDOP: 171, SCISSORTESTENABLE: 174, TWOSIDEDSTENCILMODE: 185, CCW_STENCILFAIL: 186, CCW_STENCILZFAIL: 187, CCW_STENCILPASS: 188, CCW_STENCILFUNC: 189 };
const BASE = {
  [RS.ZFUNC]: 4, [RS.BLENDOP]: 1, [RS.ALPHATESTENABLE]: 0, [RS.ALPHAREF]: 0, [RS.ALPHAFUNC]: 8,
  [RS.STENCILENABLE]: 0, [RS.STENCILFAIL]: 1, [RS.STENCILZFAIL]: 1, [RS.STENCILPASS]: 1, [RS.STENCILFUNC]: 8, [RS.STENCILREF]: 0,
  [RS.STENCILMASK]: 0xffffffff, [RS.STENCILWRITEMASK]: 0xffffffff, [RS.COLORWRITEENABLE]: 0xffffffff, [RS.TWOSIDEDSTENCILMODE]: 0xcd,
  [RS.CCW_STENCILFAIL]: 1, [RS.CCW_STENCILZFAIL]: 1, [RS.CCW_STENCILPASS]: 1, [RS.CCW_STENCILFUNC]: 8,
};
const pass = (vs, ps, st) => ({ vs, ps, state: { ...BASE, ...st } });
const FLAT = { [RS.ZENABLE]: 0, [RS.ZWRITEENABLE]: 0, [RS.CULLMODE]: 1 };
// EVIDENCE: push-the-tempo.engine [PROVEN]
export const PASSES = {
  Overlay: pass('transformed.vsh', 'ambient.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0 }),
  // Overlay2 (the Outtro's "Back", f136.5): overlay.vsh + ambient.psh, blend ONE/ONE, scissor 0xcd
  Overlay2: pass('overlay.vsh', 'ambient.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
  Overlay3: pass('overlay.vsh', 'overlay.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 5, [RS.DESTBLEND]: 6, [RS.SCISSORTESTENABLE]: 0xcd }),
  Ambient: pass('ambient.vsh', 'ambient.psh', { [RS.ZENABLE]: 1, [RS.ZWRITEENABLE]: 1, [RS.CULLMODE]: 3, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 1, [RS.SCISSORTESTENABLE]: 0 }),
  BlendAmbient: pass('blend_ambient.vsh', 'ambient.psh', { [RS.ZENABLE]: 1, [RS.ZWRITEENABLE]: 1, [RS.CULLMODE]: 3, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 1, [RS.SCISSORTESTENABLE]: 0xcd }),
  Light: pass('pointphong.vsh', 'pointphong.psh', { [RS.ZENABLE]: 1, [RS.ZWRITEENABLE]: 0, [RS.CULLMODE]: 3, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.STENCILENABLE]: 1, [RS.STENCILFUNC]: 3, [RS.SCISSORTESTENABLE]: 0 }),
  BlendLight: pass('blend_pointphong.vsh', 'pointphong.psh', { [RS.ZENABLE]: 1, [RS.ZWRITEENABLE]: 0, [RS.CULLMODE]: 3, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.STENCILENABLE]: 1, [RS.STENCILFUNC]: 3, [RS.SCISSORTESTENABLE]: 0xcd }),
  // the shadow-volume pass (work/re/mesh.md §8; g8 sets it although no volume is drawn):
  // z-fail-free z-pass two-sided stencil, INCR front / DECR back, colour ONE-added
  Shadow: pass('pointshadow.vsh', 'shadow.psh', { [RS.ZENABLE]: 1, [RS.ZWRITEENABLE]: 0, [RS.CULLMODE]: 1, [RS.SCISSORTESTENABLE]: 1, [RS.STENCILENABLE]: 1, [RS.TWOSIDEDSTENCILMODE]: 1, [RS.STENCILPASS]: 7, [RS.CCW_STENCILPASS]: 8, [RS.STENCILFUNC]: 8, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2 }),
  Blur: pass('blur.vsh', 'blur.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
  // MosaicFilter 0x5808a0 (f86): mosaic1.vsh then mosaic.vsh, the pixel shader left as
  // ambient.psh (lightAmbient 1), point magnification and clamp addressing on stage 0
  Mosaic1: pass('mosaic1.vsh', 'ambient.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
  Mosaic: pass('mosaic.vsh', 'ambient.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
  // RadialBlurFilter (f111): radial.vsh + ambient.psh, blended ONE/ONE
  Radial: pass('radial.vsh', 'ambient.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 1, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
  Subtract: pass('transformed.vsh', 'subtract.psh', { ...FLAT, [RS.ALPHABLENDENABLE]: 0, [RS.SRCBLEND]: 2, [RS.DESTBLEND]: 2, [RS.SCISSORTESTENABLE]: 0xcd }),
};

const DECL_QUAD = [{ stream: 0, offset: 0, type: 2, usage: 0, usageIndex: 0 }, { stream: 0, offset: 12, type: 1, usage: 5, usageIndex: 0 }];
const QUAD_INDICES = new Uint16Array([3, 1, 0, 2, 3, 0]);

export class Renderer {
  constructor(device, textures, assets) {
    this.device = device; this.textures = textures; this.assets = assets;
    this.programs = new Map();
    this.quads = new Map();
    this.declQuad = device.createVertexDeclaration(DECL_QUAD);
    this.quadIB = device.createBuffer(new Uint8Array(QUAD_INDICES.buffer), true);
  }

  async init() {
    for (const p of Object.values(PASSES)) { await this.shader(p.vs); await this.shader(p.ps); }
    for (const n of ['AmbientMap_Identity', 'DiffuseMap_Identity', 'SpecularMap_Identity', 'NormalMap_Identity', 'ReflectionMap_Identity']) await this.textures.load(n);
    return this;
  }

  async shader(source) {
    if (!this.programs.has(source)) this.programs.set(source, this.device.createShader(await this.assets.shaderBytecode(source), source));
    return this.programs.get(source);
  }
  async loadMaterial(m) { for (const n of m.textureNames()) await this.textures.load(n); return m; }

  applyPass(p) {
    for (const [k, v] of Object.entries(p.state)) this.device.setRenderState(Number(k), v);
    this.vs = this.programs.get(p.vs); this.ps = this.programs.get(p.ps);
    if (!this.vs || !this.ps) throw new Error(`pass shaders ${p.vs} / ${p.ps} not loaded`);
    this.device.setVertexShader(this.vs); this.device.setPixelShader(this.ps);
  }

  // every float4 constant the current shaders declare, by constant-table name
  upload(vars) {
    const regs = (v, count) => {
      if (typeof v === 'number') return [v, v, v, v];
      if (v.length === 16) return Array.from(v.subarray ? v.subarray(0, count * 4) : v.slice(0, count * 4));
      if (v.length === 2) return [v[0], v[1], 0, 0];
      return Array.from(v);
    };
    for (const [side, sh] of [['vs', this.vs], ['ps', this.ps]]) {
      for (const c of sh.ctab?.constants ?? []) {
        if (c.set !== 'float4' || !(c.name in vars)) continue;
        const data = regs(vars[c.name], c.count);
        if (side === 'vs') this.device.setVertexShaderConstantF(c.index, data); else this.device.setPixelShaderConstantF(c.index, data);
      }
    }
  }

  // sampler -> texture by the pixel shader's sampler names; wrap / linear everywhere except
  // where a pass says otherwise (the mosaic: point / clamp)
  bindMaps(maps, sampler = [[1, 1], [2, 1], [3, 1], [5, 2], [6, 2], [7, 2]]) {
    for (const c of this.ps.ctab?.constants ?? []) {
      if (c.set !== 'sampler' || !(c.name in maps)) continue;
      const t = typeof maps[c.name] === 'string' ? this.textures.get(maps[c.name]) : maps[c.name];
      this.device.setTexture(c.index, t);
      for (const [type, v] of sampler) this.device.setSamplerState(c.index, type, v);
    }
  }

  quad(halfWidth) {
    const k = halfWidth;
    if (!this.quads.has(k)) {
      const w = f(halfWidth);
      const v = new Float32Array([-w, 1, 0, 0, 0, w, 1, 0, 1, 0, -w, -1, 0, 0, 1, w, -1, 0, 1, 1]);
      this.quads.set(k, this.device.createBuffer(new Uint8Array(v.buffer)));
    }
    return this.quads.get(k);
  }

  drawQuad(halfWidth = 1) {
    this.device.setVertexDeclaration(this.declQuad);
    this.device.setStreamSource(0, this.quad(halfWidth), 0, 20);
    this.device.setIndices(this.quadIB, 2);
    this.device.drawIndexedPrimitive(4, 0, 0, 4, 0, 2);
  }

  // RendererD3D vtbl +0x48 DrawOverlay 0x5c1320: the overlay's material pass, its params
  drawOverlay(overlay) {
    const m = overlay.material;
    const p = PASSES[m.pass];
    if (!p) throw new Error(`overlay pass "${m.pass}" is not implemented`);
    this.applyPass(p);
    this.bindMaps(m.maps);
    this.upload(Object.fromEntries(m.params));
    this.drawQuad(overlay.halfWidth);
  }

  // a full-screen filter pass: shaders/state of `p`, source texture on ambientMap
  drawFilter(p, source, vars = {}, sampler = undefined) {
    this.applyPass(p);
    this.bindMaps({ ambientMap: source }, sampler);
    this.upload(vars);
    this.drawQuad(1);
  }

  setRenderTarget(t) { this.device.setRenderTarget(t); this.device.setViewport(0, 0, this.device.width, this.device.height, 0, 1); }
  clear() { this.device.clear(7, 0, 1, 0); }

  // Scene::Render 0x5672b0
  renderScene(scene) {
    const cam = scene.activeCamera;
    const VP = mul(cam.view, cam.proj);
    const models = scene.nodes.filter((n) => n.type === 'model' && n.surface);
    const ambient = [0, 0, 0, 0];
    for (const l of scene.lights) for (let k = 0; k < 4; k++) ambient[k] = f(ambient[k] + l.ambient[k]);
    const pos = (n) => [n.position[0], n.position[1], n.position[2], 1];
    const draw = (mdl, vars) => {
      const s = mdl.surface; const W = mdl.world;
      this.bindMaps(s.material.maps);
      this.upload({ ...vars, worldTransform: W, projViewTransform: VP, ...Object.fromEntries(s.material.params) });
      const g = this.geometry(s);
      this.device.setVertexDeclaration(g.decl);
      this.device.setStreamSource(0, g.vb, 0, s.strideFloats * 4);
      this.device.setIndices(g.ib, 2);
      this.device.drawIndexedPrimitive(4, 0, 0, s.vertexCount, 0, s.indices.length / 3);
      // floats the original read from past the end of its own UV array (mesh.md): not
      // reproducible; the comparison is told which they are
      if (this.device.capture && s.heapReadsMissing) this.device.capture.at(-1).unknownFloats = Array.from(s.unknown.keys()).filter((i) => s.unknown[i]);
    };
    for (const mdl of models) {
      this.applyPass(mdl.surface.material.pass === 'Blend' ? PASSES.BlendAmbient : PASSES.Ambient);
      draw(mdl, { lightAmbient: ambient });
    }
    for (const l of scene.lights) {
      // FUN_005c7700: a casting light's volumes, then its light pass
      if (l.castShadows) {
        const it = l.interaction;
        // light vt+0x28 (0x583930), first in FUN_005c7700: the volume's silhouette is rebuilt
        // on every other call (counter even before it increments), else redrawn as it was
        if (it) {
          const W = it.model.world;
          const osL = rowsDot(W, pos(l));
          if (it.count % 2 === 0) { it.indices = shadowIndices(it.model.surface.shadow, [osL[0], osL[1], osL[2]]); it.ib = null; }
          it.count++;
        }
        this.applyPass(PASSES.Shadow);
        if (it && it.indices && it.indices.length) {
          const sv = it.model.surface.shadow; const W = it.model.world;
          this.upload({ extrusionFactor: 100000, transform: mul(W, VP), osLightPosition: rowsDot(W, pos(l)) });
          const g = this.shadowGeometry(sv);
          it.ib ??= this.device.createBuffer(new Uint8Array(it.indices.buffer, it.indices.byteOffset, it.indices.byteLength), true);
          this.device.setVertexDeclaration(g.decl);
          this.device.setStreamSource(1, g.vb, 0, 16);
          this.device.setIndices(it.ib, 2);
          this.device.drawIndexedPrimitive(4, 0, 0, sv.vertexCount, 0, it.indices.length / 3);
        }
      }
      for (const mdl of models) {
        this.applyPass(mdl.surface.material.pass === 'Blend' ? PASSES.BlendLight : PASSES.Light);
        const W = mdl.world;
        draw(mdl, {
          lightDiffuse: l.diffuse, lightSpecular: l.specular, shininess: mdl.surface.material.shininess,
          viewWorldTransform: mul(W, cam.view),
          osViewPosition: rowsDot(W, pos(cam)), osLightPosition: rowsDot(W, pos(l)),
        });
      }
    }
  }

  shadowGeometry(sv) {
    this.gpuCache ??= new WeakMap();
    if (!this.gpuCache.has(sv.vertices)) this.gpuCache.set(sv.vertices, {
      decl: this.device.createVertexDeclaration(sv.decl),
      vb: this.device.createBuffer(new Uint8Array(sv.vertices.buffer, sv.vertices.byteOffset, sv.vertices.byteLength)),
    });
    return this.gpuCache.get(sv.vertices);
  }

  // device buffers per vertex array (surfaces rebuilt by a reset share their arrays)
  geometry(s) {
    this.gpuCache ??= new WeakMap();
    if (!this.gpuCache.has(s.vertices)) {
      this.gpuCache.set(s.vertices, {
        decl: this.device.createVertexDeclaration(s.decl),
        vb: this.device.createBuffer(new Uint8Array(s.vertices.buffer, s.vertices.byteOffset, s.vertices.byteLength)),
        ib: this.device.createBuffer(new Uint8Array(s.indices.buffer, s.indices.byteOffset, s.indices.byteLength), true),
      });
    }
    return this.gpuCache.get(s.vertices);
  }
}
