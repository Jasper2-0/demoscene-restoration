import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { createZilogPack } from '../../web/js/pack.js';
import { decodeGfxRgba, parseGfx } from '../../web/js/gfx.js';
import { createNativeFont, drawNativeText } from '../../web/js/font.js';
import { parseMob } from '../../web/js/mob.js';
import {
  advanceOpeningHorizontalBlur, blurHorizontalNative, blurVerticalNative,
  drawNativeClippedGradientLine, drawNativeGradientLine, drawNativePointSprite,
  NATIVE_LINE_CLIP, openingBlurSpan, openingCamera, POINT_FALLOFF,
  projectedBounds, projectNative, rotateNative,
} from '../../web/js/software-renderer.js';
import {
  applyMaskThresholdNative, simulcraExitThreshold, simulcraParticleAmount,
  simulcraRevealThreshold, warpSimulcraMaskNative,
} from '../../web/js/simulcra-renderer.js';
import {
  advanceSection06Intensity, renderSection06Frame, renderSection06Native,
  section06Camera, SECTION06_FRAME, SECTION06_INTENSITY_START,
} from '../../web/js/section06-renderer.js';
import { createZilogSync, ZILOG_SECTIONS } from '../../web/js/sync.js';
import { XmPlayer } from '../../web/js/shared/xm.js';

const sabotage = process.env.ZILOG_FORMATS_SABOTAGE ?? '';
const inflate = (bytes) => new Uint8Array(inflateSync(bytes));

function le32(value) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32LE(value);
  return bytes;
}

function record(payload) {
  const packed = deflateSync(payload);
  return Buffer.concat([Buffer.from('zl'), le32(packed.length), le32(payload.length), packed]);
}

function oneEntryPack(name, payload) {
  const assetRecord = record(payload);
  const directory = Buffer.concat([
    Buffer.from(`${name}\0`), le32(assetRecord.length), le32(0), Buffer.from([0]),
  ]);
  const bytes = Buffer.concat([
    Buffer.from([0x6d, 0x66, 0x6a, 3, 0, 0]), record(directory), assetRecord,
  ]);
  if (sabotage === 'directory') {
    // Break the first asset's marker. The normal assertions below must notice
    // through the production parser rather than a test-only sentinel.
    const directoryRecordBytes = 10 + bytes.readUInt32LE(8);
    bytes[6 + directoryRecordBytes] = 0;
  }
  return bytes;
}

function gfx24(width, height, sourcePlanes, encoding) {
  const payload = Uint8Array.from(sourcePlanes);
  if ((encoding & 2) !== 0) {
    let previous = 0;
    for (let index = 0; index < payload.length; index += 1) {
      const value = payload[index];
      payload[index] = (value - previous) & 0xff;
      previous = value;
    }
  }
  if ((encoding & 4) === 0) {
    const pixels = width * height;
    const interleaved = payload.slice();
    for (let pixel = 0; pixel < pixels; pixel += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        payload[pixel * 3 + channel] = interleaved[channel * pixels + pixel];
      }
    }
  }
  if (sabotage === 'gfx') payload[1] ^= 1;
  return Buffer.concat([
    Buffer.from('GFX:'), le32(width), le32(height),
    Buffer.from([24, encoding]), le32(payload.length), le32(0), Buffer.from(payload),
  ]);
}

function gfx8Sparse(width, height, values) {
  const pieces = [];
  let index = 0;
  while (index < values.length) {
    const zero = values[index] === 0;
    let end = index + 1;
    while (end < values.length && (values[end] === 0) === zero) end += 1;
    const count = end - index;
    pieces.push(le32(zero ? count : ((count | 0x80000000) >>> 0)));
    if (!zero) pieces.push(Buffer.from(values.slice(index, end)));
    index = end;
  }
  pieces.push(le32(0xffffffff));
  const payload = Buffer.concat(pieces);
  return Buffer.concat([
    Buffer.from('GFX:'), le32(width), le32(height),
    Buffer.from([8, 1]), le32(values.length), le32(0), payload,
  ]);
}

