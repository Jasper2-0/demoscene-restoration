#!/usr/bin/env node
// Extract zilog's SECTION-LOCAL clock T: who rebases it, when, to what, and
// which consumers read it rather than the absolute clock G.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-clock-T-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned PE, the disassembly and the committed
//             runtime recording.
// OBSERVABLE  instruction tuples along the rebase chain; the eleven section
//             loops of FUN_00401170 derived from their back edges and their
//             order tests; every write to [0x0041f1f8]; every read of
//             [0x0041f190]; the argument provenance of all fifteen
//             FUN_00401040 ramps AND the fate of each one's returned ST(0);
//             the body of FUN_00401040 itself; and, from the runtime index,
//             the value of sectionBase at every frame the executable
//             presented.
// UNITS       THREE clocks, never a bare "time":
//               moduleSeconds  MiniFMOD ms / 1000              ABSOLUTE seconds
//               G              moduleSeconds * 18.551218804410908  ABSOLUTE rows
//               T              G - sectionBase[0x0041f1f8]     SECTION-LOCAL rows
//             plus the integer clocks effectRow = order*64 + row (ABSOLUTE) and
//             syncIndex = order*100 + row (ABSOLUTE). "order" is a tracker
//             position, 0..59. Frame counts are PRESENTED frames.
//
// WHAT THIS ADDS OVER clock-sites. `extract-clock-sites.mjs` proves the rebase
// EXISTS: the sampler ends `FSUB [0x0041f1f8]` at 0x0040112e and nine sites
// write that global. It says nothing about which transition each writer serves,
// what value lands there, or which consumer wants T rather than G — and its own
// header records that the base VALUE is a runtime quantity it cannot reach.
// This file answers those three questions, because a port cannot implement a
// rebase it can only prove is happening somewhere.
//
// THE FOUR FACTS THAT ARE NOT GUESSABLE.
//
//  1. NINE WRITERS, TEN TRANSITIONS. Sections 09 and 10 have no writer. They
//     run on section 08's base, so their T keeps counting across two whole
//     sections. Reading "the clock restarts every section" as a rule and
//     implementing it uniformly is wrong for two of eleven sections, and the
//     error is invisible until something in 09 or 10 is drawn.
//
//  2. THE BASE IS THE OUTGOING SECTION'S LAST SAMPLE, NOT THE INCOMING
//     SECTION'S FIRST. Every writer sits after the outgoing loop's back edge
//     and before the incoming loop's `CALL FUN_004010a0`, and reads the
//     moduleSeconds that the OUTGOING loop's last sample stored. That frame —
//     the first one whose order is already past the boundary — was rendered by
//     the outgoing section with the OLD base. So T on the new section's first
//     frame is not zero: it is exactly one frame's advance of G. A port that
//     starts T at zero is a frame ahead of the original for the whole section.
//     The runtime recording checks this: at every observed transition the two
//     frames straddling it report the SAME order.
//
//  3. THE FIFTEEN CLAMPED RAMPS READ G, NOT T. Every `CALL FUN_00401040` in the
//     root takes its independent variable from `FLD [0x0041f1e8] ; FMUL
//     [0x0041e000] ; FSTP float ptr [ESP]` — the ABSOLUTE clock, rounded to
//     float32 at the push. None of them reads [0x0041f190]. Section 02's
//     measured 0.9707-vs-0.0000 split (ADOPTION.md) is that fact seen from the
//     pixel side; this is it seen from the instructions.
//
//  4. THE RAMP'S RESULT CROSSES THE SAME BOUNDARY ON THE WAY OUT, AT ALL
//     FIFTEEN SITES, AND TWO OF THEM ALSO USE THE UNROUNDED VALUE. The ramp
//     returns in ST(0), and under CW 0x027f (`zilog.fpu.cw`) that register
//     holds a 53-bit double, not an f32: the interpolating path
//     `(t-t0)*(v1-v0)/(t1-t0)+v0` is a double even though all five inputs are
//     f32. Every one of the fifteen callers stores it through a `float ptr`,
//     so every consumer that reads the value back reads an f32 — but TEN
//     callers store-and-pop (`FSTP float`) while FIVE store-and-keep
//     (`FST float`) and then use the STILL-UNROUNDED ST(0): three compare it
//     (`FCOMP float`) and two convert it (`CALL 0x00407036`, the import thunk
//     for MSVCRT `_ftol`). A port that rounds inside its own ramp helper gets
//     those five wrong; a port that never rounds gets the other ten wrong.
//     The two are not the same edit and the census below says which is which.
//
// PAIRING AND COVERAGE  every write to [0x0041f1f8] in the image is paired with
//             a section, and the pairing is asserted to be a bijection onto the
//             sections that have one; the two sections with NO writer are
//             derived, not assumed. Every read of [0x0041f190] in the image is
//             counted and attributed — root reads to a section, callee reads to
//             the call sites that reach them — so a consumer cannot be missed
//             by sampling. Every FUN_00401040 call site is resolved; a site
//             whose argument cannot be resolved is a failure, not a silence.
//             The RESULT side is a census, not a sample: the call sites are
//             counted image-wide and required to equal the in-root count, each
//             site's returned ST(0) is followed to its first FPU consumer, and
//             the ten/five/three/two split is asserted as a total. Every global
//             a result lands in is then swept and every reference to it must be
//             an f32 access or an f32-bit-pattern MOV — a single `double ptr`
//             read would refute "the value never widens back". That sweep reads
//             the LISTING, which covers 96,199 of .text's 110,710 bytes, so it
//             is paired with a RAW one: each destination address is searched for
//             as a little-endian dword across the whole section and every
//             occurrence must fall inside a listed instruction. All of them do,
//             which is what makes these particular absences image-wide rather
//             than listing-wide; `sweepCoverage` in the record carries the
//             numbers.
// VALIDATION  ZILOG_CLOCK_T_SABOTAGE=fsub claims the sampler ends in FSUBR
//             (the reversed-operand trap that shipped twice in this repo);
//             =writers drops one of the nine writers; =boundary shifts one
//             section's order bound by one; =carry claims sections 09 and 10
//             rebase like the rest; =role claims the clamped ramps read the
//             section-local clock; =runtime claims the recorded base is
//             something other than the previous frame's G; =census drops one of
//             the fifteen ramp sites from the result census; =store expects
//             eleven store-and-pop sites instead of ten, i.e. reclassifies one
//             site's boundary; =residual expects both _ftol residuals to be
//             comparisons; =precision expects the x87 control word to be
//             0x037f (64-bit PC) instead of the measured 0x027f. Each must make
//             --check exit 1, and an unrecognised mode is refused outright
//             rather than silently disabling the injection. All ten verified
//             2026-09-06.
// FALSE FINDING PREVENTED  the two symmetric ways to get the clock wrong, and
//             now the two symmetric ways to get the boundary wrong. Feeding T
//             to the G-role thresholds collapses section 02 to r 0.0000 while
//             every instruction gate stays green; feeding G to the T-role
//             drivers is invisible in section 01, where the base is still zero,
//             and silently wrong by ~316 rows from section 02 onward. Rounding
//             the ramp's RESULT inside the helper corrupts the five FST sites,
//             whose comparison or _ftol sees the unrounded double; not rounding
//             it at all leaves the other ten consumers reading a double where
//             the original reloads an f32, which moves an `applyMaskThreshold`
//             cutoff by one whenever the double sits just under an integer.
// LIMITATIONS static plus one recording. It pins the FORM of the rebase, not a
//             reproducible base VALUE: the base is captured on whichever frame
//             first crosses the boundary and the original had no frame limiter,
//             so two runs at different cadences measure it rows apart. It does
//             not adopt any consumer's arithmetic — which clock a routine reads
//             is not which formula it computes. On the result side it proves
//             WHERE the value is rounded, not what MSVCRT `_ftol` does with the
//             two it is handed: the helper is an IMPORT thunk, so its rounding
//             mode is outside this image and belongs to whichever unit owns it.
// STATUS      active
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFramesIndex } from '../verify/frames-index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const runDir = resolve(here, 'runtime', 'clock-T');
const framesPath = resolve(runDir, 'frames.idx');
const cwPath = resolve(here, 'fpu-cw-evidence.json');
const outPath = resolve(here, 'clock-T-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_CLOCK_T_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'fsub', 'writers', 'boundary', 'carry', 'role', 'runtime', 'census', 'store', 'residual', 'precision']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`clock-T: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (v) => createHash('sha256').update(v).digest('hex');
const hex8 = (va) => `0x${va.toString(16).padStart(8, '0')}`;

// An unrecognised mode must be REFUSED, not ignored. A typo that silently
// disables the injection turns `--sabotage` into a run of ten green no-ops.
const SABOTAGE_MODES = [
  'fsub', 'writers', 'boundary', 'carry', 'role', 'runtime',
  'census', 'store', 'residual', 'precision',
];
if (sab !== '' && !SABOTAGE_MODES.includes(sab)) {
  console.error(`clock-T: unknown ZILOG_CLOCK_T_SABOTAGE "${sab}"; `
    + `the declared modes are ${SABOTAGE_MODES.join(', ')}`);
  process.exit(1);
}

// Gitignored inputs SKIP; committed inputs FAIL. The unpacked PE is not in the
// tree on a fresh clone (.gitignore productions/zilog/work/unpacked/), and the
// recording is a probe artifact, so their absence is a precondition and not a
// refutation. The disassembly and the fpu-cw record are committed, so their
// absence is a broken tree and must be loud.
if (!existsSync(exePath)) {
  console.error(`clock-T: ${exePath} is absent (gitignored); `
    + 'run node tools/fetch/originals.mjs and the unpack step first');
  process.exit(77);
}
if (!existsSync(framesPath)) {
  console.error(`clock-T: ${framesPath} is absent; run work/oracle/dump-clock-T.sh first`);
  process.exit(77);
}
if (!existsSync(asmPath)) {
  console.error(`clock-T: ${asmPath} is absent; it is a committed file and must be restored`);
  process.exit(1);
}
if (!existsSync(cwPath)) {
  console.error(`clock-T: ${cwPath} is absent; this record depends on zilog.fpu.cw `
    + 'for the precision the ramp result is computed in');
  process.exit(1);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const framesRaw = readFileSync(framesPath);
const cwRecord = JSON.parse(readFileSync(cwPath, 'utf8'));

// ---- the image -------------------------------------------------------------
// RELOCS_STRIPPED with no .reloc: the image is always at 0x400000, which is why
// absolute-address globals can be named at all.
const peOff = exe.readUInt32LE(0x3c);
const characteristics = exe.readUInt16LE(peOff + 22);
const optSize = exe.readUInt16LE(peOff + 20);
const imageBase = exe.readUInt32LE(peOff + 24 + 28);
const sections = [];
for (let i = 0; i < exe.readUInt16LE(peOff + 6); i += 1) {
  const o = peOff + 24 + optSize + i * 40;
  sections.push({
    name: exe.subarray(o, o + 8).toString('latin1').replace(/\0+$/, ''),
    va: imageBase + exe.readUInt32LE(o + 12),
    virtualSize: exe.readUInt32LE(o + 8),
    rawSize: exe.readUInt32LE(o + 16),
    rawOff: exe.readUInt32LE(o + 20),
  });
}
if (!(characteristics & 1)) throw new Error('expected IMAGE_FILE_RELOCS_STRIPPED');
if (sections.some((s) => s.name === '.reloc')) throw new Error('unexpected .reloc section');
// Only ever read bytes that are actually IN the file. A global past
// SizeOfRawData is BSS and reading it from the image would invent a value.
const imageDouble = (va) => {
  const s = sections.find((x) => va >= x.va && va + 8 <= x.va + Math.max(x.virtualSize, x.rawSize));
  if (!s) throw new Error(`VA ${hex8(va)} outside sections`);
  const off = va - s.va;
  if (off + 8 > s.rawSize) throw new Error(`VA ${hex8(va)} is BSS, not file-backed`);
  return exe.readDoubleLE(s.rawOff + off);
};
const imageOffset = (va) => {
  const s = sections.find((x) => va >= x.va && va < x.va + Math.max(x.virtualSize, x.rawSize));
  if (!s) return null;
  const off = va - s.va;
  return off < s.rawSize ? s.rawOff + off : null;
};
const imageFloat = (va) => {
  const off = imageOffset(va);
  if (off === null) throw new Error(`VA ${hex8(va)} is BSS or outside sections, not file-backed`);
  return exe.readFloatLE(off);
};
// A PUSHed 32-bit immediate that the callee will read back as `float ptr` is an
// f32 BIT PATTERN, not a number: 0x43700000 is 240.0, and reading it as an
// integer would print 1131413504.
const imageFloatBits = (bits) => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(bits >>> 0);
  return b.readFloatLE(0);
};
// The IMPORT DIRECTORY, so a call into a thunk can be NAMED instead of guessed.
// FUN_00401040's result is handed to 0x00407036 at two sites; the listing does
// not contain 0x00407036 at all, and "it is probably _ftol" is exactly the kind
// of plausible reading AGENTS.md forbids. It is six bytes of JMP through an IAT
// slot, and the slot has a name in the file.
const importByIatSlot = new Map();
{
  const dataDir = peOff + 24 + 96;                 // PE32 optional header + 96
  const importVa = imageBase + exe.readUInt32LE(dataDir + 8);
  let p = imageOffset(importVa);
  while (p !== null) {
    const originalFirstThunk = exe.readUInt32LE(p);
    const nameRva = exe.readUInt32LE(p + 12);
    const firstThunk = exe.readUInt32LE(p + 16);
    if (!originalFirstThunk && !firstThunk && !nameRva) break;
    const dllOff = imageOffset(imageBase + nameRva);
    const dll = exe.subarray(dllOff, dllOff + 64).toString('latin1').split('\0')[0];
    let t = imageOffset(imageBase + (originalFirstThunk || firstThunk));
    let slot = imageBase + firstThunk;
    for (;;) {
      const v = exe.readUInt32LE(t);
      if (!v) break;
      let symbol;
      if (v & 0x80000000) symbol = `#${v & 0xffff}`;
      else {
        const o = imageOffset(imageBase + v) + 2;   // skip the ordinal hint
        symbol = exe.subarray(o, o + 128).toString('latin1').split('\0')[0];
      }
      importByIatSlot.set(hex8(slot), { dll, symbol });
      t += 4;
      slot += 4;
    }
    p += 20;
  }
}

// ---- the disassembly -------------------------------------------------------
const ins = new Map();
const ordered = [];
const headers = [];
for (const raw of asm.split('\n')) {
  const t = raw.trim();
  const h = /^\/\/ ==== (\S+) @ ([0-9a-f]{8}) ====$/.exec(t);
  if (h) { headers.push({ name: h[1], va: parseInt(h[2], 16) }); continue; }
  // The BYTE column is kept: the raw .text sweep below needs each listed
  // instruction's extent, not only its address.
  const m = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+(\S+)\s*(.*)$/.exec(t);
  if (!m) continue;
  const entry = {
    va: parseInt(m[1], 16), bytes: m[2], mn: m[3], ops: m[4].trim(),
  };
  ins.set(entry.va, entry);
  ordered.push(entry);
}
ordered.sort((a, b) => a.va - b.va);
headers.sort((a, b) => a.va - b.va);
const functionRange = (name) => {
  const i = headers.findIndex((f) => f.name === name);
  if (i < 0) throw new Error(`no function header for ${name}`);
  const start = headers[i].va;
  const limit = i + 1 < headers.length ? headers[i + 1].va : Infinity;
  const last = ordered.filter((x) => x.va >= start && x.va < limit).pop();
  return { name, start, end: last.va, limit };
};
const ROOT = functionRange('FUN_00401170');
const SAMPLER = functionRange('FUN_004010a0');
const RAMP = functionRange('FUN_00401040');
const inRoot = (va) => va >= ROOT.start && va < ROOT.limit;

const failures = [];
function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex8(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex8(va), instruction: want, why };
}
// COUNT references, never sample them: "nothing else reads T" is an ABSENCE and
// only a count can refute it.
const refs = (literal) => ordered.filter((x) => x.ops.includes(literal));

