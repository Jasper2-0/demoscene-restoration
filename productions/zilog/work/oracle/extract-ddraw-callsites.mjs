#!/usr/bin/env node
// Extract zilog's ENTIRE DirectDraw surface: every vtable slot it dispatches,
// with the argument width MEASURED from the caller.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/oracle/extract-ddraw-callsites.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE and disassembly.
// OBSERVABLE  indirect `CALL dword ptr [reg + disp]` sites inside TinyPTC's three
//             functions, each paired with the global its `this` was loaded from
//             and the count of PUSHes in the block feeding it.
// UNITS       vtable byte offsets, and ARGUMENT BYTES (pushes x 4), `this`
//             included — not argument counts, because the stub's thunks are
//             __stdcall and must pop exactly this many.
//
// WHY THIS EXISTS. The oracle replaces DirectDraw with a synthetic implementation,
// so the stub's vtables must have the right method at the right slot and each
// thunk must clean up the right number of bytes. Hand-transcribing COM offsets
// from memory of the DirectDraw headers is exactly the class of thing AGENTS.md
// forbids: a wrong slot silently calls the neighbouring method, and a wrong
// stack width corrupts the caller's frame several calls later. The stub's
// vtables are GENERATED from this file's output.
//
// This is the same discipline as BASS_STUB_NOTES.md's push-count scan, for the
// same reason: the widths are a RESULT here, not the assumption the work
// started from. They agree with the published IDirectDraw/IDirectDrawSurface v1
// layouts, and that agreement is the cross-check rather than the source.
//
// PAIRING AND COVERAGE  every vtable-shaped indirect call in the TinyPTC range is
//             emitted -- the count is printed, and `--check` fails if it changes.
//             A call whose `this` global cannot be resolved is emitted with
//             thisGlobal null rather than dropped: an unresolved site is the
//             interesting one, and dropping it would hide the gap (the pairing
//             trap in METHOD.md, "Pairing extractors drop singletons").
// VALIDATION  ZILOG_DDRAW_CALLSITES_SABOTAGE=offset shifts one vtable offset,
//             =args miscounts one push block, =drop hides the last site. Each
//             must make --check exit 1. All three verified 2026-08-30.
// FALSE FINDING PREVENTED  a synthetic DirectDraw whose Lock sits where Unlock
//             is expected -- which does not fail loudly, it returns a plausible
//             pointer and the recorder dumps garbage that looks like a port bug.
// LIMITATIONS  reads the committed disassembly, not the live process. It cannot
//             see a slot reached only through a pointer this scan cannot resolve,
//             which is why the stub fills EVERY unimplemented slot with an
//             aborting thunk rather than trusting this list to be complete.
// STATUS      active
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, '..', 're', 'disasm.asm');
const outPath = resolve(here, 'ddraw-callsites.json');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_DDRAW_CALLSITES_SABOTAGE ?? '';
const sha256 = (v) => createHash('sha256').update(v).digest('hex');

const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');

// TinyPTC's three functions, from work/re/ notes; the DirectDraw surface lives
// entirely inside them. Anything outside is not DirectDraw (MiniFMOD and MSVCRT
// also dispatch through register+displacement).
const PTC = { open: 0x004053b0, close: 0x00405d90, end: 0x00405e30 };

const line = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+(\S+)\s*(.*)$/;
const ins = [];
for (const raw of asm.split('\n')) {
  const m = line.exec(raw.trim());
  if (m) ins.push({ va: parseInt(m[1], 16), bytes: m[2], mn: m[3], ops: m[4] });
}
ins.sort((a, b) => a.va - b.va);
const indexOfVa = new Map(ins.map((i, n) => [i.va, n]));

const VTCALL = /^dword ptr \[E([A-D])X \+ (0x[0-9a-f]+)\]$/;
const THISLOAD = /^E([A-D])X,\[(0x[0-9a-f]{8})\]$/;      // MOV EAX,[0x0041f284]
const VTLOAD = /^E([A-D])X,dword ptr \[E([A-D])X\]$/;     // MOV ECX,dword ptr [EAX]

