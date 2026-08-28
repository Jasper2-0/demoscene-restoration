#!/usr/bin/env node
// boot-check.mjs — serve a production's web/ and report what one frame drew.
//
//   node tools/boot-check.mjs <web-dir> <out.png> [query]
//
// MODE:       REPORT — prints what the page loaded, drew and lit. It does not decide
//             whether a frame is CORRECT, and it exits 0 on an ugly frame. Turning
//             any of it into a verdict belongs in a gate with a sabotage mode.
// OBSERVABLE: the adapter's own state() counters, the GL error code, the count of
//             non-black pixels, and every 404 the page provoked.
// UNITS:      pixels for the lit count; the query string is the page's own.
//
// WHY THE COUNTERS AND NOT JUST THE PIXELS. "It drew nothing" and "it drew something
// invisible" look identical in a PNG and are different defects. This has already
// separated three of them in the Haujobb port: an effect that ran with no projection
// (drawn, unchanged frame), a mesh with no index buffer (litPixels 0, glError set),
// and a quad submitted with a GL constant where MiniGL wanted its own enum (drawn,
// glError 0, litPixels 0). Read `drawn` before reading the image.
//
// preserveDrawingBuffer is REQUIRED for readback — pass ?keep=1 (or a headless flag
// the page recognises), or the capture returns a blank frame that looks exactly like
// a page that drew nothing.
//
// --interactive DRIVES THE PATH A VIEWER TAKES, which is the one nothing else does.
// ?t= / ?step= / ?inspect= all set html.headless + body.playing, which hides the
// launcher on purpose so the inspect harness scores a page with no chrome. The result
// was that both Haujobb productions shipped a launcher whose button was never enabled
// and had no click handler — the page rendered perfectly and could not be STARTED by a
// person, and no check could see it. This mode loads with no parameters, waits for the
// button to become enabled, clicks it, and reports whether the show then advances.
//
// PASS keep=1 WITH IT. The advance probe reads pixels back twice, 1.2 s apart, and
// without preserveDrawingBuffer that readback is undefined after present — both
// samples hash the same and `advanced` reads false for a show that is running
// perfectly. keep=1 turns the buffer on WITHOUT setting html.headless, so the
// launcher stays visible and the viewer's path is still the one under test.
//
// Lives in tools/ rather than one production's work/ because two productions use it.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = process.argv[2];
const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png', '.mp3':'audio/mpeg',
  '.txt':'text/plain', '.hjb':'application/octet-stream', '.ob3':'application/octet-stream' };
const missing = [];
const miscased = [];

// THIS SERVER IS CASE-SENSITIVE ON PURPOSE, and macOS is why. APFS is
// case-INsensitive by default, so `fs.readFile` happily returns `Loading.jpg` for a
// request for `loading.jpg` — while GitHub Pages, and every Linux host, returns 404.
// A page can therefore pass every local check and be broken for every viewer. That is
// not hypothetical: both Haujobb productions asked for `.hjb` where the files are
// `.HJB`, 25 names across the two, and nothing here could see it until this existed.
//
// So each path component is compared against the real directory entry, and a request
// whose casing does not match is a 404 with its own list — "you asked for the wrong
// name" is a different defect from "the file is not there", and they want different
// fixes.
function resolveExact(rel) {
  let dir = ROOT;
  const parts = rel.split('/').filter((x) => x && x !== '.');
  for (const [i, want] of parts.entries()) {
    let entries;
    try { entries = fs.readdirSync(dir); } catch { return { ok: false, why: 'missing' }; }
    if (!entries.includes(want)) {
      const hit = entries.find((e) => e.toLowerCase() === want.toLowerCase());
      return { ok: false, why: hit ? 'miscased' : 'missing', actual: hit };
    }
    dir = path.join(dir, want);
    if (i === parts.length - 1) return { ok: true, file: dir };
  }
  return { ok: false, why: 'missing' };
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html';
  const hit = resolveExact(rel);
  if (!hit.ok) {
    if (hit.why === 'miscased') miscased.push(`${rel} -> the file is named ${hit.actual}`);
    else missing.push(rel);
    res.writeHead(404); res.end('no');
    return;
  }
  fs.readFile(hit.file, (err, buf) => {
    if (err) { missing.push(rel); res.writeHead(404); res.end('no'); return; }
    // --size rewrites the canvas attributes in the SERVED html, which is the only
    // point that is reliably before the page's own scripts. Patching the element
    // afterwards races main.js, which reads canvas.width during boot.
    if (SIZE && hit.file.endsWith('.html')) {
      buf = Buffer.from(String(buf).replace(
        /(<canvas[^>]*\bid="screen"[^>]*)\bwidth="\d+"([^>]*)\bheight="\d+"/,
        `$1width="${SIZE[0]}"$2height="${SIZE[1]}"`));
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(hit.file).toLowerCase()] ?? 'application/octet-stream' });
    res.end(buf);
  });
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new', args: ['--use-angle=metal', '--hide-scrollbars', '--window-size=900,760'],
  protocolTimeout: 300000,
});
const INTERACTIVE = process.argv.includes('--interactive');

