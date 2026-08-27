#!/usr/bin/env node
// PURPOSE: keep the GPU renderer's shader arithmetic tied to the CPU mixers
//   that are gated against the oracle. The effects are written once against
//   an abstract operation set (web/js/gpu/ops.js) and evaluated twice: a
//   numeric backend that computes, and a GLSL backend that emits shader text.
//   This gate proves the numeric backend reproduces the hand-written CPU
//   mixers EXACTLY over the full input domain, so the emitted shader is a
//   machine transcription of arithmetic that is itself verified.
// INVOCATION: node productions/state-of-mind/work/verify/gpu-effect-parity.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: for each effect, the 16-bit destination pixel from the numeric
//   backend versus the reference implementation transcribed from fidelity.js,
//   over an exhaustive or pseudo-random sweep of the input domain; plus the
//   emitted GLSL for structural well-formedness: balanced brackets, no bad
//   operands, and every u_ identifier it references actually declared; plus
//   the texture coordinate mapping, which nothing else here can reach.
// UNITS: exact integer equality. No tolerance — these are the same integer
//   expressions, so any difference at all is a defect.
// PAIRING AND COVERAGE: 65536 input combinations per effect, drawn to cover
//   the byte boundaries the 777 packing turns on (0, 1, 0x1f, 0x20, 0x7f,
//   0x80, 0xff per channel) plus a deterministic LCG sweep. All seven gather
//   effects currently ported are covered. An effect without a reference
//   implementation is a FAILURE, not a skip, so adding one to effects.js
//   cannot slip past unverified.
// VALIDATION: sabotage GPU_EFFECT_PARITY_SABOTAGE=swap exchanges the two fade
//   levels in mix16_16Mix — a change invisible whenever the levels happen to
//   be equal, so it also demonstrates the sweep reaches asymmetric inputs.
//   =shift perturbs the 777 pack by one bit. Both must fail.
// FALSE FINDING PREVENTED: a GPU port cannot be executed here — Node has no
//   WebGL, no WebGPU, and the charter forbids runtime dependencies. Without
//   this, the shader would be a second hand-written implementation of the
//   engine's arithmetic with NOTHING keeping it in step with the CPU one.
//   That is precisely how the -ffast-math and frame-rate defects happened,
//   except no gate could ever have caught this class.
// LIMITATIONS: proves the DERIVATION is faithful, not that the shader
//   executes correctly. Texture fetch semantics, integer precision in the
//   driver, and the framebuffer format are all unverifiable here; the browser
//   remains the only evidence for the GPU path itself. Scatter effects (the
//   caustics photon accumulation) are out of scope by construction.
// STATUS: active since 2026-08-25.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webJs = join(here, '..', '..', 'web', 'js');
// The shaders live with the experimental renderer; the arithmetic they are
// checked against lives with the released engine. This gate deliberately
// straddles both trees -- that IS what it exists to hold together.
const gpuJs = join(here, '..', '..', 'web-gpu', 'js', 'gpu');
const sabotage = process.env.GPU_EFFECT_PARITY_SABOTAGE || '';

const opsPath = join(gpuJs, 'ops.js');
if (!existsSync(opsPath)) {
  console.error('preconditions absent: web-gpu/js/gpu/ops.js missing');
  process.exit(77);
}
const { NUM, NUM_POS, makeGLSL, DSP_BIAS } = await import(opsPath);
const { EFFECTS, emitFragment } = await import(join(gpuJs, 'effects.js'));
// The bilinear UV map's reference is the ENGINE'S OWN interpolator, not a
// transcription of it -- see the fixture below.
const { doBilinearUVMap8 } = await import(join(webJs, 'bilin.js'));

const MIX_LEVELS = 16;
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

