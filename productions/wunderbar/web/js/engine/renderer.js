// renderer.js — Noir3D::Renderer on the d3d/device.js slice of Direct3D 9.
//
// Source: work/re/specs/renderer.md §1–§2 (passes, pass order, setMaterial, renderSurface,
// overlays, the shader-variable table) and math-scene.md §6.4 (the composite matrices).
//
// What this reproduces is the Direct3D state AT EACH DRAW, which is the observable the
// oracle records. The original reaches that state through many redundant, delta-filtered
// SetRenderState calls; the device here applies its whole state at each draw, so only the
// final values matter and they are set in the original's order of precedence:
// pass -> renderSurface's ZWRITE -> setMaterial's overrides.
import { f, identity, mul, rowsDot, translation, clamp } from './math.js';

// ---- passes, in Direct3D values (renderer.md §1.4, "Pass definitions") ----------------
// Fields a pass definition leaves at the RenderPass constructor's defaults are written
// here explicitly. ALPHATESTENABLE and TWOSIDEDSTENCILMODE are 1 wherever the definition
// is silent: the constructor never initialises them and every recorded draw shows 1.
const PASS_DEFAULT = {
  7: 1, 14: 1, 22: 2, 8: 3, 168: 0xffffffff, 174: 0, 185: 1,
  53: 1, 54: 1, 55: 1, 186: 1, 187: 1, 188: 1, 56: 1, 57: 0, 58: 0xffffffff, 59: 0xffffffff,
  27: 0, 19: 2, 20: 1, 15: 1, 25: 8, 24: 255,
};
const RS = { ZENABLE: 7, FILLMODE: 8, ZWRITEENABLE: 14, ALPHATESTENABLE: 15, SRCBLEND: 19, DESTBLEND: 20, CULLMODE: 22, ZFUNC: 23, ALPHAREF: 24, ALPHAFUNC: 25, ALPHABLENDENABLE: 27, STENCILENABLE: 52, STENCILFUNC: 56, STENCILREF: 57, STENCILMASK: 58, STENCILWRITEMASK: 59, COLORWRITEENABLE: 168, BLENDOP: 171, SCISSORTESTENABLE: 174, TWOSIDEDSTENCILMODE: 185 };
const pass = (fields, shader = null) => ({ state: { ...PASS_DEFAULT, ...fields }, shader });
// EVIDENCE: wunderbar.engine [PROVEN]
export const PASSES = {
  Ambient: pass({ 7: 1, 14: 1, 22: 3, 27: 0 }, 'Ambient'),
  StencilLightPass: pass({ 22: 3, 8: 3, 7: 1, 14: 0, 168: 0xffffffff, 174: 0, 185: 1, 27: 1, 19: 2, 20: 2, 56: 5, 57: 0, 58: 0xff, 59: 0 }),
  Particle: pass({ 22: 1, 8: 3, 27: 1, 19: 2, 20: 2, 7: 1, 14: 0, 15: 0, 174: 0 }, 'Particle'),
  Overlay: pass({ 7: 0, 14: 0, 22: 1, 27: 1, 19: 2, 20: 2 }, 'Overlay'),
  // MulOverlay is a COPY (0x62b4c0 -> copy ctor 0x62a860) of the pass at manager+0x10, not
  // of "Overlay"; that source is UNKNOWN. OBSERVED: applying it writes SCISSORTESTENABLE=1
  // (g45 op 639, draw #4); every other recorded field equals Overlay's.
  MulOverlay: pass({ 7: 0, 14: 0, 22: 1, 27: 1, 19: 4, 20: 3, 174: 1 }, 'Overlay'),
  AlphaOverlay: pass({ 7: 0, 14: 0, 22: 1, 27: 1, 19: 5, 20: 6 }, 'Overlay'),
  TransOverlay: pass({ 7: 0, 14: 0, 22: 1, 27: 1 }, 'Overlay'),
  Interface: pass({ 7: 1, 27: 0, 14: 1, 15: 1, 25: 2, 24: 255, 22: 1 }, 'Interface'),
  // post-processing passes (postfx.md §4.3): blend enable PROVEN per pass; the rest is the
  // state RECORDED on every filter/final pass (f33 g33 g45 g65 g72 g118), incl.
  // SCISSORTESTENABLE=1 — which pass they are cloned from is UNKNOWN (postfx.md)
  Copy: pass({ 7: 0, 14: 0, 22: 1, 27: 0, 19: 2, 20: 2, 174: 1 }, 'Copy'),
  Subtract: pass({ 7: 0, 14: 0, 22: 1, 27: 0, 19: 2, 20: 2, 174: 1 }, 'Subtract'),
  Blur: pass({ 7: 0, 14: 0, 22: 1, 27: 0, 19: 2, 20: 2, 174: 1 }, 'Blur'),
  Mosaic1: pass({ 7: 0, 14: 0, 22: 1, 27: 0, 19: 2, 20: 2, 174: 1 }, 'Mosaic1'),
  Mosaic: pass({ 7: 0, 14: 0, 22: 1, 27: 0, 19: 2, 20: 2, 174: 1 }, 'Mosaic'),
  RadialBlur: pass({ 7: 0, 14: 0, 22: 1, 27: 1, 19: 2, 20: 2, 174: 1 }, 'RadialBlur'),
  Add: pass({ 7: 0, 14: 0, 22: 1, 27: 1, 19: 2, 20: 2, 174: 1 }, 'Copy'),
  // FUN_0058de70's lazily created "StencilShadow" (renderer.md §6): z-fail, two-sided,
  // func 1 sent raw, colour write 0xffffffff (58deaa); used by engine/shadows.js
  StencilShadow: pass({ 7: 1, 14: 0, 22: 1, 27: 1, 19: 2, 20: 2, 185: 1, 56: 1, 53: 1, 54: 7, 55: 1, 186: 1, 187: 8, 188: 1, 57: 0, 58: 0, 59: 0xff, 168: 0xffffffff, 174: 0 }, 'Shadow'),
};
// shader programs: name -> [vertex file, pixel file, macros] (renderer.md §2.7, recordings)
export const PROGRAMS = {
  Ambient: ['Ambient.vsh', 'Ambient.psh', ''],
  Interaction: ['Interaction.vsh', 'Interaction.psh', 'ENABLE_AMBIENTMAP=1 ENABLE_DIFFUSEMAP=1 ENABLE_NORMALMAP=1 ENABLE_SPECULARMAP=1'],
  Overlay: ['Ortho.vsh', 'Overlay.psh', ''],
  Particle: ['Particle.vsh', 'Particle.psh', ''],
  Particle2: ['Particle2.vsh', 'Particle.psh', ''],
  Interface: ['Interface.vsh', 'Interface.psh', ''],
  Copy: ['Ortho.vsh', 'Copy.psh', ''],
  Subtract: ['Ortho.vsh', 'Subtract.psh', ''],
  Mosaic1: ['Mosaic1.vsh', 'Overlay.psh', ''],
  Mosaic: ['Mosaic.vsh', 'Overlay.psh', ''],
  Blur: ['Blur.vsh', 'Blur.psh', ''],
  RadialBlur: ['RadialBlur.vsh', 'Overlay.psh', ''],
  Color: ['Color.vsh', 'Color.psh', ''],
  Shadow: ['Shadow.vsh', 'Shadow.psh', ''],
};
const CULL = [2, 3, 1];   // material CullMode 0 "ACW" -> CW, 1 "CW" -> CCW, 2 -> NONE

