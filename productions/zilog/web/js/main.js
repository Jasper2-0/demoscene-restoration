// Zilog — Canvas recovery harness for the Win32 software renderer.
// Pack, asset, XM, sync decoding, and the complete Section 01 pipeline are
// adopted. Section 02 remains diagnostic; frame hashes are review signals,
// not substitutes for executable evidence.

import { ZilogAudioTransport } from './audio.js';
import { createZilogPack } from './pack.js';
import { decodeGfxRgba } from './gfx.js';
import { createNativeFont } from './font.js';
import { parseMob } from './mob.js';
import {
  advanceOpeningHorizontalBlur, renderOpeningNative,
} from './software-renderer.js';
import { renderSimulcraDiagnostic } from './simulcra-renderer.js';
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
    name: 'section-02 provisional diagnostic',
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
    if (playing && tracker && tracker.order < 14 && !frameRenderPending) {
      const cue = sync.lookup(tracker.order, tracker.row);
      let render;
      if (tracker.order < 5) {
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
        if (current?.name !== 'section-02 provisional diagnostic') {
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
