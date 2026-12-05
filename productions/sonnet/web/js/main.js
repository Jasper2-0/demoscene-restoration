// main.js — Sonnet (threestate, Assembly 2001 64k) — the runtime.
//
//   live XM playback  ->  AUDIBLE music position  ->  timeline tick  ->  render
//
// The original's main loop (ENGINE.md) is exactly that: read `(order << 8) | row`
// from the MiniFMOD player, run every event whose timestamp has passed, then draw
// sixteen layer passes. Nothing here is on a wall clock.
//
// Query parameters
//   ?pos=0xNNN         render ONE frame at that music position, no audio
//   ?debug             stats overlay
//   (default)          THE REMASTER, on the live page: textures re-generated at 2x,
//                      the font atlas at 2x, and the render scale following the
//                      display up to 2x (1280x960). A measured page (?inspect, ?pos)
//                      keeps every one of those at 1 — see REMASTER_DEFAULT below.
//   ?original          the original, exactly: an alias of ?quality=original below.
//   ?quality=original  the original's own BEHAVIOUR as well as its resolution: the
//                      undrawn flower stem, the vertex-normal ground mask, and a
//                      hard 640x480 backbuffer. The default already renders at the
//                      original's resolution, so this reverts the CORRECTIONS too.
//   ?texscale=1|2|4    texture generation scale (default 2 live, 1 when measured).
//                      Every texgen program is RE-EVALUATED at that resolution —
//                      see re/REMASTER_WIRING.md. Ignored under ?quality=original.
//   ?fontscale=1|2|4|8 font atlas scale (default 2 live, 1 when measured). Separate from
//                      ?texscale — see the ATLAS_SCALE note below for why.
//   ?render=N          pin the render scale (1 = 640x480; 6 = 3840x2880). Default: the
//                      window, capped at 2, live; 1 when measured.
//   ?bg=RRGGBB         paint the backbuffer (verification aid; the demo clears black)
//   ?skip=0,3          omit timeline objects by index (verification aid)
//   ?audio=party       the authentic stereo-panning bug as it played at the party
//                      (default: the fixed module)
//   ?assets=baked      download baked/tex/11.png and extracted/sonnet.xm instead of
//                      generating them. The fallback path and the regression corpus
//                      — see js/assets.js.  (default: generate)
//   ?preload=0|1       force the loading screen off / on. It is on for playback and
//                      off for the single-frame capture path.
//
// Exposed for headless capture: window.__sonnetReady, window.__sonnetRender(pos, ms),
// window.__sonnetClock, window.__sonnetTimings.

import { MiniD3D8 } from './minid3d8.js';
import { Timeline, seek, positionToSeconds, secondsToPosition, END_POSITION, SCENE_BANDS }
  from './timeline.js';
import { TextEngine } from './text.js';
import { Compositor } from './compositor.js';
import { XmPlayer } from './xm.js';
import { Preloader } from './preloader.js';
import { buildAtlas, buildModule, warmTextures, allTextureIds } from './assets.js';
// Only for the verification harness's RNG snapshot/restore (see __sonnetRenderSeq).
import * as MG from '../../work/js/meshgen.mjs';

const params = new URLSearchParams(location.search);
// `?original` is the visitor-facing spelling (the title card links to it, as
// energia's does); `?quality=original` is the one every tool, gate, baseline and
// sweep tag is keyed on. They are the same switch: both select the authentic path.
const AUTHENTIC = params.has('original') || params.get('quality') === 'original';
// Which of the two this page is, on the document before first paint: the title card
// offers the OTHER one, and launcher_test.mjs reads it to prove the alias selects
// the authentic path (frames alone barely tell the two apart at most positions).
document.documentElement.dataset.version = AUTHENTIC ? 'original' : 'remaster';
const DEBUG = params.has('debug');
const POS_PARAM = params.get('pos');
// ?inspect=1 installs the production-agnostic tooling adapter (window.__demo,
// tools/inspect/ADAPTER.md). Sonnet's headless path was already gated on ?pos=,
// which renders ONE position and stops; inspect takes the same branch but
// renders nothing until asked, so the caller drives every frame.
const INSPECT = params.has('inspect');
const HEADLESS = POS_PARAM !== null || INSPECT;
// A harness page has no title card and no poster (index.html's html.headless rules).
// Set here, at module scope, before anything can paint: a card left on a measured
// path would sit over the canvas for anything that COMPOSITES the page rather than
// reading the drawing buffer, and the frame would look plausible and be wrong.
if (HEADLESS) document.documentElement.classList.add('headless');

// THE REMASTER IS THE DEFAULT on the live page (owner's decision 2026-12-05,
// re/REMASTER.md, reversing the 2026-08-21 amendment). It changes DEFAULTS only:
//   - never under ?original / ?quality=original (AUTHENTIC wins, always);
//   - never on a measured page (?inspect, ?pos): every gate, baseline, sweep and
//     recorder in the repo drives those, and they keep the original's scales, so no
//     evidence recorded before this switch changes meaning;
//   - an explicit ?texscale= / ?fontscale= / ?render= still wins everywhere.
// So "the remaster" here is exactly the opt-ins that already existed, measured in
// REMASTER_WIRING §6, now chosen for a visitor who asks for nothing.
const REMASTER_DEFAULT = !AUTHENTIC && !HEADLESS;
const PARTY = params.get('audio') === 'party';
const ASSET_MODE = params.get('assets') === 'baked' ? 'baked' : 'generated';
// The D3D-correct inverse-transpose normal transform + FUN_0040e923's shadow
// bake. They are ONE change — each alone measures as a regression, together
// 0x0738 goes 26.54 -> 17.31 (re/scenes/REVIEW_FIXES.md 2f/2g).
//
// DEFAULT since 2026-08-10, after a three-round Safari debugging saga worth
// recording because the lesson is not about lighting at all.
//
// Enabling this made `boot()` slow enough (the 16-pass shadow bake, ~2.7 s on
// V8 and several times that on JavaScriptCore) to cross Safari's transient
// activation deadline, which detonated a LATENT ordering bug: the AudioContext
// was constructed after `await boot(...)`, outside the click gesture. It was
// only ever correct by accident, and the bake merely removed the margin that
// had been hiding it. Symptom: black screen and no audio, because the video
// clock is tagged off audio. See the long comment at the AudioContext.
//
// Reverting the bake would have "fixed" that while leaving the real defect
// armed for the next slow thing added to boot. It is fixed at the source now.
//
// Worth it: RMSE 26.54 -> 17.32 at 0x0738. `?lighting=legacy` is the escape
// hatch, kept so the two normal-transform paths stay A/B-able.
const LIGHTING_MODE = params.get('lighting') === 'legacy' ? 'legacy' : 'fixed';
// Generate textures lazily, in the original's stream order, instead of warming
// them up front. `?prewarm=1` restores the old behaviour for A/B measurement.
// (kept: `?prewarm=0` skips the pre-warm entirely, generating lazily instead)
const SKIP_PREWARM = params.get('prewarm') === '0';
// The precalc disk cache — see web/js/warmstore.js for the equivalence
// argument.  `?warm=` 0 = cold (the blessed-baseline mode) | 1 = load, loud on
// miss | record = cold boot that records for test/bake_warmstore.mjs | default
// = auto (load if a fresh store exists, otherwise cold with a console.info).
const WARM_MODE = (() => {
  const w = params.get('warm');
  if (w === '0') return 'off';
  if (w === 'record') return 'record';
  if (w === '1') return 'load-loud';
  // auto only on local hosts: the store is a dev/harness artifact and a
  // deployed page should not probe for a manifest it will never have.
  const h = location.hostname;
  return (h === '127.0.0.1' || h === 'localhost' || h === '') ? 'auto' : 'off';
})();

export const SETTLE_MS = 1000 * (6 * 2.5 / 92) / 2;   // half a row

// Data roots, derived from THIS MODULE's URL rather than the page's.
//
// `main.js` always sits at <root>/web/js/main.js, so `../../work/` is the work
// root and `../assets/` is its own asset dir — true wherever index.html lives.
// It used to be the literal '../', i.e. relative to `location.href`, which
// silently required the page to be at web/index.html; that assumption is
// what a deploy with index.html at the site root breaks. Absolute hrefs are fine
// at every consumer (`fetch`, `new URL(x, location.href)`, the `root` option).
const ROOT = new URL('../../work/', import.meta.url).href;
const ASSETS = new URL('../assets/', import.meta.url).href;