const sites = [];
for (let n = 0; n < ins.length; n += 1) {
  const cur = ins[n];
  if (cur.mn !== 'CALL') continue;
  const m = VTCALL.exec(cur.ops);
  if (!m) continue;
  if (cur.va < PTC.open || cur.va >= PTC.end) continue;

  // Walk back to the start of the basic block: that block is what pushed this
  // call's args. STOPPING AT A BRANCH IS LOAD-BEARING, not tidiness. ptc_close
  // opens `PUSH ESI` (a callee-saved register) and then branches; a walk that
  // only stopped at CALL counted that prologue save as an argument and measured
  // Release at 8 bytes where its two other call sites measured 4. A thunk built
  // on that number pops four bytes too many and corrupts the caller's frame
  // several calls later. An argument push is never separated from its call by a
  // branch.
  //
  // TWO WINDOWS, because the two facts have different scopes. The push count is
  // bounded by the basic block (above). The `this` load is NOT: ptc_close does
  // `MOV EAX,[0x0041f290]` / `CMP` / `JZ` / `MOV ECX,[EAX]` / `PUSH EAX` / CALL,
  // so the pointer is loaded BEFORE the branch and a block-bounded search finds
  // nothing. Widening the push window to match would re-introduce the prologue
  // over-count; narrowing the `this` window loses three of the five interfaces.
  let pushes = 0; let sawVtLoad = false;
  for (let k = n - 1; k >= 0 && k > n - 60; k -= 1) {
    const p = ins[k];
    if (p.mn === 'CALL' || p.mn === 'RET' || p.mn[0] === 'J') break;
    if (p.mn === 'PUSH') pushes += 1;
    if (p.mn === 'MOV' && VTLOAD.test(p.ops)) sawVtLoad = true;
  }
  let thisGlobal = null;
  for (let k = n - 1; k >= 0 && k > n - 60; k -= 1) {
    const p = ins[k];
    if (p.mn === 'CALL' || p.mn === 'RET') break;
    if (p.mn === 'MOV') {
      const t = THISLOAD.exec(p.ops);
      if (t) { thisGlobal = t[2]; break; }
    }
  }
  sites.push({
    callSite: `0x${cur.va.toString(16).padStart(8, '0')}`,
    vtableOffset: sabotage === 'offset' && sites.length === 0
      ? `0x${(parseInt(m[2], 16) + 4).toString(16)}` : m[2],
    thisGlobal,
    vtableLoadSeen: sawVtLoad,
    pushes: sabotage === 'args' && sites.length === 1 ? pushes + 1 : pushes,
    argBytes: (sabotage === 'args' && sites.length === 1 ? pushes + 1 : pushes) * 4,
  });
}
if (sabotage === 'drop') sites.pop();

// Group by (thisGlobal, offset) so the stub generator sees one row per slot.
const slots = new Map();
for (const s of sites) {
  const key = `${s.thisGlobal ?? 'unresolved'}${s.vtableOffset}`;
  const prev = slots.get(key);
  if (prev) { prev.callSites.push(s.callSite); prev.widths.push(s.argBytes); }
  else slots.set(key, { thisGlobal: s.thisGlobal, vtableOffset: s.vtableOffset,
    argBytes: s.argBytes, widths: [s.argBytes], callSites: [s.callSite] });
}
// A slot dispatched from several sites must measure the SAME width at each. The
// agreement is the result; a disagreement is a finding and must not be averaged
// away, so it is emitted and the run reports it.
let disagreements = 0;
for (const slot of slots.values()) {
  const distinct = [...new Set(slot.widths)];
  if (distinct.length > 1) { slot.disagreement = distinct; disagreements += 1; }
  delete slot.widths;
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  scannedRange: [`0x${PTC.open.toString(16)}`, `0x${PTC.end.toString(16)}`],
  callSiteCount: sites.length,
  slotCount: slots.size,
  widthDisagreements: disagreements,
  note: 'argBytes includes `this` and is pushes*4, measured from the caller. '
    + 'lpDestRect is NULL at the Lock site (0x00405cd8), so Lock is always '
    + 'full-surface and one Lock/Unlock pair is exactly one frame.',
  sites,
  slots: [...slots.values()],
};
const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    throw new Error('ddraw-callsites.json is stale; regenerate it first');
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${sites.length} vtable call sites, ${slots.size} distinct slots, `
  + `${disagreements} width disagreement(s)`);
