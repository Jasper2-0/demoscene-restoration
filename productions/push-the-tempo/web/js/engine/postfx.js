// postfx.js — N3D_PostProcessing as the effects wire it: StartOperator → filters → FinalOperator.
//
// Sources: effects-a.md §1, effects-b.md §0.2 (classes, constructors, setters); the draw
// sequences of the recordings (work/tools/opstream.mjs g8, g27.5).
//   StartOperator 0x50ac60: SetSource(rt) 0x57f3c0 — the effect's scene render target.
//   FinalOperator 0x57f560: Execute 0x57f5e0 — its input renders into the BACK BUFFER.
//   A filter's input that is itself a filter renders into a temporary target first, so the
//   draws come out inputs-first (g27.5: subtract, blur V, blur H, add, then the BlurFilter).
//   BlurFilter 0x57f9e0: two Blur1D passes, vertical then horizontal (0x57f660(0/1));
//     radius r (SetRadius 0x57fb40, both passes); tap i offset f32(f32((i−4)·r)·0.005)
//     (0x57f865: fild i−4; fmul r; fmul k) — g8 at r = 0.5418: −0.010836 … 0.008127.
//   GlowFilter 0x57fbd0(1): subtract (transformed.vsh + subtract.psh, Ka = (1−threshold)×3, 1)
//     into a temporary, its blur[0] (radius (0+1)·scale) V into a temporary and H into the
//     destination, then the source added onto the destination with pass Overlay's state
//     (ambient.psh, lightAmbient 1,1,1,1). OBSERVED g27.5: threshold 0.65 → Ka 0.35, w 1.
// EVIDENCE: push-the-tempo.engine [PROVEN]
import { f } from './math.js';
import { PASSES } from './renderer.js';

class Operator { constructor() { this.input = null; } connect(input) { this.input = input; return this; } }

export class StartOperator extends Operator {
  setSource(rt) { this.source = rt; }
  texture() { return this.source; }
}

class Filter extends Operator {
  constructor(fx) { super(); this.fx = fx; }
  // the input's picture as a texture (a filter input renders into a temporary)
  inputTexture() {
    if (this.input instanceof StartOperator) return { tex: this.input.texture(), release: () => {} };
    const t = this.fx.acquire();
    this.input.run(t);
    return { tex: t, release: () => this.fx.release(t) };
  }
}

function blurPasses(fx, src, dest, radius) {
  const offs = (axis) => {
    const v = {};
    for (let i = 0; i < 8; i++) { const o = f(f((i - 4) * radius) * f(0.005)); v[`offset${i}`] = axis === 0 ? [o, 0] : [0, o]; }
    return v;
  };
  const tmp = fx.acquire();
  fx.r.setRenderTarget(tmp); fx.r.drawFilter(PASSES.Blur, src, offs(1));
  fx.r.setRenderTarget(dest); fx.r.drawFilter(PASSES.Blur, tmp, offs(0));
  fx.release(tmp);
}

export class BlurFilter extends Filter {
  constructor(fx) { super(fx); this.radius = 0; }
  setRadius(r) { this.radius = f(r); }
  run(dest) {
    const src = this.inputTexture();
    blurPasses(this.fx, src.tex, dest, this.radius);
    src.release();
  }
}

export class GlowFilter extends Filter {
  constructor(fx, passes = 1) {
    super(fx);
    if (passes !== 1) throw new Error('GlowFilter: only the 1-pass form the show constructs is implemented');
    this.scale = 1; this.threshold = f(0.7);
  }
  setThreshold(v) { this.threshold = f(v); }
  setScale(s) { this.scale = f(s); }
  run(dest) {
    const src = this.inputTexture();
    const r = this.fx.r;
    const bright = this.fx.acquire();
    const k = f(1 - this.threshold);
    r.setRenderTarget(bright); r.drawFilter(PASSES.Subtract, src.tex, { Ka: [k, k, k, 1] });
    blurPasses(this.fx, bright, dest, f(1 * this.scale));
    this.fx.release(bright);
    r.setRenderTarget(dest); r.drawFilter(PASSES.Overlay, src.tex, { lightAmbient: [1, 1, 1, 1] });
    src.release();
  }
}

