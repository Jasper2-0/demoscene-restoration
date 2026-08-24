#!/usr/bin/env node
// disagree.mjs — where the metrics conflict is exactly where the bugs lived
//
// PURPOSE / INVOCATION
//   node tools/inspect/disagree.mjs <production> [tag] [--strict]
// MODE        CHECK — exits 1 under --strict when any disagreement pattern is
//             present in the latest run.json; exits 0 with the report
//             otherwise; exits 77 (skip) when there is no run.json or it
//             predates the colour path.
// OBSERVABLE  the per-part medians already recorded in
//             work/verify/inspect/run[-tag].json — no rendering, no capture
//             access; this is analysis of evidence already gathered.
// UNITS       parts.
//
// WHY THIS EXISTS. Ranked by what actually caught this repo's shipped bugs,
// detection channel #2 — behind only "Jasper's eye" — is METRIC/FRAME
// DISAGREEMENT: the sweep called greets worst (r 0.188) while its stills
// looked right, and the contradiction, once noticed, unravelled the
// two-second-old-camera instrument bug (b08da63). flu2 was the same shape
// reversed: r said fine, the eye said wrong colour. Until now noticing the
// contradiction was a human skill; this makes each known disagreement shape
// a row in a report and, under --strict, an exit code.
//
// THE SHAPES, each named for the incident that taught it:
//   COLOR       structure fine (r >= 0.75) but castDelta over the measured
//               floor — the flu2 shape. Luma cannot see it; the eye can.
//   INSTRUMENT  score poor but at its ceiling — the reference does not
//               correlate with ITSELF there; distrust the ranking, not the
//               port (the greets/b08da63 shape). Informational, never strict.
//   LEVEL-SPLIT r near ceiling yet RMSE far above the run median — the
//               picture is right and the brightness is not, which a score-
//               only reading files under "basically fine" (the flu2-adjacent
//               brightness shape classify() names LEVEL).
//
// PAIRING AND COVERAGE  every part in the run; parts and sample counts are
//             printed so a silently empty run cannot read as agreement.
// VALIDATION  DISAGREE_SABOTAGE=color injects castDelta 0.5 into the first
//             part before analysis — under --strict this exits 1 naming the
//             part. Verified 2026-08-24.
// FALSE FINDING PREVENTED  a green sweep summary quoted as "verified" while
//             its own numbers contradict each other three rows apart.
// LIMITATIONS  sees only what the sweep recorded: a disagreement between the
//             frames and a metric NOT in run.json (a phase offset, say)
//             still needs phase.mjs and eyes. The INSTRUMENT shape names the
//             sweep's blindness, it cannot name the cause.
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from '../harness/index.mjs';

const SABOTAGE = process.env.DISAGREE_SABOTAGE ?? '';
const argv = process.argv.slice(2);
const strict = argv.includes('--strict');
const [prod, tag = ''] = argv.filter((a) => !a.startsWith('--'));
if (!prod) { console.error('usage: disagree.mjs <production> [tag] [--strict]'); process.exit(2); }

// KNOWN findings: a disagreement that has been investigated, logged in the
// production's FIXLOOP_LOG, and is waiting on an instrument this repo does
// not have yet (a wine oracle, say) may be acknowledged in
// work/verify/disagree-known.json: [{part, shape, entry, reason}]. A matched
// finding still PRINTS — it is a fact, not a secret — but stops failing
// --strict. The file is committed, so the exception is a signed human
// decision with a fix-loop entry to point at, not a threshold quietly bent.
// Ignored entirely under sabotage, so an injected defect cannot hide behind
// a real one's acknowledgement.
let known = [];
if (!SABOTAGE) {
  try {
    known = JSON.parse(fs.readFileSync(
      path.join(fromRepo('productions'), prod, 'work', 'verify', 'disagree-known.json'), 'utf8'));
  } catch { /* none */ }
}
const isKnown = (part, shape) => known.find((k) => k.part === part && k.shape === shape);

