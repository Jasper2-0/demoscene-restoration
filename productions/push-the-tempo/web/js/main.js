// main.js — playback, the title screen, and the inspector adapter.
//
// PLAYBACK. The show clock is the music position (audio.js): start the track, then render
// once per display refresh with now = the play position. The original's engine timer
// (read by Greeble) counts from engine start including the load; here it follows the
// music clock, as it does in every oracle recording (demo.js engineTime).
//
// INSPECTOR (?inspect=1). A frame depends on its history (one timeline event per layer per
// frame, integrating effects), so render() rebuilds the show and replays the schedule the
// oracle recordings use (0.2 s steps to t-1, then 0.1 s steps to t): a pure function of t,
// directly comparable with a recording f<t>.
import { Demo } from './demo.js';
import { clockMicros, musicSeconds, secondsOf } from './schedule.js';
import { Soundtrack } from './audio.js';
import { EFFECTS as TIMELINE } from './nds/timeline-data.js';
import { PLACEHOLDER_FILTERS } from './engine/postfx.js';
import { loadingScreen } from './nds/loading.js';

const canvas = document.getElementById('c');
const status = document.getElementById('status');
const startEl = document.getElementById('start');
const params = new URLSearchParams(location.search);

export function scheduleTo(t) {
  const hold = Math.round(t * 1e6);
  const micros = [...clockMicros({ ffStepUs: 200000, startUs: Math.max(0, hold - 1e6), stepUs: 100000, holdUs: hold })].slice(1);
  for (let i = 0; i < 4; i++) micros.push(micros.at(-1));
  return { clocks: micros.map(musicSeconds), qpc: micros.map(secondsOf) };
}

const bar = document.querySelector('#rule > i');
function progress(fraction, label) {
  const pct = Math.round(Math.min(1, fraction) * 100);
  if (bar) bar.style.width = `${pct}%`;
  startEl.style.setProperty('--p', `${pct}%`);
  startEl.title = fraction < 1 ? `loading ${pct}% — playable once everything is loaded` : '';
  if (fraction < 1) status.textContent = `loading ${pct}% · ${label}`;
}
const nextPaint = () => new Promise((r) => requestAnimationFrame(() => r()));

// REMASTER (default): the canvas's on-screen size in device pixels, 4:3, from 640x480 up to
// 2880x2160. ?scale=1 is the original 640x480 frame, exactly as verified.
function renderScale() {
  if (params.has('inspect')) return 1;
  if (params.has('scale')) return Number(params.get('scale'));
  const px = canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1);
  return Math.min(4.5, Math.max(1, px / 640));
}

async function boot() {
  // REMASTER FIX: the Outtro's Solar logo at 1:1 (the original stretches it to 4:3 and shears
  // it as it turns; nds/effects/outtro.js). On by default in the remaster, off at ?scale=1;
  // ?solar=4:3 / ?solar=1:1 overrides either.
  const scale = renderScale();
  const squareSolar = params.has('solar') ? params.get('solar') === '1:1' : scale !== 1;
  const demo = new Demo(canvas, { assetBase: './assets/', scale, squareSolar });
  await demo.init(params.has('inspect') ? undefined : (fr, l) => progress(fr * 0.85, l));
  window.__ptt = demo;
  if (params.has('inspect')) {
    document.documentElement.classList.add('headless');
    // ?sabotage=placeholder: Bloem reports itself unported — no-placeholders.mjs must notice
    if (params.get('sabotage') === 'placeholder') demo.effects.get('Bloem').placeholder = true;
    installAdapter(demo); return;
  }
  // THE ORIGINAL'S LOADING SCREEN (nds/loading.js) was presented by demo.init before the
  // effects loaded, and stays on the canvas until the show starts — the warm-ups draw
  // into the back buffer without a Present, as in the original.
  progress(0.86, 'decoding the soundtrack');
  demo.soundtrack = await new Soundtrack().load(await demo.assets.bytes('track.ogg'));
  demo.onMusicVolume = (p) => demo.soundtrack.setVolumePercent(p);
  await nextPaint();
  progress(1, 'ready');
  document.body.classList.add('ready');
  const w = demo.device.width; const h = demo.device.height;
  status.textContent = w === 640 ? 'click to start · 640x480 (original)' : `click to start · ${w}x${h} remaster`;
  startEl.disabled = false;
  startEl.textContent = 'play';
  let busy = false;
  const go = async () => { if (busy || startEl.disabled || document.body.classList.contains('playing')) return; busy = true; try { await play(demo); } finally { busy = false; } };
  startEl.addEventListener('click', go);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    if ((e.key === ' ' || e.key === 'Enter') && !startEl.disabled && e.target === document.body) { e.preventDefault(); go(); }
  });
}

async function play(demo) {
  startEl.disabled = true;
  status.textContent = 'starting…';
  await nextPaint();
  await demo.reset();                   // the effects rebuilt — the loading screen stays up meanwhile
  document.body.classList.add('playing');
  demo.player.frame(0);                 // main's frame before the music starts
  await demo.soundtrack.play();
  const tick = () => {
    const now = demo.soundtrack.showSeconds();
    demo.frame(now);
    if (demo.finished || now >= demo.soundtrack.seconds) {
      demo.soundtrack.stop();
      // back to the title: the engine draws the loading screen again
      demo.renderer.setRenderTarget(null);
      loadingScreen(demo).then(() => {
        document.body.classList.remove('playing');
        status.textContent = 'that was push the tempo';
        startEl.textContent = 'play again';
        startEl.disabled = false;
      });
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function installAdapter(demo) {
  const rows = () => {
    const starts = TIMELINE.filter((e) => e.layer === 'layer').map((e) => ({ name: e.name, start: e.start })).sort((a, b) => a.start - b.start);
    return starts.map((r, i) => ({ name: r.name, phase: 'layer', start: r.start, dur: (starts[i + 1]?.start ?? 142) - r.start }));
  };
  window.__demo = {
    id: 'push-the-tempo',
    schedule: () => rows().map((r) => ({ ...r, captureStart: r.start })),
    plan(step = 1) { const out = []; for (const r of rows()) for (let local = 0; local < r.dur; local += step) out.push({ part: r.name, phase: r.phase, local, captureTime: r.start + local }); return out; },
    async render({ part, local }) {
      const row = rows().find((r) => r.name === part);
      const t = (row ? row.start : 0) + local;
      await demo.reset();
      const { clocks, qpc } = scheduleTo(t);
      demo.run(clocks, qpc);
      return { t, ...this.state() };
    },
    state() {
      return {
        active: demo.player.layers.map((l) => l.current?.name).filter(Boolean),
        placeholders: [...[...demo.effects.values()].filter((e) => e.placeholder).map((e) => e.name), ...PLACEHOLDER_FILTERS, ...[...demo.textures.missing].map((n) => `texture ${n}`)],
        glError: demo.device.gl.getError(),
        warnings: [...demo.device.warnings],
      };
    },
  };
  window.__demoReady = true;
}

boot().catch((e) => { status.textContent = `failed to start: ${e.message}`; console.error(e); });
