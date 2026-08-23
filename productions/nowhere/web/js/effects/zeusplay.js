// zeusplay.js — ZeusPlay.srx, the plain scene player.
//
// Read from re/ZeusPlay-srx-decomp.c + re/zeusplay-draw.c (Draw was recovered
// with a targeted decompile; it sits in a Ghidra gap):
//   ctor       FUN_10001000    OnCommand  FUN_10001470  ("load")
//   Draw       0x10001370      Load       FUN_10001350
//
// The whole plugin is four steps: resolve and bind its material, advance the
// phase, make `camera01` current, and hand the scene to cScene::Render. Every
// other scene-based effect in the demo is this plus a deformation.
import { Effect, PARAM_FLOAT, PARAM_INT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent } from '../scene.js';

export class ZeusPlayEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;                  // derived ctor: 0x41f00000

    this.filename = '';
    this.material = 'NONE';
    this.texture = 0;
    this.tlx = 0; this.tly = 0;         // viewport rect, registered but unused
    this.brx = 640; this.bry = 480;
    this.scene = null;

    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    this.registerParam('material', PARAM_STRING, () => this.material, (v) => { this.material = v; });
    this.registerParam('texture', PARAM_INT, () => this.texture, (v) => { this.texture = v; });
    this.registerParam('tlx', PARAM_FLOAT, () => this.tlx, (v) => { this.tlx = v; });
    this.registerParam('tly', PARAM_FLOAT, () => this.tly, (v) => { this.tly = v; });
    this.registerParam('brx', PARAM_FLOAT, () => this.brx, (v) => { this.brx = v; });
    this.registerParam('bry', PARAM_FLOAT, () => this.bry, (v) => { this.bry = v; });
    this.registerCommand('reset');
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name === 'load') this.scene = this.demo.loadScene?.(this.filename) ?? null;
  }

  draw() {
    if (!this.scene) return;
    this.beginFrame();

    // The material is resolved and set EVERY FRAME, not once at load.
    const id = this.demo.materials.getMaterial(this.material);
    if (id !== -1) this.demo.materials.setMaterial(id);

    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(this.device, this.scene, cam, 640, 480);
    renderScene(this.device, this.demo.materials, this.scene, this.phase);
  }
}
