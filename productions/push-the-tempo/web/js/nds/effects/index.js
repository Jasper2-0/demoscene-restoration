// index.js — the effects in main's construction/registration order (0x507a5e..0x507b7e),
// Outtro last (constructed after the warm-ups), and the warm-up order (0x507afe).
import { PercussionFlits, Smerlap } from './flash.js';
import { Bloem } from './bloem.js';
import { EnormBot, IetsMinderBot, Spikes, Greeble } from './bots.js';
import { Outtro } from './outtro.js';

export const EFFECTS = [
  (d) => new PercussionFlits(d), (d) => new Smerlap(d), (d) => new Bloem(d), (d) => new EnormBot(d),
  (d) => new IetsMinderBot(d), (d) => new Spikes(d), (d) => new Greeble(d), (d) => new Outtro(d),
];
export const WARM_UP = ['Bloem', 'EnormBot', 'Greeble', 'IetsMinderBot'];