// --------------------------------------------------------------------- texture scale
// The remaster's whole point (re/REMASTER.md §3, re/REMASTER_WIRING.md).  ONE number,
// read here and pushed into scene7.js's `setTexScale` before anything is generated:
//
//   ?quality=original   ->  1   byte-identical, the regression guard
//   ?inspect / ?pos     ->  1   every measured page: the original's own texels
//   default (live page) ->  2   THE REMASTER (REMASTER_DEFAULT above, 2026-12-05)
//   ?texscale=1|2|4         explicit, wins everywhere except the authentic path
//
// HISTORY: from 2026-08-21 to 2026-12-05 the live default was 1. It was 2 before, and
// REMASTER_WIRING §6 still recommends 2 on the visible-gain evidence — that
// measurement stands and is not being disputed. What changed is the question: this
// site publishes the demo AS IT WAS, and a resolution nobody in 2001 could have seen
// is a different artefact, however good it looks. The finer grids stay one query
// parameter away and nothing about the wiring is removed.
//
// It is a texture scale, not an upscale: the generators are run again at the finer
// grid, which is the honest kind of remaster.  `scale === 1` inside runTexgen forces
// the literal 3x3 convolution kernel and the native noise path, so the authentic
// path is the original code, not a special case of the remaster one.
// The font atlas gets its own scale, separate from TEX_SCALE, because the demo IS a
// poem: type is the content, it is drawn large and scaled per item, and it is the one
// asset whose "true" higher-resolution form genuinely exists (the real Times New Roman
// outlines) rather than being a finer sampling of a generator.
//
// It is free of the usual remaster caveats. The consumer SCANS the atlas for glyph
// extents (FUN_00406c98, text.js §column scan) instead of trusting stored metrics, so
// a supersampled atlas lays out identically — and `K.U_TO_PX = 2048` stays at the
// ORIGINAL 2048 because it is a unit (u fraction -> screen px), not a resolution.
//
// Cost is real: 2048x512 at scale S is S^2 * 4 MB of texture. 4x = 67 MB.
//
// It follows TEX_SCALE's policy: 2 on the live page (the remaster default), 1 on
// every measured page and on the authentic path. Everything above about the atlas
// being the ONE asset with a genuine higher-resolution form is why 2 is the
// remaster's choice; 1 is what the original showed.
const ATLAS_SCALE = (() => {
  if (AUTHENTIC) return 1;              // the regression guard wins, always
  const q = params.get('fontscale');
  const n = q === null ? (REMASTER_DEFAULT ? 2 : 1) : parseInt(q, 10);   // 2, 4, 8 via ?fontscale=
  return [1, 2, 4, 8].includes(n) ? n : 1;
})();
const TEX_SCALE = (() => {
  // ?quality=original is the regression guard for the entire remaster, so it wins
  // over ?texscale unconditionally. There is no query string that makes the
  // authentic path generate anything other than the original's own texels.
  if (AUTHENTIC) return 1;
  const q = params.get('texscale');
  if (q !== null) {
    const v = Number(q);
    if (v === 1 || v === 2 || v === 4) return v;
    console.warn(`main: ?texscale=${q} is not 1, 2 or 4 — ignoring`);
  }
  // An adaptive default was tried here — pick the scale from the panel's pixels —
  // and is NOT what this returns. Two reasons it was dropped, both measured and
  // both written up in REMASTER_WIRING §6: 4x textures are 223 MB and killed the
  // renderer process on a second boot in the same tab, and the whole premise
  // depended on fit() rendering above 1280x960, which it no longer does either.
  //
  // A constant is also the honest shape for this: the scale a visitor gets should
  // not depend on the machine they happen to open it on.
  // The remaster default is 2x, REMASTER_WIRING §6's own recommendation on the
  // visible-gain evidence (1x -> 2x removes the mush; 4x is barely distinguishable
  // at 640x480 and costs 9-15 s of precalc and 223 MB). A constant, still: the
  // reasons the adaptive default was dropped all stand.
  return REMASTER_DEFAULT ? 2 : 1;
})();
// What this page chose, for launcher_test.mjs: the remaster default must reach the
// live page and must NOT reach ?original or a measured page.
window.__sonnetScales = { tex: TEX_SCALE, atlas: ATLAS_SCALE, remasterDefault: REMASTER_DEFAULT };

// The loading screen belongs to playback. The single-frame capture path renders one
// warmed frame with no audio and no user gesture, so it boots straight through;
// `?preload=1` turns it on there anyway when you want to look at it.
const PRELOAD = params.has('preload')
  ? params.get('preload') !== '0'
  : !HEADLESS;

// --------------------------------------------------------------------------- timings
// Every phase of the boot, so the "is generating at load fast enough" question is
// answered with numbers instead of an impression. See re/PERFORMANCE.md §0.
const timings = { phases: [], textures: null, total: 0 };
window.__sonnetTimings = timings;
const phase = async (name, fn) => {
  const t0 = performance.now();
  const r = await fn();
  timings.phases.push({ name, ms: performance.now() - t0 });
  return r;
};

// --------------------------------------------------------------- scene jumping
// The demo is 7:41 long, so waiting out the timeline to inspect one scene is not a
// workflow.  Keys are bound HERE, at load, rather than inside the click-to-start
// handler: otherwise nothing responds until the show has been started and the
// silence is indistinguishable from a broken build.
export const SCENES = [
  ['1', 0x0000, 'title / poem'],   ['2', 0x0400, 'spires'],
  ['3', 0x0700, 'lakes'],          ['4', 0x0a00, 'trees / butterflies'],
  ['5', 0x0f00, 'cloud sea'],      ['6', 0x1200, 'beach / sunset'],
  ['7', 0x1700, 'autumn forest'],  ['8', 0x1e00, 'winter'],
  ['9', 0x2300, 'finale'],         ['0', 0x2b00, 'credits'],
];
let liveJump = null;                       // set once playback starts
let livePos = () => 0;

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const hit = SCENES.find(x => x[0] === e.key);
  const step = { '[': -0x100, ']': 0x100, ',': -8, '.': 8 }[e.key];
  if (!hit && step === undefined) return;
  e.preventDefault();
  if (!liveJump) {
    console.warn('sonnet: scene jump needs playback running — press start (or Enter), ' +
                 'then 1-9/0. (Or use ?start=beach to boot into one.)');
    return;
  }
  if (hit) liveJump(hit[1], hit[2]);
  else liveJump(livePos() + step);
});

const canvas = document.getElementById('screen');
const launch = document.getElementById('launch');
const poster = document.getElementById('poster');
const startButton = document.getElementById('start');
const fullscreenButton = document.getElementById('fullscreen');
const stats = document.getElementById('stats');

// --------------------------------------------------------------------------- fit
let d3dRef = null;
// ?render=N pins the render scale (1 = 640x480, 6 = 3840x2880). Default: 1, the
// original's own resolution, letterboxed to fit the window.
const RENDER_CAP = (() => {
  const q = params.get('render');
  if (q === null) return null;
  const n = Number(q);
  return Number.isFinite(n) && n >= 1 && n <= 8 ? n : null;
})();

