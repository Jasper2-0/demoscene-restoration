#!/usr/bin/env node
// callstream.mjs — hold energia's port to the ORIGINAL's recorded draw stream, hermetically.
//
//   node productions/energia/work/verify/callstream.mjs s20 [more windows…]
//   node productions/energia/work/verify/callstream.mjs --bless s20 productions/energia/work/oracle/out/s20/original.jsonl
//   CALLSTREAM_SABOTAGE=matrix|order|drop|flip node productions/energia/work/verify/callstream.mjs s20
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
//             texgen or with unit-0 texturing off, where the current texcoord is not sampled).
// UNITS:      show seconds (= the original's stepped clock: the recorder presses no keys);
//             matrices compared absolutely in their linear part, translations relative (1e-3).
// PAIRING AND COVERAGE: frames pair by instant, draws by an LCS over their keys. Coverage is the
//             windows passed; each covers only the effects live in it (s20: wave field, dot field,
//             texture cut, hardcoded cylinder).
// VALIDATION: sabotage modes corrupt the PORT's recording after capture — `matrix` nudges one
//             rotation entry by 0.01, `order` swaps two differently-keyed draws, `drop` deletes a
//             draw, `flip` mirrors one textured card's t coordinate (the logo defect reported
//             2026-12-03) — and each must fail the check.
// FALSE FINDING PREVENTED: the pixel campaign's r ≈ 0.36 against overlapping layers, which could
//             not say which layer was wrong; and a relative-to-largest-entry matrix metric that
//             read a 50° rotation difference as 1e-3 next to a 900-unit translation.
// LIMITATIONS: blend / depth / colour state, texcoords and texture CONTENTS are not compared yet;
//             texture identity is first-bind order (a consistent swap passes); draws from a
//             buffer (`elems`) carry no vertex bbox, so the cylinder's positions are unheld; the
//             integrating effects (compositor modes 2–4) need the clock sequence replayed and are
//             not in any window yet. `allowed` entries in a window file are draws the port need not
//             make, each with its reason.
// STATUS:     2026-12-03, windows s0 (0.0–0.5 s, 0.05 steps), s8, s13, s20, s35, s50, s90, s125, s165,
//             s250 — no allowed draws. Not yet: s60/s145/s165/s200/s250 (scenes, modes 2–4, 0x413050, 0x40f570).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
// blessed windows follow the repo's committed-oracle convention: work/verify/oracle-*.json
const windowFile = (name) => path.join(here, `oracle-callstream-${name}.json`);
const args = process.argv.slice(2);

if (args[0] === '--bless') {
  const [, name, src] = args;
  if (!name || !src) { console.error('usage: callstream.mjs --bless <window> <original.jsonl>'); process.exit(2); }
  const rows = fs.readFileSync(src, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const prev = fs.existsSync(windowFile(name)) ? JSON.parse(fs.readFileSync(windowFile(name), 'utf8')) : {};
  const out = {
    window: name,
    source: 'tools/winebox/record-stepped.sh energia → apitrace → tools/winebox/parse-apitrace.mjs',
    blessed: new Date().toISOString().slice(0, 10),
    allowed: prev.allowed ?? [],
    frames: rows.map((r) => ({ frame: r.frame, clock: r.clock, draws: r.draws })),
  };
  fs.writeFileSync(windowFile(name), JSON.stringify(out) + '\n');
  console.log(`blessed ${name}: ${out.frames.length} frames, ${out.frames.reduce((n, f) => n + f.draws.length, 0)} draws`);
  process.exit(0);
}

const windows = args.filter((a) => !a.startsWith('--'));
if (!windows.length) { console.error('usage: callstream.mjs <window…> | --bless <window> <original.jsonl>'); process.exit(2); }
const sabotage = process.env.CALLSTREAM_SABOTAGE ?? '';
if (sabotage && !['matrix', 'order', 'drop', 'flip'].includes(sabotage)) { console.error(`unknown CALLSTREAM_SABOTAGE=${sabotage}`); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'energia-callstream-'));
let failed = false;
try {
  for (const name of windows) {
    const file = windowFile(name);
    if (!fs.existsSync(file)) { console.error(`no blessed window ${path.relative(repo, file)}`); process.exit(2); }
    const w = JSON.parse(fs.readFileSync(file, 'utf8'));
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
      if (sabotage === 'flip') {          // the reported defect: a card drawn upside down (t → 1 − t)
        const card = st.filter((s) => s.kind && s.tex !== 0 && s.verts?.length === 4 && s.verts.every((v) => v[4] != null)).pop();
        if (!card) throw new Error('flip sabotage: no textured 4-vertex card in the last frame');
        card.verts = card.verts.map((v) => [v[0], v[1], v[2], v[3], 1 - v[4]]);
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
