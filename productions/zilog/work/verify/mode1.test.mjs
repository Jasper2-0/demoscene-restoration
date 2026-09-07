import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  MODE1_NORMAL_BIAS, MODE1_NORMAL_SCALE, MODE1_RASTERIZERS,
  MODE1_RECORD_WINDING,
  drawMeshMode1, meshMode1NormalArray, meshMode1RasterCalls,
  meshMode1VertexRecords,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mode1-evidence.json', import.meta.url),
)));

// ZILOG_MODE1_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   winding — expect the records in the mesh's stored face order [0, 1, 2],
//             the rival reading this file already recomputes against the dump
//             and which misses 14,416 of its 21,624 fields.
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.
const SABOTAGE = process.env.ZILOG_MODE1_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'winding']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// The micro-oracle is the executable's own state, recorded by
// work/oracle/dump-mode1.sh at section 05's call site (0x00402ccb, order 23 row
// 8) with the CALL rel32 at 0x0040bcc6 patched so every rasteriser argument
// tuple is captured, and committed under work/re/runtime/mode1/. Reading it
// needs no container; producing it does.
const dumpFile = (name) => readFileSync(fileURLToPath(
  new URL(`../re/runtime/mode1/${name}`, import.meta.url),
));
const asF32 = (buffer) => new Float32Array(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
const asU32 = (buffer) => new Uint32Array(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
// u32[14], in the order dump-mode1.sh writes them.
const layout = asU32(dumpFile('mode1-layout.u32'));
const DUMP = {
  vertexCount: layout[0],
  faceCount: layout[1],
  visibleCount: layout[2],
  callCount: layout[3],
  mode: layout[4],
  submode: layout[5],
  rasterArgNonNull: layout[6] === 1,
  order: layout[7],
  row: layout[8],
  fmodMs: layout[9],
  presentedFrame: layout[10],
  recordStride: layout[11],
  oneRasterArgForEveryFace: layout[12] === 1,
  overflow: layout[13],
};
const dumpProjectedXY = asF32(dumpFile('mode1-projected.f32'));
const dumpNormalsRotated = asF32(dumpFile('mode1-normals-rot.f32'));
const dumpNormalsObject = asF32(dumpFile('mode1-normals-obj.f32'));
const dumpFaces = asU32(dumpFile('mode1-faces.u32'));
const dumpVisible = asU32(dumpFile('mode1-visible.u32'));
// 1802 calls x 3 records x the FOUR fields the dispatcher writes. Field +0x10
// is absent from the dump on purpose: the callee fills it, so capturing it
// would be capturing FUN_0040d591's output as if it were an argument.
const DUMP_FIELDS_PER_RECORD = 4;
const dumpRecordWords = asU32(dumpFile('mode1-records.f32'));

const RECORD_FLOATS = 5; // stride 0x14
const constantAt = (address) => {
  const entry = Object.values(evidence.constants)
    .find((item) => item.address === address);
  assert.ok(entry, `mode1-evidence.json has no constant at ${address}`);
  return entry.value;
};
const parameter = (component) => Math.fround((Math.fround(component) + 1) * 127);

// A mesh whose every vertex carries a recognisable tuple, so a mis-slotted or
// mis-strided read shows up in the value and not only in a count.
const markedMesh = (faces = [0, 1, 2]) => ({
  vertexCount: 3,
  faceCount: 1,
  faces: Uint32Array.from(faces),
  //                 x      y
  projectedXY: Float32Array.from([10, 110, 11, 111, 12, 112]),
  // Component 2 of every normal record is poisoned: the body reads only
  // v*12+0 and v*12+4, so a port that reads the third float produces NaN.
  normals: Float32Array.from([0, 1, NaN, 0.5, -0.5, NaN, -1, 0.25, NaN]),
  rotatedNormals: Float32Array.from([1, 0, NaN, -0.5, 0.5, NaN, 0.25, -1, NaN]),
  visibleFaces: Uint32Array.from([0]),
  visibleCount: 1,
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: mode values 0 AND 1 reach this body, and the value selects only the normal array', () => {
  // render-modes.json lists value 1 alone because its dispatch walker matches
  // CMP EAX,<imm>; value 0 is tested by TEST EAX,EAX / JZ at
  // 0x0040b7bd/0x0040b7bf. Both edges land on 0x0040bbd9.
  assert.deepEqual(evidence.function.reachedByModeValues, [0, 1]);
  const edges = evidence.dispatch.filter((site) => site.instruction.startsWith('JZ 0x0040bbd9'));
  assert.equal(edges.length, 2, 'two JZ edges reach the body');
  assert.deepEqual(edges.map((site) => site.site), ['0x0040b7bf', '0x0040b7c8']);
  assert.ok(evidence.dispatch.some(
    (site) => site.site === '0x0040b7bd' && site.instruction === 'TEST EAX,EAX',
  ), 'the value-0 edge is a TEST, which is why the mode table misses it');

  // CMP dword ptr [ESI+0x1c],0x0 at 0x0040bbe9: fall-through takes mesh+0x10,
  // JNZ takes mesh+0x14.
  const mesh = markedMesh();
  assert.equal(meshMode1NormalArray(mesh, 0), mesh.normals);
  assert.equal(meshMode1NormalArray(mesh, 1), mesh.rotatedNormals);

  // And the switch is the ONLY difference the value makes: with the two arrays
  // swapped, mode 0's records are mode 1's records, field for field.
  const zero = meshMode1VertexRecords(mesh, 0, meshMode1NormalArray(mesh, 0));
  const one = meshMode1VertexRecords(mesh, 0, meshMode1NormalArray(mesh, 1));
  const swapped = { ...mesh, normals: mesh.rotatedNormals };
  const swappedZero = meshMode1VertexRecords(
    swapped, 0, meshMode1NormalArray(swapped, 0),
  );
  assert.deepEqual([...swappedZero], [...one]);
  // The two do differ where the normals differ, so that is not vacuous.
  assert.notDeepEqual([...zero], [...one]);
  // Only the two parameter fields of each record move.
  for (let record = 0; record < 3; record += 1) {
    for (const field of [0, 1]) {
      assert.equal(zero[record * RECORD_FLOATS + field], one[record * RECORD_FLOATS + field]);
    }
  }

  // MODE 0 IS NOT ASSUMED DEAD. No resolved call site selects it, but section
  // 04's 0x0040292d does not resolve, so the mesh+0x10 branch is implemented.
  assert.equal(evidence.mesh['+0x10'],
    'object-space vertex normals, 3 floats each (mode 0 reads these)');
  assert.equal(evidence.mesh['+0x14'],
    'rotated vertex normals, 3 floats each (mode 1 reads these)');
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the 60-byte block, its four written fields and its reversed fill order', () => {
  assert.deepEqual([...MODE1_RECORD_WINDING], SABOTAGE === 'winding' ? [0, 1, 2] : [0, 2, 1]);
  const mesh = markedMesh();
  const records = meshMode1VertexRecords(mesh, 0, mesh.rotatedNormals);
  assert.equal(records.length, 3 * RECORD_FLOATS, 'three records of 0x14 bytes = 60');

  // Record 0 <- face index 0 (vertex 0), record 1 <- face index TWO (vertex 2),
  // record 2 <- face index ONE (vertex 1). The 0x14 stride is confirmed by the
  // CALLEE's own LEA [EDI+0x14] / LEA [EDI+0x28].
  const expected = [0, 2, 1].map((vertex) => [
    mesh.projectedXY[vertex * 2],
    mesh.projectedXY[vertex * 2 + 1],
    parameter(mesh.rotatedNormals[vertex * 3]),
    parameter(mesh.rotatedNormals[vertex * 3 + 1]),
  ]);
  for (let record = 0; record < 3; record += 1) {
    assert.deepEqual(
      [...records.slice(record * RECORD_FLOATS, record * RECORD_FLOATS + 4)],
      expected[record],
      `record ${record} takes face index ${MODE1_RECORD_WINDING[record]}`,
    );
  }

  // +0x10 is an OUTPUT: FUN_0040d591 writes the outcode there from inside the
  // callee (0x0040d5f5 / 0x0040d5fe / 0x0040d606) and the dispatcher never
  // touches it.
  for (const record of [0, 1, 2]) {
    assert.ok(Number.isNaN(records[record * RECORD_FLOATS + 4]),
      'record +0x10 must be poisoned, not a plausible zero');
  }

  // Normal component 2 is NEVER read: every marked record's third float is NaN
  // and no written field is.
  for (let record = 0; record < 3; record += 1) {
    for (let field = 0; field < 4; field += 1) {
      assert.ok(Number.isFinite(records[record * RECORD_FLOATS + field]),
        `record ${record} field ${field} must not depend on normal component 2`);
    }
  }

  // The two coordinate fields are 32-bit COPIES: MOV dword, so no scale, no
  // offset, no clamp and no integer conversion anywhere in the body.
  const wild = {
    ...mesh,
    faces: Uint32Array.from([0, 0, 0]),
    projectedXY: Float32Array.from([-1e30, 3.5e-20]),
    rotatedNormals: Float32Array.from([0, 0, 0]),
  };
  const copied = meshMode1VertexRecords(wild, 0, wild.rotatedNormals);
  assert.equal(copied[0], wild.projectedXY[0]);
  assert.equal(copied[1], wild.projectedXY[1]);
  assert.ok(copied[0] < -1e29 && copied[1] > 0 && copied[1] < 1e-19,
    'both magnitudes survive: nothing clamps them to the viewport or to zero');

  // The dumped screen coordinates leave the 320x200 viewport (23.6 to 466.3),
  // so nothing here may clamp them: the clipping lives in the callee.
  let offscreen = 0;
  for (let at = 0; at < dumpRecordWords.length; at += DUMP_FIELDS_PER_RECORD) {
    const x = new Float32Array(dumpRecordWords.buffer, at * 4, 1)[0];
    if (x < 0 || x > 320) offscreen += 1;
  }
  assert.ok(offscreen > 0,
    'the real frame puts records outside the viewport; a clamping port is wrong');
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the parameter is (n + 1.0) * 127.0 with exactly one float32 rounding', () => {
  assert.equal(MODE1_NORMAL_BIAS, constantAt('0x0041d1c8'));
  assert.equal(MODE1_NORMAL_SCALE, constantAt('0x0041d360'));

  const pairOf = (component0, component1, normals = null) => {
    const mesh = {
      faces: Uint32Array.from([0, 0, 0]),
      projectedXY: Float32Array.from([0, 0]),
    };
    const array = normals ?? Float32Array.from([component0, component1, NaN]);
    const records = meshMode1VertexRecords(mesh, 0, array);
    return [records[2], records[3]];
  };

  // -1 -> 0, 0 -> 127, +1 -> 254. What that indexes is NOT proven; the pair is
  // a measured f32 pair in [0.0086, 253.996] and nothing more.
  assert.deepEqual(pairOf(-1, 0), [0, 127]);
  assert.deepEqual(pairOf(1, 0.5), [254, Math.fround(190.5)]);
  // NOT clamped, NOT wrapped and NOT converted to an integer: the body contains
  // no float-to-int conversion at all.
  assert.deepEqual(pairOf(-3, 4), [-254, 635]);
  assert.deepEqual(pairOf(0.25, -0.75), [Math.fround(158.75), Math.fround(31.75)]);

  // The BIAS is added before the multiply (FADD ST0,ST2 at 0x0040bc54 then
  // FMUL ST1 at 0x0040bc56), not after: (0.5+1)*127 = 190.5, where 0.5*127 + 1
  // would be 64.5.
  assert.equal(pairOf(0.5, 0)[0], Math.fround(190.5));

  // THE LOAD IS A FLOAT32 BOUNDARY (FLD float ptr), so a plain double array has
  // to be rounded by the port itself. 16777217 is not representable in float32
  // and loads as 16777216, making the exact product 16777217 * 127 =
  // 2130706559, which stores as 2130706560. Keeping the double would give
  // 16777218 * 127 = 2130706686 and store as 2130706688 — a different float32.
  assert.equal(pairOf(0, 0, [16777217, 0, NaN])[0], 2130706560);
  assert.equal(Math.fround(2130706686), 2130706688);

  // THE INTERMEDIATE SUM IS NOT A BOUNDARY. There is no FSTP between the FADD
  // and the FMUL — the bias and the scale sit in ST2/ST1 for the whole loop, so
  // the sum stays on the x87 stack as a 53-bit double (zilog.fpu.cw). This
  // float32 is a witness for which the two chains — one f32 store versus two —
  // differ in the last bit of the stored field.
  const witness = Math.fround(-0.03450200334191322);
  assert.equal(pairOf(witness, 0)[0], Math.fround((witness + 1) * 127));
  assert.equal(pairOf(witness, 0)[0], 122.61824798583984);
  assert.equal(Math.fround(Math.fround(witness + 1) * 127), 122.61824035644531);

  // THERE IS NO ASYMMETRIC x87 OP IN THIS BODY. Both arithmetic sites are
  // symmetric, so no FDIVR/FSUBR/FPATAN handling belongs here — introducing one
  // would be inventing it.
  const arithmetic = evidence.x87.filter(
    (site) => site.instruction.startsWith('FADD') || site.instruction.startsWith('FMUL'),
  );
  assert.equal(arithmetic.length, 2);
  for (const site of evidence.x87) {
    assert.doesNotMatch(site.instruction, /FDIVR|FSUBR|FPATAN|FDIVRP|FSUBRP/,
      `${site.site} would need shared/fp/x87.mjs, and this body has no such op`);
  }
});

// The add and the multiply run at PC = 53-bit double — the control word is
// MEASURED as 0x027F at every site in two runs (zilog.fpu.cw) and no FLDCW
// exists in .text — so the x87 stack IS IEEE-754 binary64 and a JS double with
// one Math.fround at the FSTP dword is the hardware's own arithmetic, not a
// model of something wider. What is left to prove is that the two roundings
// this chain really performs (53 bits at the FMUL, then 24 at the FSTP) never
// differ from rounding the exact product 127*(1+n) to float32 once. This is the
// same expression zilog.mode23 recovered at a different address, so the proof
// is ADOPTED from the header above mode23TextureCoordinate in
// software-renderer.js rather than re-argued — and re-run here by machine
// against THIS body's function: the lattice argument that the hazard band is
// empty, plus a BigInt single-rounding reference over the mantissas that come
// closest to breaking it.
//
// THE CLAIM IS BOUNDED BY THE DOMAIN THIS TEST SWEEPS, and the title says so.
// The adopted lattice argument needs 1 + component to be EXACT in a double,
// which is an argument about the LOW end of the exponent range; it is not
// written for components so large that 1 + component stops being representable,
// and this test asserts its own swept magnitude rather than leaving the reader
// to assume the sweep covers everything a float32 can hold. Above that bound
// this test says NOTHING. (Recorded against the mode-2/3 wording in
// FIXLOOP_LOG.md #30 as a verifier finding; the same wording is adopted here.)
// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the 53-bit double chain matches the exact single rounding over the swept domain', () => {
  const f32 = new Float32Array(1);
  const bits = new Uint32Array(f32.buffer);
  const partsOf = (value) => {
    f32[0] = value;
    const word = bits[0];
    const sign = (word >>> 31) ? -1n : 1n;
    const exponent = (word >>> 23) & 0xff;
    const mantissa = BigInt(word & 0x7fffff);
    if (exponent === 0) return { m: sign * mantissa, e: -149 };
    return { m: sign * (mantissa + 0x800000n), e: exponent - 150 };
  };
  const roundDyadicToFloat32 = (numerator, scale) => {
    if (numerator === 0n) return 0;
    const sign = numerator < 0n ? -1 : 1;
    const magnitude = numerator < 0n ? -numerator : numerator;
    const length = magnitude.toString(2).length;
    let exponent = length - 1 - scale;
    assert.ok(exponent >= -126 && exponent <= 127,
      'the reference is only written for the normal float32 range');
    const shift = length - 24;
    let quantised;
    if (shift <= 0) {
      quantised = magnitude << BigInt(-shift);
    } else {
      const big = BigInt(shift);
      quantised = magnitude >> big;
      const remainder = magnitude - (quantised << big);
      const half = 1n << (big - 1n);
      if (remainder > half || (remainder === half && (quantised & 1n) === 1n)) quantised += 1n;
      if (quantised === 1n << 24n) { quantised >>= 1n; exponent += 1; }
    }
    return sign * Number(quantised) * (2 ** (exponent - 23));
  };
  // The exact value of 127 * (1 + component), rounded to float32 exactly once.
  const reference = (component) => {
    const { m, e } = partsOf(component);
    const scale = e < 0 ? -e : 0;
    const numerator = ((1n << BigInt(scale)) + (m << BigInt(scale + (e < 0 ? e : 0))))
      * 127n * (e > 0 ? 1n << BigInt(e) : 1n);
    return roundDyadicToFloat32(numerator, scale);
  };
  // The port's value, taken through the shipped record builder so the test
  // cannot drift from the expression that is actually deployed.
  const port = (component) => meshMode1VertexRecords(
    { faces: Uint32Array.from([0, 0, 0]), projectedXY: Float32Array.from([0, 0]) },
    0,
    Float32Array.from([component, component, NaN]),
  )[2];

  // The lattice argument: a disagreement needs |127m - j*2^(29+q)| <= 2^q for
  // odd j in {+-1,+-3} and q = -(e+24) in [0,5]. Because 2^7 = 1 (mod 127)
  // every residue is further than 2^q from a multiple of 127.
  for (let q = 0; q <= 5; q += 1) {
    for (const j of [1n, -1n, 3n, -3n]) {
      const target = j * (1n << BigInt(29 + q));
      const nearest = (target % 127n + 127n) % 127n;
      const distance = Number(nearest < 64n ? nearest : 127n - nearest);
      assert.ok(distance > 2 ** q,
        `q=${q} j=${j}: a float32 mantissa could land ${distance} from a midpoint`);
    }
  }

  const samples = [];
  for (let e = -29; e <= -24; e += 1) {
    const q = -(e + 24);
    for (const j of [1n, -1n, 3n, -3n]) {
      const target = j * (1n << BigInt(29 + q));
      const centre = Number(target / 127n);
      for (let delta = -2; delta <= 2; delta += 1) {
        const m = Math.abs(centre + delta);
        if (m < 2 ** 23 || m >= 2 ** 24) continue;
        samples.push(m * 2 ** (e - 23), -m * 2 ** (e - 23));
      }
    }
  }
  assert.ok(samples.length >= 24, 'the adversarial set must not be empty');
  for (let e = -149; e <= 3; e += 1) samples.push(2 ** e, -(2 ** e), 1.5 * 2 ** e);
  samples.push(0, 1, -1, 0.5, -0.5, 2 ** -24, 1 - 2 ** -24, -1 + 2 ** -24);
  // Plus every distinct rotated normal component the real frame actually fed
  // the body, so the sample is not only synthetic.
  for (let at = 0; at < dumpNormalsRotated.length; at += 1) samples.push(dumpNormalsRotated[at]);
  let seed = 0x1badb002;
  for (let at = 0; at < 20000; at += 1) {
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5; seed >>>= 0;
    samples.push(Math.fround((seed / 0x80000000 - 1) * 2));
  }

  // The bound, MEASURED off the sample set rather than asserted about it, so
  // that extending the sweep past the domain the lattice argument covers trips
  // here instead of silently widening the title's claim. 2^53 is where a double
  // stops holding 1 + component exactly, which is the step the argument rests
  // on; the real frame's own 6,699 rotated components are inside this set, so
  // the executable's actual domain is inside the bound too.
  let sweptMagnitude = 0;
  for (const component of samples) {
    const magnitude = Math.abs(Math.fround(component));
    if (magnitude > sweptMagnitude) sweptMagnitude = magnitude;
  }
  assert.ok(sweptMagnitude < 2 ** 53,
    `the sweep reached |component| = ${sweptMagnitude}, at or past 2**53, where`
    + ' 1 + component is no longer exact in a double and the adopted argument'
    + ' does not reach');

  let checked = 0;
  for (const component of samples) {
    const value = Math.fround(component);
    const expected = reference(value);
    const measured = port(value);
    // Bit for bit. Object.is so a sign of zero cannot pass as the other.
    assert.ok(Object.is(measured, expected),
      `component ${value}: port ${measured} vs single-rounding reference ${expected}`);
    checked += 1;
  }
  assert.ok(checked > 20000, `only ${checked} components compared`);
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the submode picks the callee, and only submode 0 reaches a rasteriser', () => {
  // CMP [EBP+0x8],0x0 at 0x0040bc32 and CMP at 0x0040bcd1, with JNZ 0x0040bcf1
  // at 0x0040bcf1 for everything else.
  assert.equal(MODE1_RASTERIZERS.submode0, 0x0040d5dc);
  assert.equal(MODE1_RASTERIZERS.submode1, 0x0040dfa3);
  // 0x0040dfa3 IS A LONE RET, one byte, and 0x0040dfa4 is a DIFFERENT function.
  // Routing submode 1 there would put a second rasteriser into the port that
  // the executable never runs.
  assert.notEqual(MODE1_RASTERIZERS.submode1, 0x0040dfa4);
  assert.equal(evidence.raster.submode1.callee.bytes, 1);
  assert.equal(evidence.raster.submode1.callee.arity, 0);
  assert.equal(evidence.raster.submode1.pe['0x0040dfa3'], '0xc3 RET');
  assert.equal(evidence.raster.submode1.pe['0x0040dfa4'], '0x55 PUSH EBP');

  const base = () => {
    const mesh = markedMesh();
    mesh.visibleFaces = Uint32Array.from([0, 0]);
    mesh.visibleCount = 2;
    return mesh;
  };

  const zero = meshMode1RasterCalls({
    mesh: base(), mode: 1, rasterArg: 0x99, submode: 0,
  });
  assert.equal(zero.length, 2);
  for (const call of zero) assert.equal(call.callee, 0x0040d5dc);

  // Submode 1 issues the call the executable issues — into a RET, so it draws
  // nothing — with NO arguments.
  const one = meshMode1RasterCalls({
    mesh: base(), mode: 1, rasterArg: 0x99, submode: 1,
  });
  assert.equal(one.length, 2);
  for (const call of one) {
    assert.equal(call.callee, 0x0040dfa3);
    assert.deepEqual(call.args, [], 'arity 0: a lone RET reads no frame');
  }

  // ANY OTHER VALUE builds every record and issues NO CALL AT ALL.
  for (const submode of [2, 3, 4, 5, -1, 0x7fffffff]) {
    assert.deepEqual(
      meshMode1RasterCalls({ mesh: base(), mode: 1, rasterArg: 0x99, submode }),
      [], `submode ${submode} falls through the JNZ at 0x0040bcf1`,
    );
  }
  assert.equal(evidence.raster.submodeOther, 'no call is issued at all');

  // "Builds every record" is not decorative: the records are written BEFORE the
  // submode test, so a NULL normal array is still dereferenced when no call
  // will be issued. A port that skipped the body for an unknown submode would
  // pass silently here.
  const nullNormals = { ...base(), rotatedNormals: null };
  assert.throws(
    () => meshMode1RasterCalls({
      mesh: nullNormals, mode: 1, rasterArg: 0, submode: 7,
    }),
    /normal array is NULL/,
  );

  // The submode is MEASURED 0 on exactly ONE frame (order 23, row 8), so the
  // port reads descriptor+0x20 and honours all three branches rather than
  // hard-coding it.
  assert.equal(DUMP.submode, 0);
  assert.equal(evidence.unresolved.find(
    (item) => item.what.includes('[descriptor+0x20]'),
  ).status, 'HYPOTHESIS');
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: a non-positive visible count writes no record, but the preamble still runs', () => {
  // TEST EAX,EAX at 0x0040bc11 / JLE 0x0040bd01 at 0x0040bc16. The normal
  // pointer is loaded before the test and never dereferenced, which is why the
  // NULLs below are not an error.
  const mesh = {
    faces: Uint32Array.from([0, 1, 2]),
    projectedXY: Float32Array.from([0, 0, 1, 0, 0, 1]),
    normals: null,
    rotatedNormals: null,
    visibleFaces: Uint32Array.from([0]),
    visibleCount: 0,
  };
  assert.deepEqual(meshMode1RasterCalls({
    mesh, mode: 1, rasterArg: 0, submode: 0,
  }), []);
  mesh.visibleCount = -3;
  assert.deepEqual(meshMode1RasterCalls({
    mesh, mode: 0, rasterArg: 0, submode: 0,
  }), []);

  // The two preamble calls are at 0x0040bbdb and 0x0040bbe2, BEFORE the count
  // test at 0x0040bc11, so they run even when nothing is drawn: a port that
  // moved the test in front of them would leave mesh+0x4c and mesh+0x2c stale.
  const backfacing = {
    vertexCount: 3,
    faceCount: 1,
    faces: Uint32Array.from([0, 1, 2]),
    transformedXYZ: Float32Array.from([0, 0, 1, 0, 0, 2, 0, 0, 3]),
    projectedXY: Float32Array.from([0, 0, 0, 10, 10, 0]),
    normals: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
    rotatedNormals: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
    faceAreas: Int32Array.from([-999]),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 7,
  };
  const calls = drawMeshMode1({
    mesh: backfacing, mode: 1, rasterArg: 0, submode: 0,
  });
  assert.deepEqual(calls, []);
  assert.equal(backfacing.faceAreas[0], 100, 'FUN_0040b23b rebuilt mesh+0x4c');
  assert.equal(backfacing.visibleCount, 0,
    'FUN_0040b364 published mesh+0x2c; the stale 7 must not survive');
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the call is FUN_0040d5dc(&record0, descriptor+0x14), cdecl, one per visible face', () => {
  const mesh = markedMesh();
  mesh.visibleFaces = Uint32Array.from([0, 0, 0]);
  mesh.visibleCount = 3;
  const rasterArg = { theWordAtDescriptorPlus0x14: true };
  let modeReads = 0;
  let rasterArgReads = 0;
  let submodeReads = 0;
  const descriptor = {
    mesh,
    get mode() { modeReads += 1; return 1; },
    get rasterArg() { rasterArgReads += 1; return rasterArg; },
    get submode() { submodeReads += 1; return 0; },
  };
  const calls = meshMode1RasterCalls(descriptor);

  assert.equal(calls.length, 3, 'one call per entry of mesh+0x28');
  assert.equal(calls.length, DUMP.callCount / DUMP.visibleCount * 3,
    'and the real frame measures 1802 calls for 1802 visible faces');
  for (const call of calls) {
    assert.equal(call.callee, MODE1_RASTERIZERS.submode0);
    assert.equal(call.callee, 0x0040d5dc);
    // ARGUMENT ORDER: the record base first (LEA/PUSH at 0x0040bcc3), the
    // descriptor word second — even though it is the earlier PUSH (0x0040bcbb).
    // Two arguments, popped by the two POP ECX at 0x0040bcef/0x0040bcf0.
    assert.equal(call.args.length, 2);
    assert.ok(call.args[0] instanceof Float32Array);
    assert.equal(call.args[0].length, 3 * RECORD_FLOATS);
    assert.equal(call.args[1], rasterArg, 'forwarded VERBATIM, and never named');
  }
  // Each block is its own storage: the native rebuilds the frame slot per face
  // and the callee writes the outcode into it.
  assert.notEqual(calls[0].args[0], calls[1].args[0]);

  // The mode is read once (0x0040bbe9) and the other two out of frame slots
  // (EBP-0x14 for the pushed word, EBP+0x8 for the submode), so neither can
  // change between elements.
  assert.equal(modeReads, 1);
  assert.equal(rasterArgReads, 1);
  assert.equal(submodeReads, 1);

  // The body draws nothing: it hands back call descriptors, FUN_0040d5dc has no
  // evidence record, and no framebuffer is an argument anywhere.
  assert.equal(typeof calls[0].callee, 'number');
  assert.equal(evidence.raster.submode0.callee.arity, 2);
  assert.deepEqual(evidence.raster.submode0.args, ['FRAME-0x58', 'R.rasterArg']);
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the cull and the unstable sort belong to zilog.mode4, reached through zilog.mode23, and fix the emitted order', () => {
  // This body re-derives neither. The two preamble callees are the same machine
  // code modes 2/3/4 use, so a zero area is REJECTED and equal depth keys come
  // out of the Hoare partition reversed — which decides the overdraw order the
  // unrecovered rasteriser would see.
  const square = () => ({
    vertexCount: 4,
    faceCount: 2,
    faces: Uint32Array.from([0, 1, 2, 0, 2, 1]),
    transformedXYZ: Float32Array.from([0, 0, 1, 1, 0, 2, 0, 1, 3, 1, 1, 4]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10, 10, 10]),
    normals: Float32Array.from(new Array(12).fill(0)),
    rotatedNormals: Float32Array.from(new Array(12).fill(0)),
    faceAreas: new Int32Array(2),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  });
  const mesh = square();
  const calls = drawMeshMode1({ mesh, mode: 1, rasterArg: 0, submode: 0 });
  assert.deepEqual([...mesh.faceAreas], [-100, 100]);
  assert.equal(mesh.visibleCount, 1, 'only the strictly negative face survives');
  assert.equal(calls.length, 1);

  // Three faces with EQUAL keys: the unstable partition reverses them, and the
  // emitted SEQUENCE follows — asserted as the tuple sequence, not as a count.
  const equal = {
    vertexCount: 3,
    faceCount: 3,
    faces: Uint32Array.from([0, 1, 2, 1, 2, 0, 2, 0, 1]),
    transformedXYZ: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10]),
    normals: Float32Array.from(new Array(9).fill(0)),
    rotatedNormals: Float32Array.from(new Array(9).fill(0)),
    faceAreas: new Int32Array(3),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  const emitted = drawMeshMode1({ mesh: equal, mode: 1, rasterArg: 0, submode: 0 });
  assert.deepEqual([...equal.visibleFaces], [2, 1, 0],
    'equal keys come out of the Hoare partition reversed; a library sort leaves 0,1,2');
  // face 2 is (2,0,1) so its record 0 is vertex 2 -> x 0; face 1 is (1,2,0) ->
  // vertex 1 -> x 10; face 0 is (0,1,2) -> vertex 0 -> x 0.
  assert.deepEqual(emitted.map((call) => call.args[0][0]), [0, 10, 0]);

  assert.equal(evidence.unresolved.find(
    (item) => item.what.includes('the cull and sort'),
  ).status, 'PROVEN ELSEWHERE');
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the port reproduces every argument field the executable wrote, and refutes both rivals', () => {
  assert.equal(DUMP.mode, 1);
  assert.equal(DUMP.recordStride, 0x14);
  assert.equal(DUMP.visibleCount, 1802);
  assert.equal(DUMP.callCount, DUMP.visibleCount, '1802 calls for 1802 visible faces');
  assert.equal(DUMP.overflow, 0, 'the capture is complete, not truncated');
  assert.equal(dumpRecordWords.length,
    DUMP.callCount * 3 * DUMP_FIELDS_PER_RECORD, 21624);

  const mesh = {
    vertexCount: DUMP.vertexCount,
    faceCount: DUMP.faceCount,
    faces: dumpFaces,
    projectedXY: dumpProjectedXY,
    normals: dumpNormalsObject,
    rotatedNormals: dumpNormalsRotated,
    visibleFaces: dumpVisible,
    visibleCount: DUMP.visibleCount,
  };
  // The dumped visible list is used as the ORDER (its cull and sort belong to
  // zilog.mode23, which this record depends on rather than re-deriving).
  const emitted = meshMode1RasterCalls({
    mesh, mode: DUMP.mode, rasterArg: 0, submode: DUMP.submode,
  });
  assert.equal(emitted.length, DUMP.callCount);

  // BIT PATTERNS, not epsilons: the 16 written bytes of each 20-byte record,
  // compared as u32 words against what the executable pushed.
  const mismatchesFor = (calls) => {
    let mismatched = 0;
    for (let call = 0; call < calls.length; call += 1) {
      const words = new Uint32Array(calls[call].args[0].buffer);
      for (let record = 0; record < 3; record += 1) {
        for (let field = 0; field < DUMP_FIELDS_PER_RECORD; field += 1) {
          const expected = dumpRecordWords[
            (call * 3 + record) * DUMP_FIELDS_PER_RECORD + field];
          if (words[record * RECORD_FLOATS + field] !== expected) mismatched += 1;
        }
      }
    }
    return mismatched;
  };
  assert.equal(mismatchesFor(emitted), 0,
    'all 21624 f32 fields of a real section-05 frame, bit for bit');

  // THE TWO RIVAL READINGS ARE REFUTED BY THE SAME FRAME, so a port that
  // regressed to either would fail here rather than pass quietly. Both are
  // recomputed against the dump instead of being restated from the extractor.
  const rival = (winding, normals) => {
    let mismatched = 0;
    for (let call = 0; call < DUMP.callCount; call += 1) {
      const face = dumpVisible[call] * 3;
      for (let record = 0; record < 3; record += 1) {
        const vertex = dumpFaces[face + winding[record]];
        const fields = [
          dumpProjectedXY[vertex * 2],
          dumpProjectedXY[vertex * 2 + 1],
          parameter(normals[vertex * 3]),
          parameter(normals[vertex * 3 + 1]),
        ];
        const scratch = Float32Array.from(fields);
        const words = new Uint32Array(scratch.buffer);
        for (let field = 0; field < DUMP_FIELDS_PER_RECORD; field += 1) {
          const expected = dumpRecordWords[
            (call * 3 + record) * DUMP_FIELDS_PER_RECORD + field];
          if (words[field] !== expected) mismatched += 1;
        }
      }
    }
    return mismatched;
  };
  assert.equal(rival([0, 1, 2], dumpNormalsRotated), 14416,
    'the natural face order misses 14416 fields');
  assert.equal(rival([0, 2, 1], dumpNormalsObject), 10812,
    'the object-space normals miss 10812 fields');
  assert.equal(rival([0, 2, 1], dumpNormalsRotated), 0,
    'and the claimed reading is the one that matches');
  assert.equal(evidence.runtime.mismatchedAsClaimed, 0);
  assert.deepEqual(evidence.runtime.mismatchedIfRivalReading, {
    'face order i0,i1,i2': 14416,
    'object-space normals': 10812,
  });
});