function fit() {
  const w = window.innerWidth, h = window.innerHeight;
  // The demo is 640x480 — 4:3. Letterbox, never stretch.
  const s = Math.min(w / 640, h / 480);
  canvas.style.width = Math.round(640 * s) + 'px';
  canvas.style.height = Math.round(480 * s) + 'px';
  if (!AUTHENTIC) {
    // The live page's default is the REMASTER (REMASTER_DEFAULT): the window's real
    // pixels, capped at 2x. A measured page renders 640x480. ?render=N pins either,
    // and the clamps below keep it from asking the GPU for what it cannot give.
    //
    // A previous default rendered at the display's real pixels, unclamped, on the
    // reasoning that a wholly PROCEDURAL production has no baked artwork imposing a
    // ceiling. That reasoning is sound and the code to act on it is still here; it
    // is simply not what a site publishing the original should do by default.
    const dpr = window.devicePixelRatio || 1;
    // The remaster follows the window's real pixels; a measured page renders 640x480.
    const want = RENDER_CAP ?? (REMASTER_DEFAULT ? s * dpr : 1);
    // Cap on what the GPU will actually allocate rather than an arbitrary number...
    const maxDim = d3dRef ? d3dRef.maxTextureSize ?? 8192 : 8192;
    // ...AND on a total pixel budget, because ?render=N is a user-supplied number.
    // A 5K panel at dpr 2 wants 5120x3840 = 19.7 Mpx, which on top of a 4x texture
    // set (223 MB) and a 4x font atlas (67 MB) is a credible way to exhaust GPU
    // memory and hang right after precalc. 8.3 Mpx is a little over 4K.
    const PIXEL_BUDGET = 8.3e6;
    const budgetScale = Math.sqrt(PIXEL_BUDGET / (640 * 480));
    // UNRESOLVED, and left that way deliberately. Lifting this ceiling was once
    // reported to break a working demo on real hardware — black after precalc, no
    // audio. That is the SAME symptom the AudioContext ordering bug produced (see
    // the LIGHTING_MODE note above), and that bug has since been fixed at source.
    // So there may be one cause here or two, and nobody has re-tested since the
    // fix. Do not treat this ceiling as evidence of a render-scale defect until
    // somebody reproduces it on a build that has the AudioContext fix in it.
    // The remaster's default ceiling is 2 (1280x960): the scale that was shipped and
    // worked before the reverted >1280x960 default above, so the unresolved report
    // is not re-armed by a default. ?render=N lifts it explicitly.
    const ceiling = RENDER_CAP ?? (REMASTER_DEFAULT ? 2 : 1);
    const scale = Math.max(1, Math.min(want, maxDim / 640, budgetScale, ceiling, 8));
    // Quantise to eighths: enough granularity to fill a panel exactly, few enough
    // distinct values that a resize drag does not reallocate every frame.
    const q = Math.round(scale * 8) / 8;
    const cw = Math.round(640 * q), ch = Math.round(480 * q);
    if (canvas.width !== cw) {
      canvas.width = cw; canvas.height = ch;
      if (d3dRef) d3dRef.setRenderScale(q);
      if (DEBUG) console.info(`render ${cw}x${ch} (scale ${q.toFixed(2)}, dpr ${dpr})`);
    }
  }
}
if (AUTHENTIC) { canvas.width = 640; canvas.height = 480; }
window.addEventListener('resize', fit);

// --------------------------------------------------------------------------- assets
// Two small JSON files, and that is the whole download for the demo's content: the
// timeline script and the poem. Textures, meshes, the font atlas and every audio
// sample are built on the machine by js/assets.js.
async function loadAssets() {
  // The one download the generators still need is the unpacked image that carries
  // the four audio streams. Start it now, while the page is waiting for the click
  // that an AudioContext requires, so the audio phase is pure CPU by the time the
  // preloader reaches it. Failure is not fatal here — buildModule() will retry and
  // report properly.
  if (ASSET_MODE !== 'baked' && !HEADLESS) {
    import('./node_compat.js')
      .then(m => m.preloadFile(new URL(ROOT + 'unpacked/sonnet_img.bin', location.href).href))
      .catch(() => {});
  }
  const [timelineData, poem] = await Promise.all([
    fetch(ASSETS + 'timeline.json').then(r => r.json()),
    fetch(ROOT + 're/text/poem.json').then(r => r.json()),
  ]);
  return { timelineData, poem };
}

// ------------------------------------------------------------------- progress model
// The preloader's cloud has to be honest (re/PRELOADER.md §1), so it advances only
// when a real step COMPLETES, never on a timer. The per-phase weights below exist
// purely so that it advances at a roughly even RATE, and they are MEASURED, not
// guessed: headless Chrome / ANGLE-Metal, from window.__sonnetTimings —
//
//   ?quality=original   atlas 24  textures 755  scenes 149  audio 79   (1008 ms)
//   remaster 1x         atlas 70  textures 755  scenes 149  audio 79
//   remaster 2x         atlas 70  textures 2800 scenes 260  audio 79   (3209 ms)
//   remaster 4x         atlas 70  textures 10700 scenes 700 audio 79  (11549 ms)
//
// The remaster path costs more in `atlas` only because it renders the font strip at
// 2x. See the table in re/PRELOADER.md §3 and re/REMASTER_WIRING.md §6.
//
// The TEXTURE phase's share grows with the texture scale — it is 72% of the load at
// 1x but 87% at 2x and 93% at 4x — so the weights follow it. Leaving them at the 1x
// split would make the bar sprint to 77% and then sit there for two seconds, which
// is exactly the dishonest progress bar re/PRELOADER.md §1 forbids.
// A progress bar that stalls near the end is worse than none: it asserts
// "finished", so the user concludes the NEXT stage broke. That is exactly what
// happened on 2026-08-10 — `?lighting=fixed` was reported as "does the precalc
// and then doesn't start" when in fact the shadow bake was still running behind
// a bar sitting at ~89%.
//
// Cause: these weights were calibrated when the scene phase really was ~13% of
// the load. The bake makes it 9x more expensive and nothing re-derived them, so
// one phase held 7.2% of the bar and 56% of the wall clock.
//
// So weight by MEASURED cost. Milliseconds below are from window.__sonnetTimings
// on V8 (2026-08-10, TEX_SCALE 2):
//
//               atlas   textures   scenes    total
//     legacy     72 ms    2159 ms    337 ms   2569 ms
//     +bake      76 ms    2333 ms   3011 ms   5419 ms
//
// Only the RATIOS matter, and they hold across engines — JavaScriptCore is
// several times slower in absolute terms but not differentially so.
const WEIGHTS = (() => {
  // Texture cost scales with pixel count; anchored at the measured TEX_SCALE 2.
  const texMs = 2330 * (TEX_SCALE / 2) * (TEX_SCALE / 2);
  // 0.34 s of mesh/terrain generation, plus the 16-pass shadow bake per terrain
  // scene when it is enabled.
  const sceneMs = 340 + (LIGHTING_MODE === 'fixed' ? 2670 : 0);
  const atlasMs = 75;
  const audioMs = 900;
  const total = atlasMs + texMs + sceneMs + audioMs;
  return { atlas: atlasMs / total, textures: texMs / total,
           scenes: sceneMs / total, audio: audioMs / total };
})();

/** A monotone [0,1] accumulator over the weighted phases. */
function makeProgress(pre) {
  let base = 0;
  return {
    async step(weight, sub = 1) {
      const f = base + weight * Math.min(1, sub);
      if (pre) await pre.tick(f);
      if (sub >= 1) base += weight;
    },
    async done() { if (pre) await pre.tick(1); },
  };
}

