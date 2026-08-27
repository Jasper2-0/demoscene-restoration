#!/usr/bin/env node
// align-capture.mjs — find the offset between the reference capture and the
// show clock, by cross-correlating audio.
//
//   node productions/state-of-mind/work/tools/align-capture.mjs
//   node .../align-capture.mjs --windows=10,40,80,120,160,200
//
// WHY THIS IS MEASURED AND NOT EYEBALLED. Every inspector comparison pairs one
// of our frames with one frame of the capture, so a 40 ms error pairs our
// frame with the capture's NEXT one and every score drops for a reason that
// has nothing to do with the renderer. At 25 Hz one frame is 40 ms, so the
// alignment has to be good to well under that to be worth anything.
//
// THE REFERENCE IS EXACT, which is unusual and worth exploiting: the demo's
// soundtrack is mind.mp3 carried inside mind.dat, so we are not correlating
// against a re-encode of a re-encode -- we have the bytes the show is timed
// to. The capture's audio is a YouTube re-encode of that same track.
//
// METHOD. Decode both to mono 8 kHz, take a short-term ENERGY ENVELOPE at
// 100 Hz (10 ms per bin), and correlate the envelopes rather than the
// waveforms. Envelopes survive lossy re-encoding, level differences and phase
// inversion; raw waveform correlation does not. Several independent windows
// are measured across the show so DRIFT shows up as a trend rather than
// hiding inside one average -- nowhere's capture drifts -53.5 us/s and skips
// 70 ms mid-show, and only per-window measurement made that visible.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const repo = join(base, '..', '..');
const argv = process.argv.slice(2);
const arg = (k, d) => (argv.find((a) => a.startsWith(`--${k}=`)) ?? `=${d}`).split('=')[1];

const prod = JSON.parse(readFileSync(join(base, 'prod.json'), 'utf8'));
const cap = prod.captures?.[0];
if (!cap) { console.error('no captures[] entry in prod.json'); process.exit(2); }
const capFile = join(repo, cap.path);
if (!existsSync(capFile)) {
  console.error(`capture missing: ${cap.path}\n  run: node tools/fetch/capture.mjs state-of-mind`);
  process.exit(77);
}

// The show's own soundtrack, straight out of the pack.
const datPath = join(base, 'work', 'src', 'w32', 'mind.dat');
const { parseDat } = await import(join(base, 'web', 'js', 'dat.js'));
const mp3 = parseDat(new Uint8Array(readFileSync(datPath))).get('mind.mp3');
const refMp3 = '/tmp/som-align-ref.mp3';
writeFileSync(refMp3, Buffer.from(mp3));

const SR = 8000, BIN = 80;                 // 8 kHz, 10 ms bins -> 100 Hz envelope

function envelope(file) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file,
    '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'],
  { maxBuffer: 1 << 30 });
  const s = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
  const n = Math.floor(s.length / BIN);
  const env = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let k = 0; k < BIN; k++) { const v = s[i * BIN + k]; acc += v * v; }
    // sqrt of mean power: an amplitude envelope, which correlates far better
    // across a lossy re-encode than raw power does.
    env[i] = Math.sqrt(acc / BIN);
  }
  return env;
}

// Pearson correlation of a window of `a` against `b` shifted by `lag` bins.
function corrAt(a, b, aStart, len, lag) {
  let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, n = 0;
  for (let i = 0; i < len; i++) {
    const j = aStart + i + lag;
    if (j < 0 || j >= b.length || aStart + i >= a.length) continue;
    const x = a[aStart + i], y = b[j];
    sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y; n++;
  }
  if (n < len / 2) return -2;
  const cov = sab / n - (sa / n) * (sb / n);
  const va = saa / n - (sa / n) ** 2, vb = sbb / n - (sb / n) ** 2;
  return cov / Math.sqrt(Math.max(1e-9, va * vb));
}

console.log('decoding …');
const ref = envelope(refMp3);              // the show clock
const capEnv = envelope(capFile);          // the capture clock
console.log(`reference ${(ref.length / 100).toFixed(2)} s, capture ${(capEnv.length / 100).toFixed(2)} s`);

