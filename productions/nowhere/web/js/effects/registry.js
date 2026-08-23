// registry.js — plugin name -> effect class.
//
// The names are the strings each .srx returns from GetName, lowercased,
// because that is what LoadBaseEffects registers them under and what the
// script's REGISTER lines refer to.
//
// ALL FOURTEEN PLUGINS ARE PORTED — `stubbedPlugins()` returns nothing and the
// sweep prints an empty stub list.
//
// The stub machinery below is kept deliberately. It is what made the port
// possible to build incrementally: an unported plugin still registered the
// parameters the script sets on it, so the timeline ran end to end and the
// event dispatcher was exercised from the first day, and every sweep printed
// which scenes were holes rather than letting them pass as black frames. The
// STUB_PARAMS table also remains the compact record of which parameters the
// shipped script actually sets on each plugin.
import { Effect, PARAM_FLOAT, PARAM_INT, PARAM_STRING } from './base.js';
import { BackgrEffect } from './backgr.js';
import { ZeusPlayEffect } from './zeusplay.js';
import { SbsEffect } from './sbs.js';
import { CreditsEffect } from './credits.js';
import { AnimEffect } from './anim.js';
import { GreetsEffect } from './greets.js';
import { FireEffect } from './fire.js';
import { PictureEffect } from './picture.js';
import { SphereEffect } from './sphere.js';
import { KaleidoEffect } from './kaleido.js';
import { KubusEffect } from './kubus.js';
import { SmokeEffect } from './smoke.js';
import { Eff33 } from './eff33.js';
import { SliertenEffect } from './slierten.js';

/**
 * A placeholder that behaves correctly at the ABI level and renders nothing.
 * `params` lists the parameter names the shipped script sets on this plugin,
 * so a SetParam for a real name is accepted rather than silently dropped —
 * which keeps the "every event reaches something" property meaningful.
 */
class StubEffect extends Effect {
  constructor(demo, instanceName, pluginName, params) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.isStub = true;
    this.pluginName = pluginName;
    this.values = new Map();
    for (const [name, type] of params) {
      this.registerParam(name, type, () => this.values.get(name), (v) => this.values.set(name, v));
    }
    this.registerCommand('reset');
    this.registerCommand('load');
  }
  draw() { this.beginFrame(); }     // advance phase, draw nothing
}

const F = PARAM_FLOAT, I = PARAM_INT, S = PARAM_STRING;

/**
 * Parameters the shipped script actually sets, per plugin. Taken from the
 * specs in work/re/plugins/ and cross-checked against script.txt, so a stub
 * accepts exactly what the timeline will throw at it.
 */
const STUB_PARAMS = {
  '33': [['filename', S], ['uitslag', F], ['center', F], ['bolscale', F], ['bolturbdiv', F], ['bolanglediv', F], ['movietime', F]],
  anim: [['filename', S], ['material', S], ['colora', F], ['colorr', F], ['colorg', F], ['colorb', F],
    ['zpos', F], ['tlx', F], ['tly', F], ['brx', F], ['bry', F], ['tlu', F], ['tlv', F], ['bru', F], ['brv', F]],
  credits: [['filename', S]],
  fire: [['filename', S], ['objectsize', F], ['stevieparm', F], ['stevieadd', F]],
  greets: [['filename', S], ['straal', F], ['hoogte', F], ['hoogte2', F], ['designmul', F]],
  kaleido: [['material', S], ['vtlx', F], ['vtly', F], ['vbrx', F], ['vbry', F]],
  kubus: [['rotation', F], ['cubes', I], ['colora', F], ['colorr', F], ['colorg', F], ['colorb', F]],
  picture: [['material', S], ['colora', F], ['colorr', F], ['colorg', F], ['colorb', F],
    ['zpos', F], ['tlx', F], ['tly', F], ['brx', F], ['bry', F], ['tlu', F], ['tlv', F], ['bru', F], ['brv', F]],
  sbs: [['material', S]],
  slierten: [['filename', S], ['periodx', F], ['periody', F], ['periodz', F],
    ['uitslagx', F], ['uitslagy', F], ['uitslagz', F], ['maxlength', F], ['multi', F]],
  smoke: [['filename', S], ['straal', F], ['bigstraal', F], ['hoeveelbobbels', F]],
  sphere: [['filename', S]],
  zeusplay: [['filename', S], ['material', S], ['texture', I], ['tlx', F], ['tly', F], ['brx', F], ['bry', F]],
};

/** Plugins with a real port. */
const PORTED = {
  backgr: BackgrEffect,
  zeusplay: ZeusPlayEffect,
  sbs: SbsEffect,
  credits: CreditsEffect,
  anim: AnimEffect,
  greets: GreetsEffect,
  fire: FireEffect,
  picture: PictureEffect,
  sphere: SphereEffect,
  kaleido: KaleidoEffect,
  kubus: KubusEffect,
  smoke: SmokeEffect,
  '33': Eff33,
  slierten: SliertenEffect,
};

export function buildRegistry() {
  const map = new Map();
  for (const [name, Cls] of Object.entries(PORTED)) map.set(name, Cls);
  for (const [name, params] of Object.entries(STUB_PARAMS)) {
    if (map.has(name)) continue;
    map.set(name, class extends StubEffect {
      constructor(demo, instanceName) { super(demo, instanceName, name, params); }
    });
  }
  return map;
}

export function stubbedPlugins() {
  return Object.keys(STUB_PARAMS).filter((n) => !(n in PORTED)).sort();
}

export function portedPlugins() { return Object.keys(PORTED).sort(); }

/** Every plugin the pack ships, ported or not. */
export const ALL_PLUGINS = [...new Set([...Object.keys(PORTED), ...Object.keys(STUB_PARAMS)])].sort();
