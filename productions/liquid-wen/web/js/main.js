// main.js — Liquid... Wen?, in a browser.
//
// The show is a chain of LAYERS, not a scene graph. Each frame clears colour once,
// then for every link in the part's chain sets a viewport, clears DEPTH only, and
// draws. That is `FUN_00406df0`, and it is why the parts of this file that look like
// they could be collapsed into one pass cannot be.
//
// THIS IS THE THIRD CONSUMER OF shared/haujobb, and it goes through the interface
// unmodified — METHOD.md's promotion rule. What it adds over the first two is not
// more of the same: Genoaux is 2 parts with a tunnel, Channel 5 is 92 parts with no
// effects at all, and Liquid is the production that exercises MORPH (21 morph meshes
// against Channel 5's one, which no part draws) and the only one that carries TWO
// SHOWS.
//
// TWO SHOWS, ONE ASSET DECLARATION — and `?script=2` is not a debug switch, it is
// half the production. `SCRIPT.TXT` is an mp3 show of 355 s over 46 parts;
// `SCRIPT2.TXT` is an XM show of 238 s over 47. SCRIPT2's `[scenes]` and `[textures]`
// sections are genuinely EMPTY: it draws 37 scenes and every one is declared by
// SCRIPT.TXT, so the second show only works because the first's declarations were
// loaded. This page therefore ALWAYS reads SCRIPT.TXT for the asset lists and uses the
// selected script only for the part chain — which is what the engine does, and its own
// BASS calls show it loading both soundtracks at startup:
//
//     StreamCreateFile(mem=0 file=data\vicdemo2.mp3) -> 0x1001
//     MusicLoad(mem=0 file=data\joo.xm) -> 0x1002
//
// THREE EFFECT DRAWERS ARE NOT WRITTEN, and this page does not pretend otherwise.
// `droid3`, `griddistord2` and `griddistord3` are used ONLY by this production in the
// whole nine-production family, and `drawEffect` returns false for them — the layer is
// left alone rather than approximated, so what is missing is missing rather than
// wrong. `state().drawn.effectsSkipped` is the count, and it is published so a harness
// can assert it rather than a person remembering it. In SCRIPT.TXT that is 6 layers of
// 129, all inside parts 9 and 13 (90.2-106.1 s); in SCRIPT2 it is 2 of 108, in part 18.
//
// Everything under js/shared/ is vendored from shared/haujobb/ and shared/sunflower/
// by tools/sync-shared-runtime.mjs; a shipped site stands on its own tree, so no page
// here imports across a production boundary. `npm run check:shared-runtime` fails on
// a stale copy.
//
// URL parameters
//   ?script=2      run SCRIPT2.TXT, the XM show (default: SCRIPT.TXT, the mp3 show)
//   ?t=<seconds>   seek the show clock, then continue live
//   ?step=1        do not run free; advance only through window.__demo
//   ?mute=1        no audio; the wall clock drives the show
//   ?inspect=1     implement the tools/inspect adapter — no audio, no autoplay
//   ?layer=<n>     draw only one link of the chain, for isolating a scene

import { MiniGL } from './shared/minigl.js';
import { parseHjb } from './shared/hjb.js';
import { parseScript } from './shared/script.js';
import { parseOb3 } from './shared/ob3.js';
import { buildGeometry, vertexNormals, usesTexGen, ob3Geometry } from './shared/mesh.js';
import { createShowClock, partAt } from './shared/clock.js';
import { loadTextures } from './shared/textures.js';
import { createAssetResolver } from './shared/assets.js';
import { drawFrame } from './shared/show.js';
import { sceneIsLit } from './shared/scene.js';
import { createLauncher } from './shared/launcher.js';
import { XmPlayer } from './shared/xm.js';

const params = new URLSearchParams(location.search);
const flag = (k) => params.has(k) && params.get(k) !== '0';
const headless = flag('inspect') || flag('step') || params.has('t');
const showTwo = params.get('script') === '2';

const status = (m) => { const el = document.getElementById('status'); if (el) el.textContent = m; };

async function loadText(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.text();
}
async function loadBytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}
const loadImage = (url) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => no(new Error(`${url}: image failed`));
  i.src = url;
});

