#!/usr/bin/env node
// sweep.mjs — run the port front to back and report what it drew
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/sweep.mjs [--shots]
// MODE        CHECK — exits 1 if the demo cannot be driven end to end, if any
//             page error or failed request occurs, if GL reports an error, or
//             if a scene that IS ported renders an empty frame.
// OBSERVABLE  per scene: the show time sampled, whether the frame is non-empty
//             (distinct pixel values in the captured canvas), the GL error
//             code, and which effects were running at that instant.
// UNITS       show time in SECONDS of MP3 stream position — the same clock the
//             script's event times use, so a sample at 141.4 s is the instant
//             the timeline starts `fire`.
//
// WHY THE SAMPLE POINTS ARE WHERE THEY ARE. Each is the MIDPOINT of a scene's
// slot as declared by script.txt, not a round number: the midpoint is the only
// instant guaranteed to be inside the scene regardless of how the entry and
// exit events interleave. The scene list and its boundaries come from the
// compiled script, so adding a scene to the script adds it to the sweep.
//
// WHAT THIS IS NOT. It is a BASELINE: proof the engine, clock, script and
// event dispatcher carry the whole show without falling over, and a record of
// which scenes are still stubs. It says nothing about whether a rendered scene
// LOOKS right — that needs the capture comparison, which comes next and needs
// the effects ported first.
//
// PAIRING AND COVERAGE  every scene the timeline starts, in timeline order;
//             the stub list is printed on every run so an unported effect is
//             visible as a hole rather than a plausible black frame.
// VALIDATION  run against a deliberately broken build (an effect throwing in
//             draw) and the page-error assertion fails the run; the empty-frame
//             assertion was seen to fail while backgr was still unported, which
//             is what turned "the sweep passes" into "the sweep passes for the
//             one scene that has pixels".
// LIMITATIONS  headless WebGL through SwiftShader; timing is stepped, not
//             real-time, so it cannot measure performance.
//
// A NOTE ON READING THE FRAME BACK. The page is opened with ?keep=1
// (preserveDrawingBuffer). Without it every readPixels here returned a single
// flat colour and the sweep reported that nothing rendered — the drawing
// buffer is cleared once the browser composites, and the pixel probe runs in a
// later task than the draw. The symptom is indistinguishable from an effect
// that draws nothing, which is exactly the false finding this note exists to
// stop the next reader from chasing.
// STATUS      active
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withPage, warmUp, assertClean } from '../../../../tools/harness/index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..', '..');
const SHOTS = process.argv.includes('--shots');
const outDir = join(here, 'sweep');

let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

