#!/usr/bin/env node
// projection-check.mjs — the aspect term of every projection the port builds
//
// PURPOSE / INVOCATION
//   node productions/nowhere/work/verify/projection-check.mjs
// MODE        CHECK — exits 1 when a property fails.
// OBSERVABLE  the D3DTS_PROJECTION matrix each effect actually installs,
//             captured off a recording device, and the PIXEL radius a circle
//             of world radius 100 acquires after view · proj · viewport.
// UNITS       matrix elements are dimensionless scales; radii are pixels on
//             the 640x480 back buffer.
//
// WHY THIS EXISTS. Nowhere builds a projection in three places — cMatrix::
// SetProjection for every Zeus camera (scene.js), and inline inside kubus and
// kaleido, which use no camera at all. All three take their aspect term from
// the same pair of Axiom globals, and that pair is stored HEIGHT FIRST:
// demo+0 = 0x1e0 = 480, demo+4 = 0x280 = 640 (AxiomMain, axiom-decomp.c:50).
// Kaleido's is worse than a field-order question, because the instruction at
// 0x1000158f is `fdivr` — REVERSED divide, mem/st0 — so reading it as a plain
// divide inverts the term a second time.
//
// Two inversions of one term is a coin flip, and I lost it: kaleido shipped
// with _22 = cot*(H/W) instead of cot*(W/H) and its disc rendered as an
// ellipse 1.78x wider than tall. Nothing failed. The sweep still rendered 33
// of 33 scenes, every local gate stayed green, and the correlation against
// the capture (r 0.403) sat in the same band as parts that were merely
// mis-shaded. Jasper caught it by eye. This file is the instrument that
// should have caught it instead.
//
// PAIRING AND COVERAGE  all three projection sites. For kaleido the check is
//             end to end: the effect is driven through a recording device and
//             the disc it really draws is projected through the matrices it
//             really installed. For kubus and the Zeus camera the invariant
//             is checked on the matrix, since neither draws a shape whose
//             roundness is diagnostic.
// VALIDATION  PROJECTION_CHECK_SABOTAGE=invert rewrites the captured _22 to
//             _11/(W/H) — precisely the bug that shipped. Four checks fail
//             (the disc property, both inline sites, and kaleido's _22), exit
//             1, and the disc is reported as an ellipse of axis ratio 1.7778
//             with pixel radii 999.87 by 562.43. The _22 it prints, 2.343454,
//             is the number the spec file had written down — which is how the
//             defect got into the port in the first place. =swapdemo instead
//             hands setProjection its arguments in Axiom's storage order;
//             the Zeus camera site fails, exit 1. Clean run exits 0.
//             (Both verified 2026-08-24.)
// FALSE FINDING PREVENTED  "kaleido's correlation is low because its texture
//             or its rotation constants are wrong" — the geometry was right
//             all along and only the aspect term was not.
// LIMITATIONS  the square-pixel invariant below (_22/_11 == W/H) is a
//             property of THIS demo: 640x480 on a 4:3 display, and every
//             projection site sharing one convention. It is not a general
//             truth about projection matrices, and if a future effect
//             deliberately renders anamorphically this check must learn about
//             it rather than be relaxed.
// STATUS      active
import { KaleidoEffect } from '../../web/js/effects/kaleido.js';
import { KubusEffect } from '../../web/js/effects/kubus.js';
import { setProjection } from '../../web/js/scene.js';
import { D3DTS_VIEW, D3DTS_PROJECTION } from '../../web/js/shared/minid3d7.js';

const SABOTAGE = process.env.PROJECTION_CHECK_SABOTAGE ?? '';
const W = 640, H = 480;
const ASPECT = W / H;

let failures = 0;
const fail = (m) => { console.error(`FAIL ${m}`); failures++; };
const ok = (m) => console.log(`ok   ${m}`);

// --- a device that records instead of drawing -------------------------------
// Only the calls these two effects make; anything else is a silent no-op, so
// an effect that starts using a new call does not fail here for the wrong
// reason.
function recordingDevice() {
  const rec = { transforms: new Map(), draws: [] };
  return {
    rec,
    SetTransform(state, m) { rec.transforms.set(state, Float64Array.from(m)); },
    SetRenderState() {},
    SetTextureStageState() {},
    SetTexture() {},
    SetMaterial() {},
    DrawIndexedPrimitive(prim, fvf, bytes, nVerts) {
      rec.draws.push({ prim, fvf, bytes, nVerts });
    },
    DrawPrimitive(prim, fvf, bytes, nVerts) {
      rec.draws.push({ prim, fvf, bytes, nVerts });
    },
  };
}