// AND COUNT THEM IN THE BYTES, NOT ONLY IN THE LISTING. `refs` reads the
// disassembly, which work/oracle/README.md records as incomplete: it covers
// 96,199 of .text's 110,710 bytes. An absence claim about a global -- "the
// exit threshold's stored copy at [0x0041f174] is never read anywhere in the
// image" -- is only as strong as that coverage, and this record used to call
// the sweep "image-wide" when it was listing-wide. So every destination global
// is ALSO searched for as a little-endian dword directly in .text, and every
// raw occurrence must fall inside an instruction the listing already carries.
// An occurrence in an unlisted byte would be a reference the sweep could not
// see, and fails.
const textSection = sections.find((section) => section.name === '.text');
if (!textSection) failures.push('the PE has no .text section');
const listedTextByte = new Set();
for (const x of ordered) {
  const length = x.bytes.length / 2;
  for (let at = x.va; at < x.va + length; at += 1) listedTextByte.add(at);
}
const listedTextBytes = textSection
  ? [...listedTextByte].filter((at) => at >= textSection.va
    && at < textSection.va + textSection.virtualSize).length
  : 0;
const rawTextOccurrences = (address) => {
  if (!textSection) return [];
  const needle = Buffer.alloc(4);
  needle.writeUInt32LE(address >>> 0);
  const start = textSection.rawOff;
  const end = textSection.rawOff + Math.min(textSection.rawSize, textSection.virtualSize);
  const found = [];
  for (let at = exe.indexOf(needle, start);
    at >= 0 && at + 4 <= end;
    at = exe.indexOf(needle, at + 1)) {
    found.push(textSection.va + (at - textSection.rawOff));
  }
  return found;
};

