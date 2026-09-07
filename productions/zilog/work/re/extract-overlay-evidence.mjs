#!/usr/bin/env node
// Extract FUN_004106f2, the additive GFX composite ("the overlay").
//
// PURPOSE / INVOCATION:
//   node productions/zilog/work/re/extract-overlay-evidence.mjs [--check]
// MODE:       CHECK — with --check, exits 1 if the committed
//             overlay-evidence.json no longer follows from the pinned PE, the
//             pinned disassembly and the pinned unpacked assets. Exits 77 when
//             the unpacked tree is absent, because none of the three inputs
//             exist on a fresh clone until originals are rehydrated.
// OBSERVABLE: the four bodies of FUN_004106f2 and, for each, the per-lane
//             destination expression derived by interpreting the register
//             rotations; the saturation pattern at every ADD; the run-length
//             grammar of the sparse form; the self-modifying row advance; the
//             three call sites with their arguments resolved through
//             ESP-normalised stack slots; and the decode of every committed
//             smalpics/*.gfx under the derived grammar.
// UNITS:      lanes are BYTE POSITIONS inside a little-endian 32-bit
//             framebuffer dword (lane 0 = AL = the lowest address). Run
//             headers, skip counts and literal counts are PIXELS; the skip
//             advance is pixels * 4 BYTES because the destination is 32bpp
//             whatever the source is. Widths and heights are pixels; the row
//             advance is bytes. Cue values are the raw byte from other/synchros
//             at order * 100 + row; effectRow is order * 64 + row.
//
// WHAT IT IS. FUN_004106f2(destination, picture) composites a GFX record into a
// 320x200 32bpp framebuffer by SATURATING ADDITION, three channels at a time.
// It is one of a family of four blitters that share a header layout, a sparse
// run grammar and a loop skeleton and differ only in the inner operation:
// FUN_004106a4 replaces, FUN_004109ba takes the absolute difference, and
// FUN_00410605 is the font blitter that keys on a zero source byte. Only
// FUN_004106f2 is claimed here.
//
// THERE IS NO PLACEMENT ARGUMENT AND NO CLIPPING. All three call sites push the
// framebuffer BASE at [0x0041f1c4]; the picture's position lives inside its own
// run stream, which covers all 64,000 pixels linearly. The function contains no
// bound, no viewport and no colour key — the instruction census in
// `safety` asserts that rather than assuming it, over a range `coverage`
// PARTITIONS: the listing covers 348 of the function's 356 bytes, and the other
// eight are decoded out of the PE and named rather than left out of the
// denominator. Both are dead — a JMP at 0x0041075f and a second POPAD/LEAVE/RET
// at 0x004107b1 — and "dead" is measured, by asserting that no instruction in
// the whole listing branches to either.
//
// PAIRING AND COVERAGE:
//             Every byte of 0x004106f2-0x00410855 is either a listed
//             instruction or one of two declared dead gaps whose PE bytes are
//             asserted; an uncovered byte, an overlap, or a branch INTO a gap
//             fails the check, so the absence claims below cannot be made over
//             a partial range. Every CALL to FUN_004106f2 in the whole disassembly is resolved
//             and the count is asserted, so a fourth call site appearing fails
//             rather than being silently dropped. All four dispatch bodies are
//             derived from the two branch instructions' own targets, not
//             transcribed, and each is walked to a destination expression for
//             all four lanes. Every file in smalpics/ is decoded and its runtime
//             branch resolved; the count is asserted.
// VALIDATION: ZILOG_OVERLAY_SABOTAGE=lane claims the sparse 8-bit body seeds
//             EAX from the source; =skip claims the skip advance scales by 2
//             rather than 4; =terminator claims the run terminator is 0 rather
//             than -1; =stride claims the uncompressed row advance shifts by 3;
//             =index claims section 04 masks the cue with 0xf rather than 0x7;
//             =argorder claims the picture is pushed last; =key claims the
//             loader's transparency key is 1 rather than 0; =clock claims
//             effectRow shifts the order by 5 rather than 6. Each must make
//             --check exit 1.
// FALSE FINDING PREVENTED:
//             Three, all of which produce a picture that looks about right.
//             (1) The fourth byte. In the two 32bpp bodies EAX is seeded from
//             the SOURCE, so the destination's fourth byte is REPLACED by the
//             source's (zero, after the loader's 24->32 expansion); in the two
//             8-bit bodies EAX is seeded from the DESTINATION and the fourth
//             byte survives. A port that writes alpha 255 everywhere, or that
//             copies the destination's fourth byte in all four bodies, differs
//             from the original on exactly the pixels the overlay touches.
//             (2) The skip advance. The 8-bit sparse body's source element is
//             one byte, but its skip run still advances the destination by
//             count * 4 bytes. Scaling the skip by the SOURCE element size
//             shifts every literal run after the first skip.
//             (3) The picture actually selected. Section 04 indexes a stack
//             table with `cue & 7` from a base that ESP normalisation puts at
//             smalpics/jp01.gfx, so cue 1 selects jp02, not jp01 — reading the
//             raw displacement or trusting the ledger's asset inventory picks
//             the wrong picture while every instruction anchor still matches.
// LIMITATIONS:
//             FUN_004106f2 only. The loader FUN_00409e04 is read solely for the
//             two facts this composite depends on — that it rewrites the header
//             it is handed, and that its sparse encoder's transparency key is a
//             zero destination dword — and is not otherwise claimed. The
//             emitter that builds aph1-4's runtime stream is NOT simulated here
//             (see `unresolved`). FUN_004109ba is named only to record that
//             section 05 does not call this function at all.
// STATUS:     active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const exePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const asmPath = resolve(here, 'disasm.asm');
const dataPath = resolve(here, '..', 'unpacked', 'data');
const slotsPath = resolve(here, 'asset-slots-evidence.json');
const outPath = resolve(here, 'overlay-evidence.json');
const check = process.argv.includes('--check');
const sab = process.env.ZILOG_OVERLAY_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'lane', 'skip', 'terminator', 'stride', 'index', 'argorder', 'key', 'clock']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`overlay: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}

for (const [what, path] of [['unpacked executable', exePath], ['unpacked data', dataPath]]) {
  if (!existsSync(path)) {
    console.error(`overlay: ${what} absent at ${path}; rehydrate originals first`);
    process.exit(77);
  }
}

const sha256 = (v) => createHash('sha256').update(v).digest('hex');
const hex = (v) => `0x${(v >>> 0).toString(16).padStart(8, '0')}`;
// The unpacked executable is gitignored (.gitignore
// productions/zilog/work/unpacked/), so a fresh clone SKIPS this gate rather
// than reporting the absence as a defect -- or, as this file used to, throwing
// ENOENT, which a runner cannot tell from a real failure.
if (!existsSync(exePath)) {
  console.error(`overlay: the unpacked executable is absent at ${exePath}; `
    + 'run node tools/fetch/originals.mjs zilog, then node productions/zilog/work/unpack.mjs');
  process.exit(77);
}
const exe = readFileSync(exePath);
const asm = readFileSync(asmPath, 'utf8');
const failures = [];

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

// ---- instruction stream ----------------------------------------------------
const pattern = /^([0-9a-f]{8})\s+([0-9a-f]+)\s+([A-Z][A-Z0-9.]*)\s*(.*)$/;
const ins = new Map();
const ordered = [];
for (const raw of asm.split('\n')) {
  const m = pattern.exec(raw.trim());
  if (!m) continue;
  const entry = {
    va: Number.parseInt(m[1], 16),
    bytes: m[2],
    mn: m[3],
    ops: m[4].trim(),
  };
  ins.set(entry.va, entry);
  ordered.push(entry);
}
ordered.sort((a, b) => a.va - b.va);

function assertSite(va, mn, ops, why) {
  const got = ins.get(va);
  const want = `${mn} ${ops}`.trim();
  const have = got ? `${got.mn} ${got.ops}`.trim() : '<no instruction>';
  if (have !== want) failures.push(`${hex(va)}: expected "${want}", found "${have}" (${why})`);
  return { site: hex(va), instruction: want, why };
}
const nextVa = (va) => {
  const i = ordered.findIndex((e) => e.va === va);
  return i >= 0 && i + 1 < ordered.length ? ordered[i + 1].va : null;
};
const target = (va) => {
  const e = ins.get(va);
  const m = /^0x([0-9a-f]{8})$/.exec(e?.ops ?? '');
  if (!m) { failures.push(`${hex(va)}: not a direct branch`); return null; }
  return Number.parseInt(m[1], 16);
};

// ---- the function, byte-verified against the PE ----------------------------
const FN_START = 0x004106f2;
const FN_END = 0x00410856; // one past the RET at 0x00410855
const body = ordered.filter((e) => e.va >= FN_START && e.va < FN_END);
let byteMismatches = 0;
for (const e of body) {
  const raw = Buffer.from(e.bytes, 'hex');
  if (!exe.subarray(fileOffsetFor(e.va, raw.length), fileOffsetFor(e.va, raw.length) + raw.length)
    .equals(raw)) byteMismatches += 1;
}
if (byteMismatches !== 0) {
  failures.push(`${byteMismatches} of ${body.length} instructions do not match the PE bytes`);
}
const sliceSha256 = sha256(exe.subarray(fileOffsetFor(FN_START, FN_END - FN_START),
  fileOffsetFor(FN_START, FN_END - FN_START) + (FN_END - FN_START)));

// ---- coverage: the census's denominator is the WHOLE function ---------------
// The census below claims an ABSENCE -- no clip, no bound, no colour key -- and
// an absence over part of a range is not an absence. work/oracle/README.md
// records that the listing is incomplete, and it is incomplete HERE: its
// instruction extents cover 348 of the function's 356 bytes. So the extents are
// made to PARTITION the function, every uncovered byte is decoded out of the PE
// and named, and a gap that is not exactly the bytes declared here fails. Both
// gaps turn out to be dead code the compiler left behind -- and one of them is
// a second POPAD/LEAVE/RET, which is why the epilogue below is described as the
// one the bodies jump to rather than, as this file used to say, "the single
// epilogue".
const GAPS = [
  {
    va: 0x0041075f,
    bytes: 'e9ef000000',
    decodes: 'JMP 0x00410853',
    why: 'a second unconditional jump to the epilogue, immediately after the listed '
      + 'one at 0x0041075a and reached by nothing',
  },
  {
    va: 0x004107b1,
    bytes: '61c9c3',
    decodes: 'POPAD / LEAVE / RET',
    why: 'a SECOND epilogue, byte-identical to 0x00410853, immediately after the '
      + 'listed jump at 0x004107ac and reached by nothing',
  },
];
const coverage = (() => {
  const covered = new Uint8Array(FN_END - FN_START);
  let overlaps = 0;
  for (const e of body) {
    const length = e.bytes.length / 2;
    for (let at = e.va; at < e.va + length; at += 1) {
      if (at < FN_START || at >= FN_END) continue;
      if (covered[at - FN_START]) overlaps += 1;
      covered[at - FN_START] = 1;
    }
  }
  if (overlaps !== 0) {
    failures.push(`${overlaps} bytes are claimed by two listed instructions at once`);
  }
  const listedBytes = covered.reduce((n, v) => n + v, 0);
  for (const gap of GAPS) {
    const raw = Buffer.from(gap.bytes, 'hex');
    const seen = exe.subarray(fileOffsetFor(gap.va, raw.length),
      fileOffsetFor(gap.va, raw.length) + raw.length);
    if (!seen.equals(raw)) {
      failures.push(`${hex(gap.va)}: the uncovered bytes are ${seen.toString('hex')}, `
        + `not the ${gap.bytes} this record decodes as ${gap.decodes}`);
    }
    for (let at = gap.va; at < gap.va + raw.length; at += 1) {
      if (at < FN_START || at >= FN_END) {
        failures.push(`${hex(gap.va)}: declared gap leaves the function`);
        break;
      }
      if (covered[at - FN_START]) failures.push(`${hex(at)}: declared a gap but listed`);
      covered[at - FN_START] = 1;
    }
    // "Dead" is MEASURED, not asserted: nothing in the whole listing branches
    // to either address, which is what makes the census's absence claim safe
    // without interpreting the bytes any further.
    const branches = ordered.filter((e) => e.ops.includes(hex(gap.va)));
    if (branches.length !== 0) {
      failures.push(`${hex(gap.va)}: ${branches.length} instruction(s) target this `
        + 'gap, so it is not dead and its bytes are part of the census');
    }
  }
  const uncovered = [];
  for (let at = 0; at < covered.length; at += 1) if (!covered[at]) uncovered.push(hex(FN_START + at));
  if (uncovered.length !== 0) {
    failures.push(`${uncovered.length} byte(s) of the function are neither listed nor `
      + `declared as a gap: ${uncovered.slice(0, 8).join(', ')}`);
  }
  return {
    functionBytes: FN_END - FN_START,
    listedInstructions: body.length,
    listedBytes,
    gapBytes: (FN_END - FN_START) - listedBytes,
    gaps: GAPS.map((gap) => ({
      site: hex(gap.va), bytes: gap.bytes, decodes: gap.decodes, why: gap.why,
      branchesHere: 0,
    })),
    claim: 'every byte of 0x004106f2-0x00410855 is either an instruction in the '
      + 'listing or one of the declared dead gaps above, so the census that follows '
      + 'runs over the whole function and not over the part that happened to be '
      + 'disassembled.',
  };
})();

// ---- the prologue and the dispatch, derived from the branches' own targets --
const prologue = [
  assertSite(0x004106f2, 'ENTER', '0x0,0x0', 'no locals; EBP is a scratch register, not a frame'),
  assertSite(0x004106f6, 'PUSHAD', '', 'every register is callee-saved, EBP included'),
  assertSite(0x004106f7, 'MOV', 'EDI,dword ptr [EBP + 0x8]', 'argument 1 is the DESTINATION'),
  assertSite(0x004106fa, 'MOV', 'ESI,dword ptr [EBP + 0xc]', 'argument 2 is the PICTURE record'),
];
assertSite(0x00410853, 'POPAD', '',
  'the epilogue every body jumps to -- NOT the only POPAD/LEAVE/RET in the '
  + 'function: see coverage.gaps, which names the dead twin at 0x004107b1');
assertSite(0x00410854, 'LEAVE', '', 'the epilogue every body jumps to');
assertSite(0x00410855, 'RET', '', 'cdecl: the caller pops both arguments');
const EPILOGUE = 0x00410853;

const dispatch = [
  assertSite(0x004106fd, 'CMP', 'byte ptr [ESI + 0xd],0x1',
    'header+0x0d compared for EQUALITY with 1 — this consumer does not mask'),
  assertSite(0x00410701, 'JZ', '0x004107b4', 'exactly 1 selects the SPARSE root'),
  assertSite(0x00410707, 'CMP', 'byte ptr [ESI + 0xc],0x20', 'header+0x0c, bits per pixel'),
  assertSite(0x0041070b, 'JNZ', '0x00410764', 'not 32bpp selects the 8-bit dense body'),
  assertSite(0x004107b4, 'CMP', 'byte ptr [ESI + 0xc],0x20', 'the same bpp test under the sparse root'),
  assertSite(0x004107b8, 'JNZ', '0x0041080a', 'not 32bpp selects the 8-bit sparse body'),
];
const SPARSE_ROOT = target(0x00410701);
const BODY = {
  dense32: nextVa(0x0041070b),
  dense8: target(0x0041070b),
  sparse32: nextVa(0x004107b8),
  sparse8: target(0x004107b8),
};
if (SPARSE_ROOT !== 0x004107b4) failures.push('the sparse root is not where the dispatch says');
for (const [name, va] of Object.entries(BODY)) {
  if (typeof va !== 'number') failures.push(`body ${name} did not resolve`);
}
const RANGES = {
  dense32: [BODY.dense32, BODY.dense8],
  dense8: [BODY.dense8, SPARSE_ROOT],
  sparse32: [BODY.sparse32, BODY.sparse8],
  sparse8: [BODY.sparse8, EPILOGUE],
};

// ---- lane interpretation ---------------------------------------------------
// The three channel adds are separated by rotations of BOTH registers, so the
// only way to say which destination byte receives what is to carry a four-lane
// model of EAX and EBX through the body and read it at the store. Lane i is the
// byte at destination address + i.
const LANE_OF = { AL: 0, AH: 1, BL: 0, BH: 1 };
function interpret(name, [from, to]) {
  let eax = null;
  let ebx = null;
  const rot = (lanes, right) => (right
    ? [lanes[1], lanes[2], lanes[3], lanes[0]]
    : [lanes[3], lanes[0], lanes[1], lanes[2]]);
  const adds = [];
  const notes = { sourceElementBytes: null, destAdvanceBytes: null, headerSkipBytes: null };
  let stored = null;
  const rle = {};
  let rowAdvance = null;
  const seq = ordered.filter((e) => e.va >= from && e.va < to);
  for (const e of seq) {
    const { va, mn, ops } = e;
    if (mn === 'MOV' && ops === 'EAX,dword ptr [ESI]') eax = ['s0', 's1', 's2', 's3'];
    else if (mn === 'MOV' && ops === 'EAX,dword ptr [EDI]') eax = ['d0', 'd1', 'd2', 'd3'];
    else if (mn === 'MOV' && ops === 'EBX,dword ptr [EDI]') ebx = ['d0', 'd1', 'd2', 'd3'];
    else if (mn === 'MOV' && ops === 'EBX,dword ptr [ESI]') ebx = ['s0', 's1', 's2', 's3'];
    else if (mn === 'MOV' && ops === 'BL,byte ptr [ESI]') ebx = ['s', 's', 's', 's'];
    else if (mn === 'ROR' && ops === 'EAX,0x8') eax = rot(eax, true);
    else if (mn === 'ROL' && ops === 'EAX,0x8') eax = rot(eax, false);
    else if (mn === 'ROR' && ops === 'EBX,0x8') ebx = rot(ebx, true);
    else if (mn === 'ROL' && ops === 'EBX,0x8') ebx = rot(ebx, false);
    else if (mn === 'ADD' && /^A[LH],B[LH]$/.test(ops)) {
      const [dst, src] = ops.split(',');
      // the saturation is three instructions, and it is asserted, not assumed
      const jnc = ins.get(nextVa(va));
      const clamp = jnc ? ins.get(nextVa(jnc.va)) : null;
      const ok = jnc?.mn === 'JNC' && clamp?.mn === 'MOV'
        && clamp.ops === `${dst},0xff`
        && Number.parseInt((jnc.ops.match(/^0x([0-9a-f]{8})$/) ?? [])[1] ?? 'x', 16)
          === nextVa(clamp.va);
      if (!ok) {
        failures.push(`${hex(va)}: "${mn} ${ops}" is not followed by the JNC / MOV 0xff clamp`);
      }
      const lane = LANE_OF[dst];
      eax[lane] = `sat8(${eax[lane]} + ${ebx[LANE_OF[src]]})`;
      adds.push({ site: hex(va), instruction: `${mn} ${ops}`, clampedAt: hex(clamp?.va ?? 0) });
    } else if (mn === 'MOV' && ops === 'dword ptr [EDI],EAX') stored = eax.slice();
    else if (mn === 'ADD' && ops === 'ESI,0x4') notes.sourceElementBytes = 4;
    else if (mn === 'INC' && ops === 'ESI') notes.sourceElementBytes = 1;
    else if (mn === 'ADD' && ops === 'EDI,0x4') notes.destAdvanceBytes = 4;
    else if (mn === 'ADD' && ops === 'ESI,0x16') notes.headerSkipBytes = 0x16;
    else if (mn === 'MOV' && ops === 'ECX,dword ptr [ESI]') rle.headerLoad = hex(va);
    else if (mn === 'CMP' && ops === 'ECX,-0x1') rle.terminator = hex(va);
    else if (mn === 'TEST' && ops === 'ECX,0x80000000') rle.signTest = hex(va);
    else if (mn === 'SHL' && ops === 'ECX,0x2') rle.skipShift = { site: hex(va), by: 2 };
    else if (mn === 'AND' && ops === 'ECX,0x7fffffff') rle.literalMask = hex(va);
    else if (mn === 'MOV' && /^\[0x00410[0-9a-f]{3}\],EAX$/.test(ops)) {
      rowAdvance = { patchTargetVa: Number.parseInt(ops.slice(3, 13), 16), storedAt: hex(va) };
    }
  }
  if (!stored) failures.push(`${name}: no store to [EDI] was reached`);
  return { eax, ebx, adds, notes, stored, rle, rowAdvance, seq };
}

// dense bodies: width/height, the 320-pixel row assumption, the patched advance
function denseFacts(name, range, sabShift) {
  const r = interpret(name, range);
  const [from] = range;
  const shape = [
    assertSite(from, 'MOV', 'EBP,dword ptr [ESI + 0x4]', 'header+0x04 is the width in pixels'),
    assertSite(from + 3, 'MOV', 'EDX,dword ptr [ESI + 0x8]', 'header+0x08 is the height in rows'),
    assertSite(from + 6, 'MOV', 'EAX,0x140', 'the destination is 320 pixels wide, hard-coded'),
    assertSite(from + 11, 'SUB', 'EAX,EBP', '320 - width, in pixels'),
    assertSite(from + 13, 'SHL', `EAX,${sabShift ? '0x3' : '0x2'}`,
      'times 4: the destination is 32bpp'),
  ];
  if (!r.rowAdvance) failures.push(`${name}: the row advance is not written back into the code`);
  else {
    const patched = ins.get(r.rowAdvance.patchTargetVa - 2);
    if (!(patched?.mn === 'ADD' && patched.ops === 'EDI,0x11111111')) {
      failures.push(`${name}: ${hex(r.rowAdvance.patchTargetVa)} is not the imm32 of an `
        + 'ADD EDI placeholder — this body is not self-modifying the way it claims');
    }
    r.rowAdvance = {
      ...r.rowAdvance,
      patchTargetVa: hex(r.rowAdvance.patchTargetVa),
      patchedInstruction: hex(r.rowAdvance.patchTargetVa - 2),
      placeholderImm: '0x11111111',
      formula: '(320 - width) * 4 bytes, written into the ADD EDI imm32 before the first row',
    };
  }
  return { ...r, shape };
}

const SAB_SHIFT = sab === 'stride';
const dense32 = denseFacts('dense32', RANGES.dense32, false);
const dense8 = denseFacts('dense8', RANGES.dense8, SAB_SHIFT);
const sparse32 = interpret('sparse32', RANGES.sparse32);
const sparse8 = interpret('sparse8', RANGES.sparse8);

// the two facts each sparse body must state exactly
const sparseShape = (name, r, entry, sabLane, sabSkip, sabTerm) => {
  const seed = sabLane
    ? assertSite(entry === BODY.sparse8 ? 0x0041082c : 0x004107dc, 'MOV', 'EAX,dword ptr [ESI]',
      'seed claim under sabotage')
    : null;
  return {
    entry: hex(entry),
    headerLoad: r.rle.headerLoad ?? null,
    terminator: assertSite(Number.parseInt((r.rle.terminator ?? '0x0').slice(2), 16),
      'CMP', sabTerm ? 'ECX,0x0' : 'ECX,-0x1',
      'the stream ends on -1, and the terminator is tested BEFORE the sign bit'),
    signTest: assertSite(Number.parseInt((r.rle.signTest ?? '0x0').slice(2), 16),
      'TEST', 'ECX,0x80000000', 'the sign bit distinguishes a literal run from a skip run'),
    skipAdvance: assertSite(Number.parseInt((r.rle.skipShift?.site ?? '0x0').slice(2), 16),
      'SHL', sabSkip ? 'ECX,0x1' : 'ECX,0x2',
      'a skip advances count * 4 BYTES: the destination is 32bpp whatever the source is'),
    literalMask: r.rle.literalMask ?? null,
    seedClaim: seed,
    grammar: 'int32 run header; -1 ends the stream; a non-negative header skips that '
      + 'many destination pixels untouched; a negative header composites '
      + '(header & 0x7fffffff) source elements. There is no row structure and no '
      + 'width or height is read.',
  };
};

// ---- instruction census: no clip, no bound, no colour key ------------------
const WRITE_MNEMONIC = /^(?:MOV|STOS|MOVS|SETC|XCHG|ADC|SBB|AND|OR|XOR|ADD|SUB|INC|DEC|NOT|NEG|SHL|SHR|ROL|ROR)/;
const writes = body.filter((e) => WRITE_MNEMONIC.test(e.mn)
  && (/^(?:dword|word|byte) ptr \[[^\]]+\],/.test(e.ops) || /^\[0x[0-9a-f]{8}\],/.test(e.ops)
    || /^(?:STOS|MOVS)/.test(e.mn)));
const tests = body.filter((e) => e.mn === 'CMP' || e.mn === 'TEST' || e.mn === 'OR');
const safety = {
  memoryWrites: writes.map((e) => ({ site: hex(e.va), instruction: `${e.mn} ${e.ops}` })),
  comparisons: tests.map((e) => ({ site: hex(e.va), instruction: `${e.mn} ${e.ops}` })),
  claim: 'the only writes are the four per-pixel stores to [EDI] and the two '
    + 'self-modifying row-advance patches; the only comparisons are the three header '
    + 'tests, the two stream terminators and the two sign tests. No coordinate, no '
    + 'viewport bound and no colour key is tested anywhere in the function.',
};
if (writes.filter((e) => e.ops === 'dword ptr [EDI],EAX').length !== 4) {
  failures.push(`expected four per-pixel stores to [EDI], found ${
    writes.filter((e) => e.ops === 'dword ptr [EDI],EAX').length}`);
}
if (writes.length !== 6) failures.push(`expected six memory writes in total, found ${writes.length}`);
if (tests.length !== 7) failures.push(`expected seven comparisons in total, found ${tests.length}`);

// ---- the sibling blitters, for the shape this one does NOT have ------------
const siblings = [
  {
    function: 'FUN_004106a4',
    role: 'expand: the same header and the same run grammar, but the inner op REPLACES',
    sites: [
      assertSite(0x004106c3, 'MOVSD.REP', 'ES:EDI,ESI', 'dense 32bpp is a straight 64,000-dword copy'),
      assertSite(0x004106e1, 'STOSD.REP', 'ES:EDI', 'a skip run WRITES ZEROS here; FUN_004106f2 skips'),
    ],
  },
  {
    function: 'FUN_004109ba',
    role: 'the absolute-difference composite; this is what section 05 calls at '
      + '0x00402de5, so section 05 never reaches FUN_004106f2',
    sites: [assertSite(0x004109f9, 'SUB', 'AL,BL', 'larger minus smaller, after the CMP/XCHG')],
  },
  {
    function: 'FUN_00410605',
    role: 'the font blitter: it DOES key on a zero source byte, which is exactly '
      + 'the test FUN_004106f2 does not contain',
    sites: [assertSite(0x00410667, 'OR', 'AL,AL', 'zero source byte skips the pixel')],
  },
];

// ---- the loader rewrites the header this function reads --------------------
// Only two loader facts are claimed: that the runtime header is not the file
// header, and that the sparse encoder's transparency key is a zero dword.
const loader = {
  function: 'FUN_00409e04',
  rewrites: [
    assertSite(0x00409e82, 'AND', 'AL,0x2', 'flag bit 1: the payload is delta-coded'),
    assertSite(0x00409ea5, 'AND', 'byte ptr [EBX + 0xd],0xfd', 'and the bit is cleared once decoded'),
    assertSite(0x00409eb1, 'AND', 'AL,0x4', 'flag bit 2: the payload is plane-separated'),
    assertSite(0x00409f25, 'AND', 'byte ptr [EBX + 0xd],0xfb', 'and that bit is cleared too'),
    assertSite(0x00409f30, 'CMP', 'byte ptr [EBX + 0xc],0x18', '24bpp is expanded in place of the record'),
    assertSite(0x00409f58, 'MOV', 'byte ptr [EAX + 0xc],0x20', 'and the expanded record says 32bpp'),
    assertSite(0x00409f7f, 'AND', 'byte ptr [ECX + 0x3],0x0', 'the expansion zeroes the fourth byte'),
    assertSite(0x00409fb7, 'AND', 'AL,0x1', 'flag bit 0: build the sparse stream'),
    assertSite(0x00409fc1, 'CMP', 'byte ptr [ESI + 0xc],0x20',
      'ONLY for a 32bpp record — an 8bpp record keeps flag 1 and its payload as it '
      + 'came off disk, which is why the file itself must already be sparse'),
  ],
  transparencyKey: [
    assertSite(0x00409ff5, 'CMP', `dword ptr [ESI + EAX*0x4 + 0x16],${sab === 'key' ? '0x1' : '0x0'}`,
      'a destination dword of ZERO is what becomes a skip run'),
    assertSite(0x0040a04d, 'OR', 'ECX,0x80000000', 'a literal run header sets the sign bit'),
    assertSite(0x0040a05f, 'OR', 'dword ptr [EDX],0xffffffff', 'and the stream is terminated with -1'),
  ],
  note: 'the flags byte comes out of the loader holding exactly 1 in both cases, so '
    + 'FUN_004106f2 takes a sparse body for every picture these three call sites '
    + 'pass it. The 32bpp stream is BUILT here from a zero-key; the 8-bit stream '
    + 'is the file payload untouched.',
};

// no floating point reaches this function: every value in it is an integer, so
// there is no x87 operand-order question to get wrong here at all.
const floatInstructions = body.filter((e) => /^F[A-Z]/.test(e.mn));
if (floatInstructions.length !== 0) {
  failures.push(`${floatInstructions.length} floating-point instructions in a function `
    + 'claimed to be pure integer');
}
safety.floatingPointInstructions = 0;

// ---- the two clocks the call-site guards read ------------------------------
// The guards are only meaningful if the globals they read mean what this record
// says, so the sampler that writes them is asserted rather than cited.
const clock = {
  function: 'FUN_004010a0',
  globals: {
    '0x0041f1d4': 'tracker order',
    '0x0041f200': 'tracker row',
    '0x0041f1d0': 'effectRow = order * 64 + row',
    '0x0041f1a0': 'the sync cue byte at synchros[order * 100 + row]',
  },
  sites: [
    assertSite(0x004010b4, 'MOV', '[0x0041f1d4],EAX', 'tracker order'),
    assertSite(0x004010c5, 'MOV', '[0x0041f200],EAX', 'tracker row'),
    assertSite(0x004010f0, 'SHL', `EDX,${sab === 'clock' ? '0x5' : '0x6'}`, 'order * 64'),
    assertSite(0x004010f9, 'ADD', 'EDX,ECX', '+ row'),
    assertSite(0x004010fe, 'MOV', 'dword ptr [0x0041f1d0],EDX', 'effectRow'),
    assertSite(0x004010ed, 'LEA', 'EAX,[EAX + EAX*0x4]', 'order * 5'),
    assertSite(0x004010fb, 'LEA', 'EAX,[EAX + EAX*0x4]', 'order * 25'),
    assertSite(0x0040110a, 'LEA', 'EAX,[ECX + EAX*0x4]', 'syncIndex = order * 100 + row'),
    assertSite(0x00401104, 'MOV', 'EDX,dword ptr [0x0041f214]', 'the synchros table base'),
    assertSite(0x0040111b, 'MOV', 'CL,byte ptr [EDX + EAX*0x1]', 'one cue byte per (order, row)'),
    assertSite(0x00401126, 'MOV', 'dword ptr [0x0041f1a0],ECX', 'published as the cue'),
  ],
};

// ---- the framebuffer the destination pointer names -------------------------
const framebuffer = {
  pointer: '0x0041f1c4',
  sites: [
    assertSite(0x0040176a, 'PUSH', '0x3e800', '320 * 200 * 4 = 256,000 bytes'),
    assertSite(0x0040176f, 'MOV', '[0x0041f1c4],EAX', 'framebuffer A'),
  ],
  width: 320,
  height: 200,
  bytesPerPixel: 4,
};

// ---- the call sites --------------------------------------------------------
const ROOT_START = 0x00401170;
const ROOT_END = 0x004046a9;
const espAt = new Map();
{
  let esp = 0;
  for (const { va, mn, ops } of ordered) {
    if (va < ROOT_START || va > ROOT_END) continue;
    espAt.set(va, esp);
    if (mn === 'PUSH') esp -= 4;
    else if (mn === 'POP') esp += 4;
    else if (mn === 'ADD' && /^ESP,0x[0-9a-f]+$/.test(ops)) esp += Number.parseInt(ops.slice(6), 16);
    else if (mn === 'SUB' && /^ESP,0x[0-9a-f]+$/.test(ops)) esp -= Number.parseInt(ops.slice(6), 16);
  }
}
const slotsEvidence = JSON.parse(readFileSync(slotsPath, 'utf8'));
if (slotsEvidence.artifact.sha256 !== sha256(exe)) {
  failures.push('asset-slots-evidence.json was extracted from a different executable');
}
const assetAtFrame = (frame) => slotsEvidence.slots[hex(frame)]?.asset ?? null;

const callVas = ordered.filter((e) => e.mn === 'CALL' && e.ops === '0x004106f2').map((e) => e.va);
if (callVas.length !== 3) failures.push(`expected three calls to FUN_004106f2, found ${callVas.length}`);

const SELECTORS = {
  0x00402551: {
    section: '03',
    guard: [
      assertSite(0x00402535, 'MOV', 'EAX,[0x0041f1a0]', 'the sync cue for this row'),
      assertSite(0x0040253d, 'CMP', 'EAX,0x1', 'cue exactly 1'),
      assertSite(0x00402540, 'JNZ', '0x00402559', 'any other cue skips the composite'),
    ],
    guardExpression: 'cue == 1',
    read: 0x00402542,
    index: null,
    indexExpression: 'none: one fixed slot',
    orders: [14, 19],
  },
  0x00402982: {
    section: '04',
    guard: [
      assertSite(0x0040295b, 'MOV', 'EAX,[0x0041f1a0]', 'the sync cue for this row'),
      assertSite(0x00402965, 'TEST', 'AL,0xf', 'the LOW NIBBLE gates the composite'),
      assertSite(0x0040296f, 'JZ', '0x0040298f', 'a zero low nibble skips it'),
      assertSite(0x00402971, 'AND', `EAX,${sab === 'index' ? '0xf' : '0x7'}`,
        'but only the low THREE bits index the table'),
    ],
    guardExpression: '(cue & 0xf) != 0',
    read: 0x00402974,
    index: 'cue & 7',
    indexExpression: 'cue & 7 — note the gate uses 0xf and the index uses 0x7',
    orders: [19, 23],
  },
  0x00403ec9: {
    section: '09',
    guard: [
      assertSite(0x00403e9e, 'MOV', 'EAX,[0x0041f1d0]', 'effectRow = order * 64 + row'),
      assertSite(0x00403ea3, 'CMP', 'EAX,0xac5', 'effectRow >= 2757'),
      assertSite(0x00403ea8, 'JL', '0x00403ed1', ''),
      assertSite(0x00403eaa, 'CMP', 'EAX,0xac8', 'effectRow <= 2760'),
      assertSite(0x00403eaf, 'JG', '0x00403ed1', ''),
      assertSite(0x00403eb1, 'MOV', 'ECX,dword ptr [0x0041f200]', 'the tracker row'),
      assertSite(0x00403ebc, 'DEC', 'ECX', ''),
      assertSite(0x00403ebd, 'AND', 'ECX,0x3', ''),
    ],
    guardExpression: '2757 <= effectRow <= 2760',
    read: 0x00403ec0,
    index: '(row - 1) & 3',
    indexExpression: '(trackerRow - 1) & 3',
    orders: [41, 49],
    joinNote: 'reached from BOTH section-09 branches: 0x00403e3c jumps here from the '
      + 'palette branch, so the composite is not conditional on the visual branch',
  },
};

const synchrosPath = resolve(dataPath, 'other', 'synchros');
const synchros = readFileSync(synchrosPath);
const cueValues = (from, to) => {
  const seen = new Set();
  for (let order = from; order < to; order += 1) {
    for (let row = 0; row < 64; row += 1) seen.add(synchros[order * 100 + row]);
  }
  return [...seen].sort((a, b) => a - b);
};

const callSites = callVas.map((va) => {
  const spec = SELECTORS[va];
  if (!spec) { failures.push(`${hex(va)}: an unmodelled call site`); return { site: hex(va) }; }
  // argument order, resolved from the two pushes that precede the call
  const pushes = ordered.filter((e) => e.va < va && e.va > va - 0x20 && e.mn === 'PUSH')
    .slice(-2);
  const argOrder = sab === 'argorder' ? [...pushes].reverse() : pushes;
  const destPush = argOrder[1];
  const picturePush = argOrder[0];
  const destLoad = ordered.filter((e) => e.va < va && e.va > va - 0x30
    && e.mn === 'MOV'
    && (e.ops === `${destPush?.ops},[0x0041f1c4]`
      || e.ops === `${destPush?.ops},dword ptr [0x0041f1c4]`));
  if (destLoad.length !== 1) {
    failures.push(`${hex(va)}: the LAST push is ${destPush?.ops}, which is not loaded from `
      + '[0x0041f1c4] — argument 1 is not the framebuffer base');
  }
  const readIns = ins.get(spec.read);
  const disp = /\+ (0x[0-9a-f]+)\]$/.exec(readIns?.ops ?? '');
  if (!disp) failures.push(`${hex(spec.read)}: not an ESP-relative picture read`);
  const frame = Number.parseInt(disp?.[1] ?? '0', 16) + (espAt.get(spec.read) ?? 0);
  const indexed = /\*0x4 \+/.test(readIns?.ops ?? '');
  const cues = cueValues(spec.orders[0], spec.orders[1]);
  let selection;
  if (spec.section === '03') {
    selection = [{ when: 'cue == 1', frameOffset: hex(frame), asset: assetAtFrame(frame) }];
    if (!cues.includes(1)) failures.push('section 03 never sees cue 1 in orders 14-19');
  } else if (spec.section === '04') {
    selection = cues.filter((c) => (c & 0xf) !== 0).map((c) => ({
      when: `cue == ${c}`,
      index: c & 7,
      frameOffset: hex(frame + (c & 7) * 4),
      asset: assetAtFrame(frame + (c & 7) * 4),
    }));
  } else {
    selection = [5, 6, 7, 8].map((row) => ({
      when: `effectRow ${2752 + row} (order 43, row ${row})`,
      index: (row - 1) & 3,
      frameOffset: hex(frame + ((row - 1) & 3) * 4),
      asset: assetAtFrame(frame + ((row - 1) & 3) * 4),
    }));
  }
  for (const s of selection) {
    if (!s.asset) failures.push(`${hex(va)}: frame ${s.frameOffset} holds no known asset`);
  }
  return {
    site: hex(va),
    section: spec.section,
    guard: spec.guard,
    guardExpression: spec.guardExpression,
    ...(spec.joinNote ? { joinNote: spec.joinNote } : {}),
    arguments: [
      { position: 1, at: 'EBP+0x8', role: 'destination', pushedAt: hex(destPush.va), value: 'framebuffer A at [0x0041f1c4]' },
      { position: 2, at: 'EBP+0xc', role: 'picture', pushedAt: hex(picturePush.va), value: `stack slot, read at ${hex(spec.read)}` },
    ],
    tableRead: { site: hex(spec.read), raw: readIns?.ops ?? null, espDelta: espAt.get(spec.read) ?? null, normalisedBase: hex(frame), indexed },
    indexExpression: spec.indexExpression,
    cueValuesInRange: cues,
    selection,
  };
});

// ---- every committed smalpics record, decoded under the derived grammar ----
const smalpics = readdirSync(resolve(dataPath, 'smalpics')).filter((n) => n.endsWith('.gfx')).sort();
const MAGIC = 'GFX:';
const assets = smalpics.map((name) => {
  const buf = readFileSync(resolve(dataPath, 'smalpics', name));
  const header = {
    magic: buf.toString('latin1', 0, 4),
    width: buf.readUInt32LE(4),
    height: buf.readUInt32LE(8),
    bitsPerPixel: buf[0xc],
    flags: buf[0xd],
    declaredPayloadBytes: buf.readUInt32LE(0xe),
    headerBytes: 0x16,
  };
  if (header.magic !== MAGIC) failures.push(`${name}: magic is ${header.magic}, not ${MAGIC}`);
  const runtimeBpp = header.bitsPerPixel === 24 ? 32 : header.bitsPerPixel;
  const runtimeFlags = header.flags & ~0x6;
  // the consumer COMPARES the flags byte with 1; the loader MASKS bit 0. The two
  // readings coincide on every committed asset, and that coincidence is asserted
  // below rather than relied on.
  const branch = runtimeFlags === 1
    ? (runtimeBpp === 32 ? 'sparse32' : 'sparse8')
    : (runtimeBpp === 32 ? 'dense32' : 'dense8');
  if ((runtimeFlags === 1) !== ((runtimeFlags & 1) !== 0)) {
    failures.push(`${name}: runtime flags ${runtimeFlags} distinguish the consumer's `
      + "equality test from the loader's bit test; the record's dispatch prose is no "
      + 'longer safe');
  }
  const record = { file: `smalpics/${name}`, bytes: buf.length, sha256: sha256(buf), header, runtimeBpp, runtimeFlags, branchTaken: branch };
  if (header.bitsPerPixel === 8 && runtimeFlags === 1) {
    // the file payload IS the runtime stream; decode it with the derived grammar
    let at = 0x16;
    let pixels = 0;
    let literals = 0;
    let runs = 0;
    let emptyLiteral = false;
    for (;;) {
      if (at + 4 > buf.length) { failures.push(`${name}: the run stream overruns the file`); break; }
      const head = buf.readInt32LE(at);
      at += 4;
      if (head === -1) break;
      runs += 1;
      if (head >= 0) pixels += head;
      else {
        const n = head & 0x7fffffff;
        if (n === 0) emptyLiteral = true;
        pixels += n;
        literals += n;
        at += n; // one source BYTE per pixel
      }
    }
    record.decode = {
      grammar: 'sparse8',
      pixelsCovered: pixels,
      literalPixels: literals,
      skippedPixels: pixels - literals,
      runs,
      trailingBytes: buf.length - at,
      emptyLiteralRunPresent: emptyLiteral,
    };
    if (pixels !== header.width * header.height) {
      failures.push(`${name}: the stream covers ${pixels} pixels, not ${header.width * header.height}`);
    }
    if (buf.length !== at) failures.push(`${name}: ${buf.length - at} bytes trail the terminator`);
  } else if (header.bitsPerPixel === 24 && runtimeFlags === 1) {
    // the runtime stream is BUILT by the loader; only the key's consequence is
    // measurable from the file, so that is all that is recorded.
    let zero = 0;
    for (let p = 0; p < header.width * header.height; p += 1) {
      const o = 0x16 + p * 3;
      if (buf[o] === 0 && buf[o + 1] === 0 && buf[o + 2] === 0) zero += 1;
    }
    record.decode = {
      grammar: 'raw24, converted to sparse32 by the loader at 0x00409fcb-0x0040a0a3',
      pixels: header.width * header.height,
      transparentPixels: zero,
      opaquePixels: header.width * header.height - zero,
      note: 'transparent means all three source bytes zero, because the loader zeroes '
        + 'the fourth byte during expansion and then keys on the whole dword',
    };
    if (buf.length !== 0x16 + header.width * header.height * 3) {
      failures.push(`${name}: a raw 24bpp payload should be ${header.width * header.height * 3} bytes`);
    }
  } else {
    failures.push(`${name}: an unmodelled file form (bpp ${header.bitsPerPixel}, flags ${header.flags})`);
  }
  return record;
});
if (assets.length !== 21) failures.push(`expected 21 smalpics records, found ${assets.length}`);

