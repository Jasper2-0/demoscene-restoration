// filters.js — the demo's FilterEffect wrappers (0x54a900–0x54c000): each owns one
// post-processing filter (engine/postfx.js) and copies its Vars into it every frame.
//
// Source: work/re/specs/postfx.md §3.3 (onStart/onStop), §5 (Vars: name, a, b, initial
// value — pushed by each ctor, PROVEN from the listing; the third number is the value) and
// §5's frame() bodies. The "Distort" FilterEffect is not used by demo.xml and not ported.
import { Effect } from '../effect.js';
import { RadialBlurFilter, BlurFilter, BrightnessFilter, GlowFilter, MosaicFilter } from '../../engine/postfx.js';

const f = Math.fround;

class FilterEffect extends Effect {
  // vtbl +0x08 of each subclass: setFilter(this->m_filter)
  onStart() { this.demo.postfx.setFilter(this.filter); }
  // vtbl +0x0c, shared (0x54a920): setFilter(NULL) — whichever filter is installed
  onStop() { this.demo.postfx.setFilter(null); }
}

const make = (Cls, name, demo, filter) => { const e = new Cls(name); e.demo = demo; e.filter = filter; return e; };

// ctor 54a940, frame 54ab10
// EVIDENCE: wunderbar.effects [PROVEN]
export class RadialBlur extends FilterEffect {
  static async create(demo) {
    const e = make(RadialBlur, 'Radial blur', demo, new RadialBlurFilter(demo.postfx));
    e.addFloat('Zoom Factor', 0, f(0.05), f(0.015));
    e.addFloat('X Center', -1, 1, 0);
    e.addFloat('Y Center', -1, 1, 0);
    return e;
  }
  frame() {
    this.filter.setCenter(this.param('X Center'), this.param('Y Center'));
    this.filter.setZoom(this.param('Zoom Factor'));
  }
}

// ctor 54ab70, frame 54ac90
export class Blur extends FilterEffect {
  static async create(demo) {
    const e = make(Blur, 'Blur', demo, new BlurFilter(demo.postfx));
    e.addFloat('Strength', 0, 1, 0.5);
    return e;
  }
  frame() { this.filter.setStrength(this.param('Strength')); }
}

// ctor 54acc0, frame 54ade0
export class Brightness extends FilterEffect {
  static async create(demo) {
    const e = make(Brightness, 'Brightness', demo, new BrightnessFilter(demo.postfx));
    e.addFloat('Value', 0, 1, 0);
    return e;
  }
  frame() { const v = this.param('Value'); this.filter.setColor([v, v, v, v]); }
}

// ctor 54ae50 (GlowFilter(1), then setNumPasses(2) at 54af66), frame 54afd0
export class Glow extends FilterEffect {
  static async create(demo) {
    const filter = new GlowFilter(demo.postfx, 1);
    filter.setNumPasses(2);
    const e = make(Glow, 'Glow', demo, filter);
    e.addFloat('CutOff', 0, 1, f(0.8));
    e.addFloat('Strength', 0, 2, 1);
    return e;
  }
  frame() {
    this.filter.setStrength(this.param('Strength'));
    this.filter.setCutOff(this.param('CutOff'));
  }
}

// ctor 54b020, frame 54b180
export class Mosaic extends FilterEffect {
  static async create(demo) {
    const e = make(Mosaic, 'Mosaic', demo, new MosaicFilter(demo.postfx));
    e.addFloat('X Mosaic', 0, 1, 0);
    e.addFloat('Y Mosaic', 0, 1, 0);
    return e;
  }
  frame() { this.filter.set(this.param('X Mosaic'), this.param('Y Mosaic')); }
}
