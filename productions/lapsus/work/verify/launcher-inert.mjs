#!/usr/bin/env node
// launcher-inert.mjs — the launcher must not exist for a measurement, and must
//   actually work for a viewer.
//
// PURPOSE / INVOCATION
//   node productions/lapsus/work/verify/launcher-inert.mjs
//   LAUNCHER_INERT_SABOTAGE=poster|dim|autostart|cover|deadend node .../launcher-inert.mjs
// MODE        CHECK — exit 0 pass / 1 fail.
// OBSERVABLE  the document's own class list (`html.headless`, `body.playing`),
//             the computed display/opacity/pointer-events of #launch and of
//             the canvas, the state of #start, and window.__lapsusNow — the
//             port's own "the show is running at part P, local time t".
// UNITS       CSS computed values (exact strings and exact numbers, no
//             tolerances — see the equality note on path 1), plus seconds of
//             show time from __lapsusNow.t.
//
// WHY THIS EXISTS, and it is a different reason from nowhere's.
//
// index.html dims the canvas to opacity .55 under a grayscale/brightness
// filter while `body.playing` is absent, so the title card reads over the
// demo's own loading screen. tools/inspect reads the CANVAS BACKING STORE via
// toDataURL(), which is NOT affected by CSS — so a dim that leaked onto a
// harness path would not change a single score, and this gate would look
// pointless. What it protects is the OTHER half: `html.headless` is what
// removes the launcher and kills the 600 ms transitions, and a launcher that
// rendered on the measured path would sit over the canvas while the page is
// screenshot by anything that composites (tools/inspect/serve.mjs, a page
// screenshot rather than a canvas read, or any future harness that takes the
// obvious path). The failure mode is a frame that looks plausible and is
// wrong, arriving with no error anywhere — this repo's most expensive shape.
//
// THE DIM IS DEFENDED TWICE, and the sabotage modes measured it rather than
// assuming it. index.html dims through `body:not(.playing) canvas` and undims
// through `html.headless canvas`, which sits later at equal specificity — so
// dropping `body.playing` on a measured path (mode `dim`) is caught by the
// playing-state assertion while the canvas STAYS at opacity 1. Only dropping
// `html.headless` (mode `poster`) removes both. That is a second line of
// defence, not a redundancy: keep both rules.
//
// PAIRING AND COVERAGE  three page loads — ?inspect=1, ?scene=&t=, and the
//             plain URL — because the claim is precisely that they differ. The
//             plain load then runs the FULL ARC: gesture, end, replay. Every
//             assertion is printed, pass or fail, so a silently empty run
//             cannot read as agreement.
// VALIDATION  five sabotage modes; each must exit 1, and the assertion each
//             one actually trips was READ OFF THE RUN, not predicted:
//               poster    — drop `html.headless` on both measured paths.
//                           Trips "did not mark the document headless" and
//                           "RENDERS THE LAUNCHER (display: grid)". 4 fails.
//               dim       — drop `body.playing` on both measured paths.
//                           Trips the playing-state assertion only; the canvas
//                           opacity holds (see THE DIM IS DEFENDED TWICE).
//                           2 fails.
//               autostart — press #start before the pre-gesture assertions.
//                           Trips "the show started without a gesture". 2 fails.
//               cover     — leave #launch hit-testable after the show starts.
//                           Trips "the launcher still covers the show". 1 fail.
//               deadend   — put `playing` BACK the moment the show finishes,
//                           which is precisely the shipped bug this section was
//                           added for: the run stopped with the last frame
//                           frozen, no launcher and no way to start again.
//                           Trips "the launcher did not come back at the end"
//                           and "the replay button did not restart the show".
//                           2 fails.
//
//                           Its first version merely REMOVED `ended`, and
//                           run-gates reported the mode BLIND: with neither
//                           class set, `#launch` falls back to its base opacity
//                           of 1 and the launcher was visible anyway. The
//                           sabotage suite caught a defective sabotage, which
//                           is the argument for having it.
//             Verified 2026-08-31.
// FALSE FINDING PREVENTED  "the launcher is inert" read off the source and an
//             early return. The return is real; what this checks is that
//             nothing was added ABOVE it and that the CSS agrees with the JS —
//             two files that can drift apart without either looking wrong.
// PRECONDITIONS  NONE. This compares the port against itself — no capture, no
//             run.json, no oracle — so it must never exit 77.
//             tools/run-gates.mjs counts a 77 under --sabotage as SURVIVAL, so
//             a gate that skipped for any reason would launder every mode
//             above. Same rule as the two remaster gates beside it.
// LIMITATIONS  the END is REACHED BY DRIVING audio.currentTime through the
//             clock's own seek branch, not by watching 220 s of show, so it
//             proves the end STATE and the replay, not that the last minute of
//             the show renders on the way there. Otherwise: proves the launcher
//             is absent on the harness paths, that the
//             poster draws, and that the gesture starts the show. It says
//             nothing about how any of it LOOKS, and nothing about the frames
//             themselves — that is the sweep's job, and for lapsus the sweep
//             has no blessed baseline yet (verdict and disagree both skip).
// STATUS      active since 2026-08-31.
import { withPage, warmUp } from '../../../../tools/harness/index.mjs';

