#!/usr/bin/env node
// launcher-inert.mjs — the launcher must not exist for a measurement, and must
//   actually work for a viewer.
//
// PURPOSE / INVOCATION
//   node productions/energia/work/verify/launcher-inert.mjs
//   LAUNCHER_INERT_SABOTAGE=poster|autostart|cover|stuckposter|deadend|noseek \
//     node productions/energia/work/verify/launcher-inert.mjs        (must FAIL)
// MODE        CHECK — exit 0 pass / 1 fail.
// OBSERVABLE  the document's own class list (`html.headless`, `body.playing`,
//             `body.ended`), the computed display/opacity/pointer-events of
//             #launch and #poster, the number of <canvas> elements and the
//             canvas's inline CSS box, the state of #start, and
//             window.__energiaNow — the port's own "the show is running at t".
// UNITS       CSS computed values (exact strings and exact numbers, no
//             tolerances — html.headless turns the transitions off, which is
//             what makes exactness available), device pixels, and seconds of
//             show time from __energiaNow.t.
//
// WHY THIS EXISTS. Energia's page used to be a canvas, a corner button and a
// status line (and the button was live before anything listened to it); it now raises a title card over a poster image, reports loading
// progress, and hands the screen back to the card when the show ends. Every one
// of those can leak onto a measured path, and none of them would raise an error
// when it did. `html.headless` is what removes the card and the poster, and a
// launcher left rendering on a measured path would sit over the canvas for
// anything that COMPOSITES rather than reads the drawing buffer
// (tools/inspect/serve.mjs, a page screenshot, any future harness taking the
// obvious path). The failure mode is a frame that looks plausible and is wrong,
// arriving with no error anywhere — this repo's most expensive shape.
//
// TWO THINGS HERE ARE DELIBERATELY DUPLICATED FROM remaster-inert, and the
// duplication is the point. That gate asserts the 640x480 canvas and its empty
// inline CSS under ?inspect=1; this one re-asserts them because the launcher is
// the change most likely to break them, and because BOTH gates — and
// tools/inspect/demo.mjs — reach the canvas through querySelector('canvas').
// A second <canvas> added anywhere earlier in the DOM would silently redirect
// every readback in the corpus, so `canvasCount === 1` is checked outright.
//
// PAIRING AND COVERAGE  three page loads — ?inspect=1, ?t=, and the plain URL —
//             because the claim is precisely that they differ. The plain load
//             then runs the FULL ARC: gesture, end, replay. Every assertion is
//             printed, pass or fail, so a silently empty run cannot read as
//             agreement.
// VALIDATION  six sabotage modes; each must exit 1, and the assertion each one
//             actually trips was READ OFF THE RUN, not predicted. Three of the
//             six counts below differ from what was expected before running
//             them, which is the argument for quoting runs rather than
//             intentions:
//               poster      — drop `html.headless` on both measured paths.
//                             Trips "did not mark the document headless",
//                             "RENDERS THE LAUNCHER (display: grid)" and
//                             "renders the poster image (display: block)", once
//                             each per measured path. 6 fails.
//               autostart   — press #start before the pre-gesture assertions.
//                             Trips "the show started without a gesture
//                             (playing=true, now={t:0.03,...})". 1 fail — the
//                             launcher-is-up assertion still PASSES, because at
//                             t=0.03 the fade has not run yet. The gesture
//                             assertion is carrying this mode alone.
//               cover       — leave #launch hit-testable after the show starts.
//                             Trips "the launcher still covers the show" and,
//                             because the inline cssText is never cleared, also
//                             "the launcher stayed up over the replay". 2 fails.
//               stuckposter — hold #poster opaque after the show starts. This is
//                             (from wonder's gate) the replacement for lapsus's
//                             `dim`: energia does not dim its canvas, its poster is a SEPARATE
//                             element, and that element is the thing that can be
//                             left on top. Without this mode a viewer would watch
//                             the entire demo through a still image and every
//                             other assertion here would pass. Trips "the poster
//                             is still over the show". 1 fail.
//               deadend     — put `playing` BACK the moment the show finishes.
//                             This is the shipped bug the end section was added
//                             for: main.js used to disable #start, set it to
//                             "Ended" and stop requesting frames, leaving the
//                             last frame frozen with no way back but a reload.
//                             Trips "the launcher did not come back at the end",
//                             "the poster did not come back at the end", and
//                             "the replay did not restart from the top
//                             (t 186.5, ended=false)". 3 fails — the third
//                             because `body.playing` puts pointer-events:none
//                             back on #launch, so the click on #start never
//                             lands. That is the dead end, stated in the one
//                             way a viewer would experience it.
//                             NOTE it re-adds `playing` rather than merely
//                             dropping `ended`: with neither class set #launch
//                             falls back to its base opacity of 1 and the mode
//                             reports BLIND. lapsus's gate shipped that bug
//                             first and its suite caught it.
//               noseek      — neuter MediaShowClock.seek before the replay. KEPT
//                             RUNNABLE BUT NOT DECLARED in gates.json, because for
//                             energia it plants no defect: run-gates measured it
//                             BLIND (2026-12-03), and correctly so — calling play()
//                             on an ENDED media element seeks it to the start by
//                             itself (HTML: "if playback has ended … seek to the
//                             earliest possible position"). Wonder's tracker clock
//                             has a `terminal` latch that only seek() clears;
//                             energia's <audio> clock has no such state. The replay
//                             assertion below still holds the behaviour (t < 5 after
//                             the end left it at 261 s).
//             Verified 2026-09-01 — counts above are from the runs, not guesses.
// FALSE FINDING PREVENTED  "the launcher is inert" read off the source and an
//             early return. The return is real; what this checks is that nothing
//             was added ABOVE it and that the CSS agrees with the JS — two files
//             that can drift apart without either looking wrong.
// PRECONDITIONS  NONE. This compares the port against itself — no capture, no
//             run.json, no oracle — so it must never exit 77.
//             tools/run-gates.mjs counts a 77 under --sabotage as SURVIVAL, so a
//             gate that skipped for any reason would launder every mode above.
//             Same rule as the two remaster gates beside it.
// LIMITATIONS  the END is REACHED BY SEEKING the show clock to 186.0 rather than
//             watching 186 seconds of show, so it proves the end STATE and the
//             replay, not that the last minute renders on the way there. The
//             seek costs ~40 ms (measured), so it is not a timeout risk.
//             It says nothing about how any of this LOOKS, and nothing about the
//             frames themselves — that is the sweep's job.
// STATUS      active since 2026-09-01.
import { withPage, warmUp } from '../../../../tools/harness/index.mjs';

