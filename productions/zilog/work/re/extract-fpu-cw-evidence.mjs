#!/usr/bin/env node
// Extract the x87 PRECISION the zilog process actually runs its arithmetic in.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/extract-fpu-cw-evidence.mjs [--check]
// MODE        CHECK — with --check, exits 1 if the committed evidence no longer
//             follows from the pinned disassembly, the pinned PE and the two
//             committed runtime dumps. Exits 77 when the gitignored unpacked
//             executable is absent.
// OBSERVABLE  (1) an ABSENCE over the executable's whole .text: the number of
//             instructions that can INSTALL an x87 control word — FLDCW,
//             FNINIT/FINIT, FLDENV, FRSTOR, FNSAVE/FSAVE — counted over every
//             line of the committed listing, and, for the bytes the listing
//             does not cover, counted again as raw opcode candidates directly
//             in the PE; (2) the 16-bit control and status words measured
//             inside the running process by dump-fpu-cw.sh, per site and per
//             THREAD, in two independent runs.
// UNITS       raw 16-bit x87 words. Control word bits 8..9 are PC (0 = 24-bit
//             single, 2 = 53-bit double, 3 = 64-bit extended), bits 10..11 are
//             RC (0 nearest, 1 down, 2 up, 3 truncate), bits 0..5 are the IM DM
//             ZM OM UM PM exception masks. Instruction counts are occurrences
//             over 30,199 disassembled instructions; coverage is .text bytes.
//
// THE CLAIM THIS FILE EXISTS TO SETTLE. zilog.mode4, zilog.mode23 and
// zilog.mode1 each assert that the arithmetic of FUN_0040b23b, FUN_0040b364 and
// the triangle setup runs "in x87 extended precision". Nothing in the image
// says so: the precision-control field is not in the bytes, it is process state
// inherited from whatever ran before the demo's code. The Win32 default is
// 0x027f (PC = 53-bit double); a Watcom C startup — and prod.json records this
// build as "recompiled with Watcom speed optimizations" — may install 0x037f
// (PC = 64-bit extended). Between those two, external documentation is not
// evidence (AGENTS.md authority order), so the word is MEASURED.
//
// PAIRING AND COVERAGE  the absence is counted two ways over the same section
//             and the two must partition it: every .text byte is either covered
//             by an instruction in the listing or falls in a gap that is
//             scanned raw. The listing arm reports its own liveness — the same
//             scanner counts 86 FNSTSW in the same listing, so "found nothing"
//             is distinguishable from "looked for nothing". Raw candidates in
//             the gaps are classified: a candidate byte that sits inside a run
//             of dwords which are all valid .text addresses is jump-table data,
//             and any candidate that is NOT classified fails the check rather
//             than being explained away — readers included, because the textbook
//             _ftol prologue is FNSTCW immediately followed by FLDCW. The
//             INSTRUMENT is pinned by projection: winmmstub.c is shared by every
//             zilog probe and grows as units land, so the assertion is over the
//             52 lines of that file which name this probe (zcw / g_cw /
//             ZILOG_DUMP_FPUCW / fpu-cw.txt / FNSTCW / FNSTSW), recorded from the
//             file that produced the committed dumps, and not over the whole
//             file — which this check used to assert and which made an unrelated
//             hook read as a failure of this measurement.
// VALIDATION  ZILOG_FPU_CW_SABOTAGE=absence injects one FLDCW occurrence into
//             the listing arm; =pc expects PC = 3 (64-bit extended) instead of
//             the measured value; =thread takes the main thread to be the one
//             the last waveOutGetPosition arrived on instead of the one process
//             init ran on, which is the false finding this unit nearly made;
//             =runs flips one bit of run B's main-thread word so the two runs
//             no longer agree; =gap suppresses the jump-table classification so
//             the one raw candidate in the uncovered bytes goes unresolved.
//             Each must make this program exit 1.
// FALSE FINDING PREVENTED  "the demo runs in extended precision, so a JS port
//             using doubles is an approximation". It is stated in three PROVEN
//             claims, it is what a 1999 Watcom DOS-lineage build sounds like it
//             should do, and acting on it would mean either an 80-bit software
//             float in the hot path or a standing excuse for every residual.
//             The measurement says PC = 53-bit double, which makes the double
//             model EXACT rather than approximate. The second false finding is
//             narrower and this file is the reason it did not land: every
//             waveOutGetPosition in the process arrives on the MIXER thread, so
//             a control word read there is not a fact about the raster code at
//             all.
// LIMITATIONS the readings are of the process as Wine runs it, in the same
//             container every other zilog runtime dump was taken in. Wine
//             initialises the x87 state per thread from its own defaults, so a
//             word equal to Win32's documented default cannot by itself
//             separate "the executable's runtime installed it" from "the host
//             did" — what it settles is that the executable's startup did NOT
//             install extended precision, since the reading inside main (the
//             first waveOutOpen, after the C runtime has run) is already
//             0x027f, and the absence arm proves nothing in .text can change it
//             afterwards. No reading is taken inside FUN_0040b23b or
//             FUN_0040b364 themselves; the `present` rows are the nearest
//             available, on the same thread and downstream of the frame's
//             triangles. PC governs FADD/FSUB/FMUL/FDIV/FSQRT only: the
//             transcendentals and FLD/FST conversions are unaffected by it, and
//             the exponent range stays 15-bit whatever PC says, so this record
//             does not licence a double model for overflow or underflow.
// STATUS      active investigator evidence

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const executablePath = resolve(here, '..', 'unpacked', 'win32', 'zilog_win32.unpacked.exe');
const disassemblyPath = resolve(here, 'disasm.asm');
const runtimeDir = resolve(here, 'runtime', 'fpu-cw');
const stubPath = resolve(here, '..', 'oracle', 'winmmstub', 'winmmstub.c');
const outputPath = resolve(here, 'fpu-cw-evidence.json');
const check = process.argv.includes('--check');
const sabotage = process.env.ZILOG_FPU_CW_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'absence', 'pc', 'thread', 'runs', 'gap']);
if (!KNOWN_SABOTAGE.has(sabotage)) {
  console.error(`fpu-cw: unknown sabotage mode "${sabotage}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const hex = (value) => `0x${value.toString(16).padStart(8, '0')}`;

if (!existsSync(executablePath)) {
  console.error('fpu-cw: the unpacked executable is absent '
    + '(node tools/fetch/originals.mjs zilog, then unpack)');
  process.exit(77);
}

const executable = readFileSync(executablePath);
const disassembly = readFileSync(disassemblyPath, 'utf8');
const stubSource = readFileSync(stubPath);

// THE INSTRUMENT IS A SHARED FILE, SO IT IS PINNED BY PROJECTION, NOT WHOLE.
// winmmstub.c carries every zilog unit's probe and grows whenever a new one
// lands; this file used to assert that the whole file was still byte-identical
// to the one the committed dumps were recorded with, which turns any later
// unit's hook into a failure of THIS measurement and would force every dump in
// the production to be re-recorded whenever anyone extends the stub. (Every
// other runtime-backed extractor here records manifest.stubSourceSha256 without
// asserting it, for that reason.) What is asserted instead is the file's
// projection onto the fpu-cw probe: every line naming one of the probe's own
// identifiers, in order. The two constants below were recorded from the very
// file that produced the dumps now in runtime/fpu-cw/ — both runs were re-taken
// on 2026-09-07 with the stub as it stands — so a change to the probe fails
// here and says to re-record, while an unrelated hook added to the same file
// does not. The whole-file hash is still REPORTED on stdout, and is deliberately
// not written into the record: a record that carried it would go stale on the
// same unrelated edits.
const PROBE_LINE = /zcw|g_cw|ZILOG_DUMP_FPUCW|fpu-cw\.txt|fnstcw|fnstsw/i;
const probeLines = stubSource.toString('utf8').split('\n').filter((l) => PROBE_LINE.test(l));
const probeSha256 = sha256(probeLines.join('\n'));
const EXPECTED_PROBE_LINES = 52;
const EXPECTED_PROBE_SHA256 = '9065486e059a0509efab01a707d88fc08bca6bc1220e40bd363bb0d20be34187';

const failures = [];
const fail = (message) => { failures.push(message); };

// ==========================================================================
// 1. THE ABSENCE, OVER THE LISTING
//
// An absence claim is only as good as its denominator, so every line is
// counted, the mnemonic set includes the READERS as well as the writers, and
// the readers' non-zero counts are what proves the counter can see this class
// of instruction at all.
// ==========================================================================
const INSTALLERS = ['FLDCW', 'FNINIT', 'FINIT', 'FLDENV', 'FRSTOR', 'FNSAVE', 'FSAVE'];
const READERS = ['FNSTCW', 'FSTCW', 'FNSTSW', 'FSTSW', 'FNSTENV', 'FSTENV'];

const listingLines = disassembly.split('\n');
const listed = [];
for (const line of listingLines) {
  const m = /^([0-9a-f]{8})  ([0-9a-f]+)\s+(\S+)/.exec(line);
  if (!m) continue;
  listed.push({
    address: Number.parseInt(m[1], 16),
    length: m[2].length / 2,
    mnemonic: m[3].toUpperCase(),
  });
}
const occurrences = {};
for (const name of [...INSTALLERS, ...READERS]) occurrences[name] = [];
for (const instruction of listed) {
  if (occurrences[instruction.mnemonic]) {
    occurrences[instruction.mnemonic].push(hex(instruction.address));
  }
}
if (sabotage === 'absence') occurrences.FLDCW.push('0x0040b23b SABOTAGE');

const installerSites = INSTALLERS.flatMap((name) =>
  occurrences[name].map((address) => `${name} @ ${address}`));
const readerCount = READERS.reduce((total, name) => total + occurrences[name].length, 0);

if (listed.length < 30000) {
  fail(`the listing arm scanned only ${listed.length} instructions; disasm.asm is truncated`);
}
if (readerCount === 0) {
  fail('the listing arm found no FNSTCW/FNSTSW either, so it cannot see this '
    + 'instruction class and its zero is not an absence');
}
if (installerSites.length !== 0) {
  fail(`the listing contains ${installerSites.length} control-word installer(s): `
    + installerSites.join(', '));
}

// ==========================================================================
// 2. THE ABSENCE, OVER THE BYTES THE LISTING DOES NOT COVER
//
// work/oracle/README.md records that disasm.asm has holes — 0x00405e30, the
// converter the demo actually calls, is not in it. So "zero in the listing" is
// not yet "zero in the image". The listing's own instruction extents give the
// covered set exactly; everything else in .text is scanned as raw bytes.
// ==========================================================================
const peOffset = executable.readUInt32LE(0x3c);
const optionalHeaderSize = executable.readUInt16LE(peOffset + 20);
const imageBase = executable.readUInt32LE(peOffset + 24 + 28);
const sectionTable = peOffset + 24 + optionalHeaderSize;
let text = null;
for (let index = 0; index < executable.readUInt16LE(peOffset + 6); index += 1) {
  const at = sectionTable + index * 40;
  const name = executable.toString('ascii', at, at + 8).replace(/\0/g, '');
  if (name !== '.text') continue;
  text = {
    address: imageBase + executable.readUInt32LE(at + 12),
    size: executable.readUInt32LE(at + 8),
    fileOffset: executable.readUInt32LE(at + 20),
  };
}
if (!text) fail('the PE has no .text section');

const covered = new Uint8Array(text ? text.size : 0);
let coveredBytes = 0;
for (const instruction of listed) {
  for (let i = 0; i < instruction.length; i += 1) {
    const offset = instruction.address - text.address + i;
    if (offset < 0 || offset >= text.size) continue;
    if (!covered[offset]) { covered[offset] = 1; coveredBytes += 1; }
  }
}
const gaps = [];
for (let i = 0; i < covered.length;) {
  if (covered[i]) { i += 1; continue; }
  let j = i;
  while (j < covered.length && !covered[j]) j += 1;
  gaps.push({ address: text.address + i, length: j - i });
  i = j;
}
const gapBytes = gaps.reduce((total, gap) => total + gap.length, 0);

// A dword that is a valid .text address, in a run of them, is a jump table.
// Nothing else is allowed to explain a candidate away.
const dwordAt = (address) => {
  const offset = text.fileOffset + (address - text.address);
  if (offset < 0 || offset + 4 > executable.length) return null;
  return executable.readUInt32LE(offset);
};
const looksLikeTextAddress = (value) =>
  value !== null && value >= text.address && value < text.address + text.size;
const inJumpTable = (address) => {
  if (sabotage === 'gap') return false;
  const aligned = address & ~3;
  let run = 0;
  for (let k = -2; k <= 2; k += 1) {
    if (looksLikeTextAddress(dwordAt(aligned + k * 4))) run += 1;
  }
  return looksLikeTextAddress(dwordAt(aligned)) && run >= 4;
};

const OPCODE_CANDIDATES = [
  { name: 'FLDCW', escape: 0xd9, reg: 5, installs: true },
  { name: 'FNSTCW', escape: 0xd9, reg: 7, installs: false },
  { name: 'FLDENV', escape: 0xd9, reg: 4, installs: true },
  { name: 'FRSTOR', escape: 0xdd, reg: 4, installs: true },
  { name: 'FNSAVE', escape: 0xdd, reg: 6, installs: true },
];
const gapCandidates = [];
for (const gap of gaps) {
  const base = text.fileOffset + (gap.address - text.address);
  for (let k = 0; k + 1 < gap.length; k += 1) {
    const escape = executable[base + k];
    const modrm = executable[base + k + 1];
    const address = gap.address + k;
    if (escape === 0xdb && modrm === 0xe3) {
      gapCandidates.push({ name: 'FNINIT', address: hex(address), installs: true });
      continue;
    }
    const mod = (modrm >> 6) & 3;
    const reg = (modrm >> 3) & 7;
    if (mod === 3) continue;
    for (const candidate of OPCODE_CANDIDATES) {
      if (escape !== candidate.escape || reg !== candidate.reg) continue;
      gapCandidates.push({
        name: candidate.name,
        address: hex(address),
        installs: candidate.installs,
      });
    }
  }
}
for (const candidate of gapCandidates) {
  candidate.classification = inJumpTable(Number.parseInt(candidate.address, 16))
    ? 'jump-table data'
    : 'UNRESOLVED';
}
// EVERY candidate has to be accounted for, readers included: the textbook
// _ftol prologue is FNSTCW followed by FLDCW, so an unexplained FNSTCW in
// undisassembled bytes is exactly the shape this absence is about.
const unresolvedCandidates = gapCandidates.filter(
  (candidate) => candidate.classification === 'UNRESOLVED');
const unresolvedInstallers = unresolvedCandidates.filter((candidate) => candidate.installs);
if (unresolvedCandidates.length !== 0) {
  fail(`${unresolvedCandidates.length} raw opcode candidate(s) in the uncovered `
    + `bytes are unresolved (${unresolvedInstallers.length} of them installers): `
    + unresolvedCandidates.map((c) => `${c.name} @ ${c.address}`).join(', '));
}
if (coveredBytes + gapBytes !== text.size) {
  fail('the covered set and the gaps do not partition .text');
}

// ==========================================================================
// 3. THE MEASUREMENT
// ==========================================================================
const decodeControlWord = (word) => ({
  word: `0x${word.toString(16).padStart(4, '0')}`,
  precisionControl: (word >> 8) & 3,
  precision: ['24-bit single', 'reserved', '53-bit double', '64-bit extended'][(word >> 8) & 3],
  roundingControl: (word >> 10) & 3,
  rounding: ['nearest even', 'toward -inf', 'toward +inf', 'toward zero'][(word >> 10) & 3],
  masks: {
    invalidOperation: Boolean(word & 0x01),
    denormalOperand: Boolean(word & 0x02),
    zeroDivide: Boolean(word & 0x04),
    overflow: Boolean(word & 0x08),
    underflow: Boolean(word & 0x10),
    precision: Boolean(word & 0x20),
  },
  allExceptionsMasked: (word & 0x3f) === 0x3f,
  infinityControl: Boolean(word & 0x1000),
});

const readRun = (name) => {
  const directory = resolve(runtimeDir, name);
  const readingsPath = resolve(directory, 'fpu-cw.txt');
  const manifestPath = resolve(directory, 'run.json');
  if (!existsSync(readingsPath) || !existsSync(manifestPath)) return null;
  const text_ = readFileSync(readingsPath, 'utf8');
  const rows = [];
  for (const line of text_.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const parts = line.trim().split(/\s+/);
    if (parts.length !== 9) { fail(`malformed reading in ${name}: ${line}`); continue; }
    rows.push({
      site: parts[0],
      why: parts[1],
      seq: Number(parts[2]),
      thread: Number(parts[3]),
      frames: Number(parts[4]),
      order: Number(parts[5]),
      row: Number(parts[6]),
      cw: Number.parseInt(parts[7], 16),
      sw: Number.parseInt(parts[8], 16),
    });
  }
  return {
    name,
    path: `productions/zilog/work/re/runtime/fpu-cw/${name}/fpu-cw.txt`,
    sha256: sha256(text_),
    manifest: JSON.parse(readFileSync(manifestPath, 'utf8')),
    manifestSha256: sha256(readFileSync(manifestPath)),
    rows,
  };
};

const runs = ['run-a', 'run-b'].map(readRun);
if (runs.some((run) => run === null)) {
  fail('a committed runtime dump is missing; re-run '
    + 'productions/zilog/work/oracle/dump-fpu-cw.sh into run-a and run-b');
}

const MID_SHOW_FRAMES = 100;
const summaries = [];
if (!failures.length) {
  for (const run of runs) {
    // The main thread is the thread PROCESS INIT ran on. Reading it off a
    // waveOutGetPosition row instead is the mistake the =thread mode injects.
    const anchor = sabotage === 'thread'
      ? [...run.rows].reverse().find((r) => r.site === 'waveOutGetPosition')
      : run.rows.find((r) => r.site === 'dllmain');
    if (!anchor) { fail(`${run.name}: no row to identify the main thread from`); continue; }
    const mainThread = anchor.thread;
    const mainRows = run.rows.filter((r) => r.thread === mainThread);
    const otherRows = run.rows.filter((r) => r.thread !== mainThread);
    const present = mainRows.filter((r) => r.site === 'present');
    const changed = run.rows.filter((r) => r.why === 'changed');
    const mainWords = [...new Set(mainRows.map((r) => r.cw))];
    const otherWords = [...new Set(otherRows.map((r) => r.cw))];

    if (!run.rows.some((r) => r.site === 'waveOutOpen')) {
      fail(`${run.name}: no reading inside main (waveOutOpen)`);
    }
    if (present.length === 0) {
      fail(`${run.name}: no presentation reading is on the main thread `
        + `(${mainThread}); the raster code's own thread was never measured`);
    }
    if (!present.some((r) => r.frames >= MID_SHOW_FRAMES)) {
      fail(`${run.name}: no main-thread reading past frame ${MID_SHOW_FRAMES}; `
        + 'the dump measured startup, not the show');
    }
    if (changed.length !== 0) {
      fail(`${run.name}: the control word changed during the run at `
        + changed.map((r) => `${r.site}#${r.seq}`).join(', '));
    }
    if (mainWords.length !== 1) {
      fail(`${run.name}: the main thread held ${mainWords.length} different control `
        + `words: ${mainWords.map((w) => `0x${w.toString(16)}`).join(', ')}`);
    }
    summaries.push({
      run: run.name,
      mainThread,
      threads: [...new Set(run.rows.map((r) => r.thread))],
      rowsBySite: Object.fromEntries(
        [...new Set(run.rows.map((r) => r.site))].map((site) =>
          [site, run.rows.filter((r) => r.site === site).length])),
      mainThreadSites: [...new Set(mainRows.map((r) => r.site))],
      mainThreadWord: mainWords.length === 1 ? mainWords[0] : null,
      otherThreadWords: otherWords,
      lastMainThreadReading: present.length
        ? {
          site: 'present',
          frames: present[present.length - 1].frames,
          order: present[present.length - 1].order,
          row: present[present.length - 1].row,
        }
        : null,
      statusWords: [...new Set(run.rows.map((r) => `0x${r.sw.toString(16).padStart(4, '0')}`))],
    });
  }
}

