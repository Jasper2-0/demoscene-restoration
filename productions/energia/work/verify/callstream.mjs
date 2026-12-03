#!/usr/bin/env node
// callstream.mjs — hold energia's port to the ORIGINAL's recorded draw stream, hermetically.
//
//   node productions/energia/work/verify/callstream.mjs s20 [more windows…]
//   node productions/energia/work/verify/callstream.mjs --bless s20 productions/energia/work/oracle/out/s20/original.jsonl
//   CALLSTREAM_SABOTAGE=matrix|order|drop|flip|blend|colour|shade|texmatrix|normal|texenv node productions/energia/work/verify/callstream.mjs s20
//
// PURPOSE / INVOCATION: the call-stream oracle's gate (work/re/ORACLE_WORKFLOW.md). A window of the
//             original was recorded under Wine on a stepped clock (tools/winebox/record-stepped.sh)
//             and parsed (tools/winebox/parse-apitrace.mjs); --bless condenses it to
//             work/verify/oracle-callstream-<window>.json (committed — no Docker needed to check). The
//             check records the port at the same show times (tools/record-minigl-draws.mjs --times
//             --matrix) and runs tools/winebox/compare-ops.mjs --draws --strict on the two.
// MODE:       CHECK (exit 1 when any paired draw disagrees or is missing; 2 on bad invocation).
// OBSERVABLE: per frame, the draws in submission order — mode, vertex count, texture identity —
//             and for each the modelview and projection in effect, the vertex bounding box, and
//             the first 64 vertices of each begin/end prim with their unit-0 texcoord (null under
//             texgen or with unit-0 texturing off, where the current texcoord is not sampled) and
//             current colour, and the current normal where unit-0 sphere-map texgen reads it
//             (normalised when GL_NORMALIZE is on, as GL hands it to texgen; null elsewhere —
//             lighting is never on); and the raster state that can change a pixel — blend enable and
//             factors (while blending), depth test, depth mask (while testing), culling and face
//             (polygons only), shade model, current colour — and the unit-0 texture matrix while
//             unit 0 samples (an effect that applies it on the CPU, mode 4, reports the matrix it
//             applied: mgl.bakedTexMatrix0). Port side read from the WebGL context itself.
// UNITS:      show seconds (= the original's stepped clock: the recorder presses no keys);
//             matrices compared absolutely in their linear part, translations relative (1e-3).
// PAIRING AND COVERAGE: frames pair by instant, draws by an LCS over their keys. Coverage is the
//             windows passed; each covers only the effects live in it (s20: wave field, dot field,
//             texture cut, hardcoded cylinder).
// VALIDATION: sabotage modes corrupt the PORT's recording after capture — `matrix` nudges one
//             rotation entry by 0.01, `order` swaps two differently-keyed draws, `drop` deletes a
//             draw, `flip` mirrors one textured card's t coordinate (the logo defect reported
//             2026-12-03), `blend` toggles one draw's blend enable, `colour` raises one draw's alpha
//             by 0.05, `shade` flips one draw's shade model, `texmatrix` shifts one textured draw's
//             texture matrix by 0.05 in s, `normal` tilts one texgen draw's normals by 0.05 in x
//             `texenv` sets one textured draw's unit-0 env mode to REPLACE — and each must fail
//             the check.
// FALSE FINDING PREVENTED: the pixel campaign's r ≈ 0.36 against overlapping layers, which could
//             not say which layer was wrong; and a relative-to-largest-entry matrix metric that
//             read a 50° rotation difference as 1e-3 next to a 900-unit translation; and sixteen
//             windows of "ALL AGREE" while the 0x40f070 cylinders were depth-tested and culled
//             (the opening's colour cast), the wave field's first pass blended, the ribbon unculled
//             and kurwa2_/freak unblended — draws that matched in shape and not in state; and
//             scene textures that never scrolled ("Material #1" offset, 0x40d600), box textures
//             offset by the current instead of the previous call (0x4133e0), and wave/dot fields
//             drawn with identity where the original inherits mode 4's matrix — all invisible
//             until the texture matrix was recorded; and a wave field sphere-mapped through unit
//             edge-vector normals with GL_NORMALIZE off where the original crosses two vertex
//             POSITIONS (0x401dd0) and normalises (s8 mean |d| 11.75 vs the Mesa replay), and a skymap whose
//             first strip restarted at (0, 0, 1) instead of the previous frame's last normal —
//             both invisible until the normal was recorded; and mode 4 drawn with REPLACE as a
//             'departure toward the capture' from a GL_ADD that GL never applied (the call's
//             target is GL_TEXTURE_2D: GL_INVALID_ENUM) — invisible until the env was recorded.
// LIMITATIONS: the texture environment beyond unit 0's mode (combiner state, env colour), unit-1 texture matrix, colour arrays (scene-colours.mjs holds those) and texture
//             CONTENTS are not compared;
//             texture identity is first-bind order (a consistent swap passes); draws from a
//             buffer (`elems`) carry no vertex bbox, so the cylinder's positions are unheld; the
//             integrating effects (compositor modes 2–4) are replayed from the window's clocks. `allowed` entries in a window file are draws the port need not
//             make, each with its reason.
// STATUS:     2026-12-03, windows s0 s8 s13 s20 s35 s50 s57 s60 s90 s125 s133 s145 s165 s183 s200
//             s250 — every layer of the show, no allowed draws. Colours: scene-colours.mjs; the
//             mode-4 mesh's client arrays: mode4-mesh.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
// blessed windows follow the repo's committed-oracle convention: work/verify/oracle-*.json
// gzipped: with the texgen normal per vertex, s183 passed the pre-commit 10 MB limit as JSON
const windowFile = (name) => path.join(here, `oracle-callstream-${name}.json.gz`);
const readWindow = (name) => JSON.parse(zlib.gunzipSync(fs.readFileSync(windowFile(name))).toString('utf8'));
const args = process.argv.slice(2);