function mob(points, faces, edges = []) {
  const chunk = (id, values, width, floats = false) => {
    const data = Buffer.alloc(values.length * 4);
    values.forEach((value, index) => (floats
      ? data.writeFloatLE(value, index * 4)
      : data.writeUInt32LE(value, index * 4)));
    return Buffer.concat([Buffer.from(id), le32(values.length / width), data]);
  };
  const body = Buffer.concat([
    chunk('PNTS', points, 3, true), chunk('FACE', faces, 3),
    ...(edges.length ? [chunk('EDGE', edges, 2)] : []),
  ]);
  return Buffer.concat([Buffer.from('MOB:'), le32(body.length), body]);
}

test('mfj directory addresses and inflates a named record', async () => {
  const payload = Buffer.from('software pixels, not an exported stand-in');
  const pack = await createZilogPack(oneEntryPack('fullpics/test.gfx', payload), { inflate });
  assert.equal(pack.version, 3);
  assert.deepEqual(pack.names, ['fullpics/test.gfx']);
  assert.equal(pack.metadata('fullpics/test.gfx').unpackedBytes, payload.length);
  const first = await pack.get('fullpics/test.gfx');
  assert.deepEqual([...first], [...payload]);
  assert.strictEqual(await pack.get('fullpics/test.gfx'), first, 'inflated record is cached');
});

test('24-bit GFX encoding 6 reverses global deltas and planar BGR', () => {
  // Two 3-pixel rows in each of the native B, G and R planes.
  const planes = [
    10, 20, 5, 7, 7, 200,
    1, 2, 3, 250, 4, 5,
    90, 80, 70, 0, 128, 255,
  ];
  const gfx = decodeGfxRgba(gfx24(3, 2, planes, 6));
  assert.equal(gfx.width, 3);
  assert.equal(gfx.height, 2);
  assert.deepEqual([...gfx.rgba], [
    90, 1, 10, 255, 80, 2, 20, 255, 70, 3, 5, 255,
    0, 250, 7, 255, 128, 4, 7, 255, 255, 5, 200, 255,
  ]);
});

test('24-bit GFX encoding 0 reads direct interleaved BGR', () => {
  const bytes = gfx24(1, 1, [12, 34, 56], 0);
  assert.equal(parseGfx(bytes).encoding, 0);
  assert.deepEqual([...decodeGfxRgba(bytes).rgba], [56, 34, 12, 255]);
});

test('8-bit GFX encoding 1 expands unaligned sparse runs', () => {
  const gfx = decodeGfxRgba(gfx8Sparse(4, 2, [0, 0, 9, 8, 7, 0, 4, 0]));
  assert.deepEqual([...gfx.rgba], [
    0, 0, 0, 255, 0, 0, 0, 255, 9, 9, 9, 255, 8, 8, 8, 255,
    7, 7, 7, 255, 0, 0, 0, 255, 4, 4, 4, 255, 0, 0, 0, 255,
  ]);
});

test('native font cells retain their blank-column left bearing and screen blend', () => {
  const atlas = decodeGfxRgba(gfx8Sparse(4, 1, [255, 0, 128, 0]));
  const font = createNativeFont(atlas, 0x41, 2);
  assert.deepEqual([...font.starts], [0, 1]);
  assert.deepEqual([...font.widths], [1, 2]);
  const frame = new Uint8ClampedArray(10 * 4);
  for (let at = 3; at < frame.length; at += 4) frame[at] = 255;
  assert.deepEqual(drawNativeText(frame, 10, 1, font, 'AB A', 0, 0), {
    x: 9, y: 0, glyphsDrawn: 3,
  });
  assert.deepEqual([...frame.filter((_, at) => at % 4 === 0)],
    [255, 0, 128, 0, 0, 0, 0, 0, 255, 0]);
});