let mainWord = null;
if (summaries.length === 2) {
  const words = summaries.map((s) => s.mainThreadWord);
  if (sabotage === 'runs') words[1] ^= 0x0100;
  if (words[0] !== words[1]) {
    fail(`the two runs disagree on the main-thread control word: `
      + `0x${words[0].toString(16)} vs 0x${words[1].toString(16)}`);
  } else {
    mainWord = words[0];
  }
  const pinned = ['exeSha256', 'dataSha256', 'stubSourceSha256', 'wineImage'];
  for (const key of pinned) {
    if (runs[0].manifest[key] !== runs[1].manifest[key]) {
      fail(`the two runs disagree on ${key}`);
    }
  }
  if (probeLines.length !== EXPECTED_PROBE_LINES || probeSha256 !== EXPECTED_PROBE_SHA256) {
    fail(`winmmstub.c's fpu-cw probe is not the one these dumps were recorded with `
      + `(${probeLines.length} projected lines, ${probeSha256}); re-run `
      + 'productions/zilog/work/oracle/dump-fpu-cw.sh into both run directories '
      + 'and re-pin, rather than editing the constants');
  }
  if (runs[0].manifest.exeSha256 !== sha256(executable)) {
    fail('the committed dumps were produced from a different executable');
  }
}

const EXPECTED_PRECISION_CONTROL = sabotage === 'pc' ? 3 : 2;
let decoded = null;
if (mainWord !== null) {
  decoded = decodeControlWord(mainWord);
  if (decoded.precisionControl !== EXPECTED_PRECISION_CONTROL) {
    fail(`the measured precision control is ${decoded.precisionControl} `
      + `(${decoded.precision}), not ${EXPECTED_PRECISION_CONTROL}`);
  }
  if (decoded.roundingControl !== 0) {
    fail(`the measured rounding control is ${decoded.roundingControl} (${decoded.rounding}), `
      + 'not round-to-nearest-even; the JS model assumes nearest');
  }
  if (!decoded.allExceptionsMasked) {
    fail('not every x87 exception is masked; an unmasked one traps rather than '
      + 'producing the quiet result the JS model assumes');
  }
}

