import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  MODE4_DEPTH_KEY_SCALE, MODE4_RASTERIZERS, MODE4_RECORD_WINDING,
  MODE4_SECTION11_SUBMODE, MODE4_SUBMODE4_ARGUMENT3,
  drawMeshMode4, meshCullAndDepthSort, meshDepthSortAscending, meshFaceAreas,
  meshMode4RasterCalls, meshMode4VertexRecords,
} from '../../web/js/software-renderer.js';

const evidence = JSON.parse(readFileSync(fileURLToPath(
  new URL('../re/mode4-evidence.json', import.meta.url),
)));

// ZILOG_MODE4_STATE_SABOTAGE flips one EXPECTED value (never the port):
//   winding — expect the records in the mesh's stored face order [0, 1, 2],
//             which is what reading the interleaved stores top-to-bottom gives
//             and which hands the rasterizer clockwise triangles.
// It must exit 1. A mode that exits 0 means this file stopped measuring; an
// unknown mode is refused rather than run as the clean arm.
const SABOTAGE = process.env.ZILOG_MODE4_STATE_SABOTAGE ?? '';
const KNOWN_SABOTAGE = new Set(['', 'winding']);
assert.ok(KNOWN_SABOTAGE.has(SABOTAGE), `unknown sabotage mode ${SABOTAGE}`);

// The micro-oracle is the executable's own state, recorded by
// work/oracle/dump-mode4.sh at the image's only mode-4 call site (section 11,
// 0x00404760) and committed under work/re/runtime/mode4/. Reading it needs no
// container; producing it does.
const dumpFile = (name) => readFileSync(fileURLToPath(
  new URL(`../re/runtime/mode4/${name}`, import.meta.url),
));
const layout = dumpFile('mode4-layout.u32');
const DUMP = {
  vertexCount: layout.readUInt32LE(0),
  faceCount: layout.readUInt32LE(4),
  visibleCount: layout.readUInt32LE(8),
  callCount: layout.readUInt32LE(12),
  callee: layout.readUInt32LE(16),
  arg2SameEveryCall: layout.readUInt32LE(20) === 1,
  arg3: layout.readUInt32LE(24),
};
const CALL_RECORD_BYTES = 60;
const asF32 = (buffer) => new Float32Array(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
const asU32 = (buffer) => new Uint32Array(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
const asI32 = (buffer) => new Int32Array(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
const dumpProjectedXY = asF32(dumpFile('mode4-projxy.f32'));
const dumpPlanarUV = asF32(dumpFile('mode4-uv.f32'));
const dumpFaces = asU32(dumpFile('mode4-faces.u32'));
const dumpAreas = asI32(dumpFile('mode4-areas.i32'));
const dumpVisible = asU32(dumpFile('mode4-visible.u32'));
const dumpKeys = asI32(dumpFile('mode4-keys.i32'));
const dumpCalls = dumpFile('mode4-calls.bin');

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: FUN_0040b23b reproduces the mesh+0x4c areas the original wrote', () => {
  assert.equal(DUMP.faceCount, 210, 'the committed dump is the 210-face section-11 frame');
  const mesh = {
    faceCount: DUMP.faceCount,
    faces: dumpFaces,
    projectedXY: dumpProjectedXY,
    faceAreas: new Int32Array(DUMP.faceCount),
  };
  meshFaceAreas(mesh);
  // Exact, every face, no epsilon: the executable stored these int32 words.
  assert.deepEqual([...mesh.faceAreas], [...dumpAreas],
    'the signed area of every face must match the int32 array the original wrote');
});

// The FSUBP at 0x0040b299 is ST1 - ST0, the FIRST product minus the SECOND.
// Reversing it negates every area and inverts every cull, and no pixel gate
// could see the difference before a rasterizer exists.
// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the area subtraction direction, and truncation toward zero', () => {
  const area = (points, faces = [0, 1, 2]) => {
    const mesh = {
      faceCount: 1,
      faces: Uint32Array.from(faces),
      projectedXY: Float32Array.from(points),
      faceAreas: new Int32Array(1),
    };
    meshFaceAreas(mesh);
    return mesh.faceAreas[0];
  };
  // a=(0,0) b=(10,0) c=(0,10):
  //   first  = (c.y - b.y) * (a.x - b.x) = 10 * -10 = -100
  //   second = (c.x - b.x) * (a.y - b.y) = -10 * 0  =    0
  //   area   = first - second = -100. The reversed subtraction gives +100,
  //   which flips this face from kept to rejected.
  assert.equal(area([0, 0, 10, 0, 0, 10]), -100);
  // Mirroring b and c swaps the sign, so the sign is a property of the winding
  // and not of the formula's direction alone.
  assert.equal(area([0, 0, 0, 10, 10, 0]), 100);
  // _ftol truncates TOWARD ZERO, it does not floor: first = 0.5 * -1 = -0.5,
  // second = 0, so the area is trunc(-0.5) = 0 and the face is REJECTED. A
  // floor would give -1 and keep it.
  assert.equal(area([0, 0, 1, 0, 0, 0.5]), 0);
  assert.equal(area([0, 0, -1, 0, 0, 0.5]), 0, 'and +0.5 truncates to 0 as well');
  // Degenerate faces produce exactly zero, which the rejection rule discards.
  assert.equal(area([5, 5, 5, 5, 5, 5]), 0);
});

