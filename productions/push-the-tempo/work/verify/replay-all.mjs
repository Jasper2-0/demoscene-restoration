#!/usr/bin/env node
// replay-all.mjs — does the shared WebGL2 layer reproduce every recorded frame of the original?
//
//   node productions/push-the-tempo/work/verify/replay-all.mjs
//
// MODE:       CHECK — exits 1 if any recording replays above the thresholds, or a replay
//             throws or leaves a GL error or a device warning.
// OBSERVABLE: replay-frame.mjs's output for every oracle recording with a frame.json and a
//             wbframe.bin: the original's own Direct3D 9 calls, constants, vertex bytes and
//             textures, executed through web/js/d3d/{bytecode,device}.js (vendored from
//             shared/d3d9), against the recorded frame's OWN back buffer (read back by
//             ptthook before Present — not a later screenshot, which shows a different
//             frame because this show integrates per frame).
// UNITS:      mean |diff| in 8-bit levels over the 640x480 window; share of pixels whose
//             largest channel differs by more than 8.
//
// THRESHOLDS ARE MEASURED: on 2026-11-29, 34 recordings (1 s … 141.5 s, every part) replayed
//             at mean 0.03 – 0.66 levels (Bloem, Outtro), 0.93 – 1.97 (EnormBot, Greeble,
//             IetsMinderBot) and 2.12 – 2.54 (Spikes), all but one at ≤ 0.22 % of pixels off
//             by more than 8. Two device-level floors set the limits, 2.6 levels and 7.0 %:
//             * Spikes' RadialBlur (f111 2.536, f120 2.511): eight half-weight passes
//               requantised to 8 bits in four ping-pong targets;
//             * IetsMinderBot's Mosaic while active (f104: 6.83 % over 8, mean 1.97): point-
//               sampled lookups at scaled coordinates land on texel boundaries, where
//               llvmpipe and Chrome round to different texels — a cell-grid of whole-texel
//               differences.
//             In all three the PORT's picture equals this replay's to the printed digit
//             (port-vs-oracle), so neither is the port's. EnormBot's excess (≤ 1.77, max 57)
//             sits on bump-mapped specular sparkle spread by the glow (HYPOTHESIS: texture
//             LOD differences amplified by the specular power).
// PAIRING AND COVERAGE: every recording directory with frame.json and wbframe.bin; the count
//             is printed and zero recordings is a skip (77), not a pass.
// VALIDATION: REPLAY_SABOTAGE=cull swaps the two culling directions inside the replay; the
//             run must exit 1.
// FALSE FINDING PREVENTED: a device-layer regression hiding behind the port's own
//             comparisons — port-vs-oracle measures port+device against the original, and a
//             device bug there reads as an effect bug.
// LIMITATIONS: recordings are local (gitignored) — on a fresh clone this skips. Pixels only;
//             depth and stencil are not read back.
// STATUS:     gate, 2026-11-29.
// EVIDENCE-TEST: repository.d3d9-layer [PROVEN]
// test: replay-all — evidence for repository.d3d9-layer
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const MEAN = 2.6; const SHARE = 7.0;
const recs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, 'frame.json')) && fs.existsSync(path.join(OUT, d, 'wbframe.bin'))).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1))) : [];
if (!recs.length) { console.error('SKIP  no oracle recordings'); process.exit(77); }
let failed = 0;
for (const r of recs) {
  const p = spawnSync('node', [path.join(HERE, 'replay-frame.mjs'), path.join(OUT, r)], { encoding: 'utf8', env: process.env });
  const out = `${p.stdout}${p.stderr}`;
  const m = out.match(/mean \|diff\| ([\d.]+) levels, ([\d.]+)% of pixels differ by more than 8, max (\d+)/);
  const warn = out.match(/(\d+) warning\(s\)/);
  const gl = out.match(/GL error (\d+)/);
  const ok = p.status === 0 && m && Number(m[1]) <= MEAN && Number(m[2]) <= SHARE && warn && warn[1] === '0' && gl && gl[1] === '0';
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${r.padEnd(8)} ${m ? `mean ${m[1]}, ${m[2]}%, max ${m[3]}` : out.trim().split('\n').pop()}${warn && warn[1] !== '0' ? `, ${warn[1]} warning(s)` : ''}`);
}
console.log(failed ? `FAIL  ${failed} of ${recs.length} recordings` : `PASS  ${recs.length} recorded frames replay within ${MEAN} levels / ${SHARE}%`);
process.exit(failed ? 1 : 0);