test('native mask threshold retains its 31-level dark feather', () => {
  const frame = new Uint8ClampedArray([
    100, 200, 50, 255,
    100, 200, 50, 255,
    100, 200, 50, 255,
    100, 200, 50, 255,
  ]);
  const mask = new Uint8ClampedArray([
    10, 10, 10, 255,
    11, 11, 11, 255,
    41, 41, 41, 255,
    42, 42, 42, 255,
  ]);
  applyMaskThresholdNative(frame, mask, 10);
  assert.deepEqual([...frame], [
    100, 200, 50, 255,
    96, 192, 48, 255,
    2, 5, 1, 255,
    0, 0, 0, 255,
  ]);
  assert.equal(simulcraExitThreshold(787), 270);
  assert.equal(simulcraExitThreshold(848), -26);
  assert.equal(simulcraRevealThreshold(303), -32);
  assert.equal(simulcraRevealThreshold(848), 1492);
  assert.equal(simulcraParticleAmount(303), 0);
  // FUN_00401040 loads all five parameters as `float ptr`, so the ramp's own
  // endpoint is the float32 constant and not the double this used to expect:
  // 9.66 is not representable in binary32 and the original never holds it.
  assert.equal(simulcraParticleAmount(424), Math.fround(9.66));
  // The orders 7-8 branch is the port's model of a frame where NEITHER ramp
  // runs and [0x0041f1cc] simply keeps what the site at 0x00401c6c last stored
  // through `FSTP float ptr` at 0x00401c71 — an f32. This line used to expect
  // the double literal 9.66, which contradicted the line above and is a value
  // that address cannot hold: zilog.clock.t sweeps every reference to
  // [0x0041f1cc] image-wide and finds an f32 access or an f32-bit-pattern MOV
  // at every one, never a `double ptr`. The f32 reading is the one the
  // instructions support. (That the retained value is exactly v1 is the port's
  // model and is NOT proven — it holds only if G had passed 424 on order 6's
  // last frame — but whatever is retained is an f32.)
  assert.equal(simulcraParticleAmount(545), Math.fround(9.66));
  assert.equal(simulcraParticleAmount(575), Math.fround(9.66));
  assert.ok(simulcraParticleAmount(576) < 9.66);
  assert.equal(simulcraParticleAmount(787), 0);
});

// EVIDENCE-TEST: zilog.section02.warp-raster [PROVEN]
test('Zilog 41x26x3 warp preserves native fixed-point inversion branches', () => {
  const components = 3;
  const columns = 41;
  const rows = 26;
  const grid = new Int32Array(columns * rows * components);
  const vertex = (x, y) => (y * columns + x) * components;
  const setVertex = (x, y, u, v, z) => {
    const at = vertex(x, y);
    grid[at] = u;
    grid[at + 1] = v;
    grid[at + 2] = z;
  };
  setVertex(0, 0, 0, 0, 0);
  setVertex(1, 0, 8 << 16, 0, 0);
  setVertex(0, 1, 0, 8 << 16, 0);
  setVertex(1, 1, 8 << 16, 8 << 16, 0);
  const texture = new Uint8Array(256 * 256);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) texture[y * 256 + x] = (x + y * 3) & 0xff;
  }
  const inverted = warpSimulcraMaskNative(grid, texture);
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      assert.equal(inverted[y * 320 + x], 255 - texture[y * 256 + x], `${x},${y}`);
    }
  }

  texture.fill(37);
  const full = new Int32Array(columns * rows * components);
  const mixed = new Int32Array(columns * rows * components);
  for (let at = 2; at < full.length; at += components) {
    full[at] = 0xff << 16;
    mixed[at] = 0x80 << 16;
  }
  const zeroed = warpSimulcraMaskNative(full, texture);
  assert.deepEqual([zeroed[0], zeroed[319], zeroed.at(-1)], [0, 0, 0]);
  const attenuated = warpSimulcraMaskNative(mixed, texture);
  const expectedMixed = Math.trunc((255 - 128) * (255 - 37) / 256);
  assert.deepEqual([attenuated[0], attenuated[319], attenuated.at(-1)],
    [expectedMixed, expectedMixed, expectedMixed]);
  assert.throws(() => warpSimulcraMaskNative(new Int32Array(41 * 26 * 2), texture),
    /41x26 \(u,v,z\) triples/);
});

test('sync tables use the executable order*100+row addressing', () => {
  const cues = new Uint8Array(6400);
  const steps = new Uint8Array(6400);
  cues[18 * 100 + 80] = 17;
  steps[18 * 100 + 80] = 2;
  const sync = createZilogSync(cues, steps);
  assert.deepEqual(sync.lookup(18, 80), {
    order: 18, row: 80, effectRow: 1232, tableOffset: 1880, cue: 17, frameStep: 2,
  });
  assert.equal(sync.sectionAt(50).id, 'section-10');
  assert.deepEqual(ZILOG_SECTIONS.map(({ startOrder, endOrder }) => [startOrder, endOrder]), [
    [0, 5], [5, 14], [14, 19], [19, 23], [23, 27],
    [27, 31], [31, 35], [35, 41], [41, 49], [49, 51], [51, 60],
  ]);
});

