// kernel.js — cAxDemo: the clock, the event dispatcher and the draw loop.
//
// Ported from Axiom.dll:
//   cAxDemo::Run              @ 0x10002d70   (the master loop)
//   cAxDemo::Draw             @ 0x100028d0   (clear / begin / effects / end)
//   cAxEffectManager::Draw    @ 0x10003200   (layer ordering)
//   cAxPlayer::GetPosition    @ 0x100054b0   (the clock)
//   AxGetTimer                @ 0x10001440   (timeGetTime, the EFFECT clock)
//
// TWO CLOCKS, and keeping them apart is the whole timing model:
//
//   * The SHOW clock is the MP3 stream position in milliseconds. Every script
//     event fires against it, so an effect starts and stops in lockstep with
//     the music no matter how fast the machine runs. In the browser that is
//     `audio.currentTime * 1000`, which has the same semantics as
//     FSOUND_Stream_GetTime.
//   * Each EFFECT's own phase is WALL CLOCK: `phase += dt_ms * 0.001 * SPEED`
//     with SPEED defaulting to 30 in every derived constructor, so phase
//     counts frames at 30fps — the unit .zeu key times are in. On a fast
//     machine the animation inside an effect runs at real-time speed; it is
//     only the cuts that are locked to the music.
//
// Consequence worth stating: this port must NOT drive effect phase from the
// audio clock, however tempting that is for reproducibility. Doing so would
// change every effect's motion.
import { MaterialManager, TextureManager } from './materials.js';
import { D3DCLEAR_TARGET, D3DCLEAR_ZBUFFER } from './shared/minid3d7.js';

export const SCREEN_WIDTH = 640;    // sAxiomSettings +0x18, set by demo.exe
export const SCREEN_HEIGHT = 480;   // sAxiomSettings +0x1c

/** cAxDemo, plus the bits of cAxPlayer and cAxEffectManager it drives. */
export class Demo {
  constructor(device, { plugins = new Map(), audio = null, clockSource = null } = {}) {
    this.device = device;
    this.textures = new TextureManager(device);
    this.materials = new MaterialManager(device, this.textures);
    this.plugins = plugins;              // name -> effect class
    this.effects = [];                   // instances, in registration order
    this.effectsByName = new Map();
    this.audio = audio;
    this.clockSource = clockSource;      // override for headless stepping
    this.script = null;
    this.eventCursor = 0;
    this.finished = false;
    this.clearColor = 0xff000000;
    this.frame = 0;
    // Wall-clock base for effect phase. Steppable so a harness can advance
    // the demo deterministically instead of racing a real timer.
    this.wallMs = 0;
  }

  /** AxGetTimer @ 0x10001440 — timeGetTime, milliseconds since boot. */
  axGetTimer() { return this.wallMs; }

  /**
   * cAxPlayer::GetPosition @ 0x100054b0. With sound, the MP3 stream position
   * plus the script's `sound start`; without it, elapsed wall time.
   */
  showTimeMs() {
    if (this.clockSource) return this.clockSource();
    if (this.audio && !this.script?.sound.nosound) {
      return this.audio.currentTime * 1000 + (this.script?.sound.start ?? 0);
    }
    return this.wallMs;
  }

  /** Instantiate every effect the compiled script declares. */
  build(compiled) {
    this.script = compiled;
    for (const { name, plugin } of compiled.instances) {
      const Cls = this.plugins.get(plugin.toLowerCase());
      if (!Cls) continue;                       // a plugin we have not ported yet
      const fx = new Cls(this, name);
      fx.instanceName = name;
      fx.pluginName = plugin;
      this.effects.push(fx);
      this.effectsByName.set(name.toLowerCase(), fx);
    }
    return this;
  }

  /**
   * Rewind to the state the demo is in before its first frame.
   *
   * Rewinding the event cursor alone is NOT enough and the difference is not
   * subtle: every effect keeps its own phase and lastTimer, so replaying the
   * timeline without rebuilding them leaves phases carrying all the wall time
   * spent in the abandoned future. A sweep that sampled 22.7s and then 14.8s
   * reached 28s with a credits phase of 891 instead of 210 — the geometry had
   * animated four times too far and left the screen, which looks exactly like
   * an effect that fails to draw.
   */
  reset() {
    this.eventCursor = 0;
    this.finished = false;
    this.frame = 0;
    this.wallMs = 0;
    this.effects = [];
    this.effectsByName = new Map();
    if (this.script) this.build(this.script);
  }

  /**
   * The event ladder from cAxDemo::Run. Events are applied in FILE ORDER while
   * their timestamp is strictly less than the current show position, and the
   * cursor never rewinds — a slow frame therefore catches up by applying
   * several events in one iteration, exactly as the original does.
   */
  applyEvents(showMs) {
    const events = this.script?.events ?? [];
    while (this.eventCursor < events.length && events[this.eventCursor].timeMs < showMs) {
      const e = events[this.eventCursor++];
      this.applyEvent(e);
    }
  }

  applyEvent(e) {
    if (e.target === 'system') {
      // effect index -3: `sound start` plays, `core exit` stops the demo.
      if (e.param === 'sound' && e.value === '1') this.audio?.play?.();
      else if (e.param === 'core' && e.value === 'exit') this.finished = true;
      return;
    }
    const fx = this.effectsByName.get(e.target);
    if (!fx) return;                            // unported plugin: silently idle
    if (e.param === 'execute') fx.executeCommand(e.value);
    else fx.setParam(e.param, e.value);
  }

  /**
   * cAxEffectManager::Draw @ 0x10003200 — find the highest layer any effect
   * asks for, then draw layers 0..max, and within a layer in instance order.
   * Only effects whose RUN flag is set draw at all.
   */
  drawEffects() {
    let maxLayer = 0;
    for (const fx of this.effects) if (fx.layer > maxLayer) maxLayer = fx.layer;
    for (let layer = 0; layer <= maxLayer; layer++) {
      for (const fx of this.effects) {
        if (fx.run && fx.layer === layer) fx.draw();
      }
    }
  }

  /** cAxDemo::Draw @ 0x100028d0. */
  drawFrame() {
    const dev = this.device;
    // ID3DXContext::Clear takes FLAGS, and Axiom passes the global set to 3
    // at 0x1000?: D3DCLEAR_TARGET | D3DCLEAR_ZBUFFER. The colour comes from
    // SetClearColor, not from this call.
    //
    // Passing the colour here instead of the flags means 0xff000000 & 1 == 0,
    // so NOTHING is cleared — colour or depth. The demo then accumulates every
    // frame on top of the last, and a scene that has ended stays on screen
    // under the next one. It presented as "the sphere effect is still running
    // during kaleido", which is the one thing it was not.
    dev.Clear(D3DCLEAR_TARGET | D3DCLEAR_ZBUFFER, this.clearColor, 1.0);
    dev.BeginScene();
    this.drawEffects();
    dev.EndScene();
    this.frame++;
  }

  /**
   * One iteration of cAxDemo::Run. `wallMs` is the effect clock and `showMs`
   * the music clock; a harness passes both so a sweep is reproducible, while
   * the live page passes real time and real audio position.
   */
  step(wallMs, showMs = this.showTimeMs(), { render = true } = {}) {
    this.wallMs = wallMs;
    this.applyEvents(showMs);
    if (this.finished) return false;
    if (render) this.drawFrame();
    else for (const fx of this.effects) if (fx.run) fx.tick();
    return true;
  }
}