const SAB = process.env.LAUNCHER_INERT_SABOTAGE ?? '';
const ROOT = 'productions/energia';
const PAGE = '/web/index.html';
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

const fails = [];
const fail = (m) => { console.error(`FAIL  ${m}`); fails.push(m); };
const ok = (m) => console.log(`ok    ${m}`);

const ready = (page) => warmUp(page, { readyExpr: 'window.__energiaReady === true', timeout: 120_000 });

/** The page's presentation state, as the browser actually computed it. */
const shapeOf = (page) => page.evaluate(`(() => {
  const l = document.getElementById('launch');
  const p = document.getElementById('poster');
  const c = document.getElementById('screen');
  const b = document.getElementById('start');
  const ls = getComputedStyle(l), ps = getComputedStyle(p);
  return {
    headless: document.documentElement.classList.contains('headless'),
    playing:  document.body.classList.contains('playing'),
    ended:    document.body.classList.contains('ended'),
    launchDisplay: ls.display,
    launchOpacity: Number(ls.opacity),
    launchPointer: ls.pointerEvents,
    posterDisplay: ps.display,
    posterOpacity: Number(ps.opacity),
    posterLoaded: p.complete && p.naturalWidth > 0,
    canvasCount: document.querySelectorAll('canvas').length,
    canvas: c.width + 'x' + c.height,
    canvasCss: [c.style.width, c.style.height],
    btnText: b ? b.textContent.trim() : null,
    btnDisabled: b ? b.disabled : null,
    now: window.__energiaNow ?? null,
    err: window.__energiaError ?? null,
  };
})()`);

