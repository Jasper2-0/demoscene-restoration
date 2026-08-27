// main.js — page entry point: build the demo, drive it, expose it for the
// verification harness.
//
// Query parameters:
//   ?t=<seconds>   seek the show clock (the harness uses this to sample)
//   ?step=1        do not run free: advance only when __demo.step() is called
//   ?mute=1        build without audio (the wall clock then drives the show)
//   ?inspect=1     implement the tools/inspect adapter contract and let the
//                  tooling drive every frame: no audio, no autoplay, no loop.
//   ?keep=1        preserveDrawingBuffer, so a harness can read the frame back
//                  in a LATER task than the one that drew it. Off by default:
//                  it costs performance and the live page never needs it.
//   ?remaster      render at the display's native resolution, locked to 4:3,
//                  instead of the original's 640x480. ?remaster=<width> pins
//                  a size. See work/re/RESOLUTION.md.
//   ?original      the verified artifact: 640x480, the configuration the
//                  gates bless. THIS IS NO LONGER THE DEFAULT -- see THE
//                  VIEWER DEFAULT in boot().
//   ?embedded      strip the chrome for an iframe. The launcher stays: in an
//                  iframe a gesture is the only way to start audio.
import { MiniD3D7, D3DTEX_MIPMAP } from './shared/minid3d7.js';
import { Demo, SCREEN_WIDTH, SCREEN_HEIGHT } from './kernel.js';
import { compileScript, buildMaterials } from './script.js';
import { buildRegistry, ALL_PLUGINS, stubbedPlugins, portedPlugins } from './effects/registry.js';
import { Texture, decodePcxAsAlpha } from './materials.js';
import { loadZeu } from './zeu.js';
import { applyBackbuffer } from './present.js';

const params = new URLSearchParams(location.search);
const PACK = 'assets/stv';