test('MOB chunks decode points, triangular faces and edges', () => {
  const mesh = parseMob(mob(
    [-1, 0, 2, 1, 0, 2, 0, 3, -4],
    [0, 1, 2],
    [0, 1, 1, 2, 2, 0],
  ));
  assert.deepEqual([mesh.pointCount, mesh.faceCount, mesh.edgeCount], [3, 1, 3]);
  assert.deepEqual([...mesh.points], [-1, 0, 2, 1, 0, 2, 0, 3, -4]);
  assert.deepEqual(mesh.bounds, { minimum: [-1, 0, -4], maximum: [1, 3, 2] });
  assert.deepEqual([...mesh.edgeFaces], [0, 0, 0, 0, 0, 0]);
});

test('byte-confirmed opening projection, camera, and blur-span formulas', () => {
  const projected = projectNative(new Float32Array([140, 0, 0]));
  assert.ok(Math.abs(projected[0] - 181.53846740722656) < 1e-5);
  assert.equal(projected[1], 100);
  assert.ok(Math.abs(projected[2] - 1 / 6.5) < 1e-7);
  assert.deepEqual(openingCamera(0), {
    angleXY: Math.fround(Math.sin(1) * 3),
    angleXZ: Math.fround(Math.sin(1) * 3),
    angleYZ: Math.fround(Math.sin(1) * 3),
    centerX: 220,
    centerY: 390,
  });
  assert.equal(openingBlurSpan(160), 6);
});

// EVIDENCE-TEST: zilog.section01.pipeline [PROVEN]
test('Zilog Section 01 matches extracted clock, transform, and blur-state micro-oracles', () => {
  const evidence = JSON.parse(readFileSync(fileURLToPath(
    new URL('../re/section01-pipeline-evidence.json', import.meta.url),
  )));
  for (const oracle of evidence.oracles.camera) {
    const actual = openingCamera(oracle.effectRow, oracle.localRow, oracle.globalRow);
    assert.deepEqual(
      [actual.angleXY, actual.angleXZ, actual.angleYZ], oracle.angles,
    );
    assert.deepEqual([actual.centerX, actual.centerY], oracle.center);
  }
  for (const oracle of evidence.oracles.rotation) {
    assert.deepEqual(
      [...rotateNative(new Float32Array(oracle.point), ...oracle.angles)],
      oracle.output,
    );
  }
  for (const oracle of evidence.oracles.horizontalSpan) {
    assert.deepEqual(
      advanceOpeningHorizontalBlur(oracle.previous, oracle.cue, oracle.frameStep),
      { span: oracle.next, apply: oracle.apply },
    );
  }
});

// EVIDENCE-TEST: zilog.section01.box-filter [PROVEN]
test('Zilog box filters preserve the native zero-padded integer kernel', () => {
  assert.deepEqual([...blurVerticalNative(new Uint8ClampedArray([
    30, 60, 90, 255,
    60, 90, 120, 255,
    90, 120, 150, 255,
  ]), 1, 3, 3)], [
    30, 50, 70, 255,
    60, 90, 120, 255,
    50, 70, 90, 255,
  ]);
  assert.deepEqual([...blurHorizontalNative(new Uint8ClampedArray([
    30, 60, 90, 255,
    60, 90, 120, 255,
    90, 120, 150, 255,
  ]), 3, 1, 3)], [
    30, 50, 70, 255,
    60, 90, 120, 255,
    50, 70, 90, 255,
  ]);
});

