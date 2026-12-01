// demo.js — BH-04: Wunderbar, the program: startup, the per-frame update and render.
//
// Mirrors FUN_0054c2d0 (startup; effects-a.md §0) and the main loop at 0x54cbf1:
//   update  = EffectManager FUN_0068c900: clock -> 'Finish' test -> spectrum level ->
//             bindings -> every layer's events and interpolations   (nds/timeline.js)
//   render  = EffectManager FUN_0068cb70: [post-processing begin] -> clear -> for each
//             layer in file order, its current effect's frame(now - startTime) ->
//             [post-processing end] -> present
// The clock is an input (frame(now)); main.js drives it from the wall clock, and the
// verification tools drive it from the oracle's schedule (schedule.js).
import { Device } from './d3d/device.js';
import { Assets } from './assets.js';
import { TextureManager } from './engine/textures.js';
import { Renderer } from './engine/renderer.js';
import { Scene } from './engine/scene.js';
import { Material } from './engine/material.js';
import { EffectManager } from './nds/timeline.js';
import { EFFECTS } from './nds/effects/index.js';
import { setRandState } from './crt.js';
import { PostFX } from './engine/postfx.js';
import { spectrumLevel } from './engine/spectrum.js';
import { Soundtrack, modelCursorFrames } from './audio.js';

const f = Math.fround;
export const SHOW_SECONDS = 155;           // 0x8297a4: 'Finish' when time > 155.0

// EVIDENCE: wunderbar.engine [PROVEN]
export class Demo {
  // `scale` (the remaster): render at (800 x 600) * scale. 1 is the original, and the only
  // scale the verification runs at (work/verify/remaster-scale1.mjs guards that it is untouched).
  constructor(canvas, { assetBase = './assets/', capture = false, scale = 1, remasterSabotage = false } = {}) {
    this.canvas = canvas;
    const s = Number(scale);
    if (!(s >= 1 && s <= 8)) throw new Error(`render scale ${scale} is outside [1, 8]`);
    const width = s === 1 ? 800 : 4 * Math.round(200 * s);   // keeps 4:3 exactly
    const height = (width / 4) * 3;
    canvas.width = width; canvas.height = height;
    this.device = new Device(canvas, width, height);
    // the remaster's Mosaic rule (postfx.js) reads this; remasterSabotage applies it at
    // scale 1 as if at 1.5 — remaster-scale1.mjs must notice
    this.remasterScale = remasterSabotage && width === 800 ? 1.5 : width / 800;
    if (capture) this.device.capture = [];
    this.assets = new Assets(assetBase);
    this.log = [];
    this.postfx = null;                    // engine/postfx.js PostFX, set in init()
    this.spectrum = null;                  // (now) -> level in [0, 1], set in init() (engine/spectrum.js)
    this.finished = false;
  }

  // onProgress(fraction in [0, 0.9], label): for the page's loading bar only. It observes
  // the load and changes nothing in it — same fetches, same construction order.
  async init(onProgress = () => {}) {
    onProgress(0, 'reading the manifest');
    await this.assets.init();
    onProgress(0.03, 'compiling shaders');
    // the original runs on a case-insensitive file system
    this.files = new Map(this.assets.manifest.files.map((p) => [p.toLowerCase(), p]));
    this.textures = new TextureManager(this.device, this.assets);
    this.renderer = await new Renderer(this.device, this.textures, this.assets).init();
    onProgress(0.12, 'decoding the soundtrack');
    // post-processing (engine/postfx.js) — before the effects: the filter effects build their filters at construction
    this.postfx = new PostFX(this.device, this.textures, this.renderer);
    this.postfx.remasterScale = this.remasterScale;
    // spectrum level (engine/spectrum.js): the live play cursor while the music plays, the
    // oracle's cursor model round(showSeconds * 44100) otherwise (verification runs)
    this.soundtrack = await new Soundtrack().load(await this.bytes('oggs/verdammt.ogg'));
    // The analyser reads the PCM the ORIGINAL decoded (its 2002 libvorbis, dumped from its
    // DirectSound buffer; bake-assets.mjs --pcm): neither a browser nor a current libvorbis
    // reproduces it sample for sample, and with it the level is exact at every recorded
    // instant. The browser's decode still plays the music, and stands in if it is absent.
    this.spectrumPCM = this.soundtrack.pcm;
    if (this.assets.manifest.pcm) {
      const left = new Int16Array((await this.assets.pcmLeft()).buffer);
      const st = new Int16Array(left.length * 2);
      for (let i = 0; i < left.length; i++) st[2 * i] = left[i];
      this.spectrumPCM = st;
    }
    this.spectrum = (now) => spectrumLevel(this.spectrumPCM, this.soundtrack.source ? this.soundtrack.cursorFrames() : modelCursorFrames(now));
    onProgress(0.3, 'building effects');
    this.effects = [];
    for (const make of EFFECTS) {
      const e = await make(this);
      this.effects.push(e);
      onProgress(0.3 + 0.6 * (this.effects.length / EFFECTS.length), `building effects · ${e.name} (${this.effects.length}/${EFFECTS.length})`);
    }
    const byName = new Map(this.effects.map((e) => [e.name, e]));
    this.manager = new EffectManager(this.timelineText ?? await this.text('demo.xml'), byName, (l) => this.log.push(l));
    return this;
  }

