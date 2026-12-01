#!/usr/bin/env node
// EVIDENCE-TEST: contour.show [PROVEN]
// frames-vs-oracle.mjs — do the port's pixels look like the original's, frame by frame?
//
//   node productions/contour/work/verify/frames-vs-oracle.mjs [run] [--frames=a-b] [--out=dir] [--d3d]
//
// PURPOSE / INVOCATION: the page (?inspect=1, headless Chrome via tools/harness) steps one show along
//             the oracle run's own per-frame clock (trace.log TICK lines, as plan-vs-oracle.mjs does),
//             drawing every frame, and reads back each frame the oracle grabbed
//             (frames/frame-NNNNN.raw: the original's 640x480 RGB565 front buffer after Flip N).
//             The port's RGB8 is reduced to 565 by rounding (r*31/255, g*63/255) and compared.
// MODE:       CHECK — prints per frame the share of pixels identical in 565 and within 1 and 4 steps
//             (of 5/6-bit units, largest channel) and the mean; exit 1 if any frame is under
//             prod.json verify.noise.frameMinWithin4 or the show-wide means under meanWithin4 /
//             meanWithin1 (MEASURED values and their provenance are in prod.json). --report: exit 0.
// OBSERVABLE: the oracle's grabs (Wine 8.0 wined3d → Mesa llvmpipe, 16-bit 565 back buffer) and the
//             port's WebGL2 canvas (RGBA8, minid3d7).
// UNITS:      pixels; 565 steps.
// PAIRING AND COVERAGE: oracle frame N ↔ the port's N-th step, drawn with ?wine: as the oracle's Wine
//             draws (no D3D texture wrapping, which the page implements and Wine does not). --out writes port-NNNNN.ppm and
//             oracle-NNNNN.ppm for a human to look at.
// FALSE FINDING PREVENTED: equal Direct3D calls (plan-vs-oracle) over a backend that draws them
//             differently — the D3D6→D3D7 translation, blending, depth, texture filtering.
// LIMITATIONS: rasterisers differ (llvmpipe vs the browser's GL): edges and filtering legitimately
//             move pixels by a step; the original rendered and blended at 16 bits, the port at 8.
// VALIDATION: FRAMES_SABOTAGE=zclip loads the page with ?sabotage=zclip, which undoes the D3D6
//             VIEWPORT2 clip-volume fix (backend-gl.js SetTransform): frame 26's light blades are cut
//             off again (86.7% within 4 steps) and the check must fail.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withPage } from '../../../../tools/harness/index.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const args = process.argv.slice(2);
const run = args.find((a) => !a.startsWith('--')) ?? 'dense100';
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const DIR = path.join(PROD, 'work', 'oracle', 'out', run);
if (!fs.existsSync(path.join(DIR, 'trace.log'))) { console.log(`SKIP  no oracle run ${DIR}`); process.exit(77); }
const trace = fs.readFileSync(path.join(DIR, 'trace.log'), 'latin1').split('\n');
const clocks = [0]; let pass = false, flip = false;
for (const l of trace) { const m = l.match(/\[ctwinmm\] \w+ TICK flip frame=(\d+) playUs=(\d+)/); if (m) { flip = true; clocks[Number(m[1])] = Number(m[2]); } else if (!flip && /TICK pass/.test(l)) pass = true; }
const grabs = fs.readdirSync(path.join(DIR, 'frames')).map((f) => f.match(/^frame-(\d+)\.raw$/)).filter(Boolean).map((m) => Number(m[1])).sort((a, b) => a - b);
const [fa, fb] = (opt('frames', '') || `${grabs[0]}-${grabs.at(-1)}`).split('-').map(Number);
const want = grabs.filter((f) => f >= fa && f <= (fb ?? fa));
const upTo = Math.min(clocks.length, want.at(-1));
const out = opt('out', '');
const NOISE = JSON.parse(fs.readFileSync(path.join(PROD, 'prod.json'), 'utf8')).verify.noise;
// --d3d draws as Direct3D does (texture wrapping on: the page's default) instead of as Wine does
const query = (args.includes('--d3d') ? 'inspect=1' : 'inspect=1&wine') + (process.env.FRAMES_SABOTAGE ? `&sabotage=${process.env.FRAMES_SABOTAGE}` : '');
const res = await withPage({ root: 'productions/contour/web', path: '/index.html', query, width: 640, height: 480 }, async ({ page }) => {
  await page.waitForFunction('window.__contourReady === true && !!window.__demo', { timeout: 60000 });
  return page.evaluate((c, p, w) => window.__demo.renderSeries(c, p, w), clocks.slice(0, upTo), pass, want);
});
if (res.missing.length) console.log(`not ported: ${res.missing.join(', ')}`);
let sum4 = 0, sum1 = 0, cnt = 0; const under = [];
const ppm = (file, rgb) => fs.writeFileSync(file, Buffer.concat([Buffer.from('P6 640 480 255\n'), Buffer.from(rgb)]));
for (const n of want) {
  if (!res.frames[n]) continue;
  const port = Buffer.from(res.frames[n], 'base64');
  const raw = fs.readFileSync(path.join(DIR, 'frames', `frame-${String(n).padStart(5, '0')}.raw`));
  let same = 0, w1 = 0, w4 = 0, sum = 0; const N = 640 * 480; const orgb = out ? new Uint8Array(N * 3) : null;
  for (let i = 0; i < N; i++) {
    const v = raw.readUInt16LE(i * 2); const or = v >> 11, og = (v >> 5) & 63, ob = v & 31;
    const pr = Math.round(port[i * 3] * 31 / 255), pg = Math.round(port[i * 3 + 1] * 63 / 255), pb = Math.round(port[i * 3 + 2] * 31 / 255);
    const d = Math.max(Math.abs(or - pr), Math.abs(og - pg) / 2, Math.abs(ob - pb));
    if (d === 0) same++; if (d <= 1) w1++; if (d <= 4) w4++; sum += d;
    if (orgb) { orgb[i * 3] = (or * 255 / 31) | 0; orgb[i * 3 + 1] = (og * 255 / 63) | 0; orgb[i * 3 + 2] = (ob * 255 / 31) | 0; }
  }
  if (out) { fs.mkdirSync(out, { recursive: true }); ppm(path.join(out, `port-${n}.ppm`), port); ppm(path.join(out, `oracle-${n}.ppm`), orgb); }
  cnt++; sum4 += w4 / N; sum1 += w1 / N; if (w4 / N < NOISE.frameMinWithin4) under.push(n);
  console.log(`frame ${n} (playUs ${clocks[n - 1] ?? '?'}): identical ${(100 * same / N).toFixed(1)}%  ≤1 step ${(100 * w1 / N).toFixed(1)}%  ≤4 steps ${(100 * w4 / N).toFixed(1)}%  mean ${(sum / N).toFixed(2)}`);
}
const m4 = sum4 / cnt, m1 = sum1 / cnt;
const ok = cnt > 0 && !under.length && m4 >= NOISE.meanWithin4 && m1 >= NOISE.meanWithin1;
console.log(`${ok ? 'PASS' : 'FAIL'}  ${cnt} frames: mean within 4 steps ${(100 * m4).toFixed(2)}% (≥ ${100 * NOISE.meanWithin4}), within 1 ${(100 * m1).toFixed(2)}% (≥ ${100 * NOISE.meanWithin1}); frames under ${100 * NOISE.frameMinWithin4}% within 4: ${under.length ? under.join(', ') : 'none'}`);
if (!ok && !args.includes('--report')) process.exit(1);
