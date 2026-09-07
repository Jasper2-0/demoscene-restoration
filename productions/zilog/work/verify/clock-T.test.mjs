// PURPOSE    pin the live player's section-local clock T = G - sectionBase: the
//            nine writers, the eight rebase boundaries, the capture rule, the
//            T/G role split, and the clamped ramp's two float32 boundaries —
//            argument and result — against the extractor's derivation and
//            against the executable's own per-frame memory.
// INVOCATION node --test productions/zilog/work/verify/clock-T.test.mjs
//            [ZILOG_CLOCK_T_STATE_SABOTAGE=resultround]
// MODE       CHECK
// OBSERVABLE ZilogSectionClock.sample()'s sectionBase / sectionRow / sectionId
//            per frame, replayed over the recorded (order, G) stream; and the
//            exact double returned by the six ported clamped-ramp consumers,
//            compared with Object.is.
// UNITS      `order` is a tracker order index; `globalRow` (G) and `sectionRow`
//            (T) are SHOW ROWS = moduleSeconds * 18.551218804410908, doubles;
//            `moduleSeconds` is MiniFMOD's counter in seconds, 5.3% slow
//            against wall time.
//
// PAIRING AND COVERAGE  the writer set and the eleven section windows are
//            re-derived from work/re/clock-T-evidence.json rather than trusted
//            from the port, so a table edited in web/js fails here. The runtime
//            arm replays all 300 recorded frames, which cross every one of the
//            ten section boundaries including 41 and 49, the two that must NOT
//            rebase.
// VALIDATION each invariant was seen to fail against a deliberately wrong
//            clock: FSUBR (base - G) fails the direction test; a zero start
//            fails the "one frame of G" test; rebasing at 41/49 fails the
//            carry test; rebasing on the incoming frame instead of after the
//            outgoing one fails both the runtime replay and the crossing-frame
//            test. The f32 arm was seen to fail against the double-precision
//            ramp this replaced. ZILOG_CLOCK_T_STATE_SABOTAGE flips one
//            EXPECTED value, never the port: `resultround` expects
//            simulcraExitThreshold's result to be rounded to float32 like the
//            ten popped sites, which is exactly what a Math.fround inside the
//            shared mapClamped helper would produce; seen to exit 1 on
//            2026-09-06, and an unrecognised mode is refused rather than run as
//            the clean arm. Declared in gates.json under `clock-T-state`.
// FALSE FINDING PREVENTED  "T starts at zero". It does not: the writer stores
//            the OUTGOING frame's G, so the incoming section's first T is a
//            whole frame in. Starting at zero is a constant one-frame lead for
//            an entire section and is invisible to every pixel gate that only
//            ever compares a section against itself. And, on the result side,
//            BOTH symmetric errors: not rounding the ten popped sites leaves a
//            double where the original reloads an f32, which moves a mask
//            cutoff by one whenever it sits just under an integer; rounding all
//            fifteen corrupts the five FST sites, whose FCOMP or _ftol sees the
//            unrounded double. Both are invisible at the clamped endpoints,
//            which is where every earlier test looked, so the result arm drives
//            a clock strictly inside the window.
// LIMITATIONS  no base VALUE is asserted. The original has no frame limiter, so
//            which frame crosses a boundary is cadence-dependent; two
//            recordings measured the section-02 base 8.422 rows apart. The
//            runtime arm therefore replays the recording's OWN (order, G)
//            stream and checks that the port derives the recording's OWN bases
//            from it — the form, not the number. Printed precision in
//            frames.idx is six decimals, hence RUNTIME_TOLERANCE, which is the
//            FILE's print width doubled and not an epsilon the port is allowed;
//            every assertion that does not read those three columns is exact.
//            The next probe that would remove it is named at the constant.
//            The result arm covers only the six ramp sites the port implements;
//            the other nine, including the four unported FST ones, are pinned
//            by the extractor's census and not by any port symbol.
// STATUS     promoted; gate `clock-T-state` in work/verify/gates.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  ZilogSectionClock, ZILOG_SECTION_BASE_WRITERS, ZILOG_ANIMATION_ROWS_PER_SECOND,
} from '../../web/js/audio.js';
import { ZILOG_SECTIONS } from '../../web/js/sync.js';
import { openingCamera, renderOpeningNative } from '../../web/js/software-renderer.js';
import {
  renderSimulcraDiagnostic, simulcraExitThreshold, simulcraParticleAmount,
  simulcraRevealThreshold, simulcraZControl,
} from '../../web/js/simulcra-renderer.js';
import { section03MaskThreshold } from '../../web/js/section03-renderer.js';
import { readFramesIndex } from './frames-index.mjs';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/clock-T-evidence.json', import.meta.url),
)));
const runtime = readFramesIndex(fileURLToPath(
  new URL('../re/runtime/clock-T/frames.idx', import.meta.url),
));

