#!/usr/bin/env node
// script-check.mjs — the script compiler against the pack's real script
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/script-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  what web/js/script.js produces from the SHIPPED script.txt and
//             its fourteen includes: declared textures and materials, effect
//             instances, the sound block, and the ordered event list.
// UNITS       event times in milliseconds of MP3 stream position (the demo
//             clock); PREDEMO is the #define -1000000.
//
// WHAT MAKES THESE PROPERTIES DECIDABLE. They are pinned by things read from
// the binary or stated by the data itself, not by the compiler's own output:
//   * the demo's own last line is `000206400 system core exit`, and the sound
//     block declares length 206488 — so the timeline must end at 206400 with
//     a system/core event, and the sound length must match the declaration.
//   * every timeline event must name an instance that a REGISTER created, or
//     `system`. A typo'd instance name would otherwise silently do nothing,
//     which is exactly what the original does and exactly what a port must
//     not do by accident.
//   * every material's textures must resolve to a declared texture name.
//   * PREDEMO events must all sort before every timed event, because that is
//     the mechanism that makes them initialisation.
//   * `calcenv` must resolve to UV2 with two textures and UV1 with one.
//
// PAIRING AND COVERAGE  the whole shipped script, all includes, every event
//             (not a sample); counts are reported so a shrunken parse cannot
//             pass quietly.
// VALIDATION  SCRIPT_CHECK_SABOTAGE=order shuffles the event list, which
//             breaks the PREDEMO-precedes-timed property; =env resolves
//             calcenv to UV1 unconditionally. Both exit non-zero (verified
//             2026-08-23).
// FALSE FINDING PREVENTED  a compiler that drops includes, mis-resolves
//             calcenv, or reorders events — none of which is visible until an
//             effect renders at the wrong moment with the wrong UVs, halfway
//             through the port.
// LIMITATIONS  proves the compiled TABLES, not that the runtime applies them
//             the way cAxDemo::Run does; the event dispatcher has its own
//             checker once it exists.
// STATUS      active
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileScript, EFFECT_SYSTEM } from '../../web/js/script.js';
import { ENV_NONE, ENV_UV1, ENV_UV2 } from '../../web/js/materials.js';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..', '..');
const packRoot = join(repoRoot, 'productions/nowhere/work/unpacked/stv');
const SABOTAGE = process.env.SCRIPT_CHECK_SABOTAGE ?? '';

let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

/** Resolve a script path (`.\flower\flower.txt`) inside the extracted pack. */
const readPackFile = (scriptPath) => {
  const rel = String(scriptPath).replace(/^\.[\\/]/, '').replace(/\\/g, '/');
  const p = join(packRoot, rel);
  return existsSync(p) ? readFileSync(p, 'latin1') : null;
};

const root = readPackFile('script.txt');
if (!root) { console.error('FAIL script.txt not found — run work/unpack-stv.mjs first'); process.exit(1); }

// The 14 plugins the pack ships. LoadBaseEffects finds these by scanning for
// *.srx and registers one instance of each under its own name, so the timeline
// can address `sphere` or `fire` without any REGISTER line.
const PLUGINS = ['33', 'anim', 'backgr', 'credits', 'fire', 'greets', 'kaleido',
  'kubus', 'picture', 'sbs', 'slierten', 'smoke', 'sphere', 'zeusplay'];

const compiled = compileScript(root, readPackFile, { plugins: PLUGINS });
if (SABOTAGE === 'order') compiled.events.reverse();
if (SABOTAGE === 'env') for (const m of compiled.materials) if (m.envRequested) m.env = ENV_UV1;

// --- coverage first: a shrunken parse must not pass quietly ----------------
{
  const { textures, materials, instances, events } = compiled;
  console.log(`note: ${textures.length} textures, ${materials.length} materials, ${instances.length} instances, ${events.length} events`);
  // COUNTED from the pack rather than guessed: 27 `texture` declarations,
  // 23 `material` blocks, and 22 distinct REGISTER names on top of the 14
  // plugin instances LoadBaseEffects creates = 36.
  //
  // A caution paid for here: counting the REGISTER lines with
  // `cat script.txt */*.txt | grep -c register` returns 21, one short.
  // kubus/kubus.txt is a single line with NO TRAILING NEWLINE, so cat fuses
  // it onto the next file's first line and the grep loses it. The engine
  // reads each file line-by-line and never sees that seam, and neither does
  // the compiler — the shell was the thing that was wrong.
  if (textures.length !== 27) fail(`${textures.length} textures, the pack declares 27`);
  if (materials.length !== 23) fail(`${materials.length} materials, the pack declares 23`);
  if (instances.length !== 36) fail(`${instances.length} instances, expected 14 plugins + 22 distinct REGISTER names`);
  if (events.length < 180) fail(`only ${events.length} events — the includes are not all being read`);
  if (!failures) ok(`the script and all of its includes were read (${textures.length} textures, ${materials.length} materials, ${instances.length} instances, ${events.length} events)`);
}

