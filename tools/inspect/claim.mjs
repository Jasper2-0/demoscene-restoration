#!/usr/bin/env node
// claim.mjs — the claim is the machine's output, not the author's prose
//
// PURPOSE / INVOCATION
//   node tools/inspect/claim.mjs <production> [tag]
// MODE        CHECK — exits 1 when the recorded gate results are from a
//             different tree than HEAD, when any recorded gate failed, or
//             when there is no gate record at all. Exits 0 after writing the
//             claim block.
// OBSERVABLE  work/verify/gates-result.json (written by tools/run-gates.mjs,
//             stamped with the HEAD it ran on), the sweep's run[-tag].json,
//             and the blessed baseline — composed into
//             work/verify/claim-<head7>.md and printed for pasting into a
//             commit body.
// UNITS       exit codes and metric deltas; nothing here is re-measured,
//             only assembled and provenance-checked.
//
// WHY THIS EXISTS. A model (or a person at 2am) claiming "fixed, all gates
// green" is emitting language, not evidence — and this repo's history has a
// commit asserting "all clean" while a schedule test had been red for days
// (3546ee5). The mitigation with any teeth is that the claim itself be
// machine-composed from recorded exit codes and measured deltas, with the
// tree it ran on pinned by hash. A fix commit pastes this block; a claim
// whose deltas did not move in the fix's direction is not a fix claim, and a
// claim from yesterday's tree refuses to compose at all.
//
// PAIRING AND COVERAGE  the gate record pairs to the CURRENT tree by commit
//             hash; a dirty working tree is allowed (a fix is dirty until it
//             is committed) but stamped DIRTY in the block, so evidence from
//             an uncommitted state is visible as such. Every recorded gate
//             appears in the block with its exit status; skips stay skips.
// VALIDATION  CLAIM_SABOTAGE=stale treats the recorded head as different
//             from HEAD — exits 1 with both hashes. Verified 2026-08-24.
// FALSE FINDING PREVENTED  a green claim quoted from a red or stale tree —
//             the "confident closing language" failure this campaign exists
//             to end.
// LIMITATIONS  assembles what the instruments recorded; it cannot know about
//             a gate that is not in the manifest, and the baseline deltas
//             mean nothing if the baseline itself was blessed carelessly
//             (bless only after green gates). SKIP_VERIFY=1 escapes are
//             carried into the block, never laundered out.
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fromRepo } from '../harness/index.mjs';

const SABOTAGE = process.env.CLAIM_SABOTAGE ?? '';
const argv = process.argv.slice(2);
const [prod, tag = ''] = argv.filter((a) => !a.startsWith('--'));
if (!prod) { console.error('usage: claim.mjs <production> [tag]'); process.exit(2); }
const suffix = tag ? `-${tag}` : '';

const VERIFY = path.join(fromRepo('productions'), prod, 'work', 'verify');
const git = (...a) => execFileSync('git', a, { cwd: fromRepo('.'), encoding: 'utf8' }).trim();
const head = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain') !== '';

let gates;
try { gates = JSON.parse(fs.readFileSync(path.join(VERIFY, 'gates-result.json'), 'utf8')); }
catch { console.error(`FAIL  no gates-result.json for ${prod} — run: node tools/run-gates.mjs ${prod}`); process.exit(1); }

const recordedHead = SABOTAGE === 'stale' ? '0'.repeat(40) : gates.head;
if (recordedHead !== head) {
  console.error(`FAIL  gates ran on ${recordedHead.slice(0, 7)} but HEAD is ${head.slice(0, 7)} — `
    + 'the evidence is from a different tree; re-run the gates');
  process.exit(1);
}
const red = gates.gates.filter((g) => g.status !== 0 && g.status !== 77);
if (red.length) {
  console.error(`FAIL  ${red.length} gate(s) red in the record (${red.map((g) => g.name).join(', ')}) — `
    + 'no claim from a red tree');
  process.exit(1);
}

let run = null, base = null;
try { run = JSON.parse(fs.readFileSync(path.join(VERIFY, 'inspect', `run${suffix}.json`), 'utf8')); } catch { /* none */ }
try { base = JSON.parse(fs.readFileSync(path.join(VERIFY, `baseline_golden${suffix}.json`), 'utf8')); } catch { /* none */ }