// THE FILE'S PRECISION, NOT THE PORT'S. winmmstub.c writes moduleSeconds,
// showRows and sectionBase into frames.idx with `%.6f`, so two independently
// rounded six-decimal values can differ by up to 1e-6 for reasons that are
// entirely the printer's; 2e-6 is that print width doubled and is the SMALLEST
// bound available against this recording. It is a limitation of the probe and
// not an epsilon the port is allowed: every assertion that does not compare
// against these three columns is exact.
//
// Making it exact is a probe change, not a smaller number. The stub already
// writes %.17g plus the raw IEEE-754 halves for the s04-field clock; the same
// treatment for these three columns (a sidecar frames-bits.idx, or hex columns)
// plus a re-run of dump-clock-T.sh turns every check below into Object.is with
// no tolerance at all. Carried as `unresolved.runtime-index-precision` in
// clock-T-evidence.json.
const RUNTIME_TOLERANCE = 2e-6;

// ZILOG_CLOCK_T_STATE_SABOTAGE flips one EXPECTED value — never the port — so
// that a gate which has stopped discriminating is seen to stop. `resultround`
// is the symmetric error to the one this unit fixed: it expects the ramp result
// to be rounded to float32 at EVERY site, including 0x004020a2, whose FST does
// not pop and whose only consumer is the _ftol at 0x004020ad handed the
// unrounded double. Rounding there is exactly what a Math.fround inside the
// shared mapClamped helper would do. An unknown mode is refused rather than run
// as the clean arm, which would make --sabotage a green no-op.
const SABOTAGE = process.env.ZILOG_CLOCK_T_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'resultround']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// The consumer-side boundary as this test expects it: the ten popped sites
// round, the five kept ones do not. Under `resultround` the exit threshold's
// expectation is flipped to the rounded reading.
const expectUnroundedExit = SABOTAGE !== 'resultround';

// ---------------------------------------------------------------------------
// The tables in web/js are caches of the extractor's derivation, so the first
// two tests are what keeps them from becoming transcriptions.
// ---------------------------------------------------------------------------

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section-base writers are the nine the extractor derived, over eleven sections', () => {
  const derived = evidence.sectionBase.writers.map((writer) => writer.basesSection);
  assert.deepEqual([...ZILOG_SECTION_BASE_WRITERS], derived);
  assert.equal(ZILOG_SECTION_BASE_WRITERS.length, evidence.sectionBase.writerCount);
  assert.equal(ZILOG_SECTION_BASE_WRITERS.length, 9);
  assert.equal(ZILOG_SECTIONS.length, 11);

  // Sections 09 and 10 have NO writer and carry section 08's base. That is the
  // fact PIPELINE.md, FORMULAS.md G-05 and ADOPTION.md all read as if untrue.
  const missing = ZILOG_SECTIONS
    .map((section) => section.id)
    .filter((id) => !ZILOG_SECTION_BASE_WRITERS.includes(id));
  assert.deepEqual(missing, evidence.sectionBase.sectionsWithoutWriter);
  assert.deepEqual(missing, ['section-09', 'section-10']);
});

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section order windows match the loop bounds the extractor derived', () => {
  assert.deepEqual(
    ZILOG_SECTIONS.map((section) => [section.id, section.startOrder, section.endOrder]),
    evidence.sections.map((section) => [section.id, section.orders[0], section.orders[1]]),
  );
});