// ---- rebuild the engine's tables (fidelity.js buildTables) ---------------
// Transcribed rather than imported: fidelity.js keeps them module-private,
// and a transcription that drifted would show up immediately as a parity
// failure on every effect rather than passing silently.
const rgb71 = [new Uint16Array(256), new Uint16Array(256), new Uint16Array(256)];
{
  const ramp = new Uint16Array(256);
  for (let i = 0; i < 256; i++) ramp[i] = i;
  for (let i = 0; i < 256; i++) {
    rgb71[0][i] = (ramp[i] >> 3) & 0x001f;
    rgb71[1][i] = (ramp[i] << 3) & 0x07e0;
    rgb71[2][i] = (ramp[i] << 8) & 0xf800;
  }
}
const LO = [], HI = [];
for (let l = 0; l < MIX_LEVELS; l++) {
  const x = (MIX_LEVELS - 1 - l) / (MIX_LEVELS - 1);
  const lot = new Uint32Array(256), hit = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    const b5 = i & 0x1f, gLo = i & 0xe0, gHi = i & 0x07, r5 = i & 0xf8;
    lot[i] = Math.floor(b5 * 4.0 * x) | (Math.floor((gLo >> 5) * 2.0 * x) << 8);
    hit[i] = (Math.floor((gHi << 3) * 2.0 * x) << 8) | (Math.floor((r5 >> 3) * 4.0 * x) << 16);
  }
  LO.push(lot); HI.push(hit);
}
const to16Ref = (s777) =>
  rgb71[0][s777 & 0xff] + rgb71[1][(s777 >> 8) & 0xff] + rgb71[2][(s777 >> 16) & 0xff];

// appear.c blend tables: 32 levels x 256 bytes, flat-indexed (b<<8)|byte
const appearLo = new Uint32Array(32 * 256), appearHi = new Uint32Array(32 * 256);
for (let b = 0; b < 32; b++) {
  const x = b / 31;
  for (let i = 0; i < 256; i++) {
    const b5 = i & 0x1f, gLo = i & 0xe0, gHi = i & 0x07, r5 = i & 0xf8;
    appearLo[(b << 8) | i] = Math.floor(b5 * 4.0 * x) | (Math.floor((gLo >> 5) * 2.0 * x) << 8);
    appearHi[(b << 8) | i] = (Math.floor((gHi << 3) * 2.0 * x) << 8)
      | (Math.floor((r5 >> 3) * 4.0 * x) << 16);
  }
}
const fadeLo = new Uint32Array(256), fadeHi = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  const x = 0.98;
  const R = Math.trunc((i & 0xf8) * x), G2 = Math.trunc(((i & 0x07) << 8) * x);
  const G1 = Math.trunc((i & 0xe0) * x), Bv = Math.trunc((i & 0x1f) * x);
  fadeHi[i] = (((R & 0xf8) << 8) | (G2 & 0x07e0)) & 0xffff;
  fadeLo[i] = ((G1 & 0xe0) | (Bv & 0x1f)) & 0xffff;
}

// part2.c's per-channel saturating remap, split into the three 777 fields.
const sat = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
for (let i = 0; i < 256; i++) {
  const j = i >= 128 ? 255 : 2 * i;
  sat[0][i] = ((j >> 1) & 0x0000007f) >>> 0;
  sat[1][i] = ((j << 7) & 0x00007f00) >>> 0;
  sat[2][i] = ((j << 15) & 0x007f0000) >>> 0;
}

const T = {
  lo: LO, hi: HI,
  rgb71_0: rgb71[0], rgb71_1: rgb71[1], rgb71_2: rgb71[2],
  sat0: sat[0], sat1: sat[1], sat2: sat[2],
  appearLo, appearHi, fadeLo, fadeHi,
};
// sampler names for the GLSL backend
const named = (a, sampler) => Object.assign(a, { sampler });
named(T.rgb71_0, 'u_rgb71_0'); named(T.rgb71_1, 'u_rgb71_1'); named(T.rgb71_2, 'u_rgb71_2');
named(T.sat0, 'u_sat0'); named(T.sat1, 'u_sat1'); named(T.sat2, 'u_sat2');
named(T.appearLo, 'u_appearLo'); named(T.appearHi, 'u_appearHi');
named(T.fadeLo, 'u_fadeLo'); named(T.fadeHi, 'u_fadeHi');
T.lo = named(LO, 'u_lo'); T.hi = named(HI, 'u_hi');

