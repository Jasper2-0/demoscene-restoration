// bots.js — EnormBot, IetsMinderBot, Spikes, Greeble: the four scene parts of layer "layer"
// after Bloem. Spec: work/re/effects-b.md (VAs, constants and operand order there).
import { Effect } from '../effect.js';
import { Material } from '../../engine/material.js';
import { Overlay } from '../../engine/scene.js';
import { StartOperator, BlurFilter, GlowFilter, RadialBlurFilter, MosaicFilter, FinalOperator } from '../../engine/postfx.js';
import { identity, rotationMatrix, sinf, cosf, PI } from '../../engine/math.js';

const f = Math.fround;
const fPI = f(PI);

// Matrix4: SetRotationMatrix(Matrix3::SetRotation(x,y,z)) then SetTranslation(t) — the
// row-vector form keeps the translation in row 3 (shader register c3)
function blendMatrix(rx, ry, rz, t = [0, 0, 0]) {
  const m = rotationMatrix(rx, ry, rz);
  m[12] = t[0]; m[13] = t[1]; m[14] = t[2];
  return m;
}

// the "Test" overlay material EnormBot and Greeble share (a_o01 / o01, pass Overlay3)
function testOverlay() {
  const m = new Material('Test');
  m.setShininess(15); m.setAmbientColor(0.5, 0.5, 0.5, 0.5);
  m.setMap(0, 'a_o01.png'); m.setMap(1, 'o01.png'); m.setShader('Overlay3');
  m.setParameter('overlayTransform', identity()); m.setParameter('kA', [1, 1, 1, 1]);
  return new Overlay(1, m);
}

