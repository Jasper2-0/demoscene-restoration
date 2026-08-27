// state-of-mind — EXPERIMENTAL shell: native-resolution and GPU rendering.
//
// This is not the release. The release is ../../web/, which runs the show at
// 320x200 and presents it with an exact integer upscale; everything here is
// either unfinished or unverified. See ../README.md for what holds and what
// does not.
//
// Query params (in addition to the release ones, which all still work):
//   ?gpu           replay the full-screen composite chain in WebGL2 shaders at
//                  1600x1200 instead of block-replicating the 320x200 result.
//                  Runs at the default 60 Hz; override with ?rate= or ?original
//   ?gpugeo=1      also let the GPU draw the geometry, sprites and type.
//                  KNOWN WRONG -- see ../README.md
//   ?native        render natively at 1600x1200 on the CPU
//   ?native3d      also render the 3D parts natively (implies ?native). The
//                  city is ~17 ms/frame and the greets ~40, so pair it with
//                  ?rate=25 or 30 -- it will not hold 60 Hz.
//
// The engine is SHARED with the release, not forked: everything under
// ../../web/js/ is the same code the gates verify. What differs is this shell
// and the injected capture.

import { parseDat } from '../../web/js/dat.js';
import { createFidelity, frameForMs, RATE_25, RATE_30, RATE_50, RATE_60 } from '../../web/js/fidelity.js';
import { PHASES } from '../../web/js/show-data.js';
import { createPresenter } from '../../web/js/present.js';
import { createDebugOverlay } from '../../web/js/debug-overlay.js';
import { resolveRate } from '../../web/js/rate.js';
import { DATA_BASE } from '../../web/js/assets.js';
import { createGPUCapture } from './capture-gpu.js';
import { createGPURenderer } from './gpu/renderer.js';
import { createGPUFrame } from './gpu/frame.js';

const status = document.querySelector('#status');
const startBtn = document.querySelector('#start');
const canvas = document.querySelector('#screen');

const params = new URLSearchParams(location.search);
const fixedTime = params.has('t') ? Number(params.get('t')) : null;
const inspect = params.get('inspect') === '1';
const debug = params.has('debug');
const headless = fixedTime !== null || inspect;

const RATES = { 25: RATE_25, 30: RATE_30, 50: RATE_50, 60: RATE_60 };
// Same resolution as the release shell (../../web/js/main.js), which carries
// the full reasoning: 60 Hz for a viewer, 25 Hz for anything headless because
// the capture and the oracle goldens are of the 25 Hz show, and `?rate=`
// outranks both. `?gpu` continues to imply the remaster -- moving the
// composite chain to shaders exists to make 60 Hz affordable -- which is now
// simply the default rather than a departure from it.
const { hz: wantHz, remaster } = resolveRate(params, headless);
const rate = RATES[wantHz] ?? RATE_25;
const stepMs = rate.num / rate.den;

const wantGPU = params.has('gpu');
// Geometry, sprite and glyph capture. OFF by default, and that is a finding
// rather than caution: executing the path in headless Chrome (test/gpu.html)
// showed the composite chain reproducing the CPU EXACTLY -- 13 of 13 sampled
// frames, 100% of block centres -- while the drawing paths render a wrong
// image. They raise no GL error; they just do not match.
const wantGPUGeo = params.get('gpugeo') === '1';
// Native rendering is now an independent opt-in. It used to be implied by
// ?remaster, which made the 60 Hz show unaffordable for the heavy 3D parts by
// default -- the two are separate concerns and are separate flags.
const wantNative3d = params.has('native3d');
const wantNative = wantNative3d || params.has('native');