// EVIDENCE-TEST: zilog.mode1 [PROVEN]
test('Zilog mode 1: the implementation agrees with the extracted body record', () => {
  assert.deepEqual(evidence.function.body, ['0x0040bbd9', '0x0040bd05']);
  assert.equal(evidence.function.modeField, '[descriptor+0x1c]');
  assert.equal(evidence.function.submodeField, '[descriptor+0x20]');
  assert.equal(evidence.record.stride, '0x14');
  assert.equal(evidence.record.count, 3);
  assert.deepEqual(evidence.record.fillOrder, ['i0', 'i2', 'i1']);
  assert.equal(evidence.record.normalArray, 'M.normalsRotated');
  assert.equal(evidence.record.unwrittenField,
    '+0x10, written by FUN_0040d591 through the callee');
  // The 0x14 stride is the CALLEE's, not ours.
  assert.equal(evidence.record.strideConfirmedByCallee, 'LEA EBX,[EDI + 0x14]');

  // The two preamble calls, in order, both arity 1 with the mesh.
  assert.deepEqual(evidence.preamble.map((call) => [call.site, call.name, call.arity]),
    [['0x0040bbdb', 'FUN_0040b23b', 1], ['0x0040bbe2', 'FUN_0040b364', 1]]);

  // Exactly two f32 boundaries per vertex, and the coordinates are bit copies.
  for (const slot of evidence.record.slots) {
    const byOffset = Object.fromEntries(slot.fields.map((f) => [f.offset, f.store]));
    assert.equal(byOffset['+0x0'], 'MOV dword (bit copy)');
    assert.equal(byOffset['+0x4'], 'MOV dword (bit copy)');
    assert.equal(byOffset['+0x8'], 'FSTP dword (rounded to f32)');
    assert.equal(byOffset['+0xc'], 'FSTP dword (rounded to f32)');
    assert.equal(slot.fields.length, DUMP_FIELDS_PER_RECORD,
      '+0x10 is absent because the dispatcher never writes it');
  }
  // The record order the frame offsets give: EBP-0x58 <- i0, EBP-0x44 <- i2,
  // EBP-0x30 <- i1.
  assert.deepEqual(evidence.record.slots.map((slot) => slot.base),
    ['EBP-0x58', 'EBP-0x44', 'EBP-0x30']);
  assert.deepEqual(evidence.record.slots.map(
    (slot) => slot.fields[0].value.replace(/^\*\(M\.projected\+8\*/, '').replace(/\)$/, ''),
  ), ['i0', 'i2', 'i1']);

  // zilog.mode23 lands on the same two constants and the same reversed order
  // from a different address range, and differs exactly where the bodies do.
  const cross = evidence.crossReferences['mode23-evidence.json'];
  assert.deepEqual(cross.agreesAbout.fillOrder, ['i0', 'i2', 'i1']);
  assert.deepEqual(cross.agreesAbout.constants, ['0x0041d1c8 = 1', '0x0041d360 = 127']);
  assert.deepEqual(cross.differsAbout.slotStride, [20, 28]);
  assert.deepEqual(cross.differsAbout.rasteriser, ['0x0040d5dc', 'FUN_0040db5c']);

  // NOTHING HERE DRAWS. The day this list stops naming FUN_0040d5dc as UNKNOWN
  // is the day the STOP in MODE1_OBLIGATION.md is liftable.
  const raster = evidence.unresolved.find((item) => item.what.startsWith('what FUN_0040d5dc'));
  assert.equal(raster.status, 'UNKNOWN');
  assert.equal(evidence.unresolved.find(
    (item) => item.what.includes('clipping'),
  ).status, 'OBSERVED');
});
