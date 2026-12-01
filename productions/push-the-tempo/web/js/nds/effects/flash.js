// flash.js — PercussionFlits (flits layer) and Smerlap (smerrig layer): one-shot overlays
// triggered by sync cues. Spec: work/re/effects-a.md §2, §3 (VAs and constants there).
import { Effect } from '../effect.js';
import { Material } from '../../engine/material.js';
import { Overlay } from '../../engine/scene.js';
import { identity, cosf } from '../../engine/math.js';

const f = Math.fround;

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class PercussionFlits extends Effect {
  constructor(demo) {
    super(demo, 'PercussionFlits');
    this.flashT = f(-10000);                                      // +0xc, ctor 0x508df0
    const m = new Material('Test');
    m.setShininess(15); m.setAmbientColor(0.5, 0.5, 0.5, 0.5);
    m.setMap(0, 'kahki.png'); m.setShader('Overlay');
    m.setParameter('lightAmbient', [0, 0, 0, 0]); m.setParameter('overlayTransform', identity());
    this.overlay = new Overlay(1, m);
  }
  async load() { await this.demo.renderer.loadMaterial(this.overlay.material); }
  sync(param, local) { if (param === 0) this.flashT = local; }    // 0x509150
  render(local) {                                                  // 0x509180
    const d = f(local - this.flashT);
    if (!(d <= f(0.2))) return;
    const v = f(1 - f(5 * d));
    this.overlay.material.setParameter('lightAmbient', [v, v, v, v]);
    this.demo.renderer.drawOverlay(this.overlay);
  }
}

export class Smerlap extends Effect {
  constructor(demo) {
    super(demo, 'Smerlap');
    this.textures = ['a_splat01.png', 'a_splat02.png', 'a_splat03.png'];   // +0x14..+0x24
    this.splatIndex = 0;                                           // +0x2c
    this.splatT = f(-1000);                                        // +0x30
    const m = new Material('Test');
    m.setShininess(15); m.setAmbientColor(0.5, 0.5, 0.5, 0.5);
    m.setMap(0, this.textures[0]); m.setMap(1, 'rood.png'); m.setShader('Overlay3');
    m.setParameter('kA', [1, 1, 1, 1]); m.setParameter('overlayTransform', identity());
    this.overlay = new Overlay(1, m);
  }
  async load() { for (const t of this.textures) await this.demo.textures.load(t); await this.demo.renderer.loadMaterial(this.overlay.material); }
  sync(param, local) {                                             // 0x5089e0
    if (param !== 1) return;
    const i = this.splatIndex % 3;
    this.overlay.material.setMap(0, this.textures[i]);
    this.splatT = local;
    this.splatIndex = i + 1;
  }
  render(local) {                                                  // 0x508b00
    const d = f(local - this.splatT);
    if (!(d < f(0.5))) return;
    const a = f(1 - f(2 * d));
    const v = f(f(cosf(f(local * 15)) * f(0.2)) + a);
    this.overlay.material.setParameter('kA', [v, v, v, v]);
    this.demo.renderer.drawOverlay(this.overlay);
  }
}
