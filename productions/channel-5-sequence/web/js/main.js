// main.js — Channel 5 Sequence, in a browser.
//
// The show is a chain of LAYERS, not a scene graph. Each frame clears colour once,
// then for every link in the part's chain sets a viewport, clears DEPTH only, and
// draws — so five scenes composite into one colour buffer with a fresh depth range
// each. That is `FUN_00406df0`, and it is why the parts of this file that look like
// they could be simplified into one pass cannot be.
//
// THIS IS THE SECOND CONSUMER OF shared/haujobb, and it was chosen because it leans
// on the half Genoaux does not. Genoaux is 2 parts, 7 layers, two effects, one
// overlay, and a clock that anchors ONCE and free-runs for 144 s. Channel 5 is 92
// parts, 94 layers, ZERO effects, nineteen overlays, and enough part boundaries that
// the clock's re-anchor rule actually fires. Under METHOD.md's promotion rule the
// runtime only earns the name `shared` if a second production goes through the
// interface UNMODIFIED — so if anything here had to reach into shared/haujobb and
// change it, that would be the finding, not a chore.
//
// Everything under js/shared/ is vendored from shared/haujobb/ and shared/sunflower/
// by tools/sync-shared-runtime.mjs; a shipped site stands on its own tree, so no page
// here imports across a production boundary. `npm run check:shared-runtime` fails on
// a stale copy.
//
// URL parameters
//   ?t=<seconds>   seek the show clock, then continue live
//   ?step=1        do not run free; advance only through window.__demo
//   ?mute=1        no audio; the wall clock drives the show
//   ?inspect=1     implement the tools/inspect adapter — no audio, no autoplay
//   ?layer=<n>     draw only one link of the chain, for isolating a scene

import { MiniGL } from './shared/minigl.js';
import { parseHjb } from './shared/hjb.js';
import { parseScript } from './shared/script.js';
import { buildGeometry, vertexNormals, usesTexGen } from './shared/mesh.js';
import { createShowClock, partAt } from './shared/clock.js';
import { loadTextures } from './shared/textures.js';
import { createAssetResolver } from './shared/assets.js';
import { drawFrame } from './shared/show.js';
import { sceneIsLit } from './shared/scene.js';
import { createLauncher } from './shared/launcher.js';

