// where.mjs — which source line is at a run-time address, and where a label is.
//
// PURPOSE / INVOCATION:
//   node productions/motus/work/tools/where.mjs <hexaddr|label> ...
// MODE: REPORT — prints, judges nothing; always exits 0 unless the listing is missing (2).
// OBSERVABLE: the vasm 1.8f listing of the source (work/oracle/out/listing/motus.lst, made by
//   `vasmm68k_mot_1.8f -Ftos -opt-speed -opt-lsl -L`, whose l.tos is compared identical to
//   out.tos) and the load bases under the oracle setup: TEXT $e81c, DATA $249ce, BSS $c49a6
//   (TOS header sizes of out.tos; work/re/NOTES.md "Load addresses").
// UNITS: 68000 addresses (hex).
// LIMITATIONS: source lines from include files are printed by their listing file number
//   (F00 = motus.s; the listing's "Sources:" table names the rest).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LST = path.join(HERE, '..', 'oracle', 'out', 'listing', 'motus.lst');
if (!fs.existsSync(LST)) { console.error(`no listing at ${LST}`); process.exit(2); }
export const BASE = { S01: 0xe81c, S02: 0x249ce, S03: 0xc49a6 };
const lines = fs.readFileSync(LST, 'latin1').split('\n');
const files = {}; const syms = {};
let i0 = lines.findIndex((l) => l.startsWith('Sources:'));
for (let i = i0 + 1; i < lines.length && lines[i].trim(); i++) { const m = lines[i].match(/^(F\d+)\s+(.*)$/); if (m) files[m[1]] = m[2]; }
const SEC = { TEXT: 'S01', DATA: 'S02', BSS: 'S03' };
for (const l of lines) { const m = l.match(/^(\S+) LAB \(0x([0-9a-f]+)\).*sec=(\w+)/); if (m && !syms[m[1]]) syms[m[1]] = BASE[SEC[m[3]]] + parseInt(m[2], 16); }
const at = []; let src = '';
for (const l of lines) {
  if (/^F\d+:\d+/.test(l)) { src = l; continue; }
  const m = l.match(/^\s+(S0[123]):([0-9A-F]{8}):/);
  if (m) at.push([BASE[m[1]] + parseInt(m[2], 16), src]);
}
at.sort((a, b) => a[0] - b[0]);
const label = (a) => { let best = null; for (const [k, v] of Object.entries(syms)) if (v <= a && (!best || v > best[1])) best = [k, v]; return best; };
for (const q of process.argv.slice(2)) {
  if (syms[q] !== undefined) { console.log(`${q} = $${syms[q].toString(16)}`); continue; }
  const a = parseInt(q.replace(/^\$/, ''), 16);
  let lo = 0, hi = at.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (at[mid][0] <= a) lo = mid; else hi = mid - 1; }
  const s = at[lo][1]; const fm = s.match(/^(F\d+):(\d+)\s*(.*)$/); const lb = label(a);
  console.log(`$${a.toString(16)}  ${lb ? `${lb[0]}+${a - lb[1]}` : '?'}  ${fm ? `${files[fm[1]]}:${+fm[2]}  ${fm[3].trim()}` : s}`);
}
