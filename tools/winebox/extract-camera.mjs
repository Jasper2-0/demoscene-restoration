#!/usr/bin/env node
// extract-camera.mjs — the ORIGINAL's own camera basis, which +opengl cannot show.
//
//   node extract-camera.mjs <apitrace-dump.txt> --out camera.json
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: per layer, the projection matrix (glMultMatrixd), the view rotation
//             (glMultMatrixf) and the view translation (glTranslated).
// UNITS:      matrix elements; the translation is in world units.
//
// WHY apitrace AND NOT `WINEDEBUG=+opengl`. The engine puts BOTH the projection and
// the view on GL_PROJECTION, and Wine's +opengl channel prints a matrix argument as a
// POINTER. The entire camera is therefore invisible to the cheap recorder — which is
// not a detail: the port's up vector was world Y for the whole campaign, rolling every
// camera in both productions about its own view axis, and no gate could see it because
// no gate could see the camera at all. A viewer reported it as "rotated 90 degrees
// counter clockwise".
//
// THE ENGINE'S CAMERA, as this recovers it:
//
//     glMatrixMode(GL_PROJECTION) · glMultMatrixd(perspective)
//       · glMultMatrixf(view rotation) · glTranslated(-eye)
//
// so the view is a rotation followed by a translation by minus the eye, and the
// rotation's rows are the basis: row 0 right, row 1 UP, row 2 -forward. The recorded
// translation is exactly the negation of the camera node's world position, which is
// how the two halves can be checked against each other.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dumpPath = args[0];
const out = args[args.indexOf('--out') + 1];
if (!dumpPath || !args.includes('--out')) {
  console.error('usage: extract-camera.mjs <apitrace-dump.txt> --out <camera.json>');
  process.exit(2);
}

const nums = (line) => (line.match(/\{([^}]*)\}/)?.[1] ?? '')
  .split(',').map((x) => Number(x.trim())).filter((x) => Number.isFinite(x));

// THIS EXTRACTOR PAIRS, SO IT DROPS. A projection is kept only when a view matrix and
// an eye translation follow it — which is what a scene camera looks like. The frame
// head's frustum and every EFFECT's have no view matrix at all, so they fall out here
// silently, and for the whole campaign the port drew its tunnel with the frame head's
// field of view and far plane as a result. The drop is now COUNTED and reported: a
// pairing selector the author never wrote down as one is invisible unless the raw
// count is printed beside the kept count. Use extract-projection.mjs for the frusta
// this tool is structurally unable to see.
const allLines = readFileSync(dumpPath, 'utf8').split('\n');
const frusta = allLines.filter((l) => {
  if (!l.includes('glMultMatrixd')) return false;
  const m = nums(l);
  return m.length === 16 && m[11] === -1 && m[0] !== 0 && m[5] !== 0;
}).length;

const cameras = [];
let pending = null;
for (const line of allLines) {
  if (line.includes('glMatrixMode(mode = GL_PROJECTION)')) { pending = {}; continue; }
  if (!pending) continue;
  if (line.includes('glMultMatrixd')) { pending.projection = nums(line); continue; }
  if (line.includes('glMultMatrixf')) {
    // The FIRST glMultMatrixf after the projection is the view; node matrices come
    // later, under GL_MODELVIEW, and must not be mistaken for it.
    if (!pending.view) pending.view = nums(line);
    continue;
  }
  const m = line.match(/glTranslated\(x = ([-\d.e+]+), y = ([-\d.e+]+), z = ([-\d.e+]+)\)/);
  if (m) {
    pending.translate = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (pending.projection && pending.view) cameras.push(pending);
    pending = null;
    continue;
  }
  if (line.includes('glMatrixMode(mode = GL_MODELVIEW)')) { pending = null; }
}

if (!cameras.length) { console.error(`${dumpPath}: no camera found`); process.exit(1); }

// Distinct cameras only: a recording repeats the same layer every frame, and the
// artifact should say what varied rather than carry thousands of copies.
const seen = new Map();
for (const c of cameras) {
  const k = JSON.stringify([c.projection, c.view, c.translate].map((a) => a.map((v) => +v.toPrecision(7))));
  if (!seen.has(k)) seen.set(k, { ...c, count: 0 });
  seen.get(k).count++;
}
const entries = [...seen.values()].sort((a, b) => b.count - a.count);

writeFileSync(out, JSON.stringify({
  source: dumpPath.split('/').pop(),
  observed: cameras.length,
  distinct: entries.length,
  entries,
}, null, 1) + '\n');

console.log(`extract-camera: ${cameras.length} camera setup(s), ${entries.length} distinct`);
if (frusta > cameras.length) {
  console.log(`  NOTE ${frusta} frusta in the dump, ${cameras.length} kept — ${frusta - cameras.length} have no view`);
  console.log('       matrix after them and are NOT in this artifact (the frame head\'s, and every');
  console.log('       effect\'s). Run extract-projection.mjs for those.');
}
for (const e of entries.slice(0, 4)) {
  console.log(`  ${String(e.count).padStart(4)} x  up=(${[e.view[1], e.view[5], e.view[9]].map((v) => v.toFixed(4)).join(', ')})  eye=(${e.translate.map((v) => (-v).toFixed(1)).join(', ')})`);
}
console.log(`  wrote ${out}`);
