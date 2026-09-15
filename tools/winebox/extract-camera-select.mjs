#!/usr/bin/env node
// extract-camera-select.mjs — WHICH camera the original used, at a pinned instant.
//
//   node extract-camera-select.mjs <apitrace-dump.txt> --pos-ms 80500 --out <out.json>
//   ... --append   merge into an existing artifact instead of replacing it
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: the EYE POSITION of every scene camera setup, as the negation of the
//             `glTranslated` that closes the engine's view matrix.
// UNITS:      world units.
//
// WHY A SECOND CAMERA EXTRACTOR. `extract-camera.mjs` answers "what BASIS did the
// original use", and dedups on (projection, view, translate) — but the projection
// carries an animated fov track, so a recording of 1,347 setups came back 1,344
// "distinct" and the artifact was a per-frame transcript. This answers a different
// question — "WHICH of the scene's cameras was selected" — for which the eye alone is
// the observable, and dedups on that. The same recording collapses to 96 entries.
//
// THE EYE IS READ, NOT FITTED. The engine builds its view as
// `glMultMatrixd(perspective) · glMultMatrixf(rotation) · glTranslated(-eye)`, so the
// eye is the negated translation and needs no search. That is what makes a gate on it
// cheap and exact: `.HJB` camera positions are keyframed data the port can evaluate
// directly, so a recorded eye either equals a scene camera's position or it does not.
//
// THE INSTANT IS AN INPUT, and the artifact records it. `tools/winebox/bassstub`
// makes the show clock an input, and THE SEEK IS `HJB_POS_MS` — the frame loop takes
// its base as `GetTickCount() - positionMs` at startup and thereafter reports the
// difference, so forcing `HJB_TICKS` to the target instant instead starts the show at
// ZERO with a large constant offset. An attempt that did exactly that recorded 1,926
// frames of part 0 while claiming to be at 80.5 s. `HJB_TICK_STEP` must still be
// nonzero or the frame loop spins forever on an unchanging millisecond; it therefore
// CREEPS, which is why entries are kept in first-seen order — the earliest and most
// numerous is the pinned instant, and the tail is the show walking into later parts.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const dumpPath = args[0];
const flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const out = flag('--out');
const posMs = Number(flag('--pos-ms'));
if (!dumpPath || !out || !Number.isFinite(posMs)) {
  console.error('usage: extract-camera-select.mjs <dump.txt> --pos-ms <ms> --out <out.json> [--append]');
  process.exit(2);
}

const lines = readFileSync(dumpPath, 'utf8').split('\n');
// Same pairing as extract-camera.mjs, and the same warning applies: a projection with
// no view matrix after it is the frame head's or an effect's, not a scene camera.
const eyes = [];
let pending = null;
let frusta = 0;
for (const line of lines) {
  if (line.includes('glMatrixMode(mode = GL_PROJECTION)')) { pending = {}; continue; }
  if (!pending) continue;
  if (line.includes('glMultMatrixd')) { pending.proj = true; frusta++; continue; }
  if (line.includes('glMultMatrixf')) { pending.view = true; continue; }
  const m = line.match(/glTranslated\(x = ([-\d.e+]+), y = ([-\d.e+]+), z = ([-\d.e+]+)\)/);
  if (m) {
    if (pending.proj && pending.view) {
      eyes.push([-Number(m[1]), -Number(m[2]), -Number(m[3])]);
    }
    pending = null;
    continue;
  }
  if (line.includes('glMatrixMode(mode = GL_MODELVIEW)')) pending = null;
}
if (!eyes.length) { console.error(`${dumpPath}: no scene camera found`); process.exit(1); }

// Dedup on the eye, in FIRST-SEEN order. Order is the only thing that says which of
// these is the pinned instant and which is the creep past it.
const seen = new Map();
for (const e of eyes) {
  const k = e.map((v) => +v.toPrecision(7)).join(',');
  if (!seen.has(k)) seen.set(k, { eye: e, count: 0, first: seen.size });
  seen.get(k).count++;
}
const entries = [...seen.values()];

const run = { posMs, source: dumpPath.split('/').pop(), observed: eyes.length, distinct: entries.length, entries };
let artifact = { runs: [] };
if (args.includes('--append') && existsSync(out)) artifact = JSON.parse(readFileSync(out, 'utf8'));
artifact.runs = artifact.runs.filter((r) => r.posMs !== posMs);
artifact.runs.push(run);
artifact.runs.sort((a, b) => a.posMs - b.posMs);
writeFileSync(out, JSON.stringify(artifact, null, 1) + '\n');

console.log(`extract-camera-select: pos=${posMs} ms, ${eyes.length} scene camera setup(s), ${entries.length} distinct eye(s)`);
for (const e of entries.slice(0, 4)) {
  console.log(`  ${String(e.count).padStart(5)} x  eye=(${e.eye.map((v) => v.toFixed(3)).join(', ')})`);
}
if (entries.length > 4) console.log(`  … and ${entries.length - 4} more (the clock creeping past the pinned instant)`);
console.log(`  wrote ${out} (${artifact.runs.length} run(s))`);
