#!/usr/bin/env node
// extract-data.mjs — the tables, palettes and packed pictures the parts read, cut out of
// out.tos by label.
//
//   node productions/motus/work/tools/extract-data.mjs           # write web/assets/data.bin.z + web/js/data-index.js
//   node productions/motus/work/tools/extract-data.mjs --check   # exit 1 if either would change
//
// PURPOSE / INVOCATION: as above. Inputs: out.tos (the authors' prebuilt binary, which the
//             source assembles to byte for byte — gate source-build) and the vasm 1.8f
//             listing of the same build (work/oracle/out/listing/motus.lst; regenerated in
//             the atari-box image if absent, and only used when that build is identical to
//             out.tos). The labels wanted are work/tools/data-labels.json.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: for each wanted label: its section offset in the listing's symbol table, and
//             the bytes of out.tos at that offset (file offset = 28 + text size + offset for
//             DATA), from `pre` bytes before the label to the next label in address order
//             (or `len` bytes when given), relocated as TOS loads it (base $e81c).
// UNITS:      bytes; offsets are section offsets as vasm prints them.
// WHY: AGENTS.md "facts belong to extractors". No palette, path, font or packed picture is
//             retyped from the source: the port reads the executable's own bytes.
// FORMAT:     data.bin.z = zlib(deflate) of the concatenated ranges; data-index.js maps each
//             name to [offset in the blob, length, pre].
// VALIDATION: every label must resolve exactly once and every range must lie inside its
//             section. DATA_SABOTAGE=shift reads every range one byte late; the --check must
//             then fail (and the frame gates with it).
// FALSE FINDING PREVENTED: a hand-copied table with one wrong digit, which a frame gate
//             reports as a drawing bug somewhere else.
// LIMITATIONS: a label's extent is "up to the next label"; a table that runs past a label
//             (reads beyond its end on purpose) needs an explicit len.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const UNP = path.join(PROD, 'work', 'unpacked', 'src');
const srcDir = fs.existsSync(UNP) ? fs.readdirSync(UNP).find((d) => d.startsWith('motuspublic-')) : null;
if (!srcDir) { console.error('SKIP  no source extraction — run work/unpack.mjs'); process.exit(77); }
const SRC = path.join(UNP, srcDir);
const LST = path.join(PROD, 'work', 'oracle', 'out', 'listing', 'motus.lst');
const OUT_BIN = path.join(PROD, 'web', 'assets', 'data.bin.z');
const OUT_IDX = path.join(PROD, 'web', 'js', 'data-index.js');
const check = process.argv.includes('--check');
const SAB = process.env.DATA_SABOTAGE ?? '';

if (!fs.existsSync(LST)) {
  fs.mkdirSync(path.dirname(LST), { recursive: true });
  const r = spawnSync('docker', ['run', '--rm', '-v', `${SRC}:/src:ro`, '-v', `${path.dirname(LST)}:/out`, '-w', '/src', 'atari-box', 'sh', '-c',
    'vasmm68k_mot_1.8f -Ftos -opt-speed -opt-lsl -L /out/motus.lst -o /out/l.tos motus.s >/dev/null 2>&1 && cmp -s /out/l.tos out.tos'], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('SKIP  no listing (needs Docker + atari-box, and a build identical to out.tos)'); process.exit(77); }
}
const tos = Buffer.from(fs.readFileSync(path.join(SRC, 'out.tos')));
const textLen = tos.readUInt32BE(2); const dataLen = tos.readUInt32BE(6);
// the loaded image: TOS adds the load address to every long its relocation table names. A
// table the code reads past its end can run into code holding such addresses (rainColors ->
// moveUp's move.l screenpointer2,a0), so the bytes are taken as loaded. LOAD_BASE: TEXT's
// address under the oracle's setup (OBSERVED, work/tools/where.mjs).
const LOAD_BASE = 0xe81c;
{
  const symLen = tos.readUInt32BE(14); let r = 28 + textLen + dataLen + symLen;
  let at = tos.readUInt32BE(r); r += 4;
  if (at) {
    for (;;) {
      tos.writeUInt32BE((tos.readUInt32BE(28 + at) + LOAD_BASE) >>> 0, 28 + at);
      let b = tos[r++];
      while (b === 1) { at += 254; b = tos[r++]; }
      if (b === 0) break;
      at += b;
    }
  }
}
const sections = { TEXT: [28, textLen], DATA: [28 + textLen, dataLen] };

