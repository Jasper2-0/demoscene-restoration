#!/usr/bin/env node
// extract-matrices.mjs — recover the ORIGINAL's own composed node matrices.
//
//   node extract-matrices.mjs <apitrace-dump.txt> [--out matrices.json] [--frame N] [--summary]
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: the 16 floats of every glMultMatrixf, and the 16 doubles of every
//             glMultMatrixd, in submission order, grouped by frame and by layer.
// UNITS:      matrices, and the elements within them. Never a count of matrices.
//
// WHY apitrace AND NOT `WINEDEBUG=+opengl`. Every Haujobb node stores a composed 4x4
// at `+0x54` and the draw pass does nothing but `glMultMatrixf(node + 0x54)`. Wine's
// +opengl channel prints that argument as a POINTER, so the entire result of the
// animation system — keyframe cursor, Hermite, quaternion de Casteljau, the sqrt(2)
// pre-scale, the per-column scaling — is invisible there. apitrace serialises the
// pointed-at floats, so it is the only recorder that can see what the engine actually
// computed. See docs/haujobb/TRANSFORM_SPEC.md §6.
//
// WHAT THIS IS FOR. It is the oracle side of a check nobody can write yet: the reader
// in shared/haujobb/ evaluates rotation as four independent Hermite curves, which is
// not what the engine does. A corrected evaluator has to be diffed against the
// engine's own answers rather than against a re-reading of the decompile, because
// transcribing a 90-line chained-slerp tangent formula by eye is exactly how a
// plausible wrong implementation gets written.
//
// PAIRING IS BY ORDER, NOT BY VALUE. Matrices are grouped per layer and kept in
// submission order; the Nth matrix of the Nth layer pairs with the Nth matrix of the
// port's Nth layer. Do not pair by element values — several of these nodes are axis
// aligned and their matrices are identical to several decimal places, so pairing on
// content would match the wrong node and read as a success. (METHOD.md: "Don't pair
// draws by vertex count, texture size, or any non-unique value.")
//
// Layers are segmented exactly as extract-layers.mjs does — a glViewport whose next
// call is glPushMatrix — so the two artifacts index the same way.
//
// Exit: 0 matrices found · 1 malformed · 77 no matrix data (absent — probably a
//       +opengl log rather than an apitrace dump, which cannot carry it)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const argv = process.argv.slice(2);
const path = argv.find((a) => !a.startsWith('--'));
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i < 0 ? d : (argv[i + 1]?.startsWith('--') ? true : argv[i + 1]) ?? true;
};
if (!path) {
  console.error('usage: extract-matrices.mjs <apitrace-dump.txt> [--out matrices.json] [--frame N] [--summary]');
  process.exit(2);
}
if (!existsSync(path)) { console.error(`no ${path} (absent)`); process.exit(77); }

// apitrace dump lines: `159190 glMultMatrixf(m = {1, -0, 0, …})`
const CALL = /^\s*\d+\s+(gl\w+)\((.*)\)\s*$/;
const nums = (s) => {
  const m = s.match(/\{([^}]*)\}/);
  return m ? m[1].split(',').map((x) => Number(x.trim())) : null;
};

const calls = [];
for (const line of readFileSync(path, 'utf8').split('\n')) {
  const m = line.match(CALL);
  if (m) calls.push({ fn: m[1], args: m[2] });
}
if (!calls.length) { console.error(`${path}: no apitrace call lines (absent)`); process.exit(77); }
if (!calls.some((c) => c.fn === 'glMultMatrixf')) {
  console.error(`${path}: no glMultMatrixf with data — a +opengl log cannot carry it, re-record with apitrace (absent)`);
  process.exit(77);
}

const frames = [];
let frame = null, layer = null, mode = null;
const closeLayer = () => { if (layer) { frame.layers.push(layer); layer = null; } };
const closeFrame = () => { closeLayer(); if (frame?.layers.length) frames.push(frame); frame = null; };

