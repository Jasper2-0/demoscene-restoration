// postfx.js — Noir3D post-processing (.\N3D_PostProcessing.cpp): the operator graph, the
// pooled render targets it draws through, and the five filters the show uses.
//
// Source: work/re/specs/postfx.md (section numbers below are that file's). Shape:
//   * the effect manager holds ONE filter slot (§0, §3.3). setFilter(f) wires
//     start -> f -> final; setFilter(null) wires start -> final, and then begin()/end()
//     are not called at all (demo.js tests active()).
//   * begin() (§3.1) pops a pooled target for the scene and makes it current; demo.render
//     issues the scene clear right after (FUN_0058a690, flags 7, colour ff000000 —
//     OBSERVED in every recording).
//   * end() (§3.2) PULLS the graph: final asks its source to produce(), which recursively
//     produces its own sources and draws full-screen quads (one pass = §4.2), then the
//     result is copied to the back buffer with the "Copy" pass.
//   * Buffers are ref-counted handles to pooled targets (§1, §2); a target goes back to
//     the pool (LIFO) when its last handle is released. Release order follows the
//     original's C++ scopes, so the pool hands out the same targets in the same order.
//
// Numbers: every float is float32 (f = Math.fround per operation, in the listing's order).
// Constants are the listing's immediates (postfx.md quotes them with their hex):
// 0.005 = 0x3ba3d70a, 0.7 = 0x3f333333, 0.01 = 0x3c23d70a, 0.03 = 0x3cf5c28f.
//
// OBSERVED-only, not read from code (postfx.md "UNKNOWN"): which pass the filter passes
// are cloned from (their state here is the recorded state, including
// SCISSORTESTENABLE=1 — renderer.js PASSES), the mechanism that makes Mosaic's min
// filter POINT, and the per-iteration RadialBlur clear (flags 7, colour ff000000, as
// recorded in g118 — postfx.md §6.5 had guessed colour 0).
import { Material } from './material.js';
import { makeQuad } from './mesh.js';
import { TextureManager } from './textures.js';

const f = Math.fround;
const CLEAR_FLAGS = 7;                   // TARGET | ZBUFFER | STENCIL, copied from the window viewport (OBSERVED)
const CLEAR_COLOR = 0xff000000;          // OBSERVED in the g118 per-iteration clears

// FUN_005b9d40 / Buffer (§1): a counted reference to a pooled target. `clearFlag` is the
// byte at +0x0c: "clear me before the next pass draws into me".
class Buffer {
  constructor(pf) { this.pf = pf; this.target = pf.acquire(); this.refs = 1; this.clearFlag = false; }
  ref() { this.refs++; return this; }
  release() {
    if (--this.refs === 0) this.pf.textures.releaseTarget(this.target);
    if (this.refs < 0) throw new Error('postfx: a Buffer was released twice');
  }
}

// a filter's own material, "SinkMat" (FUN_005ba350): stage 0 samples the source,
// LINEAR/LINEAR/LINEAR, WRAP (OBSERVED on every filter pass)
function sinkMaterial(passName, ambient) {
  const m = new Material('SinkMat');
  m.shaderName = passName;               // FUN_0053dbd0: the pass is selected by name
  m.ambient = ambient.map(f);            // materialAmbient (FUN_00565960)
  m.constants = {};                      // named shader constants (FUN_005bd590 / FUN_005456d0)
  return m;
}

// Filter (ctor 5ba760): `sources.length` sink inputs, one material, the dirty byte (+0x54)
export class Filter {
  constructor(pf, sourceCount, passName, ambient = [1, 1, 1, 1]) {
    this.pf = pf;
    this.sources = new Array(sourceCount).fill(null);
    this.material = sinkMaterial(passName, ambient);
    this.dirty = true;                   // 1 after construction
  }

  setSource(src, i = 0) { this.sources[i] = src; }       // sink vtbl +0 (5ba480)
  update() { this.dirty = false; }                        // 5bab20