// The six FLD float ptr loads at 0x0040b25f..0x0040b284 are the ONLY f32
// boundary in FUN_0040b23b; the differences and products stay on the x87 stack,
// which runs at the measured PC = 53-bit double (zilog.fpu.cw) — binary64, so
// the JS double below is the hardware, not a model of a wider format.
// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the coordinate load is the float32 boundary, the products are not', () => {
  // 16777217 is not representable in float32 and loads as 16777216. With
  // b = (0,0) and a.y = 0 the second product vanishes, so the area is exactly
  // c.y * a.x: -16777216 through the f32 load, -16777217 without it.
  const mesh = {
    faceCount: 1,
    faces: Uint32Array.from([0, 1, 2]),
    // A plain array of doubles, so the port has to perform the load rounding
    // itself rather than inheriting it from a Float32Array.
    projectedXY: [-1, 0, 0, 0, 0, 16777217],
    faceAreas: new Int32Array(1),
  };
  meshFaceAreas(mesh);
  assert.equal(mesh.faceAreas[0], -16777216);
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: FUN_0040b364 keeps exactly the faces the executable published', () => {
  const negative = [];
  for (let face = 0; face < DUMP.faceCount; face += 1) {
    if (dumpAreas[face] < 0) negative.push(face);
  }
  assert.equal(negative.length, DUMP.visibleCount,
    '99 of the 210 faces have a strictly negative area');
  const mesh = {
    faceCount: DUMP.faceCount,
    faces: dumpFaces,
    projectedXY: dumpProjectedXY,
    // mesh+0x08 z is NOT in the dump, so the depth keys cannot be re-measured
    // here; with every key equal the sort exercises its unstable path and only
    // the kept SET is asserted, which is what the runtime arm asserts too.
    transformedXYZ: new Float32Array(DUMP.vertexCount * 3),
    faceAreas: Int32Array.from(dumpAreas),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  const kept = meshCullAndDepthSort(mesh);
  assert.equal(kept, DUMP.visibleCount);
  assert.equal(mesh.visibleCount, DUMP.visibleCount, 'the count is published to mesh+0x2c');
  assert.deepEqual(
    [...mesh.visibleFaces.slice(0, kept)].sort((a, b) => a - b),
    [...dumpVisible].sort((a, b) => a - b),
    'the kept set must be exactly the negative-area faces the original listed',
  );
  // The list the original published is in ascending depth-key order, which is
  // the post-condition of the sort at 0x0040b43e.
  assert.equal(dumpKeys.length, DUMP.visibleCount);
  for (let at = 1; at < dumpKeys.length; at += 1) {
    assert.ok(dumpKeys[at - 1] <= dumpKeys[at], `dumped key ${at} is out of order`);
  }
  // The arrays have faceCount capacity, and nothing past visibleCount is
  // written (0x0040b379 SHL EAX,0x2 over mesh+0x18).
  assert.equal(mesh.visibleFaces.length, DUMP.faceCount);
  assert.equal(mesh.depthKeys.length, DUMP.faceCount);
  assert.ok(mesh.visibleFaces.slice(kept).every((value) => value === 0));
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the depth key, its summation order, its scale and its truncation', () => {
  const keyOf = (z, faces = [0, 1, 2]) => {
    const mesh = {
      faceCount: 1,
      faces: Uint32Array.from(faces),
      // One strictly negative area, so the single face is kept.
      faceAreas: Int32Array.from([-1]),
      transformedXYZ: Float32Array.from(z),
      depthKeys: null,
      visibleFaces: null,
      visibleCount: 0,
    };
    meshCullAndDepthSort(mesh);
    return mesh.depthKeys[0];
  };
  const zOf = (z0, z1, z2) => [0, 0, z0, 0, 0, z1, 0, 0, z2];
  assert.equal(MODE4_DEPTH_KEY_SCALE, -100, 'the double at 0x0041d590');
  // key = trunc((z0 + z2) + z1) * -100)
  assert.equal(keyOf(zOf(1, 0, 0)), -100);
  assert.equal(keyOf(zOf(0.5, 0.25, 0.25)), -100);
  // The scale is NEGATIVE: a positive z sum yields a negative key.
  assert.ok(keyOf(zOf(3, 0, 0)) < 0);
  // Truncation toward zero again: 1/256 * -100 = -0.390625 -> 0, not -1.
  assert.equal(keyOf(zOf(0.00390625, 0, 0)), 0);
  // THE SUMMATION ORDER IS PART OF THE FORMULA. FLD z[face[0]] (0x0040b3e5),
  // FADD z[face[2]] (0x0040b3ec), FADD z[face[1]] (0x0040b3f5). With
  // z0 = 2^53, z2 = 1, z1 = -2^53 — all three exactly representable in
  // float32 — the proven order gives ((2^53 + 1) + -2^53) = 0, while the
  // natural (0,1,2) order gives ((2^53 - 2^53) + 1) = 1 and a key of -100.
  // This witness is only valid at PC = 53: it is the FADD's own rounding of
  // 2^53 + 1 back down to 2^53 that separates the two orders, and a 64-bit
  // significand would hold that sum exactly and return -100 either way. The
  // control word is MEASURED as 0x027F (zilog.fpu.cw), so this is the
  // executable's arithmetic and not a JS artefact.
  const big = 2 ** 53;
  assert.equal(keyOf(zOf(big, -big, 1)), 0);
});

