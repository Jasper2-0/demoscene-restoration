#!/usr/bin/env node
// check-clock.mjs — where does the show clock come from? Pins the addresses the answer
// in work/re/NOTES.md ("The clock") rests on.
//
//   node productions/wunderbar/work/tools/check-clock.mjs
//
// MODE:       CHECK — exits 1 if any pinned fact no longer holds for the pinned exe.
// OBSERVABLE: raw bytes of "BH04 wunderbar.exe": two virtual tables in .rdata, the
//             import slot of QueryPerformanceCounter and every reference to it, three
//             float constants, and the opcode bytes of the two indirect calls that tie
//             the effect manager to the player's time slot.
// UNITS:      virtual addresses, hex. Table slots are byte offsets from the table start.
//
// PAIRING AND COVERAGE: QueryPerformanceCounter references are an every-offset scan of
//             .text asserted for set EQUALITY, so an extra reader fails rather than hides.
//
// VALIDATION: CLOCK_SABOTAGE=slot reads the player's table one slot late;
//             CLOCK_SABOTAGE=qpc drops one expected QueryPerformanceCounter site.
//             Each must exit 1 (declared in work/verify/gates.json).
//
// FALSE FINDING PREVENTED: "the show is synchronised to the audio position". The exe has
//             a string for IDirectSoundBuffer::GetCurrentPosition and the music is the
//             obvious clock, but the value the effect manager compares event times
//             against is a wall-clock timer's float32, and this pins the chain that
//             says so.
//
// LIMITATIONS: this decides ADDRESSES, not semantics. That 0x6435c0 computes
//             (QPC - start) / frequency and stores it as float32 was read from its
//             disassembly by hand. That the hold works was established by running it
//             (work/oracle/editor-run.sh HOLD_SHOW_SECONDS), not here. C1 shows which
//             function the +0x18 slot holds, not that the object at run time is of
//             that class — the constructor at 0x69da00 storing 0x82adf4 was read by hand.
// STATUS:     gate, first run 2026-11-27.
//
// Exit: 0 pass · 1 fail / wrong exe · 77 exe absent (run work/unpack.mjs).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXE = path.join(WORK, 'unpacked', 'wunderbar', 'BH04 wunderbar.exe');
const EXE_SHA256 = '2b6716f432cc980c1f121c52a4791bde0091827a86a11867cdbd262c69e54500';
const SABOTAGE = process.env.CLOCK_SABOTAGE ?? '';
if (!fs.existsSync(EXE)) { console.error('SKIP  exe absent — run work/unpack.mjs'); process.exit(77); }
const d = fs.readFileSync(EXE);
if (crypto.createHash('sha256').update(d).digest('hex') !== EXE_SHA256) { console.error('FAIL  not the pinned exe'); process.exit(1); }

const pe = d.readUInt32LE(0x3c);
const nsec = d.readUInt16LE(pe + 6);
const optSize = d.readUInt16LE(pe + 20);
const BASE = d.readUInt32LE(pe + 52);
const secs = [];
for (let i = 0; i < nsec; i++) {
  const o = pe + 24 + optSize + 40 * i;
  secs.push({ name: d.subarray(o, o + 8).toString('latin1').replace(/\0+$/, ''), va: BASE + d.readUInt32LE(o + 12), rsize: d.readUInt32LE(o + 16), roff: d.readUInt32LE(o + 20) });
}
const text = secs.find((s) => s.name === '.text');
const off = (va) => { const s = secs.find((x) => va >= x.va && va < x.va + x.rsize); if (!s) throw new Error(`VA ${va.toString(16)} not file-backed`); return s.roff + va - s.va; };
const hex = (n) => n.toString(16);
const u32 = (va) => d.readUInt32LE(off(va));
const f32 = (va) => d.readFloatLE(off(va));
const bytes = (va, n) => [...d.subarray(off(va), off(va) + n)];
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// a table entry points into the incremental-link jump table; follow one `jmp rel32`
const viaThunk = (va) => (d[off(va)] === 0xe9 ? ((va + 5 + d.readInt32LE(off(va) + 1)) >>> 0) : va);
const slot = (table, o) => viaThunk(u32(table + o));
const iatSlot = (wanted) => {
  let o = off(BASE + d.readUInt32LE(pe + 24 + 104));
  for (; d.readUInt32LE(o + 12); o += 20) {
    const oft = d.readUInt32LE(o) || d.readUInt32LE(o + 16);
    for (let i = 0; ; i++) {
      const v = d.readUInt32LE(off(BASE + oft) + 4 * i);
      if (!v) break;
      if (v >>> 31) continue;
      const n = off(BASE + v) + 2;
      if (d.subarray(n, d.indexOf(0, n)).toString('latin1') === wanted) return BASE + d.readUInt32LE(o + 16) + 4 * i;
    }
  }
  return null;
};

