#!/usr/bin/env node
// EVIDENCE-TEST: motus.show [PROVEN]
// mem-vs-oracle.mjs — is the port's memory the original's, at a given VBL?
//
//   node productions/motus/work/verify/mem-vs-oracle.mjs <dump name> [hexaddr:hexlen ...]
//
// MODE:       CHECK — exits 1 if any compared byte differs.
// OBSERVABLE: (original) work/oracle/out/mem-<name>/<addr>.bin from work/oracle/dump-mem.sh, made
//             with a 'VBL = v' condition (cond.txt): RAM at the start of VBL v's handler;
//             (port) Machine.mem after the port has run show frames up to v - 1 - 251
//             (handler, main line) — the same instant.
// UNITS:      68000 addresses; Hatari VBLs (show frame = VBL - 251).
// PAIRING AND COVERAGE: every byte of each dumped range, or of the sub-ranges named on the
//             command line (a part's tables, without the screens it has not drawn yet).
// VALIDATION: MEM_SABOTAGE=flip flips one byte of the port's memory in the first range before
//             comparing; must exit 1.
// FALSE FINDING PREVENTED: a table built wrong in an init that the frames show only much later
//             (or never directly), chased through pixels instead of read off at its address.
// LIMITATIONS: 'pc = ' dumps are not supported here (the port has no instruction clock); a
//             dump made at a VBL compares memory the main line is still writing (a depack in
//             progress) only if the port models that span byte for byte — compare finished
//             tables. Needs the dump (exit 77 without).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { WriteStreamPlayer } from '../../web/js/ym2149.js';
import { Show, ANCHOR_VBL } from '../../web/js/show.js';
import { Data } from '../../web/js/data.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const [name, ...want] = process.argv.slice(2);
if (!name) { console.error('usage: mem-vs-oracle.mjs <dump name> [hexaddr:hexlen ...]'); process.exit(2); }
const DIR = path.join(ROOT, 'work', 'oracle', 'out', `mem-${name}`);
if (!fs.existsSync(path.join(DIR, 'cond.txt'))) { console.error(`SKIP  no dump ${name} — run work/oracle/dump-mem.sh`); process.exit(77); }
const cond = fs.readFileSync(path.join(DIR, 'cond.txt'), 'utf8').trim();
const mv = cond.match(/^VBL\s*=\s*(\d+)$/);
if (!mv) { console.error(`dump ${name} was made at '${cond}', not at a VBL`); process.exit(2); }
const vbl = Number(mv[1]);
const music = new WriteStreamPlayer(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/music.bin.z')))), 44100);
const data = new Data(new Uint8Array(zlib.inflateSync(fs.readFileSync(path.join(ROOT, 'web/assets/data.bin.z')))));
const show = new Show(music, data);
for (let f = 0; f <= vbl - 1 - ANCHOR_VBL; f++) show.step();
const mem = show.m.mem;
const dumps = fs.readdirSync(DIR).filter((f) => /^[0-9a-f]+\.bin$/.test(f)).map((f) => ({ addr: parseInt(f, 16), bytes: fs.readFileSync(path.join(DIR, f)) }));
const ranges = want.length ? want.map((r) => { const [a, l] = r.split(':').map((x) => parseInt(x, 16)); return [a, l]; })
  : dumps.map((d) => [d.addr, d.bytes.length]);
if (process.env.MEM_SABOTAGE === 'flip') mem[ranges[0][0] + 7] ^= 0x10;
let bad = 0; let total = 0;
for (const [a, l] of ranges) {
  const d = dumps.find((x) => a >= x.addr && a + l <= x.addr + x.bytes.length);
  if (!d) { console.error(`no dump covers $${a.toString(16)}+$${l.toString(16)}`); process.exit(2); }
  let first = -1; let n = 0;
  for (let i = 0; i < l; i++) if (mem[a + i] !== d.bytes[a - d.addr + i]) { if (first < 0) first = a + i; n++; }
  total += l; bad += n;
  console.log(`${n ? 'DIFF' : 'same'}  $${a.toString(16)}+$${l.toString(16)}: ${n} bytes differ${n ? `, first at $${first.toString(16)} (port ${mem[first].toString(16)}, original ${d.bytes[first - d.addr].toString(16)})` : ''}`);
}
console.log(`${bad ? 'FAIL' : 'PASS'}  port memory at VBL ${vbl}: ${total - bad}/${total} bytes as the original`);
process.exit(bad ? 1 : 0);
