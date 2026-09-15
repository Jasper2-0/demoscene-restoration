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
//             is the shipped defect. =noparam drops the per-layer offset. =negparam
//             subtracts the offset instead of adding it. =doublerate runs the scene
//             track at 60 fps instead of 30. All exit 1; a clean run exits 0.
//
//             =doublerate IS WHY CHECK 2 EXISTS. The fit in check 1 was an absolute
//             threshold (10% of layers) until Liquid forced it to become comparative,
//             and the rewrite went BLIND to the rate: doublerate overruns 13 of Channel
//             5's 94 layers against absolute time's 91, a ratio of 0.14 that sails
//             under any bar Liquid's honest 34-of-114 (0.30) can also clear. Raising
//             the bar to catch it would be fitting the threshold to the sabotage AND
//             would reject the production the rewrite was for. Check 3 cannot see it
//             either: it samples every layer at the SAME elapsed time, so a rate error
//             cancels out of the difference by construction. The rate therefore needs
//             its own assertion, and it is an assertion of the COEFFICIENT rather than
//             of any count downstream of it.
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
// THE TEST IS COMPARATIVE, NOT ABSOLUTE — and it was absolute (10% of layers) until
// Liquid...Wen? showed why that does not travel. Liquid overruns 34 of 115 under the
// correct clock, and every one of them is CONTENT rather than a wrong rule: `Black.hjb`
// is 450 frames and part 8 holds it for 42.6 s (1,278 frames), `Binary.hjb` is 70
// frames in the same part, and a dozen others miss by 3 to 20 frames at the very end
// of a part. No clock makes a 450-frame scene fill a 42.6-second part; the engine
// clamps and holds, which is what a black backdrop is FOR.
//
// So the question a fit test can actually answer is not "how many layers overrun" but
// "does this clock fit DECISIVELY better than the alternative". Channel 5: 1 against
// 91. Liquid: 34 against 114. Absolute time scores 1.0 by construction and fails.
const ratio = overAbsolute ? over / overAbsolute : 1;
if (ratio > 0.4) {
  fail.push(`this clock overruns ${over}/${layers} layers against absolute time's ${overAbsolute}/${layers} — a ratio of ${ratio.toFixed(2)}, which is not a decisive improvement`);
}

let rateSummary = '';
// --- 2. the RATE is 30 frames per second of PART time, which is the rule itself
//
// `FUN_00406df0` passes `(float)(int)puVar5[1] + fStack_30`, and `fStack_30` is the
// part's running time in seconds scaled by the engine's 30 fps scene rate. So the
// coefficient is not something to be inferred from how many layers overrun — it is
// stated in the rule at the top of this file, and it is checked here directly.
//
// Two instants inside the same part, same layer: the scene frame must advance by
// exactly `dt * 30/1000`. The per-layer offset is constant across the pair and drops
// out, so this measures the rate ALONE.
{
  const RATE = 30 / 1000;
  let measured = 0;
  for (const [i, p] of script.parts.entries()) {
    const start = partStart(script.parts, i);
    const dt = Math.min(500, p.endMs - start);
    // A part shorter than 300 ms advances fewer than 9 frames, which is too few for a
    // rate to be read off cleanly; the production has plenty of longer ones.
    if (!(dt >= 300)) continue;
    for (const l of p.layers ?? []) {
      if (!nframes.get(String(l.scene).toLowerCase())) continue;
      measured++;
      const advance = frameOf(i, l, start + dt) - frameOf(i, l, start);
      if (Math.abs(advance - dt * RATE) > 1e-6) {
        fail.push(`${l.scene} in part ${i}: ${dt} ms of part time should advance the scene ${(dt * RATE).toFixed(3)} frames, this clock advances ${advance.toFixed(3)}`);
      }
    }
  }
  // An unexercised rate check is a vacuous one, and this gate's whole convention is to
  // say so rather than pass.
  if (!measured) {
    console.error('no part is long enough to read a scene rate off (absent)');
    process.exit(77);
  }
  rateSummary = `  scene rate                      ${measured} layer(s) at 30 frames / 1000 ms of part time`;
}

// --- 3. the per-layer offset is actually used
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

console.log(`  layers outrunning their scene   ${over}/${layers}  (absolute time: ${overAbsolute}/${layers}, ratio ${ratio.toFixed(2)})`);
console.log(rateSummary);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail.slice(0, 8)) console.error('  ' + m);
  if (fail.length > 8) console.error(`  … and ${fail.length - 8} more`);
  process.exit(1);
}
console.log('  the scene clock is the part\'s, offset by each layer\'s own param');
process.exit(0);