  // A fresh show: every effect re-constructed in order, a new timeline, the CRT random
  // stream back at its initial state. Loaded textures, shaders and baked assets are kept.
  // This is what makes a frame a pure function of its clock schedule (inspector adapter).
  async reset() {
    setRandState(1);
    this.postfx?.reset?.();                // no filter installed (the manager's slot starts empty)
    this.finished = false;
    this.log = [];
    this.effects = [];
    for (const make of EFFECTS) this.effects.push(await make(this));
    const byName = new Map(this.effects.map((e) => [e.name, e]));
    this.manager = new EffectManager(this.timelineText ?? await this.text('demo.xml'), byName, (l) => this.log.push(l));
    return this;
  }

  path(p) {
    const k = p.replace(/^\.[\\/]/, '').replace(/\\/g, '/').toLowerCase();
    const real = this.files.get(k);
    if (!real) throw new Error(`asset "${p}" is not in the baked set`);
    return real;
  }

  text(p) { return this.assets.text(this.path(p)); }
  bytes(p) { return this.assets.bytes(this.path(p)); }

  // "load scene file" FUN_005aaa80; model surfaces from scenes/<node>.surf
  async loadScene(p) {
    const scene = await Scene.load(await this.text(p), (node) => this.bytes(`scenes/${node}.surf`));
    for (const m of scene.materials.values()) await this.renderer.loadMaterial(m);
    await this.renderer.loadMaterial(scene.defaultMaterial);
    return scene;
  }

  // "load material file" FUN_005afed0
  async loadMaterial(p) { return this.renderer.loadMaterial(Material.fromXML(await this.text(p))); }

  // FUN_0068c900, the update; `level` comes from the spectrum (0 without one)
  update(now) {
    if (now > SHOW_SECONDS) { this.finished = true; return; }
    const level = this.spectrum ? this.spectrum(now) : 0;
    this.manager.update(now, level);
  }

  // FUN_0068cb70 + the frame's end
  render(now) {
    if (this.device.capture) this.device.capture.length = 0;
    const filter = this.postfx?.active() ?? false;
    if (filter) this.postfx.begin();
    else this.device.setRenderTarget(null);
    this.device.clear(7, 0xff000000, 1, 0);
    for (const layer of this.manager.layers) {
      const e = layer.current;
      if (e) e.frame(f(now - e.startTime));
    }
    if (filter) this.postfx.end();
    this.device.present();
    this.renderer.endFrame();
  }

  frame(now) {
    this.engineTime = now;          // the engine timer equals the show clock (both read the same counter)
    this.update(now);
    if (!this.finished) this.render(now);
  }

  // startup's one update and one frame before the loop (0x54cb49, 0x54cb55), then the
  // loop's frames at the given clock values (seconds, already float32)
  run(clockSeconds) {
    this.frame(0);
    for (const t of clockSeconds) this.frame(t);
  }
}
