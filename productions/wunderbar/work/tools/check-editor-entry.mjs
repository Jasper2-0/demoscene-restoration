#!/usr/bin/env node
// check-editor-entry.mjs — does the released exe read its command line, and what
// decides whether the built-in editor is on screen?
//
//   node productions/wunderbar/work/tools/check-editor-entry.mjs
//
// PURPOSE:    one of the original coders recalls a command-line switch that opens the
//             editor. This asks the shipped binary, by bytes, whether anything in it
//             could consume one — and pins the one call that hides the editor.
// MODE:       CHECK — exits 1 if any fact below no longer holds for the pinned exe.
// OBSERVABLE: raw bytes of "BH04 wunderbar.exe" (.text operands, the import table).
//             No disassembler: every reference search is an every-byte-offset scan
//             for the 4-byte address or the rel32 that resolves to it.
// UNITS:      virtual addresses (image base 0x400000), hex. "site" = VA of the operand
//             for absolute references, VA of the opcode for rel32 calls/jumps.
//
// PAIRING AND COVERAGE: every byte offset of .text is tried for every pattern, so a
//             DIRECT reference cannot be missed (a superset scan can only over-report,
//             and each expected set below is asserted for EQUALITY, so an over-report
//             fails loudly instead of passing).
//
// FALSE FINDING PREVENTED: "the switch must be -e / -editor / -edit, try them". `strings`
//             on this exe prints hundreds of two-letter "-x" and "/x" fragments (code
//             bytes), and none of them is evidence. The decidable question is whether
//             the command line has a READER, and it has none outside the C runtime.
//
// LIMITATIONS: (1) direct references only — an address computed at run time, or reached
//             through a register, is invisible to a byte scan. (2) The reading of
//             0x6d9990 and 0x6d9c70 as C-runtime startup (_wincmdln / _setargv shape:
//             GetModuleFileNameA, then argc/argv stores) is an interpretation of their
//             disassembly, not something this tool decides; what it decides is that the
//             saved pointer has exactly these six sites and that argc/argv are written
//             once and never read. (3) F5 says nothing about WHICH way the toggle flips;
//             that the widget starts visible is inferred, see work/re/NOTES.md.
//             (4) Says nothing about other builds of the engine.
// STATUS:     gate, first run 2026-11-27.
//
// Exit: 0 all facts hold · 1 a fact failed / wrong exe · 77 exe absent (run unpack.mjs).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXE = path.join(WORK, 'unpacked', 'wunderbar', 'BH04 wunderbar.exe');
const EXE_SHA256 = '2b6716f432cc980c1f121c52a4791bde0091827a86a11867cdbd262c69e54500';

if (!fs.existsSync(EXE)) {
  console.error('SKIP  exe absent — node tools/fetch/originals.mjs wunderbar && node productions/wunderbar/work/unpack.mjs');
  process.exit(77);
}
const d = fs.readFileSync(EXE);
const sha = crypto.createHash('sha256').update(d).digest('hex');
if (sha !== EXE_SHA256) { console.error(`FAIL  exe sha256 ${sha} is not the pinned ${EXE_SHA256}`); process.exit(1); }
// VALIDATION: EDITOR_ENTRY_SABOTAGE=nop applies the editor patch (five NOPs at file offset
// 0x3dbec) to the in-memory image AFTER the hash check; F4 and F5 must then fail.
if (process.env.EDITOR_ENTRY_SABOTAGE === 'nop') d.fill(0x90, 0x3dbec, 0x3dbf1);

// ---- PE ----------------------------------------------------------------------
const pe = d.readUInt32LE(0x3c);
const nsec = d.readUInt16LE(pe + 6);
const optSize = d.readUInt16LE(pe + 20);
const BASE = d.readUInt32LE(pe + 52);
const secs = [];
for (let i = 0; i < nsec; i++) {
  const o = pe + 24 + optSize + 40 * i;
  secs.push({
    name: d.subarray(o, o + 8).toString('latin1').replace(/\0+$/, ''),
    va: BASE + d.readUInt32LE(o + 12), vsize: d.readUInt32LE(o + 8),
    rsize: d.readUInt32LE(o + 16), roff: d.readUInt32LE(o + 20),
  });
}
const text = secs.find((s) => s.name === '.text');
const off = (va) => {
  const s = secs.find((x) => va >= x.va && va < x.va + x.rsize);
  if (!s) throw new Error(`VA ${va.toString(16)} is not file-backed`);
  return s.roff + (va - s.va);
};
const hex = (n) => n.toString(16);
const hexes = (a) => `[${a.map(hex).join(', ')}]`;