// ==========================================================================
// 4. EMIT
// ==========================================================================
if (failures.length) {
  console.error(`fpu-cw evidence does not hold:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}

const evidence = {
  schema: 1,
  question: 'In which x87 precision does zilog run FUN_0040b23b, FUN_0040b364 and '
    + 'the triangle setup? The claims say extended; the bytes cannot say, because '
    + 'the precision-control field is process state and not an instruction.',
  artifact: {
    path: 'productions/zilog/work/unpacked/win32/zilog_win32.unpacked.exe',
    sha256: sha256(executable),
  },
  disassembly: {
    path: 'productions/zilog/work/re/disasm.asm',
    sha256: sha256(disassembly),
    instructions: listed.length,
  },
  absence: {
    what: 'no instruction anywhere in .text can install an x87 control word',
    installers: INSTALLERS,
    installerOccurrencesInListing: Object.fromEntries(
      INSTALLERS.map((name) => [name, occurrences[name].length])),
    readerOccurrencesInListing: Object.fromEntries(
      READERS.map((name) => [name, occurrences[name].length])),
    livenessNote: 'the reader counts are the denominator that makes the installer '
      + 'zeros an absence: the same scanner sees '
      + `${readerCount} control/status reads in the same listing`,
    textSection: {
      address: hex(text.address),
      size: text.size,
      coveredByListing: coveredBytes,
      notCoveredByListing: gapBytes,
      gapRanges: gaps.length,
    },
    rawScanOfUncoveredBytes: {
      why: 'work/oracle/README.md records that the listing is incomplete — the '
        + 'converter at 0x00405e30 is not in it — so a zero over the listing is '
        + 'not yet a zero over the image',
      candidates: gapCandidates,
      unresolved: unresolvedCandidates.length,
      unresolvedInstallers: unresolvedInstallers.length,
    },
    consequence: 'whatever control word the process starts main() with is the one '
      + 'every x87 instruction in this executable runs under, for the whole show',
  },
  runtime: {
    producer: 'productions/zilog/work/oracle/dump-fpu-cw.sh',
    runs: runs.map((run) => ({
      name: run.name,
      readings: run.path,
      readingsSha256: run.sha256,
      manifest: `productions/zilog/work/re/runtime/fpu-cw/${run.name}/run.json`,
      manifestSha256: run.manifestSha256,
      rows: run.rows.length,
    })),
    exeSha256: runs[0].manifest.exeSha256,
    dataSha256: runs[0].manifest.dataSha256,
    stubSourceSha256: runs[0].manifest.stubSourceSha256,
    stubProbeLines: probeLines.length,
    stubProbeSha256: probeSha256,
    stubProbeNote: 'winmmstub.c is shared by every zilog probe and grows as units '
      + 'land, so what is ASSERTED against the file on disk is its projection onto '
      + 'this probe — the lines naming zcw/g_cw/ZILOG_DUMP_FPUCW/fpu-cw.txt/FNSTCW/'
      + 'FNSTSW, in order — and not the whole file, whose hash is recorded above as '
      + 'the provenance of these two runs.',
    wineImage: runs[0].manifest.wineImage,
    summaries,
    threadNote: 'EVERY waveOutGetPosition in the process arrives on the MIXER '
      + 'thread. The main loop — and therefore the raster code — is the thread '
      + 'process init ran on, and it is measured at DllMain, at the first '
      + 'waveOutOpen (inside main, after the C runtime), and at presentation, '
      + 'which is downstream of the frame\'s triangles.',
    watchNote: 'the every-call watch — comparing each reading against the previous '
      + 'one on the SAME thread, so an unscheduled change cannot hide between '
      + 'samples — runs at waveOutGetPosition and therefore covers the MIXER '
      + 'thread only. On the main thread the readings are the two startup sites '
      + 'plus the ten scheduled `present` rows, and they stop at presented frame '
      + '200 / module order 11. That the word is still 0x027f while sections 05, '
      + '07 and 11 run — the sections whose mode-1, mode-2/3 and mode-4 bodies '
      + 'these claims are about — rests on the ABSENCE arm (nothing in .text can '
      + 'install a control word), not on a reading taken there.',
    agreement: 'both runs, both threads, every site: one control word',
  },
  measured: decoded,
  consequence: {
    precision: decoded.precision,
    forThePort: 'x87 add, subtract, multiply, divide and square root round their '
      + 'significands to 53 bits, which is IEEE-754 binary64 — a JavaScript '
      + 'number. Modelling these chains with doubles and rounding to f32 only '
      + 'where the original stores through a `float ptr` is therefore EXACT, not '
      + 'an approximation, and no 80-bit software float is warranted.',
    notCovered: 'the exponent range stays 15-bit whatever PC says, so results that '
      + 'overflow or go subnormal in binary64 are NOT covered by this record; nor '
      + 'are the transcendentals, which ignore PC and compute to full extended '
      + 'internally.',
    claimsToRescope: ['zilog.mode4', 'zilog.mode23', 'zilog.mode1'],
  },
  unresolved: [
    {
      what: 'a main-thread reading past module order 11, where sections 05, 07 and '
        + '11 run.',
      why: 'the main-thread rows end at presented frame 200 / order 11 in both runs, '
        + 'because the probe schedules presentations geometrically and the run stops '
        + 'at 300 frames. The every-call watch that would catch a change between '
        + 'samples runs at waveOutGetPosition, which is the mixer thread, so the '
        + 'raster thread is watched at ten instants and inferred elsewhere.',
      nextProbe: 'sh productions/zilog/work/oracle/dump-fpu-cw.sh <out> 400 900 — a '
        + 'slower step and three times the frames put scheduled `present` rows past '
        + 'order 11; diff the resulting cw column against these two runs.',
    },
    {
      what: 'whether real Windows agrees with Wine on the word at these sites.',
      why: 'the readings are of the process as Wine runs it. Both hosts document '
        + '0x027f as the initial word, and the absence arm proves the demo cannot '
        + 'change it, so the only way the two could differ is if Wine and Windows '
        + 'seeded the thread differently in the first place.',
      nextProbe: 'run the same stub under Windows, or under a second Wine major '
        + 'version, and diff the fpu-cw.txt rows.',
    },
    {
      what: 'the word INSIDE FUN_0040b23b and FUN_0040b364 rather than around them.',
      why: 'no instruction in .text can install a control word, so a reading taken '
        + 'at presentation on the same thread is the same word — but that is an '
        + 'inference from the absence arm, not a direct reading.',
      nextProbe: 'ZILOG_DUMP_MODE4 already patches the four internal CALL rel32s of '
        + 'the mode-4 body; a control-word row taken in one of those trampolines '
        + 'would read it in the middle of the chain.',
    },
  ],
};

const serialized = `${JSON.stringify(evidence, null, 2)}\n`;
if (check) {
  let committed = null;
  try { committed = readFileSync(outputPath, 'utf8'); } catch { committed = null; }
  if (committed !== serialized) {
    console.error(`${outputPath} is stale; regenerate it first`);
    process.exit(1);
  }
  console.log(`verified ${outputPath}`);
} else {
  writeFileSync(outputPath, serialized);
  console.log(`wrote ${outputPath}`);
}
console.log(`absence: ${installerSites.length} control-word installers in `
  + `${listed.length} listed instructions (${readerCount} readers seen), and `
  + `${unresolvedCandidates.length} unresolved candidates in the ${gapBytes} .text bytes `
  + `the listing does not cover (${gapCandidates.length} raw candidate(s), all classified)`);
for (const summary of summaries) {
  console.log(`${summary.run}: main thread ${summary.mainThread} holds `
    + `0x${summary.mainThreadWord.toString(16).padStart(4, '0')} at `
    + `${summary.mainThreadSites.join('/')}, last at frame `
    + `${summary.lastMainThreadReading.frames} (order ${summary.lastMainThreadReading.order} `
    + `row ${summary.lastMainThreadReading.row}); other threads `
    + `${summary.otherThreadWords.map((w) => `0x${w.toString(16).padStart(4, '0')}`).join(',')}`);
}
console.log(`instrument: ${probeLines.length} fpu-cw probe lines in winmmstub.c `
  + `(${probeSha256.slice(0, 16)}), whole file ${sha256(stubSource).slice(0, 16)}`
  + `${runs.length === 2 && runs[0].manifest.stubSourceSha256 === sha256(stubSource)
    ? ' — the file these dumps were recorded with'
    : ' — the file has other probes added since; the fpu-cw projection is what is asserted'}`);
console.log(`measured: ${decoded.word} -> PC=${decoded.precisionControl} `
  + `(${decoded.precision}), RC=${decoded.roundingControl} (${decoded.rounding}), `
  + `all exceptions masked ${decoded.allExceptionsMasked}`);
