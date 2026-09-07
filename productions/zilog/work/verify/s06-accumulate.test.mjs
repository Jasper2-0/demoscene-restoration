// s06-accumulate.test.mjs — micro-oracles for what Section 06's mode-0 transform
// actually consumes, and for the centerY exit ramp.
//
// THIS FILE EXISTS TO KEEP A REFUTATION FROM ROTTING. PIPELINE.md, the port's own
// comments and the section06-fidelity gate all used to say that section 06's
// mode-0 transform is in place, "so rotations ACCUMULATE frame over frame". The
// first half is true (S3-T01, owned by `zilog.section03.point-cloud`); the second
// is false, and acting on it would have put a stateful per-frame buffer inside a
// render() the inspector adapter requires to be pure.
//
// Every expected value below is read out of the runtime dump under
// work/re/runtime/s06-accumulate/ — the executable's own [record+0x4],
// [record+0x8] before the deformer, after the deformer, and after the transform,
// for every captured frame, in three arms (control, poison, late) — or is an
// invariant no dump can state on its own:
//
//   * that feeding the transform the deformer's output reproduces what the
//     executable stored BIT FOR BIT, while the two rival sources (last frame's
//     transformed array, and the pristine mob model) reproduce nothing;
//   * that the poison counterfactual is the thing that separates PERSISTENCE
//     from DEPENDENCE — before(k+1) really is transformed(k), and overwriting
//     that array before the deformer still changes nothing downstream;
//   * that the centerY ramp runs on G and the gate on the effect row, so
//     driving the ramp from the effect row lands on the clamp where the
//     executable is only a fifth of the way up it.
//
// BIT-EXACTNESS IS ASSERTED AT THE DUMPED ANGLES AND NOWHERE ELSE. The process
// runs at 53-bit precision control (`zilog.fpu.cw`), but Math.cos/Math.sin are
// not FCOS/FSIN; that 19,089 float32 components (7 frames x 909 points x 3) come
// back identical is a MEASUREMENT of this port against these frames, not a
// guarantee for arbitrary angles.
//
// ZILOG_S06_ACCUMULATE_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   source — expect the transform to read the pristine model at [record+0x4],
//            i.e. the reading every mode other than 0 and 2 takes
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { rotateNative } from '../../web/js/software-renderer.js';
import {
  SECTION06_CENTER_Y, SECTION06_TRANSFORM_SOURCE, section06CenterY,
} from '../../web/js/section06-renderer.js';

const SABOTAGE = process.env.ZILOG_S06_ACCUMULATE_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'source']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// ---------------------------------------------------------------------------
// The dump is COMMITTED beside the evidence record, so its absence is a defect
// and not a missing precondition: this fails rather than skipping. (It cannot
// skip in any case — `node --test` turns a child's exit(77) into its own exit 1,
// so a 77 here would report as a red gate wearing a green name.) The gitignored
// inputs live behind `s06-accumulate-evidence`, which does exit 77 for them.

const armDir = (arm) => fileURLToPath(
  new URL(`../re/runtime/s06-accumulate/${arm}/`, import.meta.url),
);
for (const arm of ['control', 'poison', 'late']) {
  assert.ok(existsSync(`${armDir(arm)}run.json`),
    `runtime dump arm ${arm} absent at ${armDir(arm)} — it is committed evidence, `
    + 'and nothing below can be measured without it');
}

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/s06-accumulate-evidence.json', import.meta.url),
)));

const ARM_FILES = ['s06-accum-source.f32', 's06-accum-before.f32',
  's06-accum-deformed.f32', 's06-accum-transformed.f32', 's06-accum-calls.f32'];

function readArm(arm) {
  const file = (name) => readFileSync(`${armDir(arm)}${name}`);
  const layout = file('s06-accum-layout.u32');
  const files = new Map(ARM_FILES.map((name) => [name, file(name)]));
  const pointCount = layout.readUInt32LE(0);
  const events = layout.readUInt32LE(4);
  const calls = files.get('s06-accum-calls.f32');
  // Per captured frame the probe records eight float32s: mode, centerY, the
  // three transform angles, the effect row, and the tracker's order and row.
  const frames = [];
  for (let index = 0; index < events; index += 1) {
    const at = index * 32;
    frames.push({
      index,
      mode: calls.readFloatLE(at),
      centreY: calls.readFloatLE(at + 4),
      angleA: calls.readFloatLE(at + 8),
      angleB: calls.readFloatLE(at + 12),
      angleC: calls.readFloatLE(at + 16),
      effectRow: calls.readFloatLE(at + 20),
      order: calls.readFloatLE(at + 24),
      row: calls.readFloatLE(at + 28),
    });
  }
  return {
    arm,
    run: JSON.parse(readFileSync(`${armDir(arm)}run.json`)),
    pointCount,
    events,
    maskNonNull: layout.readUInt32LE(8),
    poisonRequested: layout.readUInt32LE(12),
    poisonWord: layout.readUInt32LE(16),
    bytesPerPoint: layout.readUInt32LE(24),
    poisonVerifiedEvents: layout.readUInt32LE(32),
    files,
    frames,
  };
}

