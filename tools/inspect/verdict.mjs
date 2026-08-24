#!/usr/bin/env node
// verdict.mjs — compare a sweep run against the blessed baseline and rule.
//
// PURPOSE / INVOCATION
//   node tools/inspect/verdict.mjs <production> [tag]           # rule
//   node tools/inspect/verdict.mjs <production> [tag] --bless   # adopt current
// MODE        CHECK — exits 1 when any part or the run regresses past the
//             production's measured noise, 0 when within noise or when every
//             move is an improvement (rebless when intended), 2 on a
//             query/provenance mismatch, 77 (skip) when no baseline is
//             blessed yet.
// OBSERVABLE  the per-part medianR/medianRmse and run medians in
//             work/verify/inspect/run[-tag].json, against
//             work/verify/baseline_golden[-tag].json.
// UNITS       r and RMSE deltas, judged against thresholds from prod.json's
//             `verify.noise` block.
//
// PROMOTED from productions/sonnet/web/test/verdict.mjs (three-stage ladder:
// sonnet ran it against a blessed baseline for its whole fix loop). What the
// original taught, kept: per-part medians are the stable signal; single
// samples wobble. What changed: thresholds are PER-PRODUCTION DATA, not
// constants — sonnet's 1.5/4.0/0.5 were measured on sonnet (2026-08-05..11)
// and are sonnet facts. A production without a measured `verify.noise` block
// uses defaults that are deliberately conservative and printed as such.
//
// ⚠ Kept verbatim from the original, because it is the deepest constraint:
// RMSE-vs-capture cannot arbitrate everything — a MORE-correct port can
// score WORSE (documented repeatedly). The verdict is a regression GUARD for
// automation; a human (or the fix loop's frame check) owns the exceptions.
//
// PAIRING AND COVERAGE  parts pair by NAME. A part missing from the new run
//             is a flag (the sweep shrank — that is never noise); a part new
//             in the run is a note. The run's `query` must equal the
//             baseline's — two authenticity paths must never be compared.
// VALIDATION  VERDICT_SABOTAGE=regress raises the baseline's global and
//             every part's medianR by 0.05 before ruling, simulating a
//             uniform regression — exits 1 with the ranked list. Verified
//             on nowhere, 2026-08-24.
// FALSE FINDING PREVENTED  "the fix improved the median" read off two runs
//             whose difference is inside repeat noise — and its mirror, a
//             real 0.03 regression dismissed as noise because nobody had
//             measured what noise IS.
// LIMITATIONS  medians only: a single-sample catastrophe inside an otherwise
//             stable part is the sweep's issue thresholds' job, not this
//             file's. The baseline is only as good as what was blessed —
//             blessing a broken run pins brokenness (bless after gates are
//             green, which `verify:<slug>` orders for you).
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from '../harness/index.mjs';

const SABOTAGE = process.env.VERDICT_SABOTAGE ?? '';
const argv = process.argv.slice(2);
const bless = argv.includes('--bless');
const [prod, tag = ''] = argv.filter((a) => !a.startsWith('--'));
if (!prod) { console.error('usage: verdict.mjs <production> [tag] [--bless]'); process.exit(2); }
const suffix = tag ? `-${tag}` : '';

const VERIFY = path.join(fromRepo('productions'), prod, 'work', 'verify');
const runPath = path.join(VERIFY, 'inspect', `run${suffix}.json`);
const basePath = path.join(VERIFY, `baseline_golden${suffix}.json`);
// A production that has never swept through the shared inspect path has no
// run to rule on — that is an absent precondition (77, like a missing
// baseline), not an error: the gate arms itself the day the first sweep runs.
if (!fs.existsSync(runPath)) { console.log(`skip: no run.json for ${prod}${suffix} — sweep first`); process.exit(77); }
const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));

if (bless) {
  const lean = {
    production: run.production, tag: run.tag, blessedAt: new Date().toISOString(),
    fromRun: run.when, query: run.query, capture: run.capture, captureSha256: run.captureSha256,
    step: run.step, samples: run.samples.length,
    medianR: run.medianR, medianRmse: run.medianRmse,
    instrument: run.instrument ?? null, parts: run.parts,
  };
  fs.writeFileSync(basePath, JSON.stringify(lean, null, 2));
  console.log(`blessed ${path.relative(fromRepo('.'), basePath)} from run of ${run.when}`
    + `\n  medianR ${lean.medianR}  medianRmse ${lean.medianRmse}  ${lean.parts.length} parts`);
  process.exit(0);
}