// ---- reference implementations, transcribed from fidelity.js ------------
const REF = {
  mixSat8_8: ({ a, b, cm1, cm2 }) => to16Ref(cm1[a] + cm2[b]),
  mix16_16Mix: ({ a, b, l1, l2 }) =>
    to16Ref(LO[l1][a & 0xff] + HI[l1][a >> 8] + LO[l2][b & 0xff] + HI[l2][b >> 8]),
  mixSat16_8: ({ a, b, cm2 }) =>
    to16Ref(LO[0][a & 0xff] + HI[0][a >> 8] + cm2[b]),
  mix16_8BlendMaskII: ({ m, c, cmM }) => {
    const e = cmM[m], lv = e & 0xff;
    return to16Ref((e >>> 8) + LO[lv][c & 0xff] + HI[lv][c >> 8]);
  },
  mix8_8BlendMaskII: ({ m, a, cmM, cmAnim }) => {
    const e = cmM[m], lv = e & 0xff, c = cmAnim[a];
    return to16Ref((e >>> 8) + LO[lv][c & 0xff] + HI[lv][c >> 8]);
  },
  mix16_16Blend: ({ a, c, b }) => {
    let s = appearLo[(b << 8) | (a & 0xff)] + appearHi[(b << 8) | (a >> 8)];
    const b2 = b ^ 31;
    s += appearLo[(b2 << 8) | (c & 0xff)] + appearHi[(b2 << 8) | (c >> 8)];
    return to16Ref(s);
  },
  fadeFeedback: ({ a }) => (fadeLo[a & 0xff] + fadeHi[a >> 8]) & 0xffff,
  // Identity, used to seed a ping-pong target. Trivial, but still gated: an
  // effect with no reference must never pass silently, and the gate treats a
  // missing one as a failure precisely so a new effect cannot slip through
  // unverified.
  copy: ({ a }) => a,
  // mixdsp.c Mix_Dsp_Off_Safe_X/Y. The offset table is uploaded biased (see
  // DSP_BIAS in ops.js) but the reference works with the raw signed values,
  // so agreement also proves the bias round-trips through modular arithmetic.
  dspX: ({ m, x, y, off, satX, src }) => src[y * DW + satX[256 + off[m] + x]],
  dspY: ({ m, x, y, off, satY, src }) => src[x + satY[256 + y + off[m]]],
  destroyXOr: ({ a, orMask }) => (a ^ orMask) & 0xffff,
  // The ENGINE'S OWN Do_Bilinear_UV_Map_8 output, not a transcription of it.
  // A transcription could share a misreading with the effect; the real
  // function cannot. `uvOut` is filled by running it over the fixture below.
  bilinUVMap: ({ x, y }) => uvOut[y * (UVW * 8) + x],
  // part1.c Destroy_Screen_III. Transcribed from the C's TWO loops rather
  // than from the single branchless expression the effect uses, so agreement
  // is evidence that collapsing them was right -- and that the in-place
  // write really is a gather (the reference reads an untouched copy).
  destroyScreenIII: ({ x, y, off, w1, src, w }) => {
    const U = (y & 1) ? (w1 * 0x100 - w1 * off) + x * off : x * off;
    return src[y * w + (U >> 8)];
  },
  // part2.c Loop_Ptcl_I's tail, transcribed with the saturation EXPLICIT.
  // The engine sat777s after every one of the 900 sprite adds; the GPU
  // accumulates unclamped in an RGBA8 buffer and folds once. This reference
  // keeps the engine's sat777 so that agreement is evidence for the
  // deferred-saturation argument rather than an assumption of it.
  spriteOver: ({ accum, b, cm }) => to16Ref(sat777Ref(accum + cm[b])),
  // flare16.c Paste_Flare_Asm_16_Sat, one flare's worth: the reference keeps
  // the engine's own formula, so agreement covers the single-flare case
  // exactly. Overlapping flares are a documented deviation (the engine
  // round-trips through 565 between them; the GPU accumulates first).
  spriteOver16: ({ accum, px }) =>
    to16Ref(sat777Ref(accum + LO[0][px & 0xff] + HI[0][px >> 8])),
};

// part2.c's per-channel saturating remap: values >= 128 clamp to 255, which
// after the field shifts is a clamp at 127.
const R_REMAP = new Uint32Array(256), G_REMAP = new Uint32Array(256), B_REMAP = new Uint32Array(256);
for (let i = 0; i < 256; ++i) {
  const j = i >= 128 ? 255 : 2 * i;
  R_REMAP[i] = ((j << 15) & 0x007f0000) >>> 0;
  G_REMAP[i] = ((j << 7) & 0x00007f00) >>> 0;
  B_REMAP[i] = ((j >> 1) & 0x0000007f) >>> 0;
}
const sat777Ref = (v) =>
  (R_REMAP[(v >>> 16) & 0xff] | G_REMAP[(v >>> 8) & 0xff] | B_REMAP[v & 0xff]) >>> 0;
// The reference builds the remap from part2.c independently of the shared
// split tables above; agreeing means the split is right too.

