#!/usr/bin/env node
// PURPOSE: hold the audio/video alignment of the RELEASE shell. The show is
//   driven by `audioCtx.currentTime`, which is the SCHEDULING clock -- the
//   sound it names is not audible until outputLatency later -- so a renderer
//   that follows it exactly puts the picture in front of the music by that
//   much. web/js/avsync.js is the correction; this asserts both its
//   arithmetic and its wiring, and that neither can touch a measurement.
// INVOCATION: node productions/state-of-mind/work/verify/av-sync.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: the return of avOffsetSeconds()/parseTrimSeconds()/createAvSync()
//   over a parameter matrix, and window.__avsync() on the real page loaded
//   against a FAKED device latency.
// UNITS: seconds internally, milliseconds at every boundary and in every
//   message. `offsetMs` is what is ADDED to the show clock: negative holds
//   the picture back to meet the sound.
// PAIRING AND COVERAGE: 21 arithmetic shapes covering both latency sources,
//   the no-reading guard, the trim sign, the display term, the clamp and the
//   hysteresis; then four real page loads -- ?t=, ?inspect=1, live, and live
//   with a trim -- with AudioContext.outputLatency overridden to 200 ms so
//   the correction is exercised at a realistic Bluetooth-class magnitude that
//   a headless null sink can never produce on its own.
// VALIDATION: AV_SYNC_SABOTAGE=nocomp restores the pre-fix behaviour (always
//   zero) and must fail. =sign flips the correction, which doubles the defect
//   instead of removing it, and must fail. =noguard applies the display term
//   with no audio reading, inventing an error where none was measured, and
//   must fail. =unclamped drops the bound and must fail.
// FALSE FINDING PREVENTED: "the port is in sync because the gates are green."
//   Every other gate renders from an explicit frame index and never
//   constructs an audio clock at all, and headless Chrome has a null sink
//   reporting outputLatency 0 -- so the entire verification chain is blind to
//   this by construction. It shipped, and was reported from outside
//   (pouet topic 602906, 2026-08-31, "the music seems late to the visuals").
// LIMITATIONS: asserts the correction the browser CAN be told about. The
//   residual display term -- Chrome presents a rAF-drawn frame one to two
//   vsyncs late and exposes no way to ask which -- is deliberately
//   under-corrected at one period and is NOT measured here; it is bounded by
//   one display period, not verified. Sabotage covers the arithmetic half
//   only, as shell-rate.mjs's does: the page imports the real module whatever
//   this process's environment says.
// STATUS: active since 2026-08-31.

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', '..');
const sabotage = process.env.AV_SYNC_SABOTAGE || '';

const mod = await import(join(base, 'web', 'js', 'avsync.js'));
const { parseTrimSeconds, createAvSync, MAX_OFFSET_S, ADOPT_THRESHOLD_S, DEFAULT_FRAME_PERIOD } = mod;

// The four ways this correction is realistically got wrong.
const broken = {
  nocomp: () => 0,                                              // the shipped defect
  sign: (r) => -mod.avOffsetSeconds(r),                         // doubles it
  noguard: (r) => (mod.latencySeconds(r) > 0                    // display term alone
    ? mod.avOffsetSeconds(r)
    : (r.framePeriod ?? DEFAULT_FRAME_PERIOD) + (r.trimSeconds ?? 0)),
  unclamped: (r) => {                                           // one absurd reading
    const a = mod.latencySeconds(r);
    return (a > 0 ? (r.framePeriod ?? DEFAULT_FRAME_PERIOD) - a : 0) + (r.trimSeconds ?? 0);
  },
};
const avOffsetSeconds = broken[sabotage] ?? mod.avOffsetSeconds;

const fails = [];
const ms = (s) => +(s * 1000).toFixed(3);
const P60 = 1 / 60;

/** @param {string} why @param {object} r @param {number} expectMs @param {number} tolMs */
const expect = (why, r, expectMs, tolMs = 0.001) => {
  const got = ms(avOffsetSeconds(r));
  if (Math.abs(got - expectMs) > tolMs) {
    fails.push(`${why}: offset ${got} ms, expected ${expectMs} ms (+-${tolMs})`);
  }
};

// ---- 1. the correction itself ------------------------------------------
// THE ONE THAT MATTERS: a real device latency must move the picture BACK.
expect('wired desktop, outputLatency 32 ms @60 Hz',
  { outputLatency: 0.032, framePeriod: P60 }, ms(P60 - 0.032));
expect('bluetooth, outputLatency 220 ms @60 Hz',
  { outputLatency: 0.220, framePeriod: P60 }, ms(P60 - 0.220));
expect('120 Hz display keeps its own period',
  { outputLatency: 0.032, framePeriod: 1 / 120 }, ms(1 / 120 - 0.032));

