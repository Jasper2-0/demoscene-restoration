#!/usr/bin/env node
// PURPOSE: prove a RESTORED engine renders exactly what a REPLAYED one does.
//   Seeking backwards would otherwise cost a replay from frame 0 -- 5.4 s at
//   25 Hz, 12.8 s at 60 -- so the shell keeps periodic snapshots and restarts
//   from the nearest. That is only sound if a restore is indistinguishable
//   from having got there the slow way.
// INVOCATION: node productions/state-of-mind/work/verify/snapshot-replay.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: the engine's 320x200 RGB565 framebuffer, compared BIT FOR BIT
//   between a restored engine and one replayed from zero to the same frame.
// UNITS: count of differing 16-bit pixels; the threshold is zero.
// PAIRING AND COVERAGE: 21 target frames spanning the whole show, each
//   restored from a snapshot taken ~10 s of show time earlier, with the
//   engine driven past the target in between so the restore has real state to
//   undo. THE FRAMES ARE IN TWO SETS AND BOTH ARE ASSERTED: twelve where the
//   round trip must be exact, and nine -- every part with a live 3D context --
//   where it is known NOT to be and must still fail. Pinning the second set is
//   what stops this gate from being a green light bought by picking the easy
//   frames: if the entanglement described below is ever fixed, this gate says
//   so by failing, and the frames move to the first set.
// VALIDATION: SNAPSHOT_REPLAY_SABOTAGE=dropfield removes one field from the
//   captured state and =dropclosure declines to reload the three PRNG/ramp
//   closures. Both fail, and both are registered in gates.json.
//   A THIRD MODE EXISTS AND DOES NOT BITE, WHICH IS WORTH SAYING OUT LOUD.
//   =splitcmap clones a palette's u16 and u32 views onto separate buffers
//   instead of the one they share -- the aliasing trap snapshot.js is written
//   to avoid -- and every frame here still restores exactly. So the aliasing
//   is handled by construction but is NOT covered by a biting sabotage: no
//   frame in this set writes a palette through one view and reads it through
//   the other after a restore. It is deliberately left out of gates.json
//   rather than registered as validation it cannot provide.
// FALSE FINDING PREVENTED: "seeking works" from watching it. A snapshot that
//   drops a field produces a PLAUSIBLE frame -- slightly stale feedback, a
//   palette one ramp behind -- not a crash and not an obviously wrong image.
//   Only bit-identity separates that from correct.
// LIMITATIONS: proves the state round-trips, not that the shell picks a
//   sensible snapshot spacing.
//   WHY THE 3D PARTS CANNOT ROUND-TRIP. A per-part context holds
//   `renderer: newRenderer(world, camNode)`, and the meshes that renderer
//   draws are registered in texture caches held in createFidelity's closure,
//   OUTSIDE `st`. Copying `st` therefore produces a world those caches no
//   longer point at. Rebuilding the renderer on restore was tried and fails
//   harder -- a null texture slot in the blob part -- so the entanglement is
//   architectural rather than a missed field. The shell replays for those
//   parts instead; see work/re/NOTES.md leg 31.
// STATUS: active since 2026-08-27.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const sabotage = process.env.SNAPSHOT_REPLAY_SABOTAGE || '';
const datPath = join(base, 'work', 'src', 'w32', 'mind.dat');
if (!existsSync(datPath)) {
  console.error('preconditions absent: run work/unpack.mjs');
  process.exit(77);
}
const { parseDat } = await import(join(base, 'web', 'js', 'dat.js'));
const { createFidelity, RATE_25 } = await import(join(base, 'web', 'js', 'fidelity.js'));
const { PHASES } = await import(join(base, 'web', 'js', 'show-data.js'));

const dat = parseDat(new Uint8Array(readFileSync(datPath)));
const J = (f) => JSON.parse(readFileSync(join(base, 'work', 'unpacked', f), 'utf8'));
const assets = { dat, ffx: J('ffx.json'), sprites: J('sprites.json'), lines: J('lines.json') };
const mk = () => {
  const e = createFidelity({ ...assets, rate: RATE_25 });
  e.setSchedule(PHASES);
  e.reset();
  return e;
};

