#!/usr/bin/env node
// write-repository-evidence.mjs — the repository-level evidence records (work/evidence/claims/),
// for shared runtime that more than one production vendors, and their SHA-256 pins.
//
//   node tools/write-repository-evidence.mjs
//
// MODE:       EXTRACT — writes the records; tools/evidence-check.mjs (repository-wide, and
//             every --production run, which loads these too) is what CHECKS them.
// OBSERVABLE: the claim table below and the files it names.
// UNITS:      records, symbols, file digests.
// WHY HERE: a vendored copy carries the same in-source EVIDENCE marker as its canonical
//             source. A record owned by one production would make the other production's
//             copy an orphan marker, so a claim about shared code lives at repository level
//             and names every copy, and the tests of EVERY consumer that exercises it.
// LIMITATIONS: it pins whatever is on disk; it does not decide a record is still true.
//             Re-run only after reviewing the edit that made a pin stale.
// STATUS:     2026-11-29.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

const D3D9_COPIES = ['shared/d3d9/js', 'productions/wunderbar/web/js/d3d', 'productions/push-the-tempo/web/js/d3d'];
const RECORDS = [
  { id: 'repository.d3d9-layer', status: 'PROVEN',
    summary: 'The Direct3D 9 slice the Noir 3D productions use, on WebGL2 (canonical source shared/d3d9/js, vendored byte for byte by tools/sync-shared-runtime.mjs to wunderbar web/js/d3d and push-the-tempo web/js/d3d): compiled vs_1_1/vs_2_0/ps_2_0 shader bytecode translated instruction for instruction to GLSL ES 3.00, and the device calls the originals are observed to make (render/sampler state, constants by register, streams and declarations, targets, clears) with the conventions that change pixels (half-pixel offset, top-row-first targets, clip z, winding, BGRA vertex colours, invariant positions).',
    details: 'TESTED BY REPLAY in each consumer: the ORIGINAL\'s own recorded calls for one frame (constants, vertex and index bytes, texture pixels as read back) executed through this layer reproduce the original\'s picture of that frame for every oracle recording — wunderbar: its screenshots, within 2.5 levels mean / 0.5% of pixels off by more than 8; push-the-tempo: the frame\'s own back buffer read back before Present (thresholds in its replay-all). The remainder is llvmpipe-under-Wine vs Chrome rasterisation. NOT A GENERAL DIRECT3D 9: only what the recordings exercise; an unimplemented state warns or throws.',
    artifact: { path: 'productions/wunderbar/work/unpacked/wunderbar/BH04 wunderbar.exe', sha256: '2b6716f432cc980c1f121c52a4791bde0091827a86a11867cdbd262c69e54500', availability: 'optional' },
    evidence: [
      { kind: 'micro-oracle', path: 'productions/wunderbar/work/evidence/oracle-frames.json', anchors: ['recordings[*].draws — what the original drew at each recorded instant'], producer: { path: 'productions/wunderbar/work/tools/extract-oracle-evidence.mjs', command: ['node', 'productions/wunderbar/work/tools/extract-oracle-evidence.mjs', '--check'] } },
      { kind: 'analysis', path: 'shared/d3d9/README.md', anchors: ['Consumers', 'Evidence'] },
    ],
    impl: D3D9_COPIES.flatMap((d) => [[`${d}/bytecode.js`, ['parseShader', 'toGLSL']], [`${d}/device.js`, ['Device']]]),
    tests: [['productions/wunderbar/work/verify/replay-all.mjs', 'replay-all', 'differential'], ['productions/push-the-tempo/work/verify/replay-all.mjs', 'replay-all', 'differential']] },
];

for (const r of RECORDS) {
  const tests = r.tests.filter(([p]) => fs.existsSync(p));
  const rec = {
    $schema: '../schema.json', schemaVersion: 1, id: r.id, production: 'repository', status: r.status,
    claim: { summary: r.summary, details: r.details },
    artifact: r.artifact,
    evidence: r.evidence.map((e) => ({ ...e, ...(e.producer ? { producer: { ...e.producer, sha256: sha(e.producer.path) } } : {}), sha256: sha(e.path) })),
    dependsOn: [],
    implementation: r.impl.flatMap(([p, syms]) => syms.map((symbol) => ({ path: p, symbol, mode: 'authentic', sha256: sha(p) }))),
    tests: tests.map(([p, name, kind]) => ({ path: p, name, kind, sha256: sha(p) })),
  };
  fs.mkdirSync('work/evidence/claims', { recursive: true });
  fs.writeFileSync(`work/evidence/claims/${r.id.slice('repository.'.length)}.json`, `${JSON.stringify(rec, null, 2)}\n`);
  console.log(`${r.id}: ${rec.implementation.length} implementation scopes, ${rec.tests.length} test(s)${tests.length < r.tests.length ? ` (${r.tests.length - tests.length} not on disk yet, left out)` : ''}`);
}
