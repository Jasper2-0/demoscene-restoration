#!/usr/bin/env node
// extract-speedcode.mjs — the straight-line "speedcode" routines of out.tos, as move lists.
//
//   node productions/motus/work/tools/extract-speedcode.mjs           # write web/js/speedcode.js
//   node productions/motus/work/tools/extract-speedcode.mjs --check   # exit 1 if it would change
//
// PURPOSE / INVOCATION: several parts draw with long unrolled routines (REPT blocks, `.x set`
//             arithmetic, movem loads spread over several destinations). Their effect is a
//             fixed list "source word k -> screen offset d, by OR or MOVE". Retyping that list
//             from the source's macro arithmetic is how a row gets lost; this decodes the
//             assembled instructions instead.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: the instruction words of out.tos between a routine's label and its rts, decoded
//             for the small set of forms these routines use (below). Label addresses from the
//             vasm listing (as extract-data.mjs).
// UNITS:      source offsets in bytes from the routine's a0 at entry; destination offsets in
//             bytes from its a1 at entry (after any adda #imm,a1 it makes, which is folded in).
// DECODED:    movem.w (a0)+,<dregs>; move.w (a0)+,Dn; or.w Dn,d16(a1); move.w (a0)+,d16(a1);
//             lea d16(a0),a0; lea d16(a1),a1; adda.w/adda.l #imm,a1; movea.l abs.l or d16(pc) into a0/a1 (pointer loads,
//             skipped); tst.w abs.l + beq/bge/bne (recorded as a ['test', label-offset, cc]
//             step: the routine's caller-visible branch, the port decides it); rts ends.
//             Anything else exits 1 naming the opcode: the list must be complete or absent.
// FORMAT:     web/js/speedcode.js: SPEEDCODE[name] = array of steps, each
//             [srcByteOff, dstByteOff, 0 = or.w | 1 = move.w] or ['test', ...].
// VALIDATION: every register a store reads must have been loaded since entry (else exit 1).
//             SPEEDCODE_SABOTAGE=skipone drops one store; --check must fail.
// FALSE FINDING PREVENTED: a hand-expanded REPT/.x sequence that is one row short (the
//             source's own size comment for lifeline4 says 772 bytes; the decode says what the
//             routine actually reads).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const UNP = path.join(PROD, 'work', 'unpacked', 'src');
const srcDir = fs.existsSync(UNP) ? fs.readdirSync(UNP).find((d) => d.startsWith('motuspublic-')) : null;
const LST = path.join(PROD, 'work', 'oracle', 'out', 'listing', 'motus.lst');
if (!srcDir || !fs.existsSync(LST)) { console.error('SKIP  no source extraction or listing (run extract-data.mjs first)'); process.exit(77); }
const tos = fs.readFileSync(path.join(UNP, srcDir, 'out.tos'));
const textLen = tos.readUInt32BE(2);
const OUT = path.join(PROD, 'web', 'js', 'speedcode.js');
const check = process.argv.includes('--check');

// routine name -> entry label (decoded from its first instruction up to rts)
const ROUTINES = { doLifeLine: 'doLifeLine', buzz: 'buzz' };

