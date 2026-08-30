#!/usr/bin/env node
// Section 01 must stay bit-close to the original's own framebuffer.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/section01-fidelity-check.mjs
// MODE        CHECK — exits 1 when the median identical-pixel fraction over
//             LIT, CUE-0 section-01 frames falls below the measured floor, or
//             when the comparison covers too few frames to mean anything.
// OBSERVABLE  fidelity-report.mjs's JSON summary, which compares exact RGB
//             bytes between the port's canvas and work/verify/oracle/f*.bgra.
// UNITS       fraction of pixels that are byte-identical, per frame, and the
//             median over the qualifying frames.
//
// WHY THIS FLOOR AND NOT ANOTHER. It is MEASURED, not chosen: the first full
// comparison on 2026-08-30 gave a cue-0 lit median of 0.9968 over 40 frames.
// The floor is set just under that, so an actual regression trips it while the
// run-to-run wobble of a deterministic oracle does not. It is a REGRESSION
// guard, not a quality target -- raise it when the port earns it, and never
// lower it to make a red run green (docs/EVIDENCE.md rule 4).
//
// WHY CUE 0 ONLY, AND WHY LIT ONLY. A blank frame matches a blank frame
// perfectly, so the show's dark opening would otherwise inflate the median with
// frames that prove nothing. And cue 2/3 frames are frame-rate dependent: S1-11
// makes the horizontal blur span persist and decrement per RENDERED frame, and
// the original had no frame limiter, so a sampled comparison cannot reconstruct
// them. Both exclusions are declared here rather than hidden in an average.
//
// PAIRING AND COVERAGE  every golden frame is driven from its OWN recorded
//             (effectRow, ms, cue); the qualifying frame count is asserted, so
//             a run that silently compared two frames cannot pass.
// VALIDATION  ZILOG_FIDELITY_SABOTAGE=shift compares each port frame against
//             the NEXT golden one, =floor raises the floor above the measured
//             value. Each must exit 1. Both verified 2026-08-30.
// FALSE FINDING PREVENTED  a port change that quietly stops matching the
//             executable while every instruction-level gate stays green --
//             which is exactly the state this production was in until the
//             oracle existed.
// LIMITATIONS  section 01 only, and it inherits the report's approximation:
//             the port has no sectionBase, so T and G are both fed
//             ms*0.001*18.551218804410908. That is right only while the base is
//             zero, which is why this cannot be extended past section 01 until
//             the rebase lands (ADOPTION.md).
// STATUS      active
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const report = resolve(here, 'fidelity-report.mjs');
const goldens = resolve(here, 'oracle');
const sab = process.env.ZILOG_FIDELITY_SABOTAGE ?? '';

const FLOOR = sab === 'floor' ? 0.999 : 0.995;   // measured 0.9968 on 2026-08-30
const MIN_FRAMES = 20;

if (!existsSync(join(goldens, 'frames.idx'))) {
  console.log('skip: no golden frames — run productions/zilog/work/oracle/record-frames.sh '
    + 'productions/zilog/work/verify/oracle 250 1 60 0 20000');
  process.exit(77);
}

const tmp = mkdtempSync(join(tmpdir(), 'zilog-fid-check-'));
const out = join(tmp, 'fidelity.json');
try {
  const args = [report, goldens, `--json=${out}`];
  if (sab === 'shift') args.push('--sabotage-shift');
  execFileSync('node', args, { stdio: ['ignore', 'pipe', 'inherit'] });
  const s = JSON.parse(readFileSync(out, 'utf8'));
  console.log(`cue-0 lit frames: ${s.cue0Frames}  median identical: `
    + `${(s.cue0MedianIdentical * 100).toFixed(2)}%  median r: ${s.cue0MedianR.toFixed(4)}`);
  let failed = 0;
  if (s.cue0Frames < MIN_FRAMES) {
    console.error(`FAIL  only ${s.cue0Frames} qualifying frame(s); need at least ${MIN_FRAMES}`);
    failed = 1;
  }
  if (!(s.cue0MedianIdentical >= FLOOR)) {
    console.error(`FAIL  median identical ${(s.cue0MedianIdentical * 100).toFixed(2)}% `
      + `is below the measured floor ${(FLOOR * 100).toFixed(2)}%`);
    failed = 1;
  }
  if (!failed) console.log(`PASS  section 01 holds at or above the measured floor ${(FLOOR * 100).toFixed(2)}%`);
  process.exit(failed);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
