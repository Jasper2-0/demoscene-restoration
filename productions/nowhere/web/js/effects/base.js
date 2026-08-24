// base.js — the effect base class every .srx plugin statically links.
//
// Read from the copy compiled into kubus.srx (ctor FUN_10001d50 @ 0x10001d50)
// and confirmed against the other thirteen: same layout, same vtable shape,
// same three base parameters.
//
// Object layout the specs in work/re/plugins/ refer to:
//   +0x10 u8  loaded        +0x14 f32 SPEED      +0x18 u8  RUN
//   +0x1c i32 LAYER         +0x28 u32 lastTimer  +0x2c f32 phase
//
// The vtable is the plugin interface: slot 2 RegisterParam, 3 RegisterCommand,
// 4 Load, 5 Draw, 6 SetParam, 8 ExecuteCommand -> 9 OnCommand, 12 dtor.

export const PARAM_FLOAT = 0;
export const PARAM_INT = 1;
export const PARAM_STRING = 2;
export const PARAM_BOOL = 3;

export class Effect {
  constructor(demo, instanceName) {
    this.demo = demo;
    this.device = demo.device;
    this.instanceName = instanceName;

    this.loaded = false;      // +0x10
    this.speed = 1.0;         // +0x14 — every derived ctor overrides this to 30
    this.run = false;         // +0x18
    this.layer = 0;           // +0x1c
    this.lastTimer = 0;       // +0x28
    this.phase = 0;           // +0x2c

    // The f32 each plugin's Draw multiplies its millisecond delta by before
    // SPEED. Thirteen of the fourteen use 0.001; greets ships 0.002 (f32 at
    // greets.srx 0x1000a174, read from the binary). It lives HERE, as data,
    // rather than as a literal inside each Draw, because the effect clock has
    // to be implemented exactly once: tick() and draw() both advance phase,
    // and a constant that only one of them knows about makes the two paths
    // disagree. greets did exactly that, and only the harness could see it —
    // see the note on advancePhase.
    this.phaseScale = 0.001;

    this.params = new Map();  // lowercased name -> { type, get, set }
    this.commands = new Set();

    // The three the base constructor registers for every effect.
    this.registerParam('speed', PARAM_FLOAT, () => this.speed, (v) => { this.speed = v; });
    this.registerParam('run', PARAM_BOOL, () => this.run, (v) => { this.run = !!v; });
    this.registerParam('layer', PARAM_INT, () => this.layer, (v) => { this.layer = v | 0; });
  }

  /** vtable slot 2. */
  registerParam(name, type, get, set) {
    this.params.set(name.toLowerCase(), { type, get, set });
  }

  /** vtable slot 3. */
  registerCommand(name) { this.commands.add(name.toLowerCase()); }

  /**
   * vtable slot 6 — SetParam. The script always hands over a string; the
   * declared type decides how it is read, and `__ftol` truncation applies
   * wherever an int is wanted.
   */
  setParam(name, rawValue) {
    const p = this.params.get(String(name).toLowerCase());
    if (!p) return false;
    switch (p.type) {
      case PARAM_FLOAT: p.set(parseFloat(rawValue)); return true;
      case PARAM_INT: p.set(Math.trunc(parseFloat(rawValue))); return true;
      case PARAM_BOOL: p.set(parseFloat(rawValue) !== 0); return true;
      default: p.set(String(rawValue)); return true;
    }
  }

  /** vtable slot 8 -> 9. Unknown commands are ignored, as in the original. */
  executeCommand(name) {
    const key = String(name).toLowerCase();
    if (!this.commands.has(key)) return false;
    this.onCommand(key);
    return true;
  }

  /** vtable slot 9 — derived classes override. */
  onCommand() {}

  /** vtable slot 4 — derived classes override; Draw calls it lazily. */
  load() { this.loaded = true; }

  /**
   * The phase advance every ported Draw starts with:
   *   phase += (now - lastTimer) * phaseScale * SPEED
   * Wall clock, NOT the music clock — see the note in kernel.js.
   *
   * This is the ONLY place phase may advance. greets used to carry its own
   * copy inside draw() because its constant is 0.002 rather than 0.001, and
   * the copy was invisible to tick(): under the sweep's fast-forward, which
   * ticks without drawing, greets ran at exactly half speed while the live
   * page — which draws every frame — was correct. It read as a rendering
   * fault (r 0.293, "the picture is wrong") in the one place nobody watches
   * with their eyes. work/verify/clock-check.mjs now forbids a second copy.
   */
  advancePhase() {
    const now = this.demo.axGetTimer();
    this.phase += (now - this.lastTimer) * this.phaseScale * this.speed;
    this.lastTimer = now;
  }

  /**
   * The lazy-load prologue shared by every Draw: an effect that has never
   * been loaded loads itself on its first drawn frame, then stamps the timer
   * so its first phase delta is zero rather than "everything since boot".
   *
   * Also usable on its own as `tick()`: it carries ALL the per-frame state an
   * effect keeps (loaded flag, lastTimer, phase), so a harness can fast-forward
   * to an instant by ticking without drawing. That is not a shortcut around
   * the render path — it is how the sweep reaches a sample point without
   * replaying a million draw calls into a headless context, which cost one
   * lost WebGL context before it existed.
   */
  tick() { return this.beginFrame(); }

  beginFrame() {
    if (!this.loaded) {
      this.load();
      this.loaded = true;
      this.lastTimer = this.demo.axGetTimer();
      this.phase = 0;
    }
    this.advancePhase();
  }

  /** vtable slot 5 — derived classes override. */
  draw() {}
}

/**
 * The colour-packing idiom shared by kubus, anim and picture: each component
 * is multiplied by -255, truncated toward zero by __ftol, and accumulated
 * into an ARGB word. There is no clamping anywhere, so a component above 1.0
 * or below 0 wraps — preserved deliberately.
 */
export function packColorNegative(a, r, g, b) {
  const t = (v) => Math.trunc(v * -255);
  const acc = ((t(a) * 256 + t(r)) * 256 + t(g)) * -256 + Math.trunc(b * 255);
  return acc >>> 0;
}
