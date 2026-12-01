// timeline.js — NDS_Player and NDS_EffectLayer as Push the Tempo's main loop drives them.
//
// Source (ptt.unpacked.exe, work/re/NOTES.md "The timeline"):
//   Player::Frame 0x5e17a0: for each layer in creation order: layer.update() 0x5e4000,
//     then layer.render() 0x5e3f90.
//   EffectLayer (0x5e3df0): events in a vector, in the order they were added; `current`
//     (+0x18) = null, `last` (+0x1c) = 0, enabled (+4) = 1.
//   update 0x5e4000: now = the player's clock (0x5e1770 -> 0x5e0e70, the music position);
//     walk the vector from the front; the FIRST event with last <= t <= now (0x5e5420:
//     t <= now && t >= last) is handled, ERASED, and the update returns WITHOUT moving
//     `last` — so at most one event is consumed per frame and a frame that jumps over
//     several drains them on the following frames. Only when no event is in range does
//     `last` become now.
//   handled: type 0 (start): current = effect; effect.startTime = now; effect vtable +8.
//            type 1 (stop): nothing (consumed only).
//            type 2 (sync): if current: current vtable +0x10 (param, float32(now - start)).
//   render 0x5e3f90: if enabled and current: current vtable +0xc (float32(now - start)).
// The events themselves (which layer, which effect, which sync) are extracted from the
// binary by work/tools/extract-timeline.mjs into timeline-data.js.
import { LAYERS, SYNC_LAYERS, EFFECTS, SYNCS } from './timeline-data.js';

const f = Math.fround;

// EVIDENCE: push-the-tempo.timeline [PROVEN]
export class EffectLayer {
  constructor(name) {
    this.name = name;
    this.events = [];          // { type, time, effect, param }
    this.current = null;
    this.last = 0;
    this.enabled = true;
  }

  addSync(param, time) { this.events.push({ type: 2, time, effect: null, param }); }     // 0x5e3ea0
  addEffect(effect, start, stop) {                                                     // 0x5e3ef0
    if (!effect) throw new Error('Unregistered effect');
    this.events.push({ type: 0, time: start, effect, param: 0 });
    this.events.push({ type: 1, time: stop, effect, param: 0 });
  }

  update(now, log) {
    for (let i = 0; i < this.events.length; i++) {
      const e = this.events[i];
      if (!(e.time <= now && e.time >= this.last)) continue;
      if (e.type === 0) {
        this.current = e.effect;
        e.effect.startTime = now;
        e.effect.start();
        log?.(`${this.name}: start ${e.effect.name} at ${now}`);
      } else if (e.type === 2 && this.current) {
        this.current.sync(e.param, f(now - this.current.startTime));
      }
      this.events.splice(i, 1);
      return;
    }
    this.last = now;
  }

  render(now) {
    if (this.enabled && this.current) this.current.render(f(now - this.current.startTime));
  }
}

export class Player {
  // effects: name -> registered effect instance
  constructor(effects, log = null) {
    this.log = log;
    this.layers = LAYERS.map((n) => new EffectLayer(n));
    const byName = new Map(this.layers.map((l) => [l.name, l]));
    // main 0x507c01..: the sync table on each layer, then the effects (timeline-data.js)
    for (const n of SYNC_LAYERS) for (const [time, param] of SYNCS) byName.get(n).addSync(param, time);
    for (const e of EFFECTS) byName.get(e.layer).addEffect(effects.get(e.name), e.start, e.stop);
  }

  frame(now) {
    for (const l of this.layers) { l.update(now, this.log); l.render(now); }
  }
}