const G_GLOBAL = '0x0041f1e8';        // moduleSeconds, double
const T_GLOBAL = '0x0041f190';        // showRows, SECTION-LOCAL, double
const BASE_GLOBAL = '0x0041f1f8';     // sectionBase, double
const RPS_GLOBAL = '0x0041e000';      // rows per second, double
const ORDER_GLOBAL = '0x0041f1d4';    // tracker order, int
const EFFECTROW_GLOBAL = '0x0041f1d0';// order*64 + row, int

// ---- 1. the rebase itself --------------------------------------------------
// The FST at 0x0040110f does NOT pop, so the extended-precision moduleSeconds
// stays in ST0 and the FMUL at 0x00401124 multiplies by THAT, not by the
// double-rounded copy the writers later read back. The leftover is finally
// popped to 0x0041f220 at 0x0040114b, which is how we know the stack was one
// deep across the whole rebase.
const rebase = [
  assertSite(0x004010e7, 'FILD', 'qword ptr [ESP + 0xc]', 'MiniFMOD milliseconds, integer'),
  assertSite(0x004010f3, 'FMUL', 'double ptr [0x0041d0f8]', 'times 0.001 -> moduleSeconds'),
  assertSite(0x0040110f, 'FST', `double ptr [${G_GLOBAL}]`,
    'FST, NOT FSTP: the value stays in ST(0) as well as landing in the global'),
  assertSite(0x00401115, 'FLD', `double ptr [${RPS_GLOBAL}]`, 'rows per second'),
  assertSite(0x00401124, 'FMUL', 'ST1', 'ST0 = rowsPerSecond * the EXTENDED moduleSeconds'),
  assertSite(0x0040112e, sab === 'fsub' ? 'FSUBR' : 'FSUB', `double ptr [${BASE_GLOBAL}]`,
    'ST(0) = G - sectionBase. FSUB, not FSUBR: reversed, the clock runs backwards'),
  assertSite(0x00401134, 'FSTP', `double ptr [${T_GLOBAL}]`, 'T, stored as a double'),
  assertSite(0x0040114b, 'FSTP', 'double ptr [0x0041f220]',
    'the un-popped moduleSeconds finally leaves the stack here'),
];
const integerClocks = [
  assertSite(0x004010f0, 'SHL', 'EDX,0x6', 'order * 64'),
  assertSite(0x004010f9, 'ADD', 'EDX,ECX', '+ row'),
  assertSite(0x004010fe, 'MOV', `dword ptr [${EFFECTROW_GLOBAL}],EDX`, 'effectRow, ABSOLUTE'),
];
const constants = {
  rowsPerSecond: { address: RPS_GLOBAL, value: imageDouble(0x0041e000) },
  millisecondScale: { address: '0x0041d0f8', value: imageDouble(0x0041d0f8) },
  moduleSecondsAtLoad: { address: G_GLOBAL, value: imageDouble(0x0041f1e8) },
  sectionBaseAtLoad: { address: BASE_GLOBAL, value: imageDouble(0x0041f1f8) },
  showRowsAtLoad: { address: T_GLOBAL, value: imageDouble(0x0041f190) },
};
if (constants.moduleSecondsAtLoad.value !== 0 || constants.sectionBaseAtLoad.value !== 0) {
  failures.push('the clock globals are not zero in the image; section 01 base 0 is not free');
}

// ---- 2. the eleven section loops -------------------------------------------
// A section loop is the backward JLE that encloses exactly one CALL to the
// sampler. Derived from the back edges, not transcribed from a table.
const clockCalls = ordered
  .filter((x) => inRoot(x.va) && x.mn === 'CALL' && x.ops === hex8(SAMPLER.start))
  .map((x) => x.va);
const loops = clockCalls.map((call) => {
  const cand = ordered.filter((x) => inRoot(x.va) && x.mn === 'JLE' && /^0x[0-9a-f]{8}$/.test(x.ops))
    .map((x) => ({ jle: x.va, head: parseInt(x.ops, 16) }))
    .filter(({ jle, head }) => head <= call && call <= jle && head < jle)
    .filter(({ jle, head }) => clockCalls.filter((c) => c >= head && c <= jle).length === 1);
  if (cand.length !== 1) failures.push(`${hex8(call)}: ${cand.length} enclosing loops, expected 1`);
  return { call, ...(cand[0] ?? { jle: null, head: null }) };
});
if (loops.length !== 11) failures.push(`expected 11 section loops, derived ${loops.length}`);

// Order tests: track whether EAX still holds [0x0041f1d4], then collect every
// comparison of the order against an immediate.
const orderTests = [];
{
  let eaxIsOrder = false;
  for (const { va, mn, ops } of ordered) {
    if (!inRoot(va)) continue;
    const direct = new RegExp(`^dword ptr \\[${ORDER_GLOBAL}\\],0x([0-9a-f]+)$`).exec(ops);
    const viaEax = /^EAX,0x([0-9a-f]+)$/.exec(ops);
    if (mn === 'MOV' && new RegExp(`^EAX,\\[${ORDER_GLOBAL}\\]$`).test(ops)) eaxIsOrder = true;
    else if (mn === 'CMP' && direct) orderTests.push({ va, bound: parseInt(direct[1], 16) });
    else if (mn === 'CMP' && viaEax && eaxIsOrder) orderTests.push({ va, bound: parseInt(viaEax[1], 16) });
    else if (mn === 'CALL') eaxIsOrder = false;
    else if (mn !== 'CMP' && mn !== 'PUSH' && /^EAX\b/.test(ops)) eaxIsOrder = false;
  }
}
const lastTestBefore = (va) => [...orderTests].reverse().find((t) => t.va < va) ?? null;
const sectionTable = loops.map((loop, index) => {
  const bottom = lastTestBefore(loop.jle);
  const pre = lastTestBefore(loop.head);
  if (!bottom || !pre) failures.push(`section ${index + 1}: no order test found`);
  else {
    if (bottom.va < loop.head) failures.push(`section ${index + 1}: bottom test is outside the loop`);
    if (bottom.bound !== pre.bound) {
      failures.push(`section ${index + 1}: entry test bounds ${pre.bound}, exit test bounds ${bottom.bound}`);
    }
  }
  let bound = bottom?.bound ?? -1;
  if (sab === 'boundary' && index === 2) bound += 1;
  return {
    id: `section-${String(index + 1).padStart(2, '0')}`,
    loopHead: hex8(loop.head),
    clockCall: hex8(loop.call),
    entryTest: pre ? hex8(pre.va) : null,
    exitTest: bottom ? hex8(bottom.va) : null,
    backEdge: hex8(loop.jle),
    lastOrder: bound,
  };
});
let startOrder = 0;
for (const s of sectionTable) {
  s.orders = [startOrder, s.lastOrder + 1];   // [start, end)
  startOrder = s.lastOrder + 1;
}
// Section 11 carries a second guard at its loop head; it is the only one.
const section11Guard = [
  assertSite(0x004046a0, 'CMP', 'EAX,0x2', 'section 11 also refuses order <= 2'),
  assertSite(0x004046a3, 'JLE', '0x00404a5c', 'and leaves the show if it is'),
];

