#!/usr/bin/env node
// extract-blend.mjs — the blend state the engine compiles INTO each display list.
//
//   node extract-blend.mjs <gl.log> --out blend.json
//
// MODE:       EXTRACT — reads a recording, writes an oracle artifact. Not a check.
// OBSERVABLE: per display list, whether it enables blending, with which factors, and
//             the alpha of the glColor4f it sets.
// UNITS:      GL enums for the factors; the alpha is a fraction.
//
// READ INSIDE glNewList, NOT PER FRAME, and this is the whole reason the file exists.
// The Haujobb engines compile every mesh into a display list at load and the frame
// loop does nothing but glCallList. All of the material state — blending, the blend
// function, the depth mask, the colour — is baked INSIDE the list. Counting
// glBlendFunc calls per frame therefore finds almost none and reads as "this engine
// does not blend", which is exactly the wrong conclusion drawn here once already. A
// tool that segments by frame cannot see any of this.
//
// TWO LISTS PER MESH. The engine compiles a pair for each mesh and calls the one the
// material selects, so lists run 3/4, 5/6, ... in scene load order after the two
// effect-quad lists. The FIRST of each pair carries the material state.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args[0];
const out = args[args.indexOf('--out') + 1];
if (!logPath || !args.includes('--out')) {
  console.error('usage: extract-blend.mjs <gl.log> --out <blend.json>');
  process.exit(2);
}

const lists = [];
let cur = null;
for (const raw of readFileSync(logPath, 'utf8').split('\n')) {
  const i = raw.indexOf(':opengl:');
  if (i < 0) continue;
  const line = raw.slice(i + 8);
  let m = line.match(/glNewList list (\d+)/);
  if (m) { cur = { id: Number(m[1]), blend: false, sfactor: null, dfactor: null, alpha: null, texture: null }; continue; }
  if (!cur) continue;
  if (line.startsWith('glEndList')) { lists.push(cur); cur = null; continue; }
  // Enabling is what matters, not the state at glEndList: a list enables blending,
  // draws, and disables again before it closes. Reading the closing state reports
  // every list as opaque, which is a bug this tool had for one measurement.
  if (line.startsWith('glEnable cap 3042')) cur.blend = true;
  m = line.match(/glBlendFunc sfactor (\d+), dfactor (\d+)/);
  if (m) { cur.sfactor = Number(m[1]); cur.dfactor = Number(m[2]); }
  m = line.match(/glColor4f red [\d.]+, green [\d.]+, blue [\d.]+, alpha ([\d.]+)/);
  if (m) cur.alpha = Number(m[1]);
  m = line.match(/glBindTexture target 3553, texture (\d+)/);
  if (m && cur.texture === null) cur.texture = Number(m[1]);
}

if (!lists.length) { console.error(`${logPath}: no display list compiled`); process.exit(1); }

const blended = lists.filter((l) => l.blend);
writeFileSync(out, JSON.stringify({
  source: logPath.split('/').slice(-2).join('/'),
  lists: lists.length,
  blended: blended.length,
  entries: lists,
}, null, 1) + '\n');

console.log(`extract-blend: ${lists.length} display list(s), ${blended.length} blend`);
const funcs = new Set(blended.map((l) => `${l.sfactor}/${l.dfactor}`));
console.log(`  blend functions used: ${[...funcs].join(', ') || '(none)'}`);
console.log(`  alphas: ${blended.map((l) => l.alpha).join(', ')}`);
console.log(`  wrote ${out}`);
