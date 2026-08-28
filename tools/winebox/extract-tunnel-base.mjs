#!/usr/bin/env node
// extract-tunnel-base.mjs — the tunnel's per-frame rotation BASES, at a pinned clock.
//
//   node extract-tunnel-base.mjs <gl.log> --show-ms N --out base.json [--append]
//
// MODE:       EXTRACT — reads a recording, writes an oracle artifact. Not a check.
// OBSERVABLE: the four rotation angles of ring 0, instance 0, in a settled frame.
// UNITS:      degrees; the show time is milliseconds.
//
// WHY THE CLOCK MUST BE PINNED. The bases advance continuously, so a free-running
// recording gives one sample per frame at an instant nothing records. `bassstub`
// pins BOTH clocks — `HJB_POS_MS` for the BASS position and an IAT patch for
// `GetTickCount` — so a recording becomes a reading of the tunnel AT A KNOWN SHOW
// TIME, and two of them at different times measure the rate rather than guess it.
//
// A SETTLED FRAME, NOT THE FIRST. With the clock pinned the first frames still render
// before the effect's own state has advanced, and they read as base 0 whatever the
// show time is — which is how a pair of recordings can look identical and say nothing.
// The last frame carrying a full ring is the one used.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args[0];
const out = args[args.indexOf('--out') + 1];
const showMs = Number(args[args.indexOf('--show-ms') + 1]);
if (!logPath || !args.includes('--out') || !Number.isFinite(showMs)) {
  console.error('usage: extract-tunnel-base.mjs <gl.log> --show-ms N --out <base.json> [--append]');
  process.exit(2);
}

const AXIS_457 = '4.000000,5.000000,7.000000';
let f = -1;
const frames = [];
for (const raw of readFileSync(logPath, 'utf8').split('\n')) {
  const i = raw.indexOf(':opengl:');
  if (i < 0) continue;
  const line = raw.slice(i + 8);
  if (line.startsWith('glClear mask 16384')) { f++; frames[f] = { cur: [], inst: [], pos: [], _p: null }; continue; }
  if (f < 0) continue;
  // Each instance emits its translate then its four rotations, so the LAST translate
  // before a (4,5,7) rotation is that instance's. Collected so the PLACEMENT phase can
  // be fitted from the same recording the bases come from.
  const t = line.match(/glTranslatef x ([-\d.]+), y ([-\d.]+), z ([-\d.]+)/);
  if (t) { frames[f]._p = [Number(t[1]), Number(t[2]), Number(t[3])]; continue; }
  const m = line.match(/glRotatef angle ([-\d.]+), x ([-\d.]+), y ([-\d.]+), z ([-\d.]+)/);
  if (!m) continue;
  const rec = { a: Number(m[1]), ax: [m[2], m[3], m[4]].join(',') };
  frames[f].cur.push(rec);
  if (rec.ax === AXIS_457) {
    frames[f].inst.push(frames[f].cur.slice(-4));
    if (frames[f]._p) { frames[f].pos.push(frames[f]._p); frames[f]._p = null; }
    frames[f].cur = [];
  }
  if (frames[f].cur.length > 8) frames[f].cur = frames[f].cur.slice(-4);
}

const settled = frames.filter((x) => x && x.inst.length > 100);
if (!settled.length) { console.error(`${logPath}: no settled tunnel frame`); process.exit(1); }
const q = settled[settled.length - 1].inst[0];
const sample = { showMs, bases: q.map((r) => r.a), axes: q.map((r) => r.ax),
  // the first 8 rings x 4 instances, enough to fit one phase against 96 constraints
  translations: settled[settled.length - 1].pos.slice(0, 32),
  source: logPath.split('/').slice(-2).join('/') };

let doc = { samples: [] };
if (args.includes('--append') && existsSync(out)) doc = JSON.parse(readFileSync(out, 'utf8'));
doc.samples = [...doc.samples.filter((s) => s.showMs !== showMs), sample].sort((a, b) => a.showMs - b.showMs);
writeFileSync(out, JSON.stringify(doc, null, 1) + '\n');

console.log(`extract-tunnel-base: ${settled.length} settled frame(s) at showMs ${showMs}`);
console.log(`  bases ${sample.bases.map((v) => v.toFixed(4)).join(', ')}`);
console.log(`  wrote ${out} (${doc.samples.length} sample(s))`);
