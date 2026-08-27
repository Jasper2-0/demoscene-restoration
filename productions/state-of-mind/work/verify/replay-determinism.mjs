#!/usr/bin/env node
// PURPOSE: prove engine.advanceTo(N) is a pure function of N — the same
//   frame must come out byte-identical whether it is reached by a fresh
//   replay from zero, re-requested several times in a row, or seeked to
//   backwards.
// INVOCATION: node productions/state-of-mind/work/verify/replay-determinism.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: FNV-1a hash of the engine's 320x200 RGB565 buffer at a set of
//   probe frames, compared across three access patterns.
// UNITS: hash equality (exact) — no tolerance.
// PAIRING AND COVERAGE: probe frames sample one frame per ported part
//   family (typography, tunnel 6_02, 6_08, 6_05 two-pass); the reference
//   for each is a freshly constructed engine advanced straight to it.
// VALIDATION: sabotage REPLAY_DETERMINISM_SABOTAGE=stale skips the
//   reset-on-backward-seek so a backward seek returns a later frame's
//   contents — must fail; =norepeat forces a reset on every call, which
//   must still PASS (it is the slow-but-correct behaviour), guarding
//   against a test that only measures caching rather than correctness.
// FALSE FINDING PREVENTED: the frame-scoring gate walks time strictly
//   forwards, so it cannot see a seek/caching defect. The bug this gate
//   exists for shipped exactly that way: advanceTo compared the requested
//   frame against st.frame (the NEXT frame) rather than st.frame-1, so
//   re-requesting the current frame silently replayed the whole show from
//   zero — correct pixels, O(show length) per call, ~17 fps in the browser.
// LIMITATIONS: covers determinism/purity only; pixel correctness against
//   the oracle is fidelity-check's job.
// STATUS: active since 2026-08-24.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, '..');
const webJs = join(work, '..', 'web', 'js');

const { parseDat } = await import(join(webJs, 'dat.js'));
const { createFidelity } = await import(join(webJs, 'fidelity.js'));
const { PHASES } = await import(join(webJs, 'show-data.js'));

const sabotage = process.env.REPLAY_DETERMINISM_SABOTAGE || '';

const dat = parseDat(new Uint8Array(readFileSync(join(work, 'src', 'w32', 'mind.dat'))));
const ffx = JSON.parse(readFileSync(join(work, 'unpacked', 'ffx.json'), 'utf8'));
const sprites = JSON.parse(readFileSync(join(work, 'unpacked', 'sprites.json'), 'utf8'));
const lines = JSON.parse(readFileSync(join(work, 'unpacked', 'lines.json'), 'utf8'));

function newEngine() {
  const e = createFidelity({ dat, ffx, sprites, lines });
  e.setSchedule(PHASES);
  e.reset();
  return e;
}

// Sabotage wrappers stand in for the two ways the seek guard can be wrong.
function seek(engine, frame) {
  if (sabotage === 'norepeat') engine.reset();     // always replay: slow, correct
  engine.advanceTo(frame);
}

const fnv1a = (a) => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < a.length; i++) { h ^= a[i] & 0xff; h = Math.imul(h, 16777619) >>> 0; h ^= a[i] >> 8; h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, '0');
};

// One probe per ported part family (see PAIRING AND COVERAGE above).
const PROBES = [
  { frame: 37, what: 'parental/typography' },
  { frame: 250, what: 'tunnel Loop_6_02' },
  { frame: 430, what: 'Loop_6_08 zbuf+flares' },
  { frame: 900, what: 'Loop_6_05 two-pass' },
];

// Reference: a fresh engine advanced straight to the probe.
const reference = PROBES.map(({ frame }) => {
  const e = newEngine();
  e.advanceTo(frame);
  return fnv1a(e.frame565);
});

// Pattern A — monotonic playback that re-requests each frame, the shape a
// 60 Hz rAF loop produces against this 25 Hz show.
const repeat = [];
{
  const e = newEngine();
  for (const { frame } of PROBES) {
    seek(e, frame); seek(e, frame); seek(e, frame);
    repeat.push(fnv1a(e.frame565));
  }
}

// Pattern B — backward seeks, the shape the tools/inspect adapter produces
// when it renders parts out of order.
const backward = [];
{
  const e = newEngine();
  if (sabotage === 'stale') e.advanceTo(PROBES[PROBES.length - 1].frame);
  for (let i = PROBES.length - 1; i >= 0; i--) {
    // 'stale' models a guard that never resets on a backward seek: the
    // engine is already past the probe, so advanceTo is a no-op and the
    // caller sees whatever frame was last rendered.
    if (sabotage !== 'stale') seek(e, PROBES[i].frame);
    backward[i] = fnv1a(e.frame565);
  }
}

let failed = 0;
console.log('frame  part                    fresh     repeat    backward');
PROBES.forEach(({ frame, what }, i) => {
  const ok = reference[i] === repeat[i] && reference[i] === backward[i];
  if (!ok) failed++;
  console.log(
    `${String(frame).padEnd(6)} ${what.padEnd(23)} ${reference[i]}  ${repeat[i]}  ${backward[i]}  ${ok ? 'ok' : 'MISMATCH'}`,
  );
});

if (failed) {
  console.log(`FAIL: ${failed}/${PROBES.length} probes are not a pure function of the requested frame`);
  process.exit(1);
}
console.log('PASS');
