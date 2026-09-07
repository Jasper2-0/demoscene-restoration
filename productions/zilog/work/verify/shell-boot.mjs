#!/usr/bin/env node

// Browser smoke gate for the first Zilog slice.
//
// PURPOSE: prove that the production server can reach the ignored original
//   pack, that Chrome's native deflate path agrees with the Node decoder, that
//   ?frame=1 leaves only the canvas visible for capture tooling, and that a
//   plain click on #start drives the AudioWorklet clock at sub-buffer cadence.
// INVOCATION: node productions/zilog/work/verify/shell-boot.mjs
//   ZILOG_SHELL_SABOTAGE=cover|clock re-runs it with an injected defect.
// MODE: CHECK
// OBSERVABLE: window.__zilog.current() / .tracker() sampled from the live page,
//   plus the count of DISTINCT tracker().animationRow values inside one 500 ms
//   requestAnimationFrame window.
// UNITS: animationRow is animation rows (ZILOG_ANIMATION_ROWS_PER_SECOND);
//   the cadence window is 500 wall-clock ms; distinct/frames are counts.
//
// LIMITATIONS — the cadence block depends on the HOST's audio output device.
//   animationRow is a pure function of AudioContext.currentTime (audio.js,
//   ZilogPlaybackTimeline.advance), and currentTime only advances while Chrome
//   holds a *platform* output stream. 2026-09-06, Google Chrome 152.0.7977.76
//   on macOS 15 (darwin 25.6.0): when Chrome cannot create or start that
//   stream, the AudioContext still reports state 'running' but pins
//   currentTime at exactly one 256-frame render quantum — 0.005333333333333333
//   at 48 kHz, with outputLatency 0 — forever, so this gate used to report
//   "animation clock is still buffer-quantised: 1 states in 500 ms" and blame
//   the port for a dead host device.
//   NO LAUNCH FLAG FIXES THAT. Measured against a deterministic reproduction
//   (open 51 AudioContexts, which exceeds Chromium's per-audio-manager
//   kMaxOutputStreams = 50; contexts 51+ show the fingerprint above):
//   --disable-audio-output, --mute-audio, --autoplay-policy=no-user-gesture-
//   required (already the harness default), --disable-features=AudioService-
//   OutOfProcess, --use-fake-device-for-media-stream, --disable-gpu and
//   --headless=old all still freeze. Conversely, when CoreAudio is unreachable
//   altogether (mach-lookup denied) Chrome falls back to a 44.1 kHz null sink
//   and the clock DOES advance — so the freeze is specifically "the device
//   enumerated but the stream would not start" (device held exclusively, an
//   unopenable virtual output as system default, the stream cap).
//   So the gate distinguishes instead of guessing. Right after the first load,
//   BEFORE the port has created any AudioContext of its own, it opens a
//   throwaway control context and asks whether currentTime moves at all. A
//   quantised cadence reading — or a clock that never reaches its first
//   tracker tick, which is how the same fault lands when the freeze precedes
//   tick 1 — is reported as 77 (platform absent) only when that pre-flight had
//   already shown this Chrome cannot run an audio clock: no advance AND
//   outputLatency 0, the "no output stream was ever opened" signature.
//   Everything else, including a stall under load (real stream,
//   outputLatency 0.032) or a port that exhausts the streams itself, still
//   exits 1. Taking the reading before the port runs is the point: a port that
//   leaked AudioContexts could otherwise launder its own defect into a skip.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { withPage } from '../../../../tools/harness/index.mjs';

const sabotage = process.env.ZILOG_SHELL_SABOTAGE ?? '';

const dataPath = fileURLToPath(new URL('../src/win32/data.dat', import.meta.url));
if (!existsSync(dataPath)) {
  console.log('skip: data.dat absent — run productions/zilog/work/unpack.mjs');
  process.exit(77);
}

// The platform pre-flight's reading, hoisted so the skip message below can
// quote the numbers it was decided on.
let hostAudio = null;

