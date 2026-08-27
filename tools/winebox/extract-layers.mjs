#!/usr/bin/env node
// extract-layers.mjs — recover the LAYER CHAIN the original draws each frame.
//
//   node extract-layers.mjs <gl.log> [--out layers.json] [--summary] [--frame N]
//
// The Haujobb frame loop (FUN_00406df0) walks the script's part chain — the
// [part]'s own scene, then every [addpart] and [addeffect] in FILE order — as a
// singly linked list, and emits one fixed prologue per link:
//
//     glViewport(w,h) · glPushMatrix · glClearColor(0,0,0,1) · glClear(DEPTH)
//       ... the layer's body ...
//     glPopMatrix
//
// preceded once per frame by a head that sets the projection and clears COLOUR.
// So the trace states, without ambiguity, HOW MANY layers the engine drew, IN
// WHAT ORDER, and AT WHAT VIEWPORT SIZE — which is exactly what a script reader
// claims to predict, and exactly what a count of [addpart]s cannot check.
//
// THE VIEWPORT IS THE [parameter] FLAG MADE VISIBLE. `rendertexturesize` renders
// a link at 512x256 — the size render2texture's glCopyTexSubImage2D hardcodes —
// and `renderfullscreen` renders it at the window. The flag is positional and
// sticky in the parser, so the per-layer viewport sequence IS the positional
// reading, observable from outside the program.
//
// SEGMENTATION IS STRUCTURAL, NOT HEURISTIC. A layer begins at a glViewport whose
// very next call is glPushMatrix; the frame head is the glViewport whose next call
// is not. Nothing is inferred from call counts, so two productions that happen to
// draw the same number of things are still told apart by where their pushes fall.
//
// Exit: 0 layers found · 1 malformed or unbalanced · 77 no frame structure (absent)
import { readFileSync, writeFileSync } from 'node:fs';

const argv = process.argv.slice(2);
const path = argv.find((a) => !a.startsWith('--'));
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i < 0 ? d : (argv[i + 1]?.startsWith('--') ? true : argv[i + 1]) ?? true;
};
if (!path) {
  console.error('usage: extract-layers.mjs <gl.log> [--out layers.json] [--summary] [--frame N]');
  process.exit(2);
}

const LINE = /^([0-9a-f]+):trace:opengl:(\w+)(?:\s+(.*))?$/;
const COLOR_BIT = 0x4000, DEPTH_BIT = 0x100;

function args(rest) {
  const out = {};
  if (!rest) return out;
  for (const part of rest.split(', ')) {
    const m = part.match(/^(\w+)\s+(.*)$/);
    if (m) { const v = Number(m[2]); out[m[1]] = Number.isNaN(v) ? m[2] : v; }
  }
  return out;
}

// One pass to (fn, args) pairs; Wine interleaves other debug channels.
const calls = [];
for (const line of readFileSync(path, 'latin1').split('\n')) {
  const m = line.match(LINE);
  if (m) calls.push({ fn: m[2], a: args(m[3]) });
}
if (!calls.length) {
  console.error(`${path}: no opengl trace lines — was WINEDEBUG=+opengl set? (absent)`);
  process.exit(77);
}

const frames = [];
let frame = null, layer = null;
const closeLayer = () => { if (layer) { frame.layers.push(layer); layer = null; } };
const closeFrame = () => { closeLayer(); if (frame?.layers.length) frames.push(frame); frame = null; };

for (let i = 0; i < calls.length; i++) {
  const { fn, a } = calls[i];
  if (fn === 'glViewport') {
    const vp = `${a.width}x${a.height}`;
    if (calls[i + 1]?.fn === 'glPushMatrix') {   // a layer prologue
      closeLayer();
      if (!frame) frame = { viewport: vp, layers: [] };   // a trace that starts mid-frame
      layer = { viewport: vp, ops: [], copyTex: false, lists: 0, prims: 0, textures: [] };
    } else {                                     // the frame head
      closeFrame();
      frame = { viewport: vp, layers: [] };
    }
    continue;
  }
  if (!layer) continue;
  switch (fn) {
    case 'glClear':
      // A COLOUR clear inside a layer is render2texture's own; the head clear is
      // outside every layer and never reaches here.
      if (a.mask & COLOR_BIT) layer.ops.push('clearColor');
      if (a.mask & DEPTH_BIT) layer.ops.push('clearDepth');
      break;
    case 'glCopyTexSubImage2D':
      layer.copyTex = true;
      layer.ops.push(`copyTex:${a.width}x${a.height}`);
      break;
    case 'glCallList': layer.lists++; break;
    case 'glBegin': layer.prims++; break;
    case 'glBindTexture': if (!layer.textures.includes(a.texture)) layer.textures.push(a.texture); break;
  }
}
closeFrame();

if (!frames.length) {
  console.error(`${path}: no glViewport/glPushMatrix layer prologues — not a Haujobb frame loop (absent)`);
  process.exit(77);
}

// The signature is the ORDERED viewport sequence plus which link copied the frame
// buffer. Digesting a sorted set, or a count, would let a reordered chain pass.
const sig = (f) => f.layers.map((l) => l.viewport + (l.copyTex ? '*' : '')).join(' ');
const groups = new Map();
for (const f of frames) groups.set(sig(f), (groups.get(sig(f)) ?? 0) + 1);

const one = opt('frame');
if (one !== null && one !== true) {
  const f = frames[Number(one)];
  if (!f) { console.error(`no frame ${one} (have ${frames.length})`); process.exit(1); }
  console.log(`frame ${one}  head=${f.viewport}  layers=${f.layers.length}`);
  for (const [j, l] of f.layers.entries()) {
    console.log(`  ${String(j).padStart(2)} ${l.viewport.padEnd(9)} lists=${String(l.lists).padStart(4)} ` +
                `prims=${String(l.prims).padStart(3)} tex=[${l.textures.join(',')}] ${l.ops.join(' ')}`);
  }
} else {
  console.log(`${path}`);
  console.log(`  frames        ${frames.length}`);
  console.log(`  layer chains  ${groups.size} distinct`);
  for (const [k, n] of [...groups].sort((a, b) => b[1] - a[1])) {
    console.log(`    ${String(n).padStart(5)} x  ${k}`);
  }
}

const out = opt('out');
if (out && out !== true) {
  writeFileSync(out, JSON.stringify(frames, null, 1));
  console.log(`wrote ${out} (${frames.length} frames)`);
}