const SAB = process.env.LAUNCHER_INERT_SABOTAGE ?? '';
const ROOT = 'productions/lapsus';
const PAGE = '/web/index.html';
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

const fails = [];
const fail = (m) => { console.error(`FAIL  ${m}`); fails.push(m); };
const ok = (m) => console.log(`ok    ${m}`);

const ready = (page) => warmUp(page, { readyExpr: 'window.__lapsusReady === true', timeout: 60_000 });

/** The page's presentation state, as the browser actually computed it. */
const shapeOf = (page) => page.evaluate(`(() => {
  const l = document.getElementById('launch');
  const c = document.getElementById('c');
  const b = document.getElementById('start');
  const ls = getComputedStyle(l), cs = getComputedStyle(c);
  return {
    headless: document.documentElement.classList.contains('headless'),
    playing:  document.body.classList.contains('playing'),
    launchDisplay: ls.display,
    launchOpacity: Number(ls.opacity),
    launchPointer: ls.pointerEvents,
    canvasOpacity: Number(cs.opacity),
    canvasFilter: cs.filter,
    canvas: c.width + 'x' + c.height,
    btnText: b ? b.textContent.trim() : null,
    btnDisabled: b ? b.disabled : null,
    now: window.__lapsusNow ?? null,
    err: window.__lapsusError ?? null,
  };
})()`);

/** Mean luma of the drawing buffer — "is anything actually on the canvas". */
const meanLuma = (page) => page.evaluate(`(() => {
  const gl = document.getElementById('c').getContext('webgl2');
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let sum = 0;
  for (let i = 0; i < px.length; i += 4) sum += 0.299*px[i] + 0.587*px[i+1] + 0.114*px[i+2];
  return sum / (px.length / 4);
})()`);

/** The two measured paths assert the same six things; only the URL differs. */
async function measuredPath(query, label) {
  await withPage({ root: ROOT, path: PAGE, query }, async ({ page }) => {
    await ready(page);
    if (SAB === 'poster') await page.evaluate("document.documentElement.classList.remove('headless')");
    if (SAB === 'dim') await page.evaluate("document.body.classList.remove('playing')");

    const s = await shapeOf(page);
    if (s.err) { fail(`${label} reported a boot error: ${s.err}`); return; }

    if (!s.headless) fail(`${label} did not mark the document headless`);
    else ok(`${label} is marked headless`);

    if (!s.playing) fail(`${label} is not in the playing state — the poster dim applies to a measured frame`);
    else ok(`${label} is in the playing state`);

    if (s.launchDisplay !== 'none') {
      fail(`${label} RENDERS THE LAUNCHER (display: ${s.launchDisplay}) — it covers the canvas on a measured path`);
    } else ok(`${label} removes the launcher outright`);

    // EXACT EQUALITIES, and they are only exact because html.headless turns
    // the transitions off. With the 0.5 s fade live these read anywhere
    // between .55 and 1 depending on how fast the machine booted the page,
    // and a tolerance here would be a flake dressed up as an assertion.
    if (s.canvasOpacity !== 1) fail(`${label} leaves the canvas dimmed (opacity ${s.canvasOpacity})`);
    else ok(`${label} leaves the canvas at full opacity`);
    if (s.canvasFilter !== 'none') fail(`${label} leaves a CSS filter on the canvas (${s.canvasFilter})`);
    else ok(`${label} leaves no filter on the canvas`);

    // No free-running player: the tooling (or the single-frame path) owns the
    // clock. __lapsusNow is set by the player's frame loop and by nothing else.
    const n0 = (await shapeOf(page)).now;
    await wait(0.5);
    const n1 = (await shapeOf(page)).now;
    if (JSON.stringify(n0) !== JSON.stringify(n1)) {
      fail(`${label} is running a player loop (__lapsusNow moved ${JSON.stringify(n0)} -> ${JSON.stringify(n1)})`);
    } else ok(`${label} runs no player loop`);
  });
}

