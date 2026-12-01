#!/usr/bin/env node
// vtables.mjs — list every C++ virtual table in the exe with its class name and methods.
//
//   node productions/push-the-tempo/work/tools/vtables.mjs [filter]      # e.g. S404, or Effect
//
// MODE:       EXTRACT — prints what the image's own RTTI says. It judges nothing.
// OBSERVABLE: MSVC RTTI in "Push the tempo.exe" (UPX-unpacked image ptt.unpacked.exe): the word before a virtual table points to
//             a complete-object locator, which points to a type descriptor holding the
//             decorated class name (".?AVName@Namespace@@"). Table entries are followed
//             through the incremental-link jump thunks to the real function.
// UNITS:      virtual addresses (hex); slot = byte offset from the table start.
//
// LIMITATIONS: a class's table lists the functions the linker put there, including
//             inherited ones, so the same address under two classes means inheritance,
//             not duplication. Table length is found by walking until a word is not a
//             .text address or another table begins — the last slots of a table can be
//             mis-assigned when two tables are adjacent without a locator between them.
// STATUS:     investigation tool, 2026-11-28.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const d = fs.readFileSync(path.join(WORK, 'unpacked', 'push-the-tempo', 'Push_the_tempo_by_Solar', 'ptt.unpacked.exe'));
const pe = d.readUInt32LE(0x3c); const nsec = d.readUInt16LE(pe + 6); const opt = d.readUInt16LE(pe + 20); const BASE = d.readUInt32LE(pe + 52);
const secs = [];
for (let i = 0; i < nsec; i++) { const o = pe + 24 + opt + 40 * i; secs.push({ name: d.subarray(o, o + 8).toString('latin1').replace(/\0+$/, ''), va: BASE + d.readUInt32LE(o + 12), rsize: d.readUInt32LE(o + 16), roff: d.readUInt32LE(o + 20) }); }
const sec = (va) => secs.find((x) => va >= x.va && va < x.va + x.rsize);
const off = (va) => { const s = sec(va); return s ? s.roff + va - s.va : -1; };
const text = secs.find((s) => s.name === '.text'); const rdata = secs.find((s) => s.name === '.rdata');
const inText = (va) => va >= text.va && va < text.va + text.rsize;
const thunk = (va) => (d[off(va)] === 0xe9 ? ((va + 5 + d.readInt32LE(off(va) + 1)) >>> 0) : va);

export function vtables() {
  const out = [];
  const starts = new Set();
  const cand = [];
  for (let o = rdata.roff; o + 8 <= rdata.roff + rdata.rsize; o += 4) {
    const loc = d.readUInt32LE(o); const lo = off(loc);
    if (lo < 0 || sec(loc).name !== '.rdata') continue;
    const first = d.readUInt32LE(o + 4);
    if (!inText(first)) continue;
    if (d.readUInt32LE(lo) !== 0) continue;                       // locator signature
    const td = d.readUInt32LE(lo + 12); const to = off(td);
    if (to < 0) continue;
    const name = d.subarray(to + 8, d.indexOf(0, to + 8)).toString('latin1');
    if (!name.startsWith('.?A')) continue;
    cand.push({ va: rdata.va + (o + 4 - rdata.roff), name, offsetInObject: d.readUInt32LE(lo + 4) });
    starts.add(rdata.va + (o + 4 - rdata.roff));
  }
  for (const c of cand) {
    const slots = [];
    for (let va = c.va; ; va += 4) {
      if (va !== c.va && starts.has(va)) break;
      const p = d.readUInt32LE(off(va));
      if (!inText(p)) break;
      slots.push(thunk(p));
    }
    const m = c.name.match(/^\.\?A[VU](.*)@@$/);
    out.push({ va: c.va, class: m ? m[1].split('@').reverse().join('::') : c.name, offsetInObject: c.offsetInObject, slots });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const filter = process.argv[2];
  for (const t of vtables()) {
    if (filter && !t.class.includes(filter)) continue;
    console.log(`${t.va.toString(16)}  ${t.class}${t.offsetInObject ? ` (+${t.offsetInObject})` : ''}  ${t.slots.length} slots`);
    console.log('   ' + t.slots.map((s, i) => `+${(i * 4).toString(16)}:${s.toString(16)}`).join(' '));
  }
}