/** Mean luma of a frame the renderer draws HERE, in one evaluate.
 *
 *  IT MUST RENDER AND READ IN THE SAME TASK. MiniGL's context is created with
 *  preserveDrawingBuffer: false (js/shared/minigl.js), so a readPixels made
 *  from a later evaluate — after the frame has been composited — returns a
 *  CLEARED buffer and reports 0.00 for a canvas that is drawing perfectly.
 *  The first version of this gate did exactly that and failed the live path on a
 *  black readback, which is indistinguishable from a black frame and means the
 *  opposite. lapsus's gate can read the buffer whenever it likes because lapsus
 *  asks for preserveDrawingBuffer: true; energia does not, so this is the only
 *  shape that measures anything.
 *
 *  Drawing an out-of-sequence frame during live playback is harmless: renderAt
 *  is a pure function of the time it is given and the next rAF overwrites it. */
const lumaAt = (page, t) => page.evaluate(`(() => {
  window.__energiaRenderAt(${t});
  const gl = document.getElementById('screen').getContext('webgl2');
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let sum = 0;
  for (let i = 0; i < px.length; i += 4) sum += 0.299*px[i] + 0.587*px[i+1] + 0.114*px[i+2];
  return sum / (px.length / 4);
})()`);

/** The two measured paths assert the same things; only the URL differs. */
async function measuredPath(query, label) {
  await withPage({ root: ROOT, path: PAGE, query }, async ({ page }) => {
    await ready(page);
    if (SAB === 'poster') await page.evaluate("document.documentElement.classList.remove('headless')");

    const s = await shapeOf(page);
    if (s.err) { fail(`${label} reported a boot error: ${s.err}`); return; }

    if (!s.headless) fail(`${label} did not mark the document headless`);
    else ok(`${label} is marked headless`);

    if (!s.playing) fail(`${label} is not in the playing state`);
    else ok(`${label} is in the playing state`);

    if (s.launchDisplay !== 'none') {
      fail(`${label} RENDERS THE LAUNCHER (display: ${s.launchDisplay}) — it covers the canvas on a measured path`);
    } else ok(`${label} removes the launcher outright`);

    if (s.posterDisplay !== 'none') {
      fail(`${label} renders the poster image (display: ${s.posterDisplay}) — a still sits over a measured frame`);
    } else ok(`${label} removes the poster outright`);

    // The canvas every readback in the corpus goes through. Duplicated from
    // remaster-inert on purpose: see the header.
    if (s.canvasCount !== 1) {
      fail(`${label} has ${s.canvasCount} <canvas> elements — querySelector('canvas') `
        + `is how demo.mjs and both remaster gates find the show, and it takes the FIRST`);
    } else ok(`${label} has exactly one canvas`);

    if (s.canvas !== '640x480') fail(`${label} gives a ${s.canvas} canvas, not 640x480`);
    else ok(`${label} keeps the 640x480 backing store`);

    if (s.canvasCss[0] || s.canvasCss[1]) {
      fail(`${label} pinned the canvas CSS box inline to ${JSON.stringify(s.canvasCss)}`);
    } else ok(`${label} leaves the canvas CSS box unpinned`);

    // No free-running player: the tooling (or the single-frame path) owns the
    // clock. __energiaNow is set by the player's frame loop and by nothing else.
    const n0 = (await shapeOf(page)).now;
    await wait(0.5);
    const n1 = (await shapeOf(page)).now;
    if (JSON.stringify(n0) !== JSON.stringify(n1)) {
      fail(`${label} is running a player loop (__energiaNow moved ${JSON.stringify(n0)} -> ${JSON.stringify(n1)})`);
    } else ok(`${label} runs no player loop`);
  });
}

console.log(`launcher-inert energia${SAB ? `  [SABOTAGE ${SAB}]` : ''}`);

// ---- 1 and 2: the two paths every harness in work/verify/ actually uses ----
await measuredPath('?inspect=1', '?inspect=1');
await measuredPath('?t=35.67', '?t=');

