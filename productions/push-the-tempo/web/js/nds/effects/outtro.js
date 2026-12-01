// outtro.js — Outtro (layer "layer", from 136.1 s) and the Solar logo embedded in it.
// Spec: work/re/effects-a.md §5, §6 (VAs, constants, operand order there).
import { Effect } from '../effect.js';
import { Material } from '../../engine/material.js';
import { Overlay } from '../../engine/scene.js';
import { StartOperator, BlurFilter, FinalOperator } from '../../engine/postfx.js';
import { identity, rotationMatrix, sinf, PI } from '../../engine/math.js';

const f = Math.fround;

// Solar (vtable 0x6ea928, ctor 0x50eb70, Render 0x50ef20): never on a layer; Outtro+0x14
// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Solar {
  constructor(demo, angle0) {
    this.demo = demo;
    this.speed = f(2);                  // +0xc
    this.angle = angle0;                // +0x10 — never initialised by a constructor (U1)
    this.prevT = 0;                     // +0x14
    const m = new Material('Solar');
    m.setShininess(15); m.setAmbientColor(0.5, 0.5, 0.5, 0.5);
    m.setMap(0, 'a_solar.png'); m.setMap(1, 'solar.jpg'); m.setShader('Overlay3');
    m.setParameter('kA', [1, 1, 1, 1]);
    this.overlay = new Overlay(1, m);
  }
  render(local) {
    let a = local;
    if (local > 1) a = 1;
    this.overlay.material.setParameter('kA', [a, a, a, a]);
    const dt = f(local - this.prevT);
    this.angle = f(f(f(-this.speed) * dt) + this.angle);
    const T = rotationMatrix(0, 0, this.angle);
    // REMASTER (demo.squareSolar, never at ?scale=1 unless asked): the overlay quad spans the
    // whole 4:3 screen and is rotated in clip space, so the original draws the square logo
    // 4:3 wide and shears it as it turns. Scaling clip x by 3/4 AFTER the rotation draws it
    // 1:1 and rigid. engine row 0 of the column-vector matrix = m[0], m[4], m[8], m[12].
    if (this.demo.squareSolar) for (let c = 0; c < 4; c++) T[c * 4] = f(T[c * 4] * f(0.75));
    this.overlay.material.setParameter('overlayTransform', T);
    this.demo.renderer.drawOverlay(this.overlay);
    this.prevT = local;
  }
}

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Outtro extends Effect {
  constructor(demo) {
    super(demo, 'Outtro');
    this.kicked = false; this.kickT = 0;
    const mc = new Material('Solar');
    mc.setShininess(15); mc.setAmbientColor(0.5, 0.5, 0.5, 0.5);
    mc.setMap(0, 'a_credits.png'); mc.setMap(1, 'bruin.png');
    mc.setParameter('kA', [1, 1, 1, 1]); mc.setShader('Overlay3');
    this.credits = new Overlay(1, mc);
    const mb = new Material('Back');
    mb.setMap(0, 'background.jpg'); mb.setParameter('overlayTransform', identity());
    mb.setShader('Overlay2'); mb.setParameter('lightAmbient', [1, 1, 1, 1]);
    this.back = new Overlay(1, mb);
    this.solar = new Solar(demo, demo.solarAngle0 ?? 0);
  }

  async load() {
    const d = this.demo;
    for (const o of [this.credits, this.back, this.solar.overlay]) await d.renderer.loadMaterial(o.material);
    this.start0 = new StartOperator();
    this.blur = new BlurFilter(d.postfx).connect(this.start0); this.blur.setRadius(0);
    this.final = new FinalOperator(d.postfx).connect(this.blur);
  }

  sync(param, local) { if (param === 4) { this.kicked = true; this.kickT = local; } }   // 0x50f290

  render(local) {                                                  // 0x50f2d0
    const d = this.demo; const R = d.renderer;
    if (local > 6) d.quit();                                       // IAT 0x774870 (PostQuitMessage, U2)
    if (local > 3) this.blur.setRadius(f(local - 3));
    let a = f(local - 1);
    if (a > 1) a = 1;
    this.credits.material.setParameter('kA', [a, a, a, a]);
    this.credits.material.setParameter('overlayTransform', identity());
    this.solar.speed = f(2);
    if (this.kicked) {
      let u = f(f(local - this.kickT) * f(0.5));
      if (u > 1) u = 1;
      const A = f(f(0.25) * f(PI)); const B = f(f(u * f(0.25)) * f(PI));
      const s = sinf(f(A + B));
      this.solar.speed = f(s + s);
    }
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.drawOverlay(this.back);
    R.drawOverlay(this.credits);
    this.solar.render(local);
    this.start0.setSource(rt); this.final.execute();
    d.postfx.release(rt);
    let v = f(1 - f(local * f(0.15)));
    if (v < 0.1) v = f(0.1);                                       // compared with the DOUBLE 0.1
    d.setMusicVolume(v);
  }
}
