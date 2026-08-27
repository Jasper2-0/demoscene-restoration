#!/usr/bin/env node
// extract-lighting.mjs — the lighting the engine sets, which +opengl cannot show.
//
//   node extract-lighting.mjs <apitrace-dump.txt> --out lighting.json
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: per layer, the material diffuse, whether GL_LIGHTING is enabled, the
//             shade model, and every light's position, diffuse and attenuation.
// UNITS:      colour components in 0..1; positions in world units (see below).
//
// apitrace, NOT +opengl, and for the same reason as the camera: `glMaterialfv` and
// `glLightfv` take their values through a POINTER, which Wine's channel prints as a
// hex address. The port ran every scene UNLIT for the whole campaign and no recording
// it had could show otherwise; a viewer reported it as "the 3d object is completely
// unlit while in the original it is lit".
//
// POSITIONS ARE WORLD COORDINATES HERE. `glLightfv(GL_POSITION)` is transformed by the
// modelview at call time, and this engine leaves modelview identity and puts the view
// on GL_PROJECTION — so what the recording carries is the light's world position,
// directly comparable with the omni node's own.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dumpPath = args[0];
const out = args[args.indexOf('--out') + 1];
if (!dumpPath || !args.includes('--out')) {
  console.error('usage: extract-lighting.mjs <apitrace-dump.txt> --out <lighting.json>');
  process.exit(2);
}

const vals = (line) => (line.match(/\{([^}]*)\}/)?.[1] ?? '')
  .split(',').map((x) => Number(x.trim())).filter((x) => Number.isFinite(x));
const one = (line) => Number(line.match(/param = ([-\d.e+]+)/)?.[1]);

const layers = [];
let cur = null;
for (const line of readFileSync(dumpPath, 'utf8').split('\n')) {
  if (line.includes('glMaterialfv')) {
    if (cur) layers.push(cur);
    cur = { materialDiffuse: vals(line), lighting: null, shadeModel: null, lights: [] };
    continue;
  }
  if (!cur) continue;
  if (line.includes('glEnable(cap = GL_LIGHTING)')) { cur.lighting = true; continue; }
  if (line.includes('glDisable(cap = GL_LIGHTING)')) { cur.lighting = false; continue; }
  const sm = line.match(/glShadeModel\(mode = (GL_\w+)\)/);
  if (sm) { cur.shadeModel = sm[1]; continue; }
  const lm = line.match(/glLight(?:fv|f)\(light = GL_LIGHT(\d+), pname = (GL_\w+), param[s]? = (.+)\)/);
  if (lm) {
    const i = Number(lm[1]);
    cur.lights[i] ??= { index: i };
    if (lm[2] === 'GL_POSITION') cur.lights[i].position = vals(line);
    else if (lm[2] === 'GL_DIFFUSE') cur.lights[i].diffuse = vals(line);
    else cur.lights[i][lm[2]] = one(line);
  }
}
if (cur) layers.push(cur);
if (!layers.length) { console.error(`${dumpPath}: no lighting found`); process.exit(1); }

// Distinct layer states only; a recording repeats the same frame.
const seen = new Map();
for (const l of layers) {
  const k = JSON.stringify(l);
  if (!seen.has(k)) seen.set(k, { ...l, count: 0 });
  seen.get(k).count++;
}
const entries = [...seen.values()].sort((a, b) => b.count - a.count);

writeFileSync(out, JSON.stringify({
  source: dumpPath.split('/').pop(),
  observed: layers.length,
  distinct: entries.length,
  litLayers: layers.filter((l) => l.lighting).length,
  entries,
}, null, 1) + '\n');

console.log(`extract-lighting: ${layers.length} layer state(s), ${entries.length} distinct, ${layers.filter((l) => l.lighting).length} lit`);
for (const e of entries.slice(0, 5)) {
  const L = e.lights.filter(Boolean);
  console.log(`  ${String(e.count).padStart(4)} x  lighting=${e.lighting} shade=${e.shadeModel} diffuse=${JSON.stringify(e.materialDiffuse)} lights=${L.length}`
    + (L.length ? ` pos=${JSON.stringify(L[0].position)}` : ''));
}
console.log(`  wrote ${out}`);