// Coarse pass over the whole capture, then a fine pass around the winner.
const WIN = 20 * 100;                      // 20 s windows
const windows = String(arg('windows', '20,50,80,110,140,170,195')).split(',').map(Number);
const MAXLAG = 30 * 100;                   // +/- 30 s

const rows = [];
for (const t of windows) {
  const aStart = Math.round(t * 100);
  if (aStart + WIN > ref.length) continue;
  let best = -2, bestLag = 0;
  for (let lag = -MAXLAG; lag <= MAXLAG; lag += 10) {     // 100 ms coarse
    const c = corrAt(ref, capEnv, aStart, WIN, lag);
    if (c > best) { best = c; bestLag = lag; }
  }
  for (let lag = bestLag - 12; lag <= bestLag + 12; lag++) {   // 10 ms fine
    const c = corrAt(ref, capEnv, aStart, WIN, lag);
    if (c > best) { best = c; bestLag = lag; }
  }
  // show t maps to capture (t + lag/100)
  rows.push({ t, lagMs: bestLag * 10, r: best });
  console.log(`show ${String(t).padStart(4)} s -> capture +${(bestLag * 10 / 1000).toFixed(3)} s   r=${best.toFixed(4)}`);
}

if (!rows.length) { console.error('no usable windows'); process.exit(1); }
const good = rows.filter((r) => r.r > 0.5);
console.log(`\n${good.length}/${rows.length} windows correlated above r=0.5`);
if (good.length < 2) {
  console.error('alignment NOT established — too few windows agree.');
  console.error('A capture that will not correlate is usually a different edit,');
  console.error('a different release, or has an intro/outro card. Check by eye.');
  process.exit(1);
}
const lags = good.map((r) => r.lagMs).sort((a, b) => a - b);
const median = lags[lags.length >> 1];
const spread = lags[lags.length - 1] - lags[0];
console.log(`median offset ${median} ms, spread ${spread} ms across ${good.length} windows`);

// A spread is only alarming if it is NOISE. Fit a line: a steady slope is a
// clock-RATE difference between the encode and the show, which is predictable
// and can be compensated; scatter with no slope is measurement noise; a step
// is a dropped/duplicated span and needs a piecewise map. Reporting the fit
// rather than just the spread is what tells the three apart.
if (good.length >= 3) {
  const n = good.length;
  const mx = good.reduce((a, r) => a + r.t, 0) / n;
  const my = good.reduce((a, r) => a + r.lagMs, 0) / n;
  let sxy = 0, sxx = 0, ssTot = 0;
  for (const r of good) { sxy += (r.t - mx) * (r.lagMs - my); sxx += (r.t - mx) ** 2; ssTot += (r.lagMs - my) ** 2; }
  const slope = sxx > 0 ? sxy / sxx : 0;          // ms of lag per second of show
  const intercept = my - slope * mx;
  let ssRes = 0;
  for (const r of good) { const pred = intercept + slope * r.t; ssRes += (r.lagMs - pred) ** 2; }
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
  console.log(`linear fit: lag(t) = ${intercept.toFixed(1)} + ${slope.toFixed(4)}*t ms  (R^2 ${r2.toFixed(3)})`);
  const endDrift = slope * 219;
  console.log(`  drift across the 219 s show: ${endDrift.toFixed(0)} ms (${(slope * 1000).toFixed(1)} us/s)`);
  if (r2 > 0.9 && Math.abs(endDrift) > 40) {
    console.log('  R^2 is high and the drift exceeds one 25 Hz frame, so this is a');
    console.log('  RATE difference, not noise. A single offset is good near the');
    console.log('  middle and off by half the drift at each end.');
  } else if (r2 < 0.5) {
    console.log('  R^2 is low: the residual is scatter, not drift. The spread is');
    console.log('  measurement noise and the median is the best single answer.');
  }
}
if (spread > 100) {
  console.log('SPREAD > 100 ms: check for a STEP (a dropped span) rather than drift.');
}
console.log(`\nset in prod.json:  "alignmentOffsetMs": ${median}`);