  // generic produce 5baa50 -> 5ba9d0: one pass from source 0 into a new buffer
  produce() {
    const src = this.sources[0].produce();
    const out = new Buffer(this.pf);
    this.pf.pass(this, src, out);
    src.release();
    return out;
  }
}

// §6.1 BrightnessFilter (ctor 5bacc0): pass "Subtract", out = tex - materialAmbient
export class BrightnessFilter extends Filter {
  constructor(pf) { super(pf, 1, 'Subtract', [0.5, 0.5, 0.5, 0.5]); }
  // 5bad80 -> 5bcff0: materialAmbient = (1,1,1,1) - c per component, clamped below at 0
  setColor(c) {
    this.material.ambient = c.map((x) => { const a = f(1 - x); return a < 0 ? 0 : a; });
  }
}

// §6.4 AddFilter (ctor 5bab40): two sources; draws source 1 ONTO source 0's buffer
// (pass "Add" = Copy shaders, blend ONE/ONE) and returns source 0's buffer (5bac00)
export class AddFilter extends Filter {
  constructor(pf) { super(pf, 2, 'Add', [1, 1, 1, 1]); }
  produce() {
    const b0 = this.sources[0].produce();
    const b1 = this.sources[1].produce();
    this.pf.pass(this, b1, b0);
    b1.release();
    return b0;
  }
}

// §6.3 Blur1DFilter (ctor 5bb230): eight taps at (i - 4) * strength * 0.005 in uv units,
// direction 0 = vertical (y), otherwise horizontal (x); offsets rebuilt by update() (5bb360)
export class Blur1DFilter extends Filter {
  constructor(pf, direction) {
    super(pf, 1, 'Blur');
    this.strength = 1;                   // m58
    this.direction = direction;          // m5c (5bb320 also sets dirty)
    this.dirty = true;
  }
  setStrength(s) { this.strength = f(s); this.dirty = true; }   // 5bb2e0
  update() {
    const step = f(0.005);
    for (let i = 0; i !== 8; i++) {
      const v = f(f((i - 4) * this.strength) * step);
      // a float2 constant is uploaded as one register; z = w = 1 (OBSERVED, origin not read)
      this.material.constants[`offset${i}`] = this.direction === 0 ? [0, v, 1, 1] : [v, 0, 1, 1];
    }
    this.dirty = false;
  }
}

// BlurFilter (ctor 5bb5b0): vertical then horizontal
export class BlurFilter {
  constructor(pf) {
    this.v = new Blur1DFilter(pf, 0);    // m58
    this.h = new Blur1DFilter(pf, 1);    // m5c
    this.h.setSource(this.v);
  }
  setSource(src) { this.v.setSource(src); }                        // 5bb6d0
  setStrength(s) { this.v.setStrength(s); this.h.setStrength(s); } // 5bb770
  produce() { return this.h.produce(); }                           // 5bb7d0
}

// §6.4 GlowFilter (ctor 5bb810): bright pass -> numPasses x BlurFilter -> Add onto the scene
export class GlowFilter {
  constructor(pf, numPasses) {
    this.pf = pf;
    this.blur = [];                      // +0x58..+0x74
    this.brightness = new BrightnessFilter(pf);   // +0x78
    this.add = new AddFilter(pf);        // +0x7c
    this.numPasses = 0;                  // +0x80
    this.strength = 1;                   // +0x84 (5bb910)
    this.setNumPasses(numPasses);
    this.setCutOff(f(0.7));
  }

  // 5bba60
  setNumPasses(n) {
    if (!(n < 8)) throw new Error('GlowFilter: numPasses < 8 enforced');
    if (!(n > 0)) throw new Error('GlowFilter: numPasses > 0 enforced');
    this.blur.length = 0;
    let prev = this.brightness;
    for (let i = 0; i !== n; i++) {
      const b = this.blur[i] = new BlurFilter(this.pf);
      b.setStrength(f(this.strength * (i + 1)));   // fld [+0x84] ; fimul (i+1)
      b.setSource(prev);
      prev = b;
    }
    this.add.setSource(prev, 1);
    this.numPasses = n;
  }