const realPackPath = fileURLToPath(new URL('../src/win32/data.dat', import.meta.url));
test('pinned Win32 pack retains its recovered directory and title frame',
  { skip: !existsSync(realPackPath) }, async () => {
    const pack = await createZilogPack(readFileSync(realPackPath), { inflate });
    assert.equal(pack.version, 3);
    assert.equal(pack.names.length, 65);
    assert.equal(pack.names[0], 'other/synchros');
    assert.equal(pack.names.at(-1), 'music/ana.xm');
    const gfxNames = pack.names.filter((name) => name.endsWith('.gfx'));
    assert.equal(gfxNames.length, 49);
    for (const name of gfxNames) {
      const decoded = decodeGfxRgba(await pack.get(name));
      assert.equal(decoded.rgba.length, decoded.width * decoded.height * 4, name);
    }
    const mobNames = pack.names.filter((name) => name.endsWith('.mob'));
    assert.equal(mobNames.length, 12);
    const meshes = new Map();
    for (const name of mobNames) meshes.set(name, parseMob(await pack.get(name)));
    assert.deepEqual(
      [meshes.get('3d/3b_2.mob').pointCount, meshes.get('3d/3b_2.mob').faceCount,
        meshes.get('3d/3b_2.mob').edgeCount],
      [2002, 4060, 6081],
    );
    assert.deepEqual(
      [meshes.get('3d/cones3.mob').pointCount, meshes.get('3d/cones3.mob').faceCount,
        meshes.get('3d/cones3.mob').edgeCount],
      [909, 1800, 0],
    );
    const openingFont = createNativeFont(decodeGfxRgba(await pack.get('fonts/cupertin.gfx')));
    assert.deepEqual(
      [openingFont.atlasWidth, openingFont.height, openingFont.glyphCount],
      [1128, 23, 94],
    );
    assert.deepEqual([...openingFont.starts.slice(0, 6)], [0, 4, 13, 28, 39, 58]);
    assert.deepEqual([...openingFont.widths.slice(0, 6)], [4, 9, 15, 11, 19, 18]);
    const module = new XmPlayer(await pack.get('music/ana.xm'), 48000);
    assert.equal(module.title, '73 millions seconds');
    assert.equal(module.songLength, 60);
    assert.equal(module.channels, 28);
    assert.equal(module.defaultSpeed, 3);
    assert.equal(module.defaultBpm, 139);
    assert.equal(module.patterns[module.order[18]].rows, 96);
    const sync = createZilogSync(
      await pack.get('other/synchros'), await pack.get('other/nbvbls'),
    );
    assert.deepEqual(sync.lookup(18, 81), {
      order: 18, row: 81, effectRow: 1233, tableOffset: 1881, cue: 1, frameStep: 2,
    });
    const title = decodeGfxRgba(await pack.get('fullpics/simulcra.gfx'));
    assert.deepEqual([title.width, title.height, title.depth, title.encoding], [320, 200, 24, 6]);
    assert.equal(createHash('sha256').update(title.rgba).digest('hex'),
      'b2243b5e066023490f249fa7beb112d0810405b4a4948c0657d8290f2639f7f0');
  });

// EVIDENCE-TEST: the three S2-PC behaviours a clamped-rectangle port does not
// have. They are edge cases by construction -- for a fully contained sprite the
// old borrowed routine and this one agree, which is why a frame comparison
// cannot see them and a micro-oracle must.
test('S2-PC: the clipped point sprite keeps its three recorded quirks', async (t) => {
  const W = 320, H = 200;
  // A point table that is uniformly lit, so any drawn pixel is visible and the
  // test measures GEOMETRY rather than the falloff.
  const table = new Uint8Array(256 * 256).fill(255);
  const litPixels = (fb) => {
    let n = 0;
    for (let i = 0; i < fb.length; i += 4) if (fb[i]) n += 1;
    return n;
  };
  const draw = (xFixed, yFixed, rFixed, inverse = 0) => {
    const fb = new Uint8ClampedArray(W * H * 4);
    const drew = drawNativePointSprite(fb, W, H, xFixed, yFixed, rFixed, inverse, table);
    return { drew, lit: litPixels(fb) };
  };

  await t.test('inverse 255 draws nothing (0x00414eda: CMP AL,0xff)', () => {
    assert.equal(draw(160 << 8, 100 << 8, 8 << 8, 255).drew, false);
  });

  await t.test('the rejection tests are ASYMMETRIC: bottom uses <=, left uses <', () => {
    // yi + ri == 0 is rejected (JLE at 0x004150a8) ...
    assert.equal(draw(160 << 8, (-8) << 8, 8 << 8).drew, false);
    // ... while xi + ri == 0 is NOT (JL at 0x0040508d): it draws.
    const left = draw((-8) << 8, 100 << 8, 8 << 8);
    assert.equal(left.drew, true);
    assert.ok(left.lit > 0, 'a sprite whose right edge lands on x=0 still draws');
  });

  await t.test('a sprite fully past an edge is rejected', () => {
    assert.equal(draw((330) << 8, 100 << 8, 4 << 8).drew, false);   // xi-ri >= 319
    assert.equal(draw(160 << 8, (210) << 8, 4 << 8).drew, false);   // yi-ri >= 199
  });

  await t.test('the column floor of 2 applies AFTER clipping', () => {
    // Clipped to a single column at the left edge; the floor makes it draw two.
    const r = 8;
    const { drew, lit } = draw((-(r) + 1) << 8, 100 << 8, r << 8);
    assert.equal(drew, true);
    assert.ok(lit > 0, 'a sprite clipped to one column still draws');
  });

  await t.test('a fully contained sprite draws its whole square', () => {
    const r = 6;
    const { drew, lit } = draw(160 << 8, 100 << 8, r << 8);
    assert.equal(drew, true);
    assert.equal(lit, (2 * r) * (2 * r), 'contained path covers 2r x 2r exactly');
  });
});

