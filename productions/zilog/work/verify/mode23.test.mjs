import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  MODE23_RASTERIZER, MODE23_SLOT_WINDING, MODE23_TEXCOORD_ADDEND,
  MODE23_TEXCOORD_SCALE,
  drawMeshMode2, meshMode23AttributeArray, meshMode23RasterCalls,
  meshMode23VertexBlock,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mode23-evidence.json', import.meta.url),
)));

// ZILOG_MODE23_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   swap — expect the block in the mesh's STORED winding [0, 1, 2], which is
//          what reading the interleaved stores top-to-bottom gives and which
//          flips the sign FUN_0040b23b culled on for every triangle.
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.
const SABOTAGE = process.env.ZILOG_MODE23_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'swap']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// THERE IS NO RUNTIME DUMP FOR THIS BODY, deliberately: mode23-evidence.json's
// `unresolved` names the two probes that would produce one (a code-patching
// hook inside the image for the (block, texture) tuples, and dump-mode23.sh for
// k_1.mob's arrays), and neither exists yet. So every oracle below is a
// micro-oracle over synthetic input whose expected values are hand-derived from
// the instruction stream the extractor asserts, plus the modelling invariants
// no dump could state.
const SLOT_FLOATS = 7;
const constantAt = (address) => {
  const entry = evidence.constants.find((item) => item.address === address);
  assert.ok(entry, `mode23-evidence.json has no constant at ${address}`);
  return entry.value;
};

// A mesh whose every vertex carries a recognisable tuple, so a mis-slotted or
// mis-strided read is visible in the value rather than only in a count.
const markedMesh = (faces = [0, 1, 2]) => ({
  vertexCount: 3,
  faceCount: 1,
  faces: Uint32Array.from(faces),
  //                 x      y
  projectedXY: Float32Array.from([10, 110, 11, 111, 12, 112]),
  //             u    v
  planarUV: Float32Array.from([20, 120, 21, 121, 22, 122]),
  // Component 2 of every attribute record is poisoned: the body never reads it
  // (only v*12+0 and v*12+4 are loaded), so a port that does produces NaN.
  normals: Float32Array.from([0, 1, NaN, 0.5, -0.5, NaN, -1, 0.25, NaN]),
  rotatedNormals: Float32Array.from([1, 0, NaN, -0.5, 0.5, NaN, 0.25, -1, NaN]),
  visibleFaces: Uint32Array.from([0]),
  visibleCount: 1,
});