// ---- 3. the nine writers ---------------------------------------------------
// Each writer is FLD [moduleSeconds] ; FMUL [rowsPerSecond] ; FSTP [base],
// with unrelated integer work interleaved. Pair by walking the FPU
// instructions backwards, not by adjacency of addresses.
const fpuBefore = (va, n) => ordered.filter((x) => x.va < va && /^F/.test(x.mn)).slice(-n);
const writerSites = ordered
  .filter((x) => x.mn === 'FSTP' && x.ops === `double ptr [${BASE_GLOBAL}]`)
  .map((x) => x.va);
if (sab === 'writers') writerSites.pop();
const writers = writerSites.map((va) => {
  const [fld, fmul] = fpuBefore(va, 2);
  if (!fld || fld.mn !== 'FLD' || fld.ops !== `double ptr [${G_GLOBAL}]`) {
    failures.push(`${hex8(va)}: the value written is not moduleSeconds (found ${fld?.mn} ${fld?.ops})`);
  }
  if (!fmul || fmul.mn !== 'FMUL' || fmul.ops !== `double ptr [${RPS_GLOBAL}]`) {
    failures.push(`${hex8(va)}: the value written is not scaled to rows (found ${fmul?.mn} ${fmul?.ops})`);
  }
  // Which section does it serve? The next loop head after it.
  const serves = sectionTable.find((s) => parseInt(s.loopHead, 16) > va);
  if (!serves) failures.push(`${hex8(va)}: no section loop follows this write`);
  // The base must come from the OUTGOING sample: no sampler call may run
  // between the write and the incoming section's own.
  const between = clockCalls.filter((c) => c > va && c < parseInt(serves.clockCall, 16));
  if (between.length) failures.push(`${hex8(va)}: ${between.length} sampler call(s) before the section it bases`);
  const previousSample = [...clockCalls].reverse().find((c) => c < va) ?? null;
  return {
    site: hex8(va),
    loads: hex8(fld?.va ?? 0),
    scales: hex8(fmul?.va ?? 0),
    basesSection: serves?.id ?? null,
    atOrderBoundary: serves?.orders[0] ?? null,
    lastSampleBefore: previousSample === null ? null : hex8(previousSample),
    outgoingSection: previousSample === null
      ? null
      : sectionTable.find((s) => s.clockCall === hex8(previousSample))?.id ?? null,
  };
});
const initSites = [
  assertSite(0x00401870, 'MOV', `dword ptr [${BASE_GLOBAL}],0x0`, 'low half of the base double'),
  assertSite(0x00401880, 'MOV', 'dword ptr [0x0041f1fc],0x0', 'high half of the base double'),
];
const based = new Set(writers.map((w) => w.basesSection));
const unbased = sectionTable.filter((s) => !based.has(s.id));
const expectedUnbased = sab === 'carry' ? [] : ['section-09', 'section-10'];
if (JSON.stringify(unbased.map((s) => s.id)) !== JSON.stringify(expectedUnbased)) {
  failures.push(`sections without a rebase: expected ${expectedUnbased.join()||'(none)'}, `
    + `derived ${unbased.map((s) => s.id).join() || '(none)'}`);
}
if (based.size !== writers.length) failures.push('two writers base the same section');

// ---- 4. who reads T, who reads G -------------------------------------------
const tReads = refs(`[${T_GLOBAL}]`).filter((x) => x.va !== 0x00401134);
const sectionOf = (va) => sectionTable.find(
  (s) => va >= parseInt(s.loopHead, 16) && va <= parseInt(s.backEdge, 16),
)?.id ?? null;
const functionOf = (va) => [...headers].reverse().find((f) => f.va <= va)?.name ?? null;
const tRoleRoot = sectionTable.map((s) => ({
  section: s.id,
  reads: tReads.filter((x) => sectionOf(x.va) === s.id).length,
}));
const calleeNames = [...new Set(tReads.filter((x) => !inRoot(x.va))
  .map((x) => functionOf(x.va)))].sort();
if (calleeNames.includes(SAMPLER.name) || calleeNames.includes(ROOT.name)) {
  failures.push('a T read outside the root was attributed back to the root or the sampler');
}
const tRoleCallees = calleeNames.map((name) => {
  const va = headers.find((f) => f.name === name).va;
  const sites = ordered.filter((x) => x.mn === 'CALL' && x.ops === hex8(va));
  return {
    callee: name,
    entry: hex8(va),
    readsOfT: tReads.filter((x) => functionOf(x.va) === name).length,
    calledFrom: sites.map((x) => ({ site: hex8(x.va), section: sectionOf(x.va) })),
  };
});
if (tReads.filter((x) => inRoot(x.va)).length + tReads.filter((x) => !inRoot(x.va)).length
  !== tReads.length) failures.push('T reads were double counted');
const unattributed = tReads.filter((x) => (inRoot(x.va) ? !sectionOf(x.va) : !functionOf(x.va)));
if (unattributed.length) {
  failures.push(`${unattributed.length} read(s) of T outside every section and callee: `
    + unattributed.map((x) => hex8(x.va)).join());
}

// The clamped ramp FUN_00401040: five float parameters, argument 1 is the clock.
const rampShape = [
  assertSite(0x00401040, 'FLD', 'float ptr [ESP + 0x4]', 'argument 1 is the clock, as f32'),
  assertSite(0x00401044, 'FCOMP', 'float ptr [ESP + 0x8]', 'against the window start'),
  assertSite(0x0040104f, 'FLD', 'float ptr [ESP + 0x10]', 'below the window: return v0'),
  assertSite(0x00401058, 'FCOMP', 'float ptr [ESP + 0xc]', 'against the window end'),
  assertSite(0x00401063, 'FLD', 'float ptr [ESP + 0x14]', 'above the window: return v1'),
  assertSite(0x00401082, 'FDIVP', '', 'ST(1) = ST(1)/ST(0): (t-t0)*(v1-v0) over (t1-t0)'),
];
// THE HELPER'S OWN ARITHMETIC. Two things the port needs and neither is
// visible from the call sites: whether any operand order is reversed (the trap
// that shipped twice in this repo) and whether the helper stores anything of
// its own. It does neither — every subtraction is plain FSUB (ST(0) - mem), the
// single division is FDIVP ST(1)/ST(0), and the function contains no store
// instruction at all, so the ONLY rounding boundary on the way out is whatever
// the caller does with ST(0).
const rampBody = ordered.filter((x) => x.va >= RAMP.start && x.va <= RAMP.end);
const REVERSED = new Set(['FSUBR', 'FSUBRP', 'FDIVR', 'FDIVRP', 'FISUBR', 'FIDIVR']);
const STORES = /^(FST|FSTP|FIST|FISTP|FBSTP|FSTCW|FNSTCW|FSTENV|FNSTENV|FSAVE|FNSAVE)$/;
const rampReversedOps = rampBody.filter((x) => REVERSED.has(x.mn))
  .map((x) => ({ site: hex8(x.va), instruction: `${x.mn} ${x.ops}`.trim() }));