// The line pair FUN_00413d11 / FUN_00413fdb. These assert the three properties
// that a plausible-but-wrong port gets wrong: the intensity is a per-endpoint
// GRADIENT and not a colour, each step writes TWO pixels, and the clip rectangle
// is inset one pixel so the companion pixel never needs a bounds test.
// EVIDENCE-TEST: zilog.line-primitive [PROVEN]
test('S6-L: the gradient line fades between endpoints, antialiases, and clips', () => {
  const F = 65536;
  const at = (rgba, x, y) => rgba[(y * 320 + x) * 4];
  const fresh = () => new Uint8ClampedArray(320 * 200 * 4);

  // Argument 5 is a pair: AL lights endpoint 1, AH lights endpoint 2.
  const leftLit = fresh();
  drawNativeGradientLine(leftLit, 10 * F, 40 * F, 300 * F, 40 * F, 0x00ff);
  const rightLit = fresh();
  drawNativeGradientLine(rightLit, 10 * F, 40 * F, 300 * F, 40 * F, 0xff00);
  assert.ok(at(leftLit, 20, 40) > at(leftLit, 290, 40),
    'AL lights endpoint 1, so the line must fade towards the far end');
  assert.ok(at(rightLit, 290, 40) > at(rightLit, 20, 40),
    'AH lights endpoint 2, so the gradient must run the other way');
  assert.equal(at(leftLit, 20, 40), at(rightLit, 290, 40),
    'the two directions must be mirror images of one another');

  // A line on an exact pixel row has zero sub-pixel fraction, so the companion
  // pixel takes weight 0 and the row below is untouched. Off-row, it is not.
  const onRow = fresh();
  drawNativeGradientLine(onRow, 10 * F, 40 * F, 300 * F, 40 * F, 0xffff);
  assert.ok(at(onRow, 150, 40) > 200, 'the line itself must be drawn');
  // NOT zero. The blend table divides by 256, not 255, so screen(0,0) is
  // 255 - ((255*255) >> 8) = 1. The original lifts the zero-weight companion
  // pixel one unit off black, and the port must reproduce that floor.
  assert.equal(at(onRow, 150, 41), 1,
    'a zero-weight companion pixel takes the blend floor of 1, not 0');
  const offRow = fresh();
  drawNativeGradientLine(offRow, 10 * F, 40 * F + 0x8000, 300 * F, 40 * F + 0x8000, 0xffff);
  assert.ok(at(offRow, 150, 41) > 0, 'a half-pixel offset must light the companion row');

  // A zero intensity pair draws nothing at all, and so does a degenerate line.
  const blank = fresh();
  drawNativeGradientLine(blank, 10 * F, 40 * F, 300 * F, 40 * F, 0x0000);
  drawNativeGradientLine(blank, 50 * F, 50 * F, 50 * F, 50 * F, 0xffff);
  // The early-out is BEFORE any write, so unlike the companion pixel above
  // these leave true zero rather than the blend floor.
  assert.ok(blank.every((v) => v === 0),
    'zero intensity and zero length return before writing, so no blend floor');

  // Clipping is inset one pixel from the screen on every side.
  assert.deepEqual(
    { x0: NATIVE_LINE_CLIP.xMin / F, x1: NATIVE_LINE_CLIP.xMax / F,
      y0: NATIVE_LINE_CLIP.yMin / F, y1: NATIVE_LINE_CLIP.yMax / F },
    { x0: 1, x1: 318, y0: 1, y1: 198 },
    'the clip rectangle is [1,318]x[1,198], one pixel in from 320x200',
  );
  const clipped = fresh();
  drawNativeClippedGradientLine(clipped, -400 * F, 40 * F, 700 * F, 40 * F, 0xffff);
  assert.equal(at(clipped, 0, 40), 0, 'column 0 is outside the clip rectangle');
  assert.ok(at(clipped, 1, 40) > 0, 'column 1 is the first drawable column');
  assert.equal(at(clipped, 319, 40), 0, 'column 319 is outside the clip rectangle');

  // Screen blending saturates towards white rather than wrapping.
  const twice = fresh();
  for (let n = 0; n < 12; n += 1) {
    drawNativeGradientLine(twice, 10 * F, 60 * F, 300 * F, 60 * F, 0xffff);
  }
  assert.ok(at(twice, 150, 60) >= at(onRow, 150, 60),
    'repeated screen blending must never darken a pixel');
  assert.ok(twice.every((v) => v <= 255), 'screen blending cannot exceed 255');
});