// --- the demo's own declared end ------------------------------------------
{
  const timed = compiled.events.filter((e) => e.timeMs >= 0);
  const last = timed.reduce((a, b) => (b.timeMs >= a.timeMs ? b : a), timed[0]);
  if (last.timeMs !== 206400) fail(`the last timed event is at ${last.timeMs} ms, the script ends at 206400`);
  else if (last.target !== 'system' || last.param !== 'core' || last.value !== 'exit') {
    fail(`the last event is ${last.target}/${last.param}/${last.value}, expected system/core/exit`);
  } else ok('the timeline ends with system core exit at 206400 ms');

  if (compiled.sound.length !== 206488) fail(`sound length ${compiled.sound.length}, script declares 206488`);
  if (compiled.sound.start !== 0) fail(`sound start ${compiled.sound.start}, script declares 0`);
  if (!/sound\.vic$/i.test(compiled.sound.filename ?? '')) fail(`sound filename is ${compiled.sound.filename}`);
  else ok('the sound block is sound.vic, start 0, length 206488');
}

// --- every event names something that exists ------------------------------
{
  const known = new Set(compiled.instances.map((i) => i.name.toLowerCase()));
  const unknown = new Map();
  for (const e of compiled.events) {
    if (e.target === 'system') continue;
    if (!known.has(e.target)) unknown.set(e.target, (unknown.get(e.target) ?? 0) + 1);
  }
  if (unknown.size) {
    fail(`${unknown.size} event target(s) are not REGISTERed: ${[...unknown].map(([n, c]) => `${n} x${c}`).join(', ')}`);
  } else ok('every timeline event names a REGISTERed instance or system');
}

// --- PREDEMO is initialisation: it must precede every timed event ---------
{
  const firstTimed = compiled.events.findIndex((e) => e.timeMs >= 0);
  const lastPredemo = compiled.events.map((e) => e.timeMs).lastIndexOf(-1000000);
  const predemoCount = compiled.events.filter((e) => e.timeMs === -1000000).length;
  if (!predemoCount) fail('no PREDEMO events — the #define is not being substituted');
  else if (lastPredemo > firstTimed) fail(`a PREDEMO event appears after the first timed event (index ${lastPredemo} > ${firstTimed})`);
  else ok(`${predemoCount} PREDEMO events all precede the timed timeline`);
}

// --- materials resolve, and calcenv picks its UV set ----------------------
{
  const texNames = new Set(compiled.textures.map((t) => t.name.toLowerCase()));
  let unresolved = 0;
  for (const m of compiled.materials) {
    for (const n of m.texNames) if (!texNames.has(String(n).toLowerCase())) { unresolved++; fail(`material '${m.name}' references undeclared texture '${n}'`); }
  }
  if (!unresolved) ok('every material references declared textures only');

  const envMats = compiled.materials.filter((m) => m.envRequested);
  if (!envMats.length) fail('no material requested calcenv — the property would pass vacuously');
  else {
    let wrong = 0;
    for (const m of envMats) {
      const want = m.texNames.length >= 2 ? ENV_UV2 : m.texNames.length === 1 ? ENV_UV1 : ENV_NONE;
      if (m.env !== want) { wrong++; fail(`material '${m.name}' has ${m.texNames.length} texture(s) and env ${m.env}, expected ${want}`); }
    }
    if (!wrong) ok(`calcenv resolves to UV2 with two textures and UV1 with one (${envMats.length} materials)`);
  }
}

// --- the typo the original ships ------------------------------------------
// smoke.txt writes `envcalc` where it means `calcenv`. Axiom ignores unknown
// material keywords silently, so smokemat gets NO env mode. Asserted so the
// quirk is preserved deliberately rather than fixed by accident.
{
  const smoke = compiled.materials.find((m) => m.name?.toLowerCase() === 'smokemat');
  if (!smoke) fail('smokemat not found — cannot check the envcalc typo');
  else if (smoke.envRequested || smoke.env !== ENV_NONE) {
    fail(`smokemat has env ${smoke.env}: the 'envcalc' typo in smoke.txt must NOT be interpreted as calcenv`);
  } else {
    const warned = compiled.warnings.some((w) => /envcalc/i.test(w));
    if (!warned) fail("the 'envcalc' typo should be reported as an ignored keyword");
    else ok("smoke.txt's 'envcalc' typo is ignored exactly as Axiom ignores it, and reported");
  }
}

// --- scene coverage: every effect the timeline runs -----------------------
{
  // `true` and `false` are #defines (`#define true 1`), so by the time the
  // preprocessor is done a `run true` line carries the value "1". Checking for
  // the literal word here would silently match nothing.
  const runs = compiled.events.filter((e) => e.param === 'run' && String(e.value) === '1');
  const targets = new Set(runs.map((e) => e.target));
  const expected = ['sbs', 'creditsvic', 'creditssrx', 'creditsstv', 'sphere', 'kaleido', '33', '332', 'boarderplay', 'greets', 'kubus', 'fire', 'smoke', 'slierten', 'endpic'];
  const missing = expected.filter((n) => !targets.has(n));
  if (missing.length) fail(`these effects are never started by the compiled timeline: ${missing.join(', ')}`);
  else ok(`all ${expected.length} expected effects are started by the timeline`);
}

if (compiled.warnings.length) {
  console.log(`note: ${compiled.warnings.length} warning(s) from the compiler:`);
  for (const w of compiled.warnings.slice(0, 6)) console.log(`      ${w}`);
}

if (failures) { console.error(`${failures} property check(s) failed`); process.exit(1); }
console.log('all script properties hold');