// The correction must UNDER-correct, never past the audio term: the residual
// display latency is estimated, and erring late is the tolerable direction.
for (const out of [0.02, 0.032, 0.08, 0.22]) {
  const got = avOffsetSeconds({ outputLatency: out, framePeriod: P60 });
  if (!(got > -out && got < 0)) {
    fails.push(`outputLatency ${ms(out)} ms: offset ${ms(got)} ms is not strictly inside (${ms(-out)}, 0) ms`);
  }
}

// ---- 2. where the reading comes from -----------------------------------
expect('outputLatency wins over baseLatency',
  { outputLatency: 0.032, baseLatency: 0.005, framePeriod: P60 }, ms(P60 - 0.032));
expect('baseLatency stands in where outputLatency is absent (Safari)',
  { baseLatency: 0.005, framePeriod: P60 }, ms(P60 - 0.005));
expect('outputLatency 0 is not a reading',
  { outputLatency: 0, baseLatency: 0.005, framePeriod: P60 }, ms(P60 - 0.005));

// ---- 3. no reading, no correction --------------------------------------
// A display term with no audio term is not half a fix, it is a new error.
expect('nothing reported', { framePeriod: P60 }, 0);
expect('nothing reported, no frame period', {}, 0);
expect('undefined latencies', { outputLatency: undefined, baseLatency: undefined }, 0);
expect('NaN latency', { outputLatency: NaN, framePeriod: P60 }, 0);
expect('negative latency is not a reading', { outputLatency: -0.05, framePeriod: P60 }, 0);
expect('nothing reported still honours an explicit trim',
  { trimSeconds: -0.120 }, -120);

// ---- 4. the frame period is sanity-bounded -----------------------------
expect('a stalled tab does not become the display period',
  { outputLatency: 0.032, framePeriod: 2.0 }, ms(DEFAULT_FRAME_PERIOD - 0.032));
expect('a bogus tiny delta does not either',
  { outputLatency: 0.032, framePeriod: 1e-6 }, ms(DEFAULT_FRAME_PERIOD - 0.032));
expect('NaN period falls back',
  { outputLatency: 0.032, framePeriod: NaN }, ms(DEFAULT_FRAME_PERIOD - 0.032));

// ---- 5. the clamp ------------------------------------------------------
// One absurd reading must not throw the picture into a different part of the
// demo. 5 s of trim is a typo, not a request.
expect('an absurd trim is clamped', { trimSeconds: -5 }, ms(-MAX_OFFSET_S));
expect('an absurd positive trim is clamped', { trimSeconds: 5 }, ms(MAX_OFFSET_S));

// ---- 6. the trim, and its SIGN -----------------------------------------
// `?avoffset=` is stated as the viewer hears it -- how late the MUSIC sounds
// -- so it is SUBTRACTED. Backwards, it doubles the error it was set to fix.
const trim = (q) => ms(parseTrimSeconds(new URLSearchParams(q)));
for (const [q, want, why] of [
  ['avoffset=120', -120, 'music 120 ms late holds the picture back 120 ms'],
  ['avoffset=-40', 40, 'a negative trim pushes the picture forward'],
  ['avoffset=0', 0, 'zero is zero'],
  ['', 0, 'absent is no trim'],
  ['avoffset=', 0, 'empty is no trim'],
  ['avoffset=abc', 0, 'garbage is no trim, not NaN'],
]) {
  if (trim(q) !== want) fails.push(`?${q || '(none)'} -> trim ${trim(q)} ms, expected ${want} ms — ${why}`);
}
expect('trim adds to the automatic correction',
  { outputLatency: 0.032, framePeriod: P60, trimSeconds: -0.120 }, ms(P60 - 0.032 - 0.120));

console.log(`avOffsetSeconds: 21 shapes checked${sabotage ? `  [sabotage ${sabotage}]` : ''}`);

// ---- 7. the live tracker: hysteresis and a robust period ---------------
// The show clock feeds advanceTo(), which only ever walks FORWARD, so an
// offset that twitched every frame would stall the picture. Only the real
// module is exercised here -- the sabotage modes above are of the arithmetic.
{
  const av = createAvSync({ trimSeconds: 0 });
  let ts = 0;
  for (let i = 0; i < 40; i++) { ts += 1000 / 60; av.frame(ts); }
  ts += 1000 / 3; av.frame(ts);                      // one dropped-frame stall
  for (let i = 0; i < 40; i++) { ts += 1000 / 60; av.frame(ts); }
  if (Math.abs(av.framePeriod - P60) > 1e-6) {
    fails.push(`framePeriod ${ms(av.framePeriod)} ms after a stall, expected ${ms(P60)} ms — the median must reject it`);
  }
  const first = av.measure({ outputLatency: 0.032 });
  if (Math.abs(first - (P60 - 0.032)) > 1e-9) {
    fails.push(`tracker adopted ${ms(first)} ms, expected ${ms(P60 - 0.032)} ms`);
  }
  const nudged = av.measure({ outputLatency: 0.032 + ADOPT_THRESHOLD_S / 2 });
  if (nudged !== first) {
    fails.push(`tracker moved on a sub-threshold change (${ms(nudged)} vs ${ms(first)} ms) — the clock must not jitter`);
  }
  const moved = av.measure({ outputLatency: 0.220 });
  if (!(moved < first - 0.1)) {
    fails.push(`tracker ignored a real device change: ${ms(moved)} ms, expected about ${ms(P60 - 0.220)} ms`);
  }
}
console.log('createAvSync: median period, hysteresis and adoption checked');

