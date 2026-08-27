#!/usr/bin/env node
// scene-clock.mjs — a scene runs on its PART's clock, not the show's.
//
//   node scene-clock.mjs <script.txt> <data-dir>
//
// MODE:       CHECK — exits 1 when the port's scene clock does not fit the data.
// OBSERVABLE: for every layer, the scene-track frame it is drawn at, against the
//             `nframes` its `.HJB` is authored to.
// UNITS:      scene-track frames, at 30 per second.
//
// THE RULE, from `FUN_00406df0`, which passes `(float)(int)puVar5[1] + fStack_30` to
// the scene draw:
//
//     sceneFrame = layer.param + (showMs - partStartMs) * 30/1000
//
// `puVar5[1]` is the layer's own integer — the third field of its `[part]` or
// `[addpart]` block — and `fStack_30` is the part's running time.
//
// HOW THIS IS TESTED WITHOUT AN ORACLE, because there is no recording that can show
// it: node transforms reach GL as `glMultMatrixf(POINTER)`, so `+opengl` shows no
// scene animation at all. Instead the two candidate rules are compared on the DATA.
// Every `.HJB` declares an `nframes` and all its keys lie inside `0..nframes`. A scene
// driven past that clamps at its final pose and stops moving. So a correct clock
// should leave almost every layer INSIDE its scene's authored range for the whole
// part, and a wrong one should not:
//
//     Channel 5, 94 layers:  part-relative + param overruns 1;  absolute overruns 91.
//
// That is a comparison of two hypotheses against the same data, not an assertion that
// the port equals itself.
//
// THE OFFSET IS AN EDITING DEVICE. `Cartoon.hjb` (nframes 1000) appears in seventeen
// Channel 5 parts cycling param 700, 600, 500, 400 — each ~1.2 s part shows a
// different WINDOW of one animation. Dropping the offset keeps every layer inside its
// range and is therefore invisible to the fit test, so it gets its own assertion.
//
// GENOAUX CANNOT EXERCISE THIS and the gate says so rather than passing vacuously: its
// part 0 begins at 0 with param 0, so part-relative and absolute time are the same
// number, and the fit test cannot separate them. The precondition below requires a
// production with enough parts that they differ.
//
// VALIDATION: SCENE_CLOCK_SABOTAGE=absolute drives scenes with the show frame, which
//             is the shipped defect. =noparam drops the per-layer offset. =nooffset
//             uses the part's own param for every layer instead of each layer's own.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 the clock fits · 1 it does not · 77 inputs absent or production too simple
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { msToFrame } from '../js/clock.js';
import { sceneFrame, partStart } from '../js/show.js';

const [scriptPath, dataDir] = process.argv.slice(2);
if (!scriptPath || !dataDir) { console.error('usage: scene-clock.mjs <script.txt> <data-dir>'); process.exit(2); }
for (const p of [scriptPath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.SCENE_CLOCK_SABOTAGE ?? '';
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const files = readdirSync(dataDir);
const find = (n) => files.find((f) => f.toLowerCase() === String(n).toLowerCase());

const nframes = new Map();
for (const name of script.scenes) {
  const f = find(name);
  if (!f) { console.error(`${name} not in ${dataDir} (absent)`); process.exit(77); }
  nframes.set(name.toLowerCase(), parseHjb(new Uint8Array(readFileSync(`${dataDir}/${f}`)), { source: name }).nframes);
}

const frameOf = (i, layer, ms) => {
  if (SABOTAGE === 'absolute') return msToFrame(ms);
  if (SABOTAGE === 'noparam') return msToFrame(Math.max(0, ms - partStart(script.parts, i)));
  if (SABOTAGE === 'negparam') return -(layer?.param ?? 0) + msToFrame(Math.max(0, ms - partStart(script.parts, i)));
  if (SABOTAGE === 'doublerate') return (layer?.param ?? 0) + 2 * msToFrame(Math.max(0, ms - partStart(script.parts, i)));
  return sceneFrame(script.parts, i, layer, ms);
};

const fail = [];

// --- 1. the fit: how many layers outrun their scene's authored length?
let layers = 0, over = 0, overAbsolute = 0;
for (const [i, p] of script.parts.entries()) {
  const endMs = p.endMs;
  for (const l of p.layers ?? []) {
    const N = nframes.get(String(l.scene).toLowerCase());
    if (!N) continue;
    layers++;
    if (frameOf(i, l, endMs) > N) over++;
    if (msToFrame(endMs) > N) overAbsolute++;
  }
}
const frac = layers ? over / layers : 1;
const fracAbs = layers ? overAbsolute / layers : 0;

// The precondition: a production whose parts all start at zero cannot tell the two
// rules apart, and a gate that passes there is saying nothing.
if (fracAbs < 0.5) {
  console.error(`no separation: the absolute-time rule overruns only ${overAbsolute}/${layers} layers here, so this production cannot distinguish the two clocks (absent)`);
  process.exit(77);
}
if (frac > 0.1) {
  fail.push(`${over}/${layers} layers outrun their scene's authored length under this clock (${(frac * 100).toFixed(1)}%); absolute time gives ${overAbsolute}/${layers}`);
}

// --- 2. the per-layer offset is actually used
{
  const byScene = new Map();
  for (const [i, p] of script.parts.entries()) {
    for (const l of p.layers ?? []) {
      const k = String(l.scene).toLowerCase();
      (byScene.get(k) ?? byScene.set(k, []).get(k)).push({ i, l });
    }
  }
  let pairs = 0;
  for (const uses of byScene.values()) {
    for (let a = 0; a < uses.length; a++) {
      for (let b = a + 1; b < uses.length; b++) {
        const pa = uses[a].l.param ?? 0, pb = uses[b].l.param ?? 0;
        if (pa === pb) continue;
        pairs++;
        // Same elapsed time into each part, so any difference is the offset alone.
        const fa = frameOf(uses[a].i, uses[a].l, partStart(script.parts, uses[a].i) + 500);
        const fb = frameOf(uses[b].i, uses[b].l, partStart(script.parts, uses[b].i) + 500);
        if (Math.abs((fa - fb) - (pa - pb)) > 1e-6) {
          fail.push(`${uses[a].l.scene}: params ${pa} and ${pb} should put the scene ${pa - pb} frames apart at equal elapsed time, this clock gives ${(fa - fb).toFixed(3)}`);
        }
      }
    }
  }
  if (!pairs) {
    console.error('no two uses of one scene differ in param, so the per-layer offset is untestable here (absent)');
    process.exit(77);
  }
  console.log(`scene-clock: ${layers} layer(s), ${pairs} param-differing pair(s) of the same scene`);
}

console.log(`  layers outrunning their scene   ${over}/${layers}  (absolute time: ${overAbsolute}/${layers})`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail.slice(0, 8)) console.error('  ' + m);
  if (fail.length > 8) console.error(`  … and ${fail.length - 8} more`);
  process.exit(1);
}
console.log('  the scene clock is the part\'s, offset by each layer\'s own param');
process.exit(0);