const texCoord = (attribute) => Math.fround((Math.fround(attribute) + 1) * 127);

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the mode value selects the attribute array and nothing else', () => {
  // CMP dword ptr [ESI+0x1c],0x2 at 0x0040baa9, JNZ 0x0040bac2 at 0x0040babb:
  // value 2 takes mesh+0x10, EVERY other value takes mesh+0x14.
  const mesh = markedMesh();
  assert.equal(meshMode23AttributeArray(mesh, 2), mesh.normals);
  for (const mode of [3, 0, 1, 4, 5, 6, 7, 8, 9, -1, 0x7fffffff]) {
    assert.equal(meshMode23AttributeArray(mesh, mode), mesh.rotatedNormals,
      `mode ${mode} must fall through the JNZ to mesh+0x14`);
  }

  // And the switch is the ONLY difference the value makes: with the two arrays
  // swapped, mode 3's block is mode 2's block, field for field.
  const two = meshMode23VertexBlock(mesh, 0, meshMode23AttributeArray(mesh, 2));
  const three = meshMode23VertexBlock(mesh, 0, meshMode23AttributeArray(mesh, 3));
  const swapped = { ...mesh, normals: mesh.rotatedNormals };
  const swappedTwo = meshMode23VertexBlock(
    swapped, 0, meshMode23AttributeArray(swapped, 2),
  );
  assert.deepEqual([...swappedTwo], [...three]);
  // The two do differ where the attributes differ, so the assertion above is
  // not vacuous.
  assert.notDeepEqual([...two], [...three]);
  // Only the two texture coordinates of each slot move.
  for (let slot = 0; slot < 3; slot += 1) {
    for (const field of [0, 1, 4, 5]) {
      assert.equal(two[slot * SLOT_FLOATS + field], three[slot * SLOT_FLOATS + field]);
    }
  }
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the 84-byte block, its field order and its permuted winding', () => {
  const EXPECTED_WINDING = SABOTAGE === 'swap' ? [0, 1, 2] : [0, 2, 1];
  assert.deepEqual([...MODE23_SLOT_WINDING], EXPECTED_WINDING);
  const mesh = markedMesh();
  const block = meshMode23VertexBlock(mesh, 0, mesh.normals);
  assert.equal(block.length, 3 * SLOT_FLOATS, 'three slots of 0x1c bytes = 84');

  // Slot 0 <- face index 0 (vertex 0), slot 1 <- face index TWO (vertex 2),
  // slot 2 <- face index ONE (vertex 1). Emitting the stored winding flips the
  // sign FUN_0040db5c's own cross product sees for every triangle.
  const expected = EXPECTED_WINDING.map((vertex) => [
    mesh.projectedXY[vertex * 2],
    mesh.projectedXY[vertex * 2 + 1],
    texCoord(mesh.normals[vertex * 3]),
    texCoord(mesh.normals[vertex * 3 + 1]),
    mesh.planarUV[vertex * 2],
    mesh.planarUV[vertex * 2 + 1],
  ]);
  for (let slot = 0; slot < 3; slot += 1) {
    assert.deepEqual(
      [...block.slice(slot * SLOT_FLOATS, slot * SLOT_FLOATS + 6)],
      expected[slot],
      `slot ${slot} takes face index ${MODE23_SLOT_WINDING[slot]}`,
    );
  }

  // +0x18 is an OUTPUT: FUN_0040d591 writes the outcode there from inside the
  // callee and the dispatcher never touches it.
  for (const slot of [0, 1, 2]) {
    assert.ok(Number.isNaN(block[slot * SLOT_FLOATS + 6]),
      'slot +0x18 must be poisoned, not a plausible zero');
  }

  // Attribute component 2 is NEVER read: every record's third float is NaN and
  // no field of the block is.
  for (let slot = 0; slot < 3; slot += 1) {
    for (let field = 0; field < 6; field += 1) {
      assert.ok(Number.isFinite(block[slot * SLOT_FLOATS + field]),
        `slot ${slot} field ${field} must not depend on attribute component 2`);
    }
  }

  // The four coordinate fields are 32-bit COPIES: no scale, no offset, no
  // clamp, no integer conversion anywhere in the body.
  const wild = {
    ...mesh,
    faces: Uint32Array.from([0, 0, 0]),
    projectedXY: Float32Array.from([-1e30, 3.5e-20]),
    planarUV: Float32Array.from([1e30, -0.5]),
    normals: Float32Array.from([0, 0, 0]),
  };
  const copied = meshMode23VertexBlock(wild, 0, wild.normals);
  assert.equal(copied[0], wild.projectedXY[0]);
  assert.equal(copied[1], wild.projectedXY[1]);
  assert.equal(copied[4], wild.planarUV[0]);
  assert.equal(copied[5], wild.planarUV[1]);
  assert.equal(copied[5], -0.5, 'and the magnitudes above are the stored words');
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the texture coordinate is (n + 1.0) * 127.0 with one float32 rounding', () => {
  assert.equal(MODE23_TEXCOORD_ADDEND, constantAt('0x0041d1c8'));
  assert.equal(MODE23_TEXCOORD_SCALE, constantAt('0x0041d360'));

  const coordOf = (attribute0, attribute1, normals = null) => {
    const mesh = {
      faces: Uint32Array.from([0, 0, 0]),
      projectedXY: Float32Array.from([0, 0]),
      planarUV: Float32Array.from([0, 0]),
      normals: normals ?? Float32Array.from([attribute0, attribute1, NaN]),
    };
    const block = meshMode23VertexBlock(mesh, 0, mesh.normals);
    return [block[2], block[3]];
  };

  // The map is a unit normal component into a 256-wide texture axis: -1 -> 0,
  // 0 -> 127, +1 -> 254.
  assert.deepEqual(coordOf(-1, 0), [0, 127]);
  assert.deepEqual(coordOf(1, 0.5), [254, Math.fround(190.5)]);
  // NOT clamped, NOT wrapped and NOT converted to an integer: the body contains
  // no _ftol at all, so an out-of-range attribute leaves the range and a
  // fractional one keeps its fraction.
  assert.deepEqual(coordOf(-3, 4), [-254, 635]);
  assert.deepEqual(coordOf(0.25, -0.75), [Math.fround(158.75), Math.fround(31.75)]);

  // The ADDEND is added before the multiply, not after: (0.5+1)*127 = 190.5,
  // where 0.5*127 + 1 would be 64.5.
  assert.equal(coordOf(0.5, 0)[0], Math.fround(190.5));

  // THE LOAD IS A FLOAT32 BOUNDARY (FLD float ptr at 0x0040bb0d and its five
  // siblings), so a plain double array has to be rounded by the port itself.
  // 16777217 is not representable in float32 and loads as 16777216, making the
  // exact product 16777217 * 127 = 2130706559, which stores as 2130706560.
  // Keeping the double would give 16777218 * 127 = 2130706686 and store as
  // 2130706688 — a different float32.
  assert.equal(coordOf(0, 0, [16777217, 0, NaN])[0], 2130706560);
  assert.equal(Math.fround(2130706686), 2130706688);

  // THE INTERMEDIATE SUM IS NOT A BOUNDARY. There is no FSTP between the
  // FADD ST0,ST2 and the FMUL ST0,ST1: the sum stays on the x87 stack as a
  // 53-bit double (zilog.fpu.cw), so rounding it to float32 is wrong. This
  // attribute is a float32 for which the two chains — one f32 store versus two
  // — disagree in the last bit of the stored coordinate.
  const witness = Math.fround(-0.03450200334191322);
  assert.equal(coordOf(witness, 0)[0], Math.fround((witness + 1) * 127));
  assert.equal(coordOf(witness, 0)[0], 122.61824798583984);
  assert.equal(Math.fround(Math.fround(witness + 1) * 127), 122.61824035644531);
});