  // 5bbc80: fild (i+1) ; fmul [s]
  setStrength(s) {
    for (let i = 0; i < this.numPasses; i++) this.blur[i].setStrength(f((i + 1) * s));
    this.strength = f(s);
  }

  // 5bbc10: brightness.setColor(Color4(c, c, c, 0))
  setCutOff(c) { this.brightness.setColor([c, c, c, 0]); }

  // 5bba00
  setSource(src) { this.brightness.setSource(src); this.add.setSource(src, 0); }
  produce() { return this.add.produce(); }   // 5bbd10
}

// §6.5 RadialBlurFilter (ctor 5bbd50): 4 iterations x 2 additive draws, ping-pong A/B
export class RadialBlurFilter extends Filter {
  constructor(pf) {
    super(pf, 1, 'RadialBlur', [0.5, 0.5, 0.5, 0.5]);
    this.setCenter(0, 0);
    this.m64 = f(0.01);                  // 5bbe80; no reader found (postfx.md UNKNOWN)
    this.zoomFactor = f(0.03);           // m60; overwritten by the effect's Var every frame
    this.numPasses = 4;                  // m68 (5bbf90)
  }

  // 5bbec0: material["center"] = Vector2(x, y) (z = w = 1 as uploaded, OBSERVED)
  setCenter(x, y) { this.material.constants.center = [f(x), f(y), 1, 1]; this.cx = f(x); this.cy = f(y); }
  setZoom(v) { this.zoomFactor = f(v); }   // 5bbe40: +0x60 = v

  // 5bbfe0
  produce() {
    let cur = this.sources[0].produce();
    const A = new Buffer(this.pf);
    const B = new Buffer(this.pf);
    let scale = 1;
    if (!(this.numPasses > 0)) throw new Error('RadialBlurFilter: m_numPasses > 0 asserted');
    for (let i = 0; i !== this.numPasses; i++) {
      const dst = i % 2 === 0 ? A : B;
      this.material.constants.zoom = 1;
      dst.clearFlag = true;
      this.pf.pass(this, cur, dst);
      dst.clearFlag = false;
      this.material.constants.zoom = f(f(this.zoomFactor * scale) + 1);
      this.pf.pass(this, cur, dst);
      scale = f(scale + scale);
      dst.ref(); cur.release(); cur = dst;   // 5ba2a0: assignment
    }
    B.release(); A.release();                // locals, destroyed in reverse order
    return cur;
  }
}

// §6.2 MosaicFilter (ctor 5bc210): shrink into A (not cleared), stretch back into B
export class MosaicFilter extends Filter {
  constructor(pf) {
    super(pf, 1, 'Mosaic1', [1, 1, 1, 1]);
    this.set(0, 0);
    // MINFILTER = POINT on both Mosaic passes: OBSERVED (f33, g33); the ctor's
    // FUN_005bcc30(1) chain is the HYPOTHESIS for how
    this.material.layers[0].minFilter = 1;
  }

  // 5bc340 with the clamp FUN_005bc300
  set(x, y) {
    const clamp01 = (v) => (v > 1 ? 1 : v < 0 ? 0 : v);
    this.x = clamp01(f(x)); this.y = clamp01(f(y));
  }

  scaleFactor() {
    const s = this.pf.remasterScale ?? 1;
    if (s === 1) return [f(1 - this.x), f(1 - this.y), 1, 1];   // 5bc740 / 5bc760; z = w = 1 OBSERVED
    // REMASTER (render scale s != 1): the original's cells are 1/(1-x) of ITS pixels. Keep
    // that cell size on screen once cells are coarse (c -> s*c pixels) but let a cell of one
    // original pixel be one output pixel, so an idle Mosaic does not drop to 800x600:
    // output cell = s*c - s + 1 pixels, factor = 1 / that.
    const k = (v) => f(1 / (s / f(1 - v) - s + 1));
    return [k(this.x), k(this.y), 1, 1];
  }