await withPage(
  { root: 'productions/nowhere/web', path: '/index.html', query: '?step=1&mute=1&keep=1' },
  async ({ page, server, errors, failedRequests }) => {
    await warmUp(page, { readyExpr: 'window.__ready === true' });

    const bootError = await page.evaluate(() => window.__bootError ?? null);
    if (bootError) { fail(`the page failed to boot:\n${bootError}`); return; }

    const info = await page.evaluate(() => ({
      ported: window.__demo.ported,
      stubs: window.__demo.stubs,
      instances: window.__demo.compiled.instances.length,
      events: window.__demo.compiled.events.length,
      screen: window.__demo.screen,
    }));
    console.log(`note: ${info.instances} instances, ${info.events} events, screen ${info.screen.width}x${info.screen.height}`);
    console.log(`note: ported plugins: ${info.ported.join(', ')}`);
    console.log(`note: STUBBED plugins (draw nothing yet): ${info.stubs.join(', ')}`);

    // Scene table derived from the compiled timeline: every `run 1` event and
    // the matching `run 0`, so the sweep follows the script rather than a list
    // maintained by hand.
    const scenes = await page.evaluate(() => {
      const ev = window.__demo.compiled.events.filter((e) => e.param === 'run' && e.timeMs >= 0);
      const open = new Map();
      const out = [];
      for (const e of ev) {
        if (e.value === '1') open.set(e.target, e.timeMs);
        else if (open.has(e.target)) {
          out.push({ name: e.target, start: open.get(e.target), end: e.timeMs });
          open.delete(e.target);
        }
      }
      const exit = window.__demo.compiled.events.find((e) => e.target === 'system' && e.param === 'core');
      for (const [name, start] of open) out.push({ name, start, end: exit?.timeMs ?? start + 1000 });
      // Sorted by the instant each is SAMPLED, not by when it starts: the
      // sweep walks time forwards, so a scene whose slot starts earlier but
      // whose midpoint is later is visited later. Seeking backwards works
      // (Demo.reset rebuilds the effects) but replays the whole timeline, so
      // ordering the samples avoids paying for it 33 times.
      out.sort((a, b) => (a.start + a.end) - (b.start + b.end) || a.name.localeCompare(b.name));
      return out;
    });

    if (scenes.length < 15) fail(`only ${scenes.length} scenes found in the timeline`);
    else ok(`${scenes.length} scene slots derived from the compiled timeline`);

    if (SHOTS) mkdirSync(outDir, { recursive: true });

    // Which instance names map to a stubbed plugin — used to decide whether an
    // empty frame is expected or a defect.
    const stubInstances = await page.evaluate(() => {
      const stubs = new Set(window.__demo.stubs);
      return window.__demo.compiled.instances.filter((i) => stubs.has(i.plugin)).map((i) => i.name);
    });
    const stubbed = new Set(stubInstances);

    let drew = 0, blank = 0;
    for (const scene of scenes) {
      const midS = (scene.start + scene.end) / 2000;
      const state = await page.evaluate((t) => window.__demo.seek(t), midS);
      const glErr = await page.evaluate(() => window.__demo.glError());
      const running = await page.evaluate(() => window.__demo.demo.effects.filter((f) => f.run).map((f) => f.instanceName));

      // Capture from the canvas BACKING STORE, in the same page task as the
      // draw. tools/harness's shootCanvas takes an element screenshot, which
      // composites at the element's CSS size (900x675 here) and, in stepped
      // mode, can hand back a composite from before the last draw — the frame
      // read back by GL had the credits text in it while the screenshot did
      // not. Going through toDataURL keeps the image at the real 640x480 and
      // keeps pixel coordinates equal to canvas coordinates, which is also
      // what makes a crop of a shot comparable to a readPixels probe.
      const png = Buffer.from(await page.evaluate(
        () => document.getElementById('screen').toDataURL('image/png').slice('data:image/png;base64,'.length),
      ), 'base64');
      // "Non-empty" = more than one distinct pixel value in the frame. A frame
      // that is a single flat colour has had nothing drawn into it (the clear
      // colour is black and no ported effect paints a uniform screen).
      const distinct = await page.evaluate(() => {
        const cv = document.getElementById('screen');
        const gl = window.__demo.device.gl;
        const px = new Uint8Array(cv.width * cv.height * 4);
        gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const seen = new Set();
        for (let i = 0; i < px.length; i += 4 * 97) {
          seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
          if (seen.size > 4) break;
        }
        return seen.size;
      });

      const anyPorted = running.some((n) => !stubbed.has(n));
      const label = `${scene.name} @ ${midS.toFixed(1)}s`;
      if (glErr !== 0) fail(`${label}: glGetError = 0x${glErr.toString(16)}`);
      if (distinct > 1) { drew++; ok(`${label}: drew (${distinct > 4 ? '>4' : distinct} distinct colours, running: ${running.join(' ') || 'none'})`); }
      else {
        blank++;
        if (anyPorted) fail(`${label}: frame is blank although a PORTED effect was running (${running.join(' ')})`);
        else console.log(`--   ${label}: blank, all running effects are stubs (${running.join(' ') || 'none'})`);
      }
      if (SHOTS) writeFileSync(join(outDir, `${String(Math.round(midS)).padStart(3, '0')}_${scene.name}.png`), png);
    }

    // The whole point of a front-to-back sweep: the show must reach its end.
    const final = await page.evaluate(() => window.__demo.seek(207));
    if (!final.finished) fail(`the demo did not reach system core exit (show ${(final.showMs / 1000).toFixed(1)}s after seeking to 207s)`);
    else ok(`the timeline ran front to back and stopped at system core exit (${final.frame} frames drawn)`);

    console.log(`note: ${drew} scene(s) rendered, ${blank} blank (stub) of ${scenes.length}`);
    assertClean({ errors, failedRequests }, server);
  },
);

if (failures) { console.error(`${failures} sweep check(s) failed`); process.exit(1); }
console.log('sweep complete');
