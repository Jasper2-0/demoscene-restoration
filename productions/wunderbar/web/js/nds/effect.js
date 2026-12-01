// effect.js — Noir3D::Effect, the base of every demo effect (effects-a.md §0.4).
//
// An effect has a name (the one demo.xml uses), a start time, and named parameters. A
// float parameter is registered with three floats; the THIRD is its initial value and is
// what the timeline and the spectrum bindings overwrite (Var +0x2c). The first two are
// probably min and max (HYPOTHESIS) and nothing in the show reads them; they are kept.
// Vector3 parameters hold an [x, y, z] value. Neither kind is clamped when written.
//
// Virtual slots: onStart(time) +0x08, onStop(time) +0x0c, frame(localTime) +0x10, where
// localTime = f32(now - startTime) and startTime is the clock of the frame that crossed
// the event's start (NOTES "The effect interface").
const f = Math.fround;

// EVIDENCE: wunderbar.engine [PROVEN]
export class Effect {
  constructor(name) {
    this.name = name;
    this.startTime = 0;
    this.params = new Map();
  }

  addFloat(name, min, max, value) { const v = { kind: 'Float', min: f(min), max: f(max), value: f(value) }; this.params.set(name, v); return v; }
  addVector(name, value) { const v = { kind: 'Vector3', value: value.map(f) }; this.params.set(name, v); return v; }
  param(name) { const v = this.params.get(name); if (!v) throw new Error(`${this.name}: no parameter "${name}"`); return v.value; }

  // called by the timeline (interpolations) and the spectrum bindings
  setParam(name, kind, value) {
    const v = this.params.get(name);
    if (!v) throw new Error(`${this.name}: timeline writes unknown parameter "${name}"`);
    if (v.kind !== kind) throw new Error(`${this.name}.${name}: timeline writes a ${kind}, the parameter is a ${v.kind}`);
    v.value = kind === 'Float' ? f(value) : value.map(f);
  }

  onStart() {}
  onStop() {}
  frame() {}
}