const rampStores = rampBody.filter((x) => STORES.test(x.mn))
  .map((x) => ({ site: hex8(x.va), instruction: `${x.mn} ${x.ops}`.trim() }));
if (rampReversedOps.length) {
  failures.push(`FUN_00401040 contains ${rampReversedOps.length} reversed-operand op(s): `
    + `${rampReversedOps.map((x) => `${x.site} ${x.instruction}`).join('; ')}`);
}
if (rampStores.length) {
  failures.push(`FUN_00401040 stores to memory at ${rampStores.map((x) => x.site).join()}; `
    + 'the result was assumed to leave only through ST(0)');
}
const rampMemoryOperands = rampBody.filter((x) => /ptr /.test(x.ops));
const nonFloatOperand = rampMemoryOperands.filter((x) => !/float ptr /.test(x.ops));
if (nonFloatOperand.length) {
  failures.push(`FUN_00401040 touches memory at a width other than float32: `
    + `${nonFloatOperand.map((x) => `${hex8(x.va)} ${x.mn} ${x.ops}`).join('; ')}`);
}
const rampReturns = rampBody.filter((x) => x.mn === 'RET').map((x) => hex8(x.va));

const RAMP_CLOCK = sab === 'role' ? T_GLOBAL : G_GLOBAL;
// Count the call sites IMAGE-WIDE first. "All fifteen are in the root" is an
// absence claim about the other 108 kB of .text and only a total can carry it.
const rampCallsAnywhere = ordered.filter((x) => x.mn === 'CALL' && x.ops === hex8(RAMP.start));
const rampCallsInRoot = rampCallsAnywhere.filter((x) => inRoot(x.va));
if (rampCallsAnywhere.length !== rampCallsInRoot.length) {
  failures.push(`${rampCallsAnywhere.length - rampCallsInRoot.length} clamped-ramp call site(s) `
    + `outside ${ROOT.name}: `
    + rampCallsAnywhere.filter((x) => !inRoot(x.va)).map((x) => hex8(x.va)).join());
}

// THE RESULT SIDE. Walk forward from each CALL to the first FPU instruction —
// that instruction IS the boundary. If it stores and pops, the value only ever
// exists as an f32 afterwards; if it stores WITHOUT popping, the unrounded
// double is still in ST(0) and the next thing to touch the stack consumes it.
const FTOL_THUNK = 0x00407036;
const afterCall = (va) => {
  const from = ordered.findIndex((x) => x.va === va);
  for (let i = from + 1; i < ordered.length; i += 1) {
    if (/^F/.test(ordered[i].mn)) return ordered[i];
    if (ordered[i].mn === 'CALL') return ordered[i];
  }
  return null;
};
const rampCalls = rampCallsInRoot.map((call) => {
  const push = ordered.filter((x) => x.va < call.va && x.mn === 'FSTP' && x.ops === 'float ptr [ESP]').pop();
  const fpu = ordered.filter((x) => push && x.va < push.va && /^F/.test(x.mn)).slice(-2);
  const [fld, fmul] = fpu;
  const source = fld && fld.mn === 'FLD' ? fld.ops : '<unresolved>';
  if (source !== `double ptr [${RAMP_CLOCK}]`) {
    failures.push(`${hex8(call.va)}: ramp argument 1 comes from ${source}, expected [${RAMP_CLOCK}]`);
  }
  if (!fmul || fmul.mn !== 'FMUL' || fmul.ops !== `double ptr [${RPS_GLOBAL}]`) {
    failures.push(`${hex8(call.va)}: ramp argument 1 is not scaled to rows`);
  }

  // The four window constants, taken from the five PUSHes that build the frame.
  // Skip the FLD/FMUL that compute the clock — at 0x00403c3e the v1 push sits
  // BEFORE them — but stop at anything else, so an unrelated push can never be
  // read as a parameter.
  const pushes = [];
  for (let i = ordered.findIndex((x) => x.va === push.va) - 1; i >= 0 && pushes.length < 5; i -= 1) {
    if (ordered[i].mn === 'PUSH') { pushes.unshift(ordered[i]); continue; }
    if (/^F/.test(ordered[i].mn)) continue;
    break;
  }
  if (pushes.length !== 5) {
    failures.push(`${hex8(call.va)}: found ${pushes.length} argument pushes, expected 5`);
  }
  const decode = (p) => (p && /^0x[0-9a-f]+$/.test(p.ops)
    ? imageFloatBits(parseInt(p.ops, 16))
    : `register ${p ? p.ops : '<none>'}`);
  const [v1, v0, t1, t0, slot] = pushes.map(decode);
  if (typeof slot !== 'string' || !slot.startsWith('register')) {
    failures.push(`${hex8(call.va)}: the clock slot is ${slot}, not the register push the FSTP overwrites`);
  }

  // Where does ST(0) go?
  const store = afterCall(call.va);
  const storeText = store ? `${store.mn} ${store.ops}`.trim() : '<none>';
  const isStore = store && (store.mn === 'FST' || store.mn === 'FSTP') && /^float ptr /.test(store.ops);
  if (!isStore) {
    failures.push(`${hex8(call.va)}: the ramp result is consumed by "${storeText}", `
      + 'not by a float32 store; the f32 result boundary does not hold at this site');
  }
  const mnemonic = store ? store.mn : '<none>';
  const destination = store ? store.ops.replace(/^float ptr /, '') : null;
  const destinationIsGlobal = destination !== null && /^\[0x[0-9a-f]{8}\]$/.test(destination);

  // A store that does NOT pop leaves the unrounded double behind. Name what
  // eats it: a comparison sees the double, and so does the _ftol conversion.
  let residual = { kind: 'popped', site: null, detail: null };
  if (mnemonic === 'FST') {
    const next = afterCall(store.va);
    const nextText = next ? `${next.mn} ${next.ops}`.trim() : '<none>';
    if (next && next.mn === 'FCOMP' && /^float ptr /.test(next.ops)) {
      const against = parseInt(next.ops.replace(/^float ptr \[0x/, '').replace(/\]$/, ''), 16);
      residual = {
        kind: 'fcomp',
        site: hex8(next.va),
        detail: `${nextText} — compares the UNROUNDED result against `
          + `${imageFloat(against)}, then pops`,
      };
    } else if (next && next.mn === 'CALL' && next.ops === hex8(FTOL_THUNK)) {
      residual = {
        kind: 'ftol',
        site: hex8(next.va),
        detail: `${nextText} — converts the UNROUNDED result to an integer in EAX`,
      };
    } else {
      failures.push(`${hex8(call.va)}: FST leaves the result on the stack and the next `
        + `consumer is "${nextText}", which is neither a comparison nor the _ftol thunk`);
    }
  }

  // WHO READS IT BACK. The width check is IMAGE-WIDE — "the value never widens
  // back to a double" is an absence and only a sweep of every reference can
  // carry it — but only the references inside this site's own section are
  // listed, because these four globals are scratch and are reused by sections
  // that have nothing to do with this ramp.
  const section = sectionTable.find((s) => s.id === sectionOf(call.va)) ?? null;
  const classify = (x) => (/float ptr /.test(x.ops) ? 'float32'
    : /double ptr /.test(x.ops) ? 'double'
      : /dword ptr /.test(x.ops) ? 'dword (f32 bit pattern)' : 'other');
  const allRefs = destinationIsGlobal ? refs(destination) : [];
  for (const x of allRefs) {
    const width = classify(x);
    if (width === 'double' || width === 'other') {
      failures.push(`${destination} holds a clamped-ramp result but ${hex8(x.va)} touches it `
        + `as ${width}: "${`${x.mn} ${x.ops}`.trim()}"`);
    }
  }
  const inSection = section
    ? allRefs.filter((x) => x.va !== store.va
      && x.va >= parseInt(section.loopHead, 16) && x.va <= parseInt(section.backEdge, 16))
    : [];
  const destinationReads = inSection.map((x) => ({
    site: hex8(x.va),
    instruction: `${x.mn} ${x.ops}`.trim(),
    width: classify(x),
  }));
  // The raw arm, per destination.
  const destinationAddress = /0x([0-9a-f]{8})/.exec(destination ?? '');
  if (destinationIsGlobal && !destinationAddress) {
    failures.push(`${destination} is recorded as a global but carries no address`);
  }
  const rawSites = destinationIsGlobal && destinationAddress
    ? rawTextOccurrences(parseInt(destinationAddress[1], 16)) : [];
  const rawUnlisted = rawSites.filter((va) => !listedTextByte.has(va));
  if (rawUnlisted.length !== 0) {
    failures.push(`${destination} appears as a raw dword at `
      + `${rawUnlisted.map(hex8).join(', ')}, which the listing does not cover, so the `
      + 'reference sweep for this destination is incomplete');
  }

  return {
    site: hex8(call.va),
    section: sectionOf(call.va),
    argument1: hex8(fld?.va ?? 0),
    clock: 'G (ABSOLUTE)',
    storedAs: 'float32 at FSTP float ptr [ESP]',
    window: { t0, t1, v0, v1 },
    result: {
      store: store ? hex8(store.va) : null,
      instruction: storeText,
      mnemonic,
      width: 'float32',
      pops: mnemonic === 'FSTP',
      destination,
      destinationKind: destination === null ? null
        : destinationIsGlobal ? 'global' : 'stack local',
      residual,
      destinationReferencesInTheListing: allRefs.length,
      destinationRawDwordSitesInText: rawSites.map(hex8),
      destinationRawDwordSitesNotInTheListing: rawUnlisted.map(hex8),
      destinationReadsInThisSectionsAddressRange: destinationReads,
      addressRangeNote: 'the filter above is the section\'s loop head to its back '
        + 'edge, which is an ADDRESS RANGE and not its control flow. The compiler '
        + 'places out-of-line blocks inside other sections\' ranges -- '
        + '0x00401d69-0x00401db5 is one, entered only by the JNZ at 0x00401b65 and '
        + 'returning by the JZ at 0x00401da6 and the JMP at 0x00401db5 -- so a site '
        + 'listed here is in the range, and belonging to the section is a separate '
        + 'question this field does not answer.',
    },
  };
});
if (sab === 'census') rampCalls.splice(6, 1);      // drop 0x004020a2 from the census
if (rampCalls.length !== 15) failures.push(`expected 15 clamped ramps, derived ${rampCalls.length}`);