// FUN_0040b2bc is an UNSTABLE Hoare partition. Substituting Array.sort changes
// the draw order for equal keys, and therefore the overdraw, with nothing else
// observable. The two traces below are hand-derived from the instruction
// stream, not captured from this implementation.
// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: FUN_0040b2bc sorts keys ascending and carries the parallel ids', () => {
  // keys [3,1,2] ids [10,20,30]: pivot = keys[1] = 1; i stops at 0, j retreats
  // 2 -> 1; swap gives keys [1,3,2] ids [20,10,30], i=1 j=0, partition ends.
  // lo(0) < j(0) is false, i(1) < hi(2) so it tail-iterates with lo = 1:
  // pivot = keys[1] = 3; i = 1, j = 2; swap gives keys [1,2,3] ids [20,30,10].
  const keys = Int32Array.from([3, 1, 2]);
  const ids = Uint32Array.from([10, 20, 30]);
  meshDepthSortAscending(keys, ids, 0, 2);
  assert.deepEqual([...keys], [1, 2, 3]);
  assert.deepEqual([...ids], [20, 30, 10]);

  // Equal keys: pivot = keys[1] = 5, neither scan moves, so the first swap
  // exchanges index 0 with index 2 and the ids come out REVERSED. A stable
  // sort — and Array.prototype.sort on this input — leaves [0,1,2].
  const flat = Int32Array.from([5, 5, 5]);
  const flatIds = Uint32Array.from([0, 1, 2]);
  meshDepthSortAscending(flat, flatIds, 0, 2);
  assert.deepEqual([...flat], [5, 5, 5]);
  assert.deepEqual([...flatIds], [2, 1, 0],
    'the sort is unstable; a library sort would keep 0,1,2 and change the overdraw');

  // The empty call FUN_0040b364 makes when nothing is kept: (keys, ids, 0, -1)
  // reads a pivot before the array and returns without touching anything.
  const untouched = Int32Array.from([7, 8]);
  const untouchedIds = Uint32Array.from([1, 2]);
  meshDepthSortAscending(untouched, untouchedIds, 0, -1);
  assert.deepEqual([...untouched], [7, 8]);
  assert.deepEqual([...untouchedIds], [1, 2]);

  // A longer permutation: ascending keys, and the ids are a permutation of the
  // input that still points at the same key for every element.
  const many = Int32Array.from([9, -4, 0, 9, -4, 17, 3, -100, 3]);
  const manyIds = Uint32Array.from(many.map((_, index) => index));
  const before = [...many];
  meshDepthSortAscending(many, manyIds, 0, many.length - 1);
  for (let at = 1; at < many.length; at += 1) assert.ok(many[at - 1] <= many[at]);
  assert.deepEqual([...manyIds].slice().sort((a, b) => a - b), [...manyIds.keys()]);
  for (let at = 0; at < many.length; at += 1) assert.equal(before[manyIds[at]], many[at]);
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the record block reproduces all 1188 argument dwords of the dump', () => {
  assert.equal(dumpCalls.length, DUMP.callCount * CALL_RECORD_BYTES);
  assert.equal(DUMP.callCount, DUMP.visibleCount, 'one raster call per visible face');
  const mesh = {
    faceCount: DUMP.faceCount,
    faces: dumpFaces,
    projectedXY: dumpProjectedXY,
    planarUV: dumpPlanarUV,
    // The visible list and its order are the executable's own, so this checks
    // the record construction and not the cull that produced the list.
    visibleFaces: dumpVisible,
    visibleCount: DUMP.visibleCount,
  };
  const state = { mesh, rasterArg2: 0xdeadbeef, submode: MODE4_SECTION11_SUBMODE };
  const calls = meshMode4RasterCalls(state);
  assert.equal(calls.length, DUMP.callCount);
  let compared = 0;
  calls.forEach((call, index) => {
    const base = index * CALL_RECORD_BYTES;
    assert.equal(call.callee, DUMP.callee, 'every call entered the same rasterizer');
    assert.equal(call.args[2], DUMP.arg3);
    const words = new Uint32Array(call.args[0].buffer);
    for (let record = 0; record < 3; record += 1) {
      for (let member = 0; member < 4; member += 1) {
        // Bit for bit, not within an epsilon: these are 32-bit copies.
        assert.equal(
          words[record * 5 + member],
          dumpCalls.readUInt32LE(base + 12 + record * 16 + member * 4),
          `call ${index} record ${record} member ${member}`,
        );
        compared += 1;
      }
    }
  });
  assert.equal(compared, 1188);
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the record winding is face[0], face[2], face[1]', () => {
  const EXPECTED_WINDING = SABOTAGE === 'winding' ? [0, 1, 2] : [0, 2, 1];
  assert.deepEqual([...MODE4_RECORD_WINDING], EXPECTED_WINDING);
  // Vertex v carries the recognisable tuple (v, v+100, v+200, v+300).
  const projectedXY = Float32Array.from([0, 100, 1, 101, 2, 102]);
  const planarUV = Float32Array.from([200, 300, 201, 301, 202, 302]);
  const mesh = { faces: Uint32Array.from([0, 1, 2]), projectedXY, planarUV };
  const records = meshMode4VertexRecords(mesh, 0);
  EXPECTED_WINDING.forEach((vertex, record) => {
    assert.deepEqual(
      [...records.slice(record * 5, record * 5 + 4)],
      [vertex, vertex + 100, vertex + 200, vertex + 300],
      `record ${record} <- face[${vertex}]`,
    );
  });
  // +0x10 of each record is an OUTPUT — the clip outcode FUN_0040d591 stores
  // (0x0040d5f5/0x0040d5fe/0x0040d606). The dispatcher never writes it, so it
  // is poisoned rather than left as a plausible zero.
  for (const slot of [4, 9, 14]) assert.ok(Number.isNaN(records[slot]));
  assert.equal(records.length, 15, 'three records of 0x14 bytes, contiguous');
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the submode picks the rasterizer, and is read once per frame', () => {
  const mesh = {
    faces: Uint32Array.from([0, 1, 2]),
    projectedXY: Float32Array.from([0, 0, 1, 0, 0, 1]),
    planarUV: Float32Array.from([0, 0, 1, 0, 0, 1]),
    visibleFaces: Uint32Array.from([0, 0, 0]),
    visibleCount: 3,
  };
  const arg2 = { thePointerAtStatePlus0x14: true };
  const callsFor = (submode) => meshMode4RasterCalls({ mesh, rasterArg2: arg2, submode });

  const two = callsFor(2);
  assert.equal(two.length, 3);
  assert.ok(two.every((call) => call.callee === MODE4_RASTERIZERS.submode2));
  assert.ok(two.every((call) => call.args.length === 2 && call.args[1] === arg2));

  const four = callsFor(4);
  assert.ok(four.every((call) => call.callee === MODE4_RASTERIZERS.submode4));
  assert.ok(four.every((call) => call.args.length === 3 && call.args[1] === arg2));
  assert.ok(four.every((call) => call.args[2] === MODE4_SUBMODE4_ARGUMENT3));
  assert.equal(MODE4_SUBMODE4_ARGUMENT3, 320);

  // Every other value of the int32 slot takes the default branch at 0x0040b8c0.
  for (const submode of [0, 1, 3, 5, 6, -1, 0x7fffffff]) {
    const calls = callsFor(submode);
    assert.ok(calls.every((call) => call.callee === MODE4_RASTERIZERS.default),
      `submode ${submode} must reach FUN_0040d5dc`);
    assert.ok(calls.every((call) => call.args.length === 2));
  }

  // MOV EDX,[ESI+0x20] at 0x0040b806 and MOV EDX,[ESI+0x14] at 0x0040b7f9 are
  // each executed ONCE, before the loop, and spilled — so a three-element frame
  // reads the renderer state exactly once, not once per element.
  let submodeReads = 0;
  let arg2Reads = 0;
  const counting = {
    mesh,
    get submode() { submodeReads += 1; return 4; },
    get rasterArg2() { arg2Reads += 1; return arg2; },
  };
  meshMode4RasterCalls(counting);
  assert.equal(submodeReads, 1);
  assert.equal(arg2Reads, 1);
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: a non-positive visible count draws nothing', () => {
  const mesh = {
    faces: Uint32Array.from([0, 1, 2]),
    projectedXY: Float32Array.from([0, 0, 1, 0, 0, 1]),
    planarUV: null,
    visibleFaces: Uint32Array.from([0]),
    visibleCount: 0,
  };
  // TEST EAX,EAX / JLE 0x0040bd01 at 0x0040b819: the loop is skipped entirely,
  // which is why the NULL planar-uv array above is never dereferenced.
  assert.deepEqual(meshMode4RasterCalls({ mesh, rasterArg2: 0, submode: 4 }), []);
  mesh.visibleCount = -3;
  assert.deepEqual(meshMode4RasterCalls({ mesh, rasterArg2: 0, submode: 4 }), []);
});

// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the whole body, and its two unproven caller preconditions', () => {
  // Two triangles sharing the projected square (0,0)-(1,0)-(0,1)-(1,1); face 0
  // is wound so its area is negative and face 1 so its area is positive.
  const mesh = {
    vertexCount: 4,
    faceCount: 2,
    faces: Uint32Array.from([0, 1, 2, 0, 2, 1]),
    transformedXYZ: Float32Array.from([0, 0, 1, 1, 0, 2, 0, 1, 3, 1, 1, 4]),
    projectedXY: Float32Array.from([0, 0, 10, 0, 0, 10, 10, 10]),
    planarUV: Float32Array.from([0, 0, 320, 0, 0, 200, 320, 200]),
    faceAreas: new Int32Array(2),
    depthKeys: null,
    visibleFaces: null,
    visibleCount: 0,
  };
  const calls = drawMeshMode4({ mesh, rasterArg2: 0x1234, submode: 4 });
  assert.deepEqual([...mesh.faceAreas], [-100, 100]);
  assert.equal(mesh.visibleCount, 1, 'only the strictly negative face survives');
  assert.equal(mesh.visibleFaces[0], 0);
  assert.equal(mesh.depthKeys[0], -600, 'trunc((z0 + z2) + z1) * -100) with z = 1,2,3');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].callee, MODE4_RASTERIZERS.submode4);

  // Allocated on FIRST USE only (0x0040b370, 0x0040b386): a second frame keeps
  // the same two arrays.
  const keys = mesh.depthKeys;
  const visible = mesh.visibleFaces;
  drawMeshMode4({ mesh, rasterArg2: 0x1234, submode: 4 });
  assert.equal(mesh.depthKeys, keys);
  assert.equal(mesh.visibleFaces, visible);

  // mesh+0x48 is a PRECONDITION the dispatcher does not check: FUN_0040d3ec
  // zeroes it at 0x0040d448 and never allocates it. Which meshes have been
  // through FUN_0040c615 is a caller fact this claim does not cover, so the
  // port refuses rather than inventing a behaviour for the null page.
  mesh.planarUV = null;
  assert.throws(() => drawMeshMode4({ mesh, rasterArg2: 0x1234, submode: 4 }),
    /mesh\+0x48 is NULL/);
  // Likewise mesh+0x4c, which FUN_0040b23b writes and never allocates.
  mesh.planarUV = Float32Array.from([0, 0, 320, 0, 0, 200, 320, 200]);
  mesh.faceAreas = null;
  assert.throws(() => drawMeshMode4({ mesh, rasterArg2: 0x1234, submode: 4 }),
    /mesh\+0x4c/);
});

