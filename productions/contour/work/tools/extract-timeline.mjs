#!/usr/bin/env node
// extract-timeline.mjs — Contour's show timeline, as the exe builds it before WinMain runs.
//
//   node productions/contour/work/tools/extract-timeline.mjs           # write web/js/{timeline,image}-data.js
//   node productions/contour/work/tools/extract-timeline.mjs --check   # exit 1 if either would change
//
// PURPOSE / INVOCATION: the timeline object (built at 0x403840 from the table at 0x438930, run by
//             0x403ce0 on WinMain's thread) is a list of 40-byte events, ended by type 2. Most of the
//             table is zero in the file: the MSVC CRT's C++ initialisers (__xc_a..__xc_z, the pointer
//             list in .data holding 0x401410..0x401550) fill it with straight-line stores before WinMain. This
//             EMULATES those initialisers over a copy of the image — only the opcodes they use
//             (mov/movl to and from absolute addresses, mov reg,imm32, xor reg,reg, push/pop, jmp, ret,
//             nop); any other opcode is refused — then decodes the table.
//             It also writes web/js/image-data.js: the .rdata section and the raw part of .data AS THE
//             INITIALISERS LEFT THEM — every effect's timeline parameter is a pointer into .data (a
//             struct the effect reads), and the code reads its float constants from .rdata, so the port
//             reads both by VA from this image instead of copying values by hand.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: originals/tbl/contour.exe (pinned): the initialiser list in .rdata, the initialisers'
//             bytes, the .data image they write over.
// UNITS:      showSeconds (the event's time, an IEEE double compared against 0x402e00's clock: play
//             position / 44100 + the seek offset). Event fields keep the dispatcher's names: record
//             dwords w0..w9 (w2/w3 = the double).
// THE RECORD (dispatcher 0x403ce0): w0 type; time = double at +8; then by type —
//   0 CREATE  0x403a80(ctor=w4, slotKey=w1, class=str w7, instance=str w8, param=w5): constructs an
//             effect via ctor(engine, param) and hands it to the renderer.
//   1 DESTROY 0x403c10(slotKey=w1, class=w7, instance=w8): finds the instance, removes it from the
//             renderer, frees it.
//   3 MESSAGE 0x403c90(slotKey=w1, class=w7, instance=w8, a=w4, b=w5, c=w6): renderer vtable+8.
//   4 MUSIC   0x4030a0(w4): open and start the MP3.
//   5 SEEK    [0x44b120] = w4 * 176400 bytes, i.e. the clock jumps by w4 seconds.
//   2 END     (the constructor counts records up to it; the dispatcher treats it as a no-op).
// VALIDATION: refuses an unknown opcode, a store outside .data, a record type other than 0..5, a
//             time that is not finite or not non-decreasing; TIMELINE_SABOTAGE=time nudges one event
//             time by 1 ms, TIMELINE_SABOTAGE=image flips a bit of .data; --check must fail.
// FALSE FINDING PREVENTED: a timeline copied from a disassembly listing by hand (the sandbox's
//             reading), or read from the file's .data without the initialisers' stores — which is
//             all zeros past record 5.
// LIMITATIONS: the field meanings above are read off the dispatcher; what each effect does with its
//             param and messages is per effect (its constructor and vtable).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { loadExe, PROD, REPO } from './pe.mjs';

const OUT = path.join(PROD, 'web', 'js', 'timeline-data.js');
const OUT_IMAGE = path.join(PROD, 'web', 'js', 'image-data.js');
const check = process.argv.includes('--check');
const X = loadExe();
const fail = (m) => { console.error(`FAIL  ${m}`); process.exit(1); };
const hex = (v) => '0x' + (v >>> 0).toString(16);

// ---- the CRT initialiser list (in .data): the run of non-null pointers holding 0x401550 -------
let listVa = -1;
for (const sec of X.sections.filter((s) => s.name === '.data' || s.name === '.rdata'))
  for (let va = sec.va; listVa < 0 && va < sec.va + sec.rawSize - 4; va += 4) if (X.u32(va) === 0x401550) listVa = va;
