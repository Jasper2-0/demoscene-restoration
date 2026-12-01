// bloem.js — Bloem, the first part (layer "layer", 0 .. 27 s). Spec: work/re/effects-a.md §4.
import { Effect } from '../effect.js';
import { Material } from '../../engine/material.js';
import { Overlay } from '../../engine/scene.js';
import { StartOperator, BlurFilter, FinalOperator } from '../../engine/postfx.js';
import { identity, translationMatrix, cosf } from '../../engine/math.js';

const f = Math.fround;

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Bloem extends Effect {
  constructor(demo) { super(demo, 'Bloem'); }

  async load() {                                                   // ctor 0x50aef0 + Load 0x50b0c0
    const d = this.demo;
    const scene = this.scene = await d.loadScene('./scenes/bloem2/bloem.xml');
    const cam = this.camera = scene.createCamera('camera');
    cam.setPosition(750, 500, 800); cam.setUp(0, 1, 0); cam.setTarget(750, 500, 0);
    scene.addCamera(cam); scene.setActiveCamera(cam);
    const overlay3 = (a, b) => {
      const m = new Material('DropShadow');
      m.setMap(0, a); m.setMap(1, b); m.setShader('Overlay3');
      m.setParameter('overlayTransform', identity()); m.setParameter('kA', [1, 1, 1, 1]);
      return new Overlay(4, m);
    };
    this.frame = overlay3('a_loeigroot.png', 'loeigroot.png');      // +0x68
    this.ds = overlay3('a_ds_overlay.png', 'ds_overlay.png');       // +0x60
    this.ds.material.setShininess(15);
    const mb = new Material('Background');
    mb.setMap(0, 'background.jpg'); mb.setShader('Overlay'); mb.setParameter('lightAmbient', [1, 1, 1, 1]);
    this.background = new Overlay(1, mb);                           // +0x58
    for (const o of [this.frame, this.ds, this.background]) await d.renderer.loadMaterial(o.material);
    const L = this.light = scene.createPointLight('Light1');
    L.setPosition(0, 500, 600);
    L.setAmbient(0.2, 0.2, 0.2, 0); L.setDiffuse(1, 1, 1, 0); L.setSpecular(1, 1, 1, 0);
    L.setSquaredAttenuation(1e-7); L.setCastShadows(false);
    scene.addLight(L);
    this.stems = ['NGon03', 'NGon050', 'NGon04', 'NGon02', 'NGon05'].map((n) => scene.findModel(n));
    this.start0 = new StartOperator();
    this.blur = new BlurFilter(d.postfx).connect(this.start0);
    this.final = new FinalOperator(d.postfx).connect(this.blur);
  }

  render(local) {                                                  // 0x50c280
    const d = this.demo; const R = d.renderer;
    this.blur.setRadius(f(f(cosf(local) * f(0.4)) + f(0.6)));
    const s = f(f(local * f(1.3)) * 50);
    this.camera.setPosition(f(-850 + s), 500, 400);
    this.camera.setUp(0, 1, 0);
    this.camera.setTarget(f(-850 + s), 500, 0);
    const w = f(local * f(0.8));
    [0, 2, 3, 4, 5].forEach((k, i) => this.stems[i].setRotation(f(cosf(k ? f(w + k) : w) * 0.5), 0, 0));
    const T = translationMatrix(f(f(local * f(0.4)) + -5), 0, 0);
    this.ds.material.setParameter('overlayTransform', T);
    this.frame.material.setParameter('overlayTransform', T);
    this.scene.update();
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.drawOverlay(this.background);
    R.drawOverlay(this.ds);
    R.renderScene(this.scene);
    this.start0.setSource(rt); this.final.execute();
    R.drawOverlay(this.frame);
    d.postfx.release(rt);
  }
}