export class Renderer {
  constructor(device, textures, assets) {
    this.device = device;
    this.textures = textures;
    this.assets = assets;
    this.programs = new Map();
    this.W = identity(); this.V = identity(); this.P = identity();
    this.camera = null;
    this.light = null;
    this.passId = 5;
    this.defaultMaterial = null;
    this.lights = [];
    this.vars = {};
    this.shadowsEnabled = false;          // Renderer +0x11a; switched by the Squidy effect
    this.lightPassesThisFrame = 0;        // counter(3) at Renderer+0xd0: lights drawn this FRAME, in any scene;
                                          // reset by the frame's end (0x58a850 -> 0x588a80)
    this.shadowPass = null;               // (light, models, index) => void, from engine/shadows.js
  }

  // all programs the show uses are compiled up front (the original compiles at load too)
  async init() {
    for (const [name, [vs, ps, macros]] of Object.entries(PROGRAMS)) {
      try {
        this.programs.set(name, {
          name,
          vs: this.device.createShader(await this.assets.shaderBytecode(vs, macros), `${vs}${macros ? ` [${macros}]` : ''}`),
          ps: this.device.createShader(await this.assets.shaderBytecode(ps, macros), `${ps}${macros ? ` [${macros}]` : ''}`),
        });
      } catch (e) { if (name !== 'Shadow') throw e; }
    }
    await this.textures.load('AttenuationMap1');
    await this.textures.load('AttenuationMap2');
    return this;
  }