const control = readArm('control');
const poison = readArm('poison');
const late = readArm('late');

// A vertex block is (x, y, z) float32 triples, one block per captured frame.
const blockOf = (entry, name, index) => {
  const span = entry.pointCount * entry.bytesPerPoint;
  const slice = entry.files.get(name).subarray(index * span, (index + 1) * span);
  return new Float32Array(slice.buffer, slice.byteOffset, slice.length / 4);
};
// The model array is one block for the whole run: the deformer reads it and
// nothing writes it.
const modelOf = (entry) => {
  const slice = entry.files.get('s06-accum-source.f32');
  return new Float32Array(slice.buffer, slice.byteOffset, slice.length / 4);
};
const differingComponents = (got, want) => {
  let differing = 0;
  for (let at = 0; at < want.length; at += 1) {
    if (!Object.is(got[at], want[at])) differing += 1;
  }
  return differing;
};

// ---------------------------------------------------------------------------
// THE SOURCE SELECTION, measured against the executable's own arrays.
//
// FUN_0040ab71 reads [record+0x8] for modes 0 and 2 and [record+0x4] otherwise
// (S3-T01), and section 06 transforms at mode 0. [record+0x8] at that instant
// holds the DEFORMER's output, because FUN_0040a6e5 has just rewritten all 909
// points of it. The sabotage arm asserts the other reading — the pristine model
// at [record+0x4] — and must fail.

// EVIDENCE-TEST: zilog.s06.accumulate [PROVEN]
test('Zilog Section 06 mode 0 transforms the deformer output, bit for bit', () => {
  assert.equal(SECTION06_TRANSFORM_SOURCE.sites.sourceInPlace, '0x0040ac38');
  assert.equal(SECTION06_TRANSFORM_SOURCE.sites.destination, '0x0040ac3b');
  assert.equal(SECTION06_TRANSFORM_SOURCE.regeneratedBy.callSite, '0x00403030');

  let frames = 0;
  let components = 0;
  for (const entry of [control, late]) {
    const model = modelOf(entry);
    for (const frame of entry.frames) {
      assert.equal(frame.mode, 0, `${entry.arm} frame ${frame.index} transformed at mode 0`);
      const deformed = blockOf(entry, 's06-accum-deformed.f32', frame.index);
      const wanted = blockOf(entry, 's06-accum-transformed.f32', frame.index);
      const source = SABOTAGE === 'source' ? model : deformed;
      const got = rotateNative(source, frame.angleA, frame.angleB, frame.angleC);
      assert.equal(
        differingComponents(got, wanted), 0,
        `${entry.arm} frame ${frame.index} (effect row ${frame.effectRow}): the port's `
        + 'transform must reproduce every stored float32',
      );
      frames += 1;
      components += wanted.length;

      // The counter-check: the two rival sources are not merely worse, they
      // agree on nothing. Without this an oracle that had stopped discriminating
      // would still pass.
      const carried = blockOf(entry, 's06-accum-before.f32', frame.index);
      assert.equal(
        differingComponents(rotateNative(model, frame.angleA, frame.angleB, frame.angleC),
          wanted), wanted.length,
        'the pristine model reproduces no component',
      );
      if (frame.index > 0) {
        assert.equal(
          differingComponents(rotateNative(carried, frame.angleA, frame.angleB, frame.angleC),
            wanted), wanted.length,
          'last frame\'s transformed array reproduces no component',
        );
      }
    }
  }
  assert.equal(frames, 7, 'all four control frames and all three late frames are compared');
  assert.equal(components, 7 * 909 * 3);
});

// ---------------------------------------------------------------------------
// THE REFUTATION ITSELF. Persistence is not dependence, and only an intervention
// can tell them apart: the poison arm overwrites all 909 points of [record+0x8]
// with 0x7f7f7f7f immediately before the deformer and reads the pattern back, so
// an intervention that did not land is a failure rather than a matching pair.

