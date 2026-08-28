#!/usr/bin/env node
// extract-corners.mjs — the ORDER the original submits every corner in.
//
//   apitrace dump --grep "glNewList|glEndList|glArrayElement|glBegin" trace.trace > corners.txt
//   node extract-corners.mjs corners.txt --out oracle-corners.json
//
// MODE:       EXTRACT — turns a dump into an artifact; it does not judge one.
// OBSERVABLE: per display list, the sequence of glArrayElement indices — one per
//             triangle corner, in submission order.
// UNITS:      vertex indices into the mesh's own array.
//
// WHY THIS AND NOT `geometry-vs-trace`. That gate is an ACCOUNTING: every list claimed
// by a mesh and every mesh by its lists, 35,838 x 2 = 71,676 corners at one constant
// ratio. It proves the port reads the right NUMBER of corners for the right meshes and
// says nothing about the order they go in — so it cannot see a reversed winding, a
// rotated triangle, or two faces swapped. This records the order.
//
// It matters because winding decides facing, and facing decides culling. A whole
// afternoon went into "the port never enables GL_CULL_FACE and the original always
// does", which turned out to be false — the blended lists enable it and DISABLE it
// again before `glBegin`, so both draw double-sided. Had this artifact existed, the
// first question ("is the port's winding even the same?") would have been one command.
//
// THE SEQUENCE IS DIGESTED, NOT STORED. 71,676 indices is a quarter-megabyte of JSON
// against a repo convention of committing small accounting artifacts and regenerating
// the large ones. A 32-bit FNV-1a over the sequence checks the whole ordering at ~2 kB;
// the head and tail are kept verbatim so a failure has somewhere to start rather than
// only saying "different".
//
// Exit: 0 wrote the artifact · 2 bad invocation · 77 no display lists in the dump
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dumpPath = args.find((a) => !a.startsWith('--'));
const outArg = args.find((a) => a.startsWith('--out'));
const outPath = outArg?.includes('=') ? outArg.split('=')[1] : args[args.indexOf(outArg) + 1];
if (!dumpPath || !outPath) {
  console.error('usage: extract-corners.mjs <corners-dump.txt> --out <oracle-corners.json>');
  process.exit(2);
}

const fnv1a = (nums) => {
  let h = 0x811c9dc5;
  for (const n of nums) {
    // fold each index in as four bytes so 1,2 and 12 cannot collide
    for (let s = 0; s < 32; s += 8) {
      h ^= (n >>> s) & 0xff;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  return h >>> 0;
};

const lists = [];
let cur = null;
for (const raw of readFileSync(dumpPath, 'utf8').split('\n')) {
  const line = raw.trim();
  const nl = /glNewList\(list = (\d+)/.exec(line);
  if (nl) { cur = { list: Number(nl[1]), corners: [], begins: 0 }; continue; }
  if (/glEndList/.test(line)) { if (cur && cur.corners.length) lists.push(cur); cur = null; continue; }
  if (!cur) continue;
  if (/glBegin\(/.test(line)) { cur.begins += 1; continue; }
  const ae = /glArrayElement\(i = (\d+)/.exec(line);
  if (ae) cur.corners.push(Number(ae[1]));
}

if (!lists.length) { console.error(`${dumpPath}: no display list carries corners (absent)`); process.exit(77); }

const out = {
  source: dumpPath.split('/').pop(),
  lists: lists.length,
  totalCorners: lists.reduce((n, l) => n + l.corners.length, 0),
  entries: lists.map((l) => ({
    list: l.list,
    corners: l.corners.length,
    begins: l.begins,
    digest: fnv1a(l.corners),
    head: l.corners.slice(0, 12),
    tail: l.corners.slice(-12),
  })),
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`extract-corners: ${out.lists} list(s) carrying geometry, ${out.totalCorners} corner(s) in order`);
for (const e of out.entries.slice(0, 8)) {
  console.log(`  list ${String(e.list).padStart(3)}  ${String(e.corners).padStart(6)} corners  digest ${e.digest.toString(16).padStart(8, '0')}  head ${e.head.slice(0, 6).join(',')}`);
}
if (out.entries.length > 8) console.log(`  … and ${out.entries.length - 8} more`);
process.exit(0);