// ---------------------------------------------------------------------------
// The mechanism, over a synthetic order stream.
// ---------------------------------------------------------------------------

// Walk order 0..59, four frames per order, with a strictly increasing G. The
// exact G values are arbitrary — no base VALUE is proven — but the RELATIONS
// between them are what every assertion below reads.
function synthesise({ framesPerOrder = 4, step = 3.25 } = {}) {
  const frames = [];
  let globalRow = 0.5;
  for (let order = 0; order < 60; order += 1) {
    for (let n = 0; n < framesPerOrder; n += 1) {
      frames.push({ order, globalRow });
      globalRow += step;
    }
  }
  return frames;
}

function replay(frames, clock = new ZilogSectionClock()) {
  return frames.map((frame) => clock.sample(frame.order, frame.globalRow));
}

const REBASE_BOUNDARIES = [5, 14, 19, 23, 27, 31, 35, 51];
const CARRIED_BOUNDARIES = [41, 49];

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock rebases exactly once at 5/14/19/23/27/31/35/51 and never at 41/49', () => {
  const frames = synthesise();
  const samples = replay(frames);

  // The rebase is applied AFTER the frame that crossed, so the boundary a
  // rebase belongs to is the order of the NEXT frame.
  const rebasedAt = [];
  samples.forEach((sample, at) => {
    if (sample.rebasedAfter) rebasedAt.push(samples[at + 1].order);
  });
  assert.deepEqual(rebasedAt, REBASE_BOUNDARIES);
  assert.equal(new Set(rebasedAt).size, rebasedAt.length, 'one rebase per boundary, not two');

  for (const boundary of CARRIED_BOUNDARIES) {
    assert.ok(
      frames.some((frame) => frame.order === boundary),
      `the synthetic run must actually cross ${boundary} for its absence to mean anything`,
    );
    assert.ok(
      !rebasedAt.includes(boundary),
      `order ${boundary} must NOT rebase: section 09/10 carry section 08's base`,
    );
  }

  // Sections 09 and 10 run on section 08's base for ten orders.
  const base08 = samples.find((s) => s.sectionId === 'section-08').sectionBase;
  for (const id of ['section-09', 'section-10']) {
    for (const sample of samples.filter((s) => s.sectionId === id)) {
      assert.equal(sample.sectionBase, base08, `${id} must carry section 08's base`);
    }
  }
});

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock bases on the crossing frame, which the OUTGOING section renders', () => {
  const frames = synthesise();
  const samples = replay(frames);

  for (let at = 0; at < samples.length - 1; at += 1) {
    const crossing = samples[at];
    if (!crossing.rebasedAfter) continue;
    const incoming = samples[at + 1];

    // The crossing frame belongs to the outgoing loop, at the OLD base.
    assert.notEqual(crossing.sectionId, incoming.sectionId);
    assert.equal(crossing.sectionId, ZILOG_SECTIONS[
      ZILOG_SECTIONS.findIndex((s) => s.id === incoming.sectionId) - 1
    ].id);
    assert.notEqual(crossing.sectionBase, incoming.sectionBase);

    // The value stored is that frame's G, exactly.
    assert.equal(incoming.sectionBase, crossing.globalRow);

    // ... so T on the incoming section's first frame is one frame of G, not
    // zero. A zero start is a whole frame of lead for the entire section.
    assert.ok(incoming.sectionRow > 0, 'T must not start at zero');
    assert.equal(incoming.sectionRow, incoming.globalRow - crossing.globalRow);
  }
});

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock keeps G monotone, the base non-decreasing and T rewind-free', () => {
  const samples = replay(synthesise());
  for (let at = 1; at < samples.length; at += 1) {
    const previous = samples[at - 1];
    const sample = samples[at];
    assert.ok(sample.globalRow > previous.globalRow, `G rewound at frame ${at}`);
    assert.ok(sample.sectionBase >= previous.sectionBase, `base decreased at frame ${at}`);
    if (sample.sectionBase === previous.sectionBase) {
      assert.ok(sample.sectionRow > previous.sectionRow, `T rewound inside an epoch at ${at}`);
    } else {
      // Across a rebase T drops by construction, and lands above zero.
      assert.ok(sample.sectionRow > 0, `T must stay positive across the rebase at ${at}`);
      assert.ok(sample.sectionRow < previous.sectionRow, `the rebase at ${at} did nothing`);
    }
  }
});

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section 01 has base 0 and T === G, so nothing in section 01 changes', () => {
  const clock = new ZilogSectionClock();
  assert.equal(clock.base, 0);
  assert.equal(evidence.clocks.constants.sectionBaseAtLoad.value, 0);
  assert.equal(evidence.clocks.constants.showRowsAtLoad.value, 0);

  for (const sample of replay(synthesise()).filter((s) => s.order < 5)) {
    assert.equal(sample.sectionId, 'section-01');
    assert.equal(sample.sectionBase, 0);
    assert.equal(sample.sectionRow, sample.globalRow, 'T === G while the base is zero');
  }
});