  program(name) {
    const p = this.programs.get(name);
    if (!p) throw new Error(`shader program "${name}" is not registered`);
    return p;
  }

  async loadMaterial(m) { for (const n of m.textureNames()) await this.textures.load(n); return m; }

  // FUN_0058a850's counter reset — demo.js calls it when the frame ends
  endFrame() { this.lightPassesThisFrame = 0; }

  setDefaultMaterial(m) { this.defaultMaterial = m; }
  setWorld(m) { this.W = m; }                              // FUN_00588c60
  // FUN_0058bbd0 — a null camera does NOT reset the view/projection
  setCamera(cam) {
    this.camera = cam;
    if (cam) { this.P = cam.proj; this.V = cam.view; }
  }

  // ---- state ----------------------------------------------------------------------------
  applyPass(p) {
    for (const [k, v] of Object.entries(p.state)) this.device.setRenderState(Number(k), v);
    this.device.setRenderState(RS.ZFUNC, 4);          // never written by a pass; LESSEQUAL in every recording
    this.device.setRenderState(RS.BLENDOP, 1);
    this.device.setRenderState(RS.STENCILENABLE, 0);
    if (p.shader) this.setShader(this.program(p.shader));
  }

  setShader(prog) {
    this.shader = prog;
    this.device.setVertexShader(prog.vs);
    this.device.setPixelShader(prog.ps);
    // FUN_0058c070 binds the attenuation maps when the program declares them
    for (const [name, tex] of [['attenuationMap1', 'AttenuationMap1'], ['attenuationMap2', 'AttenuationMap2']]) {
      const reg = this.samplerRegister(name);
      if (reg === null) continue;
      this.device.setTexture(reg, this.textures.get(tex));
      for (const [t, v] of [[1, 3], [2, 3], [3, 3], [5, 2], [6, 2], [7, 2]]) this.device.setSamplerState(reg, t, v);
    }
  }

  samplerRegister(name) {
    const c = this.shader?.ps.ctab?.constants.find((k) => k.set === 'sampler' && k.name === name);
    return c ? c.index : null;
  }