const syms = new Map();
for (const line of fs.readFileSync(LST, 'latin1').split('\n')) {
  const m = line.match(/^(\s?\S+(?: \.\S+)?) LAB \(0x([0-9a-f]+)\)(?:\s+\w+)* sec=(TEXT|DATA)\s*$/);
  if (m) syms.set(m[1].trim(), (m[3] === 'DATA' ? 28 + textLen : 28) + parseInt(m[2], 16));
}
const w = (o) => tos.readUInt16BE(o); const sw = (o) => tos.readInt16BE(o); const sl = (o) => tos.readInt32BE(o);
const out = {};
for (const [name, label] of Object.entries(ROUTINES)) {
  let pc = syms.get(label);
  if (pc === undefined) { console.error(`FAIL  no label ${label}`); process.exit(1); }
  const steps = []; let src = 0; let a1 = 0; const reg = new Array(8).fill(null);
  for (;;) {
    const op = w(pc);
    if (op === 0x4e75) break;                                              // rts
    if (op === 0x2079 || op === 0x2279) { pc += 6; continue; }                                   // movea.l abs.l,a0/a1
    if (op === 0x207a || op === 0x227a) { pc += 4; continue; }                                   // movea.l d16(pc),a0/a1
    if (op === 0x4c98) {                                                   // movem.w (a0)+,list
      const mask = w(pc + 2); if (mask & 0xff00) { console.error(`FAIL  ${name}: movem into address registers at ${pc.toString(16)}`); process.exit(1); }
      for (let r = 0; r < 8; r++) if (mask & (1 << r)) { reg[r] = src; src += 2; }
      pc += 4; continue;
    }
    if ((op & 0xf1ff) === 0x3018) { reg[(op >> 9) & 7] = src; src += 2; pc += 2; continue; }   // move.w (a0)+,Dn
    if ((op & 0xf1ff) === 0x8169) {                                        // or.w Dn,d16(a1)
      const r = (op >> 9) & 7; if (reg[r] === null) { console.error(`FAIL  ${name}: d${r} stored before loaded`); process.exit(1); }
      steps.push([reg[r], a1 + sw(pc + 2), 0]); pc += 4; continue;
    }
    if (op === 0x3358) { steps.push([src, a1 + sw(pc + 2), 1]); src += 2; pc += 4; continue; }  // move.w (a0)+,d16(a1)
    if (op === 0x41e8) { src += sw(pc + 2); pc += 4; continue; }           // lea d16(a0),a0
    if (op === 0x43e9) { a1 += sw(pc + 2); pc += 4; continue; }            // lea d16(a1),a1
    if (op === 0xd2fc) { a1 += sw(pc + 2); pc += 4; continue; }            // adda.w #imm,a1
    if (op === 0xd3fc) { a1 += sl(pc + 2); pc += 6; continue; }            // adda.l #imm,a1
    if (op === 0x4a79) {                                                   // tst.w abs.l ; Bcc
      const target = sl(pc + 2); const b = w(pc + 6); const cc = { 0x67: 'eq', 0x66: 'ne', 0x6c: 'ge', 0x6d: 'lt' }[b >> 8];
      if (!cc) { console.error(`FAIL  ${name}: tst.w followed by ${b.toString(16)}`); process.exit(1); }
      const hit = [...syms].find(([, a]) => a === 28 + target);          // a TOS absolute is an offset from TEXT
      if (!hit) { console.error(`FAIL  ${name}: tst.w of an unlabelled address`); process.exit(1); }
      steps.push(['test', hit[0], cc]);
      pc += 6 + ((b & 0xff) === 0 ? 4 : 2); continue;
    }
    console.error(`FAIL  ${name}: unsupported opcode ${op.toString(16)} at file offset ${pc.toString(16)}`); process.exit(1);
  }
  if (process.env.SPEEDCODE_SABOTAGE === 'skipone' && name === 'doLifeLine') steps.splice(100, 1);
  out[name] = { srcBytes: src, steps };
}
const body = Object.entries(out).map(([n, r]) => `  ${n}: { srcBytes: ${r.srcBytes}, steps: ${JSON.stringify(r.steps)} },`).join('\n');
const text = `// speedcode.js — GENERATED by work/tools/extract-speedcode.mjs from out.tos. Do not edit.
// Per routine: the bytes it reads from its source (a0) and its stores in order:
// [srcByteOff, dstByteOff (from a1 at entry), 0 = or.w | 1 = move.w], or ['test', label, cc].
export const SPEEDCODE = {
${body}
};
`;
const summary = Object.entries(out).map(([n, r]) => `${n}: ${r.steps.length} steps, ${r.srcBytes} source bytes`).join('; ');
if (check) {
  const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (have !== text) { console.log(`FAIL  speedcode.js is not what out.tos decodes to (${summary})`); process.exit(1); }
  console.log(`PASS  speedcode.js = out.tos decoded: ${summary}`); process.exit(0);
}
fs.writeFileSync(OUT, text);
console.log(`wrote ${path.relative(PROD, OUT)}: ${summary}`);
