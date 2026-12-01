// Native state oracle for FUN_0040a6e5 and its Section 06 adoption.
// Expected words are the executable's dumps, not a copy of the port formula.
// ZILOG_S06_DEFORMER_STATE_SABOTAGE=clock/word corrupts one input/expectation.
// Math.sin/cos agreement is asserted only at the captured binary clocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { deformSection06Mesh, section06DeformerGroup } from '../../web/js/section06-deformer.js';
import { SECTION06_DEFORMER_DATA } from '../../web/js/section06-deformer-data.js';
import { renderSection06Native, renderSection06Frame, section06Camera } from '../../web/js/section06-renderer.js';
import { drawMeshMode9, projectNative, rotateNative } from '../../web/js/software-renderer.js';

const sab = process.env.ZILOG_S06_DEFORMER_STATE_SABOTAGE ?? '';
assert.ok(['', 'clock', 'word'].includes(sab), `unknown sabotage mode: ${sab}`);
const read = path => readFileSync(new URL(path, import.meta.url));
const evidence = JSON.parse(read('../re/s06-deformer-evidence.json'));
const bytes = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const f32 = b => new Float32Array(b.buffer, b.byteOffset, b.byteLength / Float32Array.BYTES_PER_ELEMENT);
const hash = b => createHash('sha256').update(b).digest('hex');
const scalarNames = ['sinPhi', 'cosPhi', 'ox', 'oy', 'sx', 'sy'];
const scalarSlots = evidence.scalars.filter(s => s.width === 'float').map(s => s.slot);

function armData(arm) {
  const dir = `../re/runtime/s06-deformer/${arm.arm}/`;
  const run = JSON.parse(read(dir + 'run.json'));
  const load = (file, key) => {
    const b = read(dir + file);
    assert.equal(hash(b), run[key], `${arm.arm} ${file}: capture identity`);
    return b;
  };
  const source = f32(load('s06-def-source.f32', 'sourceSha256'));
  const clocks = load('s06-def-clock.f64', 'clockSha256');
  const output = load('s06-def-deformed.f32', 'deformedSha256');
  for (const [file, key] of [['s06-def-frame.u32', 'frameSha256'],
    ['s06-def-layout.u32', 'layoutSha256'], ['s06-def-meta.u32', 'metaSha256']]) load(file, key);
  assert.equal(source.length, arm.pointCount * SECTION06_DEFORMER_DATA.pointStride);
  assert.equal(output.length, source.byteLength * arm.events);
  assert.equal(clocks.length, Float64Array.BYTES_PER_ELEMENT * arm.events);
  return { source, clocks, output };
}

// EVIDENCE-TEST: zilog.s06.deformer [PROVEN]
test('Zilog Section 06 deformer matches every captured output and scalar word', () => {
  let components = 0, scalars = 0;
  for (const arm of evidence.runtime.arms) {
    const { source, clocks, output } = armData(arm);
    const saved = Buffer.from(bytes(source));
    for (const frame of arm.frames) {
      const T = clocks.readDoubleLE(frame.event * Float64Array.BYTES_PER_ELEMENT);
      assert.equal(T, frame.T, 'binary clock agrees with the extracted record');
      const clock = sab === 'clock'
        ? evidence.centerY.frames.find(f => f.arm === arm.arm && f.event === frame.event).G : T;
      const actual = deformSection06Mesh(source, clock);
      const expected = Buffer.from(output.subarray(frame.event * source.byteLength,
        (frame.event + 1) * source.byteLength));
      if (sab === 'word') expected[0] ^= 1;
      assert.ok(bytes(actual).equals(expected), `${arm.arm}/${frame.event}: all output bits`);
      assert.ok(bytes(source).equals(saved), 'model points remain pristine');
      components += actual.length;
      const leader = source.length - SECTION06_DEFORMER_DATA.groupSize * SECTION06_DEFORMER_DATA.pointStride;
      const group = section06DeformerGroup(source[leader + 2], T);
      for (const [i, name] of scalarNames.entries()) {
        const native = frame.scalarValues.find(s => s.slot === scalarSlots[i]);
        assert.ok(native, `${name}: a captured scalar is required`);
        assert.equal(group[name], native.captured, `${arm.arm}/${frame.event}: ${name}`);
        scalars += 1;
      }
    }
  }
  assert.equal(components, evidence.runtime.componentsCompared);
  assert.equal(scalars, evidence.runtime.scalarsCompared);
});

