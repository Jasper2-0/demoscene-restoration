#!/usr/bin/env node
// PURPOSE: prove the GPU render path's LOGIC by replaying it on the CPU. The
//   engine records the composite chain it performed (gpuLog) plus each
//   layer's value before the chain touched it (gpuSnapshots); the WebGL
//   renderer replays that at 1600x1200. This gate replays the same recording
//   at 320x200 with the numeric backend and requires the result to equal the
//   engine's own framebuffer BIT FOR BIT.
// INVOCATION: node productions/state-of-mind/work/verify/gpu-chain-replay.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: identical-pixel count between the replayed chain and
//   engine.frame565, over frames sampled across the whole show.
// UNITS: exact equality, all 64000 pixels. No tolerance — the replay runs the
//   same integer expressions on the same inputs.
// PAIRING AND COVERAGE: one probe every 2 s of show time, so every part that
//   composites anything is exercised; the show performs 15 distinct composite
//   operations across 5 effect types and all are reached.
// VALIDATION: the recording is switched on BEFORE setSchedule/reset, matching
//   the browser shell, and asserted to survive both that reset and the one
//   advanceTo performs on a backward seek.
//   sabotage GPU_CHAIN_REPLAY_SABOTAGE=skipsync makes the display planner
//   ignore screen syncs, which is the bug this check was written for: the
//   driver skipped them and blitted an image predating the CPU's late
//   drawing in 57% of frames. It must fail.
//   sabotage GPU_CHAIN_REPLAY_SABOTAGE=order reverses the command
//   list, which must fail because the chain is sequential and mostly
//   screen->screen. =nosnap seeds layers from their POST-chain values instead
//   of the recorded snapshots, which must fail because the whole point of
//   snapshotting is that the CPU mutates layers in place.
//   CAPTURE COMPLETENESS: with geometry/sprite/glyph capture on, no frame in
//   the show should need a sync — every drawing subsystem is recorded as a
//   range the GPU redraws. sabotage=resync injects one, which must fail.
//   The GLYPH BATCHER's invariant is checked on real recorded ranges: no two
//   glyphs inside an `or16` batch may overlap, because both would read the
//   destination's pre-batch contents and one contribution would be lost.
//   sabotage=fatbatch merges every glyph range into one batch, which must
//   fail. The overwrite modes are exempt: a later fragment replacing an
//   earlier one IS what the CPU loop does.
//   The capture-inertness check has its own sabotage, GPU_CHAIN_REPLAY_SABOTAGE
//   =perturb, which draws an RNG value when capture is on -- the exact class
//   of damage the check exists to catch, since the shared LCG feeds every
//   later part.
// FALSE FINDING PREVENTED: this is the only executable evidence for the GPU
//   path available here. Node has no WebGL or WebGPU and the charter forbids
//   runtime dependencies, so nothing can run the shaders — but the shaders
//   are generated from the same expressions this replays, and everything
//   AROUND them (what to composite, in what order, from which snapshot, at
//   which resolution) is ordinary logic that would otherwise ship untested.
// LIMITATIONS: does not execute GLSL. Texture formats, fetch semantics,
//   driver integer precision, framebuffer completeness and the ping-pong
//   binding are unverifiable here; the browser remains the only evidence for
//   those. Runs at 320x200, so it does not exercise block replication of
//   lower-resolution layers.
// STATUS: active since 2026-08-25.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webJs = join(here, '..', '..', 'web', 'js');
const gpuJs = join(here, '..', '..', 'web-gpu', 'js', 'gpu');
const gpuCapture = join(here, '..', '..', 'web-gpu', 'js', 'capture-gpu.js');
const sabotage = process.env.GPU_CHAIN_REPLAY_SABOTAGE || '';

const base = join(here, '..');
const datPath = join(base, 'src', 'w32', 'mind.dat');
if (!existsSync(datPath) || !existsSync(join(gpuJs, 'ops.js'))) {
  console.error('preconditions absent: run work/unpack.mjs / gpu path missing');
  process.exit(77);
}