if (args[0] === '--bless') {
  const [, name, src] = args;
  if (!name || !src) { console.error('usage: callstream.mjs --bless <window> <original.jsonl>'); process.exit(2); }
  const rows = fs.readFileSync(src, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const prev = fs.existsSync(windowFile(name)) ? readWindow(name) : {};
  const out = {
    window: name,
    source: 'tools/winebox/record-stepped.sh energia → apitrace → tools/winebox/parse-apitrace.mjs',
    blessed: new Date().toISOString().slice(0, 10),
    allowed: prev.allowed ?? [],
    frames: rows.map((r) => ({ frame: r.frame, clock: r.clock, draws: r.draws })),
  };
  fs.writeFileSync(windowFile(name), zlib.gzipSync(JSON.stringify(out) + '\n', { level: 9 }));
  console.log(`blessed ${name}: ${out.frames.length} frames, ${out.frames.reduce((n, f) => n + f.draws.length, 0)} draws`);
  process.exit(0);
}

const windows = args.filter((a) => !a.startsWith('--'));
if (!windows.length) { console.error('usage: callstream.mjs <window…> | --bless <window> <original.jsonl>'); process.exit(2); }
const sabotage = process.env.CALLSTREAM_SABOTAGE ?? '';
if (sabotage && !['matrix', 'order', 'drop', 'flip', 'blend', 'colour', 'shade', 'texmatrix', 'normal', 'texenv'].includes(sabotage)) { console.error(`unknown CALLSTREAM_SABOTAGE=${sabotage}`); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'energia-callstream-'));
let failed = false;
try {
  for (const name of windows) {
    const file = windowFile(name);
    if (!fs.existsSync(file)) { console.error(`no blessed window ${path.relative(repo, file)}`); process.exit(2); }
    const w = readWindow(name);
    // the original's side, minus the explicitly allowed draws (each carries its reason)
    const orig = w.frames.map((f) => ({ frame: f.frame, clock: f.clock, ops: [],
      draws: f.draws.filter((d) => !w.allowed.some((a) => a.clock === f.clock && a.draw === d.i)) }));
    const origFile = path.join(tmp, `${name}-original.jsonl`), portFile = path.join(tmp, `${name}-port.jsonl`);
    fs.writeFileSync(origFile, orig.map((r) => JSON.stringify(r)).join('\n') + '\n');
    const rec = spawnSync('node', [path.join(repo, 'tools/record-minigl-draws.mjs'), 'energia',
      '--times', w.frames.map((f) => f.clock).join(','), '--matrix', '--out', portFile], { cwd: repo, encoding: 'utf8' });
    if (rec.status !== 0) { console.error(rec.stdout + rec.stderr); console.error(`${name}: port recording failed`); failed = true; continue; }
    if (sabotage) {
      const rows = fs.readFileSync(portFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
      const st = rows[rows.length - 1].states;
      const draws = st.map((s, k) => (s.kind ? k : -1)).filter((k) => k >= 0);
      const k = draws[Math.floor(draws.length / 2)];
      if (sabotage === 'matrix') st[k].modelview[1] += 0.01;
      if (sabotage === 'drop') st.splice(k, 1);
      if (sabotage === 'blend') st[k].gl.blend = !st[k].gl.blend;           // a blend enable left on/off
      if (sabotage === 'texmatrix') {                                       // a texture scroll 0.05 off
        const textured = st.find((s) => s.kind && s.gl?.texMatrix0);
        if (textured) textured.gl.texMatrix0[12] += 0.05;                 // windows without one stay clean
      }
      if (sabotage === 'normal') {                                          // a texgen normal tilted 0.05
        const lit = st.find((s) => s.kind && s.verts?.some((v) => v[9] != null));
        if (lit) lit.verts = lit.verts.map((v) => v.map((x, c) => (c === 9 && x != null ? x + 0.05 : x)));   // windows without one stay clean
      }
      if (sabotage === 'texenv') {                                          // a texture env mode not in force
        const textured = st.find((s) => s.kind && s.gl?.env0);
        if (textured) textured.gl.env0 = 'REPLACE';                       // windows without one stay clean
      }
      if (sabotage === 'shade') st[k].gl.shade = st[k].gl.shade === 'FLAT' ? 'SMOOTH' : 'FLAT';
      if (sabotage === 'colour') {                                          // a fade alpha 0.05 off
        st[k].gl.color = st[k].gl.color.map((v, c) => (c === 3 ? v + 0.05 : v));
        if (st[k].verts) st[k].verts = st[k].verts.map((v) => v.map((x, c) => (c === 8 && x != null ? x + 0.05 : x)));
      }
      if (sabotage === 'flip') {          // the reported defect: a card drawn upside down (t → 1 − t)
        const card = st.filter((s) => s.kind && s.tex !== 0 && s.verts?.length === 4 && s.verts.every((v) => v[4] != null)).pop();
        if (!card) throw new Error('flip sabotage: no textured 4-vertex card in the last frame');
        card.verts = card.verts.map((v) => [v[0], v[1], v[2], v[3], 1 - v[4], ...v.slice(5)]);
      }
      if (sabotage === 'order') {
        const key = (s) => `${s.mode}:${s.n}`;
        const j = draws.findIndex((x, q) => q > 0 && key(st[draws[q - 1]]) !== key(st[x]));
        [st[draws[j - 1]], st[draws[j]]] = [st[draws[j]], st[draws[j - 1]]];
      }
      fs.writeFileSync(portFile, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
      console.log(`SABOTAGE ${sabotage}: port recording corrupted`);
    }
    const cmp = spawnSync('node', [path.join(repo, 'tools/winebox/compare-ops.mjs'), origFile, portFile, '--draws', '--strict'],
      { cwd: repo, encoding: 'utf8' });
    const lines = cmp.stdout.split('\n').filter((l) => l && !l.startsWith('      '));
    console.log(`── window ${name} (${w.frames.length} frames, ${w.allowed.length} allowed)`);
    console.log(lines.join('\n'));
    if (cmp.status !== 0) failed = true;
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(failed ? 'FAIL  the port\'s draw stream departs from the original\'s' : 'PASS  every paired draw agrees');
process.exit(failed ? 1 : 0);
