#!/usr/bin/env node
// clock-properties.mjs — assert how the show clock behaves, including when it drifts.
//
//   node clock-properties.mjs
//
// MODE:       CHECK — exits 1 when the clock does not behave as FUN_00407190 does.
// OBSERVABLE: the show time reported for scripted sequences of wall and audio time.
// UNITS:      milliseconds, and show frames.
//
// WHY THIS IS A GATE AND NOT A COMMENT. The engine's clock is a WALL clock anchored
// to the audio, not the audio clock. Between anchors, audio drift does not move the
// show — and the anchor is offered only at a part boundary, at most every ten
// seconds. A port that reads the audio position every frame, or re-anchors on a
// timer, is SMOOTHER than the original and wrong in a way no still frame reveals:
// the parts land at different instants. Only a test that drives wall and audio apart
// on purpose can tell the two apart, so that is what this does.
//
// THE DRIFT IS A PROPERTY OF THE SHOW, NOT THE ENGINE. The re-anchor lives inside the
// part-advance branch, so Genoaux — first part 144 s — anchors once and free-runs,
// while We Are's 273 parts would re-anchor almost continuously. That is why
// `partBoundary()` is a call the scheduler makes rather than something the clock does
// to itself.
//
// VALIDATION: CLOCK_PROPERTIES_SABOTAGE=audioclock reads the audio position directly
//             each frame, so injected drift moves the show. =periodic re-anchors on a
//             timer instead of at part boundaries. =noskip lets a frame render twice
//             at the same millisecond, which the engine's spin forbids. All exit 1;
//             a clean run exits 0.
//
// Exit: 0 all properties hold · 1 a property failed
import { createShowClock, partAt, bytesToMs, msToFrame, BYTES_PER_MS } from '../js/clock.js';

const SABOTAGE = process.env.CLOCK_PROPERTIES_SABOTAGE ?? '';
const fail = [];
const check = (ok, what) => { if (!ok) fail.push(what); };
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

// A scripted world: wall and audio advance independently, so they can be driven apart.
function world(startAudio = 0) {
  const w = { wall: 1000, audio: startAudio };
  const clock = createShowClock({
    now: () => w.wall,
    audioMs: () => (SABOTAGE === 'audioclock' ? 0 : w.audio),
    resyncMs: 10000,
  });
  if (SABOTAGE === 'audioclock') {
    const inner = clock.showMs;
    clock.showMs = () => w.audio;                    // read the audio every frame
    clock.frame = () => msToFrame(w.audio);
    void inner;
  }
  if (SABOTAGE === 'periodic') {
    const boundary = clock.partBoundary;
    let lastAuto = w.wall;
    const wrapped = clock.showMs;
    clock.showMs = () => {                           // re-anchor on a timer, not a part
      if (w.wall > lastAuto + 10000) { lastAuto = w.wall; boundary(); }
      return wrapped();
    };
  }
  return { w, clock };
}

// --- 1. the anchor makes show time equal the audio position at the moment it is set
{
  const { w, clock } = world(5000);
  check(near(clock.showMs(), 5000), `anchor: show time is ${clock.showMs()}, expected the audio position 5000`);
  w.wall += 250;
  check(near(clock.showMs(), 5250), `after 250 ms of wall time the show should be 5250, got ${clock.showMs()}`);
}

// --- 2. THE LOAD-BEARING ONE: audio drift does NOT move the show between anchors
{
  const { w, clock } = world(0);
  w.wall += 3000;
  w.audio += 3000 + 400;                    // the audio device runs 400 ms fast
  check(near(clock.showMs(), 3000),
        `audio drift leaked into the show: expected 3000 (wall), got ${clock.showMs()}`);
}

// --- 2b. AND IT STILL DOES NOT AFTER TEN SECONDS, because nothing offered a
// boundary. This is the property that separates the engine's opportunistic re-anchor
// from a periodic one; without a window longer than the resync gap, a timer-based
// implementation looks identical and the check goes blind.
{
  const { w, clock } = world(0);
  w.wall += 12000;
  w.audio += 12000 + 900;                   // 900 ms of drift, and 12 s of wall time
  check(near(clock.showMs(), 12000),
        `no part ended, so nothing may re-anchor: expected 12000, got ${clock.showMs()}`);
}

// --- 3. a part boundary re-anchors, but only after the ten-second gap
{
  const { w, clock } = world(0);
  w.wall += 3000; w.audio += 3400;
  check(clock.partBoundary() === false, 'a boundary before 10 s should not re-anchor');
  check(near(clock.showMs(), 3000), 'a refused re-anchor must not move the show');
  w.wall += 8000; w.audio += 8000;
  check(clock.partBoundary() === true, 'a boundary after 10 s should re-anchor');
  check(near(clock.showMs(), 11400),
        `after re-anchoring the show should equal the audio position 11400, got ${clock.showMs()}`);
}

// --- 4. the frame loop never renders the same millisecond twice
{
  const { w, clock } = world(0);
  const first = clock.advance();
  const again = SABOTAGE === 'noskip' ? clock.showMs() : clock.advance();
  check(first !== null, 'the first advance should yield a time');
  check(again === null, 'advancing without wall time moving must yield nothing');
  w.wall += 1;
  check(clock.advance() !== null, 'advancing after 1 ms should yield a time');
}

// --- 5. the part walk skips every part whose end has passed
{
  const parts = [{ endMs: 1000 }, { endMs: 2000 }, { endMs: 144115 }, { endMs: 160000 }];
  check(partAt(parts, 0) === 0, 'at 0 ms the first part is live');
  check(partAt(parts, 1500) === 1, 'at 1500 ms the second part is live');
  check(partAt(parts, 5000) === 2, 'after a stall past two parts, the third is live');
  check(partAt(parts, 200000) === parts.length, 'past the last end the show is over');
}

// --- 6. the two conversions the engine hardcodes
{
  check(near(BYTES_PER_MS, 176.4), 'BASS bytes per millisecond should be 176.4');
  check(near(bytesToMs(176400), 1000), '176400 bytes should be 1000 ms');
  check(near(msToFrame(1000), 30), '1000 ms should be 30 scene frames');
  check(near(msToFrame(111727), 3351.81, 0.01),
        'the fitted show frame 3351.81 should correspond to 111727 ms of audio');
}

console.log('clock-properties: 7 property groups checked');
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} property violation(s)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log('  the show runs on wall time, re-anchors only at part boundaries, and never repeats a millisecond');
process.exit(0);