// --------------------------------------------------------------------------- boot
async function boot(assets, { wantAudio = false } = {}) {
  // ANISOTROPY — remaster only.  Sonnet never sets D3DTSS_MAXANISOTROPY, so plain
  // trilinear IS the authentic behaviour and ?quality=original keeps it. But the
  // remaster's brief is to shine on a modern panel, and trilinear averages a tiled
  // detail map to its mean within a few metres of the camera; 16x keeps that grain
  // resolved several times further out (measured at 0x1828, re/scenes/
  // TERRAIN_DETAIL.md). ?aniso=N overrides either way.
  const anisoParam = Number(params.get('aniso'));
  const ANISO = Number.isFinite(anisoParam) && anisoParam >= 1 ? anisoParam : 1;
  const d3d = new MiniD3D8(canvas, { anisotropy: ANISO });
  d3dRef = d3d;
  fit();
  d3d.setRenderScale(canvas.width / 640);
  d3d.applyDefaultState();
  // Verification aid only: the poem is black text, so with objects 2..10 absent it
  // would be black on black. ?bg=RRGGBB paints the backbuffer so the layout can be
  // compared against the reference. The demo itself never sets a clear colour.
  const bg = params.get('bg');
  const bgColor = bg ? ((0xff000000 | parseInt(bg, 16)) >>> 0) : 0;
  d3d.BeginScene();

  // FUN_004010dc. The first tick paints the cloud with no text on it, exactly as
  // the original's early call sites do: it guards on `DAT_00478920 != 0` and the
  // text object does not exist until the atlas does.
  const pre = PRELOAD ? new Preloader(d3d) : null;
  const progress = makeProgress(pre);
  // Start the warm-store fetch now so it overlaps the atlas phase; it is awaited
  // (and applied) after scene7 is imported below.  Config uses the RESOLVED
  // values, so the record run and the load run agree by construction.
  const warmConfig = { quality: AUTHENTIC ? 'original' : 'remaster',
                       texscale: TEX_SCALE, lighting: LIGHTING_MODE };
  const warmPromise = (WARM_MODE === 'auto' || WARM_MODE === 'load-loud')
    ? import('./warmstore.js')
        .then((ws) => ws.loadWarmStore({ root: ROOT, config: warmConfig,
                                         loud: WARM_MODE === 'load-loud' }))
        .catch((e) => { console.warn('warmstore: load failed —', e); return null; })
    : null;
  // Kept after boot so the loading screen can be inspected without racing the boot
  // it belongs to: `__sonnetPreloader.progress = 100*(1-f); .draw()` repaints it at
  // any fraction, inside one task, which is the only way to screenshot a canvas
  // created with preserveDrawingBuffer:false.
  window.__sonnetPreloader = pre;
  if (pre) await pre.tick(0);

  const built = await phase('atlas', () =>
    buildAtlas(d3d, { root: ROOT, mode: ASSET_MODE, scale: ATLAS_SCALE }));
  const atlas = built.atlas;
  timings.atlasSource = built.source;
  if (built.note) timings.atlasNote = built.note;

  // The eleven objects, index-addressed exactly as the original's array.
  //   0  global compositor        (compositor.js)
  //   1  text engine              (text.js)
  //   2  camera        \
  //   3..10  eight scenes  } scenes.js, built separately — see below
  // ?skip=0,3 omits objects by index. Verification only: the compositor's black
  // overlay hides the flat ?bg= field the text comparison needs.
  const skip = new Set((params.get('skip') || '').split(',').filter(Boolean).map(Number));
  const objects = new Array(11).fill(null);
  if (!skip.has(0)) objects[0] = new Compositor(d3d);
  objects[1] = new TextEngine(d3d, assets.poem, atlas);
  objects[1].reset();
  objects[0]?.reset();

  // From here the loading screen can quote the poem at you, exactly as the original
  // does once its text object exists.
  if (pre) pre.text = objects[1];
  await progress.step(WEIGHTS.atlas);

  // Seam for the camera and the eight effect scenes. If js/scenes.js is present it
  // must default-export `buildScenes(d3d, { atlas })` returning an array whose
  // indices 2..10 are the objects; anything missing stays null and timeline.js
  // silently skips it, so the poem runs on its own.
  try {
    const mod = await import('./scenes.js');

    // PRECALC, the original's way: run every texture program up front, one tick of
    // the progress screen each. `texgenImage` memoises into FUN_00416036's cache, so
    // the scene builds below find everything ready — this is what that cache is for,
    // and it is why the original has a loading screen at all.
    //
    // The obvious remaster shortcut is to skip this and let each scene pull only the
    // programs it uses. MEASURED, it buys nothing: 834 ms either way, because the
    // eight scenes between them touch essentially all 27 programs (re/PRELOADER.md
    // §3). What the pre-warm does buy is 27 honest progress steps instead of 5, so
    // it is done on both paths.
    const s7 = await import('./scene7.js');
    // THE remaster switch. Must happen before the first texgenImage() call, because
    // that is what populates FUN_00416036's cache; setTexScale() invalidates the
    // cache if it is called later, but nothing should rely on that.
    s7.setTexScale(TEX_SCALE);
    timings.texScale = TEX_SCALE;
    // `?lighting=fixed` turns on FUN_0040e923's shadow bake AND the D3D-correct
    // inverse-transpose normal transform together — they are one change (each
    // alone measures as a regression; see re/scenes/REVIEW_FIXES.md 2f/2g).
    // ON by default since 2026-08-10; `?lighting=legacy` is the escape. The
    // bake is ~200 ms per landscape of blocking main-thread work (more on
    // Safari's JSC), which is why it lives in the progress loop and why the
    // progress weights are measured rather than guessed.
    s7.setAuthentic(AUTHENTIC);      // ?quality=original keeps the original's bugs
    s7.setLightingMode(LIGHTING_MODE);
    if (d3dRef) d3dRef.setNormalTransform(LIGHTING_MODE === 'fixed' ? 'inverse' : 'world');
    timings.lighting = LIGHTING_MODE;

    // ---- warm store (web/js/warmstore.js)
    // Load: install every texture entry now (pendingStream rides along, so the
    // stream replay still happens at each program's first REAL use), and give
    // scene7 the shadow provider — its entry-state check is what keeps a stored
    // bake honest.  Record: give scene7 the observers; bake_warmstore.mjs pulls
    // `window.__warmstore.exportStore()` once the boot is done.
    timings.warm = 'cold';
    if (WARM_MODE === 'record') {
      const ws = await import('./warmstore.js');
      const rec = ws.beginRecord(warmConfig);
      s7.setWarmHooks(rec);
      window.__warmstore = rec;
      timings.warm = 'record';
    } else if (warmPromise) {
      const store = await warmPromise;
      if (store) {
        for (const t of store.textures) s7.putTexgenImage(t.id, t.entry, t.scale);
        s7.setWarmHooks({ shadowProvider: store.shadowProvider });
        timings.warm = 'loaded';
      }
    }
    // ⚠ DO NOT PRE-WARM THE TEXTURES.
    //
    // `FUN_00416036` generates a program on FIRST USE and caches it, and its
    // programs draw from the SAME global RNG stream as every mesh generator
    // (js/rng.mjs).  So in the original, each texture's draws — and, for the
    // programs that carry an op33 `srand`, its RESEED — land in the stream at
    // the exact point the scene build first asks for that texture, interleaved
    // with the geometry.  Warming them all up front moves every one of those
    // draws before the first scene builds, which changes what every downstream
    // procedural generator produces.  That is the same class of bug as the
    // impostor bake order (re/scenes/TREE_IMPOSTOR.md).
    //
    // The loading screen still gets honest progress: the scene builds below are
    // inside the same preload phase and now include their own texture work.
    // Pre-warm WITH the stream saved and restored around it, recording each
    // program's post-state so the first real use replays it — see scene7.js
    // `setPrewarming`. This keeps the fast load and the ~28 honest progress
    // steps (which are what animate the loading screen's lattice) while leaving
    // the shared RNG stream exactly where the original leaves it.
    await phase('textures', async () => {
      const streamBefore = MG.randState();
      s7.setPrewarming(true);
      try {
        timings.textures = await warmTextures(s7.texgenImage, s7.texturePlan(allTextureIds()),
          (id, done, total) => progress.step(WEIGHTS.textures, done / total));
      } finally {
        s7.setPrewarming(false);
        MG.srand(streamBefore);
      }
    });

    const t0 = performance.now();
    const built = await (mod.buildScenes || mod.default)(d3d, { atlas, params },
      // repaint between scene builds so a long generator (the shadow bake) shows
      // progress instead of freezing the tab — see scenes.js
      // sub < 1 repaints WITHOUT advancing the base (see `step`), so the single
      // full-weight step below stays the one that advances it.
      (n, total) => progress.step(WEIGHTS.scenes, Math.min(0.999, n / total)));
    timings.phases.push({ name: 'scenes', ms: performance.now() - t0 });
    if (Array.isArray(built)) for (let i = 2; i <= 10; i++)
      if (built[i] && !skip.has(i)) objects[i] = built[i];
    await progress.step(WEIGHTS.scenes);
  } catch (e) {
    // SILENT-FAILURE FIX (found by the sweep agent, 2026-08-05): a scene build that
    // THROWS used to leave objects 3..10 null and render a text-only frame — which
    // still scores plausibly against the reference, so verification runs looked
    // merely "a bit worse" instead of broken. It bit twice, via an intermittent
    // texgen parse failure. Missing scenes.js is legitimate; a scenes.js that
    // exists and throws is a bug and must be loud.
    const missing = /Cannot find module|Failed to fetch|404/i.test(e.message);
    if (missing) {
      if (DEBUG) console.info('scenes.js not present yet — text-only render');
    } else {
      console.error('scenes.js FAILED TO BUILD — rendering text only. ' +
                    'This is a bug, not a configuration:', e);
      window.__sonnetSceneError = String(e && e.stack || e);
    }
  }
  // Verification harnesses await this before capturing, so a boot failure is
  // observable instead of silently producing a plausible-looking wrong frame.
  window.__scenesReady = { ok: !window.__sonnetSceneError,
                           built: objects.filter((o, i) => i >= 2 && o).length,
                           error: window.__sonnetSceneError || null };
  // For harnesses that inspect built state directly (the warm-vs-live
  // equivalence guard hashes each Landscape's shadow map, for one).
  window.__sonnetObjects = objects;

  // The module: rebuilt from the intro's own four embedded streams, or downloaded
  // on ?assets=baked. Last, because it is the only phase whose result the first
  // frame does not need — and because the audio port's own reconstruction is
  // byte-identical to extracted/sonnet.xm, so this is a pure download saving.
  let xm = null;
  if (wantAudio) {
    const m = await phase('audio', () =>
      buildModule({ root: ROOT, mode: ASSET_MODE, party: PARTY }));
    xm = m.xm;
    timings.audioSource = m.source;
    await progress.step(WEIGHTS.audio);
  }

  await progress.done();
  if (pre) {
    pre.finish();
    // The preloader borrowed poem item 0 and the title-bar arrays; put the text
    // engine back exactly as the timeline expects to find it.
    objects[1].reset();
  }
  timings.total = timings.phases.reduce((a, p) => a + p.ms, 0);
  if (DEBUG) console.log('boot', JSON.stringify(timings));

  const timeline = new Timeline(assets.timelineData, objects);
  timeline.init();

  return { d3d, timeline, objects, atlas, bgColor, xm };
}