// 0x0040112e is FSUB, not FSUBR: ST(0) = G - [0x0041f1f8]. Read the other way
// the section clock counts DOWN from a large positive number, which in section
// 01 (base 0, so T === -T === G only at G = 0) is nearly invisible and
// everywhere after it is not.
// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock subtracts the base FROM G, the FSUB direction', () => {
  const site = evidence.clocks.T.sites.find((s) => s.site === '0x0040112e');
  assert.equal(site.instruction, 'FSUB double ptr [0x0041f1f8]');

  const clock = new ZilogSectionClock();
  clock.sample(4, 100);
  clock.sample(5, 110);            // crossing frame, still section 01
  const incoming = clock.sample(5, 130);
  assert.equal(incoming.sectionBase, 110);
  assert.equal(incoming.sectionRow, 20);          // G - base
  assert.notEqual(incoming.sectionRow, -20);      // base - G, the FSUBR reading
});

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock refuses a non-integer order or a non-finite clock', () => {
  const clock = new ZilogSectionClock();
  assert.throws(() => clock.sample(1.5, 10), /integer order/);
  assert.throws(() => clock.sample(-1, 10), /integer order/);
  assert.throws(() => clock.sample(0, Number.NaN), /finite global row/);
  assert.throws(() => clock.sample(0, undefined), /finite global row/);
});