// filters still unported (none)
export const PLACEHOLDER_FILTERS = [];
// RadialBlurFilter 0x5800f0 / Run 0x5803a0: numPasses 4 (0x580350), lightAmbient 0.5;
// pass i reads the previous pass's output (the input first), renders into a temporary that
// it CLEARS — the last pass into the destination, uncleared — drawing the source twice with
// radial.vsh + ambient.psh, blended ONE/ONE: zoom 1, then zoom f32(strength · 2^i + 1)
// (0x580220; local doubles each pass), both about "center" (f111: strength 0.0024 →
// 1.0024, 1.0048, 1.0096, 1.0192). Defaults: strength 0.03 (+0x70), centre (0, 0).
export class RadialBlurFilter extends Filter {
  constructor(fx) { super(fx); this.center = [0, 0]; this.strength = f(0.03); this.passes = 4; }
  setCenter(x, y) { this.center = [f(x), f(y)]; }
  setStrength(s) { this.strength = f(s); }
  run(dest) {
    const src = this.inputTexture(); const r = this.fx.r;
    const temps = [this.fx.acquire(), this.fx.acquire()];
    let input = src.tex; let k = 1;
    for (let i = 0; i < this.passes; i++) {
      const last = i === this.passes - 1;
      const target = last ? dest : temps[i % 2];
      r.setRenderTarget(target);
      if (!last || dest) r.clear();
      const vars = { lightAmbient: [0.5, 0.5, 0.5, 0.5], center: this.center };
      r.drawFilter(PASSES.Radial, input, { ...vars, zoom: 1 });
      r.drawFilter(PASSES.Radial, input, { ...vars, zoom: f(f(this.strength * k) + 1) });
      k = f(k + k);
      input = target;
    }
    for (const t of temps) this.fx.release(t);
    src.release();
  }
}

// MosaicFilter 0x5805c0: SetParams(a, b) 0x580790 stores clamp01(a), clamp01(b); Run
// 0x5808a0: factor = (1 − a, 1 − b) (0x580a60 / 0x580a80: fld 1.0; fsub param) as
// "scaleFactor" for mosaic1.vsh (draws the quad shrunk to factor + 0.01) into a temporary,
// then as "texScaleFactor" for mosaic.vsh (samples the centre back up) into the
// destination, both with point / clamp sampling (f86: 0.400002 at d = 0.4).
export class MosaicFilter extends Filter {
  constructor(fx) { super(fx); this.params = [0, 0]; }
  setParams(a, b) { const c = (x) => (x > 1 ? 1 : x < 0 ? 0 : f(x)); this.params = [c(a), c(b)]; }
  run(dest) {
    const src = this.inputTexture(); const r = this.fx.r;
    const k = [f(1 - this.params[0]), f(1 - this.params[1])];
    const POINT_CLAMP = [[1, 3], [2, 3], [3, 1], [5, 1], [6, 2], [7, 2]];
    const tmp = this.fx.acquire();
    r.setRenderTarget(tmp); r.drawFilter(PASSES.Mosaic1, src.tex, { scaleFactor: k, lightAmbient: [1, 1, 1, 1] }, POINT_CLAMP);
    r.setRenderTarget(dest); r.drawFilter(PASSES.Mosaic, tmp, { texScaleFactor: k, lightAmbient: [1, 1, 1, 1] }, POINT_CLAMP);
    this.fx.release(tmp);
    src.release();
  }
}

export class FinalOperator extends Operator {
  constructor(fx) { super(); this.fx = fx; }
  execute() { this.input.run(null); }
}

// the pool of window-sized temporary targets (TextureManager::GetTemporaryBuffer 0x55a860)
export class PostFX {
  constructor(renderer, textures) { this.r = renderer; this.textures = textures; this.free = []; this.count = 0; this.placeholders = new Set(); }
  acquire() { return this.free.pop() ?? this.textures.renderTarget(`Temp${this.count++}`); }
  release(t) { this.free.push(t); }
}