function addLight(scene, name, pos, ambient, diffuse, castShadows = false) {
  const L = scene.createPointLight(name);
  L.setPosition(...pos); L.setAmbient(...ambient); L.setDiffuse(...diffuse); L.setSpecular(1, 1, 1, 0);
  L.setSquaredAttenuation(1e-7); L.setCastShadows(castShadows);
  scene.addLight(L);
  return L;
}

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class EnormBot extends Effect {
  constructor(demo) { super(demo, 'EnormBot'); this.lastCut = f(-100); this.mode = 0; this.lastHit = f(-100); this.decay = 0; this.prevT = 0; }

  async load() {                                                   // ctor 0x511030 + Load 0x5115b0
    const d = this.demo;
    const scene = this.scene = await d.loadScene('./scenes/bot/bot.xml', { blend: ['GeoSphere02'] });
    scene.addCamera(scene.createCamera('camera'));
    const cam = this.camera = scene.findCamera('cam01');
    cam.setPosition(0, 0, 0); cam.setUp(0, 1, 0); cam.setTarget(0, 0, 1);
    this.overlay = testOverlay();
    await d.renderer.loadMaterial(this.overlay.material);
    this.light54 = addLight(scene, 'light1', [0, 50, -400], [0.2, 0.2, 0.2, 0], [1, 1, 1, 0]);
    this.light4c = addLight(scene, 'light1', [0, 50, -400], [0.1, 0.1, 0.1, 0], [0.7, 0.4, 0.2, 0]);
    this.start0 = new StartOperator();
    this.glow = new GlowFilter(d.postfx, 1).connect(this.start0); this.glow.setThreshold(0.7);
    this.blur = new BlurFilter(d.postfx).connect(this.glow);
    this.final = new FinalOperator(d.postfx).connect(this.blur);
    this.geo = scene.findModel('GeoSphere02');
    this.geo.surface.material.setShader('Blend');
    scene.setActiveCamera(cam);
  }

  sync(param, local) {                                             // 0x512280
    if (param === 1) { this.lastCut = local; this.mode = (this.mode + 1) % 4; }
    else if (param === 3) { this.lastHit = local; this.lastCut = local; }
  }

  render(t) {                                                      // 0x512310
    const d = this.demo; const R = d.renderer; const cam = this.camera;
    const dh = f(t - this.lastHit);
    const d2 = f(dh + dh);
    this.blur.setRadius(d2 < 1 ? f(1 - d2) : 0);
    let a = 0; let b = 0;
    if (dh < f(0.3)) {
      const k = f(fPI / f(0.6));
      const s = sinf(f(dh * k));
      a = f(s * 3); b = f(s * f(0.1));
    }
    const fov0 = cam.getFieldOfView();
    cam.setFieldOfView(f(fov0 + b));
    cam.setTarget(0, 0, 0);
    const m = 0;
    switch (this.mode) {
      case 0: cam.setPosition(0, 0, f(f(f(sinf(m) * 200) + -350) - a)); break;
      case 1: cam.setPosition(0, 200, f(f(350 - f(sinf(f(m * f(1.2))) * 200)) - a)); break;
      case 2: cam.setPosition(f(cosf(f(m * f(1.4))) * 300), f(200 + a), 300); break;
      default: cam.setPosition(f(cosf(f(m * f(1.4))) * 300), f(200 + a), f(sinf(f(m * f(1.4))) * 300)); cam.setRoll(t); break;
    }
    const mm = f(t * f(0.6));
    const n = f(t * f(1.2));
    const M = blendMatrix(f(cosf(f(mm * f(1.6))) * f(1.4)), f(sinf(f(mm * f(1.2))) * f(0.7)), f(cosf(f(mm * f(1.3))) * f(1.5)),
      [f(cosf(n) * 50), f(sinf(f(n * f(0.7))) * 63), f(f(-cosf(f(n * f(0.85)))) * 43)]);
    const mat = this.geo.surface.material;
    mat.setParameter('blendTransform', M); mat.setParameter('blendTransform2', identity());
    mat.setAmbientColor(0.2, 0.2, 0.2, 0.2);
    this.geo.setRotation(f(cosf(f(mm * f(0.2))) * f(0.5)), 0, f(sinf(f(mm * f(0.1))) * f(f(0.5) * fPI)));
    this.glow.setScale(1.5); this.glow.setThreshold(0.65);
    const w = f(f(t * f(1.6)) + 1);
    this.light4c.setPosition(f(sinf(f(w * f(0.67))) * 150), f(cosf(f(w * f(0.75))) * 150), f(cosf(f(w * f(0.85))) * 160));
    this.light54.setPosition(f(sinf(f(t * f(0.67))) * 150), f(cosf(f(t * f(0.75))) * 150), f(cosf(f(t * f(0.85))) * 160));
    this.light54.setAmbient(0.2, 0.2, 0.2, 0.2); this.light54.setDiffuse(1, 1, 1, 0);
    cam.setFarPlane(50000);
    const e = f(t - this.lastCut); const e2 = f(e * f(2.5));
    const kA = e2 < 1 ? f(1 - e2) : 0;
    this.overlay.material.setParameter('kA', [kA, kA, kA, 0]);
    this.scene.update();
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.renderScene(this.scene);
    this.start0.setSource(rt); this.final.execute();
    R.drawOverlay(this.overlay);
    d.postfx.release(rt);
    cam.setFieldOfView(fov0);
  }
}

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class IetsMinderBot extends Effect {
  // +0x1c lastHit is never initialised (effects-b.md §2.1, U5): main's stack. NaN-free
  // stand-in -100 (the value its sibling members get); it only matters until the first
  // param-3 cue, 0.42 s into the part.
  constructor(demo) { super(demo, 'IetsMinderBot'); this.mode = 0; this.lastCut = f(-100); this.lastHit = f(-100); }

  async load() {                                                   // ctor 0x50f8e0 + Load 0x50fc80
    const d = this.demo;
    const scene = this.scene = await d.loadScene('./scenes/testmesh/test.xml', { blend: ['Hedra02'] });
    scene.addCamera(scene.createCamera('camera'));
    const cam = this.camera = scene.findCamera('cam01');
    cam.setPosition(0, 0, 0); cam.setUp(0, 1, 0); cam.setTarget(0, 0, 1);
    this.light = addLight(scene, 'light1', [0, 50, -100], [0.1, 0.1, 0.1, 0], [1, f(0.95), f(0.95), 0]);
    this.start0 = new StartOperator();
    this.glow = new GlowFilter(d.postfx, 1).connect(this.start0); this.glow.setThreshold(0.65);
    this.mosaic = new MosaicFilter(d.postfx).connect(this.glow);
    this.final = new FinalOperator(d.postfx).connect(this.mosaic);
    this.hedra = scene.findModel('Hedra02');
    this.hedra.surface.material.setShader('Blend');
    scene.setActiveCamera(cam);
  }

  sync(param, local) {                                             // 0x510440
    if (param === 1) { this.lastCut = local; this.mode = (this.mode + 1) % 8; }
    else if (param === 3) this.lastHit = local;
  }

  render(t) {                                                      // 0x5104d0
    const d = this.demo; const R = d.renderer; const cam = this.camera;
    const dh = f(t - this.lastHit);
    if (dh < 1) this.mosaic.setParams(f(1 - dh), f(1 - dh)); else this.mosaic.setParams(0, 0);
    cam.setTarget(0, 0, 0);
    if (this.mode < 2) { cam.setPosition(0, 0, f(f(sinf(0) * 200) + -350)); cam.setFieldOfView(f(1.4)); }
    else if (this.mode < 4) { cam.setPosition(f(cosf(f(t * f(0.9))) * -350), f(sinf(f(t * f(0.9))) * 360), 0); cam.setFieldOfView(f(1.2)); }
    else if (this.mode < 6) { cam.setPosition(0, 0, 200); cam.setRoll(f(t * f(0.7))); cam.setFieldOfView(1); }
    let q = f(t * f(0.8));
    const e = f(f(t - this.lastCut) * 6);
    if (e < 1) q = f(f(sinf(f(f(e * fPI) + fPI)) * f(0.25)) + q);
    const n = f(t * f(1.2));
    const M = blendMatrix(f(cosf(f(q * f(0.9))) * f(0.7)), f(sinf(f(q * f(0.8))) * f(0.7)), f(cosf(f(q * f(1.1))) * f(0.9)),
      [f(cosf(n) * 60), f(sinf(f(n * f(0.7))) * 63), f(f(-cosf(f(n * f(0.85)))) * 53)]);
    const mat = this.hedra.surface.material;
    mat.setParameter('blendTransform', M); mat.setParameter('blendTransform2', identity());
    mat.setAmbientColor(0.2, 0.2, 0.2, 0.2);
    this.hedra.setRotation(f(cosf(f(q * f(0.2))) * f(0.5)), 0, f(sinf(f(q * f(0.1))) * f(f(0.5) * fPI)));
    this.glow.setScale(1.5); this.glow.setThreshold(0.65);
    const w = f(f(t * f(1.6)) + 1);
    this.light.setPosition(f(sinf(f(w * f(0.67))) * 150), f(cosf(f(w * f(0.75))) * 150), f(cosf(f(w * f(0.85))) * 160));
    cam.setFarPlane(50000);
    this.scene.update();
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.renderScene(this.scene);
    this.start0.setSource(rt); this.final.execute();
    d.postfx.release(rt);
  }
}

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Spikes extends Effect {
  constructor(demo) { super(demo, 'Spikes'); this.lastHit = f(-100); }

  async load() {                                                   // ctor 0x5093f0 + Load 0x509850
    const d = this.demo;
    const scene = this.scene = await d.loadScene('./scenes/spike/spike.xml', { blend: ['Hedra01'] });
    scene.addCamera(scene.createCamera('camera'));
    const cam = this.camera = scene.findCamera('cam01');
    cam.setPosition(0, 0, 10); cam.setUp(0, 1, 0); cam.setTarget(0, 0, 0);
    this.plaat = await d.createGrid(scene, 5, 5, 2500, 2500, './materials/plaat.xml');
    this.light = addLight(scene, 'light1', [0, 50, 400], [0.2, 0.2, 0.2, 0], [1, 1, 1, 0]);
    this.start0 = new StartOperator();
    this.glow = new GlowFilter(d.postfx, 1).connect(this.start0);
    this.glow.setThreshold(0.8); this.glow.setScale(3);
    this.radial = new RadialBlurFilter(d.postfx).connect(this.glow);
    this.final = new FinalOperator(d.postfx).connect(this.radial);
    this.hedra = scene.findModel('Hedra01');
    this.hedra.surface.material.setShader('Blend');
    scene.setActiveCamera(cam);
  }

  sync(param, local) { if (param === 3) this.lastHit = local; }    // 0x50a1f0

  render(t) {                                                      // 0x50a220
    const d = this.demo; const R = d.renderer; const cam = this.camera;
    this.plaat.setPosition(100, 0, f(-400 - f(t * 30)));
    this.hedra.setPosition(f(cosf(f(t * f(1.2))) * 100), f(sinf(t) * 80), f(f(-cosf(f(f(t * f(0.8)) + 23))) * 60));
    this.radial.setCenter(f(cosf(f(t * f(1.2))) * f(0.5)), f(sinf(f(t * f(1.5))) * f(0.5)));
    let e = f(t - this.lastHit);
    if (e > 1) e = 1;
    this.radial.setStrength(f(f(0.008) - f(f(0.008) * e)));
    const mm = f(t * f(0.6));
    const M = blendMatrix(f(cosf(f(mm * f(1.6))) * 1), f(sinf(f(mm * f(1.2))) * f(0.7)), f(cosf(f(mm * f(1.3))) * f(1.2)));
    const mat = this.hedra.surface.material;
    mat.setParameter('blendTransform', M); mat.setParameter('blendTransform2', identity());
    mat.setAmbientColor(0.2, 0.2, 0.2, 0.2);
    cam.setPosition(0, 0, 400); cam.setTarget(0, 0, -200);
    const v = f(t * f(0.7)); const K = f(f(3.6) * fPI);
    this.hedra.setRotation(f(cosf(f(v * f(0.2))) * f(2.8)), f(sinf(f(f(v * f(0.3)) + 1)) * 2), f(sinf(f(v * f(0.3))) * K));
    this.light.setPosition(f(sinf(f(t * f(0.67))) * 100), f(cosf(f(t * f(0.75))) * 100), f(f(cosf(f(t * f(0.85))) * 50) + 360));
    this.light.setAmbient(0.2, 0.2, 0.2, 0.2);
    this.light.setDiffuse(1, f(f(cosf(t) * f(0.2)) + f(0.8)), 1, 0);
    cam.setFarPlane(50000);
    this.scene.update();
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.renderScene(this.scene);
    this.start0.setSource(rt); this.final.execute();
    d.postfx.release(rt);
  }
}

// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Greeble extends Effect {
  constructor(demo) { super(demo, 'Greeble'); this.rollAcc = 0; this.mode = 0; this.lastBeat = 0; }

  async load() {                                                   // ctor 0x50ca20 + Load 0x50cd40
    const d = this.demo;
    const scene = this.scene = await d.loadScene('./scenes/greeble2/greeble.xml');
    const cam = this.camera = scene.createCamera('camera');
    scene.addCamera(cam);
    cam.setPosition(0, 0, 200); cam.setUp(0, 1, 0); cam.setTarget(0, 0, 0); scene.setActiveCamera(cam);
    [this.tube01, this.tube02, this.tube03, this.sphere01, this.sphere02] = ['Tube01', 'Tube02', 'Tube03', 'Sphere01', 'Sphere02'].map((n) => scene.findModel(n));
    this.light = scene.createPointLight('Light1');
    this.light.setPosition(0, 50, 200);
    this.light.setAmbient(0.2, 0.2, 0.2, 0); this.light.setDiffuse(1, 1, 1, 0); this.light.setSpecular(1, 1, 1, 0);
    this.light.setSquaredAttenuation(1e-7);                    // no SetCastShadows(false): this light casts
    cam.setRoll(f(0.2));
    scene.addLight(this.light);
    this.overlay = testOverlay();
    await d.renderer.loadMaterial(this.overlay.material);
    this.start0 = new StartOperator();
    this.radial = new RadialBlurFilter(d.postfx).connect(this.start0);
    this.final = new FinalOperator(d.postfx).connect(this.radial);
  }

  sync(param, local) {                                             // 0x50d9b0
    if (param !== 0 && param !== 1) return;
    this.lastBeat = local;
    this.rollAcc = f(f(f(0.25) * fPI) + this.rollAcc);
    this.mode = (this.mode + 1) % 8;
  }

  render() {                                                       // 0x50da50: the argument is ignored
    const d = this.demo; const R = d.renderer; const cam = this.camera;
    const t = d.engineTime();                                      // 0x542270 -> 0x578800
    this.sphere02.setRotation(0, f(-t), 0);
    this.tube01.setRotation(t, 0, 0);
    this.tube02.setRotation(0, 0, t);
    this.tube03.setRotation(0, t, 0);
    this.light.setPosition(f(sinf(f(t * f(0.67))) * 150), f(cosf(f(t * f(0.75))) * 150), 160);
    this.light.setAmbient(0.4, 0.4, 0.4, 0.4); this.light.setDiffuse(1, 1, 1, 0);
    cam.setTarget(0, 0, 0);
    const c = f(cosf(t) * f(1.2));
    cam.setFieldOfView(f(1.5));
    if (this.mode < 3) cam.setPosition(f(sinf(c) * 240), f(f(sinf(f(c * f(0.5))) * 240) + 0), f(cosf(c) * 240));
    else if (this.mode < 5) cam.setPosition(f(sinf(c) * 10), f(f(sinf(f(c * f(0.5))) * 50) + 200), f(cosf(c) * 30));
    else if (this.mode < 6) cam.setPosition(f(sinf(c) * 10), f(f(f(-sinf(f(c * f(1.1)))) * 50) + 200), f(sinf(f(c * f(1.4))) * 30));
    cam.setRoll(this.rollAcc);
    this.scene.update();
    cam.updateMatrices(); this.scene.setActiveCamera(cam);
    let r = f(1 - f(t - this.lastBeat));
    if (r < f(0.2)) r = f(0.2);
    this.radial.setCenter(cosf(f(t * f(0.84))), sinf(f(t * f(0.78))));
    this.radial.setStrength(f(r * f(0.015)));
    const rt = d.postfx.acquire();
    R.setRenderTarget(rt); R.clear();
    R.renderScene(this.scene);
    this.start0.setSource(rt); this.final.execute();
    R.drawOverlay(this.overlay);
    d.postfx.release(rt);
  }
}