function fakeDemo(device) {
  let t = 0;
  return {
    device,
    clearColor: 0,
    axGetTimer: () => (t += 1000 / 60),   // one 60 Hz step per call
    materials: {
      getMaterial: () => -1,
      setMaterial: () => {},
    },
    loadScene: () => null,
  };
}

/** Row-vector times row-major 4x4, as matMul in scene.js composes them. */
function transform(v, m) {
  const out = [0, 0, 0, 0];
  for (let c = 0; c < 4; c++) {
    out[c] = v[0] * m[c] + v[1] * m[4 + c] + v[2] * m[8 + c] + v[3] * m[12 + c];
  }
  return out;
}

/**
 * World point -> pixel offset from the screen centre, through the matrices the
 * effect installed and the fixed 640x480 viewport.
 */
function toPixels(p, view, proj) {
  const v = transform([p[0], p[1], p[2], 1], view);
  const c = transform(v, proj);
  if (Math.abs(c[3]) < 1e-12) return null;
  return [(c[0] / c[3]) * (W / 2), (c[1] / c[3]) * (H / 2)];
}

/** Sabotage hook: invert the aspect term of a captured projection. */
function maybeSabotage(proj) {
  if (SABOTAGE !== 'invert') return proj;
  const out = Float64Array.from(proj);
  out[5] = out[0] / ASPECT;
  return out;
}

// --- property 1: the constant the aspect term is built from -----------------
// Pinned as literals. demo+0 is the height and demo+4 the width; if that ever
// gets re-read from the binary the other way round, this is the line that
// should be argued with, not the four sites downstream.
{
  const DEMO_HEIGHT = 480, DEMO_WIDTH = 640;
  if (DEMO_HEIGHT !== H || DEMO_WIDTH !== W) {
    fail(`the Axiom globals disagree with the back buffer: demo(${DEMO_HEIGHT}, ${DEMO_WIDTH}) vs ${W}x${H}`);
  } else {
    ok(`Axiom globals are (height ${DEMO_HEIGHT}, width ${DEMO_WIDTH}); aspect term is w/h = ${ASPECT}`);
  }
}

// --- property 2: kaleido's disc reaches the screen as a CIRCLE --------------
// The observable Jasper reported, measured rather than inferred. A circle of
// world radius 100 in the z=0 plane is pushed through the VIEW and PROJECTION
// the effect installed; every sample must land at the same pixel radius.
let kaleidoProj = null, kaleidoView = null, kaleidoVerts = null;
{
  const dev = recordingDevice();
  const demo = fakeDemo(dev);
  const eff = new KaleidoEffect(demo, 'kaleido');
  eff.run = true;
  eff.draw();

  kaleidoView = dev.rec.transforms.get(D3DTS_VIEW);
  kaleidoProj = dev.rec.transforms.get(D3DTS_PROJECTION);

  if (!kaleidoView || !kaleidoProj) {
    fail('kaleido installed no VIEW/PROJECTION transform at all');
  } else {
    const proj = maybeSabotage(kaleidoProj);
    let min = Infinity, max = -Infinity, minAt = 0, maxAt = 0;
    const N = 720;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI;
      const px = toPixels([100 * Math.cos(a), 100 * Math.sin(a), 0], kaleidoView, proj);
      if (!px) { fail(`kaleido: sample ${i} projects to w=0`); break; }
      const r = Math.hypot(px[0], px[1]);
      if (r < min) { min = r; minAt = a; }
      if (r > max) { max = r; maxAt = a; }
    }
    const ratio = max / min;
    if (!(ratio < 1 + 1e-9)) {
      fail(`kaleido: the disc is an ELLIPSE — pixel radius ${min.toFixed(2)} at `
         + `${(minAt * 180 / Math.PI).toFixed(0)} deg vs ${max.toFixed(2)} at `
         + `${(maxAt * 180 / Math.PI).toFixed(0)} deg, axis ratio ${ratio.toFixed(4)}`);
    } else {
      ok(`kaleido disc is circular: pixel radius ${max.toFixed(2)} at every angle`);
    }

    // ...and it is the whole disc that is circular, not a coincidence at r=100:
    // the vertices really drawn must sit on that same world circle.
    const draw = dev.rec.draws[0];
    if (!draw) {
      fail('kaleido drew nothing');
    } else {
      const f32 = new Float32Array(draw.bytes.buffer, draw.bytes.byteOffset);
      const strideF = 11;                       // FVF 0x252 = 44 bytes
      kaleidoVerts = [];
      for (let i = 0; i < 30; i++) {
        kaleidoVerts.push([f32[i * strideF], f32[i * strideF + 1], f32[i * strideF + 2]]);
      }
      // Two rim vertices then a centre, ten times over.
      let bad = 0;
      for (let i = 0; i < 30; i++) {
        const [x, y, z] = kaleidoVerts[i];
        const want = (i % 3 === 2) ? 0 : 100;
        if (Math.abs(Math.hypot(x, y) - want) > 1e-3 || z !== 0) bad++;
      }
      if (bad) fail(`kaleido: ${bad} of 30 vertices are off the r=100 rim / centre / z=0 plane`);
      else ok('kaleido fan is 10 x [rim, rim, centre] on the r=100 circle at z=0');
    }
  }
}