// --size WxH forces the canvas backing store before any script runs, so the page
// renders at exactly that viewport and aspect.
//
// WHY IT MATTERS FOR COMPARISON. The page ships a 640x480 canvas (4:3), and the
// original under Xvfb runs in a 632x453 client area (1.395). Comparing those two
// pixel-for-pixel compares two different FRAMINGS, not two renderers — the engine
// takes its aspect from the viewport, so the camera sees a different amount of the
// scene in each. Matching the viewport is a precondition for any pixel metric, and
// getting it wrong is how a comparison produces a number that changes with the crop.
const sizeArg = process.argv.find((a) => a.startsWith('--size='));
const SIZE = sizeArg ? sizeArg.slice(7).split('x').map(Number) : null;
const page = await browser.newPage();
const errors = [], logs = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
await page.goto(`http://127.0.0.1:${port}/index.html?${process.argv[4] ?? 't=4&keep=1'}`, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction('window.__demoReady === true', { timeout: 60000 }).catch(() => {});

// The viewer's path: no parameters, so the launcher is visible. Wait for the button
// to become pressable, press it, and see whether the show actually advances.
let interactive = null;
if (INTERACTIVE) {
  const enabled = await page.waitForFunction(
    () => { const b = document.getElementById('start'); return !!b && !b.disabled; },
    { timeout: 60000 },
  ).then(() => true).catch(() => false);
  const label = await page.evaluate(() => document.getElementById('start')?.textContent ?? null);
  let advanced = false, playing = false;
  if (enabled) {
    await page.click('#start');
    playing = await page.evaluate(() => document.body.classList.contains('playing'));
    // Two samples a beat apart: a frame loop that never starts renders the same
    // instant forever, which is indistinguishable from a still frame in one sample.
    //
    // COUNT DRAWS, DO NOT HASH PIXELS. This hashed a 64x64 corner of the framebuffer
    // and reported `advanced: false` for two productions whose shows were running
    // perfectly — 1455 scene draws in 2.5 s for one of them. Without `?keep=1` the
    // page does not ask for preserveDrawingBuffer, so a readback outside the drawing
    // task sees an empty buffer whatever happened; and even with it, a corner of a
    // dark frame is static in a show that is advancing fine. A check that cries wolf
    // gets ignored, and then is not believed when a launcher really is dead — which is
    // the defect --interactive exists for.
    //
    // The adapter's own `drawn` counters say what the pixels cannot: they rise once
    // per link per frame, so they separate "the loop is running" from "the picture
    // happens to be still". Falls back to the pixel hash for a page with no adapter.
    const counted = () => page.evaluate(() => {
      const d = window.__demo?.state?.()?.drawn;
      return d ? (d.scenes ?? 0) + (d.effects ?? 0) + (d.overlays ?? 0) : null;
    });
    const hashed = () => page.evaluate(() => {
      const c = document.getElementById('screen');
      const g = c.getContext('webgl2');
      const d = new Uint8Array(64 * 64 * 4);
      g.readPixels(0, 0, 64, 64, g.RGBA, g.UNSIGNED_BYTE, d);
      let h = 0; for (const v of d) h = (h * 31 + v) | 0;
      return h;
    });
    const useCounters = (await counted()) !== null;
    const sample = useCounters ? counted : hashed;
    const a = await sample();
    await new Promise((r) => setTimeout(r, 1200));
    const b = await sample();
    advanced = a !== b;
    interactive = { buttonEnabled: enabled, label, playing, advanced,
      advanceMeasuredBy: useCounters ? 'adapter draw counters' : 'framebuffer corner hash',
      draws: useCounters ? { before: a, after: b } : undefined };
  }
  interactive ??= { buttonEnabled: enabled, label, playing, advanced };
}

const info = await page.evaluate(() => ({
  ready: !!window.__demoReady,
  state: window.__demo ? window.__demo.state() : null,
  status: document.getElementById('status')?.textContent ?? '',
  glError: (() => { const c = document.getElementById('screen').getContext('webgl2'); return c ? c.getError() : 'no ctx'; })(),
  nonBlank: (() => {
    const c = document.getElementById('screen');
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
    const x = t.getContext('2d'); x.drawImage(c, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i+1] + d[i+2] > 24) lit++;
    return { litPixels: lit, total: d.length / 4 };
  })(),
}));
if (interactive) info.interactive = interactive;
console.log(JSON.stringify(info, null, 1));
if (errors.length) { console.log('PAGE ERRORS:'); for (const e of errors.slice(0,5)) console.log('  ' + e); }
if (missing.length) { if (miscased.length) console.log('MISCASED (404 on a case-sensitive host):', miscased);
console.log('404s:', [...new Set(missing)].slice(0,8)); }
const interesting = logs.filter(l => !/^log: $/.test(l)).slice(0,6);
if (interesting.length) { console.log('CONSOLE:'); for (const l of interesting) console.log('  ' + l); }
// --canvas writes the drawing buffer itself rather than a screenshot of the page.
// A viewport screenshot is the canvas SCALED by CSS plus whatever chrome surrounds
// it, which is fine to look at and useless to measure: it resamples every pixel and
// bakes in the element's layout size. For any comparison against the original, the
// backing store is the thing.
if (process.argv.includes('--canvas')) {
  const dataUrl = await page.evaluate(() => document.getElementById('screen').toDataURL('image/png'));
  fs.writeFileSync(process.argv[3], Buffer.from(dataUrl.split(',')[1], 'base64'));
} else {
  await page.screenshot({ path: process.argv[3] });
}
await browser.close(); server.close();