// ---- 3: the plain URL — what a person actually opens ----------------------
await withPage({ root: ROOT, path: PAGE, autoplay: true }, async ({ page }) => {
  await ready(page);
  await wait(0.8);                                   // past the poster's fade in

  if (SAB === 'autostart') await page.evaluate("document.getElementById('start').click()");

  const before = await shapeOf(page);
  if (before.err) { fail(`the plain URL reported a boot error: ${before.err}`); return; }

  if (before.headless) fail('the plain URL marked itself headless');
  else ok('the plain URL is not headless');

  // THE GESTURE ASSERTION. Headless Chrome runs with
  // --autoplay-policy=no-user-gesture-required, so a page that tried to autoplay
  // WOULD succeed here — which is exactly why this is worth asserting rather
  // than trusting the browser to enforce it.
  if (before.playing || before.now !== null) {
    fail(`the show started without a gesture (playing=${before.playing}, now=${JSON.stringify(before.now)})`);
  } else ok('nothing runs before the gesture');

  if (before.launchDisplay === 'none' || before.launchOpacity !== 1) {
    fail(`the plain URL does not show the launcher (display ${before.launchDisplay}, opacity ${before.launchOpacity})`);
  } else ok('the plain URL shows the launcher');

  // THE POSTER IS A SHIPPED FILE, and a missing one is invisible: #poster would
  // simply occupy no space and the card would sit on black, which looks
  // deliberate. This proves the
  // running page actually decoded it.
  if (!before.posterLoaded) {
    fail('the poster image did not load — web/poster.jpg is missing, or the src is wrong');
  } else ok('the poster image loaded');

  if (before.btnDisabled) fail('#start is still disabled after boot — a viewer cannot start the show');
  else ok(`#start is enabled and reads "${before.btnText}"`);

  // ---- the gesture, pressed the way tools/smoke-prod.mjs presses it.
  await (await page.$('#start')).click();
  const until = Date.now() + 30_000;
  while (Date.now() < until && (await page.evaluate('window.__energiaNow ?? null')) === null) await wait(0.2);

  if (SAB === 'cover') {
    await page.evaluate("document.getElementById('launch').style.cssText = 'opacity:1;pointer-events:auto'");
  }
  if (SAB === 'stuckposter') {
    await page.evaluate("document.getElementById('poster').style.opacity = '1'");
  }

  // LET THE FADE SETTLE BEFORE READING IT. The claim is about the END state —
  // "the launcher gets out of the way" — and a 0.6 s CSS transition does not
  // reach it instantly. Polling to a deadline turns a race into an assertion: if
  // it never settles the loop simply ends and the check below fails on the value
  // it actually had.
  const fadeBy = Date.now() + 3000;
  while (Date.now() < fadeBy) {
    const o = await page.evaluate("Number(getComputedStyle(document.getElementById('launch')).opacity)");
    if (o === 0) break;
    await wait(0.1);
  }

  const after = await shapeOf(page);
  if (after.now === null) { fail('#start did not start the show'); return; }
  ok(`#start starts the show (t ${after.now.t.toFixed(2)}s)`);

  if (!after.playing) fail('the show is running but the page is not in the playing state');
  else ok('the show is running in the playing state');

  if (after.launchOpacity !== 0 || after.launchPointer !== 'none') {
    fail(`the launcher still covers the show (opacity ${after.launchOpacity}, pointer-events: ${after.launchPointer})`);
  } else ok('the launcher fades out and stops taking clicks');

  if (after.posterOpacity !== 0) {
    fail(`the poster is still over the show (opacity ${after.posterOpacity}) — the demo plays behind a still`);
  } else ok('the poster gets out of the way');

  // THE LOOP IS LIVE — the frame counter is the only side-effect-free way to say
  // so, and it is what separates "the transport is running" from "a single frame
  // was drawn and everything stopped".
  // ENERGIA COUNTS LOOP ITERATIONS (`ticks`), not the effect frame: its frame is a
  // function of show time, and headless Chrome stalls a media element routed through
  // Web Audio, so show time can sit at 0 under automation while the loop is healthy.
  const f0 = (await shapeOf(page)).now?.ticks ?? null;
  await wait(0.6);
  const f1 = (await shapeOf(page)).now?.ticks ?? null;
  if (!(Number.isFinite(f0) && Number.isFinite(f1) && f1 > f0)) {
    fail(`the player loop is not advancing after the gesture (ticks ${f0} -> ${f1})`);
  } else ok(`the player loop is advancing (ticks ${f0} -> ${f1})`);

  // AND IT DRAWS LIGHT. Sampled at 128 s (the poster's instant) rather than at
  // whatever the show is showing: energia is black until 4 s and fades in until
  // ~7.3 s, so a luma floor read near t=0 would be asserting the fade-in.
  const luma = await lumaAt(page, 128);
  if (!(luma > 1)) fail(`the renderer drew nothing at show 128s (mean luma ${luma.toFixed(2)})`);
  else ok(`the renderer draws light (mean luma ${luma.toFixed(1)} at show 128s)`);

  // ---- 4: the END, and the way back ---------------------------------------
  //
  // DRIVEN, NOT WAITED FOR, through the production's own seek rather than a back
  // door into finish(). energia.mp3 is 261.46 s, shorter than ENERGIA_SHOW_END
  // (290), so the show ends with the media: seeking past the end clamps to the
  // duration (MediaShowClock.seek) and the element reports `ended`.
  await page.evaluate('window.__energiaClock.seek(300)');
  try {
    await page.waitForFunction("document.body.classList.contains('ended')", { timeout: 60_000 });
  } catch {
    fail('the show never ended — the media reached its end and the page stayed playing');
    return;
  }
  if (SAB === 'deadend') {
    await page.evaluate("document.body.classList.add('playing'); document.body.classList.remove('ended');");
  }
  await wait(1.0);                                   // the fade back in

  const end = await shapeOf(page);
  if (end.launchOpacity !== 1 || end.launchPointer === 'none') {
    fail(`the launcher did not come back at the end (opacity ${end.launchOpacity}, `
      + `pointer-events: ${end.launchPointer}) — the page is a dead end`);
  } else ok('the launcher comes back when the show ends');

  if (end.btnDisabled || !/replay/i.test(end.btnText ?? '')) {
    fail(`#start does not offer a replay (disabled=${end.btnDisabled}, text "${end.btnText}")`);
  } else ok(`#start offers "${end.btnText}"`);

  if (end.posterOpacity === 0) {
    fail('the poster did not come back at the end — the card fades in over a frozen final frame');
  } else ok('the poster comes back behind the card');

  // ---- and the replay actually replays.
  //
  // THE ASSERTION IS THAT THE CLOCK WENT BACK, not merely that the page says it
  // is playing. At the end the media element sits at its duration, `ended`; a
  // replay that does not seek back sets `playing` and either drops straight into
  // finish() or plays from wherever the clock was. Every class-based assertion
  // would pass.
  if (SAB === 'noseek') {
    await page.evaluate('window.__energiaClock.seek = async () => {}');
  }
  await (await page.$('#start')).click();
  try {
    await page.waitForFunction(
      "document.body.classList.contains('playing') && (window.__energiaNow?.t ?? 999) < 5",
      { timeout: 60_000 });
  } catch {
    const stuck = await shapeOf(page);
    fail(`the replay did not restart from the top (t ${stuck.now?.t ?? 'null'}, `
      + `ended=${stuck.ended}) — the terminal latch was not cleared`);
    return;
  }
  await wait(0.8);
  const again = await shapeOf(page);
  ok(`replay restarts from the top (t ${again.now.t.toFixed(2)}s)`);
  if (again.launchOpacity !== 0) fail(`the launcher stayed up over the replay (opacity ${again.launchOpacity})`);
  else ok('the launcher gets out of the way again on replay');
});

console.log();
if (fails.length) {
  console.error(`${fails.length} launcher check(s) failed for energia`);
  process.exit(1);
}
console.log('the energia launcher is inert for a measurement and live for a viewer');
