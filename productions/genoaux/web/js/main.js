// main.js — Genoaux, in a browser.
//
// The show is a chain of LAYERS, not a scene graph. Each frame clears colour once,
// then for every link in the part's chain sets a viewport, clears DEPTH only, and
// draws — so five scenes composite into one colour buffer with a fresh depth range
// each. That is `FUN_00406df0`, and it is why the parts of this file that look like
// they could be simplified into one pass cannot be.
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
import { buildGeometry, vertexNormals, usesTexGen, ob3Geometry } from './shared/mesh.js';
import { parseOb3 } from './shared/ob3.js';
import { drawScene, setCamera } from './shared/scene.js';
import { createShowClock, msToFrame, partAt } from './shared/clock.js';
import { drawEffect, drawOverlay, RENDER_TEXTURE, OVERLAY_TILES, OVERLAY_TILE_SIZE } from './shared/effects.js';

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

/**
 * Materials name `.bmp`; the shipped files are `.jpg`. Resolution is by basename with
 * the extension replaced, case-insensitively — the engine opens `data\Star.jpg`, the
 * archive holds `Data/Star.jpg`, and the script uses a third casing.
 */
function textureKey(path) {
  const base = String(path).replace(/\\/g, '/').split('/').pop() ?? '';
  return base.replace(/\.[^.]*$/, '').toLowerCase();
}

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

  // Textures, in the script's own order. `fullscreen` entries are NOT part of the
  // load pass in the original — they reach GL through the overlay path — so they are
  // held aside rather than uploaded here.
  status('decoding textures');
  const textures = new Map();
  const overlays = new Map();
  for (const t of script.textures) {
    const img = await loadImage(`assets/data/${t.name}`);
    const mip = !t.flags.includes('nomipmap');
    const handle = gl.createTextureFromImage(img, mip, false);
    if (t.flags.includes('fullscreen')) {
      // Four 320x240 crops in 512x256 textures, each with its ORIGIN at the corner
      // that will face the middle of the screen. The crop table and the mirroring
      // live in effects.js next to the quads they have to agree with, and
      // `test:haujobb-overlay-tiling` asserts that the round trip is the identity —
      // a wrong mirror is invisible to the trace gate and scrambles the picture.
      const { width: TW, height: TH } = OVERLAY_TILE_SIZE;
      const QW = Math.floor(img.width / 2), QH = Math.floor(img.height / 2);
      const tiles = OVERLAY_TILES.map(({ half, flipX, flipY }) => {
        const c = document.createElement('canvas');
        c.width = TW; c.height = TH;
        const x2 = c.getContext('2d');
        x2.save();
        x2.translate(flipX ? QW : 0, flipY ? QH : 0);
        x2.scale(flipX ? -1 : 1, flipY ? -1 : 1);
        x2.drawImage(img, half.x * QW, half.y * QH, QW, QH, 0, 0, QW, QH);
        x2.restore();
        return gl.createTextureFromImage(c, false, true);
      });
      overlays.set(textureKey(t.name), tiles);
    } else {
      textures.set(textureKey(t.name), handle);
    }
  }

  status('reading scenes');
  const scenes = new Map();
  for (const name of script.scenes) {
    const bytes = await loadBytes(`assets/data/${name}`);
    const scene = parseHjb(bytes, { source: name });
    // One retained mesh per node, built once. The engine compiles a display list at
    // load and replays it; createMesh is the same idea with the same lifetime.
    const meshes = new Map();
    (function walk(ns) {
      for (const n of ns) {
        if (n.kind === 'mesh') {
          const g = buildGeometry(n);
          const mat = scene.materials[n.groups[0]?.mat] ?? scene.materials[0];
          // Normals are computed only where they are used: a sphere-map material
          // derives its coordinates from the normal and the eye vector, and every
          // other mesh here is unlit and textured from file UVs.
          let normals = null;
          if (usesTexGen(mat)) {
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

  // STAR.OB3 — the geometry `tunnel` replays 480 times a frame. It is shared
  // byte-identically across five of the nine productions.
  let starMesh = null;
  try {
    const g = ob3Geometry(parseOb3(await loadBytes('assets/data/STAR.OB3'), { source: 'STAR.OB3' }));
    starMesh = gl.createMesh({ positions: g.positions, uvs: [g.uvs], indices: g.indices });
  } catch (e) { status(`STAR.OB3: ${e.message}`); }

  status('');
  const audio = new Audio(`assets/data/${script.music.file}`);
  audio.preload = 'auto';
  const muted = flag('mute') || headless;

  const clock = createShowClock({
    now: () => performance.now(),
    audioMs: () => (muted ? 0 : audio.currentTime * 1000),
  });

  let livePart = 0;
  const drawn = { scenes: 0, effects: 0, effectsSkipped: 0, overlays: 0 };
  const only = params.has('layer') ? Number(params.get('layer')) : null;

  function renderAt(showMs) {
    const part = script.parts[partAt(script.parts, showMs)] ?? script.parts[script.parts.length - 1];
    const w = canvas.width, h = canvas.height;

    // The frame head: projection reset, full viewport, and the ONE colour clear.
    gl.viewport(0, 0, w, h);
    gl.clear();                       // colour and depth, once per frame

    for (const [i, link] of part.layers.entries()) {
      if (only !== null && i !== only) continue;
      const vp = link.renderTexture ? { w: RENDER_TEXTURE.width, h: RENDER_TEXTURE.height } : { w, h };
      gl.viewport(0, 0, vp.w, vp.h);
      gl.pushMatrix();
      gl.clear({ color: false });       // DEPTH only — this is what layers the scenes

      if (link.kind === 'scene') {
        const entry = scenes.get(link.scene.toLowerCase());
        if (entry) {
          const frame = msToFrame(showMs);
          setCamera(gl, entry.scene, frame, vp.w / vp.h);
          drawn.scenes++;
          drawScene(gl, entry.scene, frame, {
            meshOf: (n) => entry.meshes.get(n) ?? null,
            textureOf: (mat) => textures.get(textureKey(mat?.maps?.[0]?.path ?? '')) ?? null,
          });
        }
      } else if (link.kind === 'effect') {
        // drawEffect returns false for an effect that is specified but not written —
        // tunnel among them. The layer is then left alone rather than approximated,
        // so what is missing is missing rather than wrong.
        const did = drawEffect(gl, link, {
          textureOf: (name) => textures.get(textureKey(name)) ?? null,
          starMesh,
          // The tunnel's time phase advances with the show. Its ROTATION BASES are
          // time-dependent and underived (see effects.js), so they are left at rest
          // rather than invented — the starfield will place correctly and not spin.
          timePhase: (showMs / 1000) * 0.1,
          aspect: vp.w / vp.h,
        });
        if (did) drawn.effects++; else drawn.effectsSkipped++;
      }
      gl.popMatrix();
    }
    // The overlay, when the part names one. `overlayBefore` is the fifth [part] line;
    // `standard` means none.
    const name = part.overlayBefore;
    if (name && name.toLowerCase() !== 'standard') {
      const tiles = overlays.get(textureKey(name));
      if (tiles) { drawn.overlays++; drawOverlay(gl, tiles, w, h); }
    }
  }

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

  // The inspect adapter: render() must be a PURE function of its arguments, so it
  // never touches the live clock (METHOD.md — a sampler that carries state between
  // samples produced a fully-formed false defect once).
  window.__demo = {
    id: 'genoaux',
    schedule: () => script.parts.map((p, i) => ({ name: `part${i}:${p.scene}`, endMs: p.endMs })),
    render: ({ showMs }) => renderAt(showMs),
    state: () => ({ parts: script.parts.length, scenes: scenes.size, textures: textures.size, drawn: { ...drawn } }),
  };
  window.__demoReady = true;

  if (params.has('t')) renderAt(Number(params.get('t')) * 1000);
  if (!headless) {
    if (!muted) { try { await audio.play(); } catch { status('press play'); } }
    raf = requestAnimationFrame(frame);
  }
  void raf;
}

boot().catch((e) => { status(`error: ${e.message}`); throw e; });