// ---- 1 and 2: the two paths every harness in work/verify/ actually uses ----
await measuredPath('?inspect=1', '?inspect=1');
await measuredPath('?scene=hulluolli&t=4.8', '?scene=&t=');

// ---- 3: the plain URL — what a person actually opens ----------------------
await withPage({ root: ROOT, path: PAGE }, async ({ page }) => {
  await ready(page);
  // Past the boot fade's start (clamp0((t-0.5)*0.5)) so the poster is up.
  await wait(1.5);

  if (SAB === 'autostart') await page.evaluate("document.getElementById('start').click()");

  const before = await shapeOf(page);
  if (before.err) { fail(`the plain URL reported a boot error: ${before.err}`); return; }

  if (before.headless) fail('the plain URL marked itself headless');
  else ok('the plain URL is not headless');

  // THE GESTURE ASSERTION. Headless Chrome runs with
  // --autoplay-policy=no-user-gesture-required, so a page that tried to
  // autoplay WOULD succeed here — which is exactly why this is worth asserting
  // rather than trusting the browser to enforce it. __lapsusNow is the port's
  // own "the show is running", set by the player loop and by nothing else.
  if (before.playing || before.now !== null) {
    fail(`the show started without a gesture (playing=${before.playing}, now=${JSON.stringify(before.now)})`);
  } else ok('nothing runs before the gesture');

  if (before.launchDisplay === 'none' || before.launchOpacity !== 1) {
    fail(`the plain URL does not show the launcher (display ${before.launchDisplay}, opacity ${before.launchOpacity})`);
  } else ok('the plain URL shows the launcher');

  if (before.btnDisabled) fail('#start is still disabled after boot — a viewer cannot start the show');
  else ok(`#start is enabled and reads "${before.btnText}"`);

  // THE POSTER IS THE DEMO'S OWN LOADING SCREEN, drawn by the boot loop. If
  // that loop broke, the launcher would sit over a black canvas and every
  // check above would still pass.
  const luma = await meanLuma(page);
  if (!(luma > 1)) fail(`the poster drew nothing (mean luma ${luma.toFixed(2)}) — the boot loop is not drawing loading.jpg`);
  else ok(`the poster is on the canvas (mean luma ${luma.toFixed(1)})`);

  // ---- the gesture, pressed the way tools/smoke-prod.mjs presses it.
  await (await page.$('#start')).click();
  const until = Date.now() + 30_000;
  while (Date.now() < until && (await page.evaluate('window.__lapsusNow ?? null')) === null) await wait(0.2);

  if (SAB === 'cover') {
    await page.evaluate("document.getElementById('launch').style.cssText = 'opacity:1;pointer-events:auto'");
  }

  // LET THE FADE SETTLE BEFORE READING IT. The claim is about the END state —
  // "the launcher gets out of the way" — and a 0.6 s CSS transition does not
  // reach it instantly. Reading straight after the show starts passed only
  // because the BOOT_END wait usually happens to cover the fade; when the part
  // load runs longer than BOOT_END there is no wait, and the read lands
  // mid-transition on a launcher that is behaving perfectly. Polling to a
  // deadline turns a race into an assertion: if it never settles, the loop
  // simply ends and the check below fails on the value it actually had.
  const fadeBy = Date.now() + 3000;
  while (Date.now() < fadeBy) {
    const o = await page.evaluate("Number(getComputedStyle(document.getElementById('launch')).opacity)");
    if (o === 0) break;
    await wait(0.1);
  }

  const after = await shapeOf(page);
  if (after.now === null) { fail('#start did not start the show'); return; }
  ok(`#start starts the show (${after.now.part} at ${after.now.t.toFixed(2)}s)`);

  if (!after.playing) fail('the show is running but the page is not in the playing state');
  else ok('the show is running in the playing state');

  if (after.launchOpacity !== 0 || after.launchPointer !== 'none') {
    fail(`the launcher still covers the show (opacity ${after.launchOpacity}, pointer-events: ${after.launchPointer})`);
  } else ok('the launcher fades out and stops taking clicks');

  if (after.canvasOpacity !== 1) fail(`the canvas is still dimmed while playing (opacity ${after.canvasOpacity})`);
  else ok('the canvas is at full opacity while playing');

  // ---- 4: the END, and the way back ---------------------------------------
  //
  // DRIVEN, NOT WAITED FOR. The show is ~220 s; this reaches the end in about
  // forty by using the clock's own "a real seek" branch — a jump in
  // audio.currentTime larger than SEEK is adopted wholesale (main.js, the show
  // clock), so setting the element to the end of track 1 lands on loadpart2,
  // and setting it past 112 in phase 2 reaches Demo::update's quit. That is the
  // production's real path to the end, not a back door into finish().
  await page.evaluate("(() => { const a = window.__lapsusAudio; a.currentTime = a.duration - 0.02; })()");
  try {
    await page.waitForFunction('window.__lapsusNow?.phase === 2', { timeout: 180_000 });
  } catch { fail('the phase 1 -> 2 handover never happened'); return; }
  ok('the track running out hands over to phase 2');

  await page.evaluate("(() => { window.__lapsusAudio.currentTime = 113; })()");
  try {
    await page.waitForFunction("document.body.classList.contains('ended')", { timeout: 60_000 });
  } catch {
    fail('the show never ended — Demo::update quits at t > 112.0 and the page stayed in the playing state');
    return;
  }
  // RE-ADD `playing`, do not merely drop `ended`. Dropping `ended` alone left
  // the body with NEITHER class, and `#launch` then falls back to its base
  // opacity of 1 — the launcher was visible, every assertion below passed, and
  // run-gates reported this mode BLIND on its first run. The shipped bug was
  // `playing` STAYING set with `ended` never added, which is what hides the
  // launcher; that is the state to reproduce.
  if (SAB === 'deadend') {
    await page.evaluate("document.body.classList.add('playing'); document.body.classList.remove('ended');");
  }
  await wait(1.0);                                   // the fade back in

  const end = await shapeOf(page);
  const audioPaused = await page.evaluate('window.__lapsusAudio?.paused ?? null');

  if (end.launchOpacity !== 1 || end.launchPointer === 'none') {
    fail(`the launcher did not come back at the end (opacity ${end.launchOpacity}, pointer-events: ${end.launchPointer}) — the page is a dead end`);
  } else ok('the launcher comes back when the show ends');

  if (end.btnDisabled || !/replay/i.test(end.btnText ?? '')) {
    fail(`#start does not offer a replay (disabled=${end.btnDisabled}, text "${end.btnText}")`);
  } else ok(`#start offers "${end.btnText}"`);

  if (audioPaused !== true) fail(`the soundtrack is still running after the end (paused=${audioPaused})`);
  else ok('the soundtrack stops at the end');

  // THE POSTER, NOT THE LAST FRAME. finish() restarts the boot loop before it
  // flips the class, so the title card fades in over the loading picture rather
  // than over a frozen final frame of hedi. Those are far apart in luma: the
  // picture reads ~200, the last frame of the show is nearly black.
  const endLuma = await meanLuma(page);
  if (!(endLuma > 60)) fail(`the end screen is not the loading picture (mean luma ${endLuma.toFixed(1)}) — the last frame was left frozen`);
  else ok(`the poster is back on the canvas (mean luma ${endLuma.toFixed(1)})`);

  // ---- and the replay actually replays.
  await (await page.$('#start')).click();
  try {
    await page.waitForFunction(
      "document.body.classList.contains('playing') && window.__lapsusNow?.phase === 1", { timeout: 60_000 });
  } catch { fail('the replay button did not restart the show from phase 1'); return; }
  await wait(1.5);
  const again = await shapeOf(page);
  if (again.now === null || again.now.phase !== 1) fail('the replay did not reach phase 1');
  else ok(`replay restarts from phase 1 (${again.now.part} at ${again.now.t.toFixed(2)}s)`);
  if (again.launchOpacity !== 0) fail(`the launcher stayed up over the replay (opacity ${again.launchOpacity})`);
  else ok('the launcher gets out of the way again on replay');
});

console.log();
if (fails.length) {
  console.error(`${fails.length} launcher check(s) failed for lapsus`);
  process.exit(1);
}
console.log('the lapsus launcher is inert for a measurement and live for a viewer');
