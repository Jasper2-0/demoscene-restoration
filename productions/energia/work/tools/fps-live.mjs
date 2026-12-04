#!/usr/bin/env node
// PURPOSE / INVOCATION
//   Play energia LIVE, start to finish, in a visible Chrome window and report the frame cadence
//   it actually achieves: does the remaster hold 60 fps through the whole show?
//     node productions/energia/work/tools/fps-live.mjs [--query=?remaster] [--window=1280x800]
//          [--from=showSeconds] [--to=showSeconds] [--raw=file.json] [--json]
//   --from seeks the show clock (window.__energiaClock) right after start; --to stops there.
//   Default: plain ?remaster (auto-sized, as a viewer gets it), fullscreen (--window=WxH for a window),
//   at the screen's real devicePixelRatio. --query=?remaster=1920 pins a buffer size instead.
//   Takes the show's length (~5 min) plus loading. A Chrome window opens and plays with sound.
//
// MODE:       REPORT — always exits 0 once the show has played. A report, not a check: the cadence
//   depends on the machine, the display and what else is running, so it is never a gate.
//
// OBSERVABLE: requestAnimationFrame timestamps and the demo's callback time, per frame:
//   • interval: requestAnimationFrame timestamp to the next, as the page saw it — what a viewer
//     sees, CPU and GPU together (a GPU-bound frame delays the next callback).
//   • callback: the demo's own rAF callback on the main thread (performance.now around it) —
//     the CPU half alone.
//   • a MISS is an interval over 1000/60 × 1.25 ms (20.8 ms): a frame that took longer than a
//     60 Hz vsync with margin. On a 120 Hz display intervals are ~8.3 ms and the same threshold
//     still means "below 60 fps there".
//   Grouped by the timeline clips active at the frame (window.__energiaNow.active).
//
// UNITS:      ms (intervals, callbacks), showSeconds (window.__energiaNow.t).
//
// FALSE FINDING PREVENTED
//   bench-remaster.mjs times render + a 1-pixel readback per frame, one frame at a time: it
//   serialises CPU and GPU, which a live loop overlaps, so its "sync" reads pessimistic, and it
//   never sees vsync, compositing or audio. "The remaster holds 60 fps" claimed from it would be
//   a claim about a different loop. This plays the real one.
//
// LIMITATIONS
//   Headful only: headless Chrome stalls the music clock (main.js, launcher-inert) so show time
//   would not advance. Background/occlusion throttling is disabled by flag, but the machine must
//   otherwise be idle — another heavy process shows up here as misses. One run, one machine.
//
// STATUS: report tool, 2026-12-04.
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (!m) { console.error(`usage: fps-live.mjs [--width=1920] [--query=…] [--json]`); process.exit(2); }
  return [m[1], m[2] ?? true];
}));
const query = args.query ?? '?remaster';
const [winW, winH] = String(args.window ?? '1280x800').split('x').map(Number);
const MISS_MS = 1000 / 60 * 1.25;

// Installed before the page's own scripts: wrap rAF so the demo's callback is timed, and log
// every frame (timestamp, callback ms, show time, active clips).
const INSTRUMENT = () => {
  const log = [];
  window.__fpsLog = log;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((ts) => {
    const t0 = performance.now();
    cb(ts);
    const now = window.__energiaNow;
    log.push([ts, performance.now() - t0, now?.t ?? null, now?.active ? now.active.map((c) => c.id ?? c).join(' + ') : '']);
  });
};

