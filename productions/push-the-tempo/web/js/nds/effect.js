// effect.js — Noir3D::Effect (vtable 0x6ea55c, ctor 0x5e5d40): +4 name, +8 start time (written
// by the player at the start event). Base Load 0x508910, Start 0x508930, Render 0x508950,
// Sync 0x508970 are all empty (effects-a.md §0).
// EVIDENCE: push-the-tempo.effects [PROVEN]
export class Effect {
  constructor(demo, name) { this.demo = demo; this.name = name; this.startTime = 0; }
  async load() {}
  start() {}
  render() {}
  sync() {}
}
