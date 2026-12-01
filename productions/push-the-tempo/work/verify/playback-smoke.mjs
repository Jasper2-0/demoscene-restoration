#!/usr/bin/env node
// playback-smoke.mjs — does the page actually PLAY: start on a click, run the show clock in
// real time, play the music, draw non-black frames, raise no errors?
//
//   node productions/push-the-tempo/work/verify/playback-smoke.mjs
//
// MODE:       CHECK — exits 1 on a page error, a failed request, a GL error, a clock that
//             does not advance, a black canvas after the title has faded in, or audio that
//             did not start.
// OBSERVABLE: web/index.html in headless Chrome: a click on the start overlay, then over
//             SECONDS of wall time the demo's own state (window.__ptt: the music clock via
//             the active effects and the device), the AudioContext state, and the canvas.
// UNITS:      wall seconds; canvas luma summed over a 32x24 downsample.
//
// VALIDATION: PLAYBACK_SABOTAGE=noclick never clicks; the show must then not advance and
//             the check exit 1.
// FALSE FINDING PREVENTED: a port that verifies frame by frame (port-vs-oracle) and does not
//             play — the verification path never runs main.js's playback loop, the live
//             audio cursor or the click-to-start path.
// LIMITATIONS: a few seconds of the opening only; real-time pacing is not compared with
//             anything; headless audio goes nowhere (the AudioContext's state and clock are
//             what is checked).
// STATUS:     gate, 2026-11-29 (from wunderbar's).


// EVIDENCE-TEST: push-the-tempo.engine [PROVEN]
// test: playback-smoke — evidence for push-the-tempo.engine
import { withPage, assertClean } from '../../../../tools/harness/index.mjs';

const SECONDS = 6;
// optional argument: a site root to boot instead of web/ (build-push-the-tempo.sh passes the assembled dist)
const ROOT = process.argv[2] ?? 'productions/push-the-tempo/web';
const r = await withPage({ root: ROOT, path: '/index.html' }, async ({ page, server, errors, failedRequests }) => {
  await page.waitForFunction('!document.getElementById("start").disabled || document.getElementById("status").textContent.startsWith("failed")', { timeout: 300000 });
  const status = await page.evaluate('document.getElementById("status").textContent');
  if (process.env.PLAYBACK_SABOTAGE !== 'noclick') await page.click('#start');
  await new Promise((res) => setTimeout(res, SECONDS * 1000));
  const s = await page.evaluate(`(() => {
    const d = window.__ptt;
    const c = document.getElementById('c');
    const t = document.createElement('canvas'); t.width = 32; t.height = 24;
    t.getContext('2d').drawImage(c, 0, 0, 32, 24);
    const px = t.getContext('2d').getImageData(0, 0, 32, 24).data;
    let luma = 0; for (let i = 0; i < px.length; i += 4) luma += px[i] + px[i + 1] + px[i + 2];
    return { active: d.player.layers.map((l) => l.current?.name).filter(Boolean), log: d.log.length,
      audio: d.soundtrack?.ctx?.state, audioTime: d.soundtrack?.showSeconds() ?? 0,
      glError: d.device.gl.getError(), warnings: [...d.device.warnings], luma, playing: document.body.classList.contains('playing') };
  })()`);
  return { status, s, errors: [...errors], failed: [...failedRequests].map(String) };
});
let bad = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}`); if (!ok) bad++; };
check(r.status.startsWith('click to start'), `page loaded and waits for a click (status "${r.status}")`);
// the remaster is the default: the playback page must not silently fall back to 640x480
check(/\d+x\d+ remaster/.test(r.status) || /640x480 \(original\)/.test(r.status), `the page states its render size (status "${r.status}")`);
check(r.errors.length === 0 && r.failed.length === 0, `no page errors or failed requests (${[...r.errors, ...r.failed].join(' | ') || 0})`);
check(r.s.playing, 'the launcher hid itself (body.playing)');
check(r.s.log > 0 && r.s.active.includes('Bloem'), `the show is running: active ${JSON.stringify(r.s.active)}, ${r.s.log} log line(s)`);
// the show clock IS the music position: it must have advanced (the click rebuilds the show
// first — about 3 s in headless software GL — so not the whole window is music)
check(r.s.audio === 'running' && r.s.audioTime > 1, `music playing: AudioContext ${r.s.audio}, play position ${r.s.audioTime.toFixed(2)} s`);
check(r.s.glError === 0 && r.s.warnings.length === 0, `no GL error / device warning (${r.s.glError}, ${r.s.warnings.length})`);
check(r.s.luma > 0, `the canvas shows something after ${SECONDS} s (luma ${r.s.luma})`);
console.log(bad ? `FAIL  ${bad} problem(s)` : 'PASS  the page plays');
process.exit(bad ? 1 : 0);