// EVIDENCE-TEST: zilog.s06.deformer [PROVEN]
test('Zilog Section 06 renderer consumes regenerated geometry and the recorded exit camera', () => {
  for (const arm of evidence.runtime.arms) {
    const { source } = armData(arm);
    const paired = `../re/runtime/s06-accumulate/${arm.arm === 'early' ? 'control' : 'late'}/`;
    const run = JSON.parse(read(paired + 'run.json'));
    const transformed = read(paired + 's06-accum-transformed.f32');
    assert.equal(hash(transformed), run.transformedSha256);
    assert.equal(hash(bytes(source)), run.sourceSha256, 'same model in both probes');
    assert.equal(hash(read(`../re/runtime/s06-deformer/${arm.arm}/s06-def-deformed.f32`)),
      run.deformedSha256, 'the paired probes captured the same deformation');
    // An arbitrary palette isolates geometry routing; native framebuffer colour
    // agreement is measured separately by section06-fidelity-check.mjs.
    const colours = new Uint8ClampedArray(arm.pointCount * 4).fill(200);
    for (const frame of arm.frames) {
      const camera = section06Camera(frame.T);
      const nativeAngles = evidence.camera.frames.find(f => f.arm === arm.arm && f.event === frame.event);
      assert.deepEqual([camera.angleXY, camera.angleXZ, camera.angleYZ],
        nativeAngles.angles.map(a => a.captured), 'all three captured float32 camera arguments');
      const exit = evidence.centerY.frames.find(f => f.arm === arm.arm && f.event === frame.event);
      camera.centerY = exit.measured;
      const native = transformed.subarray(frame.event * source.byteLength,
        (frame.event + 1) * source.byteLength);
      const actual = rotateNative(deformSection06Mesh(source, frame.T),
        camera.angleXY, camera.angleXZ, camera.angleYZ);
      assert.ok(bytes(actual).equals(native), `${arm.arm}/${frame.event}: transformed native words`);

      const result = renderSection06Native({ points: source, pointCount: arm.pointCount }, colours,
        frame.T, { globalRow: exit.G, effectRow: exit.effectRow });
      assert.deepEqual(result.camera, camera, `${arm.arm}/${frame.event}: native camera`);
      const projected = projectNative(f32(native), camera);
      const expected = new Uint8ClampedArray(result.rgba.length);
      for (let i = 3; i < expected.length; i += 4) expected[i] = 255;
      drawMeshMode9(expected, result.width, result.height, projected, colours, arm.pointCount);
      const border = renderSection06Frame(expected, projected, result.intensity);
      assert.deepEqual(result.bounds, border.bounds, 'bounds use the regenerated projection');
      assert.ok(bytes(result.rgba).equals(bytes(expected)), 'renderer routes the native transformed points');
    }
  }
});

// EVIDENCE-TEST: zilog.s06.deformer [PROVEN]
test('Zilog Section 06 group parameters read only the leader depth', () => {
  const arm = evidence.runtime.arms[0];
  const { source } = armData(arm);
  const changed = source.slice();
  const { groupSize, pointStride } = SECTION06_DEFORMER_DATA;
  for (let point = 0; point < arm.pointCount; point += 1) {
    if (point % groupSize) changed[point * pointStride + 2] = -source[point * pointStride + 2];
  }
  assert.ok(!bytes(changed).equals(bytes(source)), 'the discriminator changes nonleader z words');
  assert.ok(bytes(deformSection06Mesh(changed, arm.frames[0].T))
    .equals(bytes(deformSection06Mesh(source, arm.frames[0].T))));
  assert.equal(deformSection06Mesh(new Float32Array(), arm.frames[0].T).length, 0);
});

// API scope checks; rejection is a port precondition, not native behavior.
test('Section 06 refuses an unproven partial group or missing exit clock', () => {
  assert.throws(() => deformSection06Mesh(new Float32Array(3), 0), /complete nine-point/);
  assert.throws(() => renderSection06Native({ points: new Float32Array(), pointCount: 0 },
    new Uint8ClampedArray(), 0, { effectRow: 1970 }), /effectRow and globalRow/);
});
