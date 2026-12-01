#!/usr/bin/env node
// MODE: CHECK with --check; otherwise EXTRACT a native caller-integration oracle.
// OBSERVABLE: original jp09 sparse stream and native before/after framebuffer.
// UNITS: exact bytes, cue and tracker position; no fitted clock or pixel threshold.
// COVERAGE: one native cue-1 call; other cue guards are proven by zilog.overlay.
// LIMITATIONS: proves the overlay call, not the unresolved mesh passes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { createZilogPack } from '../../web/js/pack.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const dir = path.join(here, 'runtime/section03-completion/mesh-b');
const output = path.join(here, 'section03-cue-overlay-evidence.json');
const read = name => fs.readFileSync(path.join(dir, name));
const hash = b => createHash('sha256').update(b).digest('hex');
const pin = p => ({ path:path.relative(root,p), sha256:hash(fs.readFileSync(p)) });
const run = JSON.parse(read('run.json'));
const assetEvidence = JSON.parse(fs.readFileSync(path.join(here,'overlay-evidence.json')));
assert.equal(run.artifact.sha256, assetEvidence.artifact.sha256);
const packPath = path.resolve(here,'../src/win32/data.dat');
const pack = await createZilogPack(new Uint8Array(fs.readFileSync(packPath)), {
  inflate: b => new Uint8Array(inflateSync(b)),
});
const record = read('overlay-record.gfx');
assert.deepEqual(record, Buffer.from(await pack.get('smalpics/jp09.gfx')));
const before = read('overlay-before.bgra'), after = read('overlay-after.bgra');
assert.equal(before.length, 320 * 200 * 4);
assert.equal(after.length, before.length);
const layout = read('overlay-layout.u32');
assert.equal(layout.length, 16);
assert.equal(layout.readUInt32LE(8), 1);
const expected = Buffer.from(before);
let source = 22, pixel = 0, added = 0, runs = 0;
for (;;) {
  const count = record.readInt32LE(source); source += 4;
  if (count === -1) break;
  runs++;
  if (count >= 0) pixel += count;
  else for (let n = count & 0x7fffffff; n > 0; n--, pixel++) {
    const value = record[source++];
    for (let lane=0;lane<3;lane++) expected[pixel*4+lane] = Math.min(255, expected[pixel*4+lane]+value);
    added++;
  }
}
assert.equal(source, record.length); assert.equal(pixel, 64000);
assert.deepEqual(expected, after);
const clock = read('overlay-clock.f64');
const evidence = { schema:1, status:'PROVEN', artifact:run.artifact,
  producer:pin(fileURLToPath(import.meta.url)), runtime:pin(path.join(dir,'run.json')),
  inputs:['overlay-record.gfx','overlay-before.bgra','overlay-layout.u32','overlay-clock.f64']
    .map(n=>pin(path.join(dir,n))), output:pin(path.join(dir,'overlay-after.bgra')),
  originalAsset:{ name:'smalpics/jp09.gfx', sha256:hash(record), identicalToRuntime:true },
  observation:{order:layout.readUInt32LE(0),effectRow:layout.readUInt32LE(4),cue:layout.readUInt32LE(8),
    frame:layout.readUInt32LE(12),T:clock.readDoubleLE(0),sectionBase:clock.readDoubleLE(8),
    runs, compositedPixels:added, coveredPixels:pixel, exactOutputBytes:after.length},
  scope:'Caller overlay integration only; no mesh behavior is authorized.' };
const text = JSON.stringify(evidence,null,2)+'\n';
if (process.argv.includes('--check')) assert.equal(fs.readFileSync(output,'utf8'),text);
else fs.writeFileSync(output,text);
console.log(`section03 cue overlay: ${after.length} native output bytes match; original sparse stream ${record.length} bytes`);