// The add and the multiply run at PC = 53-bit double — the control word is
// MEASURED as 0x027F at every site in two runs (zilog.fpu.cw) and no FLDCW
// exists in .text — so the x87 stack IS IEEE-754 binary64 and a JS double with
// one Math.fround at the FSTP dword is the hardware's own arithmetic, not a
// model of something wider. What is left to prove is that the two roundings
// this chain really performs (53 bits at the FMUL, then 24 at the FSTP) never
// differ from rounding the exact product 127*(1+attr) to float32 once. This
// test re-runs both halves of that proof by machine: the lattice argument that
// the hazard band is empty, and a BigInt single-rounding reference over the
// mantissas that come closest to breaking it.
// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the 53-bit double chain matches the exact single rounding', () => {
  // --- the reference: one rounding, computed exactly ------------------------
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
  // Round the dyadic rational numerator * 2^-scale to float32, nearest-even.
  const roundDyadicToFloat32 = (numerator, scale) => {
    if (numerator === 0n) return 0;
    const sign = numerator < 0n ? -1 : 1;
    let magnitude = numerator < 0n ? -numerator : numerator;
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
  // The exact value of 127 * (1 + attribute), rounded to float32 exactly once.
  const reference = (attribute) => {
    const { m, e } = partsOf(attribute);
    const scale = e < 0 ? -e : 0;
    const numerator = ((1n << BigInt(scale)) + (m << BigInt(scale + (e < 0 ? e : 0))))
      * 127n * (e > 0 ? 1n << BigInt(e) : 1n);
    // e > 0 was folded into the numerator above; for e <= 0 the shift is exact.
    return roundDyadicToFloat32(numerator, scale);
  };
  // The port's value, taken through the real block builder so the test cannot
  // drift from the shipped expression.
  const port = (attribute) => {
    const mesh = {
      faces: Uint32Array.from([0, 0, 0]),
      projectedXY: Float32Array.from([0, 0]),
      planarUV: Float32Array.from([0, 0]),
      normals: Float32Array.from([attribute, attribute, NaN]),
    };
    return meshMode23VertexBlock(mesh, 0, mesh.normals)[2];
  };

  // --- the lattice argument -------------------------------------------------
  // A double-model disagreement needs |127m - j*2^(29+q)| <= 2^q for odd j in
  // {+-1,+-3} and q = -(e+24) in [0,5]. Because 2^7 = 1 (mod 127) every residue
  // is further than 2^q from a multiple of 127, so no float32 mantissa exists.
  for (let q = 0; q <= 5; q += 1) {
    for (const j of [1n, -1n, 3n, -3n]) {
      const target = j * (1n << BigInt(29 + q));
      const nearest = (target % 127n + 127n) % 127n;
      const distance = Number(nearest < 64n ? nearest : 127n - nearest);
      assert.ok(distance > 2 ** q,
        `q=${q} j=${j}: a float32 mantissa could put the product ${distance} `
        + `away from a midpoint, within the ${2 ** q} the double rounding can move it`);
    }
  }

  // --- the adversarial mantissas, and a broad sample ------------------------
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
  // Every exponent from the tiny end to well past 1.0, plus the endpoints of
  // the unit range the environment map is actually fed.
  for (let e = -149; e <= 3; e += 1) samples.push(2 ** e, -(2 ** e), 1.5 * 2 ** e);
  samples.push(0, 1, -1, 0.5, -0.5, 2 ** -24, 1 - 2 ** -24, -1 + 2 ** -24);
  // A deterministic pseudo-random sweep over [-2,2] (xorshift32, so the sample
  // is a property of this file and not of the run).
  let seed = 0x1badb002;
  for (let at = 0; at < 20000; at += 1) {
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5; seed >>>= 0;
    samples.push(Math.fround((seed / 0x80000000 - 1) * 2));
  }

  let checked = 0;
  for (const attribute of samples) {
    const value = Math.fround(attribute);
    const expected = reference(value);
    const measured = port(value);
    // Bit for bit. Object.is so a sign of zero cannot pass as the other.
    assert.ok(Object.is(measured, expected),
      `attribute ${value}: port ${measured} vs single-rounding reference ${expected}`);
    checked += 1;
  }
  assert.ok(checked > 20000, `only ${checked} attributes compared`);
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the cull keeps strictly negative areas and rejects zero', () => {
  // Two triangles over the projected square; face 0 is wound so its signed area
  // is negative and face 1 so it is positive. FUN_0040b364's JGE at 0x0040b3da
  // skips everything that is not strictly negative.
  const square = () => ({
    vertexCount: 4,
    faceCount: 2,
    faces: Uint32Array.from([0, 1, 2, 0, 2, 1]),
    transformedXYZ: Float32Array.from([0, 0, 1, 1, 0, 2, 0, 1, 3, 1, 1, 4]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10, 10, 10]),
    planarUV: Float32Array.from([0, 0, 320, 0, 0, 200, 320, 200]),
    normals: Float32Array.from([0, 0, 0, 0.25, 0.5, 0, -0.25, -0.5, 0, 1, -1, 0]),
    rotatedNormals: Float32Array.from(new Array(12).fill(0)),
    faceAreas: new Int32Array(2),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  });
  const mesh = square();
  const calls = drawMeshMode2({ mesh, mode: 2, texture: 0x1234 });
  assert.deepEqual([...mesh.faceAreas], [-100, 100]);
  assert.equal(mesh.visibleCount, 1, 'only the strictly negative face survives');
  assert.equal(mesh.visibleFaces[0], 0);
  assert.equal(calls.length, 1);

  // A DEGENERATE face has area exactly 0 and is REJECTED, not kept: the
  // comparison is JGE and _ftol truncates toward zero, so a -0.5 area truncates
  // to 0 and loses its face where a floor would have kept it.
  const flat = square();
  flat.projectedXY = Float32Array.from([0, 0, 1, 0, 0, 0.5, 10, 10]);
  assert.deepEqual(drawMeshMode2({ mesh: flat, mode: 2, texture: 0 }), []);
  assert.deepEqual([...flat.faceAreas], [0, 0]);
  assert.equal(flat.visibleCount, 0);
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the unstable depth sort fixes the emitted face order', () => {
  // Three faces with EQUAL depth keys, which is common because the key is an
  // int32. FUN_0040b2bc is an unstable Hoare partition: its pivot is keys[1],
  // neither scan moves, and the first swap exchanges 0 with 2, so the ids come
  // out reversed. A library sort would leave 0,1,2 and change the overdraw with
  // nothing else observable.
  const mesh = {
    vertexCount: 3,
    faceCount: 3,
    faces: Uint32Array.from([0, 1, 2, 0, 1, 2, 0, 1, 2]),
    transformedXYZ: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10]),
    planarUV: Float32Array.from([0, 0, 1, 0, 0, 1]),
    normals: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0]),
    faceAreas: new Int32Array(3),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  drawMeshMode2({ mesh, mode: 2, texture: 0 });
  assert.deepEqual([...mesh.faceAreas], [-100, -100, -100]);
  assert.equal(mesh.visibleCount, 3);
  assert.deepEqual([...mesh.visibleFaces], [2, 1, 0],
    'equal keys come out of the Hoare partition reversed');

  // And the EMITTED SEQUENCE follows that order, which is what a rasteriser
  // would overdraw with — asserted as the tuple sequence, not as a call count.
  const distinct = {
    ...mesh,
    faces: Uint32Array.from([0, 1, 2, 1, 2, 0, 2, 0, 1]),
    faceAreas: new Int32Array(3),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  const calls = drawMeshMode2({ mesh: distinct, mode: 2, texture: 0 });
  const firstSlotX = calls.map((call) => call.args[0][0]);
  // face 2 is (2,0,1) so its slot 0 is vertex 2 -> x 0; face 1 is (1,2,0) ->
  // vertex 1 -> x 10; face 0 is (0,1,2) -> vertex 0 -> x 0.
  assert.deepEqual([...distinct.visibleFaces], [2, 1, 0]);
  assert.deepEqual(firstSlotX, [0, 10, 0]);

  // Distinct keys sort ascending on the int32 key, and the -100.0 scale at
  // 0x0041d590 is what makes the z order come out this way round.
  const sorted = {
    ...mesh,
    transformedXYZ: Float32Array.from([0, 0, 1, 0, 0, 2, 0, 0, 3]),
    faces: Uint32Array.from([0, 1, 2, 0, 1, 2, 0, 1, 2]),
    faceAreas: new Int32Array(3),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  // All three faces share the same three vertices, so all three keys are equal
  // again unless the faces differ; give them different vertex sets instead.
  sorted.vertexCount = 5;
  sorted.faces = Uint32Array.from([0, 1, 2, 0, 1, 3, 0, 1, 4]);
  sorted.projectedXY = Float32Array.from([0, 0, 10, 0, 0, 10, 0, 11, 0, 12]);
  sorted.transformedXYZ = Float32Array.from([
    0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 1, 0, 0, 2,
  ]);
  sorted.planarUV = Float32Array.from([0, 0, 1, 0, 0, 1, 0, 2, 0, 3]);
  sorted.normals = Float32Array.from(new Array(15).fill(0));
  drawMeshMode2({ mesh: sorted, mode: 2, texture: 0 });
  assert.deepEqual([...sorted.depthKeys.slice(0, 3)], [-300, -200, -100]);
  assert.deepEqual([...sorted.visibleFaces.slice(0, 3)], [0, 2, 1]);
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: a non-positive visible count emits no call and dereferences nothing', () => {
  // TEST EAX,EAX / JLE 0x0040bd01 at 0x0040bad1/0x0040bad6. The attribute
  // pointer and the texture are loaded before the test, but neither array is
  // dereferenced, which is why the NULLs below are not an error.
  const mesh = {
    faces: Uint32Array.from([0, 1, 2]),
    projectedXY: Float32Array.from([0, 0, 1, 0, 0, 1]),
    planarUV: null,
    normals: null,
    rotatedNormals: null,
    visibleFaces: Uint32Array.from([0]),
    visibleCount: 0,
  };
  assert.deepEqual(meshMode23RasterCalls({ mesh, mode: 2, texture: 0 }), []);
  mesh.visibleCount = -3;
  assert.deepEqual(meshMode23RasterCalls({ mesh, mode: 3, texture: 0 }), []);
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the call is FUN_0040db5c(block, texture), cdecl, one per surviving face', () => {
  const mesh = markedMesh();
  mesh.visibleFaces = Uint32Array.from([0, 0, 0]);
  mesh.visibleCount = 3;
  const texture = { theWordAtStatePlus0x14: true };
  let modeReads = 0;
  let textureReads = 0;
  const state = {
    mesh,
    get mode() { modeReads += 1; return 2; },
    get texture() { textureReads += 1; return texture; },
  };
  const calls = meshMode23RasterCalls(state);

  assert.equal(calls.length, 3, 'one call per element of mesh+0x28');
  for (const call of calls) {
    assert.equal(call.callee, MODE23_RASTERIZER);
    assert.equal(call.callee, 0x0040db5c);
    // ARGUMENT ORDER: the block first, the texture second — even though the
    // texture is the earlier PUSH (0x0040baf0 against 0x0040bbbd). Two
    // arguments, popped by the two POP ECX at 0x0040bbcc/0x0040bbcd.
    assert.equal(call.args.length, 2);
    assert.ok(call.args[0] instanceof Float32Array);
    assert.equal(call.args[0].length, 3 * SLOT_FLOATS);
    assert.equal(call.args[1], texture, 'the texture is passed through unchanged');
  }
  // Each block is its own storage; the native rebuilds the frame slot per face
  // and the callee may write the outcode into it.
  assert.notEqual(calls[0].args[0], calls[1].args[0]);

  // The mode is read once (0x0040baa9) and the texture once (spilled to
  // EBP-0x18), both in the prologue, so neither can change between elements.
  assert.equal(modeReads, 1);
  assert.equal(textureReads, 1);

  // The body draws nothing: it hands back call descriptors, and FUN_0040db5c
  // has no evidence record, so no framebuffer is an argument anywhere.
  assert.equal(typeof calls[0].callee, 'number');
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the visible list is read after FUN_0040b364 rebuilds it', () => {
  // mesh+0x28 and mesh+0x2c are OUTPUTS of the cull pass, so a stale list left
  // by an earlier frame must not survive into the loop. Seed both with a wrong
  // answer and check the body overwrites them before reading.
  const mesh = {
    vertexCount: 4,
    faceCount: 2,
    faces: Uint32Array.from([0, 1, 2, 0, 2, 1]),
    transformedXYZ: Float32Array.from([0, 0, 1, 1, 0, 2, 0, 1, 3, 1, 1, 4]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10, 10, 10]),
    planarUV: Float32Array.from([0, 0, 320, 0, 0, 200, 320, 200]),
    normals: Float32Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
    faceAreas: new Int32Array(2),
    depthKeys: Int32Array.from([999, 999]),
    visibleFaces: Uint32Array.from([1, 1]),
    visibleCount: 2,
  };
  const calls = drawMeshMode2({ mesh, mode: 2, texture: 0 });
  assert.equal(calls.length, 1, 'the stale count of 2 must not reach the loop');
  assert.equal(mesh.visibleCount, 1);
  assert.equal(mesh.visibleFaces[0], 0, 'the stale id 1 must not reach the loop');

  // And the pre-pass runs first: mesh+0x4c is rebuilt by FUN_0040b23b before
  // FUN_0040b364 reads it, so a stale area cannot decide the cull either.
  mesh.faceAreas = Int32Array.from([1, -1]);
  mesh.visibleCount = 0;
  const second = drawMeshMode2({ mesh, mode: 2, texture: 0 });
  assert.deepEqual([...mesh.faceAreas], [-100, 100]);
  assert.equal(second.length, 1);
  assert.equal(mesh.visibleFaces[0], 0);
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the two unproven caller preconditions are refused', () => {
  const mesh = markedMesh();
  // mesh+0x10 / mesh+0x14 are allocated by FUN_0040b075 (0x0040b09f) and
  // FUN_0040ad6a (0x0040ae38) on first use. Whether a caller has run either
  // pass is outside this claim, so the port refuses rather than inventing a
  // behaviour for the null page.
  assert.throws(
    () => meshMode23VertexBlock(mesh, 0, null),
    /attribute array is NULL/,
  );
  const noRotated = { ...mesh, rotatedNormals: null };
  assert.throws(
    () => meshMode23RasterCalls({ mesh: noRotated, mode: 3, texture: 0 }),
    /attribute array is NULL/,
  );
  // Likewise mesh+0x48, which FUN_0040c615 allocates at 0x0040c631 and the
  // dispatcher never checks.
  const noPlanar = { ...mesh, planarUV: null };
  assert.throws(
    () => meshMode23RasterCalls({ mesh: noPlanar, mode: 2, texture: 0 }),
    /mesh\+0x48 is NULL/,
  );
});

