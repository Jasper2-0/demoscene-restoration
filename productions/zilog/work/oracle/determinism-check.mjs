#!/usr/bin/env node
// Two recordings of the same instants must be the same bytes.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/oracle/determinism-check.mjs \
//        [frames] [stepNum] [fromMs] [toMs]
// MODE        CHECK — exits 1 when two runs differ in frame count, in
//             frames.idx, or in any frame's bytes.
// OBSERVABLE  the ORDERED list of per-frame SHA-256 digests from two
//             independent container runs, and their frames.idx files.
// UNITS       frames (ordered), never a set or a histogram: the Nth frame of
//             one run is compared to the Nth of the other. `stepNum`, `fromMs`
//             and `toMs` are REAL MILLISECONDS, the units record-frames.sh
//             addresses instants by; `frames` is a STEP COUNT FROM ZERO, not a
//             number of frames written -- record-frames.sh's header explains why.
//
// THE WINDOW ARGUMENTS EXIST SO A LATE GOLDEN SET CAN BE CHECKED AT ITS OWN
// INSTANTS. Defaults (24, 40, 0, 4294967295) reproduce the original behaviour
// exactly, which is what the gate invokes. Checking a set recorded at
// [170000,212000] with step 40 from zero would compare 5,300 frames -- 1.4 GB
// per run -- most of them instants the set does not contain, and the extra I/O
// is what makes the 0.5-cpu run miss its backstop and report a truncation that
// is a resource artefact rather than a determinism failure. The walk still
// starts at zero either way: a window narrows what is WRITTEN and compared, not
// what is mixed, so it costs the same time and far less disk.
//
// WHY THIS EXISTS. A frame is not evidence until a second run reproduces it.
// productions/tribes/work/re/NOTES.md is explicit that its own oracle never
// established this -- "Two runs have not been compared frame for frame" -- and
// zilog should not inherit the omission. Without it, every later comparison
// rests on the assumption that the recording is a function of its inputs.
//
// THE TWO RUNS GET DIFFERENT CPU BUDGETS ON PURPOSE (--cpus 2 against 0.5).
// Running the same command twice on an idle machine mostly proves the machine
// was idle. Unequal scheduling is what exposes a surviving wall-clock or
// thread-interleaving dependency, and the mixer here IS a second thread
// (CreateThread at 0x0041d004) whose index the main loop reads unsynchronised.
// Equal digests under unequal CPU is the claim worth having.
//
// PAIRING AND COVERAGE  every frame of run A pairs with the same-numbered frame
//             of run B; the counts are compared first, so a truncated run is a
//             failure rather than a shorter comparison. The first divergent
//             frame is named with its index and both module positions.
// VALIDATION  ZILOG_DETERMINISM_SABOTAGE=clock records the second run at
//             stepNum + 20 ms, so the instants differ; =truncate drops run B's
//             last frame. Each must exit 1. Both verified 2026-08-30 at the
//             default step, where stepNum + 20 is the 60 that was verified.
// FALSE FINDING PREVENTED  blessing a golden frame that is actually a function
//             of how the container was scheduled, and then reading a port that
//             matches the OTHER outcome as broken.
// LIMITATIONS  proves reproducibility, not correctness. Two identical wrong
//             frames pass. It also covers only the recorded window: a run that
//             is deterministic for 40 frames may not be for 4,000.
// STATUS      active
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const record = resolve(here, 'record-frames.sh');
const frames = Number(process.argv[2] ?? 24);
const step = Number(process.argv[3] ?? 40);
const fromMs = Number(process.argv[4] ?? 0);
const toMs = Number(process.argv[5] ?? 4294967295);
const sab = process.env.ZILOG_DETERMINISM_SABOTAGE ?? '';
const sha = (b) => createHash('sha256').update(b).digest('hex');

function run(dir, { stepNum, cpus }) {
  try {
    execFileSync('sh', [record, dir, String(stepNum), '1', String(frames),
      String(fromMs), String(toMs), String(cpus)],
    { stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    const code = error.status ?? 1;
    if (code === 77) { console.log('skip: oracle prerequisites absent'); process.exit(77); }
    process.stderr.write(String(error.stderr ?? ''));
    throw new Error(`record-frames.sh exited ${code}`);
  }
  const names = readdirSync(dir).filter((f) => /^f\d+\.bgra$/.test(f)).sort();
  return {
    names,
    digests: names.map((f) => sha(readFileSync(join(dir, f)))),
    index: readFileSync(join(dir, 'frames.idx'), 'utf8'),
  };
}

const root = mkdtempSync(join(tmpdir(), 'zilog-det-'));
const dirA = join(root, 'A'); const dirB = join(root, 'B');
let failed = 0;
try {
  const a = run(dirA, { stepNum: step, cpus: 2 });
  // Unequal CPU is the point; the sabotage modes break the inputs instead.
  const b = run(dirB, { stepNum: sab === 'clock' ? step + 20 : step, cpus: 0.5 });
  if (sab === 'truncate') { b.names.pop(); b.digests.pop(); }

  console.log(`window: step ${step} ms, ${frames} step(s) from zero, kept [${fromMs},${toMs}] ms`);
  console.log(`run A: ${a.names.length} frame(s) at cpus 2`);
  console.log(`run B: ${b.names.length} frame(s) at cpus 0.5`);
  if (a.names.length !== b.names.length) {
    console.error(`FAIL  frame counts differ: ${a.names.length} vs ${b.names.length}`);
    failed = 1;
  }
  if (a.index !== b.index) {
    console.error('FAIL  frames.idx differs — the runs did not visit the same instants');
    failed = 1;
  }
  const n = Math.min(a.digests.length, b.digests.length);
  let firstDiff = -1;
  for (let i = 0; i < n; i += 1) if (a.digests[i] !== b.digests[i]) { firstDiff = i; break; }
  if (firstDiff >= 0) {
    console.error(`FAIL  first divergent frame: ${firstDiff} (${a.names[firstDiff]})`);
    console.error(`      A ${a.digests[firstDiff].slice(0, 16)}  B ${b.digests[firstDiff].slice(0, 16)}`);
    failed = 1;
  }
  if (!failed) {
    console.log(`PASS  ${n} frame(s) byte-identical across unequal CPU budgets, frames.idx identical`);
  }
} finally {
  for (const d of [dirA, dirB]) if (existsSync(d)) rmSync(d, { recursive: true, force: true });
  rmSync(root, { recursive: true, force: true });
}
process.exit(failed);