// ---------------------------------------------------------------------------
// The runtime arm: replay the executable's OWN per-frame (order, G) stream and
// require the port to derive the executable's OWN sectionBase and showRows.
// ---------------------------------------------------------------------------

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section clock reproduces the recorded bases over all 300 recorded frames', () => {
  assert.equal(runtime.rows.length, 300);
  assert.equal(ZILOG_ANIMATION_ROWS_PER_SECOND, evidence.clocks.constants.rowsPerSecond.value);

  const clock = new ZilogSectionClock();
  let rebases = 0;
  const observedBoundaries = [];
  let previous = null;

  for (const row of runtime.rows) {
    // G as the recording itself states it: showRows (T) plus sectionBase. Going
    // via moduleSeconds instead would re-open the extended-versus-double
    // question this unit deliberately does not settle.
    const globalRow = row.showRows + row.sectionBase;
    const sample = clock.sample(row.order, globalRow);

    assert.ok(
      Math.abs(sample.sectionBase - row.sectionBase) <= RUNTIME_TOLERANCE,
      `frame ${row.frame} (order ${row.order}): port base ${sample.sectionBase} `
      + `vs recorded ${row.sectionBase}`,
    );
    assert.ok(
      Math.abs(sample.sectionRow - row.showRows) <= RUNTIME_TOLERANCE,
      `frame ${row.frame} (order ${row.order}): port T ${sample.sectionRow} `
      + `vs recorded ${row.showRows}`,
    );
    if (previous !== null && row.sectionBase !== previous.sectionBase) {
      rebases += 1;
      observedBoundaries.push(row.order);
      // The value the executable stored is the PREVIOUS frame's G.
      const previousG = previous.showRows + previous.sectionBase;
      assert.ok(
        Math.abs(row.sectionBase - previousG) <= RUNTIME_TOLERANCE,
        `frame ${row.frame}: base ${row.sectionBase} is not the previous frame's G ${previousG}`,
      );
      // Both straddling frames report the same order: the crossing frame was
      // rendered by the outgoing section.
      assert.equal(previous.order, row.order);
    }
    previous = row;
  }

  assert.equal(rebases, 8);
  assert.deepEqual(observedBoundaries, REBASE_BOUNDARIES);
  assert.equal(clock.rebases, 8, 'the port must rebase as often as the executable did');

  // The recording crosses 41 and 49 and the executable did not rebase there.
  for (const boundary of CARRIED_BOUNDARIES) {
    assert.ok(runtime.rows.some((row) => row.order === boundary));
    assert.ok(!observedBoundaries.includes(boundary));
  }

  // The final row is the module's loop wrap (order 59 -> 1), which is what ends
  // the show: section 11's second guard, CMP EAX,0x2 at 0x004046a0. The clock
  // is forward-only, so the wrap does not restart it.
  const last = runtime.rows[runtime.rows.length - 1];
  assert.equal(last.order, 1);
  assert.equal(last.sectionBase, runtime.rows[runtime.rows.length - 2].sectionBase);
  assert.equal(clock.sectionId, 'section-11');
  assert.deepEqual(
    evidence.section11Guard.map((entry) => entry.instruction),
    ['CMP EAX,0x2', 'JLE 0x00404a5c'],
  );
});

// ---------------------------------------------------------------------------
// The role split. G to every clamped ramp, T to the cameras and generators.
// ---------------------------------------------------------------------------

// FUN_00401040 loads all five parameters as `float ptr` and every caller pushes
// the clock through `FSTP float ptr [ESP]`, so the argument crosses the
// boundary as float32. Only the clock is inexact there: all fifteen ramps'
// window and value constants are small integers, exact in f32 either way.
// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog clamped ramps round their clock argument to float32 at the call boundary', () => {
  assert.equal(evidence.roles.gRole.clampedRamps, 15);
  assert.equal(
    evidence.roles.gRole.rampShape.find((step) => step.site === '0x00401040').instruction,
    'FLD float ptr [ESP + 0x4]',
  );
  assert.equal(
    evidence.roles.gRole.rampShape.find((step) => step.site === '0x00401082').instruction,
    'FDIVP',
  );

  // `round` is what the CONSUMER does with the result, which is a separate
  // fact asserted by the next test: it appears here only so that the argument
  // boundary can be read through a consumer that also rounds its result.
  const cases = [
    ['section03MaskThreshold', section03MaskThreshold, 1000.3000001, 848, 1181, 32, 1298, true],
    ['simulcraRevealThreshold', simulcraRevealThreshold, 700.3000001, 303, 848, -32, 1492, true],
    ['simulcraExitThreshold', simulcraExitThreshold, 800.3000001, 787, 848, 270, -26, false],
    ['simulcraZControl', simulcraZControl, 700.3000001, 606, 848, 255, -616, true],
  ];
  for (const [name, fn, g, t0, t1, v0, v1, round] of cases) {
    const t = Math.fround(g);
    const ramp = (clock) => (clock - t0) * (v1 - v0) / (t1 - t0) + v0;
    const expected = round ? Math.fround(ramp(t)) : ramp(t);
    assert.equal(fn(g), expected, `${name} must ramp the f32 clock`);
    // ... and the argument really did cross a float32 boundary: the same ramp
    // fed the unrounded double is a DIFFERENT number, at this site's own
    // rounding. Both sides are rounded the same way, so what is left is the
    // argument.
    const asDouble = round ? Math.fround(ramp(g)) : ramp(g);
    assert.notEqual(expected, asDouble, `${name}: pick a G whose f32 rounding is visible`);
    assert.equal(fn(g), fn(t), 'f32-equal clocks must ramp identically');
  }

  // Both ends clamp to the parameter, not to the extrapolated line. Both clamp
  // paths return a float ptr parameter verbatim, so they are already f32 and
  // the consumer's rounding is invisible there — which is exactly why the
  // result boundary survived every endpoint test in the tree until the next
  // test went looking inside the window.
  assert.equal(section03MaskThreshold(0), 32);
  assert.equal(section03MaskThreshold(2000), 1298);
  assert.equal(simulcraExitThreshold(0), 270);
  assert.equal(simulcraExitThreshold(10000), -26);
});

