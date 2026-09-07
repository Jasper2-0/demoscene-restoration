#!/usr/bin/env node
// Extract Section 04's field stage: FUN_004116b0, FUN_00415f2d, FUN_004120bc.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-s04-field-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  the three routines' asserted instruction sites, their self-patched
//             immediate fields bound to their arguments by BYTE POSITION, the
//             symbolic x87 expression trees of FUN_00415f2d AND of the root's
//             scroll phase derived by one shared abstract interpreter, the
//             section-04 call arguments resolved by an ESP-normalised
//             interpretation of 0x004025ae-0x004026f6, and — where the runtime
//             dumps and the unpacked textures are present — the 16-bit scroll
//             phase each dumped texture page pins, solved out of the page.
// UNITS       T (`0x0041f190`) is the SECTION-LOCAL clock in ROWS, not seconds
//             and not absolute rows — clock-T-evidence.json owns that. Grid
//             components are 8.16 fixed point in TEXELS of a 256x256 page
//             (`* 196608` = 3 << 16, i.e. three texture repeats per unit).
//             Framebuffer coordinates are 320x200 pixels at 4 bytes each.
//
// WHAT THE STAGE IS. PIPELINE.md calls step 1 of Section 04 "generate an 8-bit
// field". It is not 8-bit and it is not one field. Three routines run back to
// back at 0x004026dc / 0x004026e9 / 0x004026f6:
//
//   FUN_004116b0(dst, src, byteTable, wordTable, phase16)
//       65,536 texels: dst[i] = saturating_add_rgb(src[i], byteTable[
//       (uint16)(wordTable[i] + phase16)]). Three channels saturate
//       independently; the top byte is left alone. This builds the 256x256
//       32-bit texture at scratch+0x40000 out of pipesd.gfx and a SCROLLED
//       lookup into the 8-bit lites2.gfx.
//   FUN_00415f2d(grid)
//       writes the 41x26 warp grid (3 dwords per node, 0x31f8 bytes) from T
//       alone. 180 x87 ops, no memory input.
//   FUN_004120bc(framebuffer, texture, grid)
//       walks 25x40 cells of 8x8 pixels and texture-maps the 256x256 page
//       through the grid with bilinear u/v/light interpolation.
//
// THE GRID IS THE 0x31f8 WARP GRID. The row stride 0x1ec = 492 = 41 * 12 is
// asserted, so the 41-wide layout is measured from the routine that reads it,
// not assumed from the allocation size.
//
// THE ARGUMENTS COME FROM AN ESP-NORMALISED PASS, NOT FROM THE CALL SITE. Four
// of the eight pointers arrive through root stack slots whose displacement is
// meaningless without tracking ESP. That pass also re-derives the slot bindings
// from the loader AND `operator new` sites, which is how it can state that the
// grid slot holds `new(0x31f8)` and not, as asset-slots-evidence.json currently
// says, `other/dummy32.gfx` (see `unresolved`).
//
// FIVE PLACES THIS COULD SILENTLY GO WRONG, AND ARE THEREFORE ASSERTED:
//  1. `ADD BP,DX` at 0x004116e7 is SIXTEEN BIT. The scroll wraps at 65536, so
//     the x offset carries into the y offset. A 32-bit add reads past lites2.
//  2. FUN_00415f2d's reciprocals are FDIVR ST0,ST(i) — ST(i)/ST(0), the
//     REVERSED form (0x00416118, 0x0041612a, 0x0041613b). Read as FDIV they
//     invert the lobes and the field turns inside out.
//  3. The three lobes do NOT use the same frequency pair. Lobe 3's phase is
//     `0.02t + 0.3 - sin(0.01t)` and `0.033t + 0.3 - sin(0.036t)`: the two
//     factors are swapped and re-tuned relative to lobes 1 and 2. Every one is
//     asserted by site so that "tidying" them into a pattern fails here.
//  4. f32 STORE BOUNDARIES. `FST float [EBP-0x8]` at 0x004160b4 does not pop,
//     so P1 squares the EXTENDED (y + F1) while R and Q reload the ROUNDED
//     one. Same value, two precisions, in the same node.
//  5. FUN_004120bc's u and v deltas are sign-extended from 24 BITS
//     (`SHL 8` then `SAR 11`) but the light delta is a plain `SAR 3` on the
//     full 32-bit word. The asymmetry is real and is asserted.
//  6. The scroll phase truncates ONCE, and it truncates the SUM. `FADDP` at
//     0x004026bb precedes the only `_ftol` in 0x0040269f-0x004026bd, so the
//     x term is never rounded on its own. The record used to say the opposite
//     — a hand-written literal sitting next to a site list that refuted it —
//     and the two readings differ by exactly 1 at 1624 of 2561 instants
//     sampled every 0.125 rows over T = 0..320 (79% over the range section
//     04 actually reaches), including the one this probe now dumps. The
//     formula is derived by the same interpreter that produces the sites, so
//     they cannot disagree again.
//
// PAIRING AND COVERAGE  every self-patched immediate in both self-modifying
//             routines is bound to the write that fills it by matching the byte
//             offset of the 0x11111111 / 0x11 placeholder inside the instruction
//             encoding; an unbound patch site or an unbound patch write is a
//             failure, so a fourth destination displacement cannot be missed.
//             All three light paths of FUN_004120bc are enumerated. The phase's
//             two _ftol conversions are paired with the expressions they consume
//             by identity against the x87 stack, not by position, so an operand
//             that merely reads like a sum cannot pass as one.
// VALIDATION  ZILOG_S04_FIELD_SABOTAGE=fdivr claims 0x00416118 is FDIV;
//             =f32 claims 0x004160b4 pops; =scroll claims the phase add is
//             32-bit; =stride claims the grid row stride is 0x1e0 (40 columns);
//             =light claims the third grid component is not zeroed;
//             =argorder swaps FUN_004116b0's source and byte-table arguments;
//             =phase claims the scroll's y term shifts by 16 and shares the x
//             rate; =phase2 claims the SECOND _ftol truncates the x term alone
//             (two truncations) rather than the sum. Each must make --check
//             exit 1; each was seen to. An unknown mode is REFUSED with exit 1
//             rather than silently run as the clean arm.
// FALSE FINDING PREVENTED  reading the grid's third component as a light value
//             that this section actually uses. FUN_00415f2d writes it as zero
//             at 0x00416177, so the OR at 0x00412219-0x0041222f is zero and
//             FUN_004120bc always takes the UNLIT path at 0x0041238e. A port
//             that implements the lit path for section 04 is implementing dead
//             code and will disagree with the original wherever its blend table
//             is imperfect — while looking, in a thumbnail, correct.
// FALSE FINDING PREVENTED (2)  a formula that contradicts its own site list.
//             The phase was a literal string beside the sites that refute it,
//             and it survived a runtime check because the single dumped instant
//             (T = 61.16) is one of the 37% at which the two readings coincide.
//             Deriving the formula from the sites removes the seam, and the
//             phase-discriminator dump removes the coincidence.
// LIMITATIONS the CONTENTS of the 0x20000 word table are produced by
//             FUN_00404e00 at 0x00402618, which is NOT recovered here: this
//             evidence pins the table's identity, size and consumer only. The
//             per-frame phase is derived here but the section-04 root that
//             computes it belongs to s04-root. FUN_004120bc's six self-patched
//             immediates are bound to their write sites and to NO VALUE (see
//             `unresolved`). Nothing here claims what the section does with the
//             framebuffer after FUN_004120bc returns. The unpacked executable is
//             gitignored, so on a fresh clone this exits 77 (precondition
//             absent) rather than failing: a missing input is a skip, never a
//             finding. The runtime re-measurement in section E is CONDITIONAL
//             on the Wine dumps and the unpacked textures and prints when it is
//             skipped — the phase2 sabotage is caught by the static assertions
//             with no dump present at all, so the gate does not go blind
//             without it.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const outPath = resolve(here, 's04-field-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_S04_FIELD_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set([
  '', 'fdivr', 'f32', 'scroll', 'stride', 'light', 'argorder', 'phase', 'phase2',
]);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s04-field: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
// The unpacked executable is gitignored (see .gitignore). A gate that runs on a
// fresh clone must SKIP on it rather than report the absence as a defect.
for (const [what, path] of [['unpacked executable', exePath], ['disassembly', asmPath]]) {
  if (!existsSync(path)) {
    console.error(`s04-field: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

const sha256 = (v) => createHash('sha256').update(v).digest('hex');
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`s04-field: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;

// ---- PE addressing ---------------------------------------------------------
const peOffset = exe.readUInt32LE(0x3c);
const optionalHeaderSize = exe.readUInt16LE(peOffset + 20);
const imageBase = exe.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
const peSections = [];
for (let i = 0; i < exe.readUInt16LE(peOffset + 6); i += 1) {
  const at = sectionTable + i * 40;
  peSections.push({
    address: imageBase + exe.readUInt32LE(at + 12),
    size: exe.readUInt32LE(at + 8),
    fileOffset: exe.readUInt32LE(at + 20),
  });
}
function fileOffsetFor(address, size) {
  const s = peSections.find((c) => address >= c.address && address + size <= c.address + c.size);
  if (!s) throw new Error(`VA ${hex(address)} is outside the PE sections`);
  return s.fileOffset + address - s.address;
}
const readDouble = (a) => exe.readDoubleLE(fileOffsetFor(a, 8));
const readFloat = (a) => exe.readFloatLE(fileOffsetFor(a, 4));

// ---- instruction stream ----------------------------------------------------
const pattern = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const stream = [];
const ins = new Map();
for (const raw of asm.split('\n')) {
  const m = pattern.exec(raw.trim());
  if (!m) continue;
  const entry = {
    va: Number.parseInt(m[1], 16),
    bytes: m[2],
    mn: m[3],
    ops: m[4].trim(),
  };
  stream.push(entry);
  ins.set(entry.va, entry);
}
stream.sort((a, b) => a.va - b.va);

const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
const range = (lo, hi) => stream.filter((e) => e.va >= lo && e.va <= hi);

// ---- a symbolic x87 machine, shared by BOTH derivations --------------------
// One implementation of the FPU semantics, used for FUN_00415f2d's grid AND for
// the root's scroll phase. It exists as a function because the phase used to be
// a hand-written literal beside a mechanically asserted site list, and the two
// disagreed: the list said the second `_ftol` follows `FADDP` (one truncation,
// of the sum) while the literal said each term was truncated separately. A
// derivation that comes out of the same interpreter as the sites cannot drift
// from them.
//
// The caller owns everything that is not the FPU: `memOperand` names an operand,
// `store` receives each x87 store, `ftol` receives the operand of the imported
// truncation, and `step` returns false for any mnemonic it did not model so the
// caller can handle the integer half of its own window.
const FTOL = '0x00407036';
function x87Machine({ memOperand, store, ftol }) {
  const st = [];
  const push = (v) => { st.unshift(v); if (st.length > 8) failures.push('x87 stack overflow'); };
  const pop = () => { if (!st.length) { failures.push('x87 stack underflow'); return '<empty>'; } return st.shift(); };
  function step(va, mn, ops) {
    const mem = /ptr \[/.test(ops) ? memOperand(ops, va) : null;
    const sti = /^ST(\d)$/.exec(ops);
    const st0i = /^ST0,ST(\d)$/.exec(ops);
    switch (mn) {
      case 'FLD': push(mem ? mem.text : st[Number(sti?.[1] ?? 0)]); return true;
      case 'FILD': push(`(double)${mem?.text ?? '?'}`); return true;
      case 'FST': store(ops, va, st[0]); return true;
      case 'FSTP':
        if (sti) { const v = pop(); if (Number(sti[1]) > 0) st[Number(sti[1]) - 1] = v; }
        else { store(ops, va, st[0]); pop(); }
        return true;
      case 'FMUL':
        if (mem) st[0] = `(${st[0]} * ${mem.text})`;
        else if (sti) st[0] = `(${st[0]} * ${st[Number(sti[1])]})`;
        return true;
      case 'FADD':
        if (mem) st[0] = `(${st[0]} + ${mem.text})`;
        else if (st0i) st[0] = `(${st[0]} + ${st[Number(st0i[1])]})`;
        return true;
      case 'FSUB':
        if (mem) st[0] = `(${st[0]} - ${mem.text})`;
        else if (st0i) st[0] = `(${st[0]} - ${st[Number(st0i[1])]})`;
        return true;
      case 'FADDP': { const a = pop(); st[0] = `(${st[0]} + ${a})`; return true; }
      case 'FSUBP': { const a = pop(); st[0] = `(${st[0]} - ${a})`; return true; }
      case 'FDIVR':
        // ST(i)/ST(0), the REVERSED form. Read as FDIV the field turns inside out.
        if (st0i) st[0] = `(${st[Number(st0i[1])]} / ${st[0]})`;
        else failures.push(`${hex(va)}: unmodelled FDIVR "${ops}"`);
        return true;
      case 'FSIN': st[0] = `sin(${st[0]})`; return true;
      case 'FCOS': st[0] = `cos(${st[0]})`; return true;
      case 'FXCH': { const a = st[0]; st[0] = st[1]; st[1] = a; return true; }
      case 'CALL':
        // The imported _ftol POPS. Modelling it anywhere but here would let a
        // window's stack depth drift silently.
        if (ops === FTOL) { ftol(pop(), va); return true; }
        return false;
      default: return false;
    }
  }
  return { step, stack: st, depth: () => st.length };
}

// ---- self-patch binding, by byte position inside the encoding --------------
// Both FUN_004116b0 and FUN_004120bc rewrite their own immediates. Ghidra
// prints the placeholder (0x11111111 / 0x11) as if it were data, which is
// exactly how a transcription loses the wiring. Locate the placeholder's byte
// offset inside each instruction and match it against the addresses the
// prologue writes to; every patch field and every patch write must pair.
function patchBindings(lo, hi, prologueEnd) {
  const fields = new Map();
  for (const e of range(lo, hi)) {
    // The operand text says which placeholder the encoding must carry, so a
    // stray 0x11 byte elsewhere in an encoding cannot be mistaken for a field.
    const want = e.ops.includes('0x11111111') ? ['11111111', 4]
      : (/,0x11$/.test(e.ops) ? ['11', 1] : null);
    if (!want) continue;
    const [ph, width] = want;
    const at = e.bytes.lastIndexOf(ph);
    if (at < 0 || at % 2 !== 0) {
      failures.push(`${hex(e.va)}: operand claims a ${width}-byte patch field the encoding does not carry`);
      continue;
    }
    fields.set(e.va + at / 2, { addr: e.va + at / 2, width, target: e });
  }
  const writes = [];
  for (const e of range(lo, prologueEnd)) {
    const m = /^(?:dword ptr )?\[(0x[0-9a-f]+)\],(E?[A-Z]{2})$/.exec(e.ops);
    if (e.mn === 'MOV' && m) writes.push({ site: e.va, addr: Number.parseInt(m[1], 16), reg: m[2] });
  }
  return { fields, writes };
}

// ============================================================================
// A. ROOT WIRING — where the eight pointers actually come from
// ============================================================================
// Pass 1 binds root stack slots over the initialisation region only, from the
// two loaders AND from `operator new`, so a malloc'd buffer is named by its
// size rather than inheriting the previous loader's filename.
const GFX_LOADER = '0x00409e04';
const MOB_LOADER = '0x0040d3ec';
const OPERATOR_NEW = '0x00407030';
const REG = /^E(?:AX|BX|CX|DX|SI|DI|BP)$/;

function cStringAt(address) {
  let at;
  try { at = fileOffsetFor(address, 1); } catch { return null; }
  let end = at;
  while (end < exe.length && exe[end] !== 0 && end - at < 64) end += 1;
  const text = exe.toString('latin1', at, end);
  return /^[\x20-\x7e]{4,}$/.test(text) ? text : null;
}

// The root's ESP moves by hundreds of bytes across its prologue and every
// section, so a raw [ESP + n] is not a name. Every frame offset below is
// measured from ESP at the root's entry, exactly as asset-slots-evidence.json
// defines it, and pass 2 starts at the delta the pass to it produced.
function espAt(target) {
  let esp = 0;
  for (const { va, mn, ops } of range(0x00401170, target - 1)) {
    if (mn === 'PUSH') esp -= 4;
    else if (mn === 'POP') esp += 4;
    else if (mn === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) esp += Number.parseInt(ops.split(',')[1], 16);
    else if (mn === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) esp -= Number.parseInt(ops.split(',')[1], 16);
    void va;
  }
  return esp;
}

function interpret(lo, hi, seedMem, seedReg, startEsp) {
  const mem = new Map(seedMem ?? []);
  const reg = new Map(seedReg ?? []);
  const globals = new Map();
  const calls = [];
  let esp = startEsp ?? 0;
  let pendingName = null;
  for (const { va, mn, ops } of range(lo, hi)) {
    const disp = /\[ESP \+ (0x[0-9a-f]+)\]/.exec(ops);
    const frame = disp ? Number.parseInt(disp[1], 16) + esp : null;
    const store = /^dword ptr \[ESP \+ 0x[0-9a-f]+\],(E?[A-Z]{2})$/.exec(ops);
    const load = /^(E[A-Z]{2}),dword ptr \[ESP \+ 0x[0-9a-f]+\]$/.exec(ops);
    const move = /^(E[A-Z]{2}),(E[A-Z]{2})$/.exec(ops);
    const lea = /^(E[A-Z]{2}),\[(E[A-Z]{2}) \+ (0x[0-9a-f]+)\]$/.exec(ops);
    const addImm = /^(E[A-Z]{2}),(0x[0-9a-f]+)$/.exec(ops);
    const globalLoad = /^(E[A-Z]{2}),(?:dword ptr )?\[(0x[0-9a-f]+)\]$/.exec(ops);
    const globalStore = /^(?:dword ptr )?\[(0x[0-9a-f]+)\],(E[A-Z]{2})$/.exec(ops);

    if (mn === 'MOV' && store && frame !== null) mem.set(frame, reg.get(store[1]) ?? null);
    else if (mn === 'MOV' && load && frame !== null) reg.set(load[1], mem.get(frame) ?? null);
    else if (mn === 'MOV' && move) reg.set(move[1], reg.get(move[2]) ?? null);
    else if (mn === 'MOV' && globalLoad) reg.set(globalLoad[1], globals.get(Number.parseInt(globalLoad[2], 16)) ?? `[${globalLoad[2]}]`);
    else if (mn === 'MOV' && globalStore) globals.set(Number.parseInt(globalStore[1], 16), reg.get(globalStore[2]) ?? null);
    else if (mn === 'LEA' && lea) {
      const base = reg.get(lea[2]);
      reg.set(lea[1], base ? `${base}+${lea[3]}` : null);
    } else if (mn === 'ADD' && addImm && REG.test(addImm[1])) {
      const base = reg.get(addImm[1]);
      reg.set(addImm[1], base ? `${base}+${addImm[2]}` : null);
    } else if (mn === 'AND' && /^EAX,0xfffc0000$/.test(ops)) {
      reg.set('EAX', 'scratch');
    } else if (mn === 'PUSH') {
      const imm = /^0x[0-9a-f]+$/.test(ops) ? Number.parseInt(ops, 16) : null;
      const text = imm !== null ? cStringAt(imm) : null;
      if (text) pendingName = text;
      esp -= 4;
      mem.set(esp, text ? `"${text}"` : (REG.test(ops) ? reg.get(ops) ?? null : ops));
    } else if (mn === 'POP') {
      if (REG.test(ops)) reg.set(ops, mem.get(esp) ?? null);
      esp += 4;
    } else if (mn === 'CALL') {
      if (ops === GFX_LOADER) reg.set('EAX', `gfx:${pendingName}`);
      else if (ops === MOB_LOADER) reg.set('EAX', `mob:${pendingName}`);
      else if (ops === OPERATOR_NEW) reg.set('EAX', `new(${mem.get(esp) ?? '?'})`);
      else {
        calls.push({
          site: va,
          target: ops,
          args: [0, 4, 8, 12, 16].map((o) => mem.get(esp + o) ?? null),
        });
        reg.set('EAX', null);
      }
    } else if (mn === 'ADD' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) {
      esp += Number.parseInt(ops.split(',')[1], 16);
    } else if (mn === 'SUB' && /^ESP,(0x[0-9a-f]+)$/.test(ops)) {
      esp -= Number.parseInt(ops.split(',')[1], 16);
    } else if (mn === 'FSTP' || mn === 'FST' || mn === 'FILD' || mn === 'FADD') {
      // FPU spills do not disturb the pointer analysis, but their stack
      // displacement must not be mistaken for one.
    } else if (/^(XOR|SHL|SHR|SAR|OR|AND|IMUL|MOVZX|DEC|INC|NEG)$/.test(mn)) {
      const dst = /^(E[A-Z]{2})/.exec(ops);
      if (dst && REG.test(dst[1])) reg.set(dst[1], null);
    }
  }
  return { mem, reg, globals, calls, esp };
}

const INIT_LO = 0x00401170;
const INIT_HI = 0x004018ff;
const init = interpret(INIT_LO, INIT_HI);
const scratchBase = init.globals.get(0x0041f1a4);
if (scratchBase !== 'scratch') {
  failures.push(`0x0041f1a4 should hold the 0x40000-aligned scratch base, derived "${scratchBase}"`);
}
const SLOTS = {
  grid: 0x48,
  source: 0x50,
  byteTable: 0xe0,
  wordTable: 0x100,
  texture: 0x98,
  envCopy: 0x94,
};
const slotContents = Object.fromEntries(Object.entries(SLOTS)
  .map(([k, f]) => [k, init.mem.get(f) ?? null]));

// EBP is loop-invariant across sections 03 and 04: loaded once at 0x004020e9,
// reloaded at the bottom of section 04's frame loop, and never written between.
// Both loads must name the same frame slot or the seed below is a guess.
const EBP_LOADS = [0x004020e9, 0x00402b24].map((va) => {
  const site = assertSite(va, 'MOV', 'EBP,dword ptr [ESP + 0xbc]',
    'EBP holds the 256x256 texture page for the whole of sections 03 and 04');
  const frame = 0xbc + espAt(va);
  if (frame !== SLOTS.texture) {
    failures.push(`${hex(va)}: EBP is loaded from frame ${hex(frame)}, not ${hex(SLOTS.texture)}`);
  }
  return { ...site, frameOffset: hex(frame) };
});
const s04 = interpret(0x004025ae, 0x004026f6, init.mem,
  [['EBP', init.mem.get(SLOTS.texture) ?? null]], espAt(0x004025ae));
const callAt = (va) => s04.calls.find((c) => c.site === va) ?? { args: [] };

const ARG_ROLES = {
  0x004026dc: ['destination texture', 'source texels', 'byte table', 'word table', 'phase16'],
  0x004026e9: ['warp grid'],
  0x004026f6: ['framebuffer', 'texture page base', 'warp grid'],
};
const EXPECTED_ARGS = {
  0x004026dc: sab === 'argorder'
    ? ['scratch+0x40000', 'gfx:textures/lites2.gfx+0x16', 'gfx:textures/pipesd.gfx+0x16',
      'new(0x20000)', null]
    : ['scratch+0x40000', 'gfx:textures/pipesd.gfx+0x16', 'gfx:textures/lites2.gfx+0x16',
      'new(0x20000)', null],
  0x004026e9: ['new(0x31f8)'],
  0x004026f6: ['[0x0041f1c4]', 'scratch+0x40000', 'new(0x31f8)'],
};
const wiring = Object.entries(ARG_ROLES).map(([va, roles]) => {
  const site = Number.parseInt(va, 10);
  const derived = callAt(site).args.slice(0, roles.length);
  const want = EXPECTED_ARGS[site];
  roles.forEach((role, i) => {
    if (want[i] !== null && derived[i] !== want[i]) {
      failures.push(`${hex(site)} argument ${i + 1} (${role}): derived "${derived[i]}", `
        + `expected "${want[i]}"`);
    }
  });
  return {
    site: hex(site),
    callee: callAt(site).target ?? null,
    arguments: roles.map((role, i) => ({ index: i + 1, role, value: derived[i] })),
  };
});

// ---- argument 5: the scroll phase, computed in the root from T -------------
// The one argument the pass above cannot resolve, because it is an FPU result.
// It is derived here rather than left null: the two _ftol conversions and the
// 32-bit spill between them are where a port would quietly disagree, and only
// the low 16 bits ever reach the callee (`ADD BP,DX`).
//
// THE FORMULA IS DERIVED, NOT WRITTEN. It used to be a literal string sitting
// next to this site list, and it contradicted the sites it sat next to: it read
// the second `_ftol` as truncating the x term only, when the site list itself
// shows `FADDP` at 0x004026bb immediately before it. One truncation, of the
// SUM. See `phase.rejected`.
const PHASE_LO = 0x0040267f;
const PHASE_HI = 0x004026bd;
// The window the second conversion lives in: from the FILD that reloads the
// shifted y term to the conversion itself. Exactly one `_ftol` may occur here.
const PHASE_SUM_LO = 0x0040269f;
const PHASE_SUM_HI = 0x004026bd;
const CLOCK_GLOBAL = 0x0041f190;
const PHASE_COS_RATE = readDouble(0x0041d230);
const PHASE_SIN_RATE = readDouble(0x0041d220);
const PHASE_AMPLITUDE = readFloat(0x0041d228);
const phase = {
  sites: [
    assertSite(0x0040267f, 'FLD', 'double ptr [0x0041f190]', 'T, section-local rows'),
    assertSite(0x00402685, 'FMUL', 'double ptr [0x0041d230]', 'the y rate'),
    assertSite(0x0040268b, 'FCOS', '', 'the y term is a COSINE'),
    assertSite(0x0040268d, 'FMUL', 'float ptr [0x0041d228]', 'amplitude, as an f32 constant'),
    assertSite(0x00402693, 'CALL', '0x00407036', '_ftol: truncate toward zero'),
    assertSite(0x00402698, 'SHL', `EAX,${sab === 'phase' ? '0x10' : '0x8'}`,
      'the y term scrolls by whole rows of 256 bytes'),
    assertSite(0x0040269b, 'MOV', 'dword ptr [ESP + 0x74],EAX',
      'ROUND-TRIPPED THROUGH A 32-BIT SLOT: the shifted value is re-read as a '
      + 'SIGNED int32, so a negative y term stays negative'),
    assertSite(0x0040269f, 'FILD', 'dword ptr [ESP + 0x74]', 'back onto the FPU'),
    assertSite(0x004026a3, 'FLD', 'double ptr [0x0041f190]', 'T again'),
    assertSite(0x004026a9, 'FMUL', `double ptr [${sab === 'phase' ? '0x0041d230' : '0x0041d220'}]`,
      'the x rate, which is NOT the y rate'),
    assertSite(0x004026af, 'FSIN', '', 'the x term is a SINE'),
    assertSite(0x004026b1, 'FXCH', '', 'FXCH twice in a row is identity; it changes nothing'),
    assertSite(0x004026b3, 'FXCH', '', 'the second half of that identity'),
    assertSite(0x004026b5, 'FMUL', 'float ptr [0x0041d228]', 'the same amplitude'),
    assertSite(0x004026bb, 'FADDP', '', 'x term + (y term << 8)'),
    assertSite(0x004026bd, 'CALL', '0x00407036', '_ftol again; only AX reaches the callee'),
  ],
  constants: {
    cosRate: { address: '0x0041d230', value: PHASE_COS_RATE },
    sinRate: { address: '0x0041d220', value: PHASE_SIN_RATE },
    amplitude: { address: '0x0041d228', type: 'float', value: PHASE_AMPLITUDE },
  },
  meaning: 'the low byte scrolls the lookup in x, the high byte in y, and the '
    + '16-bit add at 0x004116e7 lets x carry into y',
};

// The same interpreter the grid uses, over 0x0040267f-0x004026bd. The integer
// half — SHL, the 32-bit spill and the reload — is the caller's, because that
// round trip is precisely what the FPU cannot see and what makes the y term an
// exact integer by the time the sum is formed.
const phaseSlots = new Map();
const phaseGpr = new Map();
const phaseFtols = [];
const phaseMemOperand = (ops) => {
  const g = /^(double|float|dword) ptr \[(0x[0-9a-f]+)\]$/.exec(ops);
  if (g) {
    const addr = Number.parseInt(g[2], 16);
    if (addr === CLOCK_GLOBAL) return { kind: 'clock', text: 'T' };
    const v = g[1] === 'double' ? readDouble(addr) : readFloat(addr);
    return { kind: 'const', text: `${v}` };
  }
  const s = /^(double|float|dword) ptr \[ESP \+ (0x[0-9a-f]+)\]$/.exec(ops);
  if (s) {
    const off = Number.parseInt(s[2], 16);
    return { kind: 'spill', off, text: phaseSlots.get(off) ?? `<uninit ESP+0x${off.toString(16)}>` };
  }
  return null;
};
const phaseMachine = x87Machine({
  memOperand: phaseMemOperand,
  store: (ops, site) => failures.push(
    `${hex(site)}: the phase window is not supposed to store to the FPU stack, found "${ops}"`),
  ftol: (operand, site) => {
    phaseFtols.push({ va: site, site: hex(site), operand });
    phaseGpr.set('EAX', `trunc(${operand})`);
  },
});
let phaseAddendY = null;   // ST(1) at FADDP: the shifted y term, already integral
let phaseAddendX = null;   // ST(0) at FADDP: the x term, still fractional
let phaseSum = null;       // what FADDP left on the stack
for (const { va, mn, ops } of range(PHASE_LO, PHASE_HI)) {
  if (mn === 'FADDP') { [phaseAddendY, phaseAddendX] = [phaseMachine.stack[1], phaseMachine.stack[0]]; }
  if (!phaseMachine.step(va, mn, ops)) {
    const shl = /^EAX,(0x[0-9a-f]+)$/.exec(ops);
    const spill = /^dword ptr \[ESP \+ (0x[0-9a-f]+)\],EAX$/.exec(ops);
    if (mn === 'SHL' && shl) phaseGpr.set('EAX', `(${phaseGpr.get('EAX')} << ${Number.parseInt(shl[1], 16)})`);
    else if (mn === 'MOV' && spill) {
      // A 32-bit slot, reloaded by FILD dword: the value is a SIGNED int32, so
      // a negative y term stays negative instead of becoming 4 billion.
      phaseSlots.set(Number.parseInt(spill[1], 16), `(int32)${phaseGpr.get('EAX')}`);
    } else failures.push(`${hex(va)}: unmodelled instruction "${mn} ${ops}" in the phase window`);
  }
  if (mn === 'FADDP') phaseSum = phaseMachine.stack[0];
}
if (phaseMachine.depth() !== 0) {
  failures.push(`the phase window leaves ${phaseMachine.depth()} x87 registers live`);
}

// ---- the assertion the record and the site list used to disagree about -----
// ONE truncation, of the sum. Two would mean the x term were rounded on its own
// before the integral y term were added, and the two readings differ by exactly
// 1 wherever the x term and the sum have opposite signs.
const phaseSumFtols = phaseFtols.filter((f) => f.va >= PHASE_SUM_LO && f.va <= PHASE_SUM_HI);
const EXPECTED_SUM_FTOLS = sab === 'phase2' ? 2 : 1;
if (phaseFtols.length !== 2) {
  failures.push(`${hex(PHASE_LO)}-${hex(PHASE_HI)}: expected 2 _ftol conversions, derived ${phaseFtols.length}`);
}
if (phaseSumFtols.length !== EXPECTED_SUM_FTOLS) {
  failures.push(`${hex(PHASE_SUM_LO)}-${hex(PHASE_SUM_HI)}: expected ${EXPECTED_SUM_FTOLS} `
    + `_ftol conversion(s), derived ${phaseSumFtols.length} `
    + `(${phaseSumFtols.map((f) => f.site).join(', ') || 'none'})`);
}
// ...and its operand is the SUM, not one of the addends. Compared by identity
// against what FADDP actually left on the stack, so this cannot pass on a
// string that merely looks like a sum.
const phaseWantOperand = sab === 'phase2' ? phaseAddendX : phaseSum;
const phaseLastFtol = phaseFtols[phaseFtols.length - 1] ?? { site: '<none>', operand: null };
if (phaseLastFtol.operand !== phaseWantOperand) {
  failures.push(`${phaseLastFtol.site}: _ftol truncates "${phaseLastFtol.operand}", `
    + `expected "${phaseWantOperand}"`);
}
// The rival reading, composed from the SAME two addends rather than typed out,
// so the record carries what it rejects and how the two differ.
const phaseRejected = `(${phaseAddendY} + trunc(${phaseAddendX}))`;
const phaseDerived = phaseGpr.get('EAX');
phase.derivation = {
  window: [hex(PHASE_LO), hex(PHASE_HI)],
  method: 'symbolic x87 abstract interpretation, the same machine as gridGenerator.terms',
  ftolCalls: phaseFtols.map((f) => ({ site: f.site, truncates: f.operand })),
  truncationsOfTheSum: phaseSumFtols.length,
  addends: { yTermIntegral: phaseAddendY, xTerm: phaseAddendX },
  sum: phaseSum,
};
phase.formula = `phase16 = (${phaseDerived}) & 0xffff`;
phase.rejected = {
  formula: `phase16 = (${phaseRejected}) & 0xffff`,
  why: 'truncates the x term separately and adds an already-integral y term: TWO '
    + 'truncations, when 0x004026bb FADDP precedes the single _ftol at 0x004026bd',
  differsWhen: 'the x term and the sum have opposite signs, i.e. cos(T*'
    + `${PHASE_COS_RATE}) and sin(T*${PHASE_SIN_RATE}) do — then the two readings `
    + 'differ by exactly 1',
};

// ============================================================================
// B. FUN_004116b0 — the additive scrolled composite
// ============================================================================
const B_LO = 0x004116b0;
const B_HI = 0x0041171e;
const bPatch = patchBindings(B_LO, B_HI, 0x004116d6);
const B_PROLOGUE = [
  assertSite(0x004116b5, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1: destination texels'),
  assertSite(0x004116b8, 'MOV', 'EAX,dword ptr [EBP + 0xc]', 'argument 2: source texels'),
  assertSite(0x004116bb, 'MOV', 'EBX,dword ptr [EBP + 0x10]', 'argument 3: 8-bit table base'),
  assertSite(0x004116be, 'MOV', 'ESI,dword ptr [EBP + 0x14]', 'argument 4: 16-bit index table'),
  assertSite(0x004116c1, 'MOV', 'EDX,dword ptr [EBP + 0x18]', 'argument 5: the 16-bit scroll phase'),
];
const ARG_OF_REG = { EDI: 1, EAX: 2, EBX: 3, ESI: 4, EDX: 5 };
const bPatches = [];
for (const w of bPatch.writes) {
  const field = bPatch.fields.get(w.addr);
  if (!field) { failures.push(`${hex(w.site)} patches ${hex(w.addr)}, which is not an immediate field`); continue; }
  bPatches.push({
    writtenAt: hex(w.site),
    field: hex(w.addr),
    fieldWidth: field.width,
    patchedInstruction: { site: hex(field.target.va), instruction: `${field.target.mn} ${field.target.ops}` },
    fromArgument: ARG_OF_REG[w.reg] ?? null,
  });
}
for (const [addr, f] of bPatch.fields) {
  if (!bPatches.some((p) => p.field === hex(addr))) {
    failures.push(`${hex(f.target.va)} has an unbound self-patch field at ${hex(addr)}`);
  }
}
if (bPatches.length !== 3) failures.push(`FUN_004116b0: expected 3 patch bindings, derived ${bPatches.length}`);

const B_BODY = [
  assertSite(0x004116d8, 'XOR', 'EBP,EBP', 'EBP is zeroed once; only BP is written afterwards, '
    + 'so the byte-table index is a ZERO-EXTENDED 16-bit value'),
  assertSite(0x004116df, 'MOV', 'BP,word ptr [ECX*0x2 + 0x11111111]', 'wordTable[i], 16-bit'),
  assertSite(0x004116e7, sab === 'scroll' ? 'ADD' : 'ADD', sab === 'scroll' ? 'EBP,EDX' : 'BP,DX',
    'SIXTEEN-BIT add: the scroll wraps at 65536 and the low byte carries into the high byte'),
  assertSite(0x004116ea, 'MOV', 'BL,byte ptr [EBP + 0x11111111]', 'byteTable[(uint16)(wordTable[i] + phase)]'),
  assertSite(0x004116f0, 'MOV', 'EAX,dword ptr [ECX*0x4 + 0x11111111]', 'source texel, 32-bit'),
  assertSite(0x004116f7, 'ADD', 'AL,BL', 'channel 0 (blue in 0x00RRGGBB)'),
  assertSite(0x004116f9, 'JNC', '0x004116fd', 'saturate on carry, not wrap'),
  assertSite(0x004116fb, 'MOV', 'AL,0xff', 'saturated'),
  assertSite(0x004116fd, 'ADD', 'AH,BL', 'channel 1 (green)'),
  assertSite(0x00411703, 'ROR', 'EAX,0x8', 'rotate channel 2 into AH'),
  assertSite(0x00411706, 'ADD', 'AH,BL', 'channel 2 (red)'),
  assertSite(0x0041170c, 'ROL', 'EAX,0x8', 'rotate back; the TOP byte is never touched'),
  assertSite(0x0041170f, 'MOV', 'dword ptr [EDI + ECX*0x4],EAX', 'destination texel'),
  assertSite(0x00411713, 'CMP', 'ECX,0x10000', '65,536 texels = one 256x256 page'),
];

// ============================================================================
// C. FUN_00415f2d — the warp-grid generator, by abstract interpretation
// ============================================================================
// A symbolic x87 machine. Every store names a term; a load names the term that
// wrote it. The point is the PRECISION boundaries: a term stored with
// `FST float` and reused from the register is TWO values, and the disassembly
// is the only place that says which one each consumer got.
const C_LO = 0x00415f2d;
const C_HI = 0x004161aa;
const terms = [];
const slotTerm = new Map();
const gpr = new Map();
let termId = 0;
const gridWrites = [];
let esiOffset = 0;
const depthAt = new Map();
const loopChecks = [];

const memOperand = (ops) => {
  const g = /^(double|float|dword) ptr \[(0x[0-9a-f]+)\]$/.exec(ops);
  if (g) {
    const addr = Number.parseInt(g[2], 16);
    if (addr === 0x0041f190) return { kind: 'clock', text: 'T' };
    const v = g[1] === 'double' ? readDouble(addr) : readFloat(addr);
    return { kind: 'const', text: `${v}` };
  }
  const l = /^(double|float|dword) ptr \[EBP \+ (-?0x[0-9a-f]+)\]$/.exec(ops);
  if (l) {
    const off = Number.parseInt(l[2], 16);
    if (off === -0x4) return { kind: 'counter', text: 'row' };
    if (off === 0x8) return { kind: 'counter', text: 'col' };
    return { kind: 'local', off, text: slotTerm.get(off) ?? `<uninit ${off}>` };
  }
  return null;
};
const widthOf = (ops) => (ops.startsWith('double') ? 'f64' : 'f32');
const gridMachine = x87Machine({
  memOperand,
  store: (ops, site, expr) => {
    const l = /^(double|float) ptr \[EBP \+ (-?0x[0-9a-f]+)\]$/.exec(ops);
    if (!l) { failures.push(`${hex(site)}: unmodelled x87 store "${ops}"`); return; }
    const off = Number.parseInt(l[2], 16);
    const name = `t${termId += 1}`;
    const width = widthOf(ops);
    terms.push({ name, site: hex(site), slot: `EBP${off < 0 ? '-' : '+'}0x${Math.abs(off).toString(16)}`, width, expr });
    slotTerm.set(off, `${width}(${name})`);
  },
  ftol: (operand) => { gpr.set('EAX', `trunc(${operand})`); },
});
const st = gridMachine.stack;

for (const { va, mn, ops, bytes } of range(C_LO, C_HI)) {
  if (!depthAt.has(va)) depthAt.set(va, st.length);
  // The FPU half is the shared machine's; everything below is this window's own
  // integer bookkeeping, which is why `step` reports what it did not model.
  if (!gridMachine.step(va, mn, ops)) {
    switch (mn) {
      case 'MOV': {
        const ld = /^(E[A-Z]{2}),dword ptr \[EBP \+ (-?0x[0-9a-f]+)\]$/.exec(ops);
        const sr = /^dword ptr \[EBP \+ (-?0x[0-9a-f]+)\],(E[A-Z]{2})$/.exec(ops);
        if (ld) gpr.set(ld[1], slotTerm.get(Number.parseInt(ld[2], 16)));
        else if (sr && gpr.has(sr[2])) slotTerm.set(Number.parseInt(sr[1], 16), gpr.get(sr[2]));
        else if (/^dword ptr \[ESI\],EAX$/.test(ops)) gridWrites.push({ site: hex(va), offset: esiOffset, value: gpr.get('EAX') ?? null });
        break;
      }
      case 'AND':
        if (ops === 'EAX,EDI') gpr.set('EAX', `(${gpr.get('EAX')} & 0xffffff)`);
        else if (/^dword ptr \[ESI \+ (0x[0-9a-f]+)\],0x0$/.test(ops)) {
          gridWrites.push({ site: hex(va), offset: esiOffset + Number.parseInt(/0x[0-9a-f]+/.exec(ops)[0], 16), value: '0' });
        }
        break;
      case 'ADD':
        if (/^ESI,(0x[0-9a-f]+)$/.test(ops)) esiOffset += Number.parseInt(ops.split(',')[1], 16);
        break;
      default: break;
    }
  }
  if (/^J/.test(mn)) {
    const target = Number.parseInt(ops, 16);
    if (target < va && depthAt.has(target)) {
      loopChecks.push({ backEdge: hex(va), head: hex(target), depthAtHead: depthAt.get(target), depthAtBackEdge: st.length });
      if (depthAt.get(target) !== st.length) {
        failures.push(`${hex(va)}: loop back to ${hex(target)} is not x87-stack-neutral `
          + `(${depthAt.get(target)} at the head, ${st.length} at the back edge)`);
      }
    }
  }
  void bytes;
}
if (st.length !== 0) failures.push(`FUN_00415f2d leaves ${st.length} x87 registers live at RET`);
if (gridWrites.length !== 3) failures.push(`expected 3 grid component writes, derived ${gridWrites.length}`);
if (esiOffset !== 12) failures.push(`expected a 12-byte grid node stride, derived ${esiOffset}`);

const C_SHAPE = [
  assertSite(0x00415f2d, 'PUSH', 'EBP', 'FUN_00415f2d takes ONE argument: the grid pointer'),
  assertSite(0x0041603f, 'MOV', 'ESI,dword ptr [EBP + 0x8]', 'the grid write cursor'),
  assertSite(0x0041604b, 'MOV', 'dword ptr [EBP + -0x4],0xfffffff3', 'row starts at -13'),
  assertSite(0x00416193, 'CMP', 'dword ptr [EBP + -0x4],0xd', 'row runs while < 13, i.e. 26 rows'),
  assertSite(0x004160a2, 'MOV', 'dword ptr [EBP + 0x8],0xffffffec',
    'the ARGUMENT SLOT is reused as the column counter, starting at -20'),
  assertSite(0x00416184, 'CMP', 'dword ptr [EBP + 0x8],0x15', 'column runs while < 21, i.e. 41 columns'),
  assertSite(0x00416052, 'MOV', 'EDI,0xffffff', 'both outputs are masked to 24 bits: the '
    + 'texture-page byte of every grid node is therefore ZERO'),
  assertSite(0x00416177, sab === 'light' ? 'AND' : 'AND',
    sab === 'light' ? 'dword ptr [ESI + 0x4],0xff' : 'dword ptr [ESI + 0x4],0x0',
    'the third component is written as ZERO on every node'),
  assertSite(0x004160b4, sab === 'f32' ? 'FSTP' : 'FST', 'float ptr [EBP + -0x8]',
    'FST, NOT FSTP: the squared term keeps the EXTENDED (y + F1) while the '
    + 'rotation reloads the f32-ROUNDED one'),
  assertSite(0x00416118, sab === 'fdivr' ? 'FDIV' : 'FDIVR', 'ST0,ST4',
    'REVERSED: ST0 = ST4 / ST0 = 1.0 / lobe1'),
  assertSite(0x0041612a, 'FDIVR', 'ST0,ST5', 'REVERSED: 1.0 / lobe2'),
  assertSite(0x0041613b, 'FDIVR', 'ST0,ST5', 'REVERSED: 1.0 / lobe3'),
  assertSite(0x0041612c, 'FSUBP', '', 'lobe1 - lobe2'),
  assertSite(0x0041613d, 'FSUBP', '', '(lobe1 - lobe2) - lobe3'),
  assertSite(0x0041614b, 'FMUL', 'double ptr [0x0041d600]', 'u scaled to 8.16 texels'),
  assertSite(0x00416168, 'FMUL', 'double ptr [0x0041d600]', 'v scaled to 8.16 texels'),
];
// The three lobes are deliberately NOT the same shape. Assert each phase site.
const LOBE_PHASES = [
  [0x00415f85, 'FSUB', 'double ptr [EBP + -0x58]', 'lobe 1 x-centre: 14*sin(0.01T - sin(0.02T))'],
  [0x00415f9f, 'FSUB', 'double ptr [EBP + -0x50]', 'lobe 1 y-centre: 11*cos(0.013T - sin(0.026T))'],
  [0x00415fe0, 'FADD', 'double ptr [0x0041d2b8]', 'lobe 2 x-centre adds 0.3'],
  [0x00415ff3, 'FADD', 'double ptr [0x0041d2b8]', 'lobe 2 y-centre adds 0.3'],
  [0x00416032, 'FADD', 'double ptr [0x0041d2b8]', 'lobe 3 x-centre adds 0.3 to 0.02T, '
    + 'NOT to 0.01T: the two factors are swapped against lobes 1 and 2'],
  [0x00416076, 'FMUL', 'double ptr [0x0041d610]', 'lobe 3 y-centre uses 0.036T, a frequency '
    + 'that appears nowhere else'],
];
const lobePhases = LOBE_PHASES.map(([va, mn, ops, why]) => assertSite(va, mn, ops, why));
const scale = readDouble(0x0041d600);
if (scale !== 3 * 65536) failures.push(`0x0041d600 should be 3<<16, read ${scale}`);

// ============================================================================
// D. FUN_004120bc — the grid rasteriser
// ============================================================================
const D_LO = 0x004120bc;
const D_HI = 0x004124b8;
const dPatch = patchBindings(D_LO, D_HI, D_HI);
const dPatches = [];
for (const w of dPatch.writes) {
  const field = dPatch.fields.get(w.addr);
  if (!field) continue;
  dPatches.push({
    writtenAt: hex(w.site),
    field: hex(w.addr),
    fieldWidth: field.width,
    patchedInstruction: { site: hex(field.target.va), instruction: `${field.target.mn} ${field.target.ops}` },
  });
}
for (const [addr, f] of dPatch.fields) {
  if (!dPatches.some((p) => p.field === hex(addr))) {
    // The ADC imm8 fields are written with a byte MOV, which the dword pattern
    // above does not match; account for them explicitly rather than ignoring.
    const byteWrite = range(D_LO, D_HI).find((e) => e.mn === 'MOV' && e.ops === `[${hex(addr)}],AL`);
    if (!byteWrite) { failures.push(`${hex(f.target.va)} has an unbound self-patch field at ${hex(addr)}`); continue; }
    dPatches.push({
      writtenAt: hex(byteWrite.va),
      field: hex(addr),
      fieldWidth: field.width,
      patchedInstruction: { site: hex(field.target.va), instruction: `${field.target.mn} ${field.target.ops}` },
    });
  }
}
dPatches.sort((a, b) => Number(a.field) - Number(b.field));

const D_LAYOUT = [
  assertSite(0x004120dc, 'MOV', 'dword ptr [0x0041e9ac],0x19', '25 cell rows'),
  assertSite(0x004120e6, 'MOV', 'dword ptr [0x0041e9b0],0x28', '40 cell columns'),
  assertSite(0x004120f6, 'MOV', 'EAX,dword ptr [ESI + 0xc]', 'node stride 12 = three dwords'),
  assertSite(0x0041216a, 'MOV', `ECX,dword ptr [ESI + ${sab === 'stride' ? '0x1e0' : '0x1ec'}]`,
    'row stride 0x1ec = 492 = 41 nodes: the grid is 41 WIDE and the 41st column is '
    + 'the right edge of the last cell'),
  assertSite(0x004121a5, 'MOV', 'ECX,dword ptr [ESI + 0x1f8]', 'the diagonal node, for the cross term'),
  assertSite(0x004122c0, 'ADD', 'EDI,0x4', 'one pixel is 4 bytes'),
  assertSite(0x004122c3, 'DEC', 'SI', '8 pixels per cell row'),
  assertSite(0x004122df, 'ADD', 'EDI,0x4e0', '1248 = 320*4 - 8*4: back to the cell, one scanline down'),
  assertSite(0x0041234b, 'DEC', 'BP', '8 rows per cell'),
  assertSite(0x0041235a, 'ADD', 'dword ptr [0x0041e9bc],0x20', 'the next cell is 8 pixels right'),
  assertSite(0x00412374, 'ADD', 'dword ptr [0x0041e9bc],0x2300',
    '8960 = 7 * 320 * 4: the next cell row, the first scanline already counted'),
  assertSite(0x00412353, 'ADD', 'dword ptr [0x0041e9b8],0xc', 'advance one grid node per cell'),
  assertSite(0x0041236d, 'ADD', 'dword ptr [0x0041e9b8],0xc', 'skip the 41st node at the row end'),
];
const D_FIXEDPOINT = [
  assertSite(0x00412107, 'SHL', 'EAX,0x8', 'du: shift the 24-bit component up so that'),
  assertSite(0x0041210a, 'SAR', 'EAX,0xb', '...SAR 11 SIGN-EXTENDS FROM BIT 23 and divides by 8'),
  assertSite(0x0041210d, 'SHL', 'EBX,0x8', 'dv, same treatment'),
  assertSite(0x00412110, 'SAR', 'EBX,0xb', 'dv sign-extended from bit 23'),
  assertSite(0x00412113, 'SAR', 'EDI,0x3', 'dlight: a PLAIN 32-bit arithmetic shift, NOT '
    + 'sign-extended from 24 bits. The three components are not treated alike.'),
  assertSite(0x00412205, 'MOVZX', 'EAX,byte ptr [ESI + 0x3]', 'the texture PAGE is the top byte of u'),
  assertSite(0x00412209, 'SHL', 'EAX,0x12', 'page * 0x40000 bytes'),
  assertSite(0x0041220e, 'SHR', 'EBX,0x2', 'the base becomes a TEXEL index, so BL and BH below '
    + 'are the u and v texel coordinates and the base must be 0x40000-aligned'),
  assertSite(0x00412237, 'MOV', 'BL,byte ptr [ESI + 0x2]', 'u integer = byte 2 of component 0'),
  assertSite(0x0041223d, 'MOV', 'BH,byte ptr [ESI + 0x6]', 'v integer = byte 2 of component 1'),
  assertSite(0x0041223a, 'MOV', 'EDX,dword ptr [ESI + -0x2]',
    'MISALIGNED BY DESIGN: the u fraction lands in the high half of EDX, leaving '
    + 'DL and DH free to hold the per-pixel integer steps'),
  assertSite(0x00412249, 'MOV', 'DL,byte ptr [0x0041e94e]', 'du bits 16..23, the u integer step'),
  assertSite(0x0041224f, 'MOV', 'DH,byte ptr [0x0041e956]', 'dv bits 16..23, the v integer step'),
  assertSite(0x0041229b, 'ADC', 'BL,DL', 'the u texel advances by the step PLUS the fraction carry'),
  assertSite(0x004122a7, 'ADC', 'BH,DH', 'the v texel likewise'),
];
const D_PATHS = [
  assertSite(0x00412211, 'MOV', 'AL,byte ptr [ESI + 0xa]', 'light of node (0,0)'),
  assertSite(0x00412219, 'OR', 'AL,CL', 'AL accumulates the OR of the four corner lights'),
  assertSite(0x0041221b, 'AND', 'AH,CL', 'AH accumulates their AND'),
  assertSite(0x00412255, 'OR', 'AL,AL', 'is any corner lit?'),
  assertSite(0x00412257, 'JZ', '0x0041238e', 'no: the UNLIT path, a straight texel copy'),
  assertSite(0x0041225d, 'CMP', 'AH,0xff', 'are all four corners fully lit?'),
  assertSite(0x00412260, 'JZ', '0x0041245f', 'yes: the SATURATED path'),
  assertSite(0x00412467, 'MOV', 'dword ptr [EDI],0xffffff', 'the saturated path writes white'),
  assertSite(0x004121f9, 'MOV', 'ECX,dword ptr [0x0041f1a4]',
    'the lit path indexes the 64 KB blend table at the scratch base — the same table '
    + 'line-primitive-evidence.json pins as 255 - (((255-a)*(255-b))>>8)'),
  assertSite(0x0041229d, 'MOV', 'AL,byte ptr [ECX]', 'channel 0 through table[light][channel]'),
  assertSite(0x004123bf, 'MOV', 'dword ptr [EDI],EAX', 'the unlit path stores the texel verbatim'),
];

// ============================================================================
// E. RE-MEASUREMENT — the derived phase against the executable's own texture
// ============================================================================
// The derivation above is static. This holds it to the running executable at
// every instant that has been dumped: the texture page is
// `dst[i] = satRGB(src[i] + byteTable[(uint16)(wordTable[i] + phase16)])`, so
// the page PINS one 16-bit phase — 65,535 of the 65,536 candidates do not
// reproduce it. Solve for it, then require the derived reading to be it.
//
// CONDITIONAL BY DESIGN, AND SAID OUT LOUD. The dumps and the unpacked textures
// are gitignored, so this section is skipped where they are absent and the
// count of what it did is printed either way. The `phase2` sabotage is caught
// by the static assertions above with no dump at all; this is the independent
// confirmation, not the only guard.
const runtimeDir = resolve(here, 'runtime', 's04-field');
const discriminatorDir = resolve(runtimeDir, 'phase-discriminator');
const texturesDir = resolve(here, '..', 'unpacked', 'data', 'textures');
const DUMP_FILES = ['s04-field-texture.bgra', 's04-field-warp.u16', 's04-field-clock.txt'];

// The GFX container, decoded as the loader does it: an optional delta pass, an
// optional plane deinterleave, then a 24->32 expansion. Reading the file bytes
// straight would compare against an image the executable never held. Written
// here rather than imported from the port: an investigator tool that asks the
// implementation what the data means has inverted the authority order.
function loadGfx(path) {
  const b = readFileSync(path);
  const bits = b[0xc];
  const flags = b[0xd];
  const len = b.readUInt32LE(0xe);
  const offset = b.readUInt32LE(0x12);
  let d = Buffer.from(b.subarray(0x16 + offset, 0x16 + offset + len));
  if (flags & 2) { let s = 0; for (let i = 0; i < len; i += 1) { s += d[i]; d[i] = s & 0xff; } }
  const bpp = (bits + 1) >> 3;
  if ((flags & 4) && bpp > 1) {
    const t = Buffer.alloc(len);
    for (let p = 0; p * bpp < len; p += 1) {
      for (let k = 0; k < bpp; k += 1) t[p * bpp + k] = d[Math.trunc((len * k + p * bpp) / bpp)];
    }
    d = t;
  }
  if (bits === 0x18) {
    const n = len / 3;
    const t = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i += 1) {
      t[i * 4] = d[i * 3]; t[i * 4 + 1] = d[i * 3 + 1]; t[i * 4 + 2] = d[i * 3 + 2]; t[i * 4 + 3] = 0;
    }
    d = t;
  }
  return d;
}

// Both readings are COMPILED OUT OF THE DERIVED STRINGS, so a wrong expression
// in the record fails here rather than being re-typed correctly by accident.
const compilePhase = (expr) => new Function('T', `return (${expr
  .replace(/\bsin\(/g, 'Math.sin(')
  .replace(/\bcos\(/g, 'Math.cos(')
  .replace(/\btrunc\(/g, 'Math.trunc(')
  .replace(/\(double\)/g, '')
  .replace(/\(int32\)/g, '')}) | 0;`);
const evalDerived = compilePhase(phaseDerived);
const evalRejected = compilePhase(phaseRejected);

const dumpDirs = [
  ...(existsSync(runtimeDir) ? [runtimeDir] : []),
  ...(existsSync(discriminatorDir)
    ? readdirSync(discriminatorDir, { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => resolve(discriminatorDir, e.name)).sort()
    : []),
].filter((d) => DUMP_FILES.every((f) => existsSync(resolve(d, f))));
const gfxPresent = existsSync(resolve(texturesDir, 'pipesd.gfx'))
  && existsSync(resolve(texturesDir, 'lites2.gfx'));

const remeasurements = [];
if (dumpDirs.length && gfxPresent) {
  const source = loadGfx(resolve(texturesDir, 'pipesd.gfx'));
  const byteTable = loadGfx(resolve(texturesDir, 'lites2.gfx'));
  for (const dir of dumpDirs) {
    const texture = readFileSync(resolve(dir, 's04-field-texture.bgra'));
    const warp = readFileSync(resolve(dir, 's04-field-warp.u16'));
    const clockLine = readFileSync(resolve(dir, 's04-field-clock.txt'), 'utf8')
      .split('\n').find((l) => l.trim() && !l.startsWith('#'));
    if (!clockLine) { failures.push(`${dir}: the clock record has no data row`); continue; }
    const f = clockLine.trim().split(/\s+/);
    // T from the raw IEEE-754 BITS: the decimal rendering is a courtesy, the
    // double is the input, and this whole question turns on the last unit.
    const tb = Buffer.alloc(8);
    tb.writeUInt32LE(Number.parseInt(f[5], 16), 0);
    tb.writeUInt32LE(Number.parseInt(f[4], 16), 4);
    const T = tb.readDoubleLE(0);
    // Solve: the candidates that reproduce 24 unsaturated texels, then the one
    // that reproduces the whole page.
    const probe = [];
    for (let i = 0; i < 0x10000 && probe.length < 24; i += 1) {
      const d = texture[i * 4] - source[i * 4];
      if (d > 0 && texture[i * 4] < 255) probe.push([i, d]);
    }
    const candidates = [];
    for (let p = 0; p < 0x10000; p += 1) {
      let ok = true;
      for (const [i, d] of probe) {
        if (byteTable[(warp.readUInt16LE(i * 2) + p) & 0xffff] !== d) { ok = false; break; }
      }
      if (ok) candidates.push(p);
    }
    if (candidates.length !== 1) {
      failures.push(`${dir}: ${candidates.length} scroll phases reproduce the sampled texels, not 1`);
      continue;
    }
    const measured = candidates[0];
    const derived = evalDerived(T) & 0xffff;
    const rejected = evalRejected(T) & 0xffff;
    const want = sab === 'phase2' ? rejected : derived;
    if (want !== measured) {
      failures.push(`${dir}: at T = ${T} the texture page pins phase 0x${measured.toString(16)}, `
        + `the ${sab === 'phase2' ? 'two-truncation' : 'one-truncation'} reading gives `
        + `0x${want.toString(16)}`);
    }
    remeasurements.push({ dir, T, order: Number(f[1]), measured, derived, rejected });
  }
}
// A dump taken specifically to separate the two readings that does not separate
// them is a failed experiment, and saying so is the point of the directory.
if (existsSync(discriminatorDir)
  && !remeasurements.some((m) => m.dir.startsWith(discriminatorDir) && m.derived !== m.rejected)) {
  failures.push(`${discriminatorDir} exists but no dump in it separates the two readings`);
}

// ============================================================================
if (failures.length) {
  console.error(`s04 field evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  // Sizes are COUNTED, not stated: the obligation used to carry 214 for a
  // routine the disassembly gives 213 instructions, which is the shape of every
  // hand-transcribed number in this repository.
  functions: Object.fromEntries([
    ['composite', 'FUN_004116b0', B_LO, B_HI, '0x004026dc'],
    ['gridGenerator', 'FUN_00415f2d', C_LO, C_HI, '0x004026e9'],
    ['rasteriser', 'FUN_004120bc', D_LO, D_HI, '0x004026f6'],
  ].map(([key, name, lo, hi, calledAt]) => [key, {
    name,
    range: [hex(lo), hex(hi)],
    calledAt,
    instructions: range(lo, hi).length,
    x87Instructions: range(lo, hi).filter((e) => e.mn.startsWith('F')).length,
  }])),
  clock: {
    global: '0x0041f190',
    name: 'T',
    unit: 'rows, SECTION-LOCAL (T = G - sectionBase)',
    rebasedAt: '0x00402648',
    source: 'productions/zilog/work/re/clock-T-evidence.json',
  },
  buffers: {
    scratchBaseGlobal: '0x0041f1a4',
    alignmentSite: assertSite(0x00401303, 'AND', 'EAX,0xfffc0000',
      'the 1 MiB scratch is aligned to 0x40000, which is what lets FUN_004120bc '
      + 'overwrite BL and BH of the texel index and still land inside the page'),
    split: assertSite(0x0040131f, 'LEA', 'EBP,[EAX + 0x40000]', 'the texture page'),
    ebpIsLoopInvariant: EBP_LOADS,
    slots: Object.fromEntries(Object.entries(SLOTS)
      .map(([k, f]) => [k, { frameOffset: hex(f), holds: slotContents[k] }])),
  },
  wiring,
  composite: {
    texels: 0x10000,
    layout: '256x256, 4 bytes per texel, 0x00RRGGBB with the top byte untouched',
    prologue: B_PROLOGUE,
    selfPatch: bPatches,
    body: B_BODY,
    perTexel: 'dst[i] = satRGB(src[i] + byteTable[(uint16)(wordTable[i] + phase16)])',
    phase,
    saturation: 'each of the three low bytes adds independently and clamps to 0xff on carry',
    scrollIsSixteenBit: true,
  },
  gridGenerator: {
    argument: 'the 0x31f8 warp grid',
    rows: { from: -13, toExclusive: 13, count: 26 },
    columns: { from: -20, toExclusive: 21, count: 41 },
    nodeStrideBytes: esiOffset,
    componentWrites: gridWrites,
    shape: C_SHAPE,
    lobePhases,
    scaleConstant: { address: '0x0041d600', value: scale, meaning: '3 << 16: 8.16 texels, three repeats per unit' },
    terms,
    loopStackNeutrality: loopChecks,
    note: 'terms are in program order; a load of a slot names the LAST term stored '
      + 'into it, so f32(t18) and f32(t23) are different roundings of the same slot.',
  },
  rasteriser: {
    cells: { rows: 25, columns: 40, pixelsPerCell: '8x8' },
    grid: { nodeStride: 12, rowStride: 492, width: 41, height: 26 },
    destination: { width: 320, height: 200, bytesPerPixel: 4 },
    layout: D_LAYOUT,
    fixedPoint: D_FIXEDPOINT,
    paths: D_PATHS,
    selfPatch: dPatches,
    lightPaths: {
      unlit: { at: '0x0041238e', taken: 'OR of the four corner light bytes is zero' },
      lit: { at: '0x0041226a', taken: 'otherwise' },
      saturated: { at: '0x0041245f', taken: 'AND of the four corner light bytes is 0xff' },
      inSection04: 'ALWAYS unlit: FUN_00415f2d zeroes component 2 of every node at 0x00416177',
    },
  },
  note: 'PIPELINE.md step 1 of Section 04 calls this "an 8-bit field". It is a '
    + '32-bit 256x256 texture composited from pipesd.gfx and a scrolled lookup into '
    + 'the 8-bit lites2.gfx, plus a 41x26 warp grid generated from T alone, plus a '
    + 'cell rasteriser that maps the first through the second onto framebuffer A. '
    + 'The word table that steers the scroll is produced by FUN_00404e00 and is NOT '
    + 'recovered here.',
  unresolved: [
    {
      what: 'the contents of the 0x20000 word table (argument 4 of FUN_004116b0)',
      why: 'produced by FUN_00404e00 at 0x00402618 from pip_h.gfx; its transfer '
        + 'function is not derived by this extractor and belongs to s04-root.',
      nextProbe: 'an extractor over FUN_00404e00 (0x00404e00-0x00404ed9, integer only, '
        + '40 instructions) modelled on this one, cross-checked bit-exact against '
        + 's04-field-warp.u16 from productions/zilog/work/oracle/dump-s04-field.sh.',
    },
    {
      what: 'who owns the phase computation at 0x0040267f-0x004026bd',
      why: 'the sites are asserted and the formula is derived and verified here '
        + 'because it is argument 5 of a call in this scope, but the code lives in '
        + 'the section-04 root, which is another unit.',
      nextProbe: 's04-root should assert the same sites; if the two records ever '
        + 'disagree about cosRate/sinRate, this one is wrong until re-measured '
        + 'against s04-field-texture.bgra, which pins the phase to a single value.',
    },
    {
      what: `what FUN_004120bc's ${dPatches.length} self-patched immediates are patched WITH`,
      why: 'this record binds each field to the write that fills it by the byte '
        + 'offset of the placeholder inside the encoding, and that is ALL it '
        + 'establishes: it names no value. The six fields '
        + `${dPatches.map((p) => p.field).join(', ')} are written from `
        + `${[...new Set(dPatches.map((p) => p.writtenAt))].join(', ')}, and unlike `
        + "FUN_004116b0's three patches none of them carries a fromArgument, "
        + 'because the values are computed rather than copied from a parameter. '
        + 'The per-cell interpolation steps therefore rest on the site assertions '
        + 'in rasteriser.fixedPoint plus an unstated reading of the eight '
        + 'instructions at 0x00412127-0x00412158, not on a derivation.',
      nextProbe: 'extend the ESP-free abstract interpretation used for the root to '
        + '0x004120f0-0x00412158 so each patch field carries the EXPRESSION written '
        + 'into it (du<<16, dv<<16, dlight<<16 and the ADC byte) the way '
        + "gridGenerator.terms carries the grid's, then cross-check it against a "
        + 'per-cell dump of FUN_004120bc rather than against the framebuffer.',
    },
    {
      what: 'the role of the diagonal grid node at [ESI + 0x1f8] (0x004121a5)',
      why: 'the site is asserted and the displacement is arithmetically the node '
        + 'one row down and one column right (0x1ec + 0xc), but nothing here '
        + 'derives how its components enter the interpolation. "the cross term" is '
        + 'a reading, not a measurement, and a bilinear patch can be built from the '
        + 'four corners in more than one order with visibly similar results.',
      nextProbe: 'dump one cell of FUN_004120bc — the four node triples in and the '
        + '64 texels out — and hold a candidate interpolation against it exactly, '
        + 'the way the grid is held against s04-field-grid.i32.',
    },
    {
      what: 'asset-slots-evidence.json names root frame slot 0x48 "other/dummy32.gfx"',
      why: 'that slot is written at 0x004013ca from `operator new(0x31f8)` at '
        + '0x004013c0; dummy32.gfx is loaded at 0x004013b6 and its pointer is '
        + 'discarded. The name leaks from the extractor pairing a loader call with a '
        + 'later, unrelated store. This evidence derives the slot as new(0x31f8).',
      nextProbe: 'teach extract-asset-slots-evidence.mjs to clear its pending loader '
        + 'result at any intervening CALL, then re-check that 58 slots still bind.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error(`${outPath} is stale; regenerate it first`);
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${terms.length} x87 terms, ${gridWrites.length} grid components, `
  + `${bPatches.length}+${dPatches.length} self-patch bindings, `
  + `${wiring.length} call sites wired, ${loopChecks.length} loops stack-neutral`);
console.log(`phase derived from ${hex(PHASE_LO)}-${hex(PHASE_HI)} by the same x87 machine: `
  + `${phaseFtols.length} _ftol conversions, ${phaseSumFtols.length} of the sum`);
console.log(`  ${phase.formula}`);
if (!remeasurements.length) {
  console.log('  re-measure SKIPPED: '
    + `${dumpDirs.length ? 'unpacked textures' : 'runtime dumps'} absent`);
}
for (const m of remeasurements) {
  console.log(`  re-measure ${m.dir.slice(m.dir.indexOf('runtime/'))} order=${m.order} `
    + `T=${m.T}: page pins 0x${m.measured.toString(16)}, derived 0x${m.derived.toString(16)}, `
    + `rejected 0x${m.rejected.toString(16)}`
    + `${m.derived === m.rejected ? ' (this instant does not separate them)' : ' SEPARATED'}`);
}
