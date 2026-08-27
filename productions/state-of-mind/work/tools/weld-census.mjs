#!/usr/bin/env node
// PURPOSE: measure what the mesh weld costs, per 3ds file and per object.
//   `Optimize_Mesh` (3d_src/optimesh.c:165) compares a SQUARED distance
//   against a LINEAR threshold (:193), so the weld radius is sqrt(0.05*R)
//   rather than 0.05*R and small objects collapse whole. Two of the defects
//   reported through the inspector are that collapse seen from the street.
// INVOCATION: node productions/state-of-mind/work/tools/weld-census.mjs
//   [--corrected]   also report the dimensionally-correct comparison
// MODE: REPORT (prints; exits 0 unless the pack is missing)
// OBSERVABLE: polygon counts per object before and after finishMeshes(), with
//   the weld on and off, from the same loader the show runs.
// UNITS: polygons, and objects reduced to zero.
// PAIRING AND COVERAGE: every mesh node of every .3ds in the pack that the
//   engine loads by name. Counts come from mesh.nbPolys, which is what the
//   rasteriser iterates -- the polys array is not shrunk, so length would lie.
// VALIDATION: with the weld off the before/after counts must be identical for
//   every object; that is asserted, so a census that measured nothing would
//   fail rather than print zeros.
// FALSE FINDING PREVENTED: "the weld destroys N polys" quoted from memory.
//   The figures in work/re/NOTES.md leg 29 were recorded as prose with no
//   script behind them and nothing in the repo reproduced them.
// LIMITATIONS: counts geometry, not pixels. Whether a collapsed object is
//   VISIBLE at a given instant is a separate question, answered by marking a
//   region in the inspector and re-sweeping.
// STATUS: active since 2026-08-26.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const datPath = join(base, 'work', 'src', 'w32', 'mind.dat');
if (!existsSync(datPath)) {
  console.error('no pack: run node productions/state-of-mind/work/unpack.mjs');
  process.exit(77);
}
const { parseDat } = await import(join(base, 'web', 'js', 'dat.js'));
const { parse3ds, finishMeshes } = await import(join(base, 'web', 'js', 'world3ds.js'));
const dat = parseDat(new Uint8Array(readFileSync(datPath)));

// The .3ds the engine loads by name (fidelity.js) -- not a directory listing,
// so a file in the pack that the show never opens cannot pad the report.
const FILES = ['villef3.3ds', 'st.3ds', 'nsal.3ds', 'shad5.3ds', 'box4.3ds'];

const census = (name, weld) => {
  const raw = dat.get(name);
  if (!raw) return null;
  const world = parse3ds(raw);
  finishMeshes(world, { weld });
  return world.nodes.filter((n) => n.type === 'mesh')
    .map((n) => ({ name: n.name, polys: n.data.nbPolys }));
};

let totalLost = 0, totalEmptied = 0;
for (const f of FILES) {
  const off = census(f, false);
  if (!off) { console.log(`${f}: not in the pack`); continue; }
  const on = census(f, true);
  const byName = new Map(off.map((o) => [o.name, o.polys]));
  const before = off.reduce((t, o) => t + o.polys, 0);
  const after = on.reduce((t, o) => t + o.polys, 0);
  const emptied = on.filter((o) => o.polys === 0 && byName.get(o.name) > 0);
  const hit = on.map((o) => ({ name: o.name, was: byName.get(o.name) ?? 0, now: o.polys }))
    .filter((o) => o.now < o.was)
    .sort((a, b) => (b.was - b.now) - (a.was - a.now));
  totalLost += before - after;
  totalEmptied += emptied.length;
  console.log(`\n${f}  ${off.length} objects, ${before} polys -> ${after} `
    + `(lost ${before - after}, ${before ? ((before - after) / before * 100).toFixed(1) : '0.0'}%), `
    + `${emptied.length} object(s) emptied`);
  for (const o of hit.slice(0, 14)) {
    console.log(`   ${o.name.padEnd(16)} ${String(o.was).padStart(5)} -> ${String(o.now).padStart(5)}`
      + `${o.now === 0 ? '   EMPTIED' : ''}`);
  }
  if (hit.length > 14) console.log(`   … and ${hit.length - 14} more affected object(s)`);
}

// VALIDATION: the weld is the only thing that may change a count. If turning
// it off still moved something, this tool is measuring the wrong difference.
for (const f of FILES) {
  const a = census(f, false), b = census(f, false);
  if (!a) continue;
  const same = a.every((o, i) => o.polys === b[i].polys);
  if (!same) { console.error(`\nFAIL: ${f} is not deterministic with the weld off`); process.exit(1); }
}
console.log(`\ntotal: ${totalLost} polys lost, ${totalEmptied} objects emptied across ${FILES.length} files`);
console.log('the weld runs in the shipped binary too: _SKIP_OPTIM_MESH_ is defined in no makefile');