async function boot() {
  const canvas = document.getElementById('screen');
  // MiniGL takes a canvas OR a context. The context is made here so the drawing
  // buffer can be preserved for headless readback, which tools/inspect needs.
  const ctx = canvas.getContext('webgl2', {
    preserveDrawingBuffer: flag('keep') || headless,
    antialias: false,
  });
  if (!ctx) throw new Error('WebGL2 is unavailable');
  const gl = new MiniGL(ctx);

  status('reading the script');
  // ALWAYS the first script for the DECLARATIONS, whichever show runs — see the header.
  const declared = parseScript(await loadText('assets/Script.txt'), { source: 'Script.txt' });
  const script = showTwo
    ? parseScript(await loadText('assets/Script2.txt'), { source: 'Script2.txt' })
    : declared;

  // Textures, in the declaring script's own order. Scene textures upload BOTTOM-UP and
  // `fullscreen` entries become four overlay tiles instead — both conventions live in
  // shared/haujobb/js/textures.js, together, because they must not drift apart.
  // The engine ran on a case-insensitive filesystem and HTTP does not: the scripts ask
  // for `black.hjb` where the container holds `Black.HJB`. index.json carries the real
  // filenames and the resolver maps to them — see shared/haujobb/js/assets.js.
  const index = JSON.parse(await loadText('assets/index.json'));
  const resolve = createAssetResolver(index.data);
  const asset = (name) => `assets/data/${resolve(name)}`;

  status('decoding textures');
  const { textures, overlays } = await loadTextures(gl, declared, {
    loadImage: (name) => loadImage(asset(name)),
    canvas: () => document.createElement('canvas'),
  });

  status('reading scenes');
  const scenes = new Map();
  for (const name of declared.scenes) {
    const bytes = await loadBytes(asset(name));
    const scene = parseHjb(bytes, { source: name });
    // One retained mesh per node, built once. The engine compiles a display list at
    // load and replays it; createMesh is the same idea with the same lifetime — except
    // for a MORPH mesh, which the engine provably cannot compile (its vertices change
    // every frame) and which show.js rebuilds per frame through gl.updateMesh.
    const meshes = new Map();
    const lit = sceneIsLit(scene);
    (function walk(ns) {
      for (const n of ns) {
        if (n.kind === 'mesh') {
          const g = buildGeometry(n);
          const mat = scene.materials[n.groups[0]?.mat] ?? scene.materials[0];
          // Normals are needed by BOTH a sphere-map material (which derives its
          // coordinates from the normal and the eye vector) and any mesh in a LIT
          // scene. Computing them only for texgen left every lit scene flat-shaded.
          let normals = null;
          if (usesTexGen(mat) || lit) {
            const vn = vertexNormals(n);
            normals = new Float32Array(g.count * 3);
            let k = 0;
            for (const face of n.faces) for (const c of face) {
              normals[k++] = vn[c.v * 3]; normals[k++] = vn[c.v * 3 + 1]; normals[k++] = vn[c.v * 3 + 2];
            }
          }
          meshes.set(n, gl.createMesh({ positions: g.positions, uvs: [g.uvs], normals, indices: g.indices }));
        }
        walk(n.children);
      }
    })(scene.nodes);
    scenes.set(name.toLowerCase(), { scene, meshes });
  }

  // STAR.OB3 — the geometry the droid/tunnel family replays. No script names it; the
  // engine loads it unconditionally, so it is a dependency of the EFFECTS rather than
  // of the script. It is byte-identical across five of the nine productions.
  let starMesh = null;
  try {
    const g = ob3Geometry(parseOb3(await loadBytes(asset('STAR.OB3')), { source: 'STAR.OB3' }));
    starMesh = gl.createMesh({ positions: g.positions, uvs: [g.uvs], indices: g.indices });
  } catch (e) { status(`STAR.OB3: ${e.message}`); }

  status('');
  const muted = flag('mute') || headless;

  // THE SOUNDTRACK IS A DIFFERENT KIND PER SHOW, and so is the clock's audio source.
  // The mp3 show hands the show clock `audio.currentTime`; the XM show has no media
  // element to ask, so the replayer's own RENDERED SAMPLE COUNT is the position —
  // exact, monotonic, and it stops when the audio graph stalls, which is the property
  // the clock actually needs. `audioMs` returning 0 makes createShowClock fall back to
  // the wall clock, which is what a muted or headless run wants.
  let audioMs = () => 0;
  let startAudio = async () => {};
  if (!muted) {
    if (script.music?.kind === 'module') {
      const bytes = await loadBytes(asset(script.music.file));
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const player = new XmPlayer(bytes, ac.sampleRate);
      let rendered = 0;
      const node = ac.createScriptProcessor(4096, 0, 2);
      node.onaudioprocess = (e) => {
        const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.getChannelData(1);
        player.render(L, R, e.outputBuffer.length);
        rendered += e.outputBuffer.length;
      };
      node.connect(ac.destination);
      audioMs = () => (rendered / ac.sampleRate) * 1000;
      startAudio = () => ac.resume();
    } else {
      const audio = new Audio(asset(script.music.file));
      audio.preload = 'auto';
      audioMs = () => audio.currentTime * 1000;
      startAudio = () => audio.play();
    }
  }

  let livePart = 0;
  let clock = null;
  const drawn = { scenes: 0, effects: 0, effectsSkipped: 0, overlays: 0 };
  const only = params.has('layer') ? Number(params.get('layer')) : null;

  // One frame, in the engine's own order — head clear, THEN the overlay, THEN the
  // layer chain. That order lives in shared/haujobb/js/show.js because it was wrong in
  // a production's own main.js for as long as it lived there, and a gate can only
  // check it where it is emitted as a sequence.
  const renderAt = (showMs) => drawFrame(gl, script, showMs, {
    width: canvas.width, height: canvas.height,
    textures, overlays,
    sceneOf: (name) => scenes.get(name.toLowerCase()) ?? null,
    starMesh,
    only,
    counters: drawn,
  });

  let raf = 0;
  function frame() {
    const ms = clock.advance();
    if (ms !== null) {
      const next = partAt(script.parts, ms);
      if (next !== livePart) { livePart = next; clock.partBoundary(); }
      renderAt(ms);
    }
    raf = requestAnimationFrame(frame);
  }

  // THE FIRST FRAME IS NOT THE FRAME A VIEWER SEES. The engine leaves GL state standing
  // between frames on purpose, so frame 1 differs from frame 2 and frame 2 onward is
  // stable. Rendering twice makes a one-shot render show the settled frame, and makes
  // `render()` repeatable, which tools/inspect/ADAPTER.md requires of it.
  const primeFrame = (showMs) => { renderAt(showMs); renderAt(showMs); };

  // The inspect adapter: render() must be a PURE function of its arguments, so it
  // never touches the live clock (METHOD.md — a sampler that carries state between
  // samples produced a fully-formed false defect once).
  window.__demo = {
    id: showTwo ? 'liquid-wen:script2' : 'liquid-wen',
    schedule: () => script.parts.map((p, i) => ({ name: `part${i}:${p.scene}`, endMs: p.endMs })),
    render: ({ showMs }) => primeFrame(showMs),
    state: () => ({
      show: showTwo ? 'SCRIPT2.TXT' : 'SCRIPT.TXT',
      parts: script.parts.length, scenes: scenes.size, textures: textures.size,
      drawn: { ...drawn },
    }),
  };
  window.__demoReady = true;

  if (params.has('t')) primeFrame(Number(params.get('t')) * 1000);

  // The clock is created on the PRESS, not at load. Its anchor is taken when it is
  // constructed, so a clock built during a slow asset load would already be several
  // seconds into the show before anyone pressed anything — and audio cannot start
  // before a gesture anyway.
  const launcher = createLauncher({
    document,
    onStart: async () => {
      try { await startAudio(); }
      catch { status('audio blocked by the browser — running on the wall clock'); }
      clock = createShowClock({
        now: () => performance.now(),
        audioMs,
      });
      raf = requestAnimationFrame(frame);
    },
  });
  if (!headless) launcher.ready();
  void raf;
}

boot().catch((e) => {
  status(`error: ${e.message}`);
  const b = document.getElementById('start');
  if (b) { b.disabled = true; b.textContent = 'failed to load'; }
  throw e;
});