// The RESULT side. FUN_00401040 (0x00401040-0x00401088) contains no store
// instruction at all and no reversed-operand op, so it returns in ST(0) and
// every rounding decision belongs to the caller. Its two clamp paths return a
// `float ptr` parameter verbatim and are already f32; only the interpolating
// path is a 53-bit double built from five f32 inputs, so an input strictly
// inside (t0, t1) is the only place the boundary is observable at all.
//
// Ten of the fifteen sites pop into an `FSTP float` and the double is gone —
// those consumers round. Five store WITHOUT popping and then use the
// still-unrounded double: three in an FCOMP against an f32 constant, two in
// MSVCRT `_ftol` through the IAT thunk at 0x00407036. simulcraExitThreshold is
// one of the two, and its stored copy at [0x0041f174] is never read anywhere in
// the image.
// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog clamped ramps round their RESULT at the consumer, and not at the _ftol site', () => {
  assert.deepEqual(evidence.roles.gRole.resultBoundary.census, {
    sites: 15,
    storesFloat32: 15,
    storesDouble: 0,
    storeAndPop: 10,
    storeAndKeep: 5,
    residualComparedUnrounded: 3,
    residualConvertedUnrounded: 2,
  });
  // The helper stores nothing and reverses nothing, which is what makes the
  // boundary the CALLER's: a store inside FUN_00401040 would round all fifteen.
  assert.deepEqual(evidence.roles.gRole.helper.storesToMemory, []);
  assert.deepEqual(evidence.roles.gRole.helper.reversedOperandOps, []);
  assert.equal(evidence.precision.controlWord, '0x027f');
  // Only the interpolating path can be inexact; both clamp paths return a
  // parameter verbatim and are already f32.
  const interpolating = evidence.roles.gRole.helper.returnPaths
    .find((path) => path.when === 't0 <= t <= t1');
  assert.match(interpolating.value, /53-bit DOUBLE/);

  const site = (va) => {
    const found = evidence.roles.gRole.calls.find((call) => call.site === va);
    assert.ok(found, `the record has no ramp site ${va}`);
    return found;
  };

  // The five sites section 02 and 03 implement as ROUNDED consumers. The window
  // is read out of the record, not transcribed, and so is the fact that the
  // store pops — a site reclassified upstream fails here rather than silently
  // changing what the port is allowed to do.
  const rounded = [
    ['simulcraRevealThreshold', '0x00401c33', (g) => simulcraRevealThreshold(g), 700.3000001],
    ['simulcraParticleAmount order<7', '0x00401c6c', (g) => simulcraParticleAmount(g, 350), 350.3000001],
    ['simulcraParticleAmount order>8', '0x00401ca4', (g) => simulcraParticleAmount(g, 700), 700.3000001],
    ['simulcraZControl', '0x00401ffc', (g) => simulcraZControl(g), 700.3000001],
    ['section03MaskThreshold', '0x00402259', (g) => section03MaskThreshold(g), 1000.3000001],
  ];

  for (const [name, va, fn, g] of rounded) {
    const record = site(va);
    assert.equal(record.result.width, 'float32', `${name}: the store must be a float ptr`);
    assert.equal(record.result.pops, true, `${name}: this site pops, so the double is gone`);
    assert.equal(record.result.residual.kind, 'popped');
    for (const read of record.result.destinationReadsInThisSectionsAddressRange) {
      assert.match(read.width, /^(float32|dword \(f32 bit pattern\))$/,
        `${name}: ${read.site} reads ${read.destination ?? record.result.destination} as ${read.width}`);
    }

    const { t0, t1, v0, v1 } = record.window;
    const t = Math.fround(g);
    assert.ok(t0 < t && t < t1, `${name}: pick a clock strictly inside the window`);

    // The interpolating path, in doubles, exactly as FUN_00401040 leaves it in
    // ST(0) at PC = 53-bit.
    const raw = (t - t0) * (v1 - v0) / (t1 - t0) + v0;
    assert.notEqual(Math.fround(raw), raw,
      `${name}: pick a clock whose ramp result is NOT representable in float32, `
      + 'or this assertion proves nothing');

    assert.ok(Object.is(fn(g), Math.fround(raw)),
      `${name}: the caller's ${record.result.instruction} rounds the result; `
      + `port ${fn(g)} vs f32 ${Math.fround(raw)}`);
    assert.ok(!Object.is(fn(g), raw), `${name}: the unrounded double must not survive`);
  }

  // ... and the one that must NOT be rounded. 0x004020a7 is FST, not FSTP: the
  // f32 it writes to [0x0041f174] is dead (destinationReadsInThisSectionsAddressRange is
  // empty, and the record's image-wide sweep finds only the initialiser), and
  // the value that leaves this routine is the unrounded double the _ftol at
  // 0x004020ad converts.
  const exit = site('0x004020a2');
  assert.equal(exit.result.mnemonic, 'FST');
  assert.equal(exit.result.pops, false);
  assert.equal(exit.result.residual.kind, 'ftol');
  assert.equal(exit.result.residual.site, '0x004020ad');
  assert.deepEqual(exit.result.destinationReadsInThisSectionsAddressRange, []);
  assert.equal(evidence.roles.gRole.resultBoundary.ftolHelper.symbol, '_ftol');
  assert.equal(evidence.roles.gRole.resultBoundary.ftolHelper.dll, 'MSVCRT.dll');

  const exitClock = 800.3000001;
  const t = Math.fround(exitClock);
  assert.ok(exit.window.t0 < t && t < exit.window.t1);
  const exitRaw = (t - exit.window.t0) * (exit.window.v1 - exit.window.v0)
    / (exit.window.t1 - exit.window.t0) + exit.window.v0;
  assert.notEqual(Math.fround(exitRaw), exitRaw, 'the exit ramp must be inexact here too');
  assert.ok(
    Object.is(simulcraExitThreshold(exitClock),
      expectUnroundedExit ? exitRaw : Math.fround(exitRaw)),
    'simulcraExitThreshold hands _ftol the UNROUNDED double',
  );

  // The symmetric error is a single edit — a Math.fround inside the shared
  // helper — and this is what it would cost: the two readings disagree by more
  // than nothing at this clock, and the port must sit on the unrounded side.
  assert.notEqual(Math.fround(exitRaw), exitRaw);
  assert.ok(!Object.is(simulcraExitThreshold(exitClock), Math.fround(exitRaw))
    || !expectUnroundedExit);
});