  // FUN_0058c570
  setMaterial(material) {
    const m = material ?? this.defaultMaterial;
    switch (this.passId) {
      case 0: this.setShader(this.program('Ambient')); break;
      case 2: this.setShader(this.program('Interaction')); break;
      case 4: this.applyPass(PASSES.Particle); this.setShader(this.program(m.shaderName)); break;
      default: this.applyPass(PASSES[m.shaderName] ?? (() => { throw new Error(`no pass named "${m.shaderName}"`); })()); break;
    }
    if (this.passId === 0 || this.passId === 2) {
      if (m.blendMode === 0) { this.device.setRenderState(RS.SRCBLEND, 2); this.device.setRenderState(RS.DESTBLEND, 1); this.device.setRenderState(RS.ALPHABLENDENABLE, 0); }
      if (m.blendMode === 1) { this.device.setRenderState(RS.SRCBLEND, 2); this.device.setRenderState(RS.DESTBLEND, 2); this.device.setRenderState(RS.ALPHABLENDENABLE, 1); }
      const [z, zw] = [[1, 1], [1, 0], [0, 0]][m.depthBufferMode];
      this.device.setRenderState(RS.ZENABLE, z); this.device.setRenderState(RS.ZWRITEENABLE, zw);
      this.device.setRenderState(RS.CULLMODE, CULL[m.cullMode]);
    }
    this.materialVars(m);
    this.material = m;
  }

  // FUN_0058ce90 — textures, texture-matrix rows, material colours, shininess
  materialVars(m) {
    for (const [name, n] of [['ambientMap', 0], ['diffuseMap', 1], ['specularMap', 2], ['normalMap', 5], ['reflectionMap', 6]]) {
      const reg = this.samplerRegister(name);
      const l = m.layers[n];
      if (reg === null || !l) continue;
      this.device.setTexture(reg, this.textures.get(l.textureName));
      for (const [t, v] of [[1, l.addressU], [2, l.addressV], [3, l.addressW], [5, l.magFilter], [6, l.minFilter], [7, l.mipFilter]]) this.device.setSamplerState(reg, t, v);
    }
    const t = m.texMatrix;
    Object.assign(this.vars, {
      ambientTexMatrixS: t.ambientS, ambientTexMatrixT: t.ambientT, diffuseTexMatrixS: t.diffuseS, diffuseTexMatrixT: t.diffuseT,
      specularTexMatrixS: t.specularS, specularTexMatrixT: t.specularT, bumpTexMatrixS: t.bumpS, bumpTexMatrixT: t.bumpT,
      materialAmbient: m.ambient, materialDiffuse: m.diffuse, materialSpecular: m.specular, shininess: m.shininess,
    });
    // named material variables (FUN_005456d0, e.g. the Morpher's "particleSize")
    if (m.vars) Object.assign(this.vars, m.vars);
  }

  // FUN_0058ca50 (math-scene §6.4, renderer §2.2–2.3)
  transformVars() {
    const { W, V, P } = this;
    const VP = mul(P, V);                        // proj.mul(view) = V × P
    const WV = mul(V, W);                        // view.mul(world) = W × V
    Object.assign(this.vars, { transform: mul(VP, W), projViewTransform: VP, projTransform: P, viewWorldTransform: WV, viewTransform: WV, worldTransform: W });
    // W.transposed() then FUN_00592b50, which dots the COLUMNS of its matrix with v: the
    // result is each ROW of W dotted with (p, 1). Not an inverse (renderer.md §2.3).
    if (this.camera) { const c = translation(this.camera.world); this.vars.osViewPosition = rowsDot(W, [c[0], c[1], c[2], 1]); }
    if (this.light) { const l = translation(this.light.world); this.vars.osLightPosition = rowsDot(W, [l[0], l[1], l[2], 1]); }
  }

  // FUN_0058ccf0
  lightVars(light) {
    Object.assign(this.vars, { lightDiffuse: light.diffuse, lightSpecular: light.specular, lightPosition: translation(light.world), lightAttenuation: [0, 0, 0], lightRange: light.range, lightInvRange: f(1 / light.range) });
  }