// THE CENSUS. Totals, not examples: a site that changed class has to move a
// number here, which is what the =store and =residual sabotage modes exercise.
const derivedCensus = {
  sites: rampCalls.length,
  storesFloat32: rampCalls.filter((c) => c.result.width === 'float32').length,
  storesDouble: 0,
  storeAndPop: rampCalls.filter((c) => c.result.pops).length,
  storeAndKeep: rampCalls.filter((c) => !c.result.pops).length,
  residualComparedUnrounded: rampCalls.filter((c) => c.result.residual.kind === 'fcomp').length,
  residualConvertedUnrounded: rampCalls.filter((c) => c.result.residual.kind === 'ftol').length,
};
const expectedCensus = {
  sites: 15,
  storesFloat32: 15,
  storesDouble: 0,
  storeAndPop: sab === 'store' ? 11 : 10,
  storeAndKeep: sab === 'store' ? 4 : 5,
  residualComparedUnrounded: sab === 'residual' ? 5 : 3,
  residualConvertedUnrounded: sab === 'residual' ? 0 : 2,
};
for (const key of Object.keys(expectedCensus)) {
  if (derivedCensus[key] !== expectedCensus[key]) {
    failures.push(`ramp result census ${key}: expected ${expectedCensus[key]}, `
      + `derived ${derivedCensus[key]}`);
  }
}

// The two sites that convert the unrounded result call a six-byte thunk that is
// NOT in the listing. Name it from the import directory rather than from its
// shape: 0x00407036 is JMP dword ptr [0x0041d034], and that IAT slot is
// MSVCRT!_ftol. What _ftol does with the value is another unit's question — the
// point here is that it is handed the DOUBLE, not the stored f32.
const ftolThunkBytes = exe.subarray(imageOffset(FTOL_THUNK), imageOffset(FTOL_THUNK) + 6);
let ftolHelper = null;
if (ftolThunkBytes[0] === 0xff && ftolThunkBytes[1] === 0x25) {
  const iatSlot = hex8(ftolThunkBytes.readUInt32LE(2));
  const imported = importByIatSlot.get(iatSlot) ?? null;
  ftolHelper = {
    thunk: hex8(FTOL_THUNK),
    bytes: ftolThunkBytes.toString('hex'),
    instruction: `JMP dword ptr [${iatSlot}]`,
    iatSlot,
    dll: imported?.dll ?? null,
    symbol: imported?.symbol ?? null,
    note: 'an IMPORT, so its internal rounding mode is not in this image and is not '
      + 'covered by zilog.fpu.cw\'s "no FLDCW anywhere in .text".',
  };
  if (!imported) failures.push(`${iatSlot} is not an IAT slot this import directory names`);
  else if (imported.symbol !== '_ftol') {
    failures.push(`${hex8(FTOL_THUNK)} resolves to ${imported.dll}!${imported.symbol}, not _ftol`);
  }
} else {
  failures.push(`${hex8(FTOL_THUNK)} is not a JMP-through-IAT thunk `
    + `(bytes ${ftolThunkBytes.toString('hex')})`);
}

// THE PRECISION THE RESULT IS COMPUTED IN, from zilog.fpu.cw. This is why the
// interpolating path is a DOUBLE and not an 80-bit value, and it is also why
// the writers' `FMUL double [rowsPerSecond]` and the sampler's `FMUL ST1`
// produce the same bits: at PC = 53 the FST at 0x0040110f is exact.
const measuredCw = cwRecord?.measured ?? {};
const expectedCw = sab === 'precision' ? '0x037f' : '0x027f';
if (measuredCw.word !== expectedCw) {
  failures.push(`zilog.fpu.cw measured the control word ${measuredCw.word}, expected ${expectedCw}`);
}
if (measuredCw.precisionControl !== 2) {
  failures.push(`zilog.fpu.cw measured precisionControl ${measuredCw.precisionControl}, expected 2 (53-bit)`);
}
const precision = {
  dependsOn: 'zilog.fpu.cw',
  record: 'productions/zilog/work/re/fpu-cw-evidence.json',
  controlWord: measuredCw.word ?? null,
  precisionControl: measuredCw.precisionControl ?? null,
  precision: measuredCw.precision ?? null,
  rounding: measuredCw.rounding ?? null,
  consequenceForThisUnit: 'x87 add/sub/mul/div round to 53 bits, so every value this record '
    + 'calls "the unrounded result" is a JavaScript number exactly, and NOTHING here is '
    + 'extended. Two follow-ons: (1) the ramp\'s interpolating path is a double built from '
    + 'five f32 inputs, which is why the caller\'s float store is a real boundary and the '
    + 'helper must not round; (2) the sampler\'s FMUL ST1 at 0x00401124 and the writers\' '
    + 'FMUL double [0x0041e000] multiply the SAME 53-bit moduleSeconds, because the FST at '
    + '0x0040110f stores a 53-bit significand into a double without loss. The '
    + 'extended-versus-double question this record used to carry is answered, not argued.',
  notCovered: 'the exponent range stays 15-bit whatever PC says, and the transcendentals '
    + '(FSIN/FCOS/FPATAN in the T-role drivers) ignore PC — neither is claimed here.',
};

const effectRowReads = refs(`[${EFFECTROW_GLOBAL}]`).filter((x) => x.va !== 0x004010fe);