if (!fs.existsSync(basePath)) {
  console.log(`skip: no blessed baseline for ${prod}${suffix} — bless one after a green gate run:`);
  console.log(`  node tools/inspect/verdict.mjs ${prod}${tag ? ` ${tag}` : ''} --bless`);
  process.exit(77);
}
const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
if (SABOTAGE === 'regress') {
  base.medianR += 0.05;
  for (const p of base.parts) p.medianR += 0.05;
}

if ((run.query ?? '') !== (base.query ?? '')) {
  console.error(`query mismatch: run '${run.query}' vs baseline '${base.query}' — different authenticity paths`);
  process.exit(2);
}
if (base.captureSha256 && run.captureSha256 && base.captureSha256 !== run.captureSha256) {
  console.error('capture mismatch: the baseline was blessed against a different reference video');
  process.exit(2);
}

// Noise thresholds: measured per production (prod.json verify.noise), else
// conservative defaults, SAID OUT LOUD so an unmeasured production is visible.
const prodJson = JSON.parse(fs.readFileSync(path.join(fromRepo('productions'), prod, 'prod.json'), 'utf8'));
const noise = prodJson.verify?.noise ?? null;
const T = {
  globalR: noise?.globalR ?? 0.005, partR: noise?.partR ?? 0.02,
  globalRmse: noise?.globalRmse ?? 0.5, partRmse: noise?.partRmse ?? 1.5,
};
console.log(`run:      ${run.when}  query ${run.query}  ${run.samples.length} samples`);
console.log(`baseline: ${base.blessedAt} (from run ${base.fromRun})  ${base.samples} samples`);
console.log(noise
  ? `noise:    measured (${JSON.stringify(T)})`
  : `noise:    DEFAULTS ${JSON.stringify(T)} — measure repeat noise and record prod.json verify.noise`);

const flags = [], better = [], notes = [];
const dR = run.medianR - base.medianR;
if (dR < -T.globalR) flags.push(`global medianR ${base.medianR} -> ${run.medianR} (${dR.toFixed(4)})`);
else if (dR > T.globalR) better.push(`global medianR ${base.medianR} -> ${run.medianR} (+${dR.toFixed(4)})`);
const dE = run.medianRmse - base.medianRmse;
if (dE > T.globalRmse) flags.push(`global medianRmse ${base.medianRmse} -> ${run.medianRmse} (+${dE.toFixed(2)})`);
else if (dE < -T.globalRmse) better.push(`global medianRmse ${base.medianRmse} -> ${run.medianRmse} (${dE.toFixed(2)})`);

const runParts = new Map(run.parts.map((p) => [p.name, p]));
for (const bp of base.parts) {
  const rp = runParts.get(bp.name);
  if (!rp) { flags.push(`part ${bp.name} DISAPPEARED from the sweep — that is never noise`); continue; }
  const d = rp.medianR - bp.medianR;
  if (d < -T.partR) flags.push(`part ${bp.name} medianR ${bp.medianR} -> ${rp.medianR} (${d.toFixed(4)})`);
  else if (d > T.partR) better.push(`part ${bp.name} medianR ${bp.medianR} -> ${rp.medianR} (+${d.toFixed(4)})`);
  const e = rp.medianRmse - bp.medianRmse;
  if (e > T.partRmse) flags.push(`part ${bp.name} medianRmse ${bp.medianRmse} -> ${rp.medianRmse} (+${e.toFixed(2)})`);
}
for (const rp of run.parts) if (!base.parts.some((bp) => bp.name === rp.name)) {
  notes.push(`part ${rp.name} is new since the baseline (medianR ${rp.medianR})`);
}

if (flags.length) { console.log('\nREGRESSED — ranked:'); for (const f of flags) console.log('  ✗ ' + f); }
if (better.length) { console.log('\nimproved (rebless when intended):'); for (const b of better) console.log('  ✓ ' + b); }
for (const n of notes) console.log('  · ' + n);
if (!flags.length && !better.length) console.log('\nOK — within noise of the baseline');
process.exit(flags.length ? 1 : 0);