// Corrupt a snapshot the three ways a real one could be deficient.
function damage(snap) {
  if (sabotage === 'dropfield') {
    // scrOff is a single number that no visual check would ever notice going
    // stale, which is exactly the point.
    delete snap.state.data.scrOff;
  } else if (sabotage === 'dropclosure') {
    snap.state.closures = {};
  } else if (sabotage === 'splitcmap') {
    for (const b of Object.values(snap.state.data.buffers ?? {})) {
      if (b?.cmap?.u16 && b.cmap.u32) {
        b.cmap.u16 = new Uint16Array(b.cmap.u16);   // its own buffer now
        b.cmap.u32 = new Uint32Array(b.cmap.u32);
      }
    }
  }
  return snap;
}

// 25 Hz frames. Measured, not guessed: these are the two sets as they fall.
const EXACT = [140, 860, 1300, 1478, 2740, 2968, 3200, 3480, 4000, 4657, 5000, 5400];
const KNOWN_BROKEN = [230, 275, 420, 690, 1096, 1642, 1900, 2038, 2400];
const BACK = 250;             // ~10 s of show time earlier

const ref = mk();
const test = mk();

/** Pixels differing between a restored frame and a replayed one. */
function differs(target) {
  ref.advanceTo(target);
  const want = Uint16Array.from(ref.frame565);
  // Snapshot early, then drive well PAST the target so the restore has real
  // state to undo rather than being a no-op.
  test.advanceTo(Math.max(0, target - BACK));
  const snap = damage(test.snapshot());
  test.advanceTo(target + 600);
  test.restore(snap);
  test.advanceTo(target);
  const got = test.frame565;
  let d = 0;
  for (let i = 0; i < want.length; i++) if (want[i] !== got[i]) d++;
  return d;
}

const fails = [];
let exactOk = 0;
for (const target of EXACT) {
  const d = differs(target);
  if (d) fails.push(`frame ${target} must restore exactly but ${d} pixels differ`);
  else exactOk++;
}
console.log(`exact round trip: ${exactOk}/${EXACT.length} frames`
  + `${sabotage ? `  [sabotage ${sabotage}]` : ''}`);

// The boundary, asserted from the other side. Under sabotage these are
// expected to stay broken, so they are only checked on a clean run -- a
// sabotage that also broke them would otherwise read as the boundary moving.
if (!sabotage) {
  let stillBroken = 0;
  for (const target of KNOWN_BROKEN) {
    if (differs(target)) stillBroken++;
    else fails.push(`frame ${target} NOW restores exactly — the 3D contexts are no longer `
      + 'entangled with the closure-level texture caches, so move it into EXACT '
      + 'and let the shell use snapshots there');
  }
  console.log(`known-broken boundary: ${stillBroken}/${KNOWN_BROKEN.length} still replay-only`);
}

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}

// A snapshot must also be worth taking: report its cost so the shell's
// spacing can be argued about with a number.
{
  const e = mk();
  e.advanceTo(2038);
  const s = e.snapshot();
  let bytes = 0;
  // Objects as well as buffers: deepCopy preserves cycles, so the copy has
  // them too and an unguarded walk recurses forever.
  const seenBuf = new Set(), seenObj = new Set();
  const walk = (v) => {
    if (!v || typeof v !== 'object' || seenObj.has(v)) return;
    if (ArrayBuffer.isView(v)) {
      if (!seenBuf.has(v.buffer)) { seenBuf.add(v.buffer); bytes += v.buffer.byteLength; }
      return;
    }
    seenObj.add(v);
    for (const x of Object.values(v)) walk(x);
  };
  walk(s.state.data);
  console.log(`snapshot size: ${(bytes / 1048576).toFixed(2)} MB`);
}
console.log('PASS');