// The GPU path owns the canvas outright when enabled: it renders into its own
// targets and blits, so the upload-and-scale presenter would only fight it for
// the GL context.
const gpu = wantGPU ? createGPURenderer(canvas) : null;
const gpuFrame = gpu ? createGPUFrame(gpu) : null;
if (gpu) { canvas.width = 1600; canvas.height = 1200; }
const presenter = gpu ? null : createPresenter(canvas, {
  mode: params.get('present') === '2d' ? '2d' : 'webgl',
  scale: params.get('scale'),
});

try {
  const [datBytes, ffx, sprites, lines] = await Promise.all([
    fetch(`${DATA_BASE}src/w32/mind.dat`).then((r) => { if (!r.ok) throw new Error('mind.dat: run work/unpack.mjs'); return r.arrayBuffer(); }),
    fetch(`${DATA_BASE}unpacked/ffx.json`).then((r) => { if (!r.ok) throw new Error('ffx.json: run work/unpack.mjs'); return r.json(); }),
    fetch(`${DATA_BASE}unpacked/sprites.json`).then((r) => { if (!r.ok) throw new Error('sprites.json: run work/unpack.mjs'); return r.json(); }),
    fetch(`${DATA_BASE}unpacked/lines.json`).then((r) => { if (!r.ok) throw new Error('lines.json: run work/unpack.mjs'); return r.json(); }),
  ]);
  const dat = parseDat(new Uint8Array(datBytes));

  // A capture is injected only when something wants one. Without it the engine
  // runs with its null object and this shell is just the release shell with a
  // native-resolution presenter.
  const capture = (wantGPU || wantGPUGeo)
    ? createGPUCapture({ records: wantGPUGeo })
    : undefined;
  // Matches the release shell: the weld is OFF unless ?weld=1 asks for it.
  // Kept in step deliberately -- the experimental shell exists to compare
  // renderers, and a different geometry default would confound that.
  const weld = params.get('weld') === '1';
  const engine = createFidelity({ dat, ffx, sprites, lines, rate, remaster,
    native: wantNative, native3d: wantNative3d, capture, weld });
  engine.setSchedule(PHASES);
  engine.reset();

  let lastBlitFrame = -1, nativeShown = 0, gpuFailed = null;
  function blit() {
    if (gpu) {
      try {
        const c = engine.capture;
        const drew = gpuFrame.draw(c.log, c.snapshots, c.layers, engine.tables,
          engine.nativeValid ? engine.frameNative : null,
          engine.dspMaps, wantGPUGeo ? c.geometry : null);
        if (drew) { lastBlitFrame = engine.state ? engine.state.frame : -1; return; }
      } catch (err) {
        // One failure is enough: report it once and stop trying, rather than
        // throwing sixty times a second into a console nobody is reading.
        //
        // There is no falling back to the CPU presenter here: the GPU path
        // took a webgl2 context on this canvas, and a canvas cannot then hand
        // out a webgl or 2d one. So say so in the status line instead of
        // leaving a black screen with the reason only in the console.
        if (!gpuFailed) {
          gpuFailed = err;
          console.error('GPU path failed:', err);
          status.textContent = `GPU path failed — reload without ?gpu. ${err.message}`;
        }
      }
    }
    if (!presenter) {
      // GPU mode with nothing composited this frame (a part whose loop does no
      // full-screen mixing). Not an error; there is simply nothing new to put
      // up, so leave the last frame on screen.
      lastBlitFrame = engine.state ? engine.state.frame : -1;
      return;
    }
    // A part opts into native rendering per frame. The 2d fallback has a
    // 320x200 backing store and cannot present a native frame at all, so it
    // always gets the fidelity one.
    if (engine.nativeValid && presenter.kind !== '2d') {
      presenter.present(engine.frameNative, engine.nativeSize.w, engine.nativeSize.h);
      nativeShown++;
    } else {
      presenter.present(engine.frame565);
    }
    lastBlitFrame = engine.state ? engine.state.frame : -1;
  }

  function renderShowSeconds(seconds) {
    const frame = Math.max(0, frameForMs(seconds * 1000, rate));
    engine.advanceTo(frame);
    const s = engine.state;
    // Always blit under inspect -- see the note on the same line in
    // ../../web/js/main.js. A skipped blit hands the tooling a discarded
    // WebGL drawing buffer, which reads as black and scores as a defect.
    if (inspect || s.frame !== lastBlitFrame) blit();
    return s;
  }

  function renderShowSecondsInstrumented(seconds, ticks) {
    const target = Math.max(0, frameForMs(seconds * 1000, rate));
    let cur = engine.state ? engine.state.frame : -1;
    while (cur < target) {
      cur++;
      const t0 = performance.now();
      engine.advanceTo(cur);
      const s = engine.state;
      ticks.push({ ms: performance.now() - t0, phase: s.phase });
      if (s.frame !== cur) break;
    }
    const s = engine.state;
    let presentMs = 0;
    if (s.frame !== lastBlitFrame) {
      const p0 = performance.now();
      blit();
      presentMs = performance.now() - p0;
    }
    return { state: s, presentMs };
  }

  if (inspect) {
    const rows = [];
    for (let i = 0; i < PHASES.length - 1; i++) {
      const p = PHASES[i];
      if (p.t < 0) break;
      // The last real phase would take its duration from the { t: -1 } exit
      // sentinel and come out negative -- see ../../web/js/main.js.
      if (PHASES[i + 1].t < 0) break;
      rows.push({
        name: p.name, phase: i,
        start: p.t / 1000,
        dur: (PHASES[i + 1].t - p.t) / 1000,
        captureStart: p.t / 1000,
      });
    }
    let last = null;
    window.__demo = {
      id: 'state-of-mind-gpu',
      schedule: () => rows,
      async render({ part, local }) {
        const row = rows.find((r) => r.name === part);
        if (!row) return null;
        last = renderShowSeconds(row.start + local);
        return { ...last };
      },
      state: () => last,
      features: {},
    };
    window.__demoReady = true;
    status.textContent = 'inspect mode';
  } else if (fixedTime !== null) {
    const s = renderShowSeconds(fixedTime);
    status.textContent = `t=${fixedTime.toFixed(2)} phase=${s.phase}${s.unported ? ' (unported part)' : ''}`;
  } else {
    startBtn.hidden = false;
    status.textContent = 'ready — experimental build';
    startBtn.addEventListener('click', async () => {
      startBtn.hidden = true;
      const audioCtx = new AudioContext();
      const mp3 = dat.get('mind.mp3');
      const buf = await audioCtx.decodeAudioData(mp3.slice().buffer);
      const srcNode = audioCtx.createBufferSource();
      srcNode.buffer = buf;
      srcNode.connect(audioCtx.destination);
      const t0 = audioCtx.currentTime + 0.1;
      srcNode.start(t0);
      const overlay = debug ? createDebugOverlay({ stepMs, phases: PHASES }) : null;
      let shown = 0, statTime = 0, shownPerSec = 0;
      let lastFrame = -1;
      const tick = () => {
        const t = audioCtx.currentTime - t0;
        if (t >= 0) {
          if (overlay) {
            const ticks = [];
            const { state: s, presentMs } = renderShowSecondsInstrumented(t, ticks);
            overlay.sample({ ticks, presentMs, showTime: t, now: performance.now() });
            if (s.frame !== lastFrame) { shown++; lastFrame = s.frame; }
            if (t - statTime >= 1) { shownPerSec = shown; shown = 0; statTime = t; }
            overlay.render({ showTime: t, frame: s.frame, phase: s.phase, shownPerSec });
            if (status.textContent !== '') status.textContent = '';
          } else {
            const s = renderShowSeconds(t);
            const statLine = s.unported ? 'part not yet ported' : '';
            if (status.textContent !== statLine) status.textContent = statLine;
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  if (!headless) blit();
} catch (error) {
  status.textContent = error.message;
  throw error;
}