/** The per-object layer preamble: FUN_0040184c + Clear(D3DCLEAR_ZBUFFER). */
function makeContext(app, pos, ms, rowFrac) {
  return {
    d3d: app.d3d,
    position: pos,
    ms,
    songMs: ms,
    rowFrac,
    beginLayer() {
      app.d3d.resetLayerState();
      app.d3d.Clear(0, null, 2 /* D3DCLEAR_ZBUFFER */, app.bgColor, 1.0, 0);
    },
  };
}

function renderAt(app, pos, ms, rowFrac = 0) {
  const ctx = makeContext(app, pos, ms, rowFrac);
  app.timeline.dispatchUpTo(pos);
  // resetLayerState() zeroes d3d.clearColor (FUN_0040184c does exactly that), so the
  // verification background has to be re-asserted every frame rather than once.
  app.d3d.clearColor = app.bgColor;
  app.d3d.presentAndRestoreBackbuffer(app.bgColor);
  app.timeline.render(ctx);
  return ctx;
}

/**
 * Warm up to `pos` by replaying the script from the start and stepping every
 * object's state machine with no device calls. Scene objects accumulate state from
 * events — text fades, bar flashes, the compositor's colour lerp all integrate over
 * time — so a cold jump renders a screen of alpha-zero text. 60 simulated frames a
 * second over the demo's 461 s is ~28 000 iterations of pure arithmetic; it costs
 * a few tens of milliseconds.
 */
// ?warmstep=F (fps) — PROBE ONLY, default 60 unchanged.  Several of the
// original's accumulators are FRAME-COUNT dependent (the spire growth's
// double integration, SPIRE_REOPEN.md), so the warm-up's simulated frame rate
// is a model of the CAPTURE MACHINE, not of the port.  This knob exists to
// FIT that machine's rate against the reference; baselines and verdicts must
// never be produced with it set (the sweep records it when used).
const WARM_FPS = (() => {
  const v = Number(params.get('warmstep'));
  return Number.isFinite(v) && v >= 5 && v <= 240 ? v : 60;
})();
const WARM_STEP = 1000 / WARM_FPS;

// How far the current warm-up has been stepped, so an ASCENDING sequence of
// captures can continue rather than replaying from zero each time. `null` = cold.
let warmState = null;

/**
 * Step the demo from `fromMs` (exclusive of already-done steps) to `pos`.
 * The step grid is anchored at 0 and fixed, so warming 0→A and then A→B visits
 * exactly the same set of timestamps as warming 0→B in one go — incremental
 * warm-up is bit-identical to a cold one, not an approximation.
 */
function warmStep(app, pos, startMs, stopBeforeMs) {
  const endMs = positionToSeconds(pos) * 1000 + SETTLE_MS;
  const limit = stopBeforeMs === undefined ? endMs : Math.min(endMs, stopBeforeMs);
  const tickAt = (ms) => {
    const p = Math.min(pos, secondsToPosition(ms / 1000));
    app.timeline.dispatchUpTo(p);
    const ctx = { d3d: app.d3d, position: p, ms, songMs: ms, rowFrac: 0 };
    for (const o of app.objects) if (o && o.tick) o.tick(ctx, false);
  };
  // ms FROM AN INDEX, NOT ACCUMULATED. `ms += WARM_STEP` a few hundred times
  // drifts in the last bits, and scene7's step count is a floor() of exactly
  // this quantity — so the drift decides which side of a step boundary a tick
  // lands on, and two warm-ups of the same position at different `?warmstep`
  // disagree by a whole simulation step. Multiplying an integer index keeps
  // every grid point exact.
  let ms = startMs, i = 0;
  for (; ms <= limit; ms = startMs + ++i * WARM_STEP) tickAt(ms);
  // LAND ON `limit` EXACTLY. The loop above stops at the last grid point at or
  // below `limit`, which is up to one WARM_STEP short — and how short depends
  // on WARM_STEP, so two warm-ups of the same position at different `?warmstep`
  // values used to finish at DIFFERENT music times. With scene7's fixed
  // timestep that shows up as an off-by-one in the simulation step count, i.e.
  // the harness's own grid leaking into what it measures (rate_scope read
  // 15-21 RMSE across rates purely from this).
  //
  // Safe to add now and not before: a tick that is not a whole step past the
  // last one advances nothing, so this only tops up the remainder and repeat
  // ticks at the same ms are inert.
  if (startMs + (i - 1) * WARM_STEP < limit) tickAt(limit);
  // Only fast-forward the event cursor when this warm-up really did reach
  // `pos`.  When it stops short (the flare burst replays the tail as real
  // frames), dispatching to `pos` here would fire every event of the skipped
  // span EARLY — the burst frames would render with text fades and camera
  // cuts already triggered.  Measured: text-only frames regressed 13 -> 29
  // RMSE until this was made conditional.
  if (limit >= endMs) app.timeline.dispatchUpTo(pos);
  return endMs;
}

// The RNG state right after boot, i.e. once every generator has run. A COLD
// warm must start from it: rendering consumes the shared stream (precipitation
// respawn, lens-droplet emission), so without this each cold render replays
// from wherever the previous one happened to leave the stream and produces a
// different rain field. Measured at 0x1c00: two consecutive cold renders gave
// `dropHead` 94 then 101 and different particle X/Z. `reset()` cannot fix it —
// it restores each object's own state, not the global stream they all draw on.
let RNG_AT_BOOT = null;

function warmTo(app, pos, stopBeforeMs) {
  if (RNG_AT_BOOT === null) RNG_AT_BOOT = MG.randState();
  MG.srand(RNG_AT_BOOT);
  seek(app.timeline, 0);                       // reset + init, cursor at the start
  for (const o of app.objects) if (o && o.reset) o.reset();
  app.timeline.reset();
  app.timeline.init();

  // Settle half a row past the boundary. Several script events land on the first row
  // of a pattern, and a frame taken exactly there would show alpha 0 for a line the
  // reference already has half-faded in.
  const endMs = warmStep(app, pos, 0, stopBeforeMs);
  warmState = { pos, endMs, lastSteppedMs: Math.floor(endMs / WARM_STEP) * WARM_STEP };
  return endMs;
}

