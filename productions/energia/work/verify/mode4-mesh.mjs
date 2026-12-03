#!/usr/bin/env node
// mode4-mesh.mjs — hold compositor mode 4's metaball mesh to the ORIGINAL's arrays, bit for bit.
//
//   node productions/energia/work/verify/mode4-mesh.mjs s145 [more windows…]
//   node productions/energia/work/verify/mode4-mesh.mjs --bless s145 <blob-dir>
//   MODE4_MESH_SABOTAGE=winding|ball node productions/energia/work/verify/mode4-mesh.mjs s145
//
// PURPOSE / INVOCATION: 0x404610 hands its mesh to glDrawElements from client arrays, which the
//             call-stream gate sees only as counts. --bless reads the arrays out of an
//             `apitrace dump --blobs` of a recorded window (blob-dir: calls.txt grep'd to
//             glDrawElements|glVertexPointer|glNormalPointer|glXSwapBuffers, plus blob_call*.bin):
//             per stepped frame, the triangles drawn just before the GL_LINES re-submission — and
//             writes work/verify/oracle-mode4-mesh-<window>.json with the counts and SHA-256 of
//             the position, normal and index bytes. The check replays the particle system
//             (effects/particle-system.js mode4System, activation at the window's first clock) and
//             the polygonizer (effects/mode4-polygonizer.js) in node and compares the hashes.
// MODE:       CHECK (exit 1 when any frame's counts or hashes differ; 2 on bad invocation).
// OBSERVABLE: per frame: vertex count, index count, sha256(positions f32), sha256(normals f32),
//             sha256(indices u32) — bit identity, so particle positions, list order, field,
//             iso surface, normals and winding are all held.
// UNITS:      show seconds (the stepped clock); float32 bytes.
// PAIRING AND COVERAGE: frames by the swap.log order; the calls are the port's (integrating-
//             clock.js over the window's clocks and the show timeline). s145: activation + 0.1 s
//             steps (2–14 balls). s132: 132.0 s (no call) then activation at 132.1 s, 41 mesh
//             frames to 136.1 s — 133.8 s takes both |ISO − v| < ε corner shortcuts (instrumented
//             port), so those are held bit for bit. Edge functions exercised there: 5, 6, 10 only (see mode4-polygonizer.js).
// VALIDATION: sabotage `winding` emits each triangle as (t0, t1, t2) instead of the exe's
//             (t0, t2, t1); `ball` moves the first particle by 1e-3 before polygonising.
// FALSE FINDING PREVENTED: a draw-level ALL AGREE that says nothing about the vertices; and a
//             1e-6-relative tolerance that passed a mis-rounded gradient (646/678 normals bit-equal).
// LIMITATIONS: only the windows blessed. Boundary-cell edges 0–4/7–9/11 never run in the show
//             (instrumented port, 132–157 s at 30 fps: only 5/6/10), so they rest on the disassembly
//             but cannot reach the screen; the |va − vb| < ε shortcut never fired either.
// STATUS:     2026-12-03 — s145, s132 blessed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const windowFile = (name) => path.join(here, `oracle-mode4-mesh-${name}.json`);
const sha = (typed) => crypto.createHash('sha256').update(Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength)).digest('hex');
const args = process.argv.slice(2);
const swapsOf = (name) => [...fs.readFileSync(path.join(repo, 'productions/energia/work/oracle/out', name, 'swap.log'), 'utf8')
  .matchAll(/clock=([\d.]+) swap=(\d+)/g)].map((m) => ({ clock: Number(m[1]), swap: Number(m[2]) }));

