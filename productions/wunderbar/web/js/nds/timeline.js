// timeline.js — the demo system's scheduler: NDS_EffectManager / NDS_EffectLayer.
//
// Ported from the original's code, function for function. The rules are written out in
// work/re/NOTES.md "The timeline evaluator"; the addresses here are where each came from.
// All times and values are float32, as the original stores them.
//
// What this module deliberately does NOT do: sort events, test containment instead of
// crossings, or "seek". The original starts and stops effects only when the clock
// CROSSES a time between two consecutive updates, scans events and interpolations in
// file order, and keeps one current effect per layer and one current interpolation per
// sub-layer. Those are observable (see the test against the release's own log.txt).
import { parseXML, childrenNamed, child } from '../engine/xml.js';

const f32 = Math.fround;

// VA 0x698c60 — (x, last, now): has the clock moved past x since the previous update?
// EVIDENCE: wunderbar.timeline [PROVEN]
export const crossed = (x, last, now) => x >= last && now > x;
// VA 0x5457a0 — clamp(x, lo, hi)
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

export class Interpolation {
  constructor(el) {
    const p = child(el, 'Param');
    this.start = f32(Number(el.attrs.StartTime));
    this.stop = f32(Number(el.attrs.StopTime));
    this.type = el.attrs.Type;                       // "Linear" in every shipped entry
    this.effect = p.attrs.Effect;
    this.param = p.attrs.Name;
    this.kind = p.attrs.Type;                        // "Float" | "Vector3"
    if (this.kind === 'Float') {
      this.startValue = f32(Number(el.attrs.StartValue));
      this.stopValue = f32(Number(el.attrs.StopValue));
    } else if (this.kind === 'Vector3') {
      const v = (n) => { const c = child(el, n); return ['X', 'Y', 'Z'].map((k) => f32(Number(c.attrs[k]))); };
      this.startValue = v('StartValue');
      this.stopValue = v('StopValue');
    } else throw new Error(`interpolation of type ${this.kind}`);
  }

  // VA 0x691de0 (float) and 0x6921e0 (vector)
  value(time) {
    const t = clamp(time, this.start, this.stop);
    const pos = clamp(f32(f32(t - this.start) / f32(this.stop - this.start)), 0, 1);
    if (this.kind === 'Float') return f32(f32(f32(this.stopValue - this.startValue) * pos) + this.startValue);
    return this.startValue.map((s, i) => f32(s + f32(f32(this.stopValue[i] - s) * pos)));
  }
}

export class SubLayer {
  constructor(el) {
    this.active = el.attrs.Active === 'true';
    this.interpolations = childrenNamed(el, 'Interpolation').map((e) => new Interpolation(e));
    this.current = null;
    this.last = 0;
  }

  // VA 0x6935f0
  update(now, apply) {
    if (!this.active) return;
    if (this.current && crossed(this.current.stop, this.last, now)) { apply(this.current, this.current.stop); this.current = null; }
    for (const i of this.interpolations) if (!this.current && crossed(i.start, this.last, now)) this.current = i;
    if (this.current) apply(this.current, now);
    this.last = now;
  }
}

export class Layer {
  constructor(el) {
    this.name = el.attrs.Name;
    this.active = el.attrs.Active === 'true';
    this.events = childrenNamed(el, 'Event').map((e) => ({ start: f32(Number(e.attrs.StartTime)), stop: f32(Number(e.attrs.StopTime)), effect: e.attrs.Effect }));
    this.subLayers = childrenNamed(el, 'SubLayer').map((e) => new SubLayer(e));
    this.current = null;
    this.last = 0;
  }

  // VA 0x6946f0
  update(now, mgr) {
    for (const s of this.subLayers) s.update(now, mgr.applyInterpolation);
    for (const ev of this.events) {
      if (crossed(ev.start, this.last, now)) {
        this.current = mgr.effect(ev.effect);
        mgr.log(`Starting effect: ${ev.effect} in layer: ${this.name}`);
        this.current.startTime = now;
        this.current.onStart?.(now);
      }
      if (crossed(ev.stop, this.last, now)) {
        if (this.current) { mgr.log(`Stopping effect: ${this.current.name} in layer: ${this.name}`); this.current.onStop?.(now); }
        this.current = null;
      }
    }
    this.last = now;
  }
}

export class EffectManager {
  // effects: Map name -> { name, setParam(name, kind, value), onStart?, onStop? }
  constructor(xmlText, effects, log = () => {}) {
    const root = parseXML(xmlText);
    if (root.name !== 'Timeline') throw new Error(`root element is <${root.name}>`);
    this.effects = effects;
    this.log = log;
    this.bindings = childrenNamed(root, 'SpectrumBinding').map((e) => {
      const p = child(e, 'Param');
      return { min: f32(Number(e.attrs.Min)), max: f32(Number(e.attrs.Max)), frequency: Number(e.attrs.Frequency), effect: p.attrs.Effect, param: p.attrs.Name, kind: p.attrs.Type };
    });
    this.layers = childrenNamed(root, 'Layer').map((e) => new Layer(e));
    this.applyInterpolation = (i, t) => this.effect(i.effect).setParam(i.param, i.kind, i.value(t));
  }

  effect(name) {
    const e = this.effects.get(name);
    if (!e) throw new Error(`timeline names effect "${name}", which is not registered`);
    return e;
  }

  // VA 0x68c900, after the clock and the end-of-show test: `level` is the spectrum level
  // in [0, 1]; every binding receives the same one (the Frequency attribute is not read).
  update(now, level) {
    for (const b of this.bindings) this.effect(b.effect).setParam(b.param, b.kind, f32(f32(f32(b.max - b.min) * level) + b.min));
    for (const l of this.layers) l.update(now, this);
  }
}
