#!/usr/bin/env node
// materials-check.mjs — the render state Axiom's managers emit
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/materials-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  the ORDERED sequence of device calls (SetRenderState,
//             SetTextureStageState, SetTexture) that web/js/materials.js
//             emits for a given material or Set() invocation, captured by a
//             recording stand-in for the device.
// UNITS       raw D3D7 enum values, as the original passes them.
//
// WHY THE SEQUENCE AND NOT THE FINAL STATE. SetMaterial writes stage-1
// COLOROP twice for a two-texture material — DISABLE first, then ADD or
// MODULATE — and binding an alpha texture turns blending on as a side effect
// partway through. A port that produced the right FINAL state by a different
// route would diverge the moment an effect relies on inherited state, which
// several of them do (anim and picture set no blend state of their own at
// all). So the call order is the thing worth pinning.
//
// PAIRING AND COVERAGE  the Nth emitted call is compared with the Nth
//             expected call; a length mismatch fails before the comparison,
//             so extra or missing calls cannot pass. Covers: no-texture,
//             primary-only, primary+secondary with and without modulate,
//             additive vs opaque, alpha-texture side effects, and all four
//             Set() commands including their unknown-value cases.
// VALIDATION  MATERIALS_CHECK_SABOTAGE=addop makes the two-texture path emit
//             MODULATE where the engine emits ADD — the default nobody would
//             guess — and that fails property 3 (verified 2026-08-23).
// FALSE FINDING PREVENTED  shipping ADD-vs-MODULATE the wrong way round,
//             which is invisible on single-texture materials and turns every
//             two-stage surface in the demo into the wrong blend.
// LIMITATIONS  no GL is involved: this proves what the managers ASK the
//             device to do, not what the device then does with it.
// STATUS      active
import {
  Texture, Material, TextureManager, MaterialManager, Set as AxSet,
  ENV_NONE, decodePcxAsAlpha, pow2Up,
} from '../../web/js/materials.js';
import {
  D3DRS_ZWRITEENABLE, D3DRS_SRCBLEND, D3DRS_DESTBLEND, D3DRS_CULLMODE,
  D3DRS_ALPHABLENDENABLE, D3DBLEND_ONE, D3DBLEND_SRCALPHA, D3DBLEND_INVSRCALPHA,
  D3DTSS_COLOROP, D3DTSS_ADDRESS, D3DTOP_DISABLE, D3DTOP_MODULATE, D3DTOP_ADD,
  D3DTADDRESS_WRAP, D3DTADDRESS_CLAMP, D3DCULL_NONE, D3DCULL_CW, D3DCULL_CCW,
} from '../../web/js/shared/minid3d7.js';

const SABOTAGE = process.env.MATERIALS_CHECK_SABOTAGE ?? '';
let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

/** Records every call in order; that record IS the observable. */
class RecordingDevice {
  constructor() { this.log = []; }
  SetRenderState(state, value) { this.log.push(`RS(${state},${value})`); }
  SetTextureStageState(stage, type, value) { this.log.push(`TSS(${stage},${type},${value})`); }
  SetTexture(stage, tex) { this.log.push(`TEX(${stage},${tex === null ? 'null' : tex})`); }
}

const expectSequence = (label, got, want) => {
  if (got.length !== want.length) {
    fail(`${label}: emitted ${got.length} calls, expected ${want.length}\n  got:  ${got.join(' ')}\n  want: ${want.join(' ')}`);
    return;
  }
  for (let i = 0; i < want.length; i++) {
    if (got[i] !== want[i]) {
      fail(`${label}: call ${i} is ${got[i]}, expected ${want[i]}\n  got:  ${got.join(' ')}\n  want: ${want.join(' ')}`);
      return;
    }
  }
};

function makeManagers() {
  const dev = new RecordingDevice();
  const tm = new TextureManager(dev);
  const mm = new MaterialManager(dev, tm);
  const opaque = tm.add(new Texture('opaque', { stage: 0, glTexture: 'T0' }));
  const second = tm.add(new Texture('second', { stage: 1, glTexture: 'T1' }));
  const alpha = tm.add(new Texture('alpha', { stage: 0, hasAlpha: true, glTexture: 'TA' }));
  return { dev, tm, mm, opaque, second, alpha };
}

// --- property 1: a material with no textures --------------------------------
{
  const { dev, mm } = makeManagers();
  const id = mm.add(new Material('empty'));
  mm.setMaterial(id);
  expectSequence('empty material', dev.log, [
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(0,null)',
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(1,null)',
    `RS(${D3DRS_CULLMODE},${D3DCULL_CCW})`,
    `RS(${D3DRS_ZWRITEENABLE},1)`,
    `RS(${D3DRS_ALPHABLENDENABLE},0)`,
  ]);
  ok('a texture-less material disables both stages and leaves depth writing on');
}

// --- property 2: primary only, opaque --------------------------------------
{
  const { dev, mm, opaque } = makeManagers();
  const id = mm.add(new Material('flat', { primary: opaque }));
  mm.setMaterial(id);
  expectSequence('primary-only material', dev.log, [
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(0,T0)',
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(1,null)',
    `RS(${D3DRS_CULLMODE},${D3DCULL_CCW})`,
    `RS(${D3DRS_ZWRITEENABLE},1)`,
    `RS(${D3DRS_ALPHABLENDENABLE},0)`,
  ]);
  ok('a single-texture material binds stage 0 and disables stage 1');
}

// --- property 3: two textures — ADD is the DEFAULT, MODULATE is opt-in -----
{
  for (const [label, modulate, expectOp] of [
    ['calcenv (default)', false, SABOTAGE === 'addop' ? D3DTOP_MODULATE : D3DTOP_ADD],
    ['envmodulate', true, D3DTOP_MODULATE],
  ]) {
    const { dev, mm, opaque, second } = makeManagers();
    const id = mm.add(new Material('two', { primary: opaque, secondary: second, modulate }));
    mm.setMaterial(id);
    expectSequence(`two-texture material (${label})`, dev.log, [
      `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
      'TEX(0,T0)',
      'TEX(1,T1)',
      `TSS(1,${D3DTSS_COLOROP},${expectOp})`,
      `RS(${D3DRS_CULLMODE},${D3DCULL_CCW})`,
      `RS(${D3DRS_ZWRITEENABLE},1)`,
      `RS(${D3DRS_ALPHABLENDENABLE},0)`,
    ]);
  }
  ok('a second texture is ADDed by default and MODULATEd only with envmodulate');
}

// --- property 4: additive materials drop depth writes and go ONE:ONE -------
{
  const { dev, mm, opaque } = makeManagers();
  const id = mm.add(new Material('fire', { primary: opaque, additive: true, cull: D3DCULL_NONE }));
  mm.setMaterial(id);
  expectSequence('additive material', dev.log, [
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(0,T0)',
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(1,null)',
    `RS(${D3DRS_CULLMODE},${D3DCULL_NONE})`,
    `RS(${D3DRS_ZWRITEENABLE},0)`,
    `RS(${D3DRS_ALPHABLENDENABLE},1)`,
    `RS(${D3DRS_SRCBLEND},${D3DBLEND_ONE})`,
    `RS(${D3DRS_DESTBLEND},${D3DBLEND_ONE})`,
  ]);
  ok('an additive material sets ONE:ONE with depth writes off');
}

// --- property 5: an alpha texture turns blending on by itself --------------
{
  const { dev, mm, alpha } = makeManagers();
  const id = mm.add(new Material('sprite', { primary: alpha }));
  mm.setMaterial(id);
  const want = [
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    `RS(${D3DRS_ALPHABLENDENABLE},1)`,
    `RS(${D3DRS_SRCBLEND},${D3DBLEND_SRCALPHA})`,
    `RS(${D3DRS_DESTBLEND},${D3DBLEND_INVSRCALPHA})`,
    'TEX(0,TA)',
    `TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`,
    'TEX(1,null)',
    `RS(${D3DRS_CULLMODE},${D3DCULL_CCW})`,
    `RS(${D3DRS_ZWRITEENABLE},1)`,
    `RS(${D3DRS_ALPHABLENDENABLE},0)`,   // the material then turns it back off
  ];
  expectSequence('alpha texture', dev.log, want);
  ok('binding an alpha texture enables SRCALPHA blending before the material re-asserts its own');
}

// --- property 6: the Set() DSL ---------------------------------------------
{
  const cases = [
    [[1, 0], [`TSS(1,${D3DTSS_COLOROP},${D3DTOP_DISABLE})`]],
    [[1, 1], [`TSS(1,${D3DTSS_COLOROP},${D3DTOP_ADD})`]],
    [[1, 2], [`TSS(1,${D3DTSS_COLOROP},${D3DTOP_MODULATE})`]],
    [[1, 9], []],                                   // unknown value: nothing
    [[2, 0], [`TSS(0,${D3DTSS_ADDRESS},${D3DTADDRESS_CLAMP})`, `TSS(1,${D3DTSS_ADDRESS},${D3DTADDRESS_CLAMP})`]],
    [[2, 1], [`TSS(0,${D3DTSS_ADDRESS},${D3DTADDRESS_WRAP})`, `TSS(1,${D3DTSS_ADDRESS},${D3DTADDRESS_WRAP})`]],
    [[3, 0], [`RS(${D3DRS_CULLMODE},${D3DCULL_NONE})`]],
    [[3, 1], [`RS(${D3DRS_CULLMODE},${D3DCULL_CCW})`]],
    [[3, 2], [`RS(${D3DRS_CULLMODE},${D3DCULL_CW})`]],
    [[5, 0], [`RS(${D3DRS_ALPHABLENDENABLE},0)`]],
    [[5, 1], [`RS(${D3DRS_ALPHABLENDENABLE},1)`]],
    [[4, 1], []],                                   // unknown command: nothing
  ];
  for (const [[cmd, val], want] of cases) {
    const dev = new RecordingDevice();
    AxSet(dev, cmd, val);
    expectSequence(`Set(${cmd},${val})`, dev.log, want);
  }
  ok('the Set() DSL maps all four commands and ignores unknown pairs');
}

// --- property 7: PCX decodes to a white alpha mask -------------------------
// A hand-built 4x2 8-bit PCX with indices 0,1,254,255 / 0,0,0,0.
//
// NOTE ON THE FIXTURE: PCX has no "uncompressed" mode here — any byte with
// its top two bits set is a run marker, so indices 254 and 255 CANNOT be
// written literally and must be encoded as (0xc1, value) one-byte runs. The
// first version of this fixture wrote them raw and the check failed, which is
// the fixture being wrong rather than the decoder; encoding them properly is
// what makes the test exercise both the literal and the run path.
{
  const before = failures;
  const header = new Uint8Array(128);
  header[0] = 0x0a; header[1] = 5; header[2] = 1; header[3] = 8;
  new DataView(header.buffer).setUint16(4, 0, true);   // xmin
  new DataView(header.buffer).setUint16(6, 0, true);   // ymin
  new DataView(header.buffer).setUint16(8, 3, true);   // xmax
  new DataView(header.buffer).setUint16(10, 1, true);  // ymax
  header[65] = 1;                                      // planes
  new DataView(header.buffer).setUint16(66, 4, true);  // bytesPerLine
  // row 0: literal 0, literal 1, run(1)x254, run(1)x255 ; row 1: four literal 0s
  const body = new Uint8Array([0, 1, 0xc1, 254, 0xc1, 255, 0, 0, 0, 0]);
  const pcx = new Uint8Array(header.length + body.length);
  pcx.set(header); pcx.set(body, header.length);

  const { width, height, rgba } = decodePcxAsAlpha(pcx);
  if (width !== 4 || height !== 2) fail(`pcx: decoded ${width}x${height}, expected 4x2`);
  let allWhite = true;
  for (let i = 0; i < width * height; i++) {
    if (rgba[i * 4] !== 255 || rgba[i * 4 + 1] !== 255 || rgba[i * 4 + 2] !== 255) allWhite = false;
  }
  if (!allWhite) fail('pcx: RGB is not uniformly white — the palette must be discarded');
  const alphas = [rgba[3], rgba[7], rgba[11], rgba[15]];
  if (alphas.join(',') !== '255,254,1,0') fail(`pcx: alpha came out ${alphas.join(',')}, expected 255,254,1,0 (255 - index)`);
  if (failures === before) ok('PCX decodes to white RGB with alpha = 255 - palette index, through both the literal and the RLE path');
}

// --- property 8: power-of-two rounding -------------------------------------
{
  const cases = [[1, 1], [2, 2], [3, 4], [5, 8], [128, 128], [129, 256], [640, 1024], [480, 512]];
  for (const [n, want] of cases) {
    if (pow2Up(n) !== want) fail(`pow2Up(${n}) = ${pow2Up(n)}, expected ${want}`);
  }
  ok('pow2Up rounds up as the patched cAxTexture::Create does');
}

if (failures) { console.error(`${failures} property check(s) failed`); process.exit(1); }
console.log('all material properties hold');
