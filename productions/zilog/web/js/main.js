// Zilog — Canvas recovery harness for the Win32 software renderer.
// Pack, asset, XM and sync decoding are adopted. Sections 03 and 06 are partial.
// Sections 01 and 02 are pixel-verified against the executable's own
// framebuffers (99.68% and 99.15% byte-identical); section 06 measures 96.92%
// after deformer adoption. Frame hashes are review signals, not substitutes for
// executable evidence.

import {
  ZilogAudioTransport, ZilogSectionClock,
  ZILOG_ANIMATION_ROWS_PER_SECOND, zilogAnimationRow,
} from './audio.js';
import { createZilogPack } from './pack.js';
import { decodeGfxRgba } from './gfx.js';
import { createNativeFont } from './font.js';
import { parseMob } from './mob.js';
import {
  advanceOpeningHorizontalBlur, renderOpeningNative, SECTION03_OVERLAY_ASSET,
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
// The section-local clock. FUN_00401170 rebases [0x0041f1f8] at NINE of its
// eleven section loops -- 09 and 10 have no writer -- and each writer stores
// the ABSOLUTE clock G of the frame that first crossed the boundary, which the
// OUTGOING section still rendered with the OLD base. That makes the exact value
// frame-rate dependent (two oracle cadences measured the section-02 base 8.422
// rows apart), so this reproduces the FORM, capturing it the same way, rather
// than pretending there is one authentic number.
//
// It is LIVE-PLAYBACK STATE ONLY. The inspector adapter must not read it:
// render() there has to stay a pure function of its arguments, so it derives T
// from the section start instead (deterministic, and within one frame of this).
// EVIDENCE: zilog.clock.t [PROVEN]
const sectionClock = new ZilogSectionClock();
// showSection03/showSection06 are declared inside the pack-loading block, which
// is a different scope from the animation loop; these are the module-level
// handles to them.
let section03Render = null;
let section06Render = null;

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
  // EVIDENCE: zilog.s06.deformer [PROVEN]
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
  // through the deformer, the projection and render mode 7, with the sph1024.mob
  // point cloud in two halves either side of it, the centre glow and the cross,
  // then thresholded by mask2.gfx while the animated threshold is below 260.
  //
  // Still deliberately partial, but the absence is narrower than it was.
  // FUN_0040bec7 and FUN_0040c14f are NOT unrecovered: they are one point-cloud
  // loop with the depth predicate inverted (JBE on z <= 0, JNC on z >= 0), a
  // painter split ported as drawNativePointCloudHalf. The direct FUN_0041479c
  // sprite and the four FUN_00413fdb axis lines are recovered too. What is still
  // missing from every frame is mesh A -- b2.mob and its two face passes
  // FUN_0040c2a6 / FUN_0040c40c, both still U. The cue-1 jp09.gfx overlay is
  // wired under zilog.section03.cue-overlay.
  // What this renders is the part that has evidence.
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
        pack.get(SECTION03_OVERLAY_ASSET),
      ]);
    }
    const [background, mask, meshB, cueOverlay] = await section03Assets;
    const frame = renderSection03Native(section03Mesh, {
      background: background.rgba,
      mask: mask.rgba,
      meshB,
      cueOverlay,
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
      cueOverlayDrawn: frame.cueOverlayDrawn,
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
          // E gates the exit and G drives its ramp; T drives the geometry.
          // The separate frame-intensity accumulator remains unwired here.
          info = await showSection06(animationRow, {
            globalRow, effectRow: cue.effectRow, cue: cue.cue,
          });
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
  section06Render = showSection06;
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

// The clock wiring below is `zilog.clock.t`; the marker for it is on the
// module-level `sectionClock`, because a marker here would cut this symbol out
// of the zilog.section01.pipeline region that declares it.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
function animateStatus() {
  if (document.body.classList.contains('viewing')) {
    updateStatus();
    const tracker = transport?.state();
    if (playing && tracker && !frameRenderPending) {
      // ONE SAMPLE PER RENDERED FRAME, taken before the dispatch, exactly as
      // the root's `CALL FUN_004010a0` sits at the head of each section loop.
      // `clock.sectionId` is the loop that renders THIS frame, so on the frame
      // that first crosses a boundary it is still the outgoing section and
      // `clock.sectionBase` is still the old base; the rebase lands inside
      // sample() afterwards. `tracker.globalRow` is G.
      const clock = sectionClock.sample(tracker.order, tracker.globalRow);
      const globalRow = clock.globalRow;            // G, ABSOLUTE
      const sectionRow = clock.sectionRow;          // T, SECTION-LOCAL
      const cue = sync.lookup(tracker.order, tracker.row);
      let render = null;
      if (clock.sectionId === 'section-01') {
        // Section 01's base is exactly zero, so T === G here; it is fed T for
        // the naming to stay honest, not because the value differs.
        const blurState = advanceOpeningHorizontalBlur(
          openingHorizontalBlur, cue.cue, cue.frameStep,
        );
        openingHorizontalBlur = blurState.span;
        render = () => showOpening(cue.effectRow, {
          animationRow: sectionRow,
          globalRow,
          cue: cue.cue,
          ...(blurState.apply ? { horizontalBlurSpan: blurState.span } : {}),
        });
      } else if (clock.sectionId === 'section-02') {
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
        // S2-P, S2-G1 (FUN_004161ab) and S2-G2 (FUN_00416322) all read T from
        // [0x0041f190]; the five clamped ramps read G. Passing one value for
        // both is the mistake this section already paid for.
        render = () => showSimulcra(cue.effectRow, {
          animationRow: sectionRow,
          globalRow,
          cue: cue.cue,
          cueText: simulcraText,
          cueTextIntensity: simulcraTextIntensity,
        });
      } else if (clock.sectionId === 'section-03' && section03Render) {
        // T for the camera (S3-R03/R04) and the deformer (MD-02, FUN_0040a298
        // reads the global itself at 0x0040a29e); G for the mask window S3-R02.
        render = () => section03Render(sectionRow, { globalRow, cue: cue.cue });
      } else if (clock.sectionId === 'section-06' && section06Render) {
        // Three T reads at 0x00402fe8 / 0x00403000 / 0x00403018.
        //
        // The intensity accumulator is NOT driven here, and that is a known
        // absence, not a claim that it never fires: FADE_AFTER_EFFECT_ROW is
        // 0x7b0 = 1968 and section 06 is orders 27-30, whose patterns are 64
        // rows each, so E = order*64 + row reaches 1983 and the last fifteen
        // rows of order 30 DO cross the gate. `advanceSection06Intensity` is
        // stateful across frames and belongs to `zilog.section06.bounds`; this
        // unit is authorized to feed section 06 its clock, and the effectRow
        // fade gate is one of the ABSOLUTE integer clocks it must leave
        // untouched. So this call matches the inspector's shape exactly and
        // the section renders at the entry intensity throughout, in both paths.
        render = () => section06Render(sectionRow, {
          globalRow, effectRow: cue.effectRow, cue: cue.cue,
        });
      }
      // Sections 04, 05 and 07-11 have no renderer. They are not driven, and
      // the clock still samples them, because the rebase they carry is what
      // makes the next ported section's T right.
      if (render) {
        frameRenderPending = true;
        render().catch((error) => {
          status.textContent = error.message;
          console.error(error);
        }).finally(() => {
          frameRenderPending = false;
        });
      }
    }
  }
  requestAnimationFrame(animateStatus);
}
if (!headless) requestAnimationFrame(animateStatus);