  // upload every variable the current program declares (a ShaderVar the shader does not
  // declare is skipped, renderer.md §2.1). Floats are replicated, vec3 get w = 1, matrices
  // are rows; a float4x3 takes the first three rows.
  uploadVars() {
    const regs = (v, count) => {
      if (typeof v === 'number') return [v, v, v, v];
      if (v.length === 16) return Array.from(v.subarray ? v.subarray(0, count * 4) : v.slice(0, count * 4));
      if (v.length === 3) return [v[0], v[1], v[2], 1];
      return v;
    };
    for (const [side, sh] of [['vs', this.shader.vs], ['ps', this.shader.ps]]) {
      for (const c of sh.ctab?.constants ?? []) {
        if (c.set !== 'float4' || !(c.name in this.vars)) continue;
        const data = regs(this.vars[c.name], c.count);
        if (side === 'vs') this.device.setVertexShaderConstantF(c.index, data); else this.device.setPixelShaderConstantF(c.index, data);
      }
    }
  }

  // FUN_005891f0
  renderSurface(surface) {
    const m = surface.material ?? this.defaultMaterial;
    if ((this.passId === 0 || this.passId === 3) && m.transparent) return;
    if (m.transparent) { if (this.passId === 1) return; this.device.setRenderState(RS.ZWRITEENABLE, 0); } else this.device.setRenderState(RS.ZWRITEENABLE, 1);
    this.setMaterial(m);
    this.transformVars();
    this.uploadVars();
    const g = surface.upload(this.device);
    this.device.setVertexDeclaration(g.decl);
    for (const [stream, vb, stride] of g.streams ?? [[0, g.vb, g.stride ?? 44]]) this.device.setStreamSource(stream, vb, 0, stride);
    this.device.setIndices(g.ib, 2);
    const count = surface.drawCount ?? surface.triangleCount;
    if (count > 0) this.device.drawIndexedPrimitive(4, 0, 0, surface.drawVertices ?? surface.vertexCount, 0, count);
  }

  // FUN_00588ea0 — ambient, then per enabled light (no shadows), then particles
  renderScene(scene, lights) {
    this.lights = lights;
    this.light = null;
    const models = [];
    scene.root.forEachPostOrder((n) => { if (n.surface && n.visible) models.push(n); });
    const draw = () => { for (const mdl of models) { this.setWorld(mdl.world); this.renderSurface(mdl.surface); } };
    // ambient pass FUN_0058d5e0
    this.passId = 0;
    this.applyPass(PASSES.Ambient);
    this.setMaterial(this.defaultMaterial);
    const c = [0, 0, 0, 0];
    for (const l of lights) if (l.enabled) for (let k = 0; k < 4; k++) { c[k] = f(c[k] + l.ambient[k]); if (c[k] > 1) c[k] = 1; }
    this.vars.lightAmbient = c.map((x) => clamp(x, 0, 1));
    draw();
    // light passes FUN_0058e250
    for (const l of lights) {
      if (!l.enabled) continue;
      this.light = l;
      // shadows (FUN_0058de70) — only Squidy enables them; engine/shadows.js installs the hook
      if (this.shadowsEnabled && this.shadowPass) this.shadowPass(l, models, this.lightPassesThisFrame);
      this.passId = 2;
      this.applyPass(PASSES.StencilLightPass);
      this.setMaterial(this.defaultMaterial);
      this.lightVars(l);
      draw();
      this.lightPassesThisFrame++;          // counter(3) += 1 (0x588ac0(3, 1))
    }
    this.passId = 5;
    // particles FUN_0062d990
    for (const ps of scene.particleSystems) this.renderParticles(ps);
    this.setWorld(identity());
  }

  // FUN_00589850
  renderParticles(ps) {
    if (!ps.surface || !(ps.surface.drawCount > 0)) return;
    this.setWorld(identity());
    this.passId = 4;
    this.applyPass(PASSES.Particle);
    this.renderSurface(ps.surface);
    this.passId = 5;
  }

  // FUN_005898f0 — an overlay surface with its own matrix, drawn by the pass its
  // material's shader name selects
  renderOverlay(surface) {
    this.passId = 5;
    this.setWorld(surface.matrix ?? identity());
    this.setMaterial(surface.material);
    this.renderSurface(surface);
  }
}
