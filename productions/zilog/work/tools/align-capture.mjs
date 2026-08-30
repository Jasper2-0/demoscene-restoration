#!/usr/bin/env node
// Where does the reference capture sit against our own soundtrack?
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/tools/align-capture.mjs [--windows=20,50,80,...]
// MODE        REPORT — prints per-window lags, a median and a line fit, and
//             exits 0 whatever they say. It WRITES NOTHING: a human puts the
//             number in prod.json, because pinning an alignment is a decision.
//             Exits 1 only when alignment cannot be ESTABLISHED (fewer than two
//             windows correlate), and 77 when an input is missing.
// OBSERVABLE  Pearson correlation between short-term ENERGY ENVELOPES of the
//             capture's audio and of our own rendered module, at 100 Hz.
// UNITS       milliseconds of lag, positive meaning the capture runs LATE
//             relative to our render. Never seconds, never frames.
//
// WHY ENVELOPES AND NOT WAVEFORMS. Envelopes survive lossy re-encoding, level
// differences and phase inversion; raw waveform correlation does not. Same
// method as productions/state-of-mind/work/tools/align-capture.mjs, and our
// side is EXACT here too: the module is rendered by the replayer the port
// ships, not re-encoded from anything.
//
// WHY SEVERAL WINDOWS. One global peak is not a measurement. planet-potion's
// capalign.mjs records a case where the best lag beat its runner-up by 0.04
// over 3,143 candidates and was wrong by two seconds. Independent windows turn
// drift into a visible trend instead of hiding it inside an average.
//
// LIMITATIONS  measures AUDIO alignment. ADAPTER.md is explicit that audio and
//             VISUAL alignment are different measurements; an engine that starts
//             its sound and its frame clock at different instants needs both.
//             This reports the first only.
// STATUS      active
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..', '..', '..');
const prod = JSON.parse(readFileSync(resolve(repo, 'productions/zilog/prod.json'), 'utf8'));
const capture = resolve(repo, prod.captures?.[0]?.path ?? '');
const modulePath = resolve(repo, 'productions/zilog/work/unpacked/data/music/ana.xm');
const SR = 8000, BIN = 80;
const windowsArg = process.argv.find((a) => a.startsWith('--windows='));
const WINDOWS = (windowsArg ? windowsArg.slice(10).split(',') : '20,50,80,110,140,170'.split(','))
  .map(Number);

if (!existsSync(capture)) {
  console.log('skip: no capture — node tools/fetch/capture.mjs zilog'); process.exit(77);
}
if (!existsSync(modulePath)) {
  console.log('skip: no module — node productions/zilog/work/unpack.mjs'); process.exit(77);
}

const refPcm = execFileSync('ffmpeg',
  ['-v', 'error', '-i', capture, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'],
  { maxBuffer: 1 << 30 });
const oursPcm = execFileSync('node',
  [resolve(repo, 'tools/render-xm-pcm.mjs'), modulePath, '/dev/stdout', '215', String(SR)],
  { maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'ignore'] });

const envelope = (buf) => {
  const n = Math.floor(buf.length / 2 / BIN);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    let sum = 0;
    for (let j = 0; j < BIN; j += 1) {
      const v = buf.readInt16LE((i * BIN + j) * 2);
      sum += v * v;
    }
    out[i] = Math.sqrt(sum / BIN);
  }
  return out;
};
const ref = envelope(refPcm);
const ours = envelope(oursPcm);
console.log(`  capture ${(ref.length / 100).toFixed(1)}s, ours ${(ours.length / 100).toFixed(1)}s, 10 ms bins`);

const SPAN = 20 * 100;
const corrAt = (startBin, lagBins) => {
  let ma = 0, mb = 0;
  for (let i = 0; i < SPAN; i += 1) {
    const a = ours[startBin + i], b = ref[startBin + i + lagBins];
    if (a === undefined || b === undefined) return null;
    ma += a; mb += b;
  }
  ma /= SPAN; mb /= SPAN;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < SPAN; i += 1) {
    const x = ours[startBin + i] - ma, y = ref[startBin + i + lagBins] - mb;
    num += x * y; da += x * x; db += y * y;
  }
  return (da && db) ? num / Math.sqrt(da * db) : null;
};

const results = [];
for (const at of WINDOWS) {
  const start = at * 100;
  let best = { r: -2, lag: 0 };
  for (let lag = -3000; lag <= 3000; lag += 10) {
    const r = corrAt(start, lag);
    if (r !== null && r > best.r) best = { r, lag };
  }
  for (let lag = best.lag - 12; lag <= best.lag + 12; lag += 1) {
    const r = corrAt(start, lag);
    if (r !== null && r > best.r) best = { r, lag };
  }
  const ms = best.lag * 10;
  results.push({ at, r: best.r, ms });
  console.log(`  window ${String(at).padStart(4)}s   r ${best.r.toFixed(4)}   lag ${String(ms).padStart(7)} ms`);
}

const good = results.filter((x) => x.r > 0.5);
if (good.length < 2) {
  console.error(`\nFAIL  alignment NOT established: ${good.length} window(s) above r 0.5.`);
  console.error('      A capture of a different production, or a different cut, looks exactly like this.');
  process.exit(1);
}
const lags = good.map((x) => x.ms).sort((a, b) => a - b);
const median = lags[Math.floor(lags.length / 2)];
const spread = lags[lags.length - 1] - lags[0];
const mx = good.reduce((s, x) => s + x.at, 0) / good.length;
const my = good.reduce((s, x) => s + x.ms, 0) / good.length;
let sxy = 0, sxx = 0;
for (const x of good) { sxy += (x.at - mx) * (x.ms - my); sxx += (x.at - mx) ** 2; }
const slope = sxx ? sxy / sxx : 0;
let tot = 0, res = 0;
for (const x of good) {
  const pred = my + slope * (x.at - mx);
  tot += (x.ms - my) ** 2; res += (x.ms - pred) ** 2;
}
console.log(`\n  ${good.length}/${results.length} windows above r 0.5`);
console.log(`  median lag ${median} ms, spread ${spread} ms`);
console.log(`  drift ${slope.toFixed(4)} ms/s, R² ${(tot ? 1 - res / tot : 1).toFixed(3)}`);
console.log(`\n  set in prod.json:  "alignmentOffsetMs": ${median}`);