let failed = 0;
const fact = (id, ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${id}  ${msg}`); if (!ok) failed++; };

// C1: the player's virtual table, and what sits in the slots the effect manager calls
const PLAYER_VT = 0x82adf4;
const timeSlot = slot(PLAYER_VT, SABOTAGE === 'slot' ? 0x1c : 0x18);
const spectrumSlot = slot(PLAYER_VT, 0x20);
fact('C1', timeSlot === 0x69e6f0 && spectrumSlot === 0x69e830,
  `player table ${hex(PLAYER_VT)}: slot +0x18 -> ${hex(timeSlot)} (time), slot +0x20 -> ${hex(spectrumSlot)} (spectrum)`);

// C2: the effect manager reaches time only through `call [edx+0x18]` on the player
fact('C2', same(bytes(0x68c70d, 3), [0xff, 0x52, 0x18]) && same(bytes(0x68c95a, 3), [0xff, 0x52, 0x18]) && same(bytes(0x68c9bf, 3), [0xff, 0x50, 0x20]),
  'effect manager: `call [edx+0x18]` at 68c70d (time accessor 68c6e0) and 68c95a (end-of-show test), `call [eax+0x20]` at 68c9bf (spectrum)');

// C3: the timer class behind that slot
const TIMER_VT = 0x7bdf80;
const t = [0x08, 0x0c, 0x10, 0x14].map((o) => slot(TIMER_VT, o));
fact('C3', same(t, [0x643530, 0x6435a0, 0x643670, 0x6435c0]),
  `timer table ${hex(TIMER_VT)}: +0x08 start ${hex(t[0])}, +0x0c stop ${hex(t[1])}, +0x10 set ${hex(t[2])}, +0x14 update ${hex(t[3])}`);

// C4: every QueryPerformanceCounter reference in the image
const qpc = iatSlot('QueryPerformanceCounter');
const refs = [];
for (let i = text.roff; i + 4 <= text.roff + text.rsize; i++) if (d.readUInt32LE(i) === qpc) refs.push(text.va + i - text.roff);
const expected = [0x643496, 0x64354a, 0x6435fd, 0x643693, 0x689346, 0x6d1a20];
if (SABOTAGE === 'qpc') expected.pop();
fact('C4', qpc !== null && same(refs, expected),
  `QueryPerformanceCounter slot ${qpc && hex(qpc)} referenced at [${refs.map(hex).join(', ')}] — four in the timer class (ctor, start, update, set), one import stub, one in the C runtime`);

// C5: the constants of the spectrum level computed beside the clock in 68c900
fact('C5', f32(0x7b1b70) === 0 && f32(0x8297ac) === 500000 && f32(0x7b89dc) === 16 && same(bytes(0x68c9eb, 4), [0x83, 0x7d, 0xe4, 0x10]),
  `spectrum level: sum over 0x10 bins of bin / ${f32(0x8297ac)}, then / ${f32(0x7b89dc)} (loop bound \`cmp [ebp-0x1c], 0x10\` at 68c9eb)`);

console.log(failed ? `FAIL  ${failed} fact(s) did not hold` : 'PASS  all facts hold for exe 2b6716f432cc…');
process.exit(failed ? 1 : 0);