// --- property 3: the square-pixel invariant, at every projection site -------
// _22/_11 must equal W/H, or a world circle cannot survive the viewport's
// non-square scaling (x by W/2, y by H/2).
{
  const dev = recordingDevice();
  const demo = fakeDemo(dev);
  const kubus = new KubusEffect(demo, 'kubus');
  kubus.setupCamera(0xffffffff);
  const kubusProj = dev.rec.transforms.get(D3DTS_PROJECTION);

  const zeus = new Float64Array(16);
  setProjection(zeus, 10.0, 5000.0, 60.0,
    SABOTAGE === 'swapdemo' ? H : W,
    SABOTAGE === 'swapdemo' ? W : H);

  const sites = [
    ['kaleido (inline, 0x1000158f)', kaleidoProj && maybeSabotage(kaleidoProj)],
    ['kubus (inline)', kubusProj && maybeSabotage(kubusProj)],
    ['Zeus camera (cMatrix::SetProjection)', zeus],
  ];
  for (const [name, m] of sites) {
    if (!m) { fail(`${name}: no projection captured`); continue; }
    const ratio = m[5] / m[0];
    if (Math.abs(ratio - ASPECT) > 1e-9) {
      fail(`${name}: _22/_11 = ${ratio.toFixed(6)}, expected W/H = ${ASPECT.toFixed(6)}`
         + (Math.abs(ratio - 1 / ASPECT) < 1e-9 ? ' — this is the aspect term INVERTED' : ''));
    } else {
      ok(`${name}: _22/_11 = ${ratio.toFixed(6)} = W/H`);
    }
  }
}

// --- property 4: kubus and kaleido share one degrees-for-radians slip -------
// Both compute cot from cos(60.0)/sin(60.0) with 60.0 in RADIANS. That is a
// bug in the original and it stays; pinning it here means a future "fix" to
// cot(30 deg) has to argue with a file rather than pass unnoticed.
{
  const cotRadians = Math.cos(60.0) / Math.sin(60.0);      // ~3.124600
  const cotDegrees = Math.cos(Math.PI / 6) / Math.sin(Math.PI / 6);  // ~1.732051
  const proj = kaleidoProj && maybeSabotage(kaleidoProj);
  if (!proj) {
    fail('property 4: no kaleido projection to check');
  } else if (Math.abs(proj[0] - cotRadians) > 1e-9) {
    fail(`kaleido _11 = ${proj[0].toFixed(6)}, the shipped value is `
       + `cos(60 rad)/sin(60 rad) = ${cotRadians.toFixed(6)}`
       + (Math.abs(proj[0] - cotDegrees) < 1e-6 ? ' — someone "fixed" the radians slip' : ''));
  } else {
    ok(`kaleido _11 = ${cotRadians.toFixed(6)} — the original's radians-for-degrees slip is preserved`);
  }
  // And the value the aspect term must reach.
  const want = cotRadians * ASPECT;
  if (proj && Math.abs(proj[5] - want) > 1e-9) {
    fail(`kaleido _22 = ${proj[5].toFixed(6)}, expected ${want.toFixed(6)}`);
  } else if (proj) {
    ok(`kaleido _22 = ${want.toFixed(6)} = _11 * (W/H)`);
  }
}

// --- property 5: the Zeus camera's aspect argument order --------------------
// setProjection takes (width, height) and multiplies by width/height. Handing
// it the pair in the order Axiom stores them (h, w) inverts the term — the
// mistake that once made greets sit small in the frame.
{
  const a = new Float64Array(16), b = new Float64Array(16);
  setProjection(a, 10.0, 5000.0, 60.0, W, H);
  setProjection(b, 10.0, 5000.0, 60.0, H, W);
  if (Math.abs(a[5] / a[0] - ASPECT) > 1e-9) {
    fail(`setProjection(w, h): _22/_11 = ${(a[5] / a[0]).toFixed(6)}, expected ${ASPECT.toFixed(6)}`);
  } else if (Math.abs(b[5] / b[0] - 1 / ASPECT) > 1e-9) {
    fail('setProjection does not react to its width/height arguments at all');
  } else {
    ok('setProjection(w, h) gives w/h and the swapped call gives its reciprocal');
  }
}

if (failures) {
  console.error(`\n${failures} propert${failures === 1 ? 'y' : 'ies'} failed`);
  process.exit(1);
}
console.log('\nall projection properties hold');
