// main.js — playback, and the inspector adapter.
//
// PLAYBACK. In the original the show clock is a wall-clock timer started together with the
// music, and the picture takes nothing else from the sound than the spectrum samples at the
// play cursor (work/re/NOTES.md "The clock"). So here: start the soundtrack, then render
// as fast as the display refreshes with now = seconds since it started. The show ends with
// the original's 'Finish' at 155 s.
//
// INSPECTOR (?inspect=1). A frame of this show depends on its history — effects start and
// stop on crossings between frames, particles and filters integrate — so render() rebuilds
// the show from its initial state and replays the clock schedule the oracle recordings use
// (0.5 s steps to t-1, then 0.1 s steps to t). That makes render() a pure function of t and
// every frame it draws directly comparable with an oracle recording at t.
import { Demo, SHOW_SECONDS } from './demo.js';
import { clockMicros, secondsOf } from './schedule.js';

const canvas = document.getElementById('c');
const status = document.getElementById('status');
const startEl = document.getElementById('start');   // the launcher's button
const params = new URLSearchParams(location.search);
const f = Math.fround;

export function scheduleTo(t) {
  const hold = Math.round(t * 1e6);
  const start = Math.max(0, hold - 1e6);
  const clocks = [...clockMicros({ ffStepUs: 500000, startUs: start, stepUs: 100000, holdUs: hold })].map(secondsOf);
  return clocks;
}

// REMASTER (default): render at the canvas's on-screen size in device pixels, 4:3, from
// 800x600 up to 2880x2160. ?scale=1 is the original 800x600 frame, exactly as verified;
// ?scale=<n> forces (800n x 600n). The inspector (?inspect=1) always runs at scale 1.
// the loading bar (index.html #bar, #status): a fraction and what is happening
const bar = document.querySelector('#bar > i');
function progress(fraction, label) {
  const pct = Math.round(Math.min(1, fraction) * 100);
  if (bar) bar.style.width = `${pct}%`;
  if (fraction < 1) { startEl.textContent = `loading ${pct}%`; status.textContent = label; }
}
const nextPaint = () => new Promise((r) => requestAnimationFrame(() => r()));

function renderScale() {
  if (params.has('inspect')) return 1;
  if (params.has('scale')) return Number(params.get('scale'));
  const px = canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1);
  return Math.min(3.6, Math.max(1, px / 800));
}

async function boot() {
  const scale = renderScale();
  const demo = await new Demo(canvas, { assetBase: './assets/', scale }).init(params.has('inspect') ? undefined : progress);
  window.__wunderbar = demo;
  if (params.has('inspect')) {
    document.documentElement.classList.add('headless');
    // verification hook: ?sabotage=placeholder marks UglyObject as unported (no-placeholders.mjs must notice)
    if (params.get('sabotage') === 'placeholder') demo.effects.find((e) => e.name === 'UglyObject').placeholder = true;
    installAdapter(demo); return;
  }
  // THE TITLE BACKGROUND: the show itself at 45 s, rendered through the oracle schedule and
  // left on the canvas (index.html dims it). play() resets the show before it starts.
  // Same frames as demo.run(scheduleTo(45)), in chunks, so the loading bar can move.
  const clocks = scheduleTo(45);
  demo.frame(0);
  for (let i = 0; i < clocks.length; i++) {
    demo.frame(clocks[i]);
    if (i % 8 === 7) { progress(0.9 + 0.1 * (i / clocks.length), 'rendering the title frame'); await nextPaint(); }
  }
  progress(1, 'ready');
  document.body.classList.add('ready');
  const w = demo.device.width; const h = demo.device.height;
  status.textContent = w === 800
    ? 'click to start — 800x600 (original)'
    : `click to start — ${w}x${h} remaster; ?scale=1 for the original 800x600`;
  startEl.disabled = false;
  startEl.textContent = 'play';
  let busy = false;
  const go = async () => { if (busy || document.body.classList.contains('playing')) return; busy = true; try { await play(demo); } finally { busy = false; } };
  startEl.addEventListener('click', go);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    if ((e.key === ' ' || e.key === 'Enter') && !startEl.disabled && e.target === document.body) { e.preventDefault(); go(); }
  });
}

async function play(demo) {
  document.body.classList.remove('ended');
  document.body.classList.add('playing');
  await demo.reset();
  await demo.soundtrack?.play(0);
  const t0 = performance.now();
  demo.frame(0);
  const tick = () => {
    const now = f((performance.now() - t0) / 1000);
    demo.frame(now);
    if (demo.finished || now > SHOW_SECONDS) {
      demo.soundtrack?.stop();
      document.body.classList.remove('playing');
      document.body.classList.add('ended');
      startEl.textContent = 'play again';
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function installAdapter(demo) {
  const effects = () => {
    const rows = [];
    for (const layer of demo.manager.layers) for (const e of layer.events) rows.push({ name: e.effect, phase: layer.name, start: e.start, dur: e.stop - e.start });
    return rows.sort((a, b) => a.start - b.start);
  };
  window.__demo = {
    id: 'wunderbar',
    schedule: () => effects().filter((r) => r.dur > 0).map((r) => ({ ...r, captureStart: r.start })),
    plan(step = 1) {
      const out = [];
      for (const r of effects()) for (let local = 0; local < r.dur; local += step) out.push({ part: r.name, phase: r.phase, local, captureTime: r.start + local });
      return out;
    },
    async render({ part, local }) {
      const row = effects().find((r) => r.name === part);
      const t = (row ? row.start : 0) + local;
      await demo.reset();
      demo.run(scheduleTo(t));
      return { t, ...this.state() };
    },
    state() {
      return {
        active: demo.manager.layers.map((l) => l.current?.name).filter(Boolean),
        placeholders: demo.effects.filter((e) => e.placeholder).map((e) => e.name),
        glError: demo.device.gl.getError(),
        warnings: [...demo.device.warnings],
      };
    },
  };
  window.__demoReady = true;
}

boot().catch((e) => { status.textContent = `failed to start: ${e.message}`; console.error(e); });