// EVIDENCE-TEST: zilog.mode23 [PROVEN]
test('Zilog mode 2/3: the implementation agrees with the extracted body record', () => {
  assert.deepEqual(evidence.function.range, ['0x0040ba99', '0x0040bbd4']);
  assert.equal(evidence.modeFlag.mode2.attributeArray, 'mesh+0x10');
  assert.equal(evidence.modeFlag.mode3.attributeArray, 'mesh+0x14');
  assert.equal(evidence.modeFlag.nothingElseBranches, true);
  assert.deepEqual(evidence.block.windingFaceIndexPerSlot, [...MODE23_SLOT_WINDING]);
  assert.equal(evidence.block.slotStride, SLOT_FLOATS * 4);
  assert.equal(evidence.block.bytes, 3 * SLOT_FLOATS * 4);
  assert.equal(Number(evidence.call.callee.replace('FUN_', '0x')), MODE23_RASTERIZER);
  assert.deepEqual(evidence.call.args, ['frame-0x70', 'texture']);
  assert.equal(evidence.call.recovered, false,
    'the day this flips, the STOP in MODE23_OBLIGATION.md section B is liftable');
  assert.equal(evidence.textureCoordinate.conversions,
    'none — this body contains no float-to-int conversion');
  // Mode 3 is unexecuted code, so no frame can contradict the mesh+0x14
  // selection and the port implements the switch and nothing else.
  assert.equal(evidence.callSites.mode3Dispatched, false);
  assert.equal(evidence.callSites.control.mode, 2);
  assert.equal(evidence.callSites.section04.mode, 0);
  // The three block fields the extractor derives per slot, checked against the
  // shipped expression rather than against a second copy of it.
  for (const slot of evidence.block.slots) {
    assert.equal(slot.fields['+0x08'].f32, true);
    assert.equal(slot.fields['+0x0c'].f32, true);
    for (const field of ['+0x00', '+0x04', '+0x10', '+0x14']) {
      assert.equal(slot.fields[field].f32, false);
    }
  }
  assert.equal(evidence.block.outcodeSlot,
    '+0x18, left unwritten; FUN_0040d591 fills it inside the callee');
});