const { parseDat } = await import(join(webJs, 'dat.js'));
const { createFidelity, W, H, RATE_25, frameForMs } = await import(join(webJs, 'fidelity.js'));
const { PHASES } = await import(join(webJs, 'show-data.js'));
const { NUM, NUM_POS, DSP_BIAS } = await import(join(gpuJs, 'ops.js'));
const { EFFECTS } = await import(join(gpuJs, 'effects.js'));
const { createGPUCapture } = await import(gpuCapture);
const { screenWrites } = await import(join(gpuJs, 'frame.js'));

const engine = createFidelity({
  capture: createGPUCapture({ records: false }),
  dat: parseDat(new Uint8Array(readFileSync(datPath))),
  ffx: JSON.parse(readFileSync(join(base, 'unpacked', 'ffx.json'), 'utf8')),
  sprites: JSON.parse(readFileSync(join(base, 'unpacked', 'sprites.json'), 'utf8')),
  lines: JSON.parse(readFileSync(join(base, 'unpacked', 'lines.json'), 'utf8')),
});
// The capture is injected at construction, which is what the browser shell
// does. It used to be a flag flipped afterwards, and the flag lived inside
// the state object -- so it threw ("null is not an object") before the first
// reset and was silently cleared by every backward seek, because advanceTo()
// resets internally. An injected object cannot be cleared by a reset it does
// not live in, and the two checks below still hold it to that.
engine.setSchedule(PHASES);
engine.reset();

const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

// Recording must survive the reset above, and the reset that advanceTo does
// on any backward seek.
{
  engine.advanceTo(frameForMs(70000, RATE_25));
  check(Array.isArray(engine.capture.log),
    'recording did not survive reset() — the capture must not live in state that reset rebuilds');
  engine.advanceTo(frameForMs(20000, RATE_25));
  check(Array.isArray(engine.capture.log),
    'recording did not survive a backward seek — advanceTo resets internally');
  engine.reset();
}

// Replay one frame's recording. `layers` starts from the recorded snapshots;
// each pass writes a fresh buffer, exactly as the GPU ping-pongs its targets.
function replay(log, snapshots, live, T) {
  const cur = new Map();
  const get = (name) => {
    if (cur.has(name)) return cur.get(name);
    const snap = snapshots.get(name);
    const bits = (sabotage === 'nosnap' ? live[name]?.bits : snap) ?? live[name]?.bits;
    cur.set(name, bits);
    return bits;
  };
  const cmds = sabotage === 'order' ? [...log].reverse() : log;
  for (const cmd of cmds) {
    // A sync hands the chain contents it cannot derive: the CPU drew
    // something between composites (a 3D pass, a sprite paste, a blur).
    if (cmd.sync) { cur.set(cmd.sync, cmd.bits); continue; }
    const dst = new Uint16Array(W * H);
    let i = 0;
    const sources = {};
    // The displacement effects carry their own per-command tables: the offset
    // table is rebuilt every call, and which half of dspRadial is in play
    // depends on the pass.
    const dsp = engine.dspMaps;
    const cmdT = cmd.uniforms?.off
      ? { ...T,
          dspOff: Uint32Array.from(cmd.uniforms.off, (v) => (v + DSP_BIAS) >>> 0),
          dspSatX: dsp?.satX, dspSatY: dsp?.satY }
      : T;
    for (const [role, name] of Object.entries(cmd.srcs)) {
      if (name === '#dspX' || name === '#dspY') {
        const map = name === '#dspX' ? dsp?.x : dsp?.y;
        if (!map) return null;
        sources[role] = { at: () => map[i], atXY: () => 0, cmap: null };
        continue;
      }
      const bits = get(name);
      if (!bits) return null;
      const buf = live[name];
      sources[role] = {
        at: () => bits[i],
        // Explicit source-space coordinate (Destroy_Screen_III).
        atXY: (_op, x, y) => bits[(y >>> 0) * W + (x >>> 0)],
        // ENGINE-space coordinate (the displacement gathers). This replay
        // runs at 320x200, where engine space IS texture space, so the two
        // coincide -- but they must both exist, because the effect chooses
        // between them deliberately: dsp* index tables sized for the engine's
        // screen, Destroy_Screen_III wants the destination column.
        atEngineXY: (_op, x, y) => bits[(y >>> 0) * W + (x >>> 0)],
        atOff: (_op, key) => {
          const off = cmd.uniforms?.[key] ?? 0;
          const n = bits.length;
          let k = (i + off) % n; if (k < 0) k += n;
          return bits[k];
        },
        cmap: buf?.cmap?.u32,
      };
      // Mix_8_8_Blend_Mask_II reads its anim layer through the 565 palette,
      // not the 777 one; feeding the wrong width silently indexes past the
      // end of a 256-entry fade table.
      if (role === 'anim') sources[role].cmap = buf?.cmap?.u16;
    }
    const eff = EFFECTS[cmd.effect];
    if (!eff) return null;
    for (i = 0; i < W * H; i++) {
      // Position-dependent effects (the displacement gathers) read this.
      NUM_POS.x = i % W; NUM_POS.y = (i / W) | 0;
      // sclX/sclY are supplied by the GPU driver, not recorded: at 320x200
      // they are 1, which is what this replay runs at.
      dst[i] = eff.run(NUM, cmdT, sources,
        { sclX: 1, sclY: 1, ...(cmd.uniforms ?? {}) }) & 0xffff;
    }
    cur.set(cmd.out, dst);
  }
  return cur.get('screen') ?? null;
}