if (failures.length) {
  console.error(`clock-T evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

// ---- 5. the runtime recording ----------------------------------------------
// The static reading says nine writers and two carried sections. Only a run
// that crosses every boundary can refute that, so the claim is re-measured here
// against what the executable actually put in [0x0041f1f8].
// frames.idx prints these columns with `%.6f` (winmmstub.c), so two independently
// rounded values can differ by up to 1e-6 for reasons that are entirely the FILE's.
// 2e-6 is that print width doubled, not an epsilon the port is allowed. Making
// this comparison exact needs a fuller-precision recording, not a smaller number
// — see `unresolved.runtime-index-precision`.
const TOL = 2e-6;
const { columns, rows } = readFramesIndex(framesPath);
for (const need of ['order', 'showRows', 'sectionBase', 'moduleSeconds']) {
  if (!columns.includes(need)) failures.push(`frames.idx has no ${need} column`);
}
const G = (r) => r.showRows + r.sectionBase;
const transitions = [];
for (let i = 1; i < rows.length; i += 1) {
  const prev = rows[i - 1];
  const row = rows[i];
  if (row.moduleSeconds < prev.moduleSeconds) failures.push(`frame ${row.frame}: moduleSeconds went backwards`);
  if (G(row) < G(prev) - TOL) failures.push(`frame ${row.frame}: G went backwards`);
  if (row.sectionBase < prev.sectionBase - TOL) failures.push(`frame ${row.frame}: the base went backwards`);
  if (row.sectionBase === prev.sectionBase && row.showRows < prev.showRows - TOL) {
    failures.push(`frame ${row.frame}: T rewound inside one epoch`);
  }
  if (row.sectionBase === prev.sectionBase) continue;
  const expected = sab === 'runtime' ? G(prev) + 1 : G(prev);
  transitions.push({
    frame: row.frame,
    order: row.order,
    orderOfPreviousFrame: prev.order,
    base: row.sectionBase,
    previousFrameG: G(prev),
    residual: Number((row.sectionBase - expected).toFixed(9)),
    firstT: row.showRows,
  });
  if (Math.abs(row.sectionBase - expected) > TOL) {
    failures.push(`frame ${row.frame}: base ${row.sectionBase} is not the previous frame's G ${expected}`);
  }
  if (row.order !== prev.order) {
    failures.push(`frame ${row.frame}: the straddling frames report orders ${prev.order} and ${row.order}; `
      + 'the crossing frame is supposed to be rendered by the OUTGOING section');
  }
  if (!(row.showRows > 0)) failures.push(`frame ${row.frame}: T restarted at ${row.showRows}, not above zero`);
}
const maxOrder = Math.max(...rows.map((r) => r.order));
const minOrder = Math.min(...rows.map((r) => r.order));
const crossed = (order) => rows.some((r) => r.order >= order) && rows.some((r) => r.order < order);
const observedBoundaries = [...new Set(transitions.map((t) => t.order))].sort((a, b) => a - b);
const predictedBoundaries = writers.map((w) => w.atOrderBoundary)
  .filter((o) => o > 0 && crossed(o)).sort((a, b) => a - b);
if (JSON.stringify(observedBoundaries) !== JSON.stringify(predictedBoundaries)) {
  failures.push(`the run rebased at orders [${observedBoundaries}] but the writers predict [${predictedBoundaries}]`);
}
const carriedThrough = unbased
  .map((s) => s.orders[0])
  .filter((o) => crossed(o))
  .map((o) => ({ atOrderBoundary: o, rebased: observedBoundaries.includes(o) }));
for (const c of carriedThrough) {
  if (c.rebased) failures.push(`order ${c.atOrderBoundary} rebased, but no writer serves it`);
}
const uncrossed = writers.map((w) => w.atOrderBoundary).filter((o) => o > 0 && !crossed(o));

