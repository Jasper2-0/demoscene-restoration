import { createSphereRefiner } from './remaster-spheres.js';
import { AssetCatalog } from './shared/asset-catalog.js';
import { applyBackbuffer } from './present.js';
import { MediaShowClock } from './shared/audio-clock.js';
import { parseExp } from './shared/exp.js';
import { ExpSceneRenderer } from './shared/exp-renderer.js';
import { MiniGL } from './shared/minigl.js';
import { LayeredTimeline } from './shared/timeline.js';
import {
  ENERGIA_LATE_START, ENERGIA_PHASE_CLIPS, ENERGIA_SCENE_CLIPS, ENERGIA_SHOW_END, energiaSceneFrame, sceneNormalLines,
} from './show-data.js';
import { RAW_TEXTURES, uploadEnergiaRawAssets } from './raw-assets.js';
import { EnergiaDotFieldEffect } from './effects/dot-field.js';
import { EnergiaHardcodedCylinderEffect } from './effects/hardcoded-cylinder.js';
import { EnergiaLateCylinderEffect } from './effects/late-cylinder.js';
import {
  EnergiaLateOverlayEffect, energiaLateOverlaySceneState,
} from './effects/late-overlay.js';
import { EnergiaMainTriangleEffect } from './effects/main-triangles.js';
import { EnergiaMode2ParticleEffect } from './effects/mode2-particles.js';
import { assumedDisplayed, createIntegrator } from './effects/integrating-clock.js';
import { EnergiaMode3LatticeEffect } from './effects/mode3-lattice.js';
import { EnergiaMode4MetaballEffect, energiaMode4State, energiaMode4TextureMatrix } from './effects/mode4-metaballs.js';
import { EnergiaOpeningDotsEffect } from './effects/opening-dots.js';
import { EnergiaSunflowerLogoEffect } from './effects/sunflower-logo.js';
import { EnergiaFadeOverlayEffect } from './effects/fade-overlay.js';
import { TextureOverlayEffect } from './effects/texture-overlay.js';
import { EnergiaWaveFieldEffect } from './effects/wave-field.js';

const canvas = document.querySelector('#screen');
const status = document.querySelector('#status');
const startButton = document.querySelector('#start');
const fullscreenButton = document.querySelector('#fullscreen');
const parameters = new URLSearchParams(location.search);
const fixedTime = parameters.has('t') ? Number(parameters.get('t')) : null;
// ?inspect=1 installs the production-agnostic tooling adapter (window.__demo,
// tools/inspect/ADAPTER.md) and hands every frame to the caller: no audio, no
// click gate, no rAF loop. It is `?t=` without a time.
const inspect = parameters.has('inspect');
// Both modes skip the soundtrack, the AudioContext and the transport.
const headless = fixedTime !== null || inspect;
const debug = parameters.has('debug');
// THE REMASTER IS WHAT A VIEWER GETS (the maintainer's call, 2026-12-04): the player — no ?t=,
// no ?inspect=1 — runs as if ?remaster were given, unless ?original asks for the 640x480 port.
// The measured paths are untouched: ?t= and ?inspect=1 stay the authentic artifact every
// baseline, sweep and inertness gate is defined on, and take ?remaster only when it is written.
// Implemented by adding the flag to `parameters` before anything reads it, so the presenter and
// every `parameters.has('remaster')` below see exactly what an explicit ?remaster would give.
const original = parameters.has('original');
if (original) parameters.delete('remaster');
else if (!headless && !parameters.has('remaster')) parameters.set('remaster', '');
document.documentElement.dataset.version = parameters.has('remaster') ? 'remaster' : 'original';
if (parameters.has('embedded')) document.documentElement.classList.add('embedded');

// THE CLASS STATE IS DECIDED HERE, BEFORE THE FIRST await AND BEFORE ANY PAINT.
// index.html raises a title card and a poster over the canvas whenever
// `body.playing` is absent, and both are transitioned. A harness reads the canvas
// as soon as __energiaReady goes true, so a launcher that merely faded out would be
// measured mid-fade for anything that composites the page. `headless` gets
// display:none instead, which no transition can race (wonder's and lapsus's rule;
// work/verify/launcher-inert.mjs holds it).
if (headless) {
  document.documentElement.classList.add('headless');
  document.body.classList.add('playing');
} else {
  document.body.classList.add('loading');
}

// ---- the loading bar: BYTE-WEIGHTED from the `size` assets-manifest.json carries.
// The denominator is every manifest entry EXCEPT the soundtrack: energia.mp3 is played
// through an <audio> element that streams it, so nothing waits on it before start and
// counting it would park the bar near a third and then jump. `arrived` is keyed by URL
// so an asset reached under two names counts once; the bar only moves forwards.
const barFill = document.querySelector('#bar > i');
const progress = { arrived: new Map(), denom: 0, live: false, sizeByHref: new Map() };
const reportProgress = () => {
  if (!progress.live) return;
  let done = 0;
  for (const bytes of progress.arrived.values()) done += bytes;
  const fraction = progress.denom > 0 ? Math.min(1, done / progress.denom) : 0;
  if (barFill) barFill.style.width = `${Math.round(100 * fraction)}%`;
  if (startButton.disabled) startButton.textContent = `loading… ${Math.round(100 * fraction)}%`;
};
const noteFetched = (url) => {
  if (!progress.live) return;
  const href = new URL(url, document.baseURI).href;
  if (progress.arrived.has(href)) return;
  progress.arrived.set(href, progress.sizeByHref.get(href) ?? 0);
  reportProgress();
};
/** Narrow the denominator to what is still to come, once that set is known — the
 *  manifest also lists ~2 MB the show never loads (unused textures and scenes from the
 *  release), which held the bar under half. It can only shrink. */