const runPath = path.join(fromRepo('productions'), prod, 'work', 'verify', 'inspect',
  `run${tag ? `-${tag}` : ''}.json`);
if (!fs.existsSync(runPath)) { console.log(`skip: no run.json for ${prod} — sweep first`); process.exit(77); }
const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));
if (!run.samples?.some((s) => typeof s.cast === 'number')) {
  console.log('skip: run.json predates the colour path — re-run the sweep'); process.exit(77);
}

const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[v.length >> 1] : NaN; };
const byPart = new Map();
for (const s of run.samples) {
  if (!byPart.has(s.part)) byPart.set(s.part, []);
  byPart.get(s.part).push(s);
}
if (SABOTAGE === 'color') {
  const first = byPart.values().next().value;
  for (const s of first) { s.cast = 0.5; s.castValid = true; }
}

const runRmse = median(run.samples.map((s) => s.rmse));
const findings = [];
for (const [part, ss] of byPart) {
  const mr = median(ss.map((s) => s.r));
  const mrm = median(ss.map((s) => s.rmse));
  const partRow = run.parts?.find((p) => p.name === part);
  const ceiling = partRow?.ceiling ?? null;
  const castable = ss.filter((s) => s.castValid);
  if (mr >= 0.75 && castable.length >= 3) {
    const mcast = median(castable.map((s) => s.cast));
    if (mcast > 0.15) findings.push({ part, shape: 'COLOR', strictFails: true,
      text: `r ${mr.toFixed(3)} says fine, castDelta ${mcast.toFixed(3)} says a channel is off — the flu2 shape` });
  }
  if (ceiling != null && mr < 0.75 && mr >= ceiling - 0.05) {
    findings.push({ part, shape: 'INSTRUMENT', strictFails: false,
      text: `r ${mr.toFixed(3)} AT its ceiling ${ceiling.toFixed(3)} — the reference cannot resolve better; distrust this ranking` });
  }
  const mMeanOurs = median(ss.map((s) => s.meanOurs)), mMeanRef = median(ss.map((s) => s.meanRef));
  // The MEANS must actually differ for this to be a brightness story: nowhere's
  // animscale sat at r 0.937 with RMSE 32.9 and means 130.3 vs 129.4 — that is
  // high-frequency content the capture smears, not a level fault, and the
  // first draft of this rule misfiled it. classify()'s ratio bounds (1.35/
  // 0.74) catch gross level faults; this catches the band below them, but
  // only when a shifted mean carries the RMSE.
  if (ceiling != null && mr >= ceiling - 0.05 && mrm > 2 * runRmse && mrm > 15
      && Math.abs(mMeanOurs - mMeanRef) > 10) {
    findings.push({ part, shape: 'LEVEL-SPLIT', strictFails: true,
      text: `r saturated at ${mr.toFixed(3)} but RMSE ${mrm.toFixed(1)} vs run median ${runRmse.toFixed(1)}, `
        + `means ${mMeanOurs.toFixed(1)} vs ${mMeanRef.toFixed(1)} — right picture, wrong brightness` });
  }
}

console.log(`${prod} run${tag ? `-${tag}` : ''}: ${byPart.size} parts, ${run.samples.length} samples\n`);
if (!findings.length) console.log('no metric disagreements — the signals tell one story');
for (const f of findings) {
  const k = isKnown(f.part, f.shape);
  if (k) { f.strictFails = false; f.known = k; }
  console.log(`${f.shape.padEnd(12)} ${f.part}: ${f.text}`
    + (k ? `\n${' '.repeat(13)}KNOWN — ${k.reason} (${k.entry})` : ''));
}
const strictFails = findings.filter((f) => f.strictFails);
console.log(`\n${findings.length} disagreement(s), ${strictFails.length} strict`
  + (findings.some((f) => f.known) ? `, ${findings.filter((f) => f.known).length} acknowledged` : ''));
process.exit(strict && strictFails.length ? 1 : 0);