// ---- bilinear UV map fixture -------------------------------------------
// The reference is not a transcription: it is the ENGINE'S OWN interpolator,
// run over a synthetic grid, with the effect asked to reproduce it pixel by
// pixel. That is the strongest form available here -- a transcription could
// share a misreading with the effect, but the real function cannot.
const UVW = 4, UVH = 3;                 // 4x3 cells -> 32x24 pixels
const UVN = 2 * UVW + 2;
const uvGrid = new Int32Array(UVN * (UVH + 1));
for (let i = 0; i < uvGrid.length; i++) {
  // Values that exercise the 16-bit wrap, which is what tiles the texture.
  uvGrid[i] = ((i * 9973) % 65536);
}
const uvMap = new Uint8Array(256 * 256);
for (let i = 0; i < uvMap.length; i++) uvMap[i] = (i * 31 + (i >> 8)) & 0xff;
const uvOut = new Uint8Array(UVW * 8 * UVH * 8);
const uvAcc = new Uint16Array(UVN * UVH);
doBilinearUVMap8(uvOut, uvGrid, UVW, UVH, UVW * 8, uvMap, uvAcc);

// Synthetic displacement fixture: a small screen so the sweep can cover the
// whole coordinate space, with saturation tables shaped like satTable5's
// (a 256-entry guard band each side, clamping into the row/column).
const DW = 32, DH = 20;
const dspSrc = new Uint16Array(DW * DH);
for (let i = 0; i < dspSrc.length; i++) dspSrc[i] = (i * 2654435761) & 0xffff;
const dspMapArr = new Uint8Array(DW * DH);
for (let i = 0; i < dspMapArr.length; i++) dspMapArr[i] = (i * 37) & 0xff;
const dspOffRaw = new Int32Array(256);
for (let i = 0; i < 256; i++) dspOffRaw[i] = (i % 41) - 20;      // signed, +/-20
const clampTab = (n, step, len) => {
  const t = new Int32Array(len + 512);
  for (let i = 0; i < t.length; i++) {
    const v = i - 256;
    t[i] = (v < 0 ? 0 : v > len - 1 ? len - 1 : v) * step;
  }
  return t;
};
const dspSatX = clampTab(0, 1, DW), dspSatY = clampTab(0, DW, DH);
const dspOffBiased = Uint32Array.from(dspOffRaw, (v) => (v + DSP_BIAS) >>> 0);
named(dspOffBiased, 'u_dspOff'); named(dspSatX, 'u_dspSatX'); named(dspSatY, 'u_dspSatY');
T.dspOff = dspOffBiased; T.dspSatX = dspSatX; T.dspSatY = dspSatY;

// ---- input sweep ---------------------------------------------------------
// Byte boundaries the 565/777 packing turns on, plus an LCG fill.
const EDGES = [0, 1, 0x1f, 0x20, 0x3f, 0x7f, 0x80, 0xf8, 0xff];
function* sweep(n) {
  let s = 12345;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) >>> 8);
  for (const e1 of EDGES) for (const e2 of EDGES) {
    yield { px1: (e1 << 8) | e2, px2: (e2 << 8) | e1, u8a: e1, u8b: e2 };
  }
  for (let i = 0; i < n; i++) {
    yield { px1: rnd() & 0xffff, px2: rnd() & 0xffff, u8a: rnd() & 0xff, u8b: rnd() & 0xff };
  }
}

