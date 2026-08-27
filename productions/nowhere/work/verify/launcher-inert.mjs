#!/usr/bin/env node
// PURPOSE: the launcher must not exist for a measurement, and must actually
//   work for a viewer. Those are two claims about the same file and NOTHING
//   ELSE ASSERTS EITHER. remaster-inert checks the backbuffer shape under
//   ?inspect=1 but never looks at the clock or the demo state; smoke-prod
//   checks the live path but runs only the plain URL. A poster replay left
//   running on ?inspect=1 would satisfy both and silently move every score in
//   baseline_golden.json -- 225 samples, medianR 0.9402, re-scored by verdict
//   and disagree on every gate run.
// INVOCATION: node productions/nowhere/work/verify/launcher-inert.mjs
// MODE: CHECK (exit 0 pass / 1 fail)
// OBSERVABLE: demo.frame, demo.eventCursor, demo.wallMs, __demo.showMs,
//   audio.paused, and the document's own class list / hit test.
// UNITS: frames and milliseconds, both exact; the pause assertion allows one
//   frame of slack (17 ms) and nothing else is thresholded.
// PAIRING AND COVERAGE: three page loads -- ?inspect=1, ?t=30, and the plain
//   URL -- because the claim is precisely that they differ.
// VALIDATION: LAUNCHER_INERT_SABOTAGE=poster runs the poster replay on the
//   inspect path; =autostart starts the show with no gesture; =cover leaves
//   the launcher hit-testable while playing; =pausewall advances the wall
//   clock across a pause, which is the phase-jump bug kernel.js records.
// FALSE FINDING PREVENTED: "the launcher is inert" from reading the source and
//   seeing an early return. The return is real; what this checks is that
//   nothing was added ABOVE it, and that the state it leaves behind is the
//   state the corpus was blessed against.
// PRECONDITIONS: NONE. This compares the port against itself -- no capture, no
//   run.json, no oracle -- so it must never exit 77. run-gates.mjs counts a 77
//   under --sabotage as SURVIVAL, so a gate that skipped would launder every
//   mode above. Same rule as the two remaster gates beside it.
// LIMITATIONS: proves the launcher does not touch demo state on the harness
//   paths and that the controls move the clocks correctly. It says nothing
//   about how any of it LOOKS.
// STATUS: active since 2026-08-27.

import { withPage, warmUp } from '../../../../tools/harness/index.mjs';

const SAB = process.env.LAUNCHER_INERT_SABOTAGE ?? '';
const ROOT = 'productions/nowhere/web';
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

const fails = [];
const fail = (m) => { console.error(`FAIL  ${m}`); fails.push(m); };
const ok = (m) => console.log(`ok    ${m}`);

const ready = (page) => warmUp(page, { readyExpr: 'window.__ready === true', timeout: 60_000 });

// ---- 1. ?inspect=1 -- the page the corpus was blessed on -----------------
await withPage({ root: ROOT, path: '/index.html', query: 'inspect=1' }, async ({ page }) => {
  await ready(page);
  if (SAB === 'poster') await page.evaluate('window.__demo.seek(50)');

  const s = await page.evaluate(`({
    audio: window.__demo.demo.audio,
    frame: window.__demo.demo.frame,
    cursor: window.__demo.demo.eventCursor,
    playing: document.body.classList.contains('playing'),
    poster: document.body.classList.contains('poster'),
  })`);

  if (s.audio !== null) fail('?inspect=1 built an audio element');
  else ok('?inspect=1 has no audio');

  // The launcher's poster is the one thing that would run the engine before
  // the tooling asked. Both counters, because a replay that drew no frame
  // would still have moved the ladder.
  if (s.frame !== 0 || s.cursor !== 0) {
    fail(`?inspect=1 advanced the demo before the tooling drove it (frame ${s.frame}, cursor ${s.cursor}) — a poster replay leaked onto the measured path`);
  } else ok('?inspect=1 leaves the demo at frame 0, cursor 0');

  if (!s.playing) fail('?inspect=1 did not force the page into the playing state');
  else ok('?inspect=1 is in the playing state, so no launcher covers the canvas');
  if (s.poster) fail('?inspect=1 entered poster mode');

  // No free-running loop: the tooling drives every frame itself.
  const f0 = await page.evaluate('window.__demo.demo.frame');
  await wait(0.5);
  const f1 = await page.evaluate('window.__demo.demo.frame');
  if (f1 !== f0) fail(`?inspect=1 is running a frame loop (frame ${f0} -> ${f1})`);
  else ok('?inspect=1 runs no frame loop');
});

// ---- 2. ?t= -- seeks, then continues, with no launcher over it -----------
//
// &mute=1 IS PART OF THE HARNESS FORM, not a convenience. ?t= alone still
// builds an audio element, and __demo.showMs reports the mp3 position rather
// than the local clock -- so a seeked page with audio reads 0 until the
// element catches up, and the element itself starts from 0. That predates the
// launcher (it is what the autoplay path has always done) and is left alone;
// this gate asserts the coherent combination instead of pinning the quirk.
await withPage({ root: ROOT, path: '/index.html', query: 't=30&mute=1' }, async ({ page }) => {
  await ready(page);
  const s = await page.evaluate(`({
    playing: document.body.classList.contains('playing'),
    launchOpacity: Number(getComputedStyle(document.getElementById('launch')).opacity),
    pointer: getComputedStyle(document.getElementById('launch')).pointerEvents,
    show: window.__demo.showMs,
  })`);
  if (!s.playing) fail('?t= did not force the playing state');
  else ok('?t= is in the playing state');

  // AN EXACT EQUALITY, and it is one only because html.headless turns the
  // transition off. Before that this read ~1e-3 to ~3e-2 depending on how
  // fast the machine booted the page, and a tolerance here would have been a
  // flake dressed as an assertion -- it fired once on an unrelated sabotage.
  if (s.launchOpacity !== 0) fail(`?t= shows the launcher (opacity ${s.launchOpacity})`);
  else if (s.pointer !== 'none') fail(`?t= leaves the launcher clickable (pointer-events: ${s.pointer})`);
  else ok('?t= hides the launcher and makes it click-through');

  if (!(s.show >= 29_000)) fail(`?t=30&mute=1 left the clock at ${Math.round(s.show)} ms`);
  else ok(`?t=30&mute=1 seeks the clock (${(s.show / 1000).toFixed(1)} s)`);
});