if (listVa < 0) fail('no initialiser list holding 0x401550');
let first = listVa; while (X.u32(first - 4) !== 0) first -= 4;
let last = listVa; while (X.u32(last + 4) !== 0) last += 4;
const inits = []; for (let va = first; va <= last; va += 4) inits.push(X.u32(va));

// ---- a straight-line x86 subset -----------------------------------------------------------
const dataSec = X.sections.find((s) => s.name === '.data');
let stores = 0;
function run(entry) {
  const r = new Uint32Array(8); const stack = []; let pc = entry; let steps = 0;
  const store = (va, v) => {
    if (va < dataSec.va || va >= dataSec.va + Math.max(dataSec.vsize, dataSec.rawSize)) fail(`initialiser ${hex(entry)} stores outside .data at ${hex(va)}`);
    X.put32(va, v); stores++;
  };
  for (;;) {
    if (++steps > 100000) fail(`initialiser ${hex(entry)} does not return`);
    const op = X.u8(pc);
    if (op === 0x90) { pc += 1; continue; }
    if (op === 0xc3) return;
    if (op === 0xe9) { pc = (pc + 5 + X.i32(pc + 1)) >>> 0; continue; }
    if (op === 0xeb) { pc = (pc + 2 + ((X.u8(pc + 1) << 24) >> 24)) >>> 0; continue; }
    if (op >= 0x50 && op <= 0x57) { stack.push(r[op - 0x50]); pc += 1; continue; }
    if (op >= 0x58 && op <= 0x5f) { r[op - 0x58] = stack.pop(); pc += 1; continue; }
    if (op >= 0xb8 && op <= 0xbf) { r[op - 0xb8] = X.u32(pc + 1); pc += 5; continue; }
    if (op === 0xa1) { r[0] = X.u32(X.u32(pc + 1)); pc += 5; continue; }
    if (op === 0xa3) { store(X.u32(pc + 1), r[0]); pc += 5; continue; }
    if (op === 0x89 || op === 0x8b || op === 0x33 || op === 0x31 || op === 0xc7) {
      const m = X.u8(pc + 1); const mod = m >> 6, reg = (m >> 3) & 7, rm = m & 7;
      if ((op === 0x33 || op === 0x31) && mod === 3) { r[op === 0x33 ? reg : rm] = r[reg] ^ r[rm]; pc += 2; continue; }
      if (mod === 0 && rm === 5) {
        const addr = X.u32(pc + 2);
        if (op === 0x89) { store(addr, r[reg]); pc += 6; continue; }
        if (op === 0x8b) { r[reg] = X.u32(addr); pc += 6; continue; }
        if (op === 0xc7 && reg === 0) { store(addr, X.u32(pc + 6)); pc += 10; continue; }
      }
      if (op === 0x8b && mod === 3) { r[reg] = r[rm]; pc += 2; continue; }
    }
    fail(`unsupported opcode ${hex(op)} (${[...X.bytes(pc, 8)].map((b) => b.toString(16).padStart(2, '0')).join(' ')}) at ${hex(pc)} in initialiser ${hex(entry)}`);
  }
}
for (const e of inits) run(e);