// EVIDENCE-TEST: zilog.s06.accumulate [PROVEN]
test('Zilog Section 06 transforms a regenerated array, not an accumulated one', () => {
  assert.equal(SECTION06_TRANSFORM_SOURCE.accumulates, false);
  assert.equal(SECTION06_TRANSFORM_SOURCE.regeneratedBy.destinationReads, 0);
  assert.equal(SECTION06_TRANSFORM_SOURCE.regeneratedBy.points, control.pointCount);

  // The intervention landed on every captured frame of the poison arm and on
  // none of the control arm.
  assert.equal(control.poisonVerifiedEvents, 0, 'the control arm poisoned nothing');
  assert.equal(poison.poisonVerifiedEvents, poison.events,
    'every poison-arm frame read its pattern back');
  assert.equal(poison.poisonWord, 0x7f7f7f7f);
  assert.equal(control.events, poison.events);

  // ... and the two arms are byte-identical, including the transformed array.
  for (const name of ARM_FILES) {
    assert.ok(control.files.get(name).equals(poison.files.get(name)),
      `${name} must be identical under poison`);
  }

  // Persistence, stated separately, because it is the fact that made the
  // accumulation reading reasonable: the array IS carried across frames.
  const span = control.pointCount * control.bytesPerPoint;
  for (let event = 1; event < control.events; event += 1) {
    const before = control.files.get('s06-accum-before.f32')
      .subarray(event * span, (event + 1) * span);
    const previous = control.files.get('s06-accum-transformed.f32')
      .subarray((event - 1) * span, event * span);
    assert.ok(before.equals(previous),
      `frame ${event} starts from frame ${event - 1}'s transformed array`);
  }

  // Layout invariants the arrays cannot state themselves.
  assert.equal(control.bytesPerPoint, 12);
  assert.equal(control.pointCount, 909, 'cones3.mob, 9 * ((909 + 8) / 9) points');
  assert.equal(control.maskNonNull, 0,
    '[record+0xc] is null, so the unmasked body at 0x0040ac4e is the one that runs');
  assert.equal(evidence.regeneration.destinationReads, 0);
  assert.equal(evidence.regeneration.coverage.pointsWritten, control.pointCount);
  assert.equal(control.run.exeSha256, poison.run.exeSha256);
  assert.equal(control.run.exeSha256, late.run.exeSha256);
});

// ---------------------------------------------------------------------------
// centerY. The gate is the ABSOLUTE effect row; the ramp runs on G. Reading one
// as the other is the mistake the `late` arm was recorded to catch.

// EVIDENCE-TEST: zilog.s06.accumulate [PROVEN]
test('Zilog Section 06 centerY holds at 100 until the effect-row gate, then rides the G ramp', () => {
  const { t0, t1, v1 } = SECTION06_CENTER_Y.ramp;
  assert.deepEqual([t0, t1, v1], [1893, 1908, 30]);

  // Below the gate the executable wrote exactly 100.0 on every captured frame,
  // and it is the GATE that holds it there: G at the ramp's own saturation still
  // leaves centerY at 100 while the effect row is 1968 or less.
  for (const frame of control.frames) {
    assert.ok(frame.effectRow <= 1968, `control frame ${frame.index} is below the gate`);
    assert.equal(frame.centreY, 100);
    assert.equal(section06CenterY(frame.effectRow, frame.effectRow - 76), 100);
    assert.equal(section06CenterY(frame.effectRow, t1 + 100), 100);
  }

  // Above it, find every float32 G that reproduces the value the executable
  // wrote. For the two unsaturated frames there is exactly ONE, and the lag it
  // implies behind the effect row is the same on both — which is what makes this
  // a measurement of the ramp rather than an inversion of it.
  const nextFloat = (value) => {
    const view = new DataView(new ArrayBuffer(4));
    view.setFloat32(0, value);
    view.setUint32(0, view.getUint32(0) + 1);
    return view.getFloat32(0);
  };
  const reproducingRows = (frame) => {
    const rows = [];
    for (let g = Math.fround(t0 - 1); g <= t1 + 2; g = nextFloat(g)) {
      if (Object.is(section06CenterY(frame.effectRow, g), frame.centreY)) rows.push(g);
    }
    return rows;
  };

  const lags = [];
  let saturated = 0;
  for (const frame of late.frames) {
    assert.ok(frame.effectRow > 1968, `late frame ${frame.index} is past the gate`);
    assert.notEqual(frame.centreY, 100, 'the ramp fired');
    const rows = reproducingRows(frame);
    assert.ok(rows.length > 0,
      `no show row reproduces centerY ${frame.centreY} at effect row ${frame.effectRow}`);
    if (frame.centreY === -800) {
      // 100 - 30^2, the high clamp, observed rather than assumed.
      assert.equal(section06CenterY(frame.effectRow, t1), -800);
      assert.equal(rows[0], t1, 'the clamp starts exactly at the ramp end');
      lags.push(frame.effectRow - rows[0]);
      saturated += 1;
    } else {
      assert.equal(rows.length, 1,
        `centerY ${frame.centreY} pins a unique show row, not a range`);
      lags.push(frame.effectRow - rows[0]);
    }
  }
  assert.equal(late.frames.length, 3);
  assert.equal(saturated, 1, 'one captured frame is on the clamp');

  // G lags the effect row by about 76 rows, consistently across the window. A
  // ramp with different endpoints would spread these.
  for (const lag of lags) {
    assert.ok(lag > 74 && lag < 78, `implied lag ${lag} is not the measured ~76 rows`);
  }
  assert.ok(Math.max(...lags) - Math.min(...lags) < 0.5,
    `the implied lags disagree by ${Math.max(...lags) - Math.min(...lags)} rows`);

  // THE TRAP, exhibited. Driving the ramp from the effect row instead of from G
  // saturates it immediately: the port would snap to the clamp on the very frame
  // the executable is a fifth of the way up the ramp.
  const first = late.frames[0];
  assert.equal(section06CenterY(first.effectRow, first.effectRow), -800);
  assert.notEqual(section06CenterY(first.effectRow, first.effectRow), first.centreY);
  assert.equal(first.centreY, 94.14988708496094);
});