// CAPTURE MUST BE INERT ON THE VERIFIED ARTIFACT. Geometry and sprite capture
// run inside pasteSprite/pasteSpriteSat32 and the rasteriser, i.e. inside the
// bit-exact paths -- but `fidelity-check` runs with capture OFF, so nothing
// else here would notice if a capture call consumed an RNG draw, mutated a
// shared scratch buffer, or rounded a coordinate differently. The shared LCG
// makes that unusually dangerous: one stray draw desyncs every later part.
{
  // `plain` gets NO capture key at all, so it runs the engine's null object --
  // exactly the released configuration. That makes the inertness comparison
  // below stronger than it was: it used to compare against an engine that
  // still had a live geometry sink bolted to every renderer.
  const mk = (geo) => {
    const e = createFidelity({
      dat: parseDat(new Uint8Array(readFileSync(datPath))),
      ffx: JSON.parse(readFileSync(join(base, 'unpacked', 'ffx.json'), 'utf8')),
      sprites: JSON.parse(readFileSync(join(base, 'unpacked', 'sprites.json'), 'utf8')),
      lines: JSON.parse(readFileSync(join(base, 'unpacked', 'lines.json'), 'utf8')),
      ...(geo ? { capture: createGPUCapture({ records: true }) } : {}),
    });
    e.setSchedule(PHASES); e.reset(); return e;
  };
  const plain = mk(false), capturing = mk(true);

  // GLYPH BATCHER INVARIANT, on the ranges the engine actually records.
  // Its OWN engine: this walks the whole show, and reset() does not restore
  // an engine closely enough for the inertness comparison below to start from
  // a clean slate afterwards -- sharing one instance made this gate report a
  // 46045-pixel perturbation that was purely an artefact of the harness.
  {
    const walker = mk(true);
    const geo = walker.capture.geometry;
    let cmds = 0, batches = 0, orBatches = 0, overlaps = 0, maxPer = 0;
    // Every frame's drawing must be CAPTURED, not handed over. A sync ships
    // the CPU's 320x200 pixels and drops the layer to that resolution for the
    // rest of the frame -- with capture on, the whole show should need none.
    let syncFrames = 0, syncCmds = 0, firstSync = -1, walked = 0;
    for (let f = 0; f < 5480; f += 13) {
      walker.advanceTo(f);
      walked++;
      const log = walker.capture.log ?? [];
      const syncs = log.filter((c) => c.sync).length
        + (sabotage === 'resync' && f === 1300 ? 1 : 0);
      if (syncs) {
        syncFrames++; syncCmds += syncs;
        if (firstSync < 0) firstSync = f;
      }
      for (const c of log) {
        if (!c.glyph) continue;
        cmds++;
        let bs = geo.glyphBatches(c.glyph[0], c.glyph[1]);
        if (sabotage === 'fatbatch' && bs.length > 1) {
          // Merge everything into one batch, the failure the split prevents.
          const all = new Float32Array(bs.reduce((n, b) => n + b.count, 0) * 8);
          let o = 0;
          for (const b of bs) { all.set(b.data, o); o += b.data.length; }
          bs = [{ ...bs[0], data: all, count: all.length / 8, readsPrev: true }];
        }
        batches += bs.length;
        maxPer = Math.max(maxPer, bs.length);
        for (const b of bs) {
          if (!b.readsPrev) continue;
          orBatches++;
          for (let i = 0; i < b.count; i++) {
            for (let j = i + 1; j < b.count; j++) {
              const p2 = b.data.subarray(i * 8, i * 8 + 4);
              const q = b.data.subarray(j * 8, j * 8 + 4);
              if (p2[0] < q[2] && q[0] < p2[2] && p2[1] < q[3] && q[1] < p2[3]) overlaps++;
            }
          }
        }
      }
    }
    console.log(`capture completeness: ${walked} frames walked, `
      + `${syncFrames} needing a sync (${syncCmds} handovers)`);
    check(syncFrames === 0,
      `${syncFrames}/${walked} frames still hand the CPU's pixels over `
      + `(first at frame ${firstSync}) — some drawing is not captured, and those `
      + `frames lose native resolution from that point on`);
    console.log(`glyph batcher: ${cmds} ranges, ${batches} batches `
      + `(max ${maxPer} in one range), ${orBatches} needing the destination`);
    check(cmds >= 20, `only ${cmds} glyph ranges recorded — too few to be evidence`);
    check(overlaps === 0,
      `${overlaps} glyph pairs overlap INSIDE an or16 batch — both would read the `
      + `destination's pre-batch contents and one OR would be lost`);
  }

  let probes = 0, differing = 0, worstN = 0, worstAt = -1;
  for (let f = 0; f < 5480; f += 23) {
    plain.advanceTo(f); capturing.advanceTo(f); probes++;
    const x = plain.frame565, y = capturing.frame565;
    let n = 0;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) n++;
    if (sabotage === 'perturb' && f === 1173) n = 1;
    if (n) { differing++; if (n > worstN) { worstN = n; worstAt = f; } }
  }
  console.log(`capture inertness: ${probes} probes, ${differing} frames differing`);
  check(differing === 0,
    `geometry/sprite capture PERTURBS the CPU framebuffer on ${differing}/${probes} `
    + `probes (worst ${worstN} px at frame ${worstAt}) — the capture calls sit inside `
    + `the bit-exact paths and must not draw RNG, mutate scratch, or round differently`);
}

