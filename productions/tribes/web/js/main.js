// tribes — the shell.
//
// FIRST LEG: audio, clock and script only. Nothing is rendered yet -- the
// UEXP scene format and the software rasteriser are both still unbuilt (see
// work/re/NOTES.md), so the framebuffer stays black on purpose and the page's
// job is to prove the SYNC MODEL, which is the part most likely to be subtly
// wrong and the most expensive to debug once geometry is on top of it.
//
// The show is sequenced by the module's position, not by elapsed time: the
// engine's cue dispatcher compares each cue against counters that live in the
// sound system's own data. So the frame loop here reads the replayer's
// position and hands it to the cursor, which is exactly the original's shape.
//
// URL parameters:
//   ?build=final|party   which container to read (default final)
//   ?script=1|2          SCRIPT.UNR or SCRIPT2.UNR (default 1)
//   ?present=2d          force the canvas fallback presenter
//   ?scale=1600|3200     backbuffer width
//   ?inspect=1           install window.__demo and render headlessly
//   ?mute=1              build the clock but do not connect audio output

import { AssetCatalog } from './shared/asset-catalog.js';
import { XmPlayer } from './shared/xm.js';
import { W, H } from './screen.js';
import { createPresenter } from './present.js';
import { parseScript, CueCursor, partsFromCues } from './script.js';
import { ScriptClock, unreachableCues } from './xm-clock.js';
import { DATA_BASE, MANIFEST } from './assets.js';

const qs = new URLSearchParams(location.search);
const inspect = qs.get('inspect') === '1';
const muted = qs.get('mute') === '1' || inspect;
const build = qs.get('build') === 'party' ? 'party' : 'final';
const scriptNo = qs.get('script') === '2' ? 2 : 1;

const canvas = document.getElementById('screen');
const status = document.getElementById('status');
const presenter = createPresenter(canvas, {
  mode: qs.get('present') === '2d' ? '2d' : 'webgl',
  scale: qs.get('scale'),
  // Headless paths are screenshotted long after the draw, so the drawing
  // buffer has to survive compositing or toDataURL returns solid black.
  capture: inspect || qs.has('t'),
});

// The framebuffer. RGB565, the demo's own layout, uploaded verbatim.
const frame = new Uint16Array(W * H);

const state = { player: null, clock: null, cursor: null, parts: [], script: null, log: [] };

async function boot() {
  const manifest = await fetch(new URL(MANIFEST, import.meta.url)).then((r) => r.json());
  // AssetCatalog folds case and indexes bare basenames, which is what the DOS
  // 8.3 names in the scripts need.
  const entries = manifest.assets.filter((a) => a.build === build);
  const catalog = new AssetCatalog(new URL(DATA_BASE, import.meta.url).href, entries);

  const scriptName = scriptNo === 2 ? 'SCRIPT2.UNR' : 'SCRIPT.UNR';
  const moduleName = scriptNo === 2 ? 'ALEX.XM' : 'BEGIN.XM';

  // AssetCatalog.loadBytes resolves to an ArrayBuffer (it returns
  // response.arrayBuffer()), while XmPlayer.parse calls b.subarray() and so
  // needs a VIEW. These two shared modules had not been used together before;
  // wrapping here is the seam between them.
  const scriptBytes = new Uint8Array(await catalog.loadBytes(scriptName));
  const parsed = parseScript(new TextDecoder('latin1').decode(scriptBytes), scriptName);
  state.script = parsed;
  state.cursor = new CueCursor(parsed.cues);
  state.parts = partsFromCues(parsed.cues);

  const moduleBytes = new Uint8Array(await catalog.loadBytes(moduleName));
  const context = new (window.AudioContext || window.webkitAudioContext)();
  state.player = new XmPlayer(moduleBytes, context.sampleRate);
  state.clock = new ScriptClock(state.player, state.cursor);

  // A cue the module can never reach STALLS the cursor, which looks exactly
  // like a hang. Report rather than hide: SCRIPT2.UNR is known to address bars
  // past ALEX.XM's song length and that discrepancy is still unexplained.
  const unreachable = unreachableCues(parsed.cues, state.player);
  if (unreachable.length) {
    console.warn(`[tribes] ${unreachable.length} cue(s) the module cannot reach`, unreachable);
  }

  if (!muted) {
    const node = context.createScriptProcessor(4096, 0, 2);
    node.onaudioprocess = (e) => {
      state.player.render(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1),
        e.outputBuffer.length);
    };
    node.connect(context.destination);
    document.body.addEventListener('click', () => context.resume(), { once: true });
  }

  // Published for the boot gate: the browser-side parse must agree with the
  // node-side one, so the count is an observable rather than an internal.
  window.__tribes = { cues: parsed.cues.length, parts: state.parts.length, build, script: scriptName };

  if (inspect) installAdapter();
  requestAnimationFrame(loop);
  window.__demoReady = true;
}

function drawFrame() {
  // Nothing to rasterise yet. The frame is cleared rather than left stale so
  // that what reaches the canvas is always this frame, never the previous one.
  frame.fill(0);
  presenter.present(frame, W, H);
}

function loop() {
  const entered = state.clock.tick();
  for (const cue of entered) {
    state.log.push(cue);
    if (state.log.length > 200) state.log.shift();
  }
  drawFrame();
  if (status) {
    const s = state.clock.state();
    const cur = state.cursor.current;
    status.textContent = `${build} ${state.script.source}  bar ${s.bar} tick ${s.tick}`
      + `  cue ${s.cue + 1}/${s.cues}  ${cur ? cur.verb : '-'}`
      + `${cur?.args?.length ? ' ' + cur.args.join(' ') : ''}`
      + `${cur?.comment ? '   ; ' + cur.comment : ''}`;
  }
  requestAnimationFrame(loop);
}

// The inspector contract (tools/inspect/ADAPTER.md). Provisional: with no
// reference capture registered yet, captureStart mirrors start rather than
// carrying a measured offset, and the seconds are DERIVED from the module's
// speed/bpm rather than observed. Both become real once captures[] exists.
function installAdapter() {
  const rowSeconds = () => (state.player.speed * 2.5) / state.player.bpm;
  const secondsFor = (bar, tick) => {
    let rows = 0;
    for (let order = 0; order < bar && order < state.player.songLength; order++) {
      rows += state.player.patterns?.[state.player.order?.[order]]?.rows ?? 64;
    }
    return (rows + tick) * rowSeconds();
  };
  const rows = state.parts.map((p, i) => {
    const start = secondsFor(p.bar, p.tick);
    const next = state.parts[i + 1];
    const end = next ? secondsFor(next.bar, next.tick) : start + 10;
    return { name: p.name, phase: i, start, dur: Math.max(0, end - start), captureStart: start };
  });
  window.__demo = {
    id: 'tribes',
    schedule: () => rows,
    async render({ part, local }) {
      const row = rows.find((r) => r.name === part);
      if (!row) return null;
      // Deterministic and independent of previous calls: rebuild the player and
      // fast-forward with skip(), which advances tracker state without mixing.
      state.player.reset?.();
      state.cursor.reset();
      state.player.skip(Math.floor((row.start + local) * state.player.sampleRate));
      state.clock.tick();
      drawFrame();
      return state.clock.state();
    },
    state: () => state.clock?.state() ?? null,
    features: {},
  };
}

boot().catch((err) => {
  console.error(err);
  if (status) status.textContent = `boot failed: ${err.message}`;
});