const outcome = await withPage({
  root: 'productions/zilog',
  path: '/web/index.html',
  query: 'frame=1',
  width: 640,
  height: 480,
}, async ({ page, errors, failedRequests }) => {
  await page.waitForFunction('window.__zilogReady === true', { timeout: 30_000 });

  // Platform pre-flight for the cadence assertion far below. main.js does not
  // build the transport until #start is clicked, so nothing the port does can
  // colour this reading: it is purely "can this Chrome, on this machine, run
  // an AudioContext clock at all". See LIMITATIONS at the top of this file.
  hostAudio = await page.evaluate(async () => {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return { probe: 'unavailable' };
    const ctx = new Ctor();
    try { await ctx.resume(); } catch { /* the numbers below are the report */ }
    const before = ctx.currentTime;
    await new Promise((done) => { setTimeout(done, 300); });
    const out = {
      probe: 'ok',
      state: ctx.state,
      sampleRate: ctx.sampleRate,
      baseLatency: ctx.baseLatency,
      outputLatency: ctx.outputLatency,
      before,
      after: ctx.currentTime,
    };
    try { await ctx.close(); } catch { /* closing is not the measurement */ }
    return out;
  });
  // "No platform output stream": Chrome reports no output latency, because
  // nothing was ever opened to have latency, AND 300 ms of wall clock bought
  // at most ten render quanta (~53 ms) of audio time. A healthy context buys
  // ~300 ms; a frozen one buys either nothing or the single priming quantum.
  // Requiring outputLatency === 0 as well keeps a mere stall under load — real
  // stream, outputLatency 0.032 — on the loud path where it belongs.
  const hostClockRuns = !(hostAudio.probe === 'ok'
    && hostAudio.outputLatency === 0
    && hostAudio.after - hostAudio.before <= 10 * hostAudio.baseLatency);

  if (sabotage === 'cover') {
    await page.evaluate(() => document.documentElement.classList.remove('headless'));
  }
  const state = await page.evaluate(() => ({
    current: window.__zilog.current(),
    entries: window.__zilog.entries().length,
    viewing: document.body.classList.contains('viewing'),
    launchDisplay: getComputedStyle(document.querySelector('#launch')).display,
    statusDisplay: getComputedStyle(document.querySelector('#status')).display,
    pixels: [...document.querySelector('#screen').getContext('2d')
      .getImageData(0, 0, 320, 200).data],
  }));

  assert.deepEqual(errors, [], 'page errors');
  assert.deepEqual(failedRequests, [], 'failed requests');
  assert.equal(state.entries, 65);
  assert.equal(state.viewing, true);
  assert.equal(state.launchDisplay, 'none');
  assert.equal(state.statusDisplay, 'none');
  assert.deepEqual(state.current, {
    name: 'fullpics/simulcra.gfx', width: 320, height: 200, depth: 24, encoding: 6,
  });
  assert.equal(createHash('sha256').update(Uint8Array.from(state.pixels)).digest('hex'),
    'b2243b5e066023490f249fa7beb112d0810405b4a4948c0657d8290f2639f7f0');

  const opening = await page.evaluate(async () => {
    await window.__zilog.opening(160);
    return window.__zilog.current();
  });
  assert.equal(opening.name, 'section-01 native pipeline');
  assert.deepEqual([opening.width, opening.height, opening.effectRow, opening.verticalBlurSpan],
    [320, 200, 160, 6]);

  const cueText = await page.evaluate(async () => {
    await window.__zilog.opening(131, { cue: 1 });
    return window.__zilog.current();
  });
  assert.equal(cueText.effectRow, 131);
  assert.equal(cueText.cue, 1);
  assert.equal(cueText.verticalBlurSpan, 5);

  const simulcraReveal = await page.evaluate(async () => {
    await window.__zilog.simulcra(320);
    return window.__zilog.current();
  });
  // The FLOAT32 value, not the double 15.537614678899082 this used to expect.
  // The reveal ramp's caller stores its result with `FSTP float ptr
  // [0x0041f1b8]` at 0x00401c40, and both back-reads (`FLD float` at 0x00401cc5
  // and 0x00401cf1) are f32, so the threshold the original compares and
  // truncates is the rounded one (zilog.clock.t, roles.gRole.resultBoundary).
  assert.ok(Math.abs(simulcraReveal.revealMaskThreshold
    - 15.537614822387695) < 1e-12);
  // ... while the EXIT threshold below is deliberately still the unrounded
  // double: 0x004020a7 is FST, its stored f32 at [0x0041f174] is never read,
  // and the _ftol at 0x004020ad converts the value left in ST(0).
  assert.equal(simulcraReveal.name, 'section-02 native pipeline');

  const simulcra = await page.evaluate(async () => {
    await window.__zilog.simulcra(840);
    return window.__zilog.current();
  });
  assert.equal(simulcra.name, 'section-02 native pipeline');
  assert.equal(simulcra.effectRow, 840);
  assert.equal(simulcra.revealMaskThreshold, null);
  assert.equal(simulcra.particleAmount, 0);
  assert.ok(Math.abs(simulcra.exitMaskThreshold - 12.81967213114757) < 1e-12);

  // Reload through the viewer path: the click must start the real XM and the
  // audio clock must drive section 1 without any inspector/query assistance.
  await page.goto(new URL('/web/index.html', page.url()).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.__zilogReady === true', { timeout: 30_000 });
  // SABOTAGE 'clock': replace #start with a clone, which drops its listener, so
  // the click cannot reach the transport. That injects the defect at the
  // MECHANISM this block exists to guard -- "the click must start the real XM"
  // -- rather than at the value it reports, which is what makes the wait below
  // a real detector and not a string comparison.
  if (sabotage === 'clock') {
    await page.evaluate(() => {
      const button = document.querySelector('#start');
      button.replaceWith(button.cloneNode(true));
    });
  }
  await page.click('#start');
  // A clock that never started does not start at second 9, so the sabotage run
  // is given less patience than the real one. Same observable, cheaper proof.
  try {
    await page.waitForFunction(
      'window.__zilog.current()?.name === "section-01 native pipeline"'
        + ' && window.__zilog.current()?.animationRow > 0'
        + ' && window.__zilog.tracker()?.animationRow > 0',
      { timeout: sabotage === 'clock' ? 8_000 : 30_000 },
    );
  } catch (waited) {
    // A host with no audio output stream sometimes leaves the transport's
    // context frozen BEFORE the first tracker tick rather than after it, so
    // the run dies here instead of on the cadence reading below. Same fault,
    // same evidence, same verdict — but only on the pre-flight's authority.
    if (!hostClockRuns) return 'platform';
    throw waited;
  }
  const live = await page.evaluate(() => ({
    current: window.__zilog.current(),
    tracker: window.__zilog.tracker(),
  }));
  assert.equal(live.current.name, 'section-01 native pipeline');
  assert.equal(live.current.cue, 0);
  assert.ok(live.current.effectRow >= 0 && live.current.effectRow < 320);
  assert.ok(live.current.animationRow > 0);
  assert.equal(live.tracker.playing, true);
  assert.equal(live.tracker.backend, 'audio-worklet');
  assert.equal(live.tracker.order, 0);

  // The old ScriptProcessorNode rendered 4096 frames before publishing its
  // player state: at 48 kHz the visuals changed only every 85 ms even though
  // requestAnimationFrame kept presenting duplicates. Sample the LIVE viewer
  // clock. A 500 ms window must contain substantially more than those six
  // buffer-bound states; the production clock itself advances once per
  // ~18 ms tracker tick, so this does not demand invented sub-tick motion.
  const cadence = await page.evaluate(() => new Promise((resolve) => {
    const values = [];
    const started = performance.now();
    const sample = (now) => {
      values.push(window.__zilog.tracker()?.animationRow ?? null);
      if (now - started >= 500) {
        resolve({ frames: values.length, distinct: new Set(values).size });
      } else {
        requestAnimationFrame(sample);
      }
    };
    requestAnimationFrame(sample);
  }));
  assert.ok(cadence.frames >= 10, `too few rAF observations: ${cadence.frames}`);
  // A quantised reading has two possible causes and they are not the same
  // finding: the port went back to buffer-bound visuals (a defect, exit 1), or
  // this host's Chrome never started an audio output stream, in which case
  // currentTime — and therefore animationRow, which is a pure function of it —
  // cannot move no matter what the port does (platform absent, exit 77). The
  // pre-flight above already separated them, on a context this page had no
  // hand in. See LIMITATIONS at the top.
  if (cadence.distinct < 10 && !hostClockRuns) return 'platform';
  assert.ok(cadence.distinct >= 10,
    `animation clock is still buffer-quantised: ${cadence.distinct} states in 500 ms`);
  console.log(`AudioWorklet clock: ${cadence.distinct} distinct states across `
    + `${cadence.frames} rAF observations in 500 ms`);

  assert.deepEqual(errors, [], 'page errors after live start');
  assert.deepEqual(failedRequests, [], 'failed requests after live start');
  await page.close();
  return 'checked';
});

if (outcome === 'platform') {
  console.log('skip: this Chrome holds no audio output stream — the control '
    + `AudioContext taken before the port ran reports state=${hostAudio.state}, `
    + `outputLatency=${hostAudio.outputLatency}, sampleRate=${hostAudio.sampleRate}`
    + `, and currentTime stuck at ${hostAudio.after} s over 300 ms `
    + `(one render quantum is ${hostAudio.baseLatency} s). animationRow is a `
    + 'pure function of currentTime, so its cadence is not measurable on this '
    + 'host. See LIMITATIONS at the top of this file.');
  process.exit(77);
}

console.log('Zilog browser boot exercises adopted assets/XM and the adopted section renderers');