await withPage({
  root: fromRepo('productions/energia/web'), query, headless: false,
  // the real window (no 800x600 emulation): the presenter sizes from it, as for a viewer
  width: winW, height: winH, viewport: null, defaultViewport: null,
  // fullscreen unless --window is given: what a viewer most likely watches, and the largest buffer
  extraArgs: [...(args.window ? [] : ['--start-fullscreen']), '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows'],
  beforeGoto: (page) => page.evaluateOnNewDocument(INSTRUMENT),
}, async ({ page, errors }) => {
  await page.waitForFunction(() => {
    const b = document.querySelector('#start');
    return b && !b.disabled && !/loading/.test(b.textContent);
  }, { timeout: 600000 });
  const gl = await page.evaluate(() => {
    const g = document.querySelector('canvas').getContext('webgl2');
    const d = g.getExtension('WEBGL_debug_renderer_info');
    return { renderer: d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER),
      buffer: `${g.drawingBufferWidth}x${g.drawingBufferHeight}`,
      window: `${innerWidth}x${innerHeight} CSS px at devicePixelRatio ${devicePixelRatio}` };
  });
  await page.click('#start');
  if (args.from) await page.evaluate((s) => window.__energiaClock.seek(s), Number(args.from));
  const stopAt = args.to ? Number(args.to) : Infinity;
  // polled from here: one in-page waitForFunction outlives puppeteer's 180 s protocol timeout
  const deadline = Date.now() + 900000;
  while (!(await page.evaluate((stop) => document.body.classList.contains('ended')
    || (window.__energiaNow?.t ?? 0) >= stop, stopAt))) {
    if (Date.now() > deadline) throw new Error('the show did not end within 15 minutes');
    await new Promise((r) => setTimeout(r, 2000));
  }
  const log = await page.evaluate(() => window.__fpsLog);

  // frames of the show proper: from the first frame with show time, to the end
  const frames = log.filter((f) => f[2] !== null && (!args.from || f[2] >= Number(args.from)));
  if (args.raw) (await import('node:fs')).writeFileSync(args.raw, JSON.stringify(frames));
  // show time stepping BACKWARDS between displayed frames (the clock is the <audio> element's):
  // main.js drops its displayed history on any such step
  const backSteps = frames.filter((f, i) => i && f[2] < frames[i - 1][2]).length;
  const rows = [];
  for (let i = 1; i < frames.length; i++) {
    rows.push({ interval: frames[i][0] - frames[i - 1][0], callback: frames[i][1], t: frames[i][2], clips: frames[i][3] });
  }
  const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
  const misses = rows.filter((r) => r.interval > MISS_MS);
  const showSeconds = rows.length ? rows.at(-1).t - rows[0].t : 0;
  const summary = {
    renderer: gl.renderer, buffer: gl.buffer, window: gl.window, query, frames: rows.length, showSeconds,
    fps: rows.length / (rows.reduce((a, r) => a + r.interval, 0) / 1000),
    intervalMs: { median: q(rows.map((r) => r.interval), 0.5), p95: q(rows.map((r) => r.interval), 0.95), p99: q(rows.map((r) => r.interval), 0.99), max: Math.max(...rows.map((r) => r.interval)) },
    callbackMs: { median: q(rows.map((r) => r.callback), 0.5), p95: q(rows.map((r) => r.callback), 0.95), max: Math.max(...rows.map((r) => r.callback)) },
    misses: misses.length, backSteps, errors,
  };
  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r.clips)) groups.set(r.clips, []);
    groups.get(r.clips).push(r);
  }
  const table = [...groups].map(([clips, rs]) => ({
    clips, frames: rs.length, from: Math.min(...rs.map((r) => r.t)), to: Math.max(...rs.map((r) => r.t)),
    intervalMed: q(rs.map((r) => r.interval), 0.5), intervalMax: Math.max(...rs.map((r) => r.interval)),
    callbackMed: q(rs.map((r) => r.callback), 0.5), callbackMax: Math.max(...rs.map((r) => r.callback)),
    misses: rs.filter((r) => r.interval > MISS_MS).length,
  })).sort((a, b) => a.from - b.from);
  // the worst seconds of show time, by misses
  const perSecond = new Map();
  for (const r of misses) perSecond.set(Math.floor(r.t), (perSecond.get(Math.floor(r.t)) ?? 0) + 1);
  const worst = [...perSecond].sort((a, b) => b[1] - a[1]).slice(0, 10);

  if (args.json) { process.stdout.write(JSON.stringify({ summary, table, worst, misses }, null, 1) + '\n'); return; }
  const f = (x) => x.toFixed(1);
  console.log(`energia live, ${summary.query}: ${summary.buffer} on ${summary.renderer}; window ${gl.window}`);
  console.log(`  ${summary.frames} frames over ${f(summary.showSeconds)} s of show = ${f(summary.fps)} fps average`);
  console.log(`  frame interval  median ${f(summary.intervalMs.median)}  p95 ${f(summary.intervalMs.p95)}  p99 ${f(summary.intervalMs.p99)}  max ${f(summary.intervalMs.max)} ms`);
  console.log(`  demo callback   median ${f(summary.callbackMs.median)}  p95 ${f(summary.callbackMs.p95)}  max ${f(summary.callbackMs.max)} ms (main-thread CPU)`);
  console.log(`  frames over ${f(MISS_MS)} ms (below 60 fps): ${summary.misses} of ${summary.frames} (${(100 * summary.misses / Math.max(1, summary.frames)).toFixed(2)}%)`);
  console.log(`  show time stepped backwards between frames: ${summary.backSteps} times`);
  if (errors.length) console.log(`  page errors: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`\n  span (s)        frames  interval med/max   callback med/max   misses   clips`);
  for (const r of table) {
    console.log(`  ${`${f(r.from)}–${f(r.to)}`.padEnd(15)} ${String(r.frames).padStart(6)}  ${`${f(r.intervalMed)}/${f(r.intervalMax)}`.padStart(15)}  ${`${f(r.callbackMed)}/${f(r.callbackMax)}`.padStart(16)}  ${String(r.misses).padStart(6)}   ${r.clips}`);
  }
  if (worst.length) console.log(`\n  worst seconds (misses): ${worst.map(([s, n]) => `${s}s:${n}`).join('  ')}`);
});
