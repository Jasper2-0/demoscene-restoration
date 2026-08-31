// Zilog — Canvas recovery harness for the Win32 software renderer.
// Pack, asset, XM and sync decoding are adopted, as are Sections 01, 02, 03 and 06.
// Sections 01 and 02 are pixel-verified against the executable's own
// framebuffers (99.68% and 99.15% byte-identical); section 06 renders but is not
// yet pixel-verified. Frame hashes are review signals, not substitutes for
// executable evidence.

import { ZilogAudioTransport, ZILOG_ANIMATION_ROWS_PER_SECOND, zilogAnimationRow } from './audio.js';
import { createZilogPack } from './pack.js';
import { decodeGfxRgba } from './gfx.js';
import { createNativeFont } from './font.js';
import { parseMob } from './mob.js';
import {
  advanceOpeningHorizontalBlur, renderOpeningNative,
} from './software-renderer.js';
import { renderSimulcraDiagnostic } from './simulcra-renderer.js';
import { renderSection06Native } from './section06-renderer.js';
import { createSection03RingMesh, renderSection03Native } from './section03-renderer.js';
import { createZilogSync, ZILOG_SECTIONS } from './sync.js';
import { XmPlayer } from './shared/xm.js';

const DATA_URL = '../work/src/win32/data.dat';
const DEFAULT_PICTURE = 'fullpics/simulcra.gfx';
let pictures = [];

const canvas = document.querySelector('#screen');
const context = canvas.getContext('2d', { alpha: false });
const start = document.querySelector('#start');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
const headless = params.has('frame') || params.get('inspect') === '1';
// COMPARISON ONLY. Nothing but the adapter's captureStart reads this, so
// playback cannot be affected by getting it wrong. Zero until the capture is
// aligned -- prod.json captures[0].alignmentOffsetMs is still null.
// COMPARISON ONLY. Nothing but the adapter's captureStart reads this, so
// playback cannot be affected by getting it wrong. 60 ms is the MEASURED median
// (prod.json captures[0]); ?capoff= overrides it for re-measuring without an edit.
const CAPTURE_OFFSET_SECONDS = Number(params.get('capoff') ?? 60) / 1000;

if (headless) document.documentElement.classList.add('headless');

context.imageSmoothingEnabled = false;

let pack = null;
let pictureIndex = 0;
let current = null;
let sync = null;
let moduleBytes = null;
let moduleInfo = null;
let transport = null;
let playing = false;
let openingAssets = null;
let simulcraAssets = null;
let frameRenderPending = false;
let openingHorizontalBlur = 0;
let simulcraText = null;
let simulcraTextIntensity = 0;
// S3-R01: the original captures sectionBase = G on the frame that first crosses
// into section 03, and every T after that is G minus it. That makes the exact
// value frame-rate dependent -- two oracle runs at different cadences measured
// it 8.4 rows apart (ADOPTION.md) -- so this reproduces the FORM, capturing it
// the same way, rather than pretending there is one authentic number. It is
// live-playback state only; the inspector adapter derives T from the section
// start instead, because render() there must stay a pure function.
let section03Base = null;
// showSection03 is declared inside the pack-loading block, which is a different
// scope from the animation loop; this is the module-level handle to it.
let section03Render = null;

function updateStatus() {
  if (!current) return;
  const tracker = transport?.state();
  let asset;
  if (current.effectRow === undefined) {
    asset = `${current.name} · ${current.width}×${current.height} · GFX flags ${current.encoding}`;
  } else if (current.stats.silhouetteEdges !== undefined) {
    asset = `${current.name} · native row ${current.effectRow} · `
      + `${current.stats.silhouetteEdges} silhouette edges / ${current.stats.pointSprites} points`;
  } else {
    asset = `${current.name} · native row ${current.effectRow}`;
  }
  if (!tracker) {
    status.textContent = asset;
    return;
  }
  const cue = sync.lookup(tracker.order, tracker.row);
  const section = sync.sectionAt(tracker.order);
  status.textContent = `${asset} · ${section?.id ?? 'outside show'} · `
    + `order ${tracker.order} row ${tracker.row} · cue ${cue.cue} / step ${cue.frameStep}`;
}