// THE LAUNCHER MUST NOT EXIST FOR A MEASUREMENT. baseline_golden.json -- 225
// samples, medianR 0.9402, blessed 2026-08-24 -- was scored on ?inspect=1
// against a page with no launcher on it, and verdict/disagree re-score against
// it on EVERY gate run. So every harness flag forces the page into the
// `playing` state here, at module scope, before a launcher line can run.
//
// These lived at the foot of boot() until the launcher landed. They move up
// because applyBackbuffer() -- which now has to know whether this is a viewer
// or a harness -- is called some 150 lines earlier than the old site.
const inspect = params.get('inspect') === '1';
const stepped = params.get('step') === '1';
const seek = parseFloat(params.get('t') ?? '');
const headless = inspect || stepped || Number.isFinite(seek);
if (headless) {
  document.body.classList.add('playing');
  // ...and kill the transitions outright. `playing` is applied from module
  // scope, but the launcher's 0.6 s fade still runs once from its initial
  // computed opacity, so a harness sampling immediately after __ready caught
  // it mid-fade at ~1e-3 to ~3e-2. A measurement page has no business
  // animating at all; this makes the harness paths settle in one frame.
  document.documentElement.classList.add('headless');
}
if (params.has('embedded')) document.documentElement.classList.add('embedded');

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
  // index.html ships <div id="status"> as markup now, so the launcher can
  // style it in place. Still created when absent, so a host embedding this
  // module in its own page keeps working -- and so the early-exit paths below
  // can go on calling overlay.remove() unconditionally.
  const existing = document.getElementById('status');
  if (existing) { existing.textContent = 'loading\u2026'; return existing; }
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

  // ---- ?remaster: how many pixels the show is drawn into.
  //
  // AFTER the device, not before, so the pick can be clamped against this
  // context's own MAX_TEXTURE_SIZE / MAX_RENDERBUFFER_SIZE / MAX_VIEWPORT_DIMS.
  // MiniD3D7 publishes its context (`device.gl`, used at :229 and :434 already),
  // so there is no chicken-and-egg. sonnet orders it this way for the same
  // reason; lost-vegas sizes first and has no hardware check at all, which is
  // safe there only because of its hard 4x cap.
  //
  // setRenderScale is the whole of the rest. It keeps `uViewport` LOGICAL while
  // the GL viewport covers the buffer, so nothing in scene.js or effects/ has
  // to know: every `640, 480` in the camera path is consumed as an aspect RATIO
  // (scene.js setProjection), and every XYZRHW coordinate is a literal in the
  // 640x480 the demo was written against.
  //
  // NOTHING DRAWS BETWEEN HERE AND THE FIRST drawFrame(), so unlike lapsus --
  // whose boot loading screen rendered into the corner of the buffer until the
  // viewport was set as part of sizing -- there is no early-draw trap here. The
  // loading overlay is a DOM <div>.
  // THE VIEWER DEFAULT IS NATIVE RESOLUTION; THE VERIFIED DEFAULT IS NOT.
  //
  // createPresenter decides on qs.has('remaster') alone
  // (shared/present/js/backbuffer.js). That module is CHECKED-VENDORED into
  // both lapsus and nowhere and 'npm run check:shared-runtime' gates the
  // drift, so the flip is made HERE, by synthesising the query it is handed.
  // The shared arithmetic is not touched.
  //
  // HEADLESS NEVER FLIPS, and that is the whole safety argument: every gate
  // URL either pins ?remaster=<w> (remaster-native.mjs) or is a bare
  // ?inspect=1, and remaster-inert.mjs asserts the bare case still yields
  // present.active false, data-remaster null and a 640x480 canvas. ?original
  // is the viewer's way back to that same configuration.
  const presentParams = new URLSearchParams(params);
  if (!headless && !params.has('remaster') && !params.has('original')) {
    presentParams.set('remaster', '');
  }
  const present = applyBackbuffer(canvas, device.gl, presentParams);
  if (present.active) device.setRenderScale(present.scale);
  present.afterResize = (pick) => device.setRenderScale(pick.scale);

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
  // The BYTES are cached, not the parsed scene: effects rebuild geometry into
  // the scene they are handed (greets replaces Spring01 entirely, slierten
  // snapshots Slierten's vertices), so handing out the same object twice means
  // the second load snapshots the FIRST run's deformed mesh. Parsing is cheap
  // and this keeps every load pristine.
  const sceneBytes = new Map();
  for (const e of compiled.events) {
    if (e.param === 'filename' && /\.zeu$/i.test(e.value) && !sceneBytes.has(e.value)) {
      sceneBytes.set(e.value, await loadPackBytes(e.value));
    }
  }
  demo.loadScene = (filename) => {
    const bytes = sceneBytes.get(filename);
    return bytes ? loadZeu(bytes) : null;
  };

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
      // MIPMAPS ARE LIVE, and this port had none. cAxTexture::Create builds 5
      // levels unless the declaration says `nomipmap`, and Axiom's device
      // setup (FUN_10008570 @ 0x1000891a) sets D3DTSS_MIPFILTER = 2
      // (D3DTFP_POINT) on BOTH stages — so the levels are sampled, not merely
      // present. re/NOTES.md said MIPFILTER "is never set anywhere seen so
      // far"; that was wrong, and it is corrected there.
      //
      // Only the three credits ring textures carry `nomipmap`; every other
      // texture in the pack gets mip levels. Without them a minified texture
      // aliases instead of averaging, which is BRIGHTER and harsher — the
      // credits spheres ran 1.55x the reference's luma and kaleido 1.23x, both
      // flagged as "something scales the whole frame".
      //
      // FIVE LEVELS, NOT A FULL CHAIN. dwMipMapCount is 5, so D3D clamps at
      // level 4; generateMipmap's full chain keeps halving past that and
      // over-blurs whatever is drawn at extreme minification. That is not
      // theoretical here — the credits swirl compresses its texture enormously
      // near the sphere's silhouette, and an uncapped chain cost creditssrx
      // 0.963 -> 0.857 while fixing kaleido's brightness.
      const flags = decl.mipmap === false ? 0 : D3DTEX_MIPMAP;
      const handle = device.createTexture(img.rgba, img.width, img.height, flags, 4);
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
  if (params.get('mute') !== '1' && params.get('inspect') !== '1') {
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

  // stepped / inspect / seek / headless are module-scope now; see the top.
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
      // ALWAYS rewind. Continuing forward is NOT equivalent, and the argument
      // that it was ("phase accumulates additively over the same 1/60 steps")
      // was wrong: effects rebuild GEOMETRY in draw(), not in tick(), so how
      // many frames happened to be DRAWN before a sample changes the scene
      // state it is drawn from. repeatability.mjs caught it — 25 of 40 samples
      // depended on render order and 2 of 4 differed from a fresh page.
      demo.reset(); showMs = 0; wallMs = 0;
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

  // ---- tools/inspect adapter (see tools/inspect/ADAPTER.md) --------------
  //
  // The shared inspector knows nothing about any production; everything
  // specific lives behind these methods. Implementing them is what lets
  // `node tools/inspect/sweep.mjs nowhere` and the frame/compare tools work
  // here at all.
  //
  // Nowhere has ONE clock — the MP3 — so every part reports phase 0, unlike
  // lapsus where `phase` selects which of two tracks a part belongs to.

  /** Scenes, derived from the compiled timeline rather than a hand-kept list. */
  const schedule = () => {
    const ev = compiled.events.filter((e) => e.param === 'run' && e.timeMs >= 0);
    const open = new Map();
    const parts = [];
    for (const e of ev) {
      if (e.value === '1') open.set(e.target, e.timeMs);
      else if (open.has(e.target)) {
        parts.push({ name: e.target, startMs: open.get(e.target), endMs: e.timeMs });
        open.delete(e.target);
      }
    }
    const exit = compiled.events.find((x) => x.target === 'system' && x.param === 'core');
    for (const [name, startMs] of open) parts.push({ name, startMs, endMs: exit?.timeMs ?? startMs + 1000 });
    parts.sort((a, b) => a.startMs - b.startMs || a.name.localeCompare(b.name));

    // A PART NAME IS AN ID, AND TWO INSTANCES HERE RUN TWICE.
    //
    // `animtext` plays over the sphere scene (45.4-59.2) and again over
    // slierten (182.4-196.2); `sbs` is the backdrop for the whole credits
    // section (0-45.4) and returns for the outro (196.2 to the exit). One
    // entry per run-window is right, but emitting both under the same name is
    // not: render() looks a part up by name, so every sample of a SECOND
    // window was rendered from the FIRST window's start and then scored
    // against the second window's reference frame.
    //
    // It cost animtext six samples at NEGATIVE correlation and dragged sbs to
    // a 0.623 median, and it is invisible from a still: ask frame.mjs for
    // animtext at local 3.541 and it renders the first window, scores 0.991
    // and looks perfect. Only the sweep, which walks every window, ever sees
    // the second one.
    const seen = new Map();
    return parts.map((p) => {
      const n = (seen.get(p.name) ?? 0) + 1;
      seen.set(p.name, n);
      return {
        name: n === 1 ? p.name : `${p.name}-${n}`,
        instance: p.name,          // the script's own name, for reading a report
        phase: 0,
        start: p.startMs / 1000,
        dur: (p.endMs - p.startMs) / 1000,
        captureStart: showToCapture(p.startMs / 1000),
      };
    });
  };

  /**
   * show -> capture, the piecewise map measured in prod.json: a fixed offset
   * with a -53.5 us/s drift, and a ~70 ms skip the capture takes at show
   * ~182.4 (the slierten entry). Using one offset for the whole show would be
   * 70 ms out across the last two scenes.
   */
  function showToCapture(showSeconds) {
    const drift = 53.5e-6 * showSeconds;
    const offset = showSeconds < 183 ? 0.0930 - drift : 0.0233 - drift;
    return showSeconds - offset;
  }

  /** Count what a frame actually submitted, by tallying the device calls. */
  function countingFrame() {
    let objects = 0, triangles = 0, texturedGroups = 0;
    const dev = device;
    const origDraw = dev.DrawPrimitive.bind(dev);
    const origIndexed = dev.DrawIndexedPrimitive.bind(dev);
    const origSetTex = dev.SetTexture.bind(dev);
    let boundTexture = null;
    dev.SetTexture = (stage, tex) => { if (stage === 0) boundTexture = tex; return origSetTex(stage, tex); };
    dev.DrawPrimitive = (type, fvf, v, count, flags) => {
      objects++; if (boundTexture) texturedGroups++;
      if (type === 4) triangles += count / 3; else if (type === 5 || type === 6) triangles += Math.max(0, count - 2);
      return origDraw(type, fvf, v, count, flags);
    };
    dev.DrawIndexedPrimitive = (type, fvf, v, nv, idx, ni, flags) => {
      objects++; if (boundTexture) texturedGroups++;
      triangles += ni / 3;
      return origIndexed(type, fvf, v, nv, idx, ni, flags);
    };
    demo.drawFrame();
    dev.DrawPrimitive = origDraw;
    dev.DrawIndexedPrimitive = origIndexed;
    dev.SetTexture = origSetTex;
    return { objects, triangles: Math.round(triangles), texturedGroups };
  }

  let lastInfo = null;

  Object.assign(window.__demo, {
    id: 'nowhere',
    schedule,
    // plan() is deliberately not overridden: the shared grid in
    // tools/inspect/plan.mjs keeps the sample floor identical across
    // productions, and plan-identity.mjs guards that.

    /**
     * Draw one instant deterministically. Resets and replays rather than
     * continuing from wherever the page happens to be, because a sweep is
     * free to sample out of order — and because effect phase accumulates,
     * so continuing would carry time from an abandoned future.
     */
    async render({ part, local }) {
      const entry = schedule().find((p) => p.name === part);
      if (!entry) return null;
      const target = (entry.start + Math.max(0, local)) * 1000;

      // Rewinding for EVERY sample was once too expensive — replaying the show
      // re-ran all eleven scene loads each time and exhausted the heap around
      // sample 225 — so this used to continue forward when the sample was
      // ahead. Caching scenes as BYTES rather than parsed objects removed that
      // cost: a full sweep is 100 s now.
      // ALWAYS rewind. Continuing forward is NOT equivalent, and the argument
      // that it was ("phase accumulates additively over the same 1/60 steps")
      // was wrong: effects rebuild GEOMETRY in draw(), not in tick(), so how
      // many frames happened to be DRAWN before a sample changes the scene
      // state it is drawn from. repeatability.mjs caught it — 25 of 40 samples
      // depended on render order and 2 of 4 differed from a fresh page.
      demo.reset(); showMs = 0; wallMs = 0;
      const dt = 1000 / 60;

      // Fast-forward silently, but stop ONE frame short of the sample.
      while (showMs < target - dt && !demo.finished) {
        showMs = Math.min(target - dt, showMs + dt);
        wallMs += dt;
        demo.step(wallMs, showMs, { render: false });
      }

      // THE PRIMING DRAW, and why it is not optional. cScene::Render is
      // Handle(t) then the node walk, so the splines that position every
      // camera and object are evaluated INSIDE renderScene — that is, only on
      // a frame that is actually drawn. Every effect then calls
      // SetAsCurrent() BEFORE Render(), exactly as the original does, so the
      // view matrix a frame is drawn with comes from the PREVIOUS drawn
      // frame's Handle. Live at 60 Hz that is a 16 ms lag and invisible.
      //
      // Ticking silently to the sample and drawing once turns that one frame
      // into one SAMPLE: the counting frame gets the camera from two seconds
      // earlier, or — on a part's first sample — the .zeu's load-time values,
      // which is why several parts scored as though their geometry were wrong
      // while every still frame looked structurally right. Drawing the frame
      // before the sample restores the real 1/60 lag.
      if (!demo.finished) demo.step(wallMs, showMs, { render: true });

      // Then step the clocks onto the sample instant without drawing, so the
      // counting frame below is the sample's own draw.
      if (!demo.finished && showMs < target) {
        wallMs += target - showMs;
        showMs = target;
        demo.step(wallMs, showMs, { render: false });
      }

      const counts = countingFrame();
      device.gl.finish();
      const running = demo.effects.filter((f) => f.run).map((f) => f.instanceName);
      lastInfo = {
        scene: part,
        showSeconds: +(showMs / 1000).toFixed(3),
        running,
        ...counts,
        glError: device.gl.getError(),
      };
      return lastInfo;
    },

    /**
     * NOT a letterbox: this canvas IS the frame, all 640x480 of it.
     *
     * What this drops is the band the CAPTURE never recorded. Its geometry was
     * measured by work/verify/capture-geometry.mjs and is written down in
     * prod.json's captureRect: the demo sits about a pixel right and 1.25%
     * taller in the capture than 4.5x scaling would put it, which means the
     * capture's own frame runs out roughly one column and six rows before the
     * demo's does. Those pixels are simply not in the video.
     *
     * prod.json's captureRect makes the reference the region holding demo
     * (0,0)-(637,472). This drops the same band from our side, so the two are
     * the same picture. Without it the reference would be stretched back over
     * content the capture never contained, which is worse than the misalignment
     * it set out to fix.
     *
     * IT IS IN CANVAS BACKING-STORE PIXELS (tools/inspect/ADAPTER.md), and the
     * backing store is not always 640x480 any more -- ?remaster renders at the
     * display's native resolution. A constant here would not fail, it would
     * LIE: compare.mjs hands this rect to ffmpeg as `crop` BEFORE the scale to
     * 640x480, and demo.mjs captures the backing store via toDataURL(), so at
     * 3x an unscaled 637x472 crops the top-left DEVICE corner -- about 212x157
     * logical pixels -- and stretches that fragment over the reference. ffmpeg
     * does not error. Nothing throws. Every score simply becomes wrong.
     *
     * Derived from canvas.width and NOT from device.renderScale, deliberately:
     * canvas.width is the same quantity ffmpeg's crop is measured in and the
     * same one toDataURL emits, so the rect and the image cannot disagree even
     * if some future resize path forgot to call setRenderScale.
     */
    frameRect() {
      const s = canvas.width / SCREEN_WIDTH;
      return { x: 0, y: 0, w: Math.round(637 * s), h: Math.round(472 * s) };
    },

    state() { return lastInfo; },
    features: {},
  });

  // The contract's readiness flag, which the shared tools wait on.
  window.__demoReady = true;

  if (Number.isFinite(seek)) window.__demo.seek(seek);

  if (inspect) {
    // The tooling drives every frame itself: no audio, no autoplay, no loop.
    overlay.remove();
    window.__ready = true;
    return;
  }

  if (!stepped) {
    // ---- follow the window, in the player only.
    //
    // Past the ?inspect=1 return above and inside !stepped deliberately: a
    // sweep's backbuffer must be fixed for the life of the page or its samples
    // are not reproducible. remaster-native drives resizes explicitly through
    // __nowherePresent.set() instead.
    //
    // THE LISTENER NEVER TOUCHES GL. It sets a flag; the frame callback applies
    // it, between frames. present.afterResize carries setRenderScale, so this
    // is the whole of it -- there are no size-dependent GPU resources to free.
    let pendingResize = false, resizeTimer = 0;
    if (present.active) {
      const onViewportChange = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { pendingResize = true; }, 250);
      };
      // One shared timer, so entering fullscreen -- which fires both -- becomes
      // a single apply. The pick re-reads devicePixelRatio when it runs, so
      // dragging between displays is covered without a matchMedia watcher.
      addEventListener('resize', onViewportChange);
      addEventListener('fullscreenchange', onViewportChange);
    }

    let last = performance.now();
    const frame = (now) => {
      if (pendingResize) { pendingResize = false; present.set(null); }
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
    // HEADLESS KEEPS THE OLD PATH, BYTE FOR BYTE. ?t= is a harness URL: it
    // seeks and then continues into live playback, and three gates plus the
    // inspector depend on that. The launcher below is purely additive, and
    // reachable only from the plain URL.
    if (headless) {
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
      window.__ready = true;
      return;
    }

    // ---- the launcher, and nothing above this line knows it exists --------
    //
    // AUTOPLAY IS GONE HERE ON PURPOSE. Inside a click handler play() always
    // resolves, so the 'click to start' fallback above is dead code on this
    // path; keeping it would mean two competing ways to start the show. The
    // cost is that tools/smoke-prod.mjs -- the only harness that loads the
    // plain URL, and the one written because this page once shipped black --
    // can no longer wait for the show to begin. It presses the button now,
    // via prod.json's smoke.startSelector.
    const startBtn = document.getElementById('start');
    let running = false, paused = false, seeking = false, wakeLock = null;

    // THE END IS THE SCRIPT'S, NOT A LITERAL. `system core exit` is what
    // demo.step() reports false on (kernel.js), and schedule() above derives
    // its part table from the same event.
    const exitAt = compiled.events.find((x) => x.target === 'system' && x.param === 'core');
    const SHOW_SECONDS = (exitAt?.timeMs ?? 206400) / 1000;

    let sayTimer = 0;
    const say = (text, ms = 1600) => {
      clearTimeout(sayTimer);
      overlay.textContent = text;
      if (text && ms) sayTimer = setTimeout(() => { overlay.textContent = ''; }, ms);
    };

    // EVERY REPLAY MUST DETACH THE AUDIO FIRST.
    //
    // __demo.seek() always rewinds and re-runs the event ladder from 0, and
    // the ladder's first entry is `system sound start`, which kernel.js
    // applies by calling audio.play(). So a bare seek() starts the music --
    // which is why the poster below would otherwise play the soundtrack
    // behind the title screen, and why a backward seek would stack a second
    // playback on top of the first. Detaching for the duration is the whole
    // fix; the element is restored before anything can observe it missing.
    const replayTo = (seconds) => {
      const a = demo.audio;
      demo.audio = null;
      try { window.__demo.seek(seconds); } finally { demo.audio = a; }
    };

    const stop = (reason) => {
      running = false; paused = false;
      demo.audio?.pause();
      document.body.classList.remove('playing');
      document.body.classList.add('ended', 'poster');
      startBtn.disabled = false;
      startBtn.textContent = 'replay';
      if (reason) say(reason, 2400);
      wakeLock?.release?.().catch(() => {});
      wakeLock = null;
    };

    // PAUSE FREEZES BOTH CLOCKS, OR NEITHER.
    //
    // The show clock is the MP3 and each effect's phase is the WALL clock at
    // SPEED 30 (kernel.js). audio.pause() stops the first. If pause also
    // stopped scheduling this callback, `last` would go stale and the next dt
    // would be the entire pause -- handing every running effect
    // pauseSeconds * 30 of phase in one step. That is the exact failure
    // kernel.js records: a credits phase of 891 instead of 210.
    //
    // So the loop never stops. It re-anchors `last` on any frame it does not
    // advance, and wallMs cannot absorb the gap. Backgrounding a tab is a
    // DIFFERENT case and is already right: rAF stops while the audio keeps
    // running, so on return dt is about the audio's own advance and the two
    // clocks move together, which is what the original did.
    const playerFrame = (now) => {
      requestAnimationFrame(playerFrame);
      if (pendingResize) { pendingResize = false; present.set(null); }
      if (!running || paused || seeking) { last = now; return; }
      const dt = now - last; last = now;
      wallMs += dt;
      if (!demo.audio) showMs += dt;
      if (!demo.step(wallMs, demo.audio ? demo.showTimeMs() : showMs)) stop('the end');
    };

    async function begin() {
      if (running) return;
      document.body.classList.remove('ended');
      document.body.classList.add('playing');
      // RESET BEFORE play(). The rebuild blocks for a beat, and doing it here
      // puts that beat under the launcher's fade instead of behind the first
      // bar of music. The poster left the cursor at POSTER_SECONDS.
      replayTo(0);
      document.body.classList.remove('poster');
      if (demo.audio) {
        demo.audio.currentTime = 0;
        try { await demo.audio.play(); }
        catch { demo.audio = null; say('no audio, running on the wall clock', 2400); }
      }
      last = performance.now();          // re-anchor after every await
      running = true; paused = false;
      startBtn.textContent = 'play';
      try { wakeLock = await navigator.wakeLock?.request('screen') ?? null; }
      catch { wakeLock = null; }
    }

    const togglePause = () => {
      if (!running || seeking) return;
      paused = !paused;
      if (paused) { demo.audio?.pause(); say('paused', 0); }
      else { demo.audio?.play().catch(() => {}); say(''); }
    };

    // SEEK REWINDS IN BOTH DIRECTIONS, and that is not laziness.
    //
    // Backward is forced: applyEvents never rewinds its cursor, so a jump
    // back would leave every `run false` already applied. Forward is a choice,
    // and it is the one __demo.seek and the inspector's render() already made:
    // an effect's phase only accrues while it is running, so carrying it
    // forward leaves the current part animating N seconds behind the music for
    // the rest of that part.
    const seekBy = async (delta) => {
      if (!running || seeking) return;
      const from = demo.audio ? demo.showTimeMs() / 1000 : showMs / 1000;
      const to = Math.max(0, Math.min(from + delta, SHOW_SECONDS - 0.05));
      seeking = true;
      say('seeking to ' + to.toFixed(0) + 's\u2026', 0);
      demo.audio?.pause();
      // Two frames, so the line is actually on screen before the replay
      // blocks the main thread rather than after it.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      replayTo(to);
      if (demo.audio) {
        demo.audio.currentTime = to;
        try { await demo.audio.play(); } catch { /* gesture already spent */ }
      }
      last = performance.now();          // the replay was not wall time
      seeking = false;
      if (paused) { demo.audio?.pause(); say('paused', 0); } else say('');
    };

    const toggleFullscreen = async () => {
      // present.js is already listening for fullscreenchange and re-picks the
      // backbuffer, so there is nothing to do here but ask.
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen?.();
      } catch { /* the browser refused; not worth saying so */ }
    };

    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;   // never steal a shortcut
      switch (e.key) {
        case ' ': case 'Spacebar': e.preventDefault(); togglePause(); break;
        case 'ArrowLeft':  e.preventDefault(); seekBy(-5); break;
        case 'ArrowRight': e.preventDefault(); seekBy(5); break;
        case 'f': case 'F': e.preventDefault(); toggleFullscreen(); break;
        case 'Escape': if (!document.fullscreenElement && running) stop('stopped'); break;
        case 'Enter': if (!running) begin(); break;
      }
    });
    startBtn.addEventListener('click', () => { if (!running) begin(); });

    // THE POSTER IS A REAL FRAME OF THE DEMO, AT 50 SECONDS: the sphere
    // scene, a dark shattered ball over stevie's amber field.
    //
    // TWO MEASUREMENTS PICKED THIS, and both contradicted the obvious guess.
    //
    // The guess was 6.5s. Reasoning from script.txt alone it is the only
    // type-free instant in the show -- every one of the eleven backgr plates
    // has words painted into it (sphereback 'architects of the future',
    // kubusback 'TWISTscientists', fireback 'threestate everywhere'), so the
    // sole gap is sbs alone, between `sbs run true` at 0 and `creditsvic run
    // true` at 8500. RENDERED, that window is black: mean luma 8.6 and a
    // MAXIMUM of 41 across 1s..8.4s, because sbs is a plasma crushed by
    // sbs2's vignette. No filter recovers a picture that is not there.
    //
    // The second guess was that a later instant would be expensive, since
    // seek() always rewinds and replays. Measured, the cost is FLAT: 34 ms to
    // 6.5s, 21 ms to 50s, 24 ms to 120s, 31 ms to 190s. Ticking is O(1) per
    // running effect, so seek()'s reset prologue -- re-applying the PREDEMO
    // events, which boot just paid anyway -- dominates the ticks entirely.
    // That is why the poster is synchronous here where state-of-mind's needs
    // 6 ms yielding slices, and why seekBy above needs none either.
    //
    // So the instant is free to be chosen on looks. 50s is the demo's
    // strongest frame. It does carry sphereback's THREESTATE block at upper
    // left; the launcher's scrim is weighted to sit on it, and the title is
    // centred where the plate is empty.
    const POSTER_SECONDS = 50;
    document.body.classList.add('poster');
    replayTo(POSTER_SECONDS);

    startBtn.disabled = false;
    startBtn.textContent = 'play';
    say('');
    requestAnimationFrame(playerFrame);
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