if (args[0] === '--bless') {
  const [, name, blobDir] = args;
  if (!name || !blobDir) { console.error('usage: mode4-mesh.mjs --bless <window> <blob-dir>'); process.exit(2); }
  const segments = [[]];
  for (const l of fs.readFileSync(path.join(blobDir, 'calls.txt'), 'utf8').split('\n').filter(Boolean)) {
    if (l.includes('glXSwapBuffers')) segments.push([]); else segments.at(-1).push(l);
  }
  const blob = (l) => fs.readFileSync(path.join(blobDir, l.match(/blob\("([^"]+)"\)/)[1]));
  const f32 = (b) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const frames = swapsOf(name).map(({ clock, swap }) => {
    const seg = segments[swap] ?? [];
    const li = seg.findIndex((l) => l.includes('glDrawElements(mode = GL_LINES'));
    if (li < 0) return { clock, mesh: null };
    let d = li - 1;
    while (!seg[d].includes('glDrawElements(mode = GL_TRIANGLES')) d--;
    const count = Number(seg[d].match(/count = (\d+)/)[1]);
    const ib = blob(seg[d]);
    const indices = new Uint32Array(ib.buffer.slice(ib.byteOffset, ib.byteOffset + count * 4));
    const positions = f32(blob(seg.slice(0, d).findLast((l) => l.includes('glVertexPointer'))));
    const normals = f32(blob(seg.slice(0, d).findLast((l) => l.includes('glNormalPointer'))));
    return { clock, mesh: { vertices: positions.length / 3, indices: count, positions: sha(positions), normals: sha(normals), indexList: sha(indices) } };
  });
  fs.writeFileSync(windowFile(name), JSON.stringify({ window: name, source: 'apitrace dump --blobs (0x404610 client arrays)', blessed: new Date().toISOString().slice(0, 10), frames }, null, 1) + '\n');
  console.log(`blessed ${name}: ${frames.filter((f) => f.mesh).length} mesh frame(s) of ${frames.length}`);
  process.exit(0);
}

if (!args.length) { console.error('usage: mode4-mesh.mjs <window…> | --bless <window> <blob-dir>'); process.exit(2); }
const sabotage = process.env.MODE4_MESH_SABOTAGE ?? null;
const effects = path.join(repo, 'productions/energia/web/js/effects');
const { mode4System } = await import(path.join(effects, 'particle-system.js'));
const { buildEnergiaMode4Polygons } = await import(path.join(effects, 'mode4-polygonizer.js'));
// the port's own activation rule: mode 4 is called only at instants its timeline clip is active
// (a window may open before the first call — s132's 132.0 s draws no mesh; 0x406dc0 activates at
// the first call), as main.js does through integrating-clock.js
const { integratingCalls } = await import(path.join(effects, 'integrating-clock.js'));
const { LayeredTimeline } = await import(path.join(repo, 'productions/energia/web/js/shared/timeline.js'));
const { ENERGIA_PHASE_CLIPS, ENERGIA_SCENE_CLIPS } = await import(path.join(repo, 'productions/energia/web/js/show-data.js'));
const timeline = new LayeredTimeline([...ENERGIA_PHASE_CLIPS, ...ENERGIA_SCENE_CLIPS], { float32Time: true });
const MODE_CLIPS = { 2: 'compositor_mode_2', 3: 'main_effect_mode_3_overlay', 4: 'compositor_mode_4' };
const isActive = (mode, t32) => timeline.active(t32).some((clip) => clip.id === MODE_CLIPS[mode]);
let failures = 0;
for (const name of args) {
  if (!fs.existsSync(windowFile(name))) { console.error(`no blessed window ${name}`); process.exit(2); }
  const { frames } = JSON.parse(fs.readFileSync(windowFile(name), 'utf8'));
  const clocks = frames.map((f) => Math.fround(f.clock));
  frames.forEach((frame, i) => {
    if (!frame.mesh) return;
    const calls = integratingCalls(4, clocks.slice(0, i + 1), isActive);
    if (!calls.length) { failures++; console.log(`FAIL  ${name} @${frame.clock}: the original drew a mesh, the port makes no mode-4 call`); return; }
    const sys = mode4System().replay(calls);
    let list = sys.list;
    if (sabotage === 'ball') list = list.map((p, k) => (k ? p : { ...p, p: [p.p[0] + 1e-3, p.p[1], p.p[2]] }));
    const mesh = buildEnergiaMode4Polygons(list);
    let indices = mesh.indices;
    if (sabotage === 'winding') {
      indices = indices.slice();
      for (let k = 0; k + 2 < indices.length; k += 3) [indices[k + 1], indices[k + 2]] = [indices[k + 2], indices[k + 1]];
    }
    const got = { vertices: mesh.positions.length / 3, indices: indices.length, positions: sha(mesh.positions), normals: sha(mesh.normals), indexList: sha(indices) };
    const bad = Object.keys(frame.mesh).filter((k) => frame.mesh[k] !== got[k]);
    if (bad.length) failures++;
    console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${name} @${frame.clock}: ${got.vertices} vertices, ${got.indices} indices${bad.length ? ` — differ: ${bad.join(', ')} (original ${frame.mesh.vertices}/${frame.mesh.indices})` : ', bit-identical'}`);
  });
}
console.log(failures ? `FAIL  ${failures} frame(s) differ` : 'PASS  every mode-4 mesh is bit-identical to the original');
process.exit(failures ? 1 : 0);