  // 5bc450
  produce() {
    this.material.shaderName = 'Mosaic1';
    this.material.constants.scaleFactor = this.scaleFactor();
    const A = new Buffer(this.pf);
    const src = this.sources[0].produce();
    this.pf.pass(this, src, A);
    src.release();
    this.material.shaderName = 'Mosaic';
    this.material.constants.scaleFactor = this.scaleFactor();
    const B = new Buffer(this.pf);
    this.pf.pass(this, A, B);
    A.release();
    return B;
  }
}

// StartOperator: holds the scene buffer for the frame (5bae50 / 5bafb0 / 5bb010)
class StartOperator {
  constructor(pf) { this.pf = pf; this.buffer = null; }
  produce() { return this.buffer.ref(); }
}

// EVIDENCE: wunderbar.engine [PROVEN]
export class PostFX {
  constructor(device, textures, renderer) {
    this.device = device;
    this.textures = textures;
    this.renderer = renderer;
    this.filter = null;                  // EffectManager +0x18
    this.start = new StartOperator(this);            // +0x1c
    this.finalSource = this.start;       // FinalOperator's source (+0x20)
    this.finalMaterial = sinkMaterial('Copy', [1, 1, 1, 1]);   // ctor 5bb060, pass "Copy"
    // §4.1: the one shared full-screen quad; for the full 800x600 viewport its texcoords
    // are (0,0) (1,0) (0,1) (1,1) — no half-texel correction
    this.quad = makeQuad('PostProcessQuad', 1, 1);
  }

  // TextureManager FUN_005735b0; the "TempN" targets are made findable by name so that a
  // material layer can bind them like any texture
  acquire() {
    const t = this.textures.acquireTarget();
    const k = TextureManager.key(t.label);
    if (!this.textures.byName.has(k)) this.textures.byName.set(k, t);
    return t;
  }

  // EffectManager::setFilter FUN_0068bc70
  setFilter(filter) {
    this.filter = filter;
    if (filter) { filter.setSource(this.start); this.finalSource = filter; } else this.finalSource = this.start;
  }

  active() { return this.filter !== null; }

  // demo.reset(): the manager's slot starts empty. The pool and its targets' contents
  // persist, as they do in the original (only Mosaic's first pass could expose stale
  // texels, and it does not sample outside its own quad — postfx.md UNKNOWN).
  reset() {
    this.setFilter(null);
    if (this.start.buffer) { this.start.buffer.release(); this.start.buffer = null; }
  }

  // §3.1 FUN_005bae50 — the clear that follows is demo.render's (FUN_0058a690)
  begin() {
    if (this.start.buffer) throw new Error('postfx: begin() while a scene buffer is held (assert line 0x160)');
    this.start.buffer = new Buffer(this);
    this.device.setRenderTarget(this.start.buffer.target);
  }

  // §3.2 FUN_005bb0f0, then FUN_005bb010
  end() {
    const src = this.finalSource.produce();
    this.finalMaterial.layers[0].textureName = src.target.label;
    this.device.setRenderTarget(null);
    this.quad.material = this.finalMaterial;
    this.renderer.renderOverlay(this.quad);
    src.release();
    this.start.buffer.release();
    this.start.buffer = null;
  }

  // §4.2 FUN_005ba7b0(filter, source, dest)
  pass(filter, source, dest) {
    filter.material.layers[0].textureName = source.target.label;   // setTexture(0, source)
    if (filter.dirty) filter.update();
    this.device.setRenderTarget(dest.target);
    if (dest.clearFlag) this.device.clear(CLEAR_FLAGS, CLEAR_COLOR, 1, 0);
    Object.assign(this.renderer.vars, filter.material.constants);
    this.quad.material = filter.material;
    this.renderer.renderOverlay(this.quad);
  }
}