const lines = [];
const p = (s = '') => lines.push(s);
p(`## Verification claim — ${prod}${suffix}`);
p();
p(`- tree: \`${head.slice(0, 12)}\`${dirty ? ' **DIRTY — evidence from an uncommitted working tree**' : ' (clean)'}`);
p(`- gates run: ${gates.when}${gates.slow ? ' (incl. slow)' : ' (fast set)'}${gates.sabotage ? ', sabotage suite' : ''}`
  + `${gates.skipVerify ? ' — **SKIP_VERIFY=1 was set on some prior run; check the history**' : ''}`);
p();
p('| gate | exit |');
p('|---|---|');
for (const g of gates.gates) p(`| ${g.name} | ${g.status === 0 ? 'ok' : g.status === 77 ? 'skip' : `**${g.status}**`} |`);
if (run && base) {
  p();
  p(`Sweep of ${run.when} vs baseline blessed ${base.blessedAt}:`);
  p();
  p(`- global medianR ${base.medianR} -> **${run.medianR}** (${(run.medianR - base.medianR >= 0 ? '+' : '')}${(run.medianR - base.medianR).toFixed(4)})`);
  p(`- global medianRmse ${base.medianRmse} -> **${run.medianRmse}** (${(run.medianRmse - base.medianRmse >= 0 ? '+' : '')}${(run.medianRmse - base.medianRmse).toFixed(2)})`);
  if (run.instrument?.medianCeiling != null) {
    p(`- instrument: median ceiling ${run.instrument.medianCeiling}, `
      + `${run.instrument.saturatedParts}/${run.instrument.partsWithCeiling} parts saturated`);
  }
  // A part MOVED when either metric left the production's MEASURED noise
  // (prod.json verify.noise, with verdict.mjs's fallbacks), not a hard-coded
  // 0.005 on medianR alone. Until 2026-12-05 this block printed "no part moved
  // beyond the measured noise" while sonnet's scene 8 had moved -0.26 RMSE
  // against a measured partRmse noise of 0.05: it never read RMSE or the noise.
  let measured = null;
  try { measured = JSON.parse(fs.readFileSync(fromRepo('productions', prod, 'prod.json'), 'utf8')).verify?.noise ?? null; } catch { /* none */ }
  const partR = measured?.partR ?? 0.02, partRmse = measured?.partRmse ?? 1.5;
  const baseParts = new Map((base.parts ?? []).map((x) => [x.name, x]));
  const moved = (run.parts ?? [])
    .filter((rp) => baseParts.has(rp.name))
    .map((rp) => { const bp = baseParts.get(rp.name);
      return { name: rp.name, r: rp.medianR, d: rp.medianR - bp.medianR,
               rmse: rp.medianRmse, dRmse: (rp.medianRmse ?? 0) - (bp.medianRmse ?? 0) }; })
    .filter((x) => Math.abs(x.d) > partR || Math.abs(x.dRmse) > partRmse)
    .sort((a, b) => a.d - b.d);
  const sg = (v, n) => (v >= 0 ? '+' : '') + v.toFixed(n);
  if (moved.length) {
    p();
    p(`Parts beyond ${measured ? 'the measured' : 'the DEFAULT (unmeasured)'} noise (partR ${partR}, partRmse ${partRmse}):`);
    p();
    p('| part | medianR | delta | medianRmse | delta |');
    p('|---|--:|--:|--:|--:|');
    for (const m of moved) p(`| ${m.name} | ${m.r.toFixed(4)} | ${sg(m.d, 4)} | ${m.rmse?.toFixed(2)} | ${sg(m.dRmse, 2)} |`);
  } else { p(); p(`_no part moved beyond ${measured ? 'the measured' : 'the DEFAULT (unmeasured)'} noise (partR ${partR}, partRmse ${partRmse})._`); }
} else {
  p();
  p(`_${run ? 'no blessed baseline' : 'no sweep run.json'} — metric deltas unavailable._`);
}
p();

const out = path.join(VERIFY, `claim-${head.slice(0, 7)}${suffix}.md`);
fs.writeFileSync(out, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`-> ${path.relative(fromRepo('.'), out)}`);