// EVIDENCE: zilog.section01.pipeline [PROVEN]
async function showOpening(effectRow = 160, renderOptions = {}) {
  const row = Number(effectRow);
  if (!Number.isFinite(row)) throw new Error('opening row must be finite');
  if (!openingAssets) {
    openingAssets = Promise.all([
      pack.get('3d/3b_2.mob').then(parseMob),
      pack.get('textures/silh_kol.gfx').then(decodeGfxRgba),
      pack.get('fonts/cupertin.gfx').then(decodeGfxRgba).then(createNativeFont),
    ]);
  }
  const [mesh, colourMap, cueTextFont] = await openingAssets;
  const frame = renderOpeningNative(mesh, colourMap.rgba, row, {
    ...renderOptions,
    cueTextFont,
  });
  context.putImageData(new ImageData(frame.rgba, frame.width, frame.height), 0, 0);
  current = {
    name: 'section-01 native pipeline',
    width: frame.width,
    height: frame.height,
    effectRow: row,
    verticalBlurSpan: frame.verticalBlurSpan,
    stats: { ...frame.stats },
  };
  if (renderOptions.animationRow !== undefined) {
    current.animationRow = renderOptions.animationRow;
  }
  if (renderOptions.cue !== undefined) current.cue = renderOptions.cue;
  if (renderOptions.horizontalBlurSpan !== undefined) {
    current.horizontalBlurSpan = renderOptions.horizontalBlurSpan;
  }
  updateStatus();
  return { ...current, camera: frame.camera };
}

async function showSimulcra(effectRow = 640, renderOptions = {}) {
  const row = Number(effectRow);
  if (!Number.isFinite(row)) throw new Error('simulcra row must be finite');
  if (!simulcraAssets) {
    simulcraAssets = Promise.all([
      pack.get('fullpics/simulcra.gfx').then(decodeGfxRgba),
      pack.get('fullpics/mask5.gfx').then(decodeGfxRgba),
      pack.get('fonts/cupertin.gfx').then(decodeGfxRgba).then(createNativeFont),
    ]);
  }
  const [base, exitMask, cueTextFont] = await simulcraAssets;
  const frame = renderSimulcraDiagnostic(base.rgba, exitMask.rgba, row, {
    ...renderOptions,
    cueTextFont,
  });
  context.putImageData(new ImageData(frame.rgba, frame.width, frame.height), 0, 0);
  current = {
    name: 'section-02 native pipeline',
    width: frame.width,
    height: frame.height,
    effectRow: row,
    revealMaskThreshold: frame.revealMaskThreshold,
    particleAmount: frame.particleAmount,
    exitMaskThreshold: frame.exitMaskThreshold,
    stats: { ...frame.stats },
  };
  if (renderOptions.animationRow !== undefined) current.animationRow = renderOptions.animationRow;
  if (renderOptions.cue !== undefined) current.cue = renderOptions.cue;
  if (renderOptions.cueText !== undefined) current.cueText = renderOptions.cueText;
  if (renderOptions.cueTextIntensity !== undefined) {
    current.cueTextIntensity = renderOptions.cueTextIntensity;
  }
  updateStatus();
  return { ...current };
}

async function showPicture(name) {
  const gfx = decodeGfxRgba(await pack.get(name));
  const source = document.createElement('canvas');
  source.width = gfx.width;
  source.height = gfx.height;
  const sourceContext = source.getContext('2d', { alpha: false });
  sourceContext.putImageData(new ImageData(gfx.rgba, gfx.width, gfx.height), 0, 0);

  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  // Some records are 256px-high textures. Keep their native scale and crop
  // rather than inventing a resampling rule the executable did not use.
  context.drawImage(source, 0, 0);
  current = { name, width: gfx.width, height: gfx.height, depth: gfx.depth, encoding: gfx.encoding };
  updateStatus();
  return current;
}

async function cycle(delta) {
  pictureIndex = (pictureIndex + delta + pictures.length) % pictures.length;
  try {
    await showPicture(pictures[pictureIndex]);
  } catch (error) {
    status.textContent = error.message;
  }
}