// every site in `sec` whose 4 bytes equal `va`
const absRefs = (va, sec = text) => {
  const out = [];
  for (let i = sec.roff; i + 4 <= sec.roff + sec.rsize; i++) if (d.readUInt32LE(i) === va) out.push(sec.va + (i - sec.roff));
  return out;
};
// every E8/E9 in .text whose rel32 resolves to `va`
const relRefs = (va) => {
  const out = [];
  for (let i = text.roff; i + 5 <= text.roff + text.rsize; i++) {
    if (d[i] !== 0xe8 && d[i] !== 0xe9) continue;
    const at = text.va + (i - text.roff);
    if (((at + 5 + d.readInt32LE(i + 1)) >>> 0) === va) out.push(at);
  }
  return out;
};
const iatSlot = (wanted) => {
  let o = off(BASE + d.readUInt32LE(pe + 24 + 104));
  for (; d.readUInt32LE(o + 12); o += 20) {
    const oft = d.readUInt32LE(o) || d.readUInt32LE(o + 16);
    const ft = d.readUInt32LE(o + 16);
    for (let i = 0; ; i++) {
      const v = d.readUInt32LE(off(BASE + oft) + 4 * i);
      if (!v) break;
      if (v >>> 31) continue;
      const n = off(BASE + v) + 2;
      if (d.subarray(n, d.indexOf(0, n)).toString('latin1') === wanted) return BASE + ft + 4 * i;
    }
  }
  return null;
};

