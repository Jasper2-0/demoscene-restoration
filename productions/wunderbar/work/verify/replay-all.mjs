#!/usr/bin/env node
// replay-all.mjs — does the WebGL2 layer reproduce every recorded frame of the original?
//
//   node productions/wunderbar/work/verify/replay-all.mjs
//
// MODE:       CHECK — exits 1 if any recording replays above the thresholds, or a replay
//             throws or leaves a GL error or a device warning.
// OBSERVABLE: replay-frame.mjs's output for every oracle recording with a frame.json: the
//             original's own Direct3D 9 calls, constants, vertex bytes and textures,
//             executed through web/js/d3d/{bytecode,device}.js, against the original's
//             screenshot of the same frame.
// UNITS:      mean |diff| in 8-bit levels over the 800x600 window; share of pixels whose
//             largest channel differs by more than 8.
//
// THRESHOLDS ARE MEASURED, NOT CHOSEN: on 2026-11-28 the 15 recordings (5 s … 152 s)
//             replayed at mean 0.08 – 1.76 levels and 0.00 – 0.27 % of pixels; the limits
//             are 2.5 levels and 0.5 %. The rest is two rasterisers (llvmpipe under Wine vs
//             Chrome's WebGL) rounding differently through up to twelve 8-bit passes.
// PAIRING AND COVERAGE: every recording directory with a frame.json; the count is printed
//             and zero recordings is a skip (77), not a pass.
// VALIDATION: REPLAY_SABOTAGE=cull swaps the two culling directions inside the replay;
//             the run must exit 1.
// FALSE FINDING PREVENTED: a device-layer regression hiding behind the port's own
//             comparisons — port-vs-oracle measures port+device against the original, and a
//             device bug there reads as an effect bug.
// LIMITATIONS: recordings are local (gitignored) — on a fresh clone this skips. Pixels only;
//             depth and stencil are not read back.
// STATUS:     gate, 2026-11-28.
// EVIDENCE-TEST: repository.d3d9-layer [PROVEN]
// test: replay-all — evidence for repository.d3d9-layer
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const MEAN = 2.5; const SHARE = 0.5;
const recs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, 'frame.json')) && fs.readdirSync(path.join(OUT, d)).some((f) => /^shot-\d+\.png$/.test(f))).sort() : [];
if (!recs.length) { console.error('SKIP  no oracle recordings'); process.exit(77); }
let failed = 0;
for (const r of recs) {
  const p = spawnSync('node', [path.join(HERE, 'replay-frame.mjs'), path.join(OUT, r)], { encoding: 'utf8', env: process.env });
  const out = `${p.stdout}${p.stderr}`;
  const m = out.match(/mean \|diff\| ([\d.]+) levels, ([\d.]+)% of pixels/);
  const warn = out.match(/(\d+) warning\(s\)/);
  const gl = out.match(/GL error (\d+)/);
  const ok = p.status === 0 && m && Number(m[1]) <= MEAN && Number(m[2]) <= SHARE && warn && warn[1] === '0' && gl && gl[1] === '0';
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${r.padEnd(8)} ${m ? `mean ${m[1]}, ${m[2]}%` : out.trim().split('\n').pop()}${warn && warn[1] !== '0' ? `, ${warn[1]} warning(s)` : ''}`);
}
console.log(failed ? `FAIL  ${failed} of ${recs.length} recordings` : `PASS  ${recs.length} recorded frames replay within ${MEAN} levels / ${SHARE}%`);
process.exit(failed ? 1 : 0);
