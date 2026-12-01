#!/usr/bin/env node
// smoke-prod.mjs — boot a production the way a person does, and prove it plays
//
// PURPOSE / INVOCATION
//   node tools/smoke-prod.mjs <production>
//   node tools/smoke-prod.mjs <production> <root> <path>   (an assembled dist)
// MODE        CHECK — exits 1 when the plain page fails to boot, reports a
//             boot error, renders a flat first frame, does not visibly
//             advance over the watch window, advances its clock by less than
//             half the watched wall time, or fetches anything that errors,
//             404s or case-mismatches.
// OBSERVABLE  the page at /index.html with NO query string — the exact URL a
//             viewer opens — watched live on the real requestAnimationFrame
//             and audio clock: two canvas screenshots a few seconds apart,
//             the production's own show clock read before and after, and
//             every request the case-exact server saw.
// UNITS       screenshots are compared as 640x480 luma RMSE (compare.mjs);
//             clocks are SECONDS of show time vs seconds of wall time.
//
// WHY THIS EXISTS. Two shipped bugs lived only on this path. nowhere's plain
// load was black (d468e2d): sound.vic 404'd, the show clock IS the MP3
// position, so no timeline event ever fired — and every harness ran with
// query strings, so every harness was blind to it. planet-potion's overlay
// ran on the wrong clock during live playback only (86ad463): every checker
// drove the engine through the harness path, which passed the tick the live
// path did not. "The defect existed only on the path a person watches." This
// tool watches that path.
//
// PAIRING AND COVERAGE  one production per invocation, configured by an
//             optional `smoke` block in prod.json (root, path, readyExpr,
//             errorExpr, clockExpr, freezeExpr, startSelector, settleSeconds,
//             liveSeconds, minMotionRmse); a production without a block gets the harness
//             defaults, which assume `window.__ready` and a DOM <canvas>.
//             The screenshot count and request count are printed.
//
//             `root`/`path` default to productions/<slug>/web + /index.html,
//             which is every production whose web/ tree is self-contained. It
//             is not universal: lapsus's page reaches OUT of web/ into
//             ../../work/js/ for its readers and derives its data root from
//             import.meta.url, so served with web/ as the root it 404s every
//             asset it has — and this tool would then report a black page as a
//             defect in the port rather than in its own URL. Its whole
//             work/verify/ suite already serves it as productions/lapsus +
//             /web/index.html for that reason; the two knobs let this tool say
//             the same thing. The served root and path are printed, so a
//             production tested at the wrong one is visible in the log.
//
// VALIDATION  SMOKE_SABOTAGE=freeze pauses the production's clock source
//             after boot (freezeExpr, default: pause every DOM media
//             element) — the motion and clock checks must then fail, exit 1.
//             SMOKE_SABOTAGE=case re-fetches a served asset with its case
//             upper-cased — the case-exact server records the mismatch and
//             assertClean must fail, exit 1. (Both verified on nowhere,
//             2026-08-24.)
//
// FALSE FINDING PREVENTED  "the port is verified" from a wall of green gates
//             that all drove the page through query strings, while the URL on
//             the published README serves a black rectangle.
//
// LIMITATIONS  liveness, not fidelity: this proves the watched path boots,
//             draws, and advances — whether the frames are RIGHT is the
//             sweep's and the gates' job. The freeze sabotage reaches clocks
//             held by DOM/exposed media elements; a WebAudio-only production
//             must supply its own freezeExpr for the sabotage to mean
//             anything. Motion is judged at one instant pair, so a
//             deliberately static opening longer than settle+live seconds
//             needs a larger settleSeconds in its smoke block.
// STATUS      active
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withPage, warmUp, shootCanvas, assertClean, fromRepo } from './harness/index.mjs';
import { grayOf, rmse, isFlat, meanOf } from './inspect/compare.mjs';

const SABOTAGE = process.env.SMOKE_SABOTAGE ?? '';
const positional = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [slug, rootArg, pathArg] = positional;
if (!slug) {
  console.error('usage: smoke-prod.mjs <production> [<root> <path>]');
  process.exit(2);
}

let prod;
try {
  prod = JSON.parse(fs.readFileSync(fromRepo('productions', slug, 'prod.json'), 'utf8'));
} catch (e) { console.error(`FAIL  no readable prod.json for ${slug}: ${e.message}`); process.exit(1); }

const smoke = prod.smoke ?? {};
const readyExpr = smoke.readyExpr ?? 'window.__ready === true';
const errorExpr = smoke.errorExpr ?? 'window.__bootError ?? null';
const clockExpr = smoke.clockExpr ?? null;                 // SECONDS of show time
const freezeExpr = smoke.freezeExpr
  ?? 'document.querySelectorAll("audio,video").forEach((m) => m.pause())';
const settleSeconds = smoke.settleSeconds ?? 2;
const liveSeconds = smoke.liveSeconds ?? 6;
const minMotionRmse = smoke.minMotionRmse ?? 2;
const startSelector = smoke.startSelector ?? null;   // a gesture the watched path needs
// WHERE THE VIEWER'S URL ACTUALLY IS. See PAIRING AND COVERAGE: the default is
// a self-contained web/ tree, which not every production has.
//
// THE OPTIONAL POSITIONALS POINT THIS AT AN ASSEMBLED DIST, so a build script
// can smoke the artifact it just produced rather than the tree it produced it
// from — the two differ by exactly the subtraction and the deploy furniture a
// build performs, which is where a shipped-only defect would live. Omitting them
// is the behaviour every existing caller already has; prod.json's smoke.root /
// smoke.path still apply when they are absent.
const siteRoot = rootArg ?? smoke.root ?? path.join('productions', slug, 'web');
const sitePath = pathArg ?? smoke.path ?? '/index.html';

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `smoke-${slug}-`));
let failures = 0;
const fail = (m) => { console.error(`FAIL  ${m}`); failures++; };
const ok = (m) => console.log(`ok    ${m}`);