const params = new URLSearchParams(location.search);
const flag = (k) => params.has(k) && params.get(k) !== '0';
const headless = flag('inspect') || flag('step') || params.has('t');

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
  const script = parseScript(await loadText('assets/Script.txt'), { source: 'Script.txt' });

  // Textures, in the script's own order. Scene textures upload BOTTOM-UP and
  // `fullscreen` entries become four overlay tiles instead — both conventions live in
  // shared/haujobb/js/textures.js, together, because they must not drift apart.
  // The engine ran on a case-insensitive filesystem and HTTP does not: Script.txt
  // asks for `Black.hjb` where the archive holds `Black.HJB`. index.json carries the
  // real filenames and the resolver maps to them — see shared/haujobb/js/assets.js
  // for how long that went unnoticed and why.
  const index = JSON.parse(await loadText('assets/index.json'));
  const resolve = createAssetResolver(index.data);
  const asset = (name) => `assets/data/${resolve(name)}`;

  status('decoding textures');
  const { textures, overlays } = await loadTextures(gl, script, {
    loadImage: (name) => loadImage(asset(name)),
    canvas: () => document.createElement('canvas'),
  });

  status('reading scenes');
  const scenes = new Map();
  for (const name of script.scenes) {
    const bytes = await loadBytes(asset(name));
    const scene = parseHjb(bytes, { source: name });
    // One retained mesh per node, built once. The engine compiles a display list at
    // load and replays it; createMesh is the same idea with the same lifetime.
    const meshes = new Map();
    const lit = sceneIsLit(scene);
    (function walk(ns) {
      for (const n of ns) {
        if (n.kind === 'mesh') {
          const g = buildGeometry(n);
          const mat = scene.materials[n.groups[0]?.mat] ?? scene.materials[0];
          // Normals are computed only where they are used: a sphere-map material
          // derives its coordinates from the normal and the eye vector, and every
          // other mesh here is unlit and textured from file UVs.
          // Normals are needed by BOTH a sphere-map material (which derives its
          // coordinates from the normal and the eye vector) and any mesh in a LIT
          // scene. Computing them only for texgen left every lit scene flat-shaded
          // and, in MiniGL, effectively black — reported as "the 3d object is
          // completely unlit while in the original it is lit".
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

  // No STAR.OB3 and no effect geometry: Channel 5's 94 layers are all scenes. The
  // effect branch below is kept rather than deleted, because it is the shared layer
  // loop and a layer chain that never takes it is a fact about this production, not
  // about the runtime — `drawn.effects` staying 0 is the assertion.

  status('');
  const audio = new Audio(asset(script.music.file));
  audio.preload = 'auto';
  const muted = flag('mute') || headless;


  let livePart = 0;
  let clock = null;
  const drawn = { scenes: 0, effects: 0, effectsSkipped: 0, overlays: 0 };
  const only = params.has('layer') ? Number(params.get('layer')) : null;

  // One frame, in the engine's own order — head clear, THEN the overlay, THEN the
  // layer chain. That order lives in shared/haujobb/js/show.js because it was wrong
  // here for as long as it lived here, and a gate can only check it where it is
  // emitted as a sequence. See show.js's header.
  const renderAt = (showMs) => drawFrame(gl, script, showMs, {
    width: canvas.width, height: canvas.height,
    textures, overlays,
    sceneOf: (name) => scenes.get(name.toLowerCase()) ?? null,
    starMesh: null,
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

  // THE FIRST FRAME IS NOT THE FRAME A VIEWER SEES, and every `?t=` measurement taken
  // before this was of a COLD one. The engine leaves GL state standing between frames
  // on purpose — the `tunnel` effect ends with GL_BLEND enabled and the next frame's
  // opaque layers inherit it (see the opaque-pass note in shared/haujobb/js/scene.js).
  // So frame 1 differs from frame 2, and frame 2 onward is stable. Rendering twice
  // makes a one-shot render show the settled frame, and makes `render()` repeatable,
  // which tools/inspect/ADAPTER.md requires of it.
  //
  // ADAPTER.md already had the general form of this: "Effects inherit GL state from
  // whatever drew before them", written about Wonder's petals leaving SRC_ALPHA/ONE in
  // force. It is the same phenomenon one frame further out.
  const primeFrame = (showMs) => { renderAt(showMs); renderAt(showMs); };

  // The inspect adapter: render() must be a PURE function of its arguments, so it
  // never touches the live clock (METHOD.md — a sampler that carries state between
  // samples produced a fully-formed false defect once).
  window.__demo = {
    id: 'channel-5-sequence',
    schedule: () => script.parts.map((p, i) => ({ name: `part${i}:${p.scene}`, endMs: p.endMs })),
    render: ({ showMs }) => primeFrame(showMs),
    state: () => ({ parts: script.parts.length, scenes: scenes.size, textures: textures.size, drawn: { ...drawn } }),
  };
  window.__demoReady = true;

  if (params.has('t')) primeFrame(Number(params.get('t')) * 1000);

  // The launcher. THE BUTTON HAD NO HANDLER AND WAS NEVER ENABLED — the page could
  // not be started by a person, in either production, because every check drove it
  // through ?t= / ?step= / ?inspect=, all of which hide the launcher on purpose.
  //
  // The clock is created HERE, on the press, not at load. Its anchor is taken when
  // it is constructed, so a clock built during a slow asset load would already be
  // several seconds into the show before anyone pressed anything — and audio cannot
  // start before a gesture anyway, so anchoring to it earlier would anchor to zero.
  const launcher = createLauncher({
    document,
    onStart: async () => {
      if (!muted) {
        try { await audio.play(); }
        catch { status('audio blocked by the browser — running on the wall clock'); }
      }
      clock = createShowClock({
        now: () => performance.now(),
        audioMs: () => (muted ? 0 : audio.currentTime * 1000),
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