let malformed = 0;
for (let i = 0; i < calls.length; i++) {
  const { fn, args } = calls[i];
  if (fn === 'glViewport') {
    const w = Number(args.match(/width = (-?\d+)/)?.[1]);
    const h = Number(args.match(/height = (-?\d+)/)?.[1]);
    const vp = `${w}x${h}`;
    if (calls[i + 1]?.fn === 'glPushMatrix') {
      closeLayer();
      if (!frame) frame = { viewport: vp, layers: [] };
      layer = { viewport: vp, projection: null, view: null, models: [] };
    } else {
      closeFrame();
      frame = { viewport: vp, layers: [] };
    }
    continue;
  }
  if (fn === 'glMatrixMode') { mode = args.includes('PROJECTION') ? 'P' : 'MV'; continue; }
  if (fn !== 'glMultMatrixf' && fn !== 'glMultMatrixd') continue;
  const m = nums(args);
  if (!m || m.length !== 16) { malformed++; continue; }
  if (!layer) continue;
  // gluPerspective emits doubles onto PROJECTION; gluLookAt emits the float matrix
  // straight after it, still on PROJECTION. Everything after the mode flips back to
  // MODELVIEW is a node's composed transform.
  if (fn === 'glMultMatrixd') layer.projection = m;
  else if (mode === 'P' && layer.view === null) layer.view = m;
  else layer.models.push(m);
}
closeFrame();

if (malformed) console.error(`note: ${malformed} matrix line(s) did not carry 16 elements`);
if (!frames.length) { console.error(`${path}: no layer structure found (absent)`); process.exit(77); }

const one = opt('frame');
if (one !== null && one !== true) {
  const f = frames[Number(one)];
  if (!f) { console.error(`no frame ${one} (have ${frames.length})`); process.exit(1); }
  console.log(`frame ${one}  head=${f.viewport}  layers=${f.layers.length}`);
  for (const [j, l] of f.layers.entries()) {
    console.log(`  layer ${j} ${l.viewport.padEnd(9)} proj=${l.projection ? 'yes' : '—'} ` +
                `view=${l.view ? 'yes' : '—'} models=${l.models.length}`);
    for (const [k, m] of l.models.entries()) {
      console.log(`      model ${k}: [${m.slice(0, 4).map((x) => x.toFixed(4)).join(', ')} … ` +
                  `t=(${m.slice(12, 15).map((x) => x.toFixed(3)).join(', ')})]`);
    }
  }
} else {
  const models = frames.reduce((n, f) => n + f.layers.reduce((k, l) => k + l.models.length, 0), 0);
  const withProj = frames.reduce((n, f) => n + f.layers.filter((l) => l.projection).length, 0);
  console.log(`${path}`);
  console.log(`  frames            ${frames.length}`);
  console.log(`  layers            ${frames.reduce((n, f) => n + f.layers.length, 0)}`);
  console.log(`  layers with a projection ${withProj}`);
  console.log(`  node matrices     ${models}`);
}

const out = opt('out');
if (out && out !== true) {
  writeFileSync(out, JSON.stringify(frames));
  console.log(`wrote ${out} (${frames.length} frames)`);
}

// A committable subset. The full artifact is tens of MB and needs Docker plus the
// original to regenerate; a gate has to run without either. Each node's matrix is
// submitted three times per layer and the three are identical, so only the first is
// kept — that is a deduplication of exact repeats, not a sample of them.
const sample = opt('sample-out');
if (sample && sample !== true) {
  const want = (opt('frames') ?? '').split(',').map(Number).filter((n) => Number.isFinite(n));
  const picked = (want.length ? want : [0]).filter((i) => frames[i]);
  const reduced = picked.map((i) => ({
    frame: i,
    viewport: frames[i].viewport,
    layers: frames[i].layers.map((l) => {
      const n = l.models.length;
      // Keep the first of the three identical submissions, and say how many there
      // were so a port that submits a different number is not silently accepted.
      const per = n && n % 3 === 0 ? n / 3 : n;
      return { viewport: l.viewport, submissions: n, models: l.models.slice(0, per) };
    }),
  }));
  writeFileSync(sample, JSON.stringify(reduced, null, 1) + '\n');
  console.log(`wrote ${sample} (${reduced.length} frames, first submission per node)`);
}
process.exit(0);
