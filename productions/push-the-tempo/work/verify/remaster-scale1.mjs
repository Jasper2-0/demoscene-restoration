#!/usr/bin/env node
// remaster-scale1.mjs — does the hi-res remaster leave the 640x480 port byte for byte as it was?
//
//   node productions/push-the-tempo/work/verify/remaster-scale1.mjs           # check against the baseline
//   node productions/push-the-tempo/work/verify/remaster-scale1.mjs --bless   # write the baseline
//
// MODE:       CHECK — exits 1 if any recording's final back buffer at scale 1 differs from the
//             blessed baseline, or a frame is not 640x480; 77 if the baked assets are absent.
// OBSERVABLE: the port page (work/verify/port) run through each listed oracle recording's clock
//             schedule with ?scale=1&pixels=1: SHA-256 of the RGBA bytes of the back buffer
//             after the last frame, read back with readPixels (not a canvas re-encode).
// UNITS:      whole-frame digests; 640x480 RGBA8.
//
// PAIRING AND COVERAGE: one recording per effect on layer "layer" (Bloem g8, EnormBot g30,
//             Greeble f66, IetsMinderBot f95, Spikes f120, Outtro f138), so every filter and
//             pass runs; the count is asserted, so a missing recording cannot pass by omission.
// VALIDATION: REMASTER_SABOTAGE=leak loads the page with ?sabotage=remaster-leak, which
//             renders at 641x481 instead of 640x480 (a remaster that leaks into scale 1); every
//             digest must change (exit 1).
// FALSE FINDING PREVENTED: a remaster that "only adds" while quietly changing the authentic
//             frame.
// LIMITATIONS: says nothing about how the remaster LOOKS at scale > 1; port-all.mjs, not
//             this, says the scale-1 frame is the original's. The remaster here is the render
//             size alone (demo.js: canvas and targets scale; every offset is in texture or
//             clip units); the baseline was blessed on a tree whose port-all passed.
// STATUS:     gate, 2026-11-29 (from wunderbar's).
// EVIDENCE-TEST: push-the-tempo.engine [PROVEN]
// test: remaster-scale1 — evidence for push-the-tempo.engine
import fs from 'node:fs';
import path from 'node:path';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const OUT = fromRepo('productions/push-the-tempo/work/oracle/out');
const BASELINE = fromRepo('productions/push-the-tempo/work/verify/baselines/remaster-scale1.json');
const RECS = ['g8', 'g30', 'f66', 'f95', 'f120', 'f138'];
const bless = process.argv.includes('--bless');
const sab = process.env.REMASTER_SABOTAGE === 'leak' ? '&sabotage=remaster-leak' : '';
if (!fs.existsSync(fromRepo('productions/push-the-tempo/web/assets/manifest.json'))) { console.log('SKIP  baked assets absent (work/tools/bake-assets.mjs)'); process.exit(77); }

const got = {};
for (const r of RECS) {
  const dir = path.join(OUT, r);
  const run = fs.existsSync(path.join(dir, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')) : {};
  const schedule = run.schedule;
  const tl = '';
  const res = await withPage({ root: 'productions/push-the-tempo', path: `/work/verify/port/index.html?schedule=${encodeURIComponent(schedule)}&repeat=4&scale=1&pixels=1${tl}${sab}` }, async ({ page }) => {
    await page.waitForFunction('window.__port !== undefined', { timeout: 600000 });
    return page.evaluate('window.__port');
  });
  if (res.error) { console.log(`FAIL  ${r}: ${res.error}`); process.exit(1); }
  got[r] = { width: res.width, height: res.height, pixelsSha256: res.pixelsSha256 };
}
if (bless) {
  fs.mkdirSync(path.dirname(BASELINE), { recursive: true });
  fs.writeFileSync(BASELINE, `${JSON.stringify({ about: 'SHA-256 of the 640x480 back buffer after each recording\'s schedule at scale 1', recordings: got }, null, 1)}\n`);
  console.log(`blessed ${RECS.length} digests -> ${path.relative(process.cwd(), BASELINE)}`);
  process.exit(0);
}
const want = JSON.parse(fs.readFileSync(BASELINE, 'utf8')).recordings;
let bad = 0;
if (Object.keys(want).length !== RECS.length) { console.log(`FAIL  baseline has ${Object.keys(want).length} recordings, expected ${RECS.length}`); bad++; }
for (const r of RECS) {
  const ok = got[r].width === 640 && got[r].height === 480 && want[r]?.pixelsSha256 === got[r].pixelsSha256;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${r.padEnd(5)} ${got[r].width}x${got[r].height} ${got[r].pixelsSha256.slice(0, 16)}…${ok ? '' : `  baseline ${want[r]?.pixelsSha256?.slice(0, 16)}…`}`);
}
console.log(bad ? `FAIL  ${bad} frame(s) changed at scale 1` : `PASS  scale 1 is byte-identical to the blessed scale-1 port at ${RECS.length} recordings`);
process.exit(bad ? 1 : 0);