await withPage({ root: siteRoot, path: sitePath },
  async ({ page, server, errors, failedRequests }) => {
    await warmUp(page, { readyExpr, timeout: 60_000 });
    const bootError = await page.evaluate(errorExpr);
    if (bootError) { fail(`boot error: ${bootError}`); return; }
    ok(`booted with no query string (${siteRoot}${sitePath})`);

    // A LAUNCHER IS PART OF THE PATH A PERSON WATCHES. A production that
    // starts on a gesture cannot be smoke-tested by waiting, and waiting is
    // what this tool did before nowhere grew a title screen. page.click sends
    // a TRUSTED click, so this exercises the real audio-unlock path rather
    // than simulating past it.
    //
    // A CONFIGURED SELECTOR THAT IS MISSING IS A FAILURE, NOT A SKIP. A
    // launcher that stopped rendering would otherwise pass this gate by not
    // being there -- which is the same shape as the black page this tool was
    // written for.
    //
    // BEFORE the freeze sabotage, and that ordering is load-bearing: freeze
    // pauses the clock source, and a click after it would call play() and
    // un-pause it, so the sabotage would stop biting.
    if (startSelector) {
      const el = await page.$(startSelector);
      if (!el) { fail(`smoke.startSelector ${startSelector} is not on the page`); return; }
      await el.click();

      // WAIT FOR THE GESTURE TO LAND, NOT MERELY FOR THE CLICK TO RETURN.
      //
      // A start handler is async -- nowhere's awaits audio.play() -- so the
      // click resolves BEFORE the show is running. Measured here: without
      // this poll the freeze sabotage below paused an element that had not
      // started yet, the pending play() then un-paused it, and the motion and
      // clock checks both went green under sabotage. The gate still exited 1,
      // but only on an incidental aborted blob: request -- a gate failing by
      // luck, which the next person to tidy that warning would have silently
      // disarmed.
      //
      // Polling the production's own clock beats sleeping a guessed interval:
      // it is the same observable the checks below use, so 'started' here
      // means exactly what 'advanced' means there.
      if (clockExpr) {
        const until = Date.now() + 10_000;
        let started = false;
        while (Date.now() < until) {
          if (((await page.evaluate(clockExpr)) ?? 0) > 0) { started = true; break; }
          await wait(0.1);
        }
        if (!started) {
          fail(`the clock never advanced after clicking ${startSelector} -- the launcher did not start the show`);
          return;
        }
      }
      ok(`started by clicking ${startSelector}`);
    }

    if (SABOTAGE === 'freeze') await page.evaluate(freezeExpr);

    await wait(settleSeconds);
    const clock0 = clockExpr ? await page.evaluate(clockExpr) : null;
    const shotA = path.join(tmp, 'a.png');
    fs.writeFileSync(shotA, await shootCanvas(page, { warmupFrames: 2 }));

    await wait(liveSeconds);
    const clock1 = clockExpr ? await page.evaluate(clockExpr) : null;
    const shotB = path.join(tmp, 'b.png');
    fs.writeFileSync(shotB, await shootCanvas(page, { warmupFrames: 2 }));

    const flat = isFlat(shotA);
    if (flat?.flat) fail(`the first frame is FLAT (luma ${flat.min}..${flat.max}) — a black or solid screen`);
    else ok(`first frame has content (mean luma ${meanOf(grayOf(shotA)).toFixed(1)})`);

    const motion = rmse(grayOf(shotA), grayOf(shotB));
    if (motion < minMotionRmse) {
      fail(`the picture did not advance: RMSE ${motion.toFixed(2)} over ${liveSeconds}s of live playback`
        + ` (floor ${minMotionRmse})`);
    } else ok(`live playback advances: RMSE ${motion.toFixed(2)} between frames ${liveSeconds}s apart`);

    if (clockExpr) {
      const dt = (clock1 ?? 0) - (clock0 ?? 0);
      if (!(dt >= liveSeconds * 0.5)) {
        fail(`the show clock moved ${dt.toFixed(2)}s over ${liveSeconds}s of wall time — stalled or wrong clock`);
      } else ok(`show clock advanced ${dt.toFixed(2)}s over ${liveSeconds}s of wall time`);
    }

    if (SABOTAGE === 'case') {
      // Re-fetch a really-served asset with its case flipped; the case-exact
      // server records the mismatch and assertClean below must report it.
      const served = server.requests.find((r) => /[a-z]/.test(r) && /\.[a-z0-9]+$/i.test(r));
      if (served) await page.evaluate((u) => fetch(u).catch(() => {}), served.toUpperCase());
    }

    try {
      assertClean({ errors, failedRequests }, server);
      ok(`${server.requests.length} request(s) served clean`);
    } catch (e) { fail(e.message); }
  });

if (failures) { console.error(`\n${failures} smoke check(s) failed for ${slug}`); process.exit(1); }
console.log(`\n${slug} plays on the path a person watches`);
