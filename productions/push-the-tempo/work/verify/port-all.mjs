#!/usr/bin/env node
// port-all.mjs — the port against every oracle recording, one line each.
//
//   node productions/push-the-tempo/work/verify/port-all.mjs [--only=f57,g8]
//
// MODE:       CHECK — exits 1 if port-vs-oracle.mjs fails on any recording.
// OBSERVABLE: port-vs-oracle.mjs's verdict and summary for each recording (the port run
//             through that recording's exact clock schedule, run.json, compared draw by draw
//             and in pixels with the original's own back buffer of that frame).
// UNITS:      recordings; per recording the number of differences and the pixel mean.
// PAIRING AND COVERAGE: every recording directory with frame.json, run.json and wbframe.bin;
//             the count is printed; none is a skip (77). PORT_ALL_JOBS (default 2) at a time.
// VALIDATION: inherits port-vs-oracle's; PORT_ALL_SABOTAGE=placeholder makes the port's
//             Bloem draw nothing (?sabotage=placeholder), which must fail every recording
//             where Bloem is on screen.
// FALSE FINDING PREVENTED: "the port is right" from the frames looked at while implementing
//             one effect — fixing one effect can break another's frame.
// LIMITATIONS: discrete instants after a coarse fast-forward then 0.1 s steps; a defect that
//             shows only between them, or only at 60 fps, is not seen here.
// STATUS:     gate, 2026-11-29.
// EVIDENCE-TEST: push-the-tempo.timeline [PROVEN]
// test: port-all — evidence for push-the-tempo.timeline
// EVIDENCE-TEST: push-the-tempo.engine [PROVEN]
// test: port-all — evidence for push-the-tempo.engine
// EVIDENCE-TEST: push-the-tempo.effects [PROVEN]
// test: port-all — evidence for push-the-tempo.effects
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);
const recs = (fs.existsSync(OUT) ? fs.readdirSync(OUT) : [])
  .filter((d) => ['frame.json', 'run.json', 'wbframe.bin'].every((f) => fs.existsSync(path.join(OUT, d, f))) && (!only.length || only.includes(d)))
  .sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)) || a.localeCompare(b));
if (!recs.length) { console.error('SKIP  no recordings'); process.exit(77); }
const one = (r) => new Promise((resolve) => {
  const p = spawn('node', [path.join(HERE, 'port-vs-oracle.mjs'), path.join(OUT, r)], { env: process.env });
  let out = ''; p.stdout.on('data', (b) => { out += b; }); p.stderr.on('data', (b) => { out += b; });
  p.on('close', (code) => resolve({ r, code, out }));
});
const results = new Map(); let next = 0;
await Promise.all(Array.from({ length: Number(process.env.PORT_ALL_JOBS ?? 2) }, async () => { while (next < recs.length) { const r = recs[next++]; results.set(r, await one(r)); } }));
let failed = 0;
for (const r of recs) {
  const { code, out } = results.get(r);
  const px = (out.match(/pixels vs \S+: (mean \|diff\| [\d.]+ levels, [\d.]+% of pixels off by more than 8)/) ?? [])[1] ?? '';
  const verdict = (out.match(/^(PASS|FAIL)\s.*$/m) ?? [out.trim().split('\n').pop()])[0];
  if (code !== 0) failed++;
  console.log(`${code === 0 ? 'ok  ' : 'FAIL'}  ${r.padEnd(7)} ${verdict.slice(0, 60).padEnd(60)} ${px}`);
}
console.log(failed ? `FAIL  ${failed} of ${recs.length} recordings differ` : `PASS  the port matches the original at all ${recs.length} recorded instants`);
process.exit(failed ? 1 : 0);
