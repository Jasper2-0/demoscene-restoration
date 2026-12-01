#!/usr/bin/env node
// remaster-scale1.mjs — does the hi-res remaster leave the 800x600 port byte for byte as it was?
//
//   node productions/wunderbar/work/verify/remaster-scale1.mjs           # check against the baseline
//   node productions/wunderbar/work/verify/remaster-scale1.mjs --bless   # write the baseline
//
// MODE:       CHECK — exits 1 if any recording's final back buffer at scale 1 differs from the
//             blessed baseline, or a frame is not 800x600; 77 if the baked assets are absent.
// OBSERVABLE: the port page (work/verify/port) run through each listed oracle recording's clock
//             schedule with ?scale=1&pixels=1: SHA-256 of the RGBA bytes of the back buffer
//             after the last frame, read back with readPixels (not a canvas re-encode).
// UNITS:      whole-frame digests; 800x600 RGBA8.
//
// PAIRING AND COVERAGE: eight recordings chosen so that every resolution-sensitive path runs:
//             particles (g5, h5 at 1/60 s), Mosaic (g33, the one remastered rule), Glow + overlay (g45), Plasma (g85),
//             RadialBlur + BlobTunnel (g118), stencil shadows (g128), HierarchyTest (x3).
//             The count is asserted, so a missing recording cannot pass by omission.
// VALIDATION: REMASTER_SABOTAGE=leak loads the page with ?sabotage=remaster-leak, which applies
//             the remaster's Mosaic rule at scale 1 (as if at 1.5); the g33 digest must change (exit 1).
// FALSE FINDING PREVENTED: a remaster that "only adds" while quietly changing the authentic
//             frame — e.g. a resolution-dependent formula that is not an exact identity at
//             scale 1 (1/(1/(1-x)) is not always 1-x in float32).
// LIMITATIONS: says nothing about how the remaster LOOKS at scale > 1; port-all.mjs, not this,
//             says the scale-1 frame is the original's. The baseline was blessed on the tree
//             before the remaster existed (2026-11-29), and is only valid for that renderer.
// STATUS:     gate, 2026-11-29.
// EVIDENCE-TEST: wunderbar.engine [PROVEN]
// test: remaster-scale1 — evidence for wunderbar.engine
import fs from 'node:fs';
import path from 'node:path';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const OUT = fromRepo('productions/wunderbar/work/oracle/out');
const BASELINE = fromRepo('productions/wunderbar/work/verify/baselines/remaster-scale1.json');
const RECS = ['g5', 'g33', 'g45', 'g85', 'g118', 'g128', 'h5', 'x3'];
const bless = process.argv.includes('--bless');
const sab = process.env.REMASTER_SABOTAGE === 'leak' ? '&sabotage=remaster-leak' : '';
if (!fs.existsSync(fromRepo('productions/wunderbar/web/assets/manifest.json'))) { console.log('SKIP  baked assets absent (work/tools/bake-assets.mjs)'); process.exit(77); }

const got = {};
for (const r of RECS) {
  const dir = path.join(OUT, r);
  const run = fs.existsSync(path.join(dir, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')) : {};
  const T = Number(r.replace(/\D/g, ''));
  const schedule = run.schedule ?? `ff=500000,start=${(T - 1) * 1e6},step=100000,hold=${T * 1e6}`;
  const tl = run.timeline ? `&timeline=${encodeURIComponent('/' + path.relative(fromRepo('productions/wunderbar'), fromRepo(run.timeline)).split(path.sep).join('/'))}` : '';
  const res = await withPage({ root: 'productions/wunderbar', path: `/work/verify/port/index.html?schedule=${encodeURIComponent(schedule)}&repeat=4&scale=1&pixels=1${tl}${sab}` }, async ({ page }) => {
    await page.waitForFunction('window.__port !== undefined', { timeout: 600000 });
    return page.evaluate('window.__port');
  });
  if (res.error) { console.log(`FAIL  ${r}: ${res.error}`); process.exit(1); }
  got[r] = { width: res.width, height: res.height, pixelsSha256: res.pixelsSha256 };
}
if (bless) {
  fs.mkdirSync(path.dirname(BASELINE), { recursive: true });
  fs.writeFileSync(BASELINE, `${JSON.stringify({ about: 'SHA-256 of the 800x600 back buffer after each recording\'s schedule, blessed before the remaster existed', recordings: got }, null, 1)}\n`);
  console.log(`blessed ${RECS.length} digests -> ${path.relative(process.cwd(), BASELINE)}`);
  process.exit(0);
}
const want = JSON.parse(fs.readFileSync(BASELINE, 'utf8')).recordings;
let bad = 0;
if (Object.keys(want).length !== RECS.length) { console.log(`FAIL  baseline has ${Object.keys(want).length} recordings, expected ${RECS.length}`); bad++; }
for (const r of RECS) {
  const ok = got[r].width === 800 && got[r].height === 600 && want[r]?.pixelsSha256 === got[r].pixelsSha256;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${r.padEnd(5)} ${got[r].width}x${got[r].height} ${got[r].pixelsSha256.slice(0, 16)}…${ok ? '' : `  baseline ${want[r]?.pixelsSha256?.slice(0, 16)}…`}`);
}
console.log(bad ? `FAIL  ${bad} frame(s) changed at scale 1` : `PASS  scale 1 is byte-identical to the pre-remaster port at ${RECS.length} recordings`);
process.exit(bad ? 1 : 0);