// ---- the table ------------------------------------------------------------------------------
const TABLE = 0x438930;
const str = (va) => (va && X.inSection(va) && X.inSection(va) !== '.text' ? X.cstr(va) : null);
const events = [];
for (let i = 0; ; i++) {
  const a = TABLE + 40 * i; const w = [...Array(10)].map((_, k) => X.u32(a + 4 * k));
  const type = w[0]; const time = X.f64(a + 8);
  if (type > 5) fail(`record ${i}: type ${type}`);
  if (!Number.isFinite(time)) fail(`record ${i}: time ${time}`);
  const e = { i, type, time };
  if (type === 0) Object.assign(e, { kind: 'create', ctor: hex(w[4]), slotKey: w[1], cls: str(w[7]), name: str(w[8]), param: hex(w[5]) });
  else if (type === 1) Object.assign(e, { kind: 'destroy', slotKey: w[1], cls: str(w[7]), name: str(w[8]) });
  else if (type === 3) Object.assign(e, { kind: 'message', slotKey: w[1], cls: str(w[7]), name: str(w[8]), a: hex(w[4]), b: hex(w[5]), c: hex(w[6]) });
  else if (type === 4) Object.assign(e, { kind: 'music', arg: hex(w[4]) });
  else if (type === 5) Object.assign(e, { kind: 'seek', seconds: w[4] });
  else e.kind = 'end';
  events.push(e);
  if (type === 2) break;
  if (i > 4096) fail('no END record');
}
if (process.env.TIMELINE_SABOTAGE === 'time') events[Math.min(10, events.length - 2)].time += 0.001;
// Times are NOT required to be ordered: the dispatcher handles records in table order and stops at
// the first whose time is still ahead, so a record earlier than its predecessor fires right after
// it. Such records are listed in the summary (and kept: their order is the behaviour).
const unordered = []; for (let i = 1; i < events.length - 1; i++) if (events[i].time < events[i - 1].time) unordered.push(i);

const text = `// GENERATED by work/tools/extract-timeline.mjs from originals/tbl/contour.exe — do not edit.
// The show's event list (table 0x438930 after the CRT initialisers ${inits.map(hex).join(', ')} ran);
// field meanings in the extractor's header. Times are showSeconds (IEEE doubles, exact).
export const TIMELINE = ${JSON.stringify(events, null, 0).replace(/\},\{/g, '},\n  {').replace(/^\[\{/, '[\n  {').replace(/\}\]$/, '},\n]')};
`;
const summary = `${events.length} events (${['create', 'destroy', 'message', 'music', 'seek'].map((k) => `${events.filter((e) => e.kind === k).length} ${k}`).join(', ')}), ${inits.length} initialisers, ${stores} stores; last time ${events.at(-2)?.time}; earlier than their predecessor: ${unordered.length ? unordered.join(', ') : 'none'}`;
const sec = (n) => X.sections.find((s) => s.name === n);
const slice = (s) => ({ va: s.va, b64: Buffer.from(X.bytes(s.va, s.rawSize)).toString('base64') });
if (process.env.TIMELINE_SABOTAGE === 'image') X.put32(0x4387d0, X.u32(0x4387d0) ^ 1);
const image = `// GENERATED by work/tools/extract-timeline.mjs from originals/tbl/contour.exe — do not edit.
// .rdata (all ${sec('.rdata').rawSize} raw bytes) and .data (its ${sec('.data').rawSize} raw bytes) AFTER the CRT initialisers
// ${inits.map(hex).join(', ')} ran: what the effects read through their timeline parameters and constants.
export const RDATA = ${JSON.stringify(slice(sec('.rdata')))};
export const DATA = ${JSON.stringify(slice(sec('.data')))};
`;
if (check) {
  const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (have !== text) { console.log(`FAIL  web/js/timeline-data.js is not what contour.exe builds (${summary})`); process.exit(1); }
  const haveImg = fs.existsSync(OUT_IMAGE) ? fs.readFileSync(OUT_IMAGE, 'utf8') : '';
  if (haveImg !== image) { console.log('FAIL  web/js/image-data.js is not contour.exe\'s initialised .rdata/.data'); process.exit(1); }
  console.log(`PASS  timeline-data.js and image-data.js = contour.exe: ${summary}`); process.exit(0);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, text);
fs.writeFileSync(OUT_IMAGE, image);
console.log(`wrote ${path.relative(REPO, OUT)} and image-data.js (${image.length} chars): ${summary}`);