// The port must not outrun the claim: the three rasterizers have no evidence
// record, so the body stops at the call boundary and produces no pixels.
// EVIDENCE-TEST: zilog.mode4 [PROVEN]
test('Zilog mode 4: the implementation agrees with the extracted dispatch record', () => {
  assert.equal(evidence.primitive, 'filled triangle');
  assert.equal(evidence.elementSelection.step2.keyScale, MODE4_DEPTH_KEY_SCALE);
  assert.equal(evidence.vertexRecord.strideBytes, 20);
  assert.equal(evidence.vertexRecord.countPerElement, 3);
  assert.equal(evidence.vertexRecord.windingIsSwapped, 'face[0] , face[2] , face[1]');
  assert.equal(evidence.runtime.submodeImpliedByCallee, MODE4_SECTION11_SUBMODE);
  assert.equal(evidence.runtime.thirdArgument, MODE4_SUBMODE4_ARGUMENT3);
  assert.ok(DUMP.arg2SameEveryCall, 'state+0x14 is one pointer for the whole frame');
  const byCallee = new Map(evidence.submodeDispatch.cases.map(
    (entry) => [entry.submode, entry],
  ));
  assert.equal(Number(byCallee.get(2).callee), MODE4_RASTERIZERS.submode2);
  assert.equal(Number(byCallee.get(4).callee), MODE4_RASTERIZERS.submode4);
  assert.equal(Number(byCallee.get('default').callee), MODE4_RASTERIZERS.default);
  // Each element yields ONE raster call descriptor and nothing that draws: the
  // call list is the end of the claim.
  const mesh = {
    faces: Uint32Array.from([0, 1, 2]),
    projectedXY: Float32Array.from([0, 0, 1, 0, 0, 1]),
    planarUV: Float32Array.from([0, 0, 1, 0, 0, 1]),
    visibleFaces: Uint32Array.from([0]),
    visibleCount: 1,
  };
  const [call] = meshMode4RasterCalls({ mesh, rasterArg2: null, submode: 4 });
  assert.equal(typeof call.callee, 'number');
  assert.ok(call.args[0] instanceof Float32Array);
});