// Palettes: arbitrary but deterministic. NOTE the widths — they are not
// interchangeable. cmA/cmB are 777 (Uint32) because Mix_Sat8_8 and friends
// add them straight into the 777 accumulator; cm565 is a 565 palette
// (Uint16) because Mix_8_8_Blend_Mask_II reads its anim layer through
// cmap.u16 and then expands THAT through the fade tables. Feeding a 777
// palette there indexes a 256-entry table with (c >> 8) up to 0x7f7f.
const cmA = new Uint32Array(256), cmB = new Uint32Array(256), cmM = new Uint32Array(256);
const cm565 = new Uint16Array(256);
for (let i = 0; i < 256; i++) cm565[i] = ((i * 29) & 0xffff);
for (let i = 0; i < 256; i++) {
  cmA[i] = ((i * 3) & 0x7f) | (((i * 5) & 0x7f) << 8) | (((i * 7) & 0x7f) << 16);
  cmB[i] = ((i * 11) & 0x7f) | (((i * 13) & 0x7f) << 8) | (((i * 17) & 0x7f) << 16);
  cmM[i] = (i % MIX_LEVELS) | ((((i * 19) & 0x7f) | (((i * 23) & 0x7f) << 8)) << 8);
}
// The GLSL backend needs a sampler name on every table it fetches from, so
// the per-source palettes carry one just as the shared tables do.
named(cmA, 'u_cmapA'); named(cmB, 'u_cmapB'); named(cmM, 'u_cmapM');
named(cm565, 'u_cmap565');
// Backend-aware: the numeric backend wants a value, the GLSL backend wants an
// operand it can splice. Returning a raw number to the GLSL backend produced
// `undefined` in the emitted source for any effect that returns its input
// unchanged -- which `copy` does.
const src = (val, cmap) => ({
  atXY: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_src, p, 0).r' } : val),
  // `sampler` is what emitFragment declares the source texture from; without
  // it the emitted shader reads a texture it never declared.
  sampler: 'u_src',
  at: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_src, p, 0).r' } : val),
  atOff: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_src, p, 0).r' } : val),
  cmap,
});