let failed = 0;
const fact = (id, ok, text_) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${id}  ${text_}`); if (!ok) failed++; };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const bytesAt = (va, n) => [...d.subarray(off(va), off(va) + n)];

// ---- F1: GetCommandLineA has one caller, and it is the startup stub ------------
const slot = iatSlot('GetCommandLineA');
const slotRefs = slot ? absRefs(slot) : [];
fact('F1', slot !== null && same(slotRefs, [0x6c54e6, 0x6f2114])
  && same(bytesAt(0x6c54e4, 2), [0xff, 0x15]) && same(bytesAt(0x6f2112, 2), [0xff, 0x25]),
  `GetCommandLineA IAT slot ${slot && hex(slot)}: referenced at ${hexes(slotRefs)} — one call (6c54e4) and one import jump stub (6f2112)`);
// The stub is not unreferenced: the incremental-link table holds a thunk to it at
// 51ccab. The first version of this check asserted "no callers", failed on exactly
// that thunk, and a linear disassembly read had missed it. So the chain is followed
// to its end: the thunk itself has no caller and no stored pointer anywhere.
const allSecs = secs.filter((s) => s.rsize);
const stubCallers = relRefs(0x6f2112);
const thunkCallers = relRefs(0x51ccab);
const stubPointers = allSecs.flatMap((s) => [...absRefs(0x6f2112, s), ...absRefs(0x51ccab, s)]);
fact('F1b', same(stubCallers, [0x51ccab]) && thunkCallers.length === 0 && stubPointers.length === 0,
  `the jump stub 6f2112 is reached only from thunk ${hexes(stubCallers)}, which has callers ${hexes(thunkCallers)} and stored pointers ${hexes(stubPointers)} — dead`);

// ---- F2: the saved pointer and argc/argv have no reader outside those sites ----
const storeOk = bytesAt(0x6c54ea, 1)[0] === 0xa3;                 // mov [imm32], eax
const acmdln = d.readUInt32LE(off(0x6c54eb));
const acRefs = absRefs(acmdln);
fact('F2', storeOk && same(acRefs, [0x6c54eb, 0x6d99ad, 0x6d99be, 0x6d9ca9, 0x6d9cb1, 0x6d9cbe]),
  `the result is stored at ${hex(acmdln)}; that address appears at ${hexes(acRefs)} and nowhere else in .text`);
const argcOk = bytesAt(0x6d9d41, 1)[0] === 0xa3;                  // mov [imm32], eax
const argvOk = same(bytesAt(0x6d9d49, 2), [0x89, 0x0d]);          // mov [imm32], ecx
const argc = d.readUInt32LE(off(0x6d9d42));
const argv = d.readUInt32LE(off(0x6d9d4b));
const argcRefs = absRefs(argc);
const argvRefs = absRefs(argv);
fact('F2b', argcOk && argvOk && same(argcRefs, [0x6d9d42]) && same(argvRefs, [0x6d9d4b]),
  `the parsed count/vector are stored at ${hex(argc)} / ${hex(argv)} and are WRITE-ONLY: sites ${hexes(argcRefs)} / ${hexes(argvRefs)}`);

// ---- F3: WinMain never touches its lpCmdLine argument --------------------------
// 6c5582 calls thunk 518dbd -> 54ce40, which ends `ret 0x10` at 54cf35 (4 stdcall args).
const WINMAIN = 0x54ce40;
const WINMAIN_END = 0x54cf38;
const thunkTo = (thunk) => (d[off(thunk)] === 0xe9 ? ((thunk + 5 + d.readInt32LE(off(thunk) + 1)) >>> 0) : null);
const isWinMain = same(bytesAt(0x6c5582, 1), [0xe8])
  && thunkTo((0x6c5582 + 5 + d.readInt32LE(off(0x6c5583))) >>> 0) === WINMAIN
  && same(bytesAt(0x54cf35, 3), [0xc2, 0x10, 0x00]);
const argUses = [];
for (let va = WINMAIN; va < WINMAIN_END - 1; va++) {
  const [m, disp] = bytesAt(va, 2);
  if ((m & 0xc7) === 0x45 && disp === 0x10) argUses.push(va);       // modrm [ebp+disp8], disp8 = 0x10
}
fact('F3', isWinMain && argUses.length === 0,
  `WinMain is ${hex(WINMAIN)} (startup call at 6c5582, ret 0x10); [ebp+0x10] (lpCmdLine) operand sites inside it: ${hexes(argUses)}`);

// ---- F4/F5: the editor toggle has exactly one caller ---------------------------
const TOGGLE = 0x5c09e0;
const TOGGLE_THUNK = 0x518ba6;
const CALL = 0x54cbec;
const direct = relRefs(TOGGLE);
const viaThunk = relRefs(TOGGLE_THUNK);
const pointers = secs.filter((s) => s.rsize).flatMap((s) => [...absRefs(TOGGLE, s), ...absRefs(TOGGLE_THUNK, s)]);
fact('F4', thunkTo(TOGGLE_THUNK) === TOGGLE && same(direct, [TOGGLE_THUNK]) && same(viaThunk, [CALL]) && pointers.length === 0,
  `toggle ${hex(TOGGLE)} is reached only through thunk ${hex(TOGGLE_THUNK)}, which is called only at ${hexes(viaThunk)}; stored pointers to either: ${hexes(pointers)}`);

// The call sits between the function's entry (54c2d0) and its message loop (54cbf1,
// the target of the loop's back-edge at 54cc69). A direct jump from before the call
// to after it would make it conditional; try every offset as jmp/jcc rel8 and rel32.
const FN = 0x54c2d0;
const skips = [];
for (let va = FN; va < CALL; va++) {
  const b = bytesAt(va, 6);
  const targets = [];
  if (b[0] === 0xeb || (b[0] >= 0x70 && b[0] <= 0x7f)) targets.push(va + 2 + ((b[1] << 24) >> 24));
  if (b[0] === 0xe9) targets.push((va + 5 + d.readInt32LE(off(va) + 1)) >>> 0);
  if (b[0] === 0x0f && b[1] >= 0x80 && b[1] <= 0x8f) targets.push((va + 6 + d.readInt32LE(off(va) + 2)) >>> 0);
  for (const t of targets) if (t > CALL && t < WINMAIN) skips.push(`${hex(va)}->${hex(t)}`);
}
fact('F5', skips.length === 0 && same(bytesAt(CALL, 1), [0xe8]),
  `no direct jump from [${hex(FN)}, ${hex(CALL)}) lands past the call inside the function: [${skips.join(', ')}] — the toggle runs once, unconditionally, before the loop`);

console.log(`\nthe toggle call: VA ${hex(CALL)}, file offset 0x${hex(off(CALL))}, bytes ${bytesAt(CALL, 5).map((x) => x.toString(16).padStart(2, '0')).join(' ')}`);
console.log(failed ? `FAIL  ${failed} fact(s) did not hold` : 'PASS  all facts hold for exe 2b6716f432cc…');
process.exit(failed ? 1 : 0);
