#!/usr/bin/env node
// extract-frame.mjs — the STRUCTURE of a frame, as the original emits it.
//
//   node extract-frame.mjs <gl.log> --out frame.json [--frames N]
//
// MODE:       EXTRACT — reads a recording, writes an oracle artifact. Not a check.
// OBSERVABLE: per frame, the ordered sequence of structural events — the colour
//             clear, the overlay's ortho, and each layer's depth clear.
// UNITS:      none; this artifact is an ORDER, not a measurement.
//
// WHY ORDER NEEDS ITS OWN ARTIFACT. Every other oracle here records what a drawer
// emitted; this records WHERE it was called. The two are independent, and the gap
// between them let a real defect ship: the title overlay was drawn after the layer
// chain instead of before it, while `overlay-vs-trace` — which runs the drawer on its
// own and compares its stream exactly — passed throughout, because a drawer running
// on its own has no position relative to anything.
//
// THE ENGINE'S FRAME, from FUN_00406df0 and confirmed here:
//
//     glClear(COLOR)                 <- head, once
//     [ ortho + quads ]              <- the overlay, when the part names one
//     glClear(DEPTH) ... per layer   <- the chain, in script order
//
// so a frame reads as `color overlay depth` or `color depth depth ...`. Anything that
// puts `overlay` after a `depth` is drawing the overlay in the wrong place.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args[0];
const out = args[args.indexOf('--out') + 1];
const maxFrames = args.includes('--frames') ? Number(args[args.indexOf('--frames') + 1]) : Infinity;
if (!logPath || !args.includes('--out')) {
  console.error('usage: extract-frame.mjs <gl.log> --out <frame.json> [--frames N]');
  process.exit(2);
}

const frames = [];
let cur = null;
for (const raw of readFileSync(logPath, 'utf8').split('\n')) {
  const i = raw.indexOf(':opengl:');
  if (i < 0) continue;
  const line = raw.slice(i + 8);
  if (line.startsWith('glClear mask 16384')) {          // GL_COLOR_BUFFER_BIT
    if (cur) frames.push(cur);
    if (frames.length >= maxFrames) { cur = null; break; }
    cur = ['color'];
    continue;
  }
  if (!cur) continue;
  if (line.startsWith('glOrtho')) cur.push('overlay');
  else if (line.startsWith('glClear mask 256')) cur.push('depth');   // GL_DEPTH_BUFFER_BIT
}
if (cur) frames.push(cur);
if (!frames.length) { console.error(`${logPath}: no frame found`); process.exit(1); }

// Frames repeat; keep the distinct shapes and how often each occurred, so the
// artifact stays small and still says what varied.
const shapes = new Map();
for (const f of frames) {
  const k = f.join(' ');
  shapes.set(k, (shapes.get(k) ?? 0) + 1);
}
const distinct = [...shapes.entries()].map(([sequence, count]) => ({ sequence, count }))
  .sort((a, b) => b.count - a.count);

writeFileSync(out, JSON.stringify({
  source: logPath.split('/').slice(-2).join('/'),
  frames: frames.length,
  distinct,
}, null, 2) + '\n');

console.log(`extract-frame: ${frames.length} frame(s), ${distinct.length} distinct shape(s)`);
for (const d of distinct.slice(0, 8)) console.log(`  ${String(d.count).padStart(5)} x  ${d.sequence}`);
console.log(`  wrote ${out}`);