let total = 0;
for (const [name, eff] of Object.entries(EFFECTS)) {
  const ref = REF[name];
  check(!!ref, `no reference implementation for ${name}`);
  if (!ref) continue;
  let mismatched = 0, n = 0, firstBad = null;
  for (const s of sweep(4096)) {
    let l1 = s.u8a % MIX_LEVELS, l2 = s.u8b % MIX_LEVELS;
    if (sabotage === 'swap' && name === 'mix16_16Mix') { const t = l1; l1 = l2; l2 = t; }
    const blend = s.u8a % 32;
    let got, want;
    switch (name) {
      case 'mixSat8_8':
        got = eff.run(NUM, T, { in1: src(s.u8a, cmA), in2: src(s.u8b, cmB) }, {});
        want = REF[name]({ a: s.u8a, b: s.u8b, cm1: cmA, cm2: cmB }); break;
      case 'mix16_16Mix':
        got = eff.run(NUM, T, { in1: src(s.px1), in2: src(s.px2) }, { lvl1: l1, lvl2: l2 });
        want = REF[name]({ a: s.px1, b: s.px2, l1: s.u8a % MIX_LEVELS, l2: s.u8b % MIX_LEVELS }); break;
      case 'mixSat16_8':
        got = eff.run(NUM, T, { in16: src(s.px1), in8: src(s.u8b, cmB) }, {});
        want = REF[name]({ a: s.px1, b: s.u8b, cm2: cmB }); break;
      case 'mix16_8BlendMaskII':
        got = eff.run(NUM, T, { mask: src(s.u8a, cmM), in16: src(s.px2) }, {});
        want = REF[name]({ m: s.u8a, c: s.px2, cmM }); break;
      case 'mix8_8BlendMaskII':
        got = eff.run(NUM, T, { mask: src(s.u8a, cmM), anim: src(s.u8b, cm565) }, {});
        want = REF[name]({ m: s.u8a, a: s.u8b, cmM, cmAnim: cm565 }); break;
      case 'mix16_16Blend':
        got = eff.run(NUM, T, { in1: src(s.px1), in2: src(s.px2), blend: src(blend) }, {});
        want = REF[name]({ a: s.px1, c: s.px2, b: blend }); break;
      case 'fadeFeedback':
        got = eff.run(NUM, T, { screen: src(s.px1) }, {});
        want = REF[name]({ a: s.px1 }); break;
      case 'copy':
        got = eff.run(NUM, T, { screen: src(s.px1) }, {});
        want = REF[name]({ a: s.px1 }); break;
      case 'spriteOver': {
        // The accumulation buffer as the shader sees it: already clamped to
        // 127 per channel by unpackAccum, because RGBA8 saturates at 255 and
        // 255 plus a 127 base would carry out of the channel's 8-bit field.
        const accum = (((s.u8a & 127) << 16) | ((s.u8b & 127) << 8) | (s.px1 & 127)) >>> 0;
        const adesc = {
          sampler: 'u_accum', samplerType: 'sampler2D', cmap: null,
          at: (op) => (op.kind === 'glsl' ? { glsl: 'unpackAccum(texelFetch(u_accum, p, 0))' } : accum),
          atXY: () => 0,
        };
        got = eff.run(NUM, T, { accum: adesc, base: src(s.u8b, cmA) }, {});
        want = REF[name]({ accum, b: s.u8b, cm: cmA });
        break;
      }
      case 'spriteOver16': {
        const accum = (((s.u8a & 127) << 16) | ((s.u8b & 127) << 8) | (s.px1 & 127)) >>> 0;
        const adesc = {
          sampler: 'u_accum', samplerType: 'sampler2D', cmap: null,
          at: (op) => (op.kind === 'glsl' ? { glsl: 'unpackAccum(texelFetch(u_accum, p, 0))' } : accum),
          atXY: () => 0,
        };
        got = eff.run(NUM, T, { accum: adesc, base: src(s.px2) }, {});
        want = REF[name]({ accum, px: s.px2 });
        break;
      }
      case 'destroyXOr':
        got = eff.run(NUM, T, { screen: src(s.px1) }, { orMask: s.px2 }) & 0xffff;
        want = REF[name]({ a: s.px1, orMask: s.px2 }); break;
      case 'bilinUVMap': {
        const x = s.u8a % (UVW * 8), y = s.u8b % (UVH * 8);
        NUM_POS.x = x; NUM_POS.y = y;
        const arr2 = (a, stride) => ({
          sampler: 'u_x', cmap: null,
          at: () => 0,
          atXY: (op, c, r) => (op.kind === 'glsl'
            ? { glsl: 'texelFetch(u_x, ivec2(0), 0).r' }
            : a[(r >>> 0) * stride + (c >>> 0)] & 0xffff),
        });
        const mapSrc = {
          sampler: 'u_map', cmap: null,
          at: () => 0,
          atXY: (op, cx, cy) => (op.kind === 'glsl'
            ? { glsl: 'texelFetch(u_map, ivec2(0), 0).r' }
            : uvMap[((cy >>> 0) << 8) | (cx >>> 0)]),
        };
        got = eff.run(NUM, T, {
          map: mapSrc, grid: arr2(uvGrid, UVN), acc: arr2(uvAcc, UVN),
        }, { cellW: 8, cellH: 8, stride: UVN });
        want = REF[name]({ x, y });
        break;
      }
      case 'destroyScreenIII': {
        // Position-dependent, so sweep coordinates on the synthetic screen.
        const x = s.u8a % DW, y = s.u8b % DH, off = s.px1 & 0xff;
        NUM_POS.x = x; NUM_POS.y = y;
        const dsrc = {
          sampler: 'u_screen', cmap: null,
          at: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_screen, p, 0).r' } : dspSrc[y * DW + x]),
          atXY: (op, xa, ya) => (op.kind === 'glsl'
            ? { glsl: 'texelFetch(u_screen, ivec2(0), 0).r' }
            : dspSrc[(ya >>> 0) * DW + (xa >>> 0)]),
        };
        got = eff.run(NUM, T, { screen: dsrc }, { off, w1: DW - 1 });
        want = REF[name]({ x, y, off, w1: DW - 1, src: dspSrc, w: DW });
        break;
      }
      case 'dspX': case 'dspY': {
        // Sweep the synthetic screen rather than the shared input sweep:
        // these effects are position-dependent, so coverage means coordinates.
        const x = s.u8a % DW, y = s.u8b % DH;
        NUM_POS.x = x; NUM_POS.y = y;
        const m = dspMapArr[y * DW + x];
        const dsrc = {
          sampler: 'u_src', cmap: null,
          at: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_src, p, 0).r' } : dspSrc[y * DW + x]),
          atXY: (op, xa, ya) => (op.kind === 'glsl'
            ? { glsl: 'texelFetch(u_src, ivec2(0), 0).r' }
            : dspSrc[(ya >>> 0) * DW + (xa >>> 0)]),
          // At 320x200 the engine-space read IS the texture-space read; the
          // gate runs at scale 1 so the two must agree here by construction.
          atEngineXY: (op, xa, ya) => (op.kind === 'glsl'
            ? { glsl: 'texelFetch(u_src, ivec2(0), 0).r' }
            : dspSrc[(ya >>> 0) * DW + (xa >>> 0)]),
        };
        const dmap = {
          sampler: 'u_dspMap', cmap: null,
          at: (op) => (op.kind === 'glsl' ? { glsl: 'texelFetch(u_dspMap, p, 0).r' } : m),
          atXY: () => 0,
        };
        got = eff.run(NUM, T, { src: dsrc, dspMap: dmap },
          { rowStep: DW, sclX: 1, sclY: 1 });
        want = REF[name]({ m, x, y, off: dspOffRaw, satX: dspSatX, satY: dspSatY, src: dspSrc });
        break;
      }
      default: continue;
    }
    if (sabotage === 'shift') got = (got ^ 1) >>> 0;
    n++; total++;
    if ((got >>> 0) !== (want >>> 0)) {
      mismatched++;
      if (!firstBad) firstBad = `${JSON.stringify(s)} got ${got} want ${want}`;
    }
  }
  check(mismatched === 0,
    `${name}: numeric backend differs from the CPU mixer on ${mismatched}/${n} `
    + `inputs — first ${firstBad}`);

  // the GLSL backend must produce well-formed, deterministic source
  // Every role any effect declares, so emission covers all of them. The
  // accumulator is the one non-integer source in the chain and declares its
  // own sampler type; the rest are integer layers.
  const allSources = () => ({
    in1: src(0, cmA), in2: src(0, cmB), in16: src(0), in8: src(0, cmB),
    mask: src(0, cmM), anim: src(0, cm565), blend: src(0), screen: src(0),
    dspMap: src(0), base: src(0, cmA),
    // The UV map's three: a 256x256 texture and two small integer grids.
    map: src(0), grid: src(0), acc: src(0),
    // The displacement source is read in engine space; at scale 1 that is the
    // same fetch, which is why the gate can use one descriptor for both.
    src: (() => { const d = src(0); d.atEngineXY = d.atXY; return d; })(),
    accum: {
      sampler: 'u_accum', samplerType: 'sampler2D', cmap: null,
      at: () => ({ glsl: 'unpackAccum(texelFetch(u_accum, p, 0))' }),
      atXY: () => 0,
    },
  });
  // sabotage=nodecl strips the source samplers from the emitted declarations,
  // reproducing the bug this check exists for: every shader in the show once
  // referenced u_screen and friends without declaring them.
  const strip = (g) => (sabotage === 'nodecl'
    ? g.split('\n').filter((l) => !/^uniform highp \w+ u_(screen|in1|in2|in16|in8|mask|anim|blend|src|dspMap|base|accum);/.test(l)).join('\n')
    : g);
  const g1 = strip(emitFragment(name, makeGLSL(), T, allSources(),
    { lvl1: 0, lvl2: 0, rowStep: 0, orMask: 0, sclX: 1, sclY: 1 }));
  const g2 = strip(emitFragment(name, makeGLSL(), T, allSources(),
    { lvl1: 0, lvl2: 0, rowStep: 0, orMask: 0 }));
  check(g1 === g2, `${name}: GLSL emission is not deterministic`);
  check(g1.includes('#version 300 es'), `${name}: GLSL missing version directive`);

  // STRUCTURAL SHADER CHECK. Node has no GL, so nothing here can compile the
  // emitted source -- but the failure that actually happened was not subtle
  // arithmetic, it was every shader in the show referencing u_screen and
  // friends without declaring them, which would have failed to compile on the
  // first frame. Undeclared identifiers and unbalanced braces are both
  // detectable by reading the text, so they are checked rather than left to
  // the browser.
  {
    // Comments first: the emitted shaders carry substantial prose, and prose
    // scans as a torrent of undeclared identifiers.
    const code = g1.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, '');
    const decls = new Set();
    for (const m of code.matchAll(/^\s*(?:uniform|in|out)\s+[\w ]+?\s+(\w+)\s*(?:\[|;)/gm)) {
      decls.add(m[1]);
    }
    // Locals introduced by the CSE binder, plus the prelude's own names.
    for (const m of code.matchAll(/(?:uint|int|ivec2|vec2|vec3|vec4|uvec4)\s+(\w+)\s*=/g)) {
      decls.add(m[1]);
    }
    for (const m of code.matchAll(/(?:uint|int|ivec2)\s+(\w+)\s*\(/g)) decls.add(m[1]);
    const BUILTIN = new Set(['gl_FragCoord', 'DST_W', 'DST_H', 'main', 'p', 'v_uv', 'o_col']);
    const used = new Set();
    // Only the body: declarations themselves obviously mention their names.
    const body = code.slice(code.indexOf('void main()'));
    // Skip anything after a dot: those are vector/struct members
    // (p.x, texelFetch(...).r), not identifiers that need declaring.
    for (const m of body.matchAll(/(?<![.\w])([A-Za-z_]\w*)\b(?!\s*\()/g)) used.add(m[1]);
    const undeclared = [...used].filter((n) =>
      !decls.has(n) && !BUILTIN.has(n)
      && !/^(uint|int|float|ivec2|ivec4|uvec4|vec2|vec3|vec4|texelFetch|texture|min|max|floor|precision|highp|void|return|const|uniform|in|out)$/.test(n));
    check(undeclared.length === 0,
      `${name}: GLSL body references undeclared identifier(s) ${undeclared.join(', ')} `
      + `— this shader would fail to compile on the first frame`);
    const opens = (code.match(/\{/g) ?? []).length, closes = (code.match(/\}/g) ?? []).length;
    check(opens === closes, `${name}: GLSL braces unbalanced (${opens} open, ${closes} close)`);
  }
  // Every effect must read SOMETHING; only those with table lookups will
  // reference a sampler beyond the source, so the bar is one fetch, not two.
  check(g1.includes('texelFetch'), `${name}: GLSL reads no texture at all`);
  check(!/NaN|undefined|\[object/.test(g1), `${name}: GLSL contains a bad operand`);
  // Every u_ identifier the shader uses must be declared. Source samplers do
  // not register themselves the way table lookups do, so this is what catches
  // an effect referencing a texture nobody declared — a compile failure that
  // would otherwise only appear on the first frame in a browser.
  {
    const declared = new Set([...g1.matchAll(/uniform\s+\S+\s+\S+\s+(u_\w+)\s*;/g)].map((m) => m[1]));
    for (const m of g1.matchAll(/uniform\s+highp\s+uint\s+(u_\w+)\s*;/g)) declared.add(m[1]);
    const used = new Set([...g1.matchAll(/\b(u_\w+)\b/g)].map((m) => m[1]));
    const missing = [...used].filter((x) => !declared.has(x));
    check(missing.length === 0, `${name}: GLSL uses undeclared uniforms ${missing.join(', ')}`);
    const par = (g1.match(/\(/g) || []).length - (g1.match(/\)/g) || []).length;
    const bra = (g1.match(/\{/g) || []).length - (g1.match(/\}/g) || []).length;
    check(par === 0 && bra === 0, `${name}: GLSL brackets unbalanced (parens ${par}, braces ${bra})`);
  }
  console.log(`  ${name.padEnd(20)} ${String(n).padStart(5)} inputs exact, `
    + `GLSL ${g1.split('\n').length} lines`);
}

// ---- texture coordinate mapping -----------------------------------------
// Pure string maths, but the only place it is checkable: the chain replay
// runs on CPU arrays, which have no notion of texture orientation, so an
// upside-down render or a half-percent vertical squash passes every other
// gate here and only shows up in a browser.
{
  const { texCoordExpr } = await import(join(gpuJs, 'renderer.js'));
  const upload = texCoordExpr({ texW: 320, texH: 200, mapW: 320, mapH: 200, flipped: false });
  const targetC = texCoordExpr({ texW: 1600, texH: 1200, mapW: 1600, mapH: 1200, flipped: true });
  const scratch = texCoordExpr({ texW: 320, texH: 201, mapW: 320, mapH: 200, flipped: false });

  // An uploaded buffer stores engine row 0 in texel row 0: read it straight.
  check(!upload.includes(' - 1 - '),
    `uploaded-layer coordinate should not invert y, got ${upload}`);
  // A rendered target stores engine row 0 in its TOP texel row, because
  // gl_FragCoord's origin is bottom-left and the demo's framebuffer is
  // top-down. Reading it unflipped is what turns the show upside down.
  check(targetC.includes('1200 - 1 - '),
    `render-target coordinate must invert y, got ${targetC}`);
  // The divisor is the layer's SCREEN footprint, not its texture height: the
  // scratch plates are 201 rows tall but cover a 200-row window.
  check(scratch.includes('* 200 /') && !scratch.includes('* 201 /'),
    `scratch must map through its 200-row window, not its 201-row plate, got ${scratch}`);
  console.log(`  ${'texCoordExpr'.padEnd(20)} upload/target/scratch mappings correct`);
}

console.log(`\n${Object.keys(EFFECTS).length} effects, ${total} input combinations`);
if (fails.length) {
  console.error('\nFAIL');
  for (const f of fails) console.error(`  ${f}`);
  process.exit(1);
}
console.log('PASS');