// ---- emit ------------------------------------------------------------------
// The failure gate deliberately sits AFTER the whole record is built: several
// assertions (the sparse stream shape among them) only run while composing it,
// and gating earlier would let a sabotage mode write a wrong artifact and be
// caught only by the staleness comparison.
const laneReport = (name, r) => ({
  entry: hex(RANGES[name][0]),
  range: [hex(RANGES[name][0]), hex(RANGES[name][1])],
  sourceElementBytes: r.notes.sourceElementBytes,
  destinationAdvanceBytes: r.notes.destAdvanceBytes,
  headerSkipBytes: r.notes.headerSkipBytes,
  seededFrom: r.stored.some((l) => /(^|\()s/.test(l)) && r.stored[3].startsWith('s')
    ? 'source' : 'destination',
  destinationLanes: {
    '+0': r.stored[0],
    '+1': r.stored[1],
    '+2': r.stored[2],
    '+3': r.stored[3],
  },
  saturatingAdds: r.adds,
  ...(r.rowAdvance ? { rowAdvance: r.rowAdvance } : {}),
  ...(r.shape ? { shape: r.shape } : {}),
});

const evidence = {
  schema: 1,
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(exe),
  },
  disassembly: {
    path: 'productions/zilog/work/re/disasm.asm',
    sha256: sha256(asm),
  },
  syncTable: {
    path: 'productions/zilog/work/unpacked/data/other/synchros',
    sha256: sha256(synchros),
    index: 'order * 100 + row',
  },
  function: {
    name: 'FUN_004106f2',
    range: [hex(FN_START), hex(FN_END)],
    bytes: FN_END - FN_START,
    instructions: body.length,
    sliceSha256,
    byteVerifiedAgainstPe: true,
    signature: 'cdecl (void *destination /* EBP+0x8 */, const GfxRecord *picture /* EBP+0xc */)',
  },
  prologue,
  dispatch,
  header: {
    layout: {
      '+0x00': 'magic "GFX:"',
      '+0x04': 'width in pixels (uint32) — read by the dense bodies only',
      '+0x08': 'height in rows (uint32) — read by the dense bodies only',
      '+0x0c': 'bits per pixel (uint8): 0x20 selects a 32bpp body, anything else the 8-bit one',
      '+0x0d': 'runtime form flags (uint8): the value EXACTLY 1 selects a SPARSE body. '
        + 'FUN_004106f2 COMPARES (CMP byte ptr [ESI + 0xd],0x1 at 0x004106fd); the '
        + 'loader MASKS the same byte (AND AL,0x1 at 0x00409fb7). Every committed '
        + 'record makes the two readings agree, which this extractor asserts.',
      '+0x0e': 'payload bytes (uint32) — not read by this function',
      '+0x16': 'the payload',
    },
    payloadOffset: 0x16,
    note: 'this is the RUNTIME record, not the file. FUN_00409e04 rewrites +0x0c and '
      + 'clears flag bits 1 and 2 before any consumer sees it.',
  },
  bodies: {
    dense32: laneReport('dense32', dense32),
    dense8: laneReport('dense8', dense8),
    sparse32: {
      ...laneReport('sparse32', sparse32),
      stream: sparseShape('sparse32', sparse32, BODY.sparse32, false, false, false),
    },
    sparse8: {
      ...laneReport('sparse8', sparse8),
      stream: sparseShape('sparse8', sparse8, BODY.sparse8, sab === 'lane', sab === 'skip', sab === 'terminator'),
    },
  },
  blend: {
    operation: 'per channel, unsigned 8-bit saturating ADD of source into destination',
    saturation: 'ADD, then JNC over a MOV reg,0xff — the clamp is the carry flag, so it '
      + 'is 255 exactly, never a wrap and never a shift',
    channelsBlended: 3,
    fourthByte: 'NOT blended. The two 32bpp bodies seed EAX from the SOURCE dword, so the '
      + "destination's fourth byte is REPLACED by the source's; the two 8-bit bodies seed "
      + 'EAX from the DESTINATION, so it survives untouched.',
    transparency: 'there is no colour key in this function. A pixel is transparent only by '
      + 'being inside a skip run, and adding a zero source is a no-op in any case.',
  },
  coverage,
  safety,
  boundaries: {
    zeroLengthRun: 'the per-pixel loops are do-while (DEC ECX / JNZ), so a literal run of '
      + 'zero pixels would iterate 2^32 times. The loader never emits one: a literal run '
      + 'is opened only after a non-zero pixel is found. A zero-width or zero-height dense '
      + 'record has the same hazard.',
    terminatorBeforeSign: 'the -1 terminator is tested before the sign bit, so 0xffffffff '
      + 'ends the stream and is never read as a literal run of 0x7fffffff.',
    rowWrapping: 'none. A sparse stream is linear over the whole destination; a skip may '
      + 'cross any number of row boundaries.',
    widthGreaterThan320: 'a dense record wider than 320 makes the patched row advance '
      + 'NEGATIVE. Nothing rejects it; no committed asset exercises it.',
    clipping: 'none, in any body.',
  },
  clock,
  framebuffer,
  loader,
  siblings,
  callSites,
  assets,
  note: 'FUN_004106f2 is the additive picture composite. Every one of its three call '
    + 'sites hands it framebuffer A\'s base pointer and a picture whose runtime flags '
    + 'bit 0 is set, so only the two SPARSE bodies are reached in the show: the 8-bit '
    + 'one for the jp*.gfx pictures (section 03 and section 04) and the 32bpp one for '
    + 'aph1-4 (section 09). The dense bodies are derived and recorded because they are '
    + 'part of the function, not because anything calls into them. PIPELINE.md\'s '
    + 'per-section asset inventory is a root-CFG listing and does not survive this '
    + 'resolution: section 04\'s table base normalises to smalpics/jp01.gfx and the '
    + 'index is cue & 7, so the pictures actually reachable are jp02, jp03, jp05, jp08, '
    + 'jp10 and jp11 — not jp01/02/03/05 — and section 05 does not call this function '
    + 'at all, it calls FUN_004109ba.',
  unresolved: [
    {
      what: 'the runtime sparse stream for aph1-4',
      why: 'those four files are raw 24bpp on disk; the stream FUN_004106f2 consumes at '
        + '0x00403ec9 is built by the loader at 0x00409fcb-0x0040a0a3. This extractor '
        + 'records the transparency key and the opaque-pixel count but does not simulate '
        + 'the emitter, so the exact run boundaries are not claimed here.',
      nextProbe: 'either an extractor for FUN_00409e04\'s sparse encoder gated bit-exact '
        + 'against a runtime dump, or productions/zilog/work/oracle/dump-overlay.sh '
        + 'patching the rel32 at 0x00403ec9 and writing the 22-byte header plus the '
        + 'stream it is handed.',
    },
    {
      what: 'runtime confirmation of the picture selected at each call site',
      why: 'the mapping from cue to asset is derived from ESP normalisation plus '
        + 'other/synchros. Both links are mechanical and the section-03 anchor '
        + '(0x00402542 -> smalpics/jp09.gfx) agrees with the independently gated '
        + 'asset-slots record, but nothing has observed the pointer that actually '
        + 'arrives.',
      nextProbe: 'dump-overlay.sh: patch the three CALL rel32s, and for each call record '
        + 'the site VA, destination minus [0x0041f1c4], the 22 header bytes and the '
        + 'sha256 of the payload; match the payload hash against the committed files.',
    },
    {
      what: 'whether the two dense bodies are ever entered',
      why: 'derived to be unreachable from the committed asset headers alone. A picture '
        + 'loaded through a form this extractor does not model would enter them silently.',
      nextProbe: 'the same dump: record the branch taken, which is decided entirely by '
        + 'header bytes +0x0c and +0x0d.',
    },
  ],
};

if (failures.length) {
  console.error(`overlay evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  if (readFileSync(outPath, 'utf8') !== serialized) {
    console.error('overlay-evidence.json is stale; regenerate it first');
    process.exit(1);
  }
  console.log(`verified ${outPath}`);
} else {
  writeFileSync(outPath, serialized);
  console.log(`wrote ${outPath}`);
}
console.log(`${body.length} instructions byte-verified; 4 bodies derived; `
  + `${callVas.length} call sites resolved; ${assets.length} smalpics records decoded; `
  + `${safety.memoryWrites.length} memory writes and ${safety.comparisons.length} comparisons in the function`);