// ---- 8. the real page ---------------------------------------------------
// Pure logic can be right while the wiring is wrong. Headless Chrome has a
// NULL AUDIO SINK reporting outputLatency 0, which is precisely why this
// defect was invisible to the whole chain -- so override the property before
// any page script runs and make the browser exercise a Bluetooth-class
// device that CI can otherwise never produce.
if (!existsSync(join(base, 'work', 'src', 'w32', 'mind.dat'))) {
  console.error('preconditions absent: run work/unpack.mjs');
  process.exit(77);
}
const FAKE_OUT_MS = 200;
const { withPage } = await import(join(base, '..', '..', 'tools', 'harness', 'index.mjs'));
await withPage(
  { root: 'productions/state-of-mind', path: '/web/index.html', query: '?t=10',
    width: 640, height: 480, viewport: { width: 640, height: 480 } },
  async ({ page, server }) => {
    await page.evaluateOnNewDocument((outMs) => {
      window.__audioContexts = 0;
      const Real = window.AudioContext;
      Object.defineProperty(Real.prototype, 'outputLatency', {
        configurable: true, get: () => outMs / 1000,
      });
      window.AudioContext = class extends Real {
        constructor(...a) { super(...a); window.__audioContexts++; }
      };
    }, FAKE_OUT_MS);

    const load = async (q) => {
      await page.goto(`${server.url}/web/index.html${q}`, { waitUntil: 'domcontentloaded' });
    };

    // 8a — A MEASUREMENT MUST NOT BUILD AN AUDIO CLOCK AT ALL. This is the
    // structural half: the correction cannot reach the sweep or the goldens
    // because those paths never enter the branch it lives in.
    for (const [q, why] of [
      ['?t=10', '?t= renders a fixed instant'],
      ['?inspect=1', '?inspect=1 is the sweep'],
    ]) {
      await load(q);
      await page.waitForFunction(
        "document.querySelector('#status')?.textContent?.length > 0 || window.__demo", { timeout: 300000 });
      const n = await page.evaluate(() => window.__audioContexts);
      const wired = await page.evaluate(() => typeof window.__avsync);
      if (n !== 0) fails.push(`page ${q} constructed ${n} AudioContext(s) — ${why}, it must not have an audio clock`);
      else if (wired !== 'undefined') fails.push(`page ${q} exposed __avsync — ${why}`);
      else console.log(`  page ${q.padEnd(22)} no audio clock, no correction`);
    }

    // 8b — the live path corrects, and by the documented amount.
    for (const [q, trimMs, why] of [
      ['?debug', 0, 'the automatic correction alone'],
      ['?debug&avoffset=120', -120, 'a manual trim on top, subtracted as documented'],
    ]) {
      await load(q);
      await page.waitForSelector('#start:not([disabled])', { timeout: 300000 });
      await page.click('#start');
      await page.waitForFunction(
        "typeof window.__avsync === 'function' && window.__avsync().framePeriodMs > 0", { timeout: 300000 });
      // Let the period estimate fill its window before reading it.
      await page.waitForFunction(
        "window.__avsync().offsetMs < 0", { timeout: 300000 });
      const got = await page.evaluate(() => window.__avsync());
      const want = -FAKE_OUT_MS + got.framePeriodMs + trimMs;
      if (Math.abs(got.outputLatencyMs - FAKE_OUT_MS) > 0.001) {
        fails.push(`page ${q} read outputLatency ${got.outputLatencyMs} ms, expected ${FAKE_OUT_MS} ms — the override did not take`);
      } else if (!(got.framePeriodMs >= 2 && got.framePeriodMs <= 50)) {
        fails.push(`page ${q} measured a framePeriod of ${got.framePeriodMs} ms, which is not a refresh rate`);
      } else if (Math.abs(got.offsetMs - want) > ADOPT_THRESHOLD_S * 1000 + 1) {
        fails.push(`page ${q} offset ${got.offsetMs.toFixed(2)} ms, expected ${want.toFixed(2)} ms — ${why}`);
      } else {
        console.log(`  page ${q.padEnd(22)} offset ${got.offsetMs.toFixed(2)} ms `
          + `(-${FAKE_OUT_MS} + ${got.framePeriodMs.toFixed(2)}${trimMs ? ` ${trimMs}` : ''})`);
      }
    }
  });

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