// ---- 3. the plain URL -- what a person actually opens --------------------
await withPage({ root: ROOT, path: '/index.html' }, async ({ page }) => {
  await ready(page);
  await wait(0.4);

  if (SAB === 'autostart') await page.evaluate("document.getElementById('start').click()");

  const before = await page.evaluate(`({
    poster: document.body.classList.contains('poster'),
    playing: document.body.classList.contains('playing'),
    btn: document.getElementById('start').textContent.trim(),
    disabled: document.getElementById('start').disabled,
    paused: window.__demo.demo.audio ? window.__demo.demo.audio.paused : null,
    frame: window.__demo.demo.frame,
  })`);

  // THE AUTOPLAY ASSERTION. Headless Chrome runs with
  // --autoplay-policy=no-user-gesture-required, so a page that still tried to
  // autoplay WOULD succeed here -- which is exactly why this is worth
  // asserting rather than assuming the browser will enforce it.
  if (before.paused !== true) fail(`the show started without a gesture (audio.paused=${before.paused})`);
  else ok('nothing plays before the gesture');

  if (before.playing || !before.poster) fail(`the plain URL is not in poster state (${JSON.stringify(before)})`);
  else ok('the plain URL shows the launcher over a poster');
  if (before.disabled) fail('the start button is still disabled after boot');
  else ok(`the start button reads "${before.btn}"`);
  if (!(before.frame > 0)) fail('the poster drew no frame');
  else ok(`the poster drew (frame ${before.frame})`);

  // A TRUSTED click, the way a person clicks.
  await page.click('#start');
  await wait(1.5);
  const t0 = await page.evaluate('({ show: window.__demo.showMs, wall: window.__demo.demo.wallMs })');
  if (SAB === 'cover') await page.evaluate("document.getElementById('launch').style.pointerEvents = 'auto'");
  const after = await page.evaluate(`({
    playing: document.body.classList.contains('playing'),
    paused: window.__demo.demo.audio ? window.__demo.demo.audio.paused : null,
    hit: (() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return e && e.tagName; })(),
  })`);
  if (!after.playing || after.paused !== false) fail(`the button did not start the show (${JSON.stringify(after)})`);
  else ok('the button starts the show');
  if (after.hit !== 'CANVAS') fail(`the launcher still swallows clicks while playing (centre hit: ${after.hit})`);
  else ok('the canvas is what a click reaches while playing');

  // ---- PAUSE MUST FREEZE BOTH CLOCKS, OR NEITHER --------------------------
  // The show clock is the mp3; each effect's phase is the WALL clock at
  // SPEED 30. Freezing one and not the other is the failure kernel.js
  // records as "a credits phase of 891 instead of 210".
  await page.keyboard.press('Space');
  await wait(0.3);
  const p0 = await page.evaluate('({ show: window.__demo.showMs, wall: window.__demo.demo.wallMs })');
  await wait(2.0);
  if (SAB === 'pausewall') await page.evaluate('window.__demo.demo.wallMs += 2000');
  const p1 = await page.evaluate('({ show: window.__demo.showMs, wall: window.__demo.demo.wallMs })');

  const dShow = Math.abs(p1.show - p0.show);
  const dWall = Math.abs(p1.wall - p0.wall);
  if (!(t0.show > 0)) fail('the clock never advanced after the gesture');
  if (dShow > 17) fail(`the show clock moved ${dShow.toFixed(0)} ms across a 2 s pause`);
  else ok(`the show clock holds across a pause (${dShow.toFixed(0)} ms)`);
  if (dWall > 17) {
    fail(`the wall clock moved ${dWall.toFixed(0)} ms across a 2 s pause — every running effect just gained ${(dWall * 30 / 1000).toFixed(1)} phase units`);
  } else ok(`the wall clock holds across a pause (${dWall.toFixed(0)} ms)`);

  // ...and resuming must not hand back the time that was skipped.
  await page.keyboard.press('Space');
  await wait(0.5);
  const r = await page.evaluate('({ show: window.__demo.showMs, wall: window.__demo.demo.wallMs })');
  const jump = r.wall - p1.wall;
  if (jump > 900) fail(`resuming absorbed the pause: the wall clock jumped ${jump.toFixed(0)} ms in 0.5 s`);
  else ok(`resuming does not absorb the pause (wall +${jump.toFixed(0)} ms in 0.5 s)`);
});

if (fails.length) {
  console.error(`\n${fails.length} launcher-inert check(s) failed for nowhere`);
  process.exit(1);
}
console.log('\nthe launcher is inert for every harness path, and works on the plain URL');