function narrowProgress(assets, names) {
  if (!progress.live) return;
  let done = 0;
  for (const bytes of progress.arrived.values()) done += bytes;
  let outstanding = 0;
  for (const name of new Set(names)) {
    const url = assets.resolve(name);
    if (!url || progress.arrived.has(url.href)) continue;
    outstanding += progress.sizeByHref.get(url.href) ?? 0;
  }
  progress.denom = Math.min(progress.denom, done + outstanding);
  reportProgress();
}
function installProgress(assets) {
  if (headless) return;                       // measured paths run today's code
  for (const entry of assets.entries) {
    if (/\.mp3$/i.test(entry.path)) continue;
    const href = new URL(entry.path, assets.baseUrl).href;
    progress.sizeByHref.set(href, entry.size ?? 0);
    progress.denom += entry.size ?? 0;
  }
  progress.live = true;
  // Wrapped on the INSTANCE, not in the vendored module: js/shared/ is synced from
  // shared/sunflower and editing it here would drift every other Sunflower site.
  for (const method of ['loadImage', 'loadBytes']) {
    const inner = assets[method].bind(assets);
    assets[method] = async (name) => {
      const result = await inner(name);
      const url = assets.resolve(name);
      if (url) noteFetched(url.href);
      return result;
    };
  }
  reportProgress();
}
// ?only=<clip-id>[,<clip-id>...] renders just those clips (wonder's isolation
// pattern, verbatim). Repeatable and comma-separable.
const onlyEffects = new Set(parameters.getAll('only')
  .flatMap((value) => value.split(','))
  .map((value) => value.trim())
  .filter(Boolean));
// Set by __demo.render({ only }) for the duration of one call. It is a separate
// binding rather than a mutation of onlyEffects because the two have different
// empty cases: an empty ?only= means "no filter", while an empty explicit whitelist
// means "composite nothing" — which is what an inspector unchecking every layer asks
// for. Collapsing them would draw the whole frame at the moment the user expects none.
let onlyOverride = null;

async function loadBytes(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`cannot load ${url}: ${response.status} ${response.statusText}`);
  const bytes = await response.arrayBuffer();
  noteFetched(url);
  return bytes;
}