try {
  const response = await fetch(DATA_URL);
  if (!response.ok) throw new Error(`data.dat: HTTP ${response.status}; run work/unpack.mjs`);
  pack = await createZilogPack(await response.arrayBuffer());

  [moduleBytes, sync] = await Promise.all([
    pack.get('music/ana.xm'),
    Promise.all([pack.get('other/synchros'), pack.get('other/nbvbls')])
      .then(([synchros, nbvbls]) => createZilogSync(synchros, nbvbls)),
  ]);
  const parsedModule = new XmPlayer(moduleBytes, 48000);
  moduleInfo = Object.freeze({
    title: parsedModule.title,
    tracker: parsedModule.tracker,
    songLength: parsedModule.songLength,
    channels: parsedModule.channels,
    speed: parsedModule.defaultSpeed,
    bpm: parsedModule.defaultBpm,
    orders: Object.freeze([...parsedModule.order]),
    patternRows: Object.freeze(parsedModule.patterns.map((pattern) => pattern.rows)),
  });

  const requested = params.get('asset') ?? DEFAULT_PICTURE;
  if (!pack.has(requested)) throw new Error(`data.dat has no ${requested}`);
  pictures = pack.names.filter((name) => name.endsWith('.gfx'));
  pictureIndex = Math.max(0, pictures.indexOf(requested));
  if (params.has('opening')) {
    await showOpening(params.get('opening') || 160);
  } else if (params.has('simulcra')) {
    await showSimulcra(params.get('simulcra') || 640);
  } else {
    await showPicture(requested);
  }

  start.disabled = false;
  start.textContent = 'start original soundtrack';
  start.addEventListener('click', async () => {
    start.disabled = true;
    try {
      if (!transport) transport = new ZilogAudioTransport(moduleBytes);
      if (playing) {
        await transport.pause();
        playing = false;
        start.textContent = 'resume original soundtrack';
      } else {
        await transport.start();
        playing = true;
        start.textContent = 'pause original soundtrack';
        document.body.classList.add('viewing');
      }
    } catch (error) {
      status.textContent = error.message;
      console.error(error);
    } finally {
      start.disabled = false;
    }
  });

  if (headless) {
    document.body.classList.add('viewing');
  }

  // An intentionally diagnostic API. The generic inspector is not installed
  // until the real schedule exists; publishing a one-part fake timeline would
  // turn scaffolding into apparent evidence.
  window.__zilog = {
    packVersion: pack.version,
    entries: () => [...pack.names],
    current: () => current && { ...current },
    show: showPicture,
    opening: showOpening,
    simulcra: showSimulcra,
    section03: showSection03,
    section06: showSection06,
    mesh: async (name) => {
      const mesh = parseMob(await pack.get(name));
      return {
        pointCount: mesh.pointCount,
        faceCount: mesh.faceCount,
        edgeCount: mesh.edgeCount,
        bounds: mesh.bounds,
      };
    },
    music: () => ({ ...moduleInfo, orders: [...moduleInfo.orders], patternRows: [...moduleInfo.patternRows] }),
    sections: () => ZILOG_SECTIONS.map((section) => ({ ...section })),
    syncAt: (order, row) => sync.lookup(order, row),
    tracker: () => transport?.state() ?? null,
  };

  // Section 06 (orders 27-31): circles.gfx behind cones3.mob through render
  // mode 9, framed by the eight gradient lines around its projected bounds.
  // cone_kol.gfx supplies the per-point colours the mode complements.
  // EVIDENCE: zilog.section06.bounds [PROVEN]
  let section06Assets = null;
  async function showSection06(localRow = 0, renderOptions = {}) {
    const row = Number(localRow);
    if (!Number.isFinite(row)) throw new Error('section 06 row must be finite');
    if (!section06Assets) {
      section06Assets = Promise.all([
        pack.get('3d/cones3.mob').then(parseMob),
        pack.get('fullpics/circles.gfx').then(decodeGfxRgba),
        pack.get('textures/cone_kol.gfx').then(decodeGfxRgba),
      ]);
    }
    const [mesh, background, colours] = await section06Assets;
    const frame = renderSection06Native(mesh, colours.rgba, row, {
      background: background.rgba, ...renderOptions,
    });
    context.putImageData(new ImageData(frame.rgba, frame.width, frame.height), 0, 0);
    current = {
      name: 'section-06 native pipeline',
      width: frame.width,
      height: frame.height,
      animationRow: row,
      pointSprites: frame.pointSprites,
      frameLines: frame.frameLines,
      bounds: frame.bounds,
      intensity: frame.intensity,
    };
    return current;
  }

  // Section 03 (orders 14-19): spot.gfx behind the GENERATED ring mesh, drawn
  // through the deformer, the projection and render mode 7, then thresholded by
  // mask2.gfx while the animated threshold is below 260.
  //
  // Deliberately partial. b2.mob and sph1024.mob are loaded by the original and
  // pass through FUN_0040bec7 / FUN_0040c2a6 / FUN_0040c40c / FUN_0040c14f,
  // none of which is recovered, so neither mesh is drawn here at all. The four
  // axis lines and the cue-1 jp09.gfx overlay are likewise absent. What this
  // renders is the part that has evidence.
  // EVIDENCE: zilog.section03.mesh [PROVEN]
  let section03Assets = null;
  const section03Mesh = createSection03RingMesh();
  async function showSection03(localRow = 0, renderOptions = {}) {
    const row = Number(localRow);
    if (!Number.isFinite(row)) throw new Error('section 03 row must be finite');
    if (!section03Assets) {
      section03Assets = Promise.all([
        pack.get('fullpics/spot.gfx').then(decodeGfxRgba),
        pack.get('fullpics/mask2.gfx').then(decodeGfxRgba),
        pack.get('3d/sph1024.mob').then(parseMob),
      ]);
    }
    const [background, mask, meshB] = await section03Assets;
    const frame = renderSection03Native(section03Mesh, {
      background: background.rgba,
      mask: mask.rgba,
      meshB,
      sectionRow: row,
      ...renderOptions,
    });
    context.putImageData(new ImageData(frame.rgba, frame.width, frame.height), 0, 0);
    current = {
      name: 'section-03 native pipeline',
      width: frame.width,
      height: frame.height,
      animationRow: row,
      camera: frame.camera,
      maskThreshold: frame.maskThreshold,
      maskApplied: frame.maskApplied,
      edgesDrawn: frame.edgesDrawn,
      pointsFar: frame.pointsFar,
      pointsNear: frame.pointsNear,
    };
    updateStatus();
    return { ...current };
  }

  // ---- the inspector adapter (tools/inspect/ADAPTER.md) ----------------------
  //
  // Installed only under ?inspect=1, and only for the sections that are really
  // ported: an unported section is not a part, and publishing one would turn
  // scaffolding into apparent evidence. Sections 01, 02, 03 and 06 render;
  // 04-05 and 07-11 do not, so the schedule is DELIBERATELY NON-CONTIGUOUS.
  // Section 06 was taken before 03 because its mesh pass (render mode 9) was
  // already recovered with section 01 -- see work/re/render-modes.json.
  //
  // SECONDS COME FROM THE MODULE, NOT FROM ITS HEADER. The header says speed 3 /
  // bpm 139, and the show does not run at that: the oracle reports order 5 at
  // ms 17017 where those defaults predict 17266, an implied bpm 141
  // (work/re/NOTES.md). XmPlayer.skip() honours the module's own tempo changes,
  // so boundaries are found by stepping a player rather than by arithmetic.
  if (params.get('inspect') === '1') {
    const RATE = 48000;
    // The sections with a real renderer, by id. Adding one here without a
    // renderer publishes a part that reads black to every instrument.
    const RENDERED = new Set(['section-01', 'section-02', 'section-03', 'section-06']);
    const RENDERED_END_ORDER = 31;
    const ROWS_PER_SECOND = ZILOG_ANIMATION_ROWS_PER_SECOND;

    // Walk once, recording the sample index at which each order first appears.
    const orderStartSamples = (() => {
      const probe = new XmPlayer(moduleBytes, RATE);
      probe.reset();
      const starts = new Map([[probe.position, 0]]);
      const CHUNK = Math.round(RATE / 200);          // 5 ms
      for (let n = 0; n < RATE * 240; n += CHUNK) {
        probe.skip(CHUNK);
        if (!starts.has(probe.position)) starts.set(probe.position, n + CHUNK);
        if (probe.position >= RENDERED_END_ORDER && starts.has(RENDERED_END_ORDER)) break;
      }
      return starts;
    })();
    const secondsAtOrder = (order) => (orderStartSamples.get(order) ?? 0) / RATE;

    const rows = ZILOG_SECTIONS
      .filter((section) => RENDERED.has(section.id))
      .map((section, index) => {
        const start = secondsAtOrder(section.startOrder);
        const end = secondsAtOrder(Math.min(section.endOrder, RENDERED_END_ORDER));
        return {
          name: section.id,
          phase: index,
          start,
          dur: Math.max(0, end - start),
          // Single clock: captureStart is start plus the measured alignment.
          // COMPARISON ONLY -- nothing but this reads it, so getting it wrong
          // cannot affect playback.
          captureStart: start + CAPTURE_OFFSET_SECONDS,
          startOrder: section.startOrder,
        };
      })
      .filter((row) => row.dur > 0);

    let lastInfo = null;
    // render() must be a PURE function of its arguments: rebuild the player and
    // fast-forward, never continue from wherever the last call left off.
    const positionAt = (showSeconds) => {
      const probe = new XmPlayer(moduleBytes, RATE);
      probe.reset();
      probe.skip(Math.max(0, Math.round(showSeconds * RATE)));
      // The animation clock comes from MiniFMOD's TRUNCATED counter, not from
      // showSeconds: the two differ by 5.3% and the original uses the former.
      return { order: probe.position, row: probe.row, globalRow: zilogAnimationRow(probe) };
    };

    window.__demo = {
      id: 'zilog',
      schedule: () => rows.map((row) => ({ ...row })),
      async render({ part, local }) {
        const row = rows.find((r) => r.name === part);
        if (!row) return null;
        const showSeconds = row.start + local;
        const { order, row: trackerRow, globalRow } = positionAt(showSeconds);
        const cue = sync.lookup(order, trackerRow);
        // T is section-local. The base is captured on whichever frame first
        // crosses the boundary in the original, which makes its exact value
        // frame-rate dependent (ADOPTION.md); the section start is the
        // deterministic choice and is within one frame of it.
        const animationRow = globalRow - positionAt(row.start).globalRow;
        // Dispatch on the PART, not on the order: the schedule is
        // non-contiguous, so an order-derived branch would send section 06's
        // orders through section 02's renderer and score it against the wrong
        // reference without erroring anywhere.
        let info;
        if (part === 'section-03') {
          // T for the drivers, G for the mask threshold: S3-R02 maps the
          // ABSOLUTE clock 848..1181 while S3-R03/R04 read the section-local
          // one. Feeding one value to both is the mistake section 02 already
          // paid for.
          info = await showSection03(animationRow, { globalRow, cue: cue.cue });
        } else if (part === 'section-06') {
          // The frame fades only past effect row 1968, which is beyond this
          // section, so it renders at the entry intensity throughout.
          info = await showSection06(animationRow, { cue: cue.cue });
        } else if (part === 'section-01') {
          info = await showOpening(cue.effectRow, { animationRow, globalRow, cue: cue.cue });
        } else {
          info = await showSimulcra(cue.effectRow, { animationRow, globalRow, cue: cue.cue });
        }
        lastInfo = Object.freeze({
          ...info, part, showSeconds, order, trackerRow, cue: cue.cue,
        });
        return { ...lastInfo };
      },
      state: () => (lastInfo ? { ...lastInfo } : null),
      features: {},
    };
    window.__demoReady = true;
  }

  section03Render = showSection03;
  window.__zilogReady = true;
} catch (error) {
  start.textContent = 'pack unavailable';
  document.querySelector('.note').textContent = error.message;
  console.error(error);
}

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') document.body.classList.remove('viewing');
  if (!pack || !document.body.classList.contains('viewing')) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); cycle(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); cycle(1); }
});