// FUN_0040d0f3. Section 06 frames the projected mesh, so a wrong box is a
// plausible-looking rectangle rather than an obvious failure.
// EVIDENCE-TEST: zilog.section06.bounds [PROVEN]
test('S6-B: projected bounds clamp to the 320x200 viewport', () => {
  const inside = Float32Array.from([
    30, 40, 1, 120, 25, 1, 75, 160, 1,
  ]);
  assert.deepEqual(projectedBounds(inside), { minX: 30, maxX: 120, minY: 25, maxY: 160 });

  // Points off every edge clamp to the inclusive viewport, not to the point.
  const outside = Float32Array.from([
    -50, -30, 1, 400, 260, 1, 160, 100, 1,
  ]);
  assert.deepEqual(projectedBounds(outside), { minX: 0, maxX: 319, minY: 0, maxY: 199 },
    'clamps are 0/319 and 0/199, the inclusive pixel indices');

  // A single point is a degenerate but valid box.
  assert.deepEqual(projectedBounds(Float32Array.from([12, 34, 1])),
    { minX: 12, maxX: 12, minY: 34, maxY: 34 });
});

// Section 06's frame: two nested rectangles round the projected bounds.
// EVIDENCE-TEST: zilog.section06.bounds [PROVEN]
test('S6-F: the frame is two nested rectangles with an alternating gradient', () => {
  const at = (rgba, x, y) => rgba[(y * 320 + x) * 4];
  const points = Float32Array.from([80, 60, 1, 240, 60, 1, 240, 140, 1, 80, 140, 1]);

  const rgba = new Uint8ClampedArray(320 * 200 * 4);
  const result = renderSection06Frame(rgba, points, SECTION06_INTENSITY_START);
  assert.equal(result.drawn, 8, 'the section issues exactly eight line calls');
  assert.deepEqual(result.bounds, { minX: 80, maxX: 240, minY: 60, maxY: 140 });

  // Four lines sit on the bounds and four are inset five pixels inward.
  assert.equal(SECTION06_FRAME.filter((l) => l.box === 'bounds').length, 4);
  assert.equal(SECTION06_FRAME.filter((l) => l.box === 'inset5').length, 4);
  assert.ok(at(rgba, 150, 60) > 1, 'the outer top edge is drawn on minY');
  assert.ok(at(rgba, 150, 65) > 1, 'the inner top edge is drawn five pixels in');
  // Untouched rows stay at true zero. The blend floor of 1 appears only where
  // the rasteriser actually writes -- on each line's companion pixel -- so the
  // gap between the two edges distinguishes "not drawn" from "drawn dark".
  assert.equal(at(rgba, 150, 63), 0, 'no third line between the two edges');
  assert.equal(at(rgba, 150, 61), 1,
    "the outer edge's companion pixel takes the blend floor");

  // The two boxes run in opposite phase: the outer top edge lights endpoint 1
  // and the inner top edge endpoint 2, so they brighten towards opposite ends.
  const outerTop = SECTION06_FRAME.find((l) => l.box === 'bounds' && l.to[1] === 'minY');
  const innerTop = SECTION06_FRAME.find((l) => l.box === 'inset5' && l.to[1] === 'minY');
  assert.notEqual(outerTop.lit, innerTop.lit, 'the nested boxes are in opposite phase');
  assert.ok(at(rgba, 95, 60) > at(rgba, 225, 60), 'the outer top edge lights endpoint 1');
  assert.ok(at(rgba, 225, 65) > at(rgba, 95, 65), 'the inner top edge lights endpoint 2');

  // A fully faded frame writes nothing at all, including no blend floor.
  const dark = new Uint8ClampedArray(320 * 200 * 4);
  const none = renderSection06Frame(dark, points, 0);
  assert.equal(none.drawn, 0, 'a zero intensity issues no line calls');
  assert.ok(dark.every((v) => v === 0), 'and therefore leaves the buffer untouched');
});

