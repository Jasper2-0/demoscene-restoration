// main.js — page entry point: build the demo, drive it, expose it for the
// verification harness.
//
// Query parameters:
//   ?t=<seconds>   seek the show clock (the harness uses this to sample)
//   ?step=1        do not run free: advance only when __demo.step() is called
//   ?mute=1        build without audio (the wall clock then drives the show)
//   ?keep=1        preserveDrawingBuffer, so a harness can read the frame back
//                  in a LATER task than the one that drew it. Off by default:
//                  it costs performance and the live page never needs it.
import { MiniD3D7 } from './shared/minid3d7.js';
import { Demo, SCREEN_WIDTH, SCREEN_HEIGHT } from './kernel.js';
import { compileScript, buildMaterials } from './script.js';
import { buildRegistry, ALL_PLUGINS, stubbedPlugins, portedPlugins } from './effects/registry.js';
import { Texture, decodePcxAsAlpha } from './materials.js';
import { loadZeu } from './zeu.js';

const params = new URLSearchParams(location.search);
const PACK = 'assets/stv';

const packText = async (path) => {
  const rel = String(path).replace(/^\.[\\/]/, '').replace(/\\/g, '/');
  const res = await fetch(`${PACK}/${rel}`);
  return res.ok ? res.text() : null;
};

async function loadPackBytes(path) {
  const rel = String(path).replace(/^\.[\\/]/, '').replace(/\\/g, '/');
  const res = await fetch(`${PACK}/${rel}`);
  return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
}

/** Decode a pack image; JPEG through the browser, PCX through our decoder. */
async function loadPackImage(path) {
  const rel = String(path).replace(/^\.[\\/]/, '').replace(/\\/g, '/');
  const res = await fetch(`${PACK}/${rel}`);
  if (!res.ok) return null;
  if (/\.pcx$/i.test(rel)) return decodePcxAsAlpha(new Uint8Array(await res.arrayBuffer()));
  const bmp = await createImageBitmap(await res.blob());
  const cv = new OffscreenCanvas(bmp.width, bmp.height);
  const ctx = cv.getContext('2d');
  ctx.drawImage(bmp, 0, 0);
  const data = ctx.getImageData(0, 0, bmp.width, bmp.height);
  return { width: bmp.width, height: bmp.height, rgba: new Uint8Array(data.data.buffer) };
}

/**
 * A status line over the canvas. Booting decodes 27 textures, 24 sprite frames
 * and 11 scenes before the first frame, which is a second or two of black on a
 * cold load — indistinguishable from a broken page without this.
 */
function makeOverlay() {
  const el = document.createElement('div');
  el.id = 'status';
  el.textContent = 'loading\u2026';
  document.body.appendChild(el);
  return el;
}

