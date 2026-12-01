#!/usr/bin/env node
// compare-grabs.mjs — are two oracle runs' grabbed frames the same picture at the same show time?
//
//   node productions/contour/work/tools/compare-grabs.mjs <runA> <runB>
//   node productions/contour/work/tools/compare-grabs.mjs pixA pixB          # names under work/oracle/out/
//
// PURPOSE / INVOCATION: the determinism check for work/oracle/run.sh. Each run's trace.log has one
//             "[ctwinmm] <tid> GRAB frame=N playUs=T … file=…\frame-NNNNN.raw" line per grabbed frame.
//             Grabs are PAIRED BY playUs, not by frame number, so runs with different CT_STEP_US
//             compare at the show times both grabbed (a frame that depends on the step history and
//             not on the show time alone shows up as a difference).
// MODE:       CHECK — exit 1 if any paired grab differs in a byte, or if fewer than 2 pairs exist.
// OBSERVABLE: work/oracle/out/<run>/trace.log GRAB lines and frames/frame-NNNNN.raw (the front buffer
//             after Flip N, rows packed, as ctwinmm wrote it).
// UNITS:      playUs (µs since the first waveOutWrite, ctwinmm's model clock); frame = Flip count.
// PAIRING AND COVERAGE: prints the pairs compared, how many grabs of each run had no partner, and
//             the CONTROL: how many consecutive pairs of run A's grabs differ from each other. A
//             control near zero means the grabs do not change with time (black frames, a held clock,
//             a broken grab), and an "identical" verdict then proves nothing; it is printed, and
//             below half the pairs the check fails.
// VALIDATION: COMPARE_GRABS_SABOTAGE=flip flips one byte of the first paired grab of run B in memory;
//             the check must then fail.
// FALSE FINDING PREVENTED: "the oracle is deterministic" read off equal +ddraw traces — Wine's ddraw
//             channel prints POINTERS for vertices and matrices, so frames 20 ms apart compare equal
//             there (runs detA/detB, 2026-11-30). Pixels carry the values.
// LIMITATIONS: byte equality only, no tolerance and no diff image. Runs are not stamped with the
//             ctwinmm build that made them; compare runs of one build.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error('usage: compare-grabs.mjs <runA> <runB>'); process.exit(2); }
const dirOf = (r) => (fs.existsSync(r) ? r : path.join(OUT, r));

function grabs(run) {
  const dir = dirOf(run); const log = path.join(dir, 'trace.log');
  if (!fs.existsSync(log)) { console.error(`no ${log}`); process.exit(2); }
  const m = new Map();
  for (const [, frame, playUs] of fs.readFileSync(log, 'latin1').matchAll(/\[ctwinmm\] \w+ GRAB frame=(\d+) playUs=(\d+) /g)) {
    const file = path.join(dir, 'frames', `frame-${String(frame).padStart(5, '0')}.raw`);
    if (fs.existsSync(file)) m.set(Number(playUs), { frame: Number(frame), file });
  }
  return m;
}
const A = grabs(a), B = grabs(b);
const times = [...A.keys()].filter((t) => B.has(t)).sort((x, y) => x - y);
const read = (f) => fs.readFileSync(f);
let differ = [];
times.forEach((t, i) => {
  const x = read(A.get(t).file); const y = read(B.get(t).file);
  if (i === 0 && process.env.COMPARE_GRABS_SABOTAGE === 'flip') y[y.length >> 1] ^= 0xff;
  if (!x.equals(y)) differ.push(`playUs ${t} (A frame ${A.get(t).frame}, B frame ${B.get(t).frame})`);
});
const aTimes = [...A.keys()].sort((x, y) => x - y);
let changes = 0; for (let i = 1; i < aTimes.length; i++) if (!read(A.get(aTimes[i]).file).equals(read(A.get(aTimes[i - 1]).file))) changes++;
console.log(`${a} vs ${b}: ${times.length} grabs paired by playUs (${times.length ? `${times[0]}..${times.at(-1)}` : '-'}); unpaired: ${A.size - times.length} in A, ${B.size - times.length} in B`);
console.log(`control: ${changes} of ${Math.max(0, aTimes.length - 1)} consecutive grabs of ${a} differ`);
if (times.length < 2) { console.log('FAIL  fewer than 2 paired grabs'); process.exit(1); }
if (changes * 2 < aTimes.length - 1) { console.log('FAIL  control: the grabs barely change with time, equality would prove nothing'); process.exit(1); }
if (differ.length) { console.log(`FAIL  ${differ.length} paired grabs differ; first: ${differ.slice(0, 5).join('; ')}`); process.exit(1); }
console.log(`PASS  all ${times.length} paired grabs byte-identical`);