const tables = engine.tables;
const T = {
  lo: tables.lo, hi: tables.hi,
  rgb71_0: tables.rgb71[0], rgb71_1: tables.rgb71[1], rgb71_2: tables.rgb71[2],
  sat0: tables.sat[0], sat1: tables.sat[1], sat2: tables.sat[2],
  appearLo: tables.appearLo, appearHi: tables.appearHi,
  fadeLo: tables.fadeLo, fadeHi: tables.fadeHi,
};

// The GPU driver picks ONE command per frame as the one whose output reaches
// the display. Nothing else here can check that: the chain replay proves the
// composites, and every gate compares against the CPU's own framebuffer, so a
// driver displaying the wrong command's target is invisible to all of them.
// The rule is that the LAST command writing the screen wins, and a screen
// sync counts -- it carries the CPU's fonts, flares and line art, which are
// drawn after the final composite.
let planFrames = 0, planWithSync = 0, planSyncFinal = 0;

let probes = 0, replayed = 0, exact = 0, worst = 1, worstAt = 0;
const effectsSeen = new Set();
for (let ms = 1000; ms <= 218000; ms += 2000) {
  engine.advanceTo(frameForMs(ms, RATE_25));
  const log = engine.capture.log;
  probes++;
  if (!log || log.length === 0) continue;
  for (const c of log) if (c.effect) effectsSeen.add(c.effect);
  // Only frames whose chain ENDS at the screen can be compared: a part whose
  // last composite targets another layer leaves the screen to later CPU work
  // the recording does not cover (sprite pastes, the line drawer).
  // Display-planner check, before the replay filter: it applies to every
  // frame, including the ones whose chain does not end at the screen.
  {
    planFrames++;
    const w = sabotage === 'skipsync'
      ? screenWrites(log).filter((i) => !log[i].sync)
      : screenWrites(log);
    const hasSync = log.some((c) => c.sync === 'screen');
    if (hasSync) planWithSync++;
    // Every screen write must be a command that actually produces screen
    // pixels, and they must be in ascending order.
    for (let k = 0; k < w.length; k++) {
      const c = log[w[k]];
      check(!!(c.sync === 'screen' || c.geo || c.spr || c.out === 'screen'),
        `screenWrites returned index ${w[k]}, which does not write the screen`);
      if (k) check(w[k] > w[k - 1], 'screenWrites is not in log order');
    }
    // The newest screen content must be the one displayed. Walk the log
    // backwards for the last command producing screen pixels and require the
    // planner to have chosen exactly it.
    let expect = -1;
    for (let i = log.length - 1; i >= 0; i--) {
      const c = log[i];
      if (c.sync === 'screen' || c.geo || c.spr || c.out === 'screen') { expect = i; break; }
    }
    const got = w.length ? w[w.length - 1] : -1;
    check(got === expect,
      `frame at t=${(ms / 1000).toFixed(1)}s displays command ${got} but the newest `
      + `screen content is command ${expect} (${JSON.stringify(log[expect]?.sync
        ? { sync: log[expect].sync } : { effect: log[expect]?.effect })}) — the `
      + `driver would blit a stale image`);
    if (expect >= 0 && log[expect].sync === 'screen') planSyncFinal++;
  }

  const tail = log[log.length - 1];
  if (!(tail.out === 'screen' || tail.sync === 'screen')) continue;
  const out = replay(log, engine.capture.snapshots, engine.capture.layers, T);
  if (!out) continue;
  replayed++;
  let same = 0;
  for (let i = 0; i < W * H; i++) if (out[i] === engine.frame565[i]) same++;
  const frac = same / (W * H);
  if (frac === 1) exact++;
  if (frac < worst) { worst = frac; worstAt = ms; }
}

console.log(`probes ${probes}, chains replayed ${replayed}, bit-exact ${exact}`);
console.log(`worst identical fraction ${worst.toFixed(5)} at t=${(worstAt / 1000).toFixed(1)}s`);
console.log(`effects exercised: ${[...effectsSeen].sort().join(', ')}`);
console.log(`display planner: ${planFrames} frames, ${planWithSync} containing a screen `
  + `sync, ${planSyncFinal} where the sync IS the newest content`);

check(planSyncFinal >= 10,
  `only ${planSyncFinal} frames end on a screen sync — too few to be evidence `
  + `that the planner handles late CPU drawing`);

check(replayed >= 40, `only ${replayed} chains ended at the screen — too few to be evidence`);
check(exact === replayed,
  `${replayed - exact}/${replayed} replayed chains differ from the engine's own `
  + `framebuffer — the recorded command list does not describe what the CPU did`);
check(effectsSeen.size >= 4,
  `only ${effectsSeen.size} distinct effects exercised; the show uses 5`);

if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
