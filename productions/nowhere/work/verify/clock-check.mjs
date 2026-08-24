#!/usr/bin/env node
// clock-check.mjs — the effect clock is implemented exactly once
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/clock-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  the phase each effect class reaches after a fixed number of
//             1/60 s steps taken through tick(), and the source of every
//             effect module.
// UNITS       phase units (= .zeu key frames); milliseconds for the deltas.
//
// WHY THIS EXISTS. Every effect advances its phase as
//
//     phase += (now - lastTimer) * phaseScale * SPEED
//
// and the harness reaches a sample by TICKING without drawing, then drawing
// once. That makes tick() and draw() two paths to the same state, and any
// term only one of them knows about splits the clock in two.
//
// greets did exactly that. Thirteen plugins multiply by f32 0.001; greets
// multiplies by f32 0.002 (0x1000a174, confirmed in the binary), and that
// literal was written inline in its draw() while tick() went through the base
// advancePhase() with 0.001 hardcoded. The live page draws every frame and
// was therefore CORRECT — Jasper watched the demo front to back and greets
// looked fine. Only the sweep, which ticks, ran it at half speed, and it
// reported the result as "the picture is wrong, not just the shading" (median
// r 0.293, the worst part in the demo). Two days of that number pointed at
// the ribbon geometry, which was never wrong.
//
// The lesson is not "greets needs 0.002". It is that a per-effect constant
// must be DATA the shared clock reads, never a literal inside one of the two
// paths. Property 1 enforces that structurally, because a behavioural check
// cannot: an effect's draw() returns early without a scene, so a second clock
// hiding in draw() is unreachable from a headless test.
//
// PAIRING AND COVERAGE  property 1 greps every effect module for a second
//             phase assignment; property 2 pins each class's phaseScale to
//             the constant read from its .srx; property 3 drives tick()
//             through 600 steps per class and checks the phase reached.
// VALIDATION  CLOCK_CHECK_SABOTAGE=inline adds a synthetic module to the
//             property-1 scan that assigns this.phase — property 1 fails.
//             =scale resets greets' phaseScale to the family default, which
//             is the bug that shipped; properties 2 and 3 fail and property 3
//             reports 30.0 units/s against the required 60.0. Both exit 1;
//             the clean run exits 0. (Verified 2026-08-24.)
// FALSE FINDING PREVENTED  "greets' helix or its scrollU is wrong" — neither
//             was; the ribbon matched the capture all along.
// LIMITATIONS  property 1 is a source scan, so it sees only this directory
//             and only the `this.phase =`/`+=` spelling. It is a guard against
//             reintroducing a known mistake, not a proof that no other state
//             is split between tick() and draw(). If a future effect needs
//             per-frame state that draw() alone maintains, that state has the
//             same problem and this file will NOT catch it.
// STATUS      active
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const EFFECTS = join(HERE, '../../web/js/effects');

const SABOTAGE = process.env.CLOCK_CHECK_SABOTAGE ?? '';
let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

// --- property 1: only base.js may assign this.phase ------------------------
{
  const files = readdirSync(EFFECTS).filter((f) => f.endsWith('.js'));
  const sources = files.map((f) => [f, readFileSync(join(EFFECTS, f), 'utf8')]);
  if (SABOTAGE === 'inline') {
    sources.push(['sabotage.js', 'draw() { this.phase += dt * 0.002 * this.speed; }']);
  }
  const offenders = sources
    .filter(([f]) => f !== 'base.js')
    .filter(([, src]) => /this\.phase\s*(\+=|=[^=])/.test(src))
    .map(([f]) => f);
  if (offenders.length) {
    fail(`a second effect clock lives in ${offenders.join(', ')} — phase may only be `
       + 'advanced by Effect.advancePhase(), or tick() and draw() will disagree');
  } else {
    ok(`${files.length - 1} effect modules, none assigns this.phase — one clock`);
  }
}

