// index.js — the effects, constructed in the order FUN_0054c2d0 constructs them
// (effects-a.md §0.2). The order is load-bearing: it is the registration order, and the
// Morpher's constructor seeds and consumes the shared CRT random stream.
//
// Each entry is `async (demo) => Effect`.
import { Effect } from '../effect.js';
import * as modules from './all.js';

const placeholder = (name) => async () => new (class Placeholder extends Effect {
  constructor() { super(name); this.placeholder = true; }
  setParam() {}
})();

const pick = (cls, name, ...args) => (modules[cls] ? (demo) => modules[cls].create(demo, ...args) : placeholder(name));
// every class module exports a class with a static async create(demo, ...args)

export const EFFECTS = [
  pick('Lyrics', 'Ich lieb dich', 'Ich lieb dich', 'text1'),
  pick('Lyrics', 'Ich brauch dich', 'Ich brauch dich', 'text2'),
  pick('Lyrics', 'Ich will dich', 'Ich will dich', 'text3'),
  pick('Lyrics', 'Nicht', 'Nicht', 'text4'),
  pick('Lyrics', 'Verlieren', 'Verlieren', 'text5'),
  pick('Wunderbar', 'Wunderbar'),
  pick('Greets', 'Greets'),
  pick('ParticleMorpher', 'Morpher', 'Morpher', 5000),
  pick('Environment', 'Environment'),
  pick('Squidy', 'Squidy'),
  pick('UglyObject', 'UglyObject'),
  pick('HierarchyTest', 'HierarchyTest'),
  pick('StaticTunnel', 'StaticTunnel'),
  pick('Harmonics', 'Harmonics'),
  pick('BlobTunnel', 'BlobTunnel', 20, 20, 20, 10.0, 10.0, 100.0),
  pick('Plasma', 'Plasma'),
  pick('Overlay', 'Frame', 'Frame'),
  pick('Overlay', 'Frame2', 'Frame2'),
  pick('Overlay', 'Frame3', 'Frame3'),
  pick('Overlay', 'Frame4', 'Frame4'),
  pick('Flash', 'Flash'),
  pick('RadialBlur', 'Radial blur'),
  pick('Blur', 'Blur'),
  pick('Glow', 'Glow'),
  pick('Brightness', 'Brightness'),
  pick('Mosaic', 'Mosaic'),
];
