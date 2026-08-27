#!/usr/bin/env node

// dlz-check.mjs — run the reconstructed codec '2' decompressor over every
// packed entry in both containers.
//
//   node work/tools/dlz-check.mjs
//
// The check is decidable, not statistical: each stream is self-terminating, so
// a correct decoder stops on its own and must land on exactly the record's
// sizeUncompressed. A decoder that is subtly wrong desynchronises and either
// overruns or stops early — it does not quietly produce a plausible file.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dlzDecompress } from './dlz.mjs';

const work = join(dirname(fileURLToPath(import.meta.url)), '..');

function* entries(buf) {
  let off = 0;
  for (;;) {
    const nl = buf.readUInt32LE(off + 8);
    const noff = buf.readUInt32LE(off + 16);
    const next = buf.readUInt32LE(off + 20);
    yield {
      sizeUncompressed: buf.readUInt32LE(off),
      sizeStored: buf.readUInt32LE(off + 4),
      dataOffset: buf.readUInt32LE(off + 12),
      codec: String.fromCharCode(buf[off + 24]),
      name: buf.toString('latin1', noff, noff + nl - 1),
    };
    if (next === 0 || next >= buf.length) return;
    off = next;
  }
}

let failures = 0;
for (const [label, rel] of [['party ENGINE.ARC', 'src/party/ENGINE.ARC'], ['final TRIBES.TP7', 'src/final/TRIBES.TP7']]) {
  const buf = readFileSync(join(work, rel));
  const rows = [];
  let ok = 0;
  for (const e of entries(buf)) {
    if (e.codec !== '2') continue;
    const src = buf.subarray(e.dataOffset, e.dataOffset + e.sizeStored);
    try {
      const r = dlzDecompress(src, e.sizeUncompressed);
      const exact = r.produced === e.sizeUncompressed;
      const slack = e.sizeStored - r.consumed;
      const head = Buffer.from(r.out.subarray(0, 4)).toString('latin1').replace(/[^\x20-\x7e]/g, '.');
      if (exact) ok++; else failures++;
      rows.push(`  ${exact ? 'ok  ' : 'SIZE'} ${e.name.padEnd(14)} ${String(r.produced).padStart(7)}/${String(e.sizeUncompressed).padEnd(7)} inputSlack=${slack} head=${JSON.stringify(head)}`);
    } catch (err) {
      failures++;
      rows.push(`  FAIL ${e.name.padEnd(14)} ${err.message}`);
    }
  }
  console.log(`${label}: ${ok} exact, ${rows.length - ok} wrong`);
  for (const r of rows) console.log(r);
}
process.exit(failures ? 1 : 0);
