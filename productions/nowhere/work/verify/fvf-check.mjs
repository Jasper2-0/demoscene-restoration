#!/usr/bin/env node
// fvf-check.mjs — the vertex-format arithmetic of the shared minid3d7 shim
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/fvf-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  fvfStride / fvfColorOffset / makeVertexScratch outputs for every
//             FVF the shim claims to support, plus the byte layout a scratch
//             buffer actually produces.
// UNITS       bytes (offsets, strides), dword indices (colorIndex).
//
// WHY THIS EXISTS. Adding FVF 0x252 to a shim that ALREADY SHIPS in another
// production (lost vegas) is the dangerous kind of change: it touches the
// arithmetic every existing draw call depends on. `fvfColorOffset` replaced a
// hardcoded `rhw ? 16 : 12` in two places, so a mistake there would move the
// colour and both texture coordinate pairs of every vertex in a shipped site,
// and the failure would look like a renderer bug in a production nobody was
// editing. The first property below therefore pins the two OLD formats to
// their historic numbers, independently of the helper — the point is not that
// the helper agrees with itself.
//
// PAIRING AND COVERAGE  all three supported FVFs, each checked for stride,
//             colour offset, colorIndex/base agreement, and the byte layout
//             of a two-vertex scratch buffer written through the public API.
//             Unsupported FVFs must throw rather than return a wrong number.
// VALIDATION  FVF_CHECK_SABOTAGE=offset shifts fvfColorOffset for 0x252 by
//             four bytes; the layout property fails (verified 2026-08-23).
// FALSE FINDING PREVENTED  a silent regression in lost vegas caused by
//             generalising its vertex arithmetic for a second production.
// LIMITATIONS  pure arithmetic and buffer layout; it does not run WebGL, so
//             it cannot prove the attribute pointers reach the shader
//             correctly. web/test/minid3d7_test.html covers that in a browser.
// STATUS      active
import {
  fvfStride, fvfColorOffset, makeVertexScratch, rhwOf,
  FVF_XYZ_DIFFUSE_TEX2, FVF_XYZRHW_DIFFUSE_TEX2, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
} from '../../web/js/shared/minid3d7.js';

const SABOTAGE = process.env.FVF_CHECK_SABOTAGE ?? '';
let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

const colorOffset = (fvf) => {
  const v = fvfColorOffset(fvf);
  return SABOTAGE === 'offset' && fvf === FVF_XYZ_NORMAL_DIFFUSE_TEX2 ? v + 4 : v;
};

// --- property 1: the pre-existing formats keep their historic numbers ------
// Written as literals on purpose. These are what lost vegas has been shipping.
{
  const historic = [
    ['0x242 XYZ|DIFFUSE|TEX2', FVF_XYZ_DIFFUSE_TEX2, 32, 12, false],
    ['0x244 XYZRHW|DIFFUSE|TEX2', FVF_XYZRHW_DIFFUSE_TEX2, 36, 16, true],
  ];
  for (const [name, fvf, stride, cOff, rhw] of historic) {
    if (fvfStride(fvf) !== stride) fail(`${name}: stride ${fvfStride(fvf)}, historic value is ${stride}`);
    if (fvfColorOffset(fvf) !== cOff) fail(`${name}: colour offset ${fvfColorOffset(fvf)}, historic value is ${cOff}`);
    if (rhwOf(fvf) !== rhw) fail(`${name}: rhwOf is ${rhwOf(fvf)}, expected ${rhw}`);
  }
  ok('the two formats lost vegas ships keep their historic stride and colour offset');
}

// --- property 2: the new format matches the engine's own record -----------
// Zeus builds 0x252 vertices as pos(3f) normal(3f) diffuse(dw) uv1(2f) uv2(2f).
{
  const fvf = FVF_XYZ_NORMAL_DIFFUSE_TEX2;
  if (fvfStride(fvf) !== 44) fail(`0x252: stride ${fvfStride(fvf)}, expected 44`);
  if (fvfColorOffset(fvf) !== 24) fail(`0x252: colour offset ${fvfColorOffset(fvf)}, expected 24 (12 pos + 12 normal)`);
  if (rhwOf(fvf) !== false) fail('0x252 must not be treated as pre-transformed');
  ok('0x252 is 44 bytes with the colour at +24, as Zeus lays it out');
}

// --- property 3: scratch buffers place fields where the offsets say --------
{
  for (const [name, fvf] of [
    ['0x242', FVF_XYZ_DIFFUSE_TEX2],
    ['0x244', FVF_XYZRHW_DIFFUSE_TEX2],
    ['0x252', FVF_XYZ_NORMAL_DIFFUSE_TEX2],
  ]) {
    const s = makeVertexScratch(fvf, 2);
    if (s.bytes.length !== fvfStride(fvf) * 2) fail(`${name}: scratch is ${s.bytes.length} bytes for 2 vertices, expected ${fvfStride(fvf) * 2}`);
    // Write a sentinel colour into vertex 1 and confirm it lands at
    // stride + colourOffset, read back through the raw byte view.
    const sentinel = 0xaabbccdd;
    s.u32[s.colorIndex(1)] = sentinel;
    const at = fvfStride(fvf) + colorOffset(fvf);
    const dv = new DataView(s.bytes.buffer);
    const got = dv.getUint32(at, true);
    if (got !== sentinel) {
      fail(`${name}: colour for vertex 1 is not at byte ${at} (found 0x${got.toString(16).padStart(8, '0')})`);
    }
    if (s.base(1) !== (fvfStride(fvf) >> 2)) fail(`${name}: base(1) is ${s.base(1)}, expected ${fvfStride(fvf) >> 2}`);
  }
  ok('scratch buffers place the colour dword where the offset helper says');
}

// --- property 4: unsupported formats throw rather than guess ---------------
{
  let threw = 0;
  for (const bad of [0x000, 0x142, 0x252 | 0x400]) {
    try { fvfStride(bad); } catch { threw++; continue; }
    fail(`fvfStride(0x${bad.toString(16)}) returned a value for an unsupported format`);
  }
  for (const bad of [0x000, 0x142]) {
    try { fvfColorOffset(bad); } catch { threw++; continue; }
    fail(`fvfColorOffset(0x${bad.toString(16)}) returned a value for an unsupported format`);
  }
  if (threw === 5) ok('unsupported FVFs throw from both helpers');
}

if (failures) { console.error(`${failures} property check(s) failed`); process.exit(1); }
console.log('all FVF properties hold');