// --- property 2: each class's phaseScale, pinned to its binary -------------
// These are the f32 the FMUL in each plugin's Draw reads. Written as literals:
// the point is agreement with the .srx files, not with the code under test.
//
// ALL FOURTEEN WERE READ OUT OF THE BINARIES, not copied from the specs —
// greets' spec was right but only because someone checked, and a table of
// numbers taken on trust is exactly what this file exists to prevent. Eleven
// were found by matching the Draw prologue in the disassembly exports
// (FILD delta / FMUL [const] / FMUL [+0x14] SPEED / FADD [+0x2c] phase); 33,
// sbs and ZeusPlay have no Draw body in those exports at all — the vtable-only
// gap noted in re/plugins/README.md — so their .srx files were byte-scanned
// for `d8 0d <imm32>` followed by `d8 4x 14` and `d8 4x 2c`, and the constant
// resolved through the section table. greets is the only 0.002.
const EXPECTED_SCALE = {
  BackgrEffect: 0.001, ZeusPlayEffect: 0.001, SbsEffect: 0.001,
  CreditsEffect: 0.001, AnimEffect: 0.001, FireEffect: 0.001,
  PictureEffect: 0.001, SphereEffect: 0.001, KaleidoEffect: 0.001,
  KubusEffect: 0.001, SmokeEffect: 0.001, Effect33: 0.001,
  SliertenEffect: 0.001,
  // greets.srx 0x10001331: FMUL float [0x1000a174] = 0.0020000000949949026
  GreetsEffect: 0.002,
};

const { EFFECT_CLASSES } = await import('../../web/js/effects/registry.js')
  .then((m) => ({ EFFECT_CLASSES: m.EFFECT_CLASSES ?? m.default ?? m }))
  .catch(() => ({ EFFECT_CLASSES: null }));

function stubDemo() {
  let t = 0;
  return {
    device: new Proxy({}, { get: () => () => {} }),
    axGetTimer: () => t,
    advance: (ms) => { t += ms; },
    materials: { getMaterial: () => -1, setMaterial: () => {} },
    loadScene: () => null,
  };
}

const classes = [];
{
  const files = readdirSync(EFFECTS).filter((f) => f.endsWith('.js') && f !== 'base.js' && f !== 'registry.js');
  for (const f of files) {
    const mod = await import(join(EFFECTS, f));
    for (const [name, v] of Object.entries(mod)) {
      if (typeof v === 'function' && /Effect|^Effect33$/.test(name) && name !== 'Effect') classes.push([name, v]);
    }
  }
}

if (!classes.length) {
  fail('property 2: no effect classes found to check');
} else {
  for (const [name, Cls] of classes) {
    const want = EXPECTED_SCALE[name];
    if (want === undefined) { fail(`${name}: no expected phaseScale recorded — add it from the binary`); continue; }
    const demo = stubDemo();
    let inst;
    try { inst = new Cls(demo, name.toLowerCase()); }
    catch (e) { fail(`${name}: could not construct (${e.message})`); continue; }
    let got = inst.phaseScale;
    if (SABOTAGE === 'scale' && name === 'GreetsEffect') got = 0.001;
    if (Math.abs(got - want) > 1e-12) {
      fail(`${name}: phaseScale ${got}, the binary's constant is ${want}`);
    } else {
      ok(`${name}: phaseScale ${want}`);
    }
  }
}

// --- property 3: 600 ticks of 1/60 s reach the phase the constant implies ---
// This is the number that actually went wrong: greets must reach 60 units per
// second of wall clock, and reached 30.
{
  for (const [name, Cls] of classes) {
    const want = EXPECTED_SCALE[name];
    if (want === undefined) continue;
    const demo = stubDemo();
    let inst;
    try { inst = new Cls(demo, name.toLowerCase()); } catch { continue; }
    if (SABOTAGE === 'scale' && name === 'GreetsEffect') inst.phaseScale = 0.001;
    inst.run = true;
    const dt = 1000 / 60;
    // One priming tick first. An effect's first frame LOADS it, which stamps
    // lastTimer and zeroes phase, so that frame contributes a zero delta —
    // faithful to the original, and it must not be counted as elapsed time.
    demo.advance(dt); inst.tick();
    const steps = 600;                                   // 10 s of wall clock
    for (let i = 0; i < steps; i++) { demo.advance(dt); inst.tick(); }
    const perSecond = inst.phase / (steps * dt / 1000);
    const expect = want * 1000 * inst.speed;
    if (Math.abs(perSecond - expect) > 1e-6) {
      fail(`${name}: ticking advances ${perSecond.toFixed(4)} phase units per second, `
         + `the binary implies ${expect.toFixed(4)} (${want} x 1000 x SPEED ${inst.speed})`);
    } else {
      ok(`${name}: ticking gives ${expect.toFixed(1)} units/s`);
    }
  }
}

if (failures) {
  console.error(`\n${failures} propert${failures === 1 ? 'y' : 'ies'} failed`);
  process.exit(1);
}
console.log('\nthe effect clock is single and matches every binary constant');