// EVIDENCE-TEST: zilog.section06.bounds [PROVEN]
test('S6-I: the frame intensity decays by FSUBR past effect row 1968', () => {
  assert.equal(SECTION06_INTENSITY_START, 255, 'the section enters at 255.0');
  // Gated: nothing fades before the threshold, however large the step.
  assert.equal(advanceSection06Intensity(255, 100, 1968), 255,
    'row 1968 itself is still inside the hold (the compare is JLE)');
  assert.equal(advanceSection06Intensity(255, 3, 1969), 243,
    'past the gate it falls by framestep * 4');
  // FSUBR is mem - ST(0). The reversed reading would give step*4 - intensity,
  // which is negative here and would clamp to 0 instead of decaying smoothly.
  assert.ok(advanceSection06Intensity(255, 3, 2000) < 255,
    'the frame must fade, not brighten');
  assert.equal(advanceSection06Intensity(2, 3, 2000), 0, 'and clamps at zero');
  assert.equal(advanceSection06Intensity(0, 3, 2000), 0, 'staying there');
});

// EVIDENCE-TEST: zilog.section06.bounds [PROVEN]
test('S6-C: the section camera differs from section 01 in exactly the z offset', () => {
  const camera = section06Camera(500);
  // Same stack slots as section 01 (0x00402f05-0x00402f1d vs 0x00401894), and
  // only the z offset differs: 3.0 here, 6.5 there.
  assert.equal(camera.centerX, 160);
  assert.equal(camera.centerY, 100);
  assert.equal(camera.focalLength, 140);
  assert.equal(camera.zOffset, 3, 'section 06 projects from 3.0, not section 01\'s 6.5');

  // Three sines of the section clock at 0.01 / 0.02 / 0.03, each halved.
  for (const [key, rate] of [['angleXY', 0.01], ['angleXZ', 0.02], ['angleYZ', 0.03]]) {
    assert.ok(Math.abs(camera[key] - Math.sin(500 * rate) * 0.5) < 1e-12,
      `${key} is sin(row * ${rate}) * 0.5`);
    assert.ok(Math.abs(camera[key]) <= 0.5, 'and is therefore bounded by the 0.5 factor');
  }
  assert.notEqual(section06Camera(0).angleXY, section06Camera(300).angleXY,
    'the camera must actually move with the clock');
});

// EVIDENCE-TEST: zilog.section06.bounds [PROVEN]
test('S6-N: the section draws its mesh through mode 9 and then frames it', () => {
  const points = Float32Array.from([0, 0, 0, 40, 0, 0, 0, 40, 0, 0, 0, 40, -40, -40, -40]);
  const mesh = { points, pointCount: 5 };
  const colours = new Uint8ClampedArray(5 * 4).fill(200);

  const frame = renderSection06Native(mesh, colours, 500);
  assert.equal(frame.width, 320);
  assert.equal(frame.height, 200);
  assert.equal(frame.frameLines, 8, 'the frame is always eight lines');
  assert.ok(frame.pointSprites > 0, 'mode 9 must actually draw the mesh');
  // Section 06 reveals nothing: every point is a candidate, unlike section 01.
  assert.ok(frame.pointSprites <= mesh.pointCount);
  for (const key of ['minX', 'maxX', 'minY', 'maxY']) {
    assert.ok(Number.isFinite(frame.bounds[key]), `${key} must be finite`);
  }
  assert.ok(frame.bounds.minX >= 0 && frame.bounds.maxX <= 319);
  assert.ok(frame.bounds.minY >= 0 && frame.bounds.maxY <= 199);

  // A supplied background survives underneath the mesh and the frame.
  const background = new Uint8ClampedArray(320 * 200 * 4).fill(7);
  const over = renderSection06Native(mesh, colours, 500, { background });
  assert.equal(over.rgba[0], 7, 'the background is copied before anything is drawn');
  assert.ok(over.pointSprites > 0);
});