// --------------------------------------------------------------- flare burst
// ?flareburst=N — render the last N frames FOR REAL before a capture.
//
// The warm-up ticks without device calls, so the lens flare's occlusion query
// cannot run: `updateOffline` documents its own assumption that the sun is
// VISIBLE whenever it is on screen.  The flare is an INTEGRATOR (`cur +=
// dt*rate` per rendered frame, ~40 frames of memory), so a warm-then-capture
// arrives with `cur` pinned at max and a single rendered frame can only decay
// it one step — the sun blazes in frames where the original's query had shut
// it.  Measured on the beach at 0x1400-0x1420: query says `visible:false,
// fraction:0` while `cur` is 791-798 of 800, and we are +30..46 luminance over
// the reference (re/scenes/FLARE.md tail; this was a KNOWN, undone fix).
//
// Rendering the tail of the warm-up for real lets the query run and the
// integrator settle honestly.  It costs N live frames (0.08-3.9 ms each), not
// N warm-ups, because the warm loop simply stops N steps early.
// DEFAULT 48 (0.8 s at the warm step, comfortably past the integrator's ~40
// frame memory).  Affects the CAPTURE path only — live playback renders every
// frame for real anyway.  `?flareburst=0` restores the old warm-only capture.
// Measured over the full 354-sample sweep: 5 beach samples -27..-29 each, 2
// autumn -13..-15, against 3 beach +6 and 2 autumn +2 where the now-honest
// query closes a sun the reference shows (a real difference the pinned-open
// flare had been hiding); net -155 RMSE, mean 27.29 -> 26.91.
const FLARE_BURST = (() => {
  // ⚠ `Number(null)` is 0, not NaN — reading an ABSENT param through Number()
  // and range-checking it silently yields 0 and defeats the default.  That is
  // exactly what happened here: the default read as 0, the burst never ran,
  // and a baseline was blessed without it.  Test for the param's presence.
  const raw = params.get('flareburst');
  if (raw === null) return 48;
  const v = Number(raw);
  return Number.isFinite(v) && v >= 0 && v <= 240 ? Math.round(v) : 48;
})();

// One SIMULATION step, in music ms — scene7's fixed timestep at the binary's
// nominal rate (FRAME_BASE / 30.0, FUN_00402e4e). The burst below is spaced by
// this rather than by WARM_STEP so that how far back it reaches is a property
// of the DEMO, not of `?warmstep`.
const SIM_STEP_MS = 1000 / 30;

function warmToBurst(app, pos, burst) {
  if (!burst) return { endMs: warmTo(app, pos), burst: 0 };
  const endMs = positionToSeconds(pos) * 1000 + SETTLE_MS;
  // Warm with the tick loop stopping `burst` steps short, then replay those
  // steps as real renders so the last one lands exactly on `endMs`.
  warmTo(app, pos, endMs - burst * SIM_STEP_MS);
  // Render the burst frames up to but NOT including `endMs` — the caller
  // renders that one.  Rendering it here too would draw the captured frame
  // TWICE, and a second draw is not free: alpha-blended content composites
  // over itself (the original's own loading screen relies on exactly that,
  // re/PRELOADER.md).  Measured when this was off by one: text-only frames,
  // which have no flare at all, regressed 7.2 -> 20.0 RMSE.
  for (let k = burst; k >= 2; k--) {
    const ms = endMs - (k - 1) * SIM_STEP_MS;
    const p = Math.min(pos, secondsToPosition(ms / 1000));
    renderAt(app, p, ms);
    app.d3d.Present();
  }
  warmState = null;                    // the burst leaves no reusable warm state
  return { endMs, burst };
}

/**
 * Warm to `pos`, CONTINUING from the previous warm-up when the request is
 * forward of it. A dense ascending sweep (354 samples) otherwise replays the
 * whole script per sample — ~4.7 M object ticks in total where one linear pass
 * is ~27 k. Rewinds and cold starts fall back to a full `warmTo`.
 */
function warmToIncremental(app, pos) {
  if (!warmState || pos < warmState.pos) return warmTo(app, pos);
  if (pos === warmState.pos) return warmState.endMs;
  const endMs = warmStep(app, pos, warmState.lastSteppedMs + WARM_STEP);
  warmState = { pos, endMs, lastSteppedMs: Math.floor(endMs / WARM_STEP) * WARM_STEP };
  return endMs;
}

// --------------------------------------------------------------------------- run
// A BLACK SCREEN MUST NEVER BE THE ONLY SYMPTOM.
//
// Today the demo went black after precalc with no audio and no working keys, and
// there was nothing on screen to say why — the boot had thrown somewhere inside a
// promise and everything downstream simply never ran. Any failure from here on
// paints itself onto the page. WebGL context loss gets the same treatment: it is
// the most likely way an over-ambitious render scale or texture set kills a real
// GPU, and it is silent by default.
function fatal(what, err) {
  console.error('sonnet:', what, err);
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;' +
    'justify-content:center;padding:6vw;background:#12141a;color:#e2725b;z-index:999;' +
    'font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;' +
    'text-align:left;overflow:auto';
  d.textContent =
    `sonnet failed to start\n\n${what}\n\n${(err && (err.stack || err.message)) || err}\n\n` +
    `Try:  ?original              the authentic path, none of the remaster wiring\n` +
    `      ?render=1              render at 640x480\n` +
    `      ?texscale=1            no texture upscaling\n` +
    `      ?assets=baked          download assets instead of generating them`;
  document.body.appendChild(d);
}
addEventListener('error', (e) => fatal('uncaught error', e.error || e.message));
addEventListener('unhandledrejection', (e) => fatal('unhandled rejection', e.reason));
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fatal('the WebGL context was LOST — almost always GPU memory. Lower ?render / ?texscale.', 
        new Error('webglcontextlost'));
});

const assets = await loadAssets().catch(e => { fatal('loading assets', e); throw e; });