// symbol table of the listing: "name LAB (0xoff) ... sec=DATA" or " parent .local LAB (...)"
const syms = new Map(); const bySec = { TEXT: [], DATA: [] };
for (const line of fs.readFileSync(LST, 'latin1').split('\n')) {
  const m = line.match(/^(\s?\S+(?: \.\S+)?) LAB \(0x([0-9a-f]+)\)(?:\s+\w+)* sec=(TEXT|DATA)\s*$/);
  if (!m) continue;
  const name = m[1].trim(); const off = parseInt(m[2], 16);
  if (syms.has(name)) syms.set(name, null); else syms.set(name, { sec: m[3], off });
  bySec[m[3]].push(off);
}
for (const s of Object.keys(bySec)) bySec[s] = [...new Set(bySec[s])].sort((a, b) => a - b);

const wanted = JSON.parse(fs.readFileSync(path.join(HERE, 'data-labels.json'), 'utf8'));
const chunks = []; const index = {}; let at = 0;
for (const [part, list] of Object.entries(wanted)) {
  if (part.startsWith('//') || part === 'addresses') continue;
  for (const e of list) {
    const { label, pre = 0 } = typeof e === 'string' ? { label: e } : e;
    const s = syms.get(label);
    if (!s) { console.error(`FAIL  label ${JSON.stringify(label)} ${s === null ? 'is defined twice' : 'is not in the listing'}`); process.exit(1); }
    let len = e.len;
    if (len === undefined) {
      const next = bySec[s.sec].find((o) => o > s.off);
      len = (next ?? sections[s.sec][1]) - s.off;
    }
    const [base, size] = sections[s.sec];
    if (s.off - pre < 0 || s.off + len > size) { console.error(`FAIL  ${label}: range outside ${s.sec}`); process.exit(1); }
    const from = base + s.off - pre + (SAB === 'shift' ? 1 : 0);
    const bytes = tos.subarray(from, from + pre + len);
    const name = e.name ?? label;
    if (index[name]) { console.error(`FAIL  name ${name} used twice`); process.exit(1); }
    index[name] = [at, pre + len, pre];
    chunks.push(bytes); at += bytes.length;
  }
}
const blob = Buffer.concat(chunks);
// labels whose ADDRESS the port needs (tables of dc.l routine pointers), as loaded
const addrs = {};
for (const label of wanted.addresses ?? []) {
  const s = syms.get(label);
  if (!s) { console.error(`FAIL  address label ${label} not in the listing (or defined twice)`); process.exit(1); }
  addrs[label] = LOAD_BASE + (s.sec === 'DATA' ? textLen : 0) + s.off;
}
const idxSrc = `// data-index.js — GENERATED by work/tools/extract-data.mjs from out.tos (labels:
// work/tools/data-labels.json). Do not edit: re-run the extractor.
// name -> [offset in data.bin, length in bytes, bytes before the label included]
export const DATA_INDEX = ${JSON.stringify(index, null, 0).replace(/\],/g, '],\n  ').replace(/^\{/, '{\n  ').replace(/\}$/, ',\n}')};
// label -> its run-time address (as the relocated dc.l tables hold it)
export const DATA_ADDR = ${JSON.stringify(addrs)};
`;
const summary = `${Object.keys(index).length} ranges, ${blob.length} bytes`;
if (check) {
  const have = fs.existsSync(OUT_BIN) ? zlib.inflateSync(fs.readFileSync(OUT_BIN)) : null;
  const haveIdx = fs.existsSync(OUT_IDX) ? fs.readFileSync(OUT_IDX, 'utf8') : null;
  if (!have || !have.equals(blob) || haveIdx !== idxSrc) { console.log(`FAIL  data.bin.z / data-index.js are not what out.tos says (${summary})`); process.exit(1); }
  console.log(`PASS  data.bin.z = out.tos by label: ${summary}`); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT_BIN), { recursive: true });
fs.writeFileSync(OUT_BIN, zlib.deflateSync(blob, { level: 9 }));
fs.writeFileSync(OUT_IDX, idxSrc);
console.log(`wrote ${path.relative(PROD, OUT_BIN)}, ${path.relative(PROD, OUT_IDX)}: ${summary}`);