async function boot() {
  const overlay = makeOverlay();
  const canvas = document.getElementById('screen');
  canvas.width = SCREEN_WIDTH;
  canvas.height = SCREEN_HEIGHT;
  const device = new MiniD3D7(canvas, { preserveDrawingBuffer: params.get('keep') === '1' });

  // The script and everything it includes.
  const rootText = await packText('script.txt');
  const includes = new Map();
  // Pre-fetch every include the root names, so compileScript can stay sync.
  for (const m of rootText.matchAll(/^\s*#include\s+(\S+)/gim)) {
    includes.set(m[1], await packText(m[1]));
  }
  const compiled = compileScript(rootText, (p) => includes.get(p) ?? null, { plugins: ALL_PLUGINS });
  overlay.textContent = 'decoding assets\u2026';

  const demo = new Demo(device, { plugins: buildRegistry() });

  // Images an effect asks for at `execute load` time. Pre-decoded here so the
  // effects stay synchronous, exactly as the original's blocking loads are.
  const imageCache = new Map();
  const want = new Set();
  // Two sources, and missing either leaves geometry untextured: images an
  // effect loads by event (`<inst> filename <path>` / `alphaname`), and images
  // a `texture` DECLARATION names in an effect's .txt. The declarations never
  // appear as event values, so populating the cache from events alone gives
  // every scene mesh a null texture — which renders as flat white and looks
  // like a material bug rather than a missing load.
  for (const e of compiled.events) {
    if (e.param === 'filename' || e.param === 'alphaname') want.add(e.value);
  }
  for (const t of compiled.textures) want.add(t.path);
  for (const path of want) {
    if (/\.(jpg|pcx)$/i.test(path) && !imageCache.has(path)) {
      imageCache.set(path, await loadPackImage(path));
    }
  }
  // .zeu scenes an effect asks for at `execute load` time, pre-parsed for the
  // same reason the images are: the original's loads block, so ours can too.
  const sceneCache = new Map();
  for (const e of compiled.events) {
    if (e.param === 'filename' && /\.zeu$/i.test(e.value) && !sceneCache.has(e.value)) {
      const bytes = await loadPackBytes(e.value);
      sceneCache.set(e.value, bytes ? loadZeu(bytes) : null);
    }
  }
  demo.loadScene = (filename) => sceneCache.get(filename) ?? null;

  // anim's frame lists are pack text files named by an event value; the PCX
  // frames they name are not, so both are pulled in here.
  const textCache = new Map();
  for (const e of compiled.events) {
    if (e.param === 'filename' && /\.txt$/i.test(e.value) && !textCache.has(e.value)) {
      textCache.set(e.value, await packText(e.value));
    }
  }
  const spriteFrames = new Set();
  for (const text of textCache.values()) {
    for (const line of String(text ?? '').split(/\r?\n/)) {
      const n = line.trim();
      if (/\.pcx$/i.test(n)) spriteFrames.add(n);
    }
  }
  for (const n of spriteFrames) if (!imageCache.has(n)) imageCache.set(n, await loadPackImage(n));
  demo.loadText = (filename) => textCache.get(filename) ?? null;

  // cAxTextureManager::AddTexture(name, "primary", file, false, "ALPHA") —
  // the "ALPHA" keyword sets the has-alpha flag WITHOUT a separate mask file,
  // because the PCX's own palette index is the alpha channel.
  const spriteIds = new Map();
  demo.addSpriteTexture = (path) => {
    if (spriteIds.has(path)) return spriteIds.get(path);
    const img = imageCache.get(path);
    if (!img) return -1;
    const handle = device.createTexture(img.rgba, img.width, img.height, 0);
    const id = demo.textures.add(new Texture(path, {
      stage: 0, hasAlpha: true, width: img.width, height: img.height, glTexture: handle,
    }));
    spriteIds.set(path, id);
    return id;
  };

  demo.loadImage = (filename, alphaname) => {
    const base = imageCache.get(filename);
    if (!base) return null;
    if (!alphaname) return base;
    const mask = imageCache.get(alphaname);
    if (!mask) return base;
    // cAxPicture::LoadAlpha merges the PCX's alpha into the image.
    const rgba = new Uint8Array(base.rgba);
    const n = Math.min(base.width * base.height, mask.width * mask.height);
    for (let i = 0; i < n; i++) rgba[i * 4 + 3] = mask.rgba[i * 4 + 3];
    return { width: base.width, height: base.height, rgba, hasAlpha: true };
  };

  // Textures declared by the script (the ones materials reference).
  buildMaterials(compiled, {
    textureManager: demo.textures,
    materialManager: demo.materials,
    loadTexture: (decl) => {
      const img = imageCache.get(decl.path) ?? null;
      if (!img) return null;
      const handle = device.createTexture(img.rgba, img.width, img.height, 0);
      return new Texture(decl.name, { stage: decl.stage, width: img.width, height: img.height, glTexture: handle });
    },
  });

  demo.build(compiled);

  // The soundtrack is an MP3 that the release named `sound.vic`, and no static
  // server has a MIME type for `.vic` — ours and GitHub Pages both send
  // application/octet-stream, which a browser may refuse to decode. Fetching
  // it and re-wrapping the bytes as audio/mpeg removes the dependency on the
  // host's MIME table entirely.
  let audio = null;
  if (params.get('mute') !== '1') {
    try {
      const res = await fetch('assets/sound.vic');
      if (res.ok) {
        const blob = new Blob([await res.arrayBuffer()], { type: 'audio/mpeg' });
        audio = new Audio(URL.createObjectURL(blob));
        audio.preload = 'auto';
        demo.audio = audio;
      }
    } catch { /* fall through to the silent clock below */ }
  }

  const stepped = params.get('step') === '1';
  const seek = parseFloat(params.get('t') ?? '');
  let showMs = Number.isFinite(seek) ? seek * 1000 : 0;
  let wallMs = 0;

  // Everything the harness needs, and nothing it has to guess.
  window.__demo = {
    demo, device, compiled,
    ported: portedPlugins(), stubs: stubbedPlugins(),
    screen: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
    /** Advance to an absolute show time, running the event ladder in order. */
    seek(seconds, { fps = 60 } = {}) {
      const target = seconds * 1000;
      if (target < showMs) { demo.reset(); showMs = 0; wallMs = 0; }
      const dt = 1000 / fps;
      // Advance clocks and events without rendering, then draw the frame we
      // actually want. Every effect's phase still accumulates one dt at a
      // time, so the state at the sample point is the state the demo would
      // have reached — only the intermediate pixels are skipped.
      while (showMs < target && !demo.finished) {
        showMs = Math.min(target, showMs + dt);
        wallMs += dt;
        demo.step(wallMs, showMs, { render: showMs >= target });
      }
      if (!demo.finished) demo.drawFrame();
      return { showMs, frame: demo.frame, finished: demo.finished };
    },
    step(dtMs = 1000 / 60) {
      showMs += dtMs; wallMs += dtMs;
      return demo.step(wallMs, showMs);
    },
    // The effective show clock: the MP3 position when there is audio, the
    // wall clock when there is not. Reporting the local variable instead would
    // read 0 for the entire run of an audio-driven page.
    get showMs() { return demo.audio ? demo.showTimeMs() : showMs; },
    glError: () => device.gl.getError(),
  };

  if (Number.isFinite(seek)) window.__demo.seek(seek);

  if (!stepped) {
    let last = performance.now();
    const frame = (now) => {
      const dt = now - last; last = now;
      wallMs += dt;
      if (!demo.audio) showMs += dt;
      if (demo.step(wallMs, demo.audio ? demo.showTimeMs() : showMs)) requestAnimationFrame(frame);
    };

    // THE SHOW CLOCK IS THE MP3 POSITION. That is faithful — it is what
    // cAxPlayer::GetPosition returns — but it means a browser that blocks
    // autoplay leaves currentTime pinned at 0, no timeline event ever fires,
    // and the page sits on a black screen indefinitely. The first `sbs run
    // true` is at exactly 0 ms and the ladder fires on `time < pos`, so even
    // the opening effect never starts.
    //
    // So: try to play, and if the browser refuses, say so and wait for a
    // click rather than pretending to run.
    const start = () => {
      overlay.remove();
      requestAnimationFrame(frame);
    };
    if (demo.audio) {
      demo.audio.play().then(start).catch(() => {
        overlay.textContent = 'click to start';
        overlay.style.cursor = 'pointer';
        const go = () => {
          document.removeEventListener('pointerdown', go);
          demo.audio.play().catch(() => { demo.audio = null; });  // silent fallback
          start();
        };
        document.addEventListener('pointerdown', go);
      });
    } else {
      start();
    }
  } else {
    overlay.remove();
  }

  window.__ready = true;
}

boot().catch((err) => {
  window.__bootError = String(err?.stack ?? err);
  window.__ready = true;      // let the harness see the failure instead of timing out
  console.error(err);
});
