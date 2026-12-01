// demo.js — Push the Tempo, the program: startup, then one player frame per main-loop pass.
//
// Mirrors main FUN_00507730 (NOTES "The timeline", effects-a.md §0, effects-b.md §0.3-0.4):
//   effects constructed and registered (Load) in order PercussionFlits, Smerlap, Bloem,
//   EnormBot, IetsMinderBot, Spikes, Greeble; then Render(0) warm-ups of Bloem, EnormBot,
//   Greeble, IetsMinderBot and a Clear; then Outtro; then the four layers, the sync tables
//   and the effects (nds/timeline.js); then one player frame at clock 0 before the music
//   starts; then the loop: player frame (0x5e17a0), Present (vtbl +0x1c), Clear (vtbl +0x10).
// The clock (showSeconds) is an input: main.js drives it from the music, the verification
// tools from the oracle's schedule (schedule.js).
import { Device } from './d3d/device.js';
import { Assets } from './assets.js';
import { TextureManager } from './engine/textures.js';
import { Renderer } from './engine/renderer.js';
import { Scene } from './engine/scene.js';
import { PostFX } from './engine/postfx.js';
import { Player } from './nds/timeline.js';
import { EFFECTS, WARM_UP } from './nds/effects/index.js';
import { loadingScreen } from './nds/loading.js';

// EVIDENCE: push-the-tempo.engine [PROVEN]
export class Demo {
  // `scale` (the remaster): render at (640 x 480) * scale; 1 is the original, and the only
  // scale the verification runs at (work/verify/remaster-scale1.mjs guards it).
  constructor(canvas, { assetBase = './assets/', capture = false, scale = 1, remasterSabotage = false, squareSolar = false } = {}) {
    this.canvas = canvas;
    this.squareSolar = squareSolar;    // remaster: the Outtro's Solar logo at 1:1 (outtro.js)
    const s = Number(scale);
    if (!(s >= 1 && s <= 8)) throw new Error(`render scale ${scale} is outside [1, 8]`);
    const width = s === 1 ? (remasterSabotage ? 641 : 640) : 4 * Math.round(160 * s);
    const height = s === 1 && remasterSabotage ? 481 : (width / 4) * 3;
    canvas.width = width; canvas.height = height;
    this.device = new Device(canvas, width, height);
    if (capture) this.device.capture = [];
    this.assets = new Assets(assetBase);
    this.log = [];
    this.finished = false;
  }

  async init(onProgress = () => {}) {
    await this.prepare(onProgress);
    await loadingScreen(this);                                // main 0x507a03, before any effect
    await this.build(onProgress);
    return this;
  }

  // the engine: assets, textures, renderer (device creation's side of main)
  async prepare(onProgress = () => {}) {
    onProgress(0, 'reading the manifest');
    await this.assets.init();
    this.textures = new TextureManager(this.device, this.assets);
    onProgress(0.05, 'compiling shaders');
    this.renderer = await new Renderer(this.device, this.textures, this.assets).init();
    this.postfx = new PostFX(this.renderer, this.textures);
    return this;
  }

  // the effects, the warm-ups and the player; everything per-show is rebuilt here
  async build(onProgress = () => {}) {
    this.finished = false; this.quitPosted = false; this.musicVolumePercent = 100;
    this.qpcSeconds = 0; this.timerSeconds = 0;
    this.effects = new Map();
    let i = 0;
    for (const make of EFFECTS) {
      const e = make(this);
      await e.load();
      this.effects.set(e.name, e);
      onProgress(0.1 + 0.8 * (++i / EFFECTS.length), `building effects · ${e.name} (${i}/${EFFECTS.length})`);
      if (e.name === 'Greeble') {                           // main 0x507afe: the warm-ups, then Clear
        for (const n of WARM_UP) this.effects.get(n).render(0);
        this.renderer.clear();
      }
    }
    this.player = new Player(this.effects, (l) => this.log.push(l));
    return this;
  }

  // a fresh show: every effect re-constructed and re-loaded (scenes from the cache), the
  // warm-ups, a new player — what makes a frame a pure function of its clock schedule
  reset() { return this.build(); }

  loadScene(path, opts = {}) {
    this.sceneCache ??= new Map();
    return Scene.load(this.assets, path, { ...opts, cache: this.sceneCache }).then(async (s) => {
      for (const n of s.nodes) await this.renderer.loadMaterial(n.surface.material);
      s.onUpdate = () => { this.timerSeconds = this.qpcSeconds; };
      return s;
    });
  }

  // Outtro: IAT 0x774870(0) — PostQuitMessage (HYPOTHESIS U2). main's loop is a do-while on
  // the message PeekMessageA returned, so the frame after the one that posted it still runs.
  quit() { if (!this.quitPosted) this.quitPosted = true; }
  // Outtro: BASS_SetConfig(BASS_CONFIG_GVOL_STREAM, __ftol(v * 100)) (0x5e0fa0) — integer percent
  setMusicVolume(v) { this.musicVolumePercent = Math.trunc(Math.fround(v * 100)); this.onMusicVolume?.(this.musicVolumePercent); }

  // Scene::CreateGrid 0x565050 (engine/grid.js) + AddObject + the plate's material
  // (Factory::LoadMaterial); 0x582940(1) keeps it rendered, 0x5829a0 clears CASTSHADOW
  async createGrid(scene, xsegs, ysegs, width, height, materialPath) {
    const { buildGrid } = await import('./engine/grid.js');
    const { Model } = await import('./engine/scene.js');
    const { Material } = await import('./engine/material.js');
    const surface = { ...buildGrid(xsegs, ysegs, width, height) };
    surface.material = Material.fromXML(await this.assets.text(materialPath));
    await this.renderer.loadMaterial(surface.material);
    const m = new Model('grid', surface);
    m.castShadow = false;
    scene.addObject(m);
    return m;
  }

  // The engine timer (TimerBase +8, read by 0x578800): QueryPerformanceCounter seconds since
  // the engine started, re-read only when a Scene::Update ticks it. Under the recorder the
  // counter stands still through loading and then advances with the show clock, so it
  // equals the stepped clock (qpcSeconds); live, the original's also counts the loading time.
  engineTime() { return this.timerSeconds; }

  // one pass of the main loop at music position `now` (seconds, float32); `qpc`: the
  // performance counter's seconds (defaults to the music clock — the recorder steps both)
  frame(now, qpc = now) {
    if (this.device.capture) this.device.capture.length = 0;
    this.now = now; this.qpcSeconds = qpc;
    const quitting = this.quitPosted;          // WM_QUIT already queued: this is the last pass
    this.player.frame(now);
    this.device.present();
    if (quitting) this.finished = true;
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
  }

  // the pre-loop player frame at 0 (no Present before the loop), then the loop
  run(clockSeconds, qpcSeconds = clockSeconds) {
    if (this.device.capture) this.device.capture.length = 0;
    this.now = 0; this.qpcSeconds = 0;
    this.player.frame(0);
    clockSeconds.forEach((t, i) => this.frame(t, qpcSeconds[i]));
  }
}
