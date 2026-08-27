#!/usr/bin/env node

// lzh-check.mjs — run the reconstructed codec '3' decompressor over every
// codec '3' entry in both containers.
//
// Two independent things must agree: the size in the stream's own 4-byte
// header, and the size the container record claims. A decoder that drifts
// desynchronises the Huffman tree and cannot land on both.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lzhDecompress } from './lzh.mjs';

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
  console.log(`${label}:`);
  for (const e of entries(buf)) {
    if (e.codec !== '3') continue;
    const src = buf.subarray(e.dataOffset, e.dataOffset + e.sizeStored);
    try {
      const r = lzhDecompress(src);
      const exact = r.produced === e.sizeUncompressed && r.out.length === e.sizeUncompressed;
      if (!exact) failures++;
      const head = Buffer.from(r.out.subarray(0, 17)).toString('latin1').replace(/[^\x20-\x7e]/g, '.');
      console.log(`  ${exact ? 'ok  ' : 'SIZE'} ${e.name.padEnd(13)} ${String(r.produced).padStart(8)}/${String(e.sizeUncompressed).padEnd(8)} in ${String(r.consumed)}/${e.sizeStored} head=${JSON.stringify(head)}`);
    } catch (err) {
      failures++;
      console.log(`  FAIL ${e.name.padEnd(13)} ${err.message}`);
    }
  }
}
process.exit(failures ? 1 : 0);
