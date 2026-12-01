#!/usr/bin/env node
// extract-mc-tables.mjs — the marching-cubes tables BlobTunnel's polygoniser indexes,
// read out of the pinned executable and written as a JS module for the port.
//
//   node productions/wunderbar/work/tools/extract-mc-tables.mjs [--check]
//
// MODE:       EXTRACT — copies two arrays out of the image; computes nothing from them
//             except the consistency test below. With --check it writes nothing and exits
//             1 when web/js/engine/mc-tables.js differs from a fresh extraction.
// OBSERVABLE: `BH04 wunderbar.exe` (sha256 2b6716f4…4500), the bytes at VA 0x7ac030
//             (edgeTable, 256 x uint32) and VA 0x7ac430 (triTable, 256 rows x 16 x int32),
//             the addresses FUN_00534f60 reads (effects-b.md §5.3), mapped to file offsets
//             through the PE section table.
// UNITS:      table entries: edgeTable = 12-bit edge masks, triTable = edge numbers 0..11
//             with -1 as terminator/padding.
//
// PAIRING AND COVERAGE: all 256 + 4096 entries are copied; nothing is filtered.
//
// VALIDATION: the two tables are stored independently in the image, so they cross-check:
//             for every cube index the set of edges named by triTable's row must equal
//             the bits of edgeTable's entry, every row must be a whole number of
//             triangles followed only by -1, and every edge number must be 0..11. A
//             wrong address, wrong stride or wrong section mapping breaks this for
//             nearly every row; the extractor exits 1 rather than write such a table.
//             MC_SABOTAGE=offset reads triTable 4 bytes late and must exit 1.
//
// FALSE FINDING PREVENTED: a hand-typed or "well-known" copy of the published tables
//             standing in for the ones the binary uses. Whether the image equals the
//             published tables was never checked (effects-b.md §5.3); this does not
//             check it either — it makes the question moot by using the image's.
//
// LIMITATIONS: says nothing about how the polygoniser walks the grid or which corner
//             numbering it uses; those are in effects-b.md §5.3 and the port.
// STATUS:     extractor for the port's BlobTunnel, 2026-11-28.
//
// Exit: 0 written/equal · 1 validation failed or (--check) output differs · 77 exe absent.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXE = path.join(WORK, 'unpacked', 'wunderbar', 'BH04 wunderbar.exe');
const OUT = path.join(WORK, '..', 'web', 'js', 'engine', 'mc-tables.js');
const SHA256 = '2b6716f432cc980c1f121c52a4791bde0091827a86a11867cdbd262c69e54500';
const EDGE_VA = 0x7ac030; const TRI_VA = 0x7ac430;
const SABOTAGE = process.env.MC_SABOTAGE ?? '';
const check = process.argv.includes('--check');

if (!fs.existsSync(EXE)) { console.error('SKIP  extraction absent — node productions/wunderbar/work/unpack.mjs'); process.exit(77); }
const d = fs.readFileSync(EXE);
const sha = crypto.createHash('sha256').update(d).digest('hex');
if (sha !== SHA256) { console.error(`FAIL  ${EXE} has sha256 ${sha}, expected ${SHA256}`); process.exit(1); }

// PE: e_lfanew -> COFF header -> section table
const pe = d.readUInt32LE(0x3c);
const nsec = d.readUInt16LE(pe + 6); const optSize = d.readUInt16LE(pe + 20);
const base = d.readUInt32LE(pe + 52);
const secs = [];
for (let i = 0; i < nsec; i++) {
  const s = pe + 24 + optSize + 40 * i;
  secs.push({ name: d.subarray(s, s + 8).toString('latin1').replace(/\0+$/, ''), va: base + d.readUInt32LE(s + 12), raw: d.readUInt32LE(s + 16), ptr: d.readUInt32LE(s + 20) });
}
const fileOffset = (va, bytes) => {
  const s = secs.find((x) => va >= x.va && va + bytes <= x.va + x.raw);
  if (!s) { console.error(`FAIL  VA 0x${va.toString(16)} (+${bytes}) is not inside any section's raw data`); process.exit(1); }
  return { off: s.ptr + (va - s.va), section: s.name };
};

const e = fileOffset(EDGE_VA, 256 * 4);
const t = fileOffset(TRI_VA + (SABOTAGE === 'offset' ? 4 : 0), 256 * 16 * 4);
const edgeTable = Array.from({ length: 256 }, (_, i) => d.readUInt32LE(e.off + 4 * i));
const triTable = Array.from({ length: 256 }, (_, r) => Array.from({ length: 16 }, (_, k) => d.readInt32LE(t.off + 4 * (16 * r + k))));

// cross-check the two independently stored tables
const bad = [];
for (let c = 0; c < 256; c++) {
  const row = triTable[c];
  let n = row.indexOf(-1); if (n < 0) n = 16;
  let mask = 0; let ok = n % 3 === 0;
  for (let k = 0; k < 16; k++) {
    if (k < n) { if (row[k] < 0 || row[k] > 11) ok = false; else mask |= 1 << row[k]; } else if (row[k] !== -1) ok = false;
  }
  if (mask !== edgeTable[c] || edgeTable[c] > 0xfff) ok = false;
  if (!ok) bad.push(c);
}
console.log(`edgeTable at VA 0x${EDGE_VA.toString(16)} (${e.section} +0x${e.off.toString(16)}), triTable at VA 0x${TRI_VA.toString(16)} (${t.section} +0x${t.off.toString(16)})`);
console.log(`first entries: edgeTable ${edgeTable.slice(0, 3).map((x) => `0x${x.toString(16)}`).join(', ')}; triTable[1] ${triTable[1].slice(0, 4).join(', ')}`);
if (bad.length) { console.error(`FAIL  ${bad.length}/256 cube rows: triTable's edges do not equal edgeTable's bits (first: ${bad.slice(0, 8).join(', ')})`); process.exit(1); }
console.log('consistency: 256/256 rows — triTable edges == edgeTable bits, whole triangles, -1 padded');

const text = `// mc-tables.js — GENERATED by work/tools/extract-mc-tables.mjs from BH04 wunderbar.exe
// (sha256 ${SHA256.slice(0, 8)}…${SHA256.slice(-4)}). Do not edit; re-run the extractor.
// edgeTable: VA 0x${EDGE_VA.toString(16)}, 256 x uint32. triTable: VA 0x${TRI_VA.toString(16)}, 256 x 16 x int32, -1 terminated.
// Read by FUN_00534f60 (BlobTunnel's polygoniser, effects-b.md §5.3).
export const EDGE_TABLE = new Uint32Array([
${chunk(edgeTable.map((x) => `0x${x.toString(16)}`), 12)}
]);
export const TRI_TABLE = new Int8Array([
${triTable.map((r) => `  ${r.join(', ')},`).join('\n')}
]);
`;
function chunk(a, n) { const out = []; for (let i = 0; i < a.length; i += n) out.push(`  ${a.slice(i, i + n).join(', ')},`); return out.join('\n'); }

if (check) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== text) { console.error(`FAIL  ${path.relative(process.cwd(), OUT)} differs from a fresh extraction`); process.exit(1); }
  console.log(`equal  ${path.relative(process.cwd(), OUT)}`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`wrote ${path.relative(process.cwd(), OUT)} (sha256 ${crypto.createHash('sha256').update(text).digest('hex')})`);
}