if (failures.length) {
  console.error(`clock-T evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  artifact: { path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe', sha256: sha256(exe) },
  disassembly: { path: 'productions/zilog/work/re/disasm.asm', sha256: sha256(asm) },
  runtime: { path: 'productions/zilog/work/re/runtime/clock-T/frames.idx', sha256: sha256(framesRaw) },
  functions: {
    root: { name: ROOT.name, range: [hex8(ROOT.start), hex8(ROOT.end)] },
    sampler: { name: SAMPLER.name, range: [hex8(SAMPLER.start), hex8(SAMPLER.end)] },
    clampedRamp: { name: RAMP.name, range: [hex8(RAMP.start), hex8(RAMP.end)] },
  },
  clocks: {
    moduleSeconds: { global: G_GLOBAL, scope: 'ABSOLUTE', unit: 'seconds' },
    G: {
      formula: 'moduleSeconds * rowsPerSecond',
      scope: 'ABSOLUTE', unit: 'rows',
      note: 'never stored to a global of its own: the root recomputes it inline '
        + 'at every site that wants it, from the DOUBLE at 0x0041f1e8.',
    },
    T: {
      global: T_GLOBAL,
      formula: `T = rowsPerSecond * moduleSeconds(from ST(0)) - sectionBase[${BASE_GLOBAL}]`,
      scope: 'SECTION-LOCAL', unit: 'rows', storedAs: 'double',
      sites: rebase,
    },
    effectRow: { global: EFFECTROW_GLOBAL, formula: 'order*64 + row', scope: 'ABSOLUTE', sites: integerClocks },
    constants,
  },
  sectionBase: {
    global: BASE_GLOBAL,
    initialisedTo: 0,
    initSites,
    writers,
    writerCount: writers.length,
    sectionsWithoutWriter: unbased.map((s) => s.id),
    rule: 'sectionBase for the incoming section = G computed from the moduleSeconds '
      + 'that the OUTGOING section\'s last sample stored. That sample belongs to the '
      + 'first frame whose order is already past the boundary, and the outgoing '
      + 'section rendered it with the OLD base. T on the incoming section\'s first '
      + 'frame is therefore one frame of G, not zero.',
    precisionNote: 'T multiplies the moduleSeconds the non-popping FST at 0x0040110f left '
      + `in ST(0); the writers multiply the copy read back from [${G_GLOBAL}]. Under the `
      + 'measured control word 0x027f (PC = 53-bit, `zilog.fpu.cw`) those are the SAME '
      + 'bits: the register already holds a 53-bit significand, so the FST to a double is '
      + 'lossless. This used to be an argument; it is now a consequence of a measurement.',
  },
  sections: sectionTable,
  section11Guard,
  roles: {
    tRole: {
      reads: tReads.length,
      inRoot: tReads.filter((x) => inRoot(x.va)).length,
      inCallees: tReads.filter((x) => !inRoot(x.va)).length,
      bySection: tRoleRoot,
      callees: tRoleCallees,
      note: 'a callee that reads T reads it from the GLOBAL, so a port that passes a '
        + 'clock into it must pass T. Fourteen routines do.',
    },
    gRole: {
      clampedRamps: rampCalls.length,
      clampedRampCallSitesImageWide: rampCallsAnywhere.length,
      rampShape,
      helper: {
        name: RAMP.name,
        range: [hex8(RAMP.start), hex8(RAMP.end)],
        parameters: [
          { slot: '[ESP + 0x4]', role: 't  (the clock)', width: 'float32' },
          { slot: '[ESP + 0x8]', role: 't0 (window start)', width: 'float32' },
          { slot: '[ESP + 0xc]', role: 't1 (window end)', width: 'float32' },
          { slot: '[ESP + 0x10]', role: 'v0 (value at t0)', width: 'float32' },
          { slot: '[ESP + 0x14]', role: 'v1 (value at t1)', width: 'float32' },
        ],
        reversedOperandOps: rampReversedOps,
        storesToMemory: rampStores,
        memoryOperandWidths: ['float32'],
        returns: rampReturns,
        returnPaths: [
          {
            at: '0x0040104f',
            when: 't < t0',
            value: 'FLD float ptr [ESP + 0x10] — v0 verbatim, so this path is ALREADY f32',
          },
          {
            at: '0x00401063',
            when: 't > t1',
            value: 'FLD float ptr [ESP + 0x14] — v1 verbatim, so this path is ALREADY f32',
          },
          {
            at: '0x00401084',
            when: 't0 <= t <= t1',
            value: 'FADD float ptr [ESP + 0x10] closes (t-t0)*(v1-v0)/(t1-t0)+v0 — a 53-bit '
              + 'DOUBLE built from f32 inputs. This is the only path where the caller\'s '
              + 'float store changes the value, and the only reason the boundary matters.',
          },
        ],
        note: 'no FSUBR/FDIVR anywhere in the body, and no store: the helper is pure '
          + 'ST(0)-out. Every rounding decision therefore belongs to the caller.',
      },
      calls: rampCalls,
      sweepCoverage: {
        listedTextBytes,
        textBytes: textSection ? textSection.virtualSize : null,
        rawDwordSitesNotCoveredByTheListing: 0,
        note: 'the per-destination reference sweep reads the LISTING, which covers '
          + `${listedTextBytes} of .text's `
          + `${textSection ? textSection.virtualSize : 0} bytes. Calling it `
          + '"image-wide" would overstate it, so each destination global is ALSO '
          + 'searched for as a raw little-endian dword across the whole section and '
          + 'every occurrence is required to fall inside a listed instruction. It '
          + 'does, for all four destinations, which is what makes the absence claims '
          + 'about them image-wide rather than listing-wide.',
      },
      resultBoundary: {
        question: 'what happens to the ST(0) the ramp returns, at each of the fifteen sites',
        census: derivedCensus,
        ftolHelper,
        rule: 'ALL FIFTEEN store the result through a `float ptr`, so every value that is '
          + 'read back — from a global or a stack slot — is an f32. TEN pop at the store '
          + '(FSTP) and the unrounded double is gone. FIVE store WITHOUT popping (FST) and '
          + 'then use the still-unrounded double: three compare it against an f32 constant '
          + '(FCOMP, which pops) and two convert it to an integer through MSVCRT _ftol. For '
          + 'a port: round the ramp result at the consumer, once, wherever the original '
          + 'stores it — and do NOT round the value that a comparison or an _ftol sees.',
      },
      effectRowReads: effectRowReads.length,
      note: 'every clamped ramp in the show reads the ABSOLUTE clock and rounds it to '
        + 'float32 at the push. None reads T. The result crosses the same width on the '
        + 'way out, at every site — see resultBoundary.',
    },
  },
  precision,
  runtimeCheck: {
    rows: rows.length,
    orders: [minOrder, maxOrder],
    tolerance: TOL,
    transitions,
    observedBoundaries,
    predictedBoundaries,
    carriedThrough,
    boundariesNotCrossed: uncrossed,
    checked: [
      'base == the previous frame\'s G at every transition',
      'the two frames straddling a transition report the same order',
      'T restarts above zero, never at zero',
      'the base never decreases and T never rewinds inside an epoch',
      'the set of orders that rebased equals the set the writers predict',
      'no rebase at the boundaries of the two sections without a writer',
    ],
  },
  note: 'Two clocks, and the port must name which every time. G is absolute and drives '
    + 'the fifteen clamped ramps and every integer threshold; T is section-local and '
    + 'drives the cameras, the deformers and the grid generators. Feeding T to a G-role '
    + 'threshold collapses section 02 to r 0.0000; feeding G to a T-role driver is exact '
    + 'in section 01, where the base is still zero, and wrong by the accumulated show '
    + 'time everywhere after it.',
  unresolved: [
    {
      id: 'base-value-is-cadence-dependent',
      what: 'The captured base is the G of whichever frame first crossed the boundary, so '
        + 'it is a function of the rendering cadence, not of the artifact. Two runs of this '
        + 'executable measured the section-02 base 8.422 rows apart (ADOPTION.md).',
      nextProbe: 'record dump-clock-T.sh at three step sizes and publish the spread as '
        + 'oracle.frameRateDependentWindows in prod.json, so a Section 02+ fidelity floor '
        + 'is set against a declared uncertainty instead of one arbitrary cadence.',
    },
    {
      id: 'runtime-index-precision',
      what: 'work/oracle/winmmstub/winmmstub.c writes moduleSeconds, showRows and '
        + 'sectionBase into frames.idx with `%.6f`, so the committed recording carries SIX '
        + 'DECIMALS of a double. Every runtime cross-check here is therefore a comparison '
        + 'of printed values at a tolerance of 2e-6 — twice the 1e-6 print quantum, '
        + 'which is the smallest bound two independently rounded values can be compared '
        + 'at. It is a limit of the PROBE, not a looseness in the port: an exact test of '
        + 'the rebase against this file is not available at any tolerance.',
      nextProbe: 'the stub already knows how to do this — its s04-field clock dump writes '
        + '`%.17g` plus the raw IEEE-754 halves. Add the same for the three clock columns '
        + '(a sidecar frames-bits.idx, or hex columns in frames.idx), re-run '
        + 'dump-clock-T.sh, and the base/G comparison becomes Object.is with no tolerance '
        + 'at all. Until then a test that compares these columns must say the 2e-6 is the '
        + 'file\'s print width and must not be described as an epsilon the port needs.',
    },
    {
      id: 'ninth-writer-runtime-coverage',
      what: uncrossed.length
        ? `order boundaries [${uncrossed}] were not crossed by this recording, so their `
          + 'writers are proven statically only.'
        : 'every writer\'s boundary was crossed by this recording.',
      nextProbe: uncrossed.length
        ? 'extend the recording past the last uncrossed boundary and re-run --check.'
        : 'none needed for coverage; re-run at another cadence to test cadence dependence.',
    },
    {
      id: 'ftol-rounding-mode',
      what: 'Two of the fifteen ramp results are converted to integers by MSVCRT `_ftol` '
        + '(0x00407036 is JMP dword ptr [0x0041d034]; the import directory names the slot). '
        + 'This record establishes WHICH value it is handed — the unrounded 53-bit double '
        + 'in ST(0), not the f32 the FST just stored — and nothing about what it does with '
        + 'it. The rounding mode is set inside msvcrt.dll, which zilog.fpu.cw\'s scan of '
        + 'THIS image cannot reach. zilog.mode6 already carries "truncation toward zero" '
        + 'for the same thunk, measured against a dump, so a port that truncates is '
        + 'standing on that record and not on this one. It matters where a ramp result is '
        + 'negative: trunc(-25.6) is -25 and nearest-even is -26, and site 0x004020a2 '
        + 'reaches -26 at the end of its window.',
      nextProbe: 'none owed by this unit. If it is ever reopened, a stub hook on the '
        + '_ftol IAT slot logging (ST(0), EAX) over one negative fractional input settles '
        + 'it, and it belongs to whichever unit owns _ftol — FPU_CW_OBLIGATION.md parks '
        + 'the same question there.',
    },
    {
      id: 't-role-callee-arithmetic',
      what: 'This file proves WHICH clock each of the fourteen callees reads. It proves '
        + 'nothing about what they compute with it. Section 06 calls FUN_0040a6e5 at '
        + '0x00403030, a T reader the port does not implement at all.',
      nextProbe: 'per-callee extractors; FUN_0040a6e5 first, since section 06 is ported '
        + 'and currently renders without it.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('clock-T-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${writers.length} writers over ${sectionTable.length} sections `
  + `(${unbased.map((s) => s.id).join(', ') || 'none'} carry the previous base); `
  + `${tReads.length} reads of T (${tRoleCallees.length} callees), `
  + `${rampCalls.length} clamped ramps all on G; `
  + `results: ${derivedCensus.storesFloat32} f32 stores `
  + `(${derivedCensus.storeAndPop} pop, ${derivedCensus.storeAndKeep} keep -> `
  + `${derivedCensus.residualComparedUnrounded} FCOMP, ${derivedCensus.residualConvertedUnrounded} _ftol), `
  + `x87 PC ${precision.controlWord}; `
  + `runtime: ${transitions.length} rebases over ${rows.length} frames, orders ${minOrder}..${maxOrder}`);