// EVIDENCE: zilog.section01.pipeline [PROVEN]
function animateStatus() {
  if (document.body.classList.contains('viewing')) {
    updateStatus();
    const tracker = transport?.state();
    const haveRenderer = tracker && (tracker.order < 14 || section03Render);
    if (playing && tracker && tracker.order < 19 && haveRenderer && !frameRenderPending) {
      const cue = sync.lookup(tracker.order, tracker.row);
      let render;
      if (tracker.order >= 14) {
        // Capture the base on the first frame of the section, as the root does.
        if (section03Base === null) section03Base = tracker.animationRow;
        const globalRow = tracker.animationRow;
        render = () => section03Render(globalRow - section03Base, {
          globalRow, cue: cue.cue,
        });
      } else if (tracker.order < 5) {
        section03Base = null;
        const blurState = advanceOpeningHorizontalBlur(
          openingHorizontalBlur, cue.cue, cue.frameStep,
        );
        openingHorizontalBlur = blurState.span;
        render = () => showOpening(cue.effectRow, {
          animationRow: tracker.animationRow,
          globalRow: tracker.animationRow,
          cue: cue.cue,
          ...(blurState.apply ? { horizontalBlurSpan: blurState.span } : {}),
        });
      } else {
        if (current?.name !== 'section-02 native pipeline') {
          simulcraText = null;
          simulcraTextIntensity = 0;
        }
        if (cue.cue === 1) {
          simulcraText = 'art is not';
          simulcraTextIntensity = 255;
        } else if (cue.cue === 2) {
          simulcraText = 'what you see';
          simulcraTextIntensity = 255;
        }
        simulcraTextIntensity = Math.max(0, simulcraTextIntensity - cue.frameStep * 3);
        render = () => showSimulcra(cue.effectRow, {
          animationRow: tracker.animationRow,
          cue: cue.cue,
          cueText: simulcraText,
          cueTextIntensity: simulcraTextIntensity,
        });
      }
      frameRenderPending = true;
      render().catch((error) => {
        status.textContent = error.message;
        console.error(error);
      }).finally(() => {
        frameRenderPending = false;
      });
    }
  }
  requestAnimationFrame(animateStatus);
}
if (!headless) requestAnimationFrame(animateStatus);