// S1-04 and S1-05 (rise and slide) read G while S1-01..03, S1-06, S1-07 and
// S1-10 read T. openingCamera already takes them apart; this pins that feeding
// it one value for both is observable, which is what the live loop had done.
// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog opening camera separates its T drivers from its G ramps', () => {
  // Both G values are inside at least one of the two windows -- rise maps
  // 0..86 and slide 272..303 -- so a camera that ignored G would not move.
  const early = openingCamera(300, 120, 40);
  const late = openingCamera(300, 120, 290);
  assert.equal(early.angleXY, late.angleXY, 'the angles are T-only');
  assert.equal(early.angleXZ, late.angleXZ);
  assert.equal(early.angleYZ, late.angleYZ);
  assert.notEqual(early.centerY, late.centerY, 'rise reads G, and G moved');
  assert.notEqual(early.centerX, late.centerX, 'slide reads G, and G moved');

  // Section 01's base is zero, so there the two clocks coincide exactly.
  assert.deepEqual(openingCamera(300, 120, 120), openingCamera(300, 120));
});

// ---------------------------------------------------------------------------
// Byte-identical regression guard. The digests below were recorded from the
// tree BEFORE this unit landed, so they are a guard on the change, not a
// restatement of it: sections 01 and 02 are adopted at 99.68% and 99.15% and
// the clamped-ramp float32 boundary must not have moved a pixel.
// ---------------------------------------------------------------------------

