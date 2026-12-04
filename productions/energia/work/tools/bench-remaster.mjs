// bench-remaster.mjs — what a frame of Energia costs, across the whole show, at a given render size.
//
// PURPOSE / INVOCATION:
//   node productions/energia/work/tools/bench-remaster.mjs                 1920x1440 (?remaster=1920)
//   node productions/energia/work/tools/bench-remaster.mjs --width=640     the authentic size
//   node productions/energia/work/tools/bench-remaster.mjs --step=0.1 --from=56 --to=157
//   node productions/energia/work/tools/bench-remaster.mjs --profile=60,90 [--top=25]
//       CPU-profile (Chrome DevTools Profiler) the frames between show seconds 60 and 90 and
//       print the hottest functions by self time.
//   --json  machine-readable rows.
//
// MODE:       REPORT — prints timings; it has no threshold and never exits 1 on a slow frame.
// OBSERVABLE: renderAt(seconds, { history }) — the call the player's own loop makes — with the
//             history the live loop would hold at that instant (every 1/60 s displayed so far),
//             so the integrating modes (mode 4's particle replay, the fade) do the work they do
//             in playback. Per frame: `cpuMs` = JavaScript submission (performance.now around
//             the call), `syncMs` = the same plus a 1-pixel readPixels, which waits for the GPU.
// UNITS:      milliseconds per frame; show seconds for --from/--to/--profile.
//
// FALSE FINDING PREVENTED: benchmarking random-access renders without history. Mode 4 replays
// its whole call sequence every frame (integrating-clock.js); an instant rendered cold replays a
// short or empty list and reads cheap, while the player at that instant replays thousands.
//
// LIMITATIONS: headless Chrome on this machine's GPU (ANGLE/Metal on macOS), one backbuffer;
// syncMs serialises CPU and GPU, so it over-states what a pipelined browser frame costs and
// under-states nothing — it is the "could this frame be GPU-bound" upper bound. Timings vary
// with the machine; compare runs on the same one.
//
// STATUS: new 2026-12-04, asked for to find remaster frames over 16 ms.
import fs from 'node:fs';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const argv = process.argv.slice(2);
const opt = (n, d) => { const a = argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const width = Number(opt('width', 1920)), step = Number(opt('step', 0.25));
const from = Number(opt('from', 0)), to = opt('to', null);
const profile = opt('profile', null), top = Number(opt('top', 25));
const asJson = argv.includes('--json');
const FPS = 60;

await withPage({ root: fromRepo('productions/energia/web'), query: `?inspect=1&remaster=${width}`,
  viewport: { width: 640, height: 480 } }, async ({ page, errors }) => {
  await page.waitForFunction('window.__demoReady === true', { timeout: 600000 });
  const showEnd = await page.evaluate(() => Math.max(...window.__demo.schedule().map((c) => c.start + c.dur)));
  const end = to === null ? showEnd : Number(to);

  // in-page: the live loop's history up to t (every displayed 1/60 s instant), then one frame
  await page.evaluate((FPS) => {
    const gl = document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4);
    window.__bench = (t) => {
      const history = [];
      for (let i = 0; i / FPS < t; i++) history.push(i / FPS);
      const t0 = performance.now();
      const info = window.__energiaRenderAt(t, { history: history.length ? history : null });
      const t1 = performance.now();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const t2 = performance.now();
      return { t, cpuMs: t1 - t0, syncMs: t2 - t0, active: info.active };
    };
  }, FPS);
  const size = await page.evaluate(() => { const c = document.querySelector('canvas'); return `${c.width}x${c.height}`; });

  if (profile) {
    const [a, b] = profile.split(',').map(Number);
    const cdp = await page.target().createCDPSession();
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await page.evaluate((a) => window.__bench(a), a);   // warm
    await cdp.send('Profiler.start');
    const frames = await page.evaluate((a, b, FPS) => {
      const out = []; for (let t = a; t < b; t += 1 / FPS * 6) out.push(window.__bench(t)); return out;
    }, a, b, FPS);
    const { profile: prof } = await cdp.send('Profiler.stop');
    const byId = new Map(prof.nodes.map((n) => [n.id, n]));
    const self = new Map();
    const dt = prof.timeDeltas; let total = 0;
    prof.samples.forEach((id, i) => {
      const n = byId.get(id), f = n.callFrame, ms = (dt[i] ?? 0) / 1000; total += ms;
      const key = `${f.functionName || '(anonymous)'}  ${f.url.split('/').slice(-2).join('/')}:${f.lineNumber + 1}`;
      self.set(key, (self.get(key) ?? 0) + ms);
    });
    const cpu = frames.map((f) => f.cpuMs).sort((x, y) => x - y), sync = frames.map((f) => f.syncMs).sort((x, y) => x - y);
    console.log(`profile ${a}–${b} s at ${size}: ${frames.length} frames, cpu median ${cpu[cpu.length >> 1].toFixed(1)} ms `
      + `max ${cpu.at(-1).toFixed(1)}, sync median ${sync[sync.length >> 1].toFixed(1)} max ${sync.at(-1).toFixed(1)}`);
    console.log(`self time, top ${top} (of ${total.toFixed(0)} ms sampled):`);
    for (const [k, ms] of [...self].sort((x, y) => y[1] - x[1]).slice(0, top))
      console.log(`  ${ms.toFixed(1).padStart(8)} ms  ${(100 * ms / total).toFixed(1).padStart(5)}%  ${k}`);
    return;
  }

  const rows = [];
  await page.evaluate((t) => window.__bench(t), from);   // warm: first-render allocations
  for (let t = from; t <= end; t += step) {
    const chunk = [];
    for (let k = 0; k < 40 && t <= end; k++, t += step) chunk.push(t);
    t -= step;
    rows.push(...await page.evaluate((ts) => ts.map((x) => window.__bench(x)), chunk));
  }
  if (asJson) { process.stdout.write(JSON.stringify({ size, rows }) + '\n'); return; }

  const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  console.log(`energia at ${size}, ${rows.length} frames every ${step} s from ${from} to ${end.toFixed(1)} s`
    + `${errors.length ? `, ${errors.length} page errors` : ''}`);
  console.log(`  cpu  median ${q(rows.map((r) => r.cpuMs), 0.5).toFixed(1)}  p95 ${q(rows.map((r) => r.cpuMs), 0.95).toFixed(1)}  max ${Math.max(...rows.map((r) => r.cpuMs)).toFixed(1)} ms`);
  console.log(`  sync median ${q(rows.map((r) => r.syncMs), 0.5).toFixed(1)}  p95 ${q(rows.map((r) => r.syncMs), 0.95).toFixed(1)}  max ${Math.max(...rows.map((r) => r.syncMs)).toFixed(1)} ms`);
  // by active-clip combination: where the time goes
  const groups = new Map();
  for (const r of rows) {
    const k = r.active.join(' + ') || '(nothing)';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  console.log('\n  frames  cpu med/max   sync med/max   >16ms  span (s)        active clips');
  for (const [k, rs] of [...groups].sort((a, b) => Math.max(...b[1].map((r) => r.syncMs)) - Math.max(...a[1].map((r) => r.syncMs)))) {
    const over = rs.filter((r) => r.syncMs > 16).length;
    console.log(`  ${String(rs.length).padStart(6)}  ${q(rs.map((r) => r.cpuMs), 0.5).toFixed(1).padStart(5)}/${Math.max(...rs.map((r) => r.cpuMs)).toFixed(1).padEnd(6)}`
      + `${q(rs.map((r) => r.syncMs), 0.5).toFixed(1).padStart(6)}/${Math.max(...rs.map((r) => r.syncMs)).toFixed(1).padEnd(6)} ${String(over).padStart(5)}  `
      + `${rs[0].t.toFixed(1).padStart(6)}–${rs.at(-1).t.toFixed(1).padEnd(6)}  ${k}`);
  }
});