if (HEADLESS) {
  // -------- single-frame debug / capture path, no audio
  // The card and the poster are REMOVED, not only hidden: nothing may exist over the
  // canvas on a measured path (launcher_test.mjs asserts both are absent).
  launch.remove();
  poster.remove();
  const app = await boot(assets);
  const parsePos = (pos) => Math.min(END_POSITION, typeof pos === 'string'
    ? (pos.startsWith('0x') ? parseInt(pos, 16) : parseInt(pos, 10)) : (pos | 0));

  // ---- THE CAPTURED FRAME, attributed per object and optionally isolated.
  //
  // `keep(i)` decides whether object i's DRAWS reach the device; its render() always
  // runs, because scene7's render advances the clock, the ramps and the flare query —
  // muting the call instead of its draws would hand the next frame a different state.
  // Applied to the captured frame only (never the warm-up or the flare burst), so an
  // isolated render integrates exactly as the full one did.
  //
  // Instance-level shadows of the two draw entry points (the only geometry paths,
  // re/engine/D3D8_API.md), deleted in `finally`: the vendored device is not touched,
  // and they call through to the PROTOTYPE, so the inspector's facets hooks still see
  // every draw that is kept.
  const DRAWS = ['DrawPrimitiveUP', 'DrawIndexedPrimitiveUP'];
  const objectLabel = (i) => `obj ${i}`;
  let lastObjects = [];
  const renderCaptured = (p, t, keep) => {
    const d3d = app.d3d, proto = Object.getPrototypeOf(d3d);
    const counts = new Map();
    let current = -1;
    const saved = app.objects.map((o) => o && Object.prototype.hasOwnProperty.call(o, 'render'));
    for (const name of DRAWS) {
      // Named __drawTap: harness frames carry a `__` prefix, and the inspector's
      // facets panel skips them when it names a draw's call site.
      d3d[name] = function __drawTap(...a) {
        counts.set(current, (counts.get(current) ?? 0) + 1);
        if (current >= 0 && keep && !keep(current)) return 0;
        return proto[name].apply(this, a);
      };
    }
    app.objects.forEach((o, i) => {
      if (!o || !o.render) return;
      const inner = o.render;
      o.render = function __renderTap(...a) {
        const prev = current; current = i;
        try { return inner.apply(this, a); } finally { current = prev; }
      };
    });
    try {
      renderAt(app, p, t);
      d3d.Present();
    } finally {
      for (const name of DRAWS) delete d3d[name];
      app.objects.forEach((o, i) => { if (o && o.render && !saved[i]) delete o.render; });
    }
    lastObjects = [...counts].filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])
      .map(([i, draws]) => ({ id: objectLabel(i), cls: app.objects[i].constructor.name,
                              layer: app.objects[i].layer, draws,
                              muted: !!(keep && !keep(i)) }));
    return lastObjects;
  };

  const renderWarmed = (p, ms, warmed, keep = null) => {
    const t = ms === undefined ? warmed : ms;
    renderCaptured(p, t, keep);
    return { pos: p, ms: t, quads: app.objects[1].stats.quads, objects: lastObjects };
  };

  // Always warms from cold. Deterministic and self-contained; use for one-off
  // captures and whenever a sample must not depend on what was rendered before.
  window.__sonnetRender = (pos, ms, keep = null) => {
    const p = parsePos(pos);
    return renderWarmed(p, ms, warmToBurst(app, p, FLARE_BURST).endMs, keep);
  };

  // Continues the previous warm-up when `pos` is forward of it (falls back to a
  // cold warm on a rewind). Turns a dense sweep from one full replay PER SAMPLE
  // into one replay in total.
  //
  // The step grid is fixed and anchored at 0, so the WARM-UP is bit-identical
  // either way. The catch, found by warm_equiv_test.mjs rather than assumed:
  // RENDERING also consumes the shared meshgen RNG (precipitation respawns and
  // friends), exactly as the original does — so a capture perturbs the stream
  // that later captures inherit, and one position in nine came out different.
  // Snapshot the stream around the capture's render so a sample cannot affect
  // its successors. This changes only the harness; the port's own behaviour and
  // its fidelity to the original are untouched.
  // ...and the RNG was only HALF the leak, which warm_equiv_test kept failing on
  // (2026-08-10). `#stepPrecip` runs INSIDE render(): it integrates every
  // particle's position and draws 3 randoms per respawn. Restoring the stream
  // leaves the mutated PARTICLE BUFFER behind, so the next incremental sample
  // starts from a rain field a frame further on than a cold warm would give it.
  // That is why the residual failures were exactly the six samples inside the
  // rain and snow windows — scenes 5 and 7 are the only two with `buildPrecip`.
  // Snapshot the particle state alongside the stream.
  const precipState = () => (app.objects || [])
    .filter((o) => o && o.precip && o.precip.mesh)
    .map((o) => ({ o, T: o.precip.T, verts: o.precip.mesh.verts.slice() }));
  const restorePrecip = (snap) => {
    for (const s of snap) { s.o.precip.T = s.T; s.o.precip.mesh.verts.set(s.verts); }
  };

  window.__sonnetRenderSeq = (pos, ms) => {
    const p = parsePos(pos);
    const warmed = warmToIncremental(app, p);
    const rngBefore = MG.randState();
    const precipBefore = precipState();
    const out = renderWarmed(p, ms, warmed);
    MG.srand(rngBefore);
    restorePrecip(precipBefore);
    return out;
  };
  // ---- INSPECTOR ADAPTER (tools/inspect/ADAPTER.md).
  //
  // Sonnet is the contract's third implementer and the first whose native
  // coordinate is MUSIC POSITION rather than seconds — (order << 8) | row. The
  // conversion is the page's own (positionToSeconds/secondsToPosition), so the
  // tooling never learns what an order is.
  //
  // Two things differ from wonder and energia, both worth stating:
  //
  //  1. PARTS ARE EXCLUSIVE. SCENE_BANDS is a half-open ladder — one scene owns
  //     the screen at a time — so state().active is a single name, unlike the
  //     layered Sunflower ports where several clips are live at once.
  //
  //  2. render() IS COLD PER CALL. __sonnetRender restores the boot RNG, replays
  //     the script from zero and re-renders the last frames so the flare
  //     integrator settles. That makes sonnet the only port that satisfies the
  //     contract's repeatability requirement without any change — and it is why
  //     97-99% of a sample's cost is the replay rather than the draw. Use a
  //     coarser --step here than for the Sunflower ports.
  //
  //  3. ISOLATION IS PER TIMELINE OBJECT, not per part. Bands are exclusive, so the
  //     part-level layer panel would only ever offer one row; the layers that share
  //     a frame are objects — the poem/text (obj 1), the border (obj 2) and the
  //     band's scene. `only` takes part names (ADAPTER.md semantics: the band's own
  //     name keeps everything) and/or object ids ('obj 7'); state().objects lists
  //     which objects submitted draws in the captured frame, and how many.
  // Capture alignment comes from prod.json, not a constant here. It was
  // REF_OFFSET = 2.43 duplicated in web/test/sweep.mjs AND web/test/capture.mjs
  // — a measured value with two copies free to drift. SETTLE_MS is added because
  // __sonnetRender settles half a row past the position it is given, so the
  // frame on screen is that much later than the position implies.
  let REF_OFFSET = 0;
  try {
    const pj = await (await fetch(new URL('../../prod.json', import.meta.url))).json();
    REF_OFFSET = ((pj.captures?.[0]?.alignmentOffsetMs ?? 0) + SETTLE_MS) / 1000;
  } catch { /* no manifest reachable: schedule still works, scores will not align */ }
  const BANDS = SCENE_BANDS.map((b) => {
    const start = positionToSeconds(b.from);
    return { name: b.name, obj: b.obj, from: b.from, to: b.to,
             start, dur: positionToSeconds(b.to) - start };
  });
  let lastState = null;
  window.__demo = {
    id: 'sonnet',
    schedule: () => BANDS.map((b) => ({
      name: b.name, phase: 1, start: b.start, dur: b.dur,
      captureStart: b.start + REF_OFFSET,
    })),
    // plan() intentionally omitted — tools/inspect/plan.mjs owns the grid.
    features: { only: true },
    async render({ part, local, only }) {
      const b = BANDS.find((x) => x.name === part);
      if (!b) return null;
      // null/undefined = everything; [] = nothing (ADAPTER.md: NOT "no filter").
      // The band's own name whitelists every object, as one clip would elsewhere.
      const keep = only == null || only.includes(part) ? null
        : ((i) => only.includes(`obj ${i}`));
      const r = window.__sonnetRender(secondsToPosition(b.start + local), undefined, keep);
      lastState = { scene: part, pos: r.pos, posHex: '0x' + r.pos.toString(16).padStart(4, '0'),
                    songMs: r.ms, quads: r.quads, active: [part], objects: r.objects,
                    ...(only == null ? {} : { only: [...only] }) };
      return lastState;
    },
    state: () => lastState,
    assets: () => null,
    /** Musical coordinate — sonnet's own, and the reason positionAt exists. */
    positionAt(showTime) {
      const p = secondsToPosition(showTime);
      return `order ${p >> 8} row ${p & 0xff}`;
    },
  };
  window.__demoReady = true;

  // ?pos= keeps its original meaning: render that one position and stop.
  if (POS_PARAM !== null) {
    const start = POS_PARAM.startsWith('0x') ? parseInt(POS_PARAM, 16) : parseInt(POS_PARAM, 10);
    const r = window.__sonnetRender(start);
    window.__sonnetClock = { pos: r.pos, songMs: r.ms, rowFrac: 0, static: true };
  }
  window.__sonnetReady = true;
} else {
  // ---- THE TITLE CARD. #start (or Enter) is the gesture an AudioContext needs; the
  // card fades and the demo's own loading screen takes over in the canvas. Only
  // `started` stops a second start: the button stays the one mechanism a harness
  // presses, and there is no document-wide "any key starts it".
  const toggleFullscreen = () => {
    // May be refused inside an iframe without allow="fullscreen"; nothing depends on
    // it succeeding, and fit() follows the resize either way.
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  fullscreenButton.addEventListener('click', toggleFullscreen);
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFullscreen(); }
  });
  // When the show ends the card comes back, and "replay" reloads: precalc state is
  // spent, and a fresh boot is the one path that is known to start correctly.
  const showEnded = () => {
    document.body.classList.remove('playing');
    document.body.classList.add('ended');
    startButton.textContent = 'replay';
    startButton.addEventListener('click', () => location.reload(), { once: true });
  };
  let started = false;
  const startShow = async () => {
    if (started) return;
    started = true;
    document.body.classList.add('playing');
    startButton.blur();
    // The click is the gesture an AudioContext needs, and it is also where the
    // original's loading screen belongs: everything after this point is precalc,
    // watched by the progress cloud in preloader.js.
    // ⚠ THE AUDIOCONTEXT IS CREATED HERE, BEFORE ANY `await`, AND MUST STAY HERE.
    //
    // It used to be constructed after `await boot(...)` below. That await lasts
    // seconds, and by the time it resolves the click's TRANSIENT ACTIVATION has
    // expired -- so the context is born suspended and the `ac.resume()` further
    // down is rejected for want of a user gesture.
    //
    // The failure is vicious because it is silent and indirect: the video clock
    // is tagged off audio (see BUFFER TAGGING below), so frames pick "the newest
    // tag that has already been heard". A suspended context never advances
    // `currentTime`, no tag is ever heard, and the intro renders position 0
    // forever. Reported on Safari 2026-08-10 as "after the precalc it goes
    // black, no audio" -- i.e. a black screen, which looks nothing like an audio
    // bug and sent the diagnosis chasing the renderer and the preloader.
    //
    // It only showed with `?lighting=fixed` because the shadow bake pushes boot
    // past the activation deadline; Chrome's activation is stickier and hid it
    // entirely. Any future work that slows boot down would re-trigger it, so the
    // ordering -- not the boot duration -- is the fix.
    const ac = new AudioContext();
    ac.resume();                       // inside the gesture; do NOT await here

    const app = await boot(assets, { wantAudio: true });
    const player = new XmPlayer(app.xm, ac.sampleRate);

    // ---- BUFFER TAGGING.
    //
    // player.position / player.row describe what has been rendered INTO the audio
    // buffer, which is ~85 ms ahead of what is audible, and they jump in bursts at
    // callback boundaries. Re-anchoring a clock on each change produced a visible
    // ~8 Hz stagger on the sibling restoration. So: render the module in small
    // slices and tag each with the AudioContext time it will actually sound at.
    // Each video frame then picks the newest tag that has already been heard.
    //
    // Deriving the row from elapsed time instead does NOT work: the song has
    // pattern breaks and rows-elapsed desyncs within seconds.
    const CHUNK = 1024;
    const tags = [];
    const node = ac.createScriptProcessor(4096, 0, 2);
    node.onaudioprocess = (e) => {
      const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.getChannelData(1);
      const n = e.outputBuffer.length;
      const base = (typeof e.playbackTime === 'number' && e.playbackTime > 0)
        ? e.playbackTime : ac.currentTime;
      for (let off = 0; off < n; off += CHUNK) {
        const len = Math.min(CHUNK, n - off);
        const pos = (((player.position & 0xff) << 8) | (player.row & 0xff)) & 0xffff;
        if (!tags.length || tags[tags.length - 1].pos !== pos)
          tags.push({ t: base + off / ac.sampleRate, pos });
        player.render(L.subarray(off, off + len), R.subarray(off, off + len), len);
      }
    };
    node.connect(ac.destination);
    await ac.resume();

    // ---- the clock. ac.currentTime only steps once per 128-frame quantum, so use
    // it as the authority and interpolate with wall time between steps; that gives
    // animation a CONTINUOUS millisecond clock instead of one that ticks at 375 Hz.
    const startT = ac.currentTime;
    const ROW_SECONDS = 6 * 2.5 / 92;
    let lastAc = -1, lastAcWall = 0, curPos = 0, curPosT = null, frames = 0, fpsT = 0, fps = 0;

    const frame = () => {
      const acNow = ac.currentTime, wall = performance.now();
      if (acNow !== lastAc) { lastAc = acNow; lastAcWall = wall; }
      const songMs = Math.max(0, (acNow - startT) * 1000 + (wall - lastAcWall));

      let i = 0;
      while (i + 1 < tags.length && tags[i + 1].t <= acNow) i++;
      if (tags.length && tags[i].t <= acNow) {
        curPos = tags[i].pos; curPosT = tags[i].t; if (i > 0) tags.splice(0, i);
      }
      // rowFrac: how far through the current row we are. Span it against the NEXT
      // queued tag rather than a nominal row length, so the last few per cent of
      // every row does not saturate and hitch eight times a second.
      const nextT = (tags.length > 1 && tags[1].t > curPosT) ? tags[1].t : null;
      const span = nextT !== null ? (nextT - curPosT) : ROW_SECONDS;
      const rowFrac = curPosT === null ? 0
        : Math.min(1, Math.max(0, (acNow - curPosT) / span));

      window.__sonnetClock = {
        songMs, pos: curPos, rowFrac, acTime: acNow - startT, tags: tags.length, fps,
      };
      renderAt(app, curPos, songMs, rowFrac);

      frames++;
      if (DEBUG && wall - fpsT > 500) {
        fps = Math.round(frames * 1000 / (wall - fpsT)); frames = 0; fpsT = wall;
        stats.textContent =
          `pos 0x${curPos.toString(16).padStart(4, '0')}  ` +
          `${(songMs / 1000).toFixed(1)}s  rowFrac ${rowFrac.toFixed(2)}  ` +
          `${fps} fps  quads ${app.objects[1].stats.quads}`;
      }

      if (curPos >= END_POSITION) { node.disconnect(); ac.close(); showEnded(); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // ?start=0xNNNN | ?start=beach — boot straight into a scene rather than
    // watching 7:41 of timeline to reach it.
    // ---------------------------------------------------------------- SCENE JUMP
    // The demo is 7:41 and precalc is not free, so waiting out the timeline to look
    // at one scene is not a workflow. Jump the LIVE playback instead: move the
    // player's order/row, clear the tag queue, and re-warm the scene objects.
    //
    // Warming is the slow part and it is NOT optional — scene objects integrate
    // state out of the events they receive (the terrain ramp, particle ages, text
    // fades), and several of them accumulate PER FRAME rather than per unit time,
    // so a coarser catch-up step would render a different picture rather than the
    // same one sooner (re/scenes/SPIRE_REOPEN.md). We eat the cost and show it.
    let jumping = false;
    async function jumpTo(pos, label) {
      if (jumping) return;
      jumping = true;
      pos = Math.max(0, Math.min(END_POSITION, pos | 0));
      const hex = '0x' + pos.toString(16).padStart(4, '0');
      const note = document.createElement('div');
      note.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);' +
        'font:14px ui-monospace,monospace;color:#7fd7a7;background:#000c;padding:10px 16px;' +
        'border:1px solid #2b3040;border-radius:4px;z-index:99;white-space:pre;';
      note.textContent = `warming to ${hex}${label ? '  —  ' + label : ''}…`;
      document.body.appendChild(note);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      const t0 = performance.now();
      // Move the module. `position` is the order-table index, `row` the row in it.
      player.position = (pos >> 8) & 0xff;
      player.row = pos & 0xff;
      // Re-warm the scene graph so accumulated state matches the new position.
      warmTo(app, pos);
      // Drop stale tags and re-anchor, or the clock would drag us back.
      tags.length = 0;
      tags.push({ t: ac.currentTime, pos });
      curPos = pos; curPosT = ac.currentTime;
      const ms = Math.round(performance.now() - t0);

      note.textContent = `${hex}${label ? '  —  ' + label : ''}   warmed in ${ms} ms`;
      setTimeout(() => note.remove(), 900);
      jumping = false;
      return ms;
    }
    window.__sonnetJump = jumpTo;
    // Hand the key handler (registered at load, below) a live target and a way to
    // read the current position for relative steps.
    liveJump = jumpTo;
    livePos = () => curPos;

    const startParam = params.get('start');
    if (startParam) {
      const byName = SCENES.find(x => x[2].toLowerCase().includes(startParam.toLowerCase()));
      const pos = byName ? byName[1]
        : (startParam.startsWith('0x') ? parseInt(startParam, 16) : parseInt(startParam, 10));
      if (Number.isFinite(pos)) jumpTo(pos, byName ? byName[2] : null);
    }

    if (DEBUG) {
      console.info('scene jump: 1-9,0 = scenes, [ ] = ±1 order, , . = ±8 rows, ' +
                   'or window.__sonnetJump(0x1200)');
    }
  };
  startButton.addEventListener('click', startShow);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || started) return;
    e.preventDefault();
    startShow();
  });
  // Only now can #start do anything: its handler exists.
  startButton.disabled = false;
  startButton.textContent = 'start';
}
