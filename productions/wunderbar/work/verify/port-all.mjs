#!/usr/bin/env node
// port-all.mjs — the port against every oracle recording, one line each.
//
//   node productions/wunderbar/work/verify/port-all.mjs
//
// MODE:       CHECK — exits 1 if port-vs-oracle.mjs fails on any recording.
// OBSERVABLE: port-vs-oracle.mjs's verdict and summary for each g<T> recording (the port
//             run through that recording's exact clock schedule, compared draw by draw and
//             in pixels with the original's frame at show time T).
// UNITS:      recordings; per recording the number of differences and the pixel mean.
// PAIRING AND COVERAGE: every g<T> directory with a frame.json and a screenshot; the count is
//             printed; none is a skip (77).
// VALIDATION: inherits port-vs-oracle's; PORT_ALL_SABOTAGE=placeholder makes the port
//             construct UglyObject as a placeholder (via ?sabotage=placeholder), which must
//             fail at least the recordings where UglyObject is on screen.
// FALSE FINDING PREVENTED: "the port is right" from the handful of frames looked at while
//             implementing one effect — fixing one effect can break another's frame.
// LIMITATIONS: 15 instants of a 155 s show at a 0.1 s step after a coarse fast-forward; a
//             defect that only shows between them, or only at 60 fps, is not seen here.
// STATUS:     gate, 2026-11-28.
// EVIDENCE-TEST: wunderbar.timeline [PROVEN]
// test: port-all — evidence for wunderbar.timeline
// EVIDENCE-TEST: wunderbar.engine [PROVEN]
// test: port-all — evidence for wunderbar.engine
// EVIDENCE-TEST: wunderbar.effects [PROVEN]
// test: port-all — evidence for wunderbar.effects
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const recs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => (/^g\d+$/.test(d) || fs.existsSync(path.join(OUT, d, 'run.json'))) && fs.existsSync(path.join(OUT, d, 'frame.json'))).sort((a, b) => (a[0] === b[0] ? Number(a.replace(/\D/g, '')) - Number(b.replace(/\D/g, '')) : a < b ? -1 : 1)) : [];
if (!recs.length) { console.error('SKIP  no g<T> recordings'); process.exit(77); }
let failed = 0;
for (const r of recs) {
  const p = spawnSync('node', [path.join(HERE, 'port-vs-oracle.mjs'), path.join(OUT, r)], { encoding: 'utf8', env: process.env, maxBuffer: 1 << 26 });
  const out = `${p.stdout}${p.stderr}`;
  const px = (out.match(/pixels vs \S+: (mean \|diff\| [\d.]+ levels, [\d.]+% of pixels off by more than 8)/) ?? [])[1] ?? '';
  const verdict = (out.match(/^(PASS|FAIL)\s.*$/m) ?? [''])[0];
  if (p.status !== 0) failed++;
  console.log(`${p.status === 0 ? 'ok  ' : 'FAIL'}  ${r.padEnd(6)} ${verdict.padEnd(52)} ${px}`);
}
console.log(failed ? `FAIL  ${failed} of ${recs.length} recordings differ` : `PASS  the port matches the original at all ${recs.length} recorded instants`);
process.exit(failed ? 1 : 0);