try {
  if (fixedTime !== null && !Number.isFinite(fixedTime)) throw new Error('?t must be a finite number of seconds');
  const mgl = new MiniGL(canvas);
  // ?remaster sizes the drawing buffer before anything rasterises (present.js);
  // absent the flag it writes nothing and this page is the 640x480 artifact.
  const present = applyBackbuffer(canvas, mgl, parameters);
  const assets = await AssetCatalog.load('./assets-manifest.json');
  installProgress(assets);
  const managedSceneNames = [...new Set(ENERGIA_SCENE_CLIPS.map((clip) => clip.data.scene))];
  const sceneNames = ['nowheretorun.exp', ...managedSceneNames];
  const sceneEntries = await Promise.all(sceneNames.map(async (name) => {
    const scene = parseExp(await loadBytes(`./assets/${name}`), { variant: 'energia', source: name });
    // GL lighting is never enabled by the executable (every recorded window only disables it):
    // managed scenes are lit on the CPU (cpuLighting, 0x41b8c0); nowheretorun is unlit.
    const renderer = new ExpSceneRenderer(mgl, scene, assets, { lighting: false, sphereMap: true });
    // ?remaster only (mgl.meshDetail > 1): spheres drawn finer — remaster-spheres.js. Inert at 1.
    renderer.refineDraw = createSphereRefiner(scene, mgl);
    return [name, { scene, renderer }];
  }));
  const scenes = new Map(sceneEntries);
  // 0x41b490's per-vertex directions, read off the original (OBSERVED; data/normal-lines.json).
  const normalLineData = await (await fetch('./data/normal-lines.json')).json();
  const sceneNormalLinesFor = (clip) => {
    const base = sceneNormalLines(clip);
    if (!base) return null;
    const directions = normalLineData.scenes[clip.data.scene];
    if (!directions) throw new Error(`no normal-line directions for ${clip.data.scene}`);
    return { ...base, directions };
  };
  // 0x41b8c0 lights every scene on the CPU ([0x440a34] = −1, never written); the vertex +0x18
  // directions are the OBSERVED ones where the streak pass revealed them.
  // scene6.EXP's nine meshes are byte-identical to kurwa.exp's first nine (positions, indices,
  // texcoord indices, face flags), so their load-time +0x18 directions are too: call-stream s145's
  // colour arrays agree to 9e-7 with kurwa's (and are 0.93 off with the port's own normals).
  // The scene renderers 0x40d600 / 0x40d650 (vtables 0x43765c / 0x437658) set the texture
  // offset of the material NAMED "Material #1" (0x413130) to local · (float)0.2 ([0x4375e8])
  // before drawing — call streams s57 s60 s90 s133 s145 (0.2 per second from the clip start).
  const sceneTextureOffsets = (entry, local) => {
    const index = entry.scene.materials.findIndex((m) => m.name === 'Material #1');
    return index < 0 ? null : new Map([[index, [Math.fround(Math.fround(local) * Math.fround(0.2)), 0]]]);
  };
  const DIRECTIONS_FROM = { 'scene6.EXP': 'kurwa.exp' };
  const cpuLightingFor = (sceneName) => ({
    directions: normalLineData.scenes[sceneName] ?? normalLineData.scenes[DIRECTIONS_FROM[sceneName]] ?? null,
  });
  const fallback = scenes.get('nowheretorun.exp');
  // The native clock and every gate operand are stored as 32-bit floats.
  // Per-clip boundary flags distinguish the inclusive EXP manager from the
  // strict compiled master-frame comparisons.
  const showTimeline = new LayeredTimeline(
    [...ENERGIA_PHASE_CLIPS, ...ENERGIA_SCENE_CLIPS],
    { float32Time: true },
  );
  const overlayNames = [...new Set([
    ...ENERGIA_PHASE_CLIPS.map((clip) => clip.data?.texture).filter(Boolean),
    ...ENERGIA_PHASE_CLIPS.map((clip) => clip.data?.effectTexture).filter(Boolean),
    'dust.jpg', 'back_gradient.jpg', 'dot.jpg', 'sunftext.jpg', 'D4_3.jpg', 'D5_2.jpg', 'sotku2.jpg', 'water2.jpg',
    'yellowshitred.jpg', 'skymap.jpg',
  ])];
  // Everything still to load is now known: the scenes' own material textures, the
  // overlay list above and the raw table.
  narrowProgress(assets, [
    ...[...scenes.values()].flatMap(({ scene }) => scene.materials.flatMap((m) => m.textureNames ?? [])),
    ...overlayNames, ...RAW_TEXTURES.map(([name]) => name),
  ]);
  const [, rawTextures] = await Promise.all([
    Promise.all([...scenes.values()].map(({ renderer }) => renderer.prepare())),
    uploadEnergiaRawAssets(mgl, assets),
  ]);
  const overlayTextures = new Map(await Promise.all(overlayNames.map(async (name) => {
    const image = await assets.loadImage(name);
    return [name, mgl.createTextureFromImage(image, true, true)];
  })));
  // ?remaster only: the maintainer's upscales of the overlays the show draws (web/remaster/
  // overlays.json says where each comes from). Bound IN PLACE OF the original texture object —
  // so every user of it (the overlays, the end fade's D4_3) gets it — and only while the render
  // scale refines (mgl.meshDetail > 1): at scale 1 the originals are bound, which remaster-inert
  // holds. Without ?remaster nothing here runs, not even the fetch.
  if (parameters.has('remaster')) {
    const manifest = await (await fetch('./remaster/overlays.json')).json();
    const byOriginal = new Map();
    await Promise.all(manifest.files.map(async ({ replaces, file }) => {
      const original = overlayTextures.get(replaces);
      if (!original) throw new Error(`remaster overlay ${file} replaces ${replaces}, which no effect loads`);
      const image = new Image();
      image.src = `./remaster/${file}`;
      await image.decode();
      byOriginal.set(original, mgl.createTextureFromImage(image, true, true));
    }));
    // looked up per call, so a tool that wraps the prototype's bindTexture later still sees it
    mgl.bindTexture = function bindRemastered(tex) {
      const use = (this.meshDetail ?? 1) > 1 ? (byOriginal.get(tex) ?? tex) : tex;
      if (use !== tex) window.__energiaRemasterOverlayBinds = (window.__energiaRemasterOverlayBinds ?? 0) + 1;
      return Object.getPrototypeOf(this).bindTexture.call(this, use);
    };
    window.__energiaRemasterOverlays = byOriginal;
  }
  const textureOverlay = new TextureOverlayEffect(mgl, overlayTextures);
  const [waveBytes, twirlBytes, dispBytes] = await Promise.all([
    assets.loadBytes('wave1.raw').then((bytes) => new Uint8Array(bytes)),
    assets.loadBytes('twirlB.raw').then((bytes) => new Uint8Array(bytes)),
    assets.loadBytes('DISP2.raw').then((bytes) => new Uint8Array(bytes)),
  ]);
  const waveField = new EnergiaWaveFieldEffect(mgl, waveBytes, {
    dust: overlayTextures.get('dust.jpg'),
    gradient: overlayTextures.get('back_gradient.jpg'),
  });
  const dotField = new EnergiaDotFieldEffect(mgl, overlayTextures.get('dot.jpg'));
  const hardcodedCylinder = new EnergiaHardcodedCylinderEffect(
    mgl, waveBytes, twirlBytes, overlayTextures,
  );
  const lateCylinder = new EnergiaLateCylinderEffect(
    mgl, dispBytes, waveBytes, overlayTextures.get('kalju3512.jpg'),
  );
  const mainTriangles = new EnergiaMainTriangleEffect(mgl);
  const lateOverlay = new EnergiaLateOverlayEffect(mgl);
  const mode2Particles = new EnergiaMode2ParticleEffect(mgl);
  const mode3Lattice = new EnergiaMode3LatticeEffect(mgl, overlayTextures.get('skymap.jpg'));
  const mode4Metaballs = new EnergiaMode4MetaballEffect(mgl, {
    primary: overlayTextures.get('sotku2.jpg'),
    reflection: overlayTextures.get('water2.jpg'),
  });
  const fadeOverlay = new EnergiaFadeOverlayEffect(mgl, overlayTextures.get('D4_3.jpg'));
  const openingDots = new EnergiaOpeningDotsEffect(mgl, overlayTextures.get('dot.jpg'), overlayTextures.get('sunftext.jpg'));
  const sunflowerLogo = new EnergiaSunflowerLogoEffect(mgl, {
    sharp: rawTextures.get('s.raw'),
    blurred: rawTextures.get('sb.raw'),
  });
  let clock = null;
  let playing = false;
  if (!headless) {
    const audioUrl = assets.resolve('energia.mp3');
    if (!audioUrl) throw new Error('Energia soundtrack is absent from the asset manifest');
    const audio = new Audio(audioUrl.href);
    audio.preload = 'auto';
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) throw new Error('Web Audio is unavailable');
    const context = new AudioContext({ latencyHint: 'playback' });
    context.createMediaElementSource(audio).connect(context.destination);
    clock = new MediaShowClock(audio, { audioContext: context });
  } else {
    startButton.hidden = true;
    fullscreenButton?.remove();
  }
  // FRAME PROLOGUE — the state every frame starts from, set explicitly.
  //
  // Without this, renderAt() is not a function of `seconds` alone, and
  // repeatability.mjs measured exactly that: 22 of 40 samples changed depending
  // on which samples rendered before them, and a fresh page disagreed with the
  // sweep. The effects set the state they need on entry and never restore it,
  // and nothing established a frame default, so state leaked forward:
  //
  //   * depthFunc  exp-renderer.js:131 and mode4-metaballs.js:475 set LEQUAL.
  //                NOTHING sets LESS back, so the first EXP scene or mode-4
  //                frame pins LEQUAL for the life of the page.
  //   * lighting   every effect calls enableLighting(false), but nLights is
  //                left at whatever setLights() last stored; a frame that
  //                draws lit inherits a previous scene's light count.
  //   * cullFace   three sites enable culling without selecting a face —
  //                late-overlay.js:333, mode4-metaballs.js:473 and
  //                exp-renderer.js:195 — so they inherit whichever face the
  //                last setter chose: BACK from hardcoded-cylinder.js:249 or
  //                wave-field.js:142 (mode3-lattice.js no longer selects FRONT:
  //                the trace shows mode 3 never calls glCullFace). Those
  //                three effects are EXACTLY the six samples repeatability.mjs
  //                still flagged after the uColor fix, and the traced
  //                difference was CULL_FACE_MODE 1028 vs 1029 on every draw of
  //                the frame.
  //   * curUV /    immediate mode stamps the CURRENT texcoord and normal into
  //     curNormal  every vertex (minigl vertex3), so an effect that emits
  //                geometry without setting them inherits the last values any
  //                other effect happened to leave. Traced on
  //                main_effect_mode_3_overlay: identical positions and colours,
  //                but uv0 (0.067,0.559) vs (1,0) and normal
  //                (-349.38,-9.241,2718.818) vs (0.295,0.738,-0.607) — the
  //                first of those is a leftover POSITION, not a unit normal.
  //   * texture     the per-unit TEXTURE matrix and sphere-map texgen. Traced
  //     matrix +    on the same sample after the above were fixed: uTexMatrix[0]
  //     sphereMap   was a rotate+translate in one ordering and identity in the
  //                 other, with uSphereMap[0] true vs false, on all 265 draws.
  //
  // In the executable this leakage is harmless: the show runs its frames in one
  // fixed order, so the state at time T is well defined. An inspector renders
  // instants in arbitrary order, which turns that same leakage into scores of
  // frames no viewer would ever see (nowhere hit the same class from the other
  // side — see productions/energia/work/re/archive/ENERGIA_WINE_ORACLE_PLAN.md (superseded)).
  //
  // THE VALUES BELOW ARE THE COLD-PAGE STATE, NOT YET AN ORACLE FINDING. They
  // are what a freshly loaded page has always produced, so frame.mjs/score1.mjs
  // keep the frames they had and the sweep is made to agree with them. Whether
  // the engine's master frame actually begins at LESS with no lights is a
  // draw-stream question: the cached wine frames cannot settle it (scored both
  // ways over 14 opening instants, median r 0.4989 cold vs 0.4965 warm — a tie
  // inside the noise of a port this far from the original). Settle it with
  // tools/winebox/exe-draw-state.sh before treating either value as fidelity.
  //
  // The face is NOT set at the three sites above on purpose: within a frame the
  // port submits the native layer order, so inheriting a face from an earlier
  // layer is the executable's own behaviour and reproducing it is correct. What
  // was missing is only a defined value to START the frame from.
  const beginFrame = () => {
    mgl.depthFunc(mgl.LESS);
    mgl.cullFace(mgl.BACK);
    mgl.texCoord2(0, 0);
    mgl.multiTexCoord2(1, 0, 0);
    mgl.normal3(0, 0, 1);
    for (const unit of [1, 0]) {          // leave unit 0 active, as the effects expect
      mgl.activeTexture(unit);
      mgl.texGenSphereMap(false);
      mgl.matrixMode(mgl.TEXTURE);
      mgl.loadIdentity();
    }
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.enableLighting(false);
    mgl.setLights([]);
  };
  // `history`: absolute show seconds of the frames DISPLAYED before this one, in order. The
  // executable's state machines integrate over displayed frames, not over show time; the call-
  // stream oracle replays a recorded window through this. Live playback passes nothing.
  // Integrating modes 2–4 replay the displayed frames (effects/integrating-clock.js). The master
  // gates them with the timeline clips; the clip test is the same float comparison.
  const MODE_CLIPS = { 2: 'compositor_mode_2', 3: 'main_effect_mode_3_overlay', 4: 'compositor_mode_4' };
  const modeActive = (mode, t32) => showTimeline.active(t32).some((clip) => clip.id === MODE_CLIPS[mode]);
  // integratingCalls(mode, displayed, modeActive), incrementally (integrating-clock.js): the same
  // calls, without re-walking the whole history every frame.
  const integrate = createIntegrator((t32) => {
    const ids = new Set(showTimeline.active(t32).map((clip) => clip.id));
    return new Set([2, 3, 4].filter((mode) => ids.has(MODE_CLIPS[mode])));
  });
  const displayedThrough = (seconds, history) => (history
    ? [...history.filter((h) => h < seconds), seconds]
    : assumedDisplayed(seconds, 50));
  const renderAt = (requestedSeconds, { history = null } = {}) => {
    if (!Number.isFinite(requestedSeconds)) throw new Error('render time must be finite');
    // The executable's show clock [0x55a1ac] is a FLOAT; every effect reads it (or t − start,
    // an exact float subtraction) from there. Quantise once, here (call-stream s165: the boxes
    // of 0x4133e0 drifted at 165.1 where f32(165.1) − 156 ≠ f32(9.1)).
    const seconds = Math.fround(Math.max(0, Math.min(requestedSeconds, ENERGIA_SHOW_END)));
    beginFrame();
    // GL_TEXTURE (unit 0) persists across frames. 0x404610 leaves mode 4's matrix in force, and
    // the wave and dot fields (0x411e10, 0x410470), which never select GL_TEXTURE, draw through
    // it in the NEXT displayed frame (call stream s133: 134 s and 135 s carry the 133 s / 134 s
    // mode-4 matrix; 133 s, entered from a jump, identity). Effects that set their own matrix
    // (EXP scenes, mode 4) overwrite it.
    {
      const displayed = displayedThrough(seconds, history);
      const previous = displayed.at(-2);
      const calls = previous != null && modeActive(4, Math.fround(previous))
        ? integrate(4, displayed.slice(0, -1)) : [];
      if (calls.length) {
        mgl.matrixMode(mgl.TEXTURE);
        mgl.loadMatrix({ m: energiaMode4TextureMatrix(energiaMode4State(calls).camera) });
        mgl.matrixMode(mgl.MODELVIEW);
      }
    }
    const activeClips = showTimeline.active(seconds).filter((clip) => (onlyOverride
      ? onlyOverride.has(clip.id)
      : onlyEffects.size === 0 || onlyEffects.has(clip.id)));
    const sceneClips = activeClips.filter((clip) => clip.data?.scene);
    const lateOverlayClip = activeClips.find((clip) => [
      'overlay_413050', 'main_effect_mode_3_overlay',
    ].includes(clip.id));
    const lateLocal = lateOverlayClip ? seconds - lateOverlayClip.start : null;
    const lateMode = lateOverlayClip?.id === 'main_effect_mode_3_overlay' ? 3 : 1;
    // 0x4133e0 writes the box material's texture offset (+0xa4 = local · 0.22, double) AFTER
    // 0x414a00 has drawn, so a frame draws with the PREVIOUS call's local — 0 before the first
    // call (call streams s165, s183, s200: 0.22 · (previous clock − 156 or 182), 0 on a
    // recording's first frame). The previous call is the latest earlier displayed instant at
    // which either late clip ran, its local taken from the clip active then.
    const lateLocalAt = (t) => {
      const clip = showTimeline.active(Math.fround(t)).find((c) => c.id === 'overlay_413050' || c.id === 'main_effect_mode_3_overlay');
      return clip ? Math.fround(t) - clip.start : null;
    };
    const previousLateLocal = lateOverlayClip
      ? displayedThrough(seconds, history).slice(0, -1).map(lateLocalAt).filter((l) => l != null).at(-1) ?? null
      : null;
    const lateTextureOffset = [previousLateLocal == null ? 0 : Math.fround(previousLateLocal * 0.22), 0];
    const renderLateScene = (clear) => {
      const state = energiaLateOverlaySceneState(lateLocal, lateMode, fallback.scene.meshes.length);
      fallback.renderer.render(state.frame, {
        clear,
        depthWrite: false,
        // 0x41bb50: `if (230.0f < clock)` — depth writes forced on for every mesh after 230 s
        forceDepthWrite: Math.fround(seconds) > 230,
        // 0x41bb50's normal array is the vertex +0x18 the sphere map consumes: one OBSERVED direction
        // per shared corner (data/normal-lines.json, extract-normal-arrays.mjs, s200), not the port's
        // per-face cube normals.
        normalDirections: normalLineData.scenes['nowheretorun.exp'],
        opacityScale: state.opacityScale,
        materialTextureOffsets: new Map([[0, lateTextureOffset]]),
        materialTextureRotations: new Map([[0, state.textureRotationRate * seconds]]),
        materialTextureOverrides: new Map([[
          0, [overlayTextures.get(state.texture)],
        ]]),
        // Animation-controller mode 2 at 0x41df20 computes custom * sampled.
        meshMatrixOverrides: (index, sampledMesh) => (
          state.matrices[index].clone().mult(sampledMesh.matrix)
        ),
      });
      return state.frame;
    };
    const mainTrianglesActive = activeClips.some((clip) => [
      'main_effect_410f90',
      'late_effect_pair_410f90_410470',
      'main_effect_mode_3_overlay',
    ].includes(clip.id));
    let frame = 0;
    if (activeClips.some((clip) => clip.id === 'early_renderer_411e10_410470')) {
      frame = seconds;
      waveField.render(seconds, { clear: true });
      dotField.render(seconds);
    } else if (mainTrianglesActive) {
      frame = seconds;
      mainTriangles.render(seconds, { clear: true });
      if (activeClips.some((clip) => clip.id === 'late_effect_pair_410f90_410470')) {
        dotField.render(seconds);
      }
      sceneClips.forEach((clip) => {
        const entry = scenes.get(clip.data.scene);
        frame = energiaSceneFrame(clip, seconds - clip.start);
        entry.renderer.render(frame, { clear: false, normalLines: sceneNormalLinesFor(clip), sortOpaqueByDepth: true, alwaysBlend: true, cpuLighting: cpuLightingFor(clip.data.scene),
          normalDirections: cpuLightingFor(clip.data.scene).directions,
          materialTextureOffsets: sceneTextureOffsets(entry, seconds - clip.start) });
      });
    } else if (sceneClips.length) {
      sceneClips.forEach((clip, index) => {
        const entry = scenes.get(clip.data.scene);
        frame = energiaSceneFrame(clip, seconds - clip.start);
        entry.renderer.render(frame, { clear: index === 0, normalLines: sceneNormalLinesFor(clip), sortOpaqueByDepth: true, alwaysBlend: true, cpuLighting: cpuLightingFor(clip.data.scene),
          normalDirections: cpuLightingFor(clip.data.scene).directions,
          materialTextureOffsets: sceneTextureOffsets(entry, seconds - clip.start) });
      });
    } else if (lateOverlayClip) {
      frame = renderLateScene(true);
    } else {
      // The nowheretorun scene was an early diagnostic scaffold, not a native
      // catch-all layer. Exact strict-gate boundaries have no master effect.
      mgl.clear();
    }
    const textureClip = activeClips.find((clip) => clip.data?.texture);
    if (textureClip) textureOverlay.render(textureClip.data.texture);
    // 0x410080 draws [0x55a270] and clears it. 12–56 set it earlier in the same frame; 233–290
    // sets it (to d5_2.jpg, [0x55a230]) AFTER the call, so D5_2 shows one displayed frame late:
    // only when the PREVIOUS displayed frame was inside 233 < t < 290 (call-stream s250: absent
    // on the jump frame, present from the next). Without a history, the previous frame is taken
    // as 1/30 s earlier (the reference cadence), which keeps render() a pure function.
    const previousSeconds = history?.length ? history[history.length - 1] : seconds - 1 / 30;
    const previous32 = Math.fround(previousSeconds);
    if (!textureClip && previous32 > ENERGIA_LATE_START && previous32 < ENERGIA_SHOW_END && !(onlyOverride || onlyEffects.size)) {
      textureOverlay.render('D5_2.jpg');
    }
    if (activeClips.some((clip) => clip.id === 'compositor_mode_2')) {
      mode2Particles.render(integrate(2, displayedThrough(seconds, history)));
    }
    if (activeClips.some((clip) => clip.id === 'transition_wave_dot')) {
      waveField.render(seconds, { cameraStart: 82 });
      dotField.render(seconds);
    }
    const hardcodedCylinderClip = activeClips.find(
      (clip) => clip.data?.effect === '0x40f070',
    );
    if (hardcodedCylinderClip) {
      hardcodedCylinder.render(seconds, {
        startSeconds: hardcodedCylinderClip.data.phaseStart,
        texture: overlayTextures.get(hardcodedCylinderClip.data.effectTexture),
      });
    }
    if (activeClips.some((clip) => clip.id === 'effect_40f570')) {
      lateCylinder.render(seconds);
    }
    if (activeClips.some((clip) => clip.id === 'opening_dots_40c6f0')) {
      openingDots.render(seconds);
    }
    if (activeClips.some((clip) => clip.id === 'opening_logo_412750')) {
      sunflowerLogo.render(seconds);
    }
    // Native compositor mode 3 is submitted after 0x410f90 and before the
    // nowheretorun.exp / 0x413050 late overlay pair.
    if (activeClips.some((clip) => clip.id === 'main_effect_mode_3_overlay')) {
      mode3Lattice.render(integrate(3, displayedThrough(seconds, history)));
    }
    if (lateOverlayClip) {
      if (mainTrianglesActive || sceneClips.length) frame = renderLateScene(false);
      lateOverlay.render(lateLocal);
    }
    // Mode 4 follows 0x413050 in the native master frame; only 0x40f930 comes after it.
    if (activeClips.some((clip) => clip.id === 'compositor_mode_4')) {
      mode4Metaballs.render(integrate(4, displayedThrough(seconds, history)));
    }
    // 0x40f930, unconditionally last: the opening fade from black and the 233 s ending fade.
    if (!onlyOverride && onlyEffects.size === 0) fadeOverlay.render(seconds, { history });
    const active = activeClips.map((clip) => clip.id);
    status.textContent = debug
      ? `Energia restoration — t=${seconds.toFixed(3)}s frame=${frame.toFixed(2)} active=${active.join(',') || 'none'}`
      : '';
    return { seconds, frame, active };
  };
  // Live playback keeps every displayed instant (reset on a backwards seek): the integrating
  // modes and the fade replay them exactly as the executable integrated them.
  let displayedHistory = [];
  // ---- follow the window, in the player only. `headless` (?t= and ?inspect=1)
  // keeps one backbuffer for the life of the page so samples stay reproducible;
  // remaster-native drives resizes through __energiaPresent.set() instead. The
  // listener only sets a flag: draw() applies it between frames.
  let pendingResize = false, resizeTimer = 0;
  if (present.active && !headless) {
    const onViewportChange = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { pendingResize = true; }, 250);
    };
    addEventListener('resize', onViewportChange);
    addEventListener('fullscreenchange', onViewportChange);
  }
  let running = false;
  let started = false;
  let ticks = 0;
  const draw = () => {
    if (pendingResize) { pendingResize = false; present.set(null); }
    const now = fixedTime ?? clock.timeSeconds();
    // The history holds FLOAT instants, the unit renderAt reads ([0x55a1ac] is a float). Raw
    // doubles let one instant count twice: when the clock repeated a reading, `now` was not
    // pushed again, yet displayedThrough's `h < seconds` kept the raw entry whenever fround
    // rounded up, beside `seconds` itself. That one frame integrated a phantom extra call, the
    // next dropped it, and modes 2–4 re-simulated from their first call (fps-live.mjs,
    // 2026-12-04: callbacks to 230 ms through mode 3). A repeated float instant is the frame
    // already displayed, as a repeated raw reading always was.
    const instant = Math.fround(now);
    if (displayedHistory.length && instant < displayedHistory.at(-1)) displayedHistory = [];
    const info = renderAt(now, { history: displayedHistory.length ? displayedHistory : null });
    if (!(displayedHistory.length && instant === displayedHistory.at(-1))) displayedHistory.push(instant);
    if (fixedTime !== null) return;             // ?t= renders exactly one frame
    // The side-effect-free "is the show running" observable for harnesses
    // (launcher-inert); they must not ask the clock themselves.
    // `ticks` counts loop iterations: the only proof the loop is live that does not
    // depend on the clock advancing (headless Chrome stalls a media element routed
    // through Web Audio, so show time can sit at 0 under automation).
    window.__energiaNow = { t: info.seconds, frame: info.frame, active: info.active, ticks: ++ticks };
    if (clock.ended || now >= ENERGIA_SHOW_END) { finish(); return; }
    if (running) requestAnimationFrame(draw);
  };

  /** THE END — hand the screen back to the title card it came from, with the
   *  poster, rather than freezing on whatever frame the show stopped on. */
  const finish = () => {
    running = false;
    playing = false;
    clock.pause();
    document.body.classList.remove('playing');
    document.body.classList.add('ended');
    startButton.disabled = false;
    startButton.textContent = 'replay';
  };

  /** Take the screen and play. Replay is this same function, so the two cannot
   *  drift; `rewind` is false on the first play, where there is nothing to rewind. */
  const runShow = async ({ rewind }) => {
    startButton.disabled = true;
    try {
      document.body.classList.remove('ended', 'loading');
      document.body.classList.add('playing');
      if (rewind) await clock.seek(0);
      await clock.start();
      started = true;
      playing = true;
      if (!running) { running = true; requestAnimationFrame(draw); }
    } finally {
      startButton.disabled = false;
      startButton.textContent = 'pause';
    }
  };

  const togglePause = async () => {
    if (!started || !running) return;
    if (playing) { await clock.pause(); playing = false; startButton.textContent = 'resume'; }
    else { await clock.start(); playing = true; startButton.textContent = 'pause'; }
  };

  const toggleFullscreen = () => {
    // May be refused inside an iframe without allow="fullscreen"; nothing depends
    // on it succeeding, and the presenter re-picks on fullscreenchange.
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  if (!headless) {
    // #start means "start" once and "replay" afterwards. No document-wide "any key
    // starts it": #start stays the mechanism that harnesses press.
    startButton.addEventListener('click', () => {
      if (running) togglePause();
      else runShow({ rewind: started });
    });
    fullscreenButton?.addEventListener('click', toggleFullscreen);
    addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;   // never steal a shortcut
      if (event.key === ' ' || event.key === 'Spacebar') { event.preventDefault(); togglePause(); }
      // `f` works before the show starts: sizing the window is the one thing a
      // viewer reasonably wants from a title card, and it must not start the demo.
      else if (event.key === 'f' || event.key === 'F') { event.preventDefault(); toggleFullscreen(); }
      else if (event.key === 'Enter' && !running) runShow({ rewind: started });
    });
  }

  // The PLAYER loop starts on the gesture, not at load. ?t= still renders its one
  // frame here, and ?inspect=1 draws nothing at all — the tooling drives it.
  if (fixedTime !== null) requestAnimationFrame(draw);
  window.__energiaScene = fallback.scene;
  window.__energiaScenes = scenes;
  window.__energiaClock = clock;
  window.__energiaTimeline = showTimeline;
  window.__energiaRawTextures = rawTextures;
  window.__energiaOverlayTextures = overlayTextures;
  window.__energiaMainTriangles = mainTriangles;
  window.__energiaLateOverlay = lateOverlay;
  window.__energiaMode2Particles = mode2Particles;
  window.__energiaMode4Metaballs = mode4Metaballs;
  window.__energiaMode3Lattice = mode3Lattice;
  window.__energiaMode4Metaballs = mode4Metaballs;
  window.__energiaHardcodedCylinder = hardcodedCylinder;
  window.__energiaLateCylinder = lateCylinder;
  window.__energiaOpeningDots = openingDots;
  window.__energiaSunflowerLogo = sunflowerLogo;
  window.__energiaRenderAt = renderAt;

  // ---- INSPECTOR ADAPTER (tools/inspect/ADAPTER.md).
  //
  // Energia is the Sunflower sibling of wonder and takes the same shape: one
  // continuous clock, a LAYERED timeline where several clips are live at once,
  // and a renderAt() that takes ABSOLUTE show seconds. So a per-part score means
  // "the whole frame while this clip was active", and state().active names
  // everything that contributed rather than just the clip the sample is filed
  // under.
  //
  // Both clip tables are exposed: ENERGIA_PHASE_CLIPS and ENERGIA_SCENE_CLIPS
  // are deliberately not flattened into cuts (show-data.js), because the
  // executable runs several of them in the same frame.
  const CLIPS = [...ENERGIA_PHASE_CLIPS, ...ENERGIA_SCENE_CLIPS].map((clip) => ({
    name: clip.id, start: clip.start, dur: clip.end - clip.start,
    assets: clip.data?.assets ?? null,
  }));
  // Comparison offset from prod.json rather than a constant here, so a
  // re-measured alignment does not need a code change. Null until measured.
  // ?inspect only: prod.json sits two levels above web/, so a published site (whose root IS
  // web/) answered every viewer's load with a 404 for a value only the tooling reads.
  let captureOffsetS = 0;
  if (inspect) try {
    const pj = await (await fetch(new URL('../../prod.json', import.meta.url))).json();
    captureOffsetS = (pj.captures?.[0]?.alignmentOffsetMs ?? 0) / 1000;
  } catch { /* no manifest reachable: schedule works, scores will not align */ }

  let lastState = null;
  // The EXP scenes by file name, for tools/inspect/web/facets.js, which names each EXP draw
  // "scene.exp › mesh" so a person can point at an object. Read-only; nothing in the page
  // reads it back. Wonder publishes the same map as __wonderScenes.
  window.__energiaScenes = scenes;
  window.__demo = {
    id: 'energia',
    schedule: () => CLIPS.map((c) => ({
      name: c.name, phase: 1, start: c.start, dur: c.dur,
      captureStart: c.start + captureOffsetS,
    })),
    // plan() intentionally omitted — tools/inspect/plan.mjs owns the grid.
    //
    // `only` swaps the isolation whitelist for the duration of one call; it is
    // restored in a finally so a throwing render cannot leave the page filtered
    // (wonder's adapter, verbatim — the sweep depends on that purity).
    async render({ part, local, only = null, history = null }) {
      const c = CLIPS.find((x) => x.name === part);
      if (!c) return null;
      const previous = onlyOverride;
      if (only) onlyOverride = new Set(only);
      try {
        const info = renderAt(c.start + local, { history });
        lastState = { ...info, part, local, glError: mgl.gl ? mgl.gl.getError() : 0 };
        return lastState;
      } finally {
        onlyOverride = previous;
      }
    },
    // What this adapter supports beyond the required surface, so the inspector
    // can hide controls that would silently do nothing on a port without them.
    features: { only: true },
    state: () => lastState,
    assets: (part) => CLIPS.find((x) => x.name === part)?.assets ?? null,
  };
  // Ready LAST, after __demo exists, so a harness waiting on either flag cannot
  // race a half-built adapter. __energiaReady kept for its existing tools.
  window.__demoReady = true;
  window.__energiaReady = true;
  // Only now can #start do anything: its handler and the whole show exist. Before
  // this the button was live while nothing listened, and a click was lost.
  if (!headless) {
    if (barFill) barFill.style.width = '100%';
    document.body.classList.remove('loading');
    startButton.disabled = false;
    startButton.textContent = 'start';
  }
} catch (error) {
  status.textContent = error.message;
  if (!headless) startButton.textContent = 'failed to load';
  throw error;
}