// Deterministic synthetic assets: an LCG, so the fixture is a pure function of
// this file and never of the undistributed pack.
function lcgBytes(count, seed) {
  const out = new Uint8ClampedArray(count);
  let state = seed >>> 0;
  for (let at = 0; at < count; at += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out[at] = (state >>> 16) & 0xff;
  }
  return out;
}

function syntheticMesh() {
  return {
    points: new Float32Array([
      -1, -1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1,
      -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1,
    ]),
    faces: new Int32Array([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1]),
    edges: new Int32Array([0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5]),
    edgeFaces: new Int32Array([0, 4, 0, 1, 1, 3, 1, 3, 2, 4, 2, 5, 3, 2, 3, 2, 4, 1, 4, 5]),
    pointCount: 8,
    faceCount: 6,
    edgeCount: 10,
  };
}

const digest = (rgba) => createHash('sha256')
  .update(Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength)).digest('hex');

// EVIDENCE-TEST: zilog.clock.t [PROVEN]
test('Zilog section 01 and 02 frames are byte-identical to the pre-clock-T tree', () => {
  const mesh = syntheticMesh();
  const colours = lcgBytes(256 * 4, 0x5eed01);
  const base = lcgBytes(320 * 200 * 4, 0x5eed02);
  const mask = lcgBytes(320 * 200 * 4, 0x5eed03);

  const section01 = [[7, 3.5, 3.5], [160, 96.25, 96.25], [300, 280.5, 280.5]]
    .map(([effectRow, animationRow, globalRow]) => digest(
      renderOpeningNative(mesh, colours, effectRow, { animationRow, globalRow }).rgba,
    ));
  assert.deepEqual(section01, [
    '846f860302bb0486601324e073c35fb69c413b5c9237cf1152bf151a055d3f90',
    '0e7d5aa2fdea7c9c25cd5d7b6909438ec194ac583771c06f7963462a5b52ed23',
    'd744e5f7b51fa05a1b08657ea15adcf46770832391e82e6cddf6f2697f18b3c0',
  ]);

  const section02 = [[400, 12.5, 320.5], [640, 190.75, 500.25], [860, 410.125, 860.125]]
    .map(([effectRow, animationRow, globalRow]) => digest(
      renderSimulcraDiagnostic(base, mask, effectRow, { animationRow, globalRow }).rgba,
    ));
  assert.deepEqual(section02, [
    'ac22c2b9624c951d86c0393827d15cf98f0377d72b7a0f9ef4f89870b9630c4f',
    'eb7693504d44208f7e1baa5f96abdc5b8882f943052b59857bd323e10bcb525e',
    'fd1ee9f36c180e7ce65875a2b4cc0aacf801bb0eefe82a61b1d6cb31003f538c',
  ]);
});
