// state-of-mind — dual-backend operation set for the GPU renderer.
//
// THE PROBLEM THIS SOLVES. Node has no WebGL and no WebGPU, and the repo
// charter forbids runtime dependencies, so a GPU shader cannot be executed by
// the gates that have verified every other line of this port. Hand-writing
// GLSL beside the CPU mixers would mean two implementations of the same
// arithmetic with nothing keeping them in step -- exactly the situation that
// produced the -ffast-math and frame-rate defects, except this time no gate
// could ever catch the drift.
//
// So the effects are written ONCE, against the abstract operation set below,
// and evaluated twice:
//
//   NUMERIC backend -> a plain JS function. Gated bit-for-bit against the
//     hand-written CPU mixers, which are themselves gated against the oracle.
//
//   GLSL backend -> the shader source, built by running the SAME function
//     with symbolic operands that emit text instead of computing.
//
// Drift is then structurally impossible rather than merely tested for: there
// is one expression, and the shader is a transcription of it produced by
// machine. What the gate proves is that the derivation is faithful, NOT that
// the shader executes correctly -- no tool available here can prove that, and
// the browser check remains the only evidence for the GPU path itself.
//
// Everything here is INTEGER arithmetic in the demo's packed 777 colour space
// (R at bits 16-22, G at 8-14, B at 0-6), because that is what the engine's
// mixers do. Doing it in floats would be a different effect.

// ---- numeric backend -----------------------------------------------------
// Operands are plain numbers; ops compute. Used by the parity gate.

// Mutable so a per-pixel loop can update it without rebuilding the op set.
export const NUM_POS = { x: 0, y: 0 };

export const NUM = {
  kind: 'numeric',
  lit: (v) => v >>> 0,
  add: (a, b) => (a + b) >>> 0,
  sub: (a, b) => (a - b) >>> 0,
  and: (a, b) => (a & b) >>> 0,
  or: (a, b) => (a | b) >>> 0,
  xor: (a, b) => (a ^ b) >>> 0,
  shl: (a, b) => (a << b) >>> 0,
  shr: (a, b) => (a >>> b) >>> 0,
  // Table lookup. `tab` is a typed array in this backend.
  lut: (tab, i) => tab[i >>> 0] >>> 0,
  // Two-dimensional lookup: the level-indexed 777 fade tables T.lo/T.hi.
  lut2: (tab, level, i) => tab[level >>> 0][i >>> 0] >>> 0,
  mul: (a, b) => (a * b) >>> 0,
  div: (a, b) => Math.floor(a / b) >>> 0,
  // A table wider than 256 entries. `lut` masks its index to a byte because
  // the palette and fade tables are all 256 long; the displacement saturation
  // tables are W+512 and H+512, so masking would silently wrap them.
  lutW: (tab, i) => tab[i] >>> 0,
  // The destination pixel's own coordinate, in engine space. The numeric
  // backend has no implicit position the way a fragment shader does, so the
  // caller supplies one through `numAt` and reads it here. Returning a
  // constant would make every position-dependent effect silently uniform.
  px: () => NUM_POS.x, py: () => NUM_POS.y,
  // Name a sub-expression. Numerically this is just the value; in GLSL it
  // becomes a local, which is what stops a shared term being recomputed once
  // per use. Without it the 777 accumulator was rebuilt three times -- once
  // per output channel -- re-running every texture fetch inside it.
  bind: (v) => v,
};

// ---- GLSL backend --------------------------------------------------------
// Operands are strings; ops emit text. Table lookups become texture fetches,
// which is why each table carries a declared sampler name.

export function makeGLSL() {
  const decls = new Set();
  const stmts = [];
  let nTmp = 0;
  const S = (s) => ({ glsl: s });
  const v = (x) => (typeof x === 'object' && x.glsl !== undefined ? x.glsl : `${x >>> 0}u`);
  const bin = (op) => (a, b) => S(`(${v(a)} ${op} ${v(b)})`);
  return {
    kind: 'glsl',
    decls,
    stmts,
    bind(x) {
      const n = `t${nTmp++}`;
      stmts.push(`  uint ${n} = ${v(x)};`);
      return S(n);
    },
    lit: (x) => S(`${x >>> 0}u`),
    add: bin('+'), sub: bin('-'),
    mul: bin('*'), div: bin('/'),
    px: () => S('uint(p.x)'), py: () => S('uint(p.y)'),
    and: bin('&'), or: bin('|'), xor: bin('^'),
    shl: bin('<<'), shr: bin('>>'),
    // A 1-D table is a 256x1 R32UI texture; index it by texel coordinate.
    lut: (tab, i) => {
      decls.add(`uniform highp usampler2D ${tab.sampler};`);
      return S(`texelFetch(${tab.sampler}, ivec2(int(${v(i)}) & 255, 0), 0).r`);
    },
    // A wide 1-D table, stored as an Nx1 texture and indexed without masking.
    lutW: (tab, i) => {
      decls.add(`uniform highp usampler2D ${tab.sampler};`);
      return S(`texelFetch(${tab.sampler}, ivec2(int(${v(i)}), 0), 0).r`);
    },
    // A 2-D table is 256 x LEVELS; the level selects the row.
    lut2: (tab, level, i) => {
      decls.add(`uniform highp usampler2D ${tab.sampler};`);
      return S(`texelFetch(${tab.sampler}, `
        + `ivec2(int(${v(i)}) & 255, int(${v(level)})), 0).r`);
    },
  };
}

// ---- shared helpers ------------------------------------------------------
// Written in terms of the op set so they work in both backends.

// truecol.h RGB_TO_777 packing: the low byte of a 565 pixel carries B and the
// low G bits, the high byte carries R and the high G bits. `lo`/`hi` are the
// level-indexed fade tables the engine builds once.
export const lo8 = (op, x) => op.and(x, op.lit(0xff));
export const hi8 = (op, x) => op.shr(x, op.lit(8));

// Expand one 565 pixel into its 777 contribution at a fade level. The pixel
// is bound because both halves read it: without that the GLSL backend emits
// the source fetch twice for every use of this helper, and it is used by most
// of the effects.
export function fade777(op, T, level, pxRaw) {
  const px = op.bind(pxRaw);
  return op.add(op.lut2(T.lo, level, lo8(op, px)),
    op.lut2(T.hi, level, hi8(op, px)));
}

// part2.c sat777 -- clamp each 777 channel at 127, through the engine's own
// three split remap tables. The fields are OR-ed in the engine; add is
// equivalent here because the tables are disjoint by construction, and add is
// what the rest of the op set already provides.
export function sat777(op, T, vRaw) {
  const v = op.bind(vRaw);
  return op.add(op.add(op.lut(T.sat0, op.and(v, op.lit(0xff))),
    op.lut(T.sat1, op.and(op.shr(v, op.lit(8)), op.lit(0xff)))),
  op.lut(T.sat2, op.and(op.shr(v, op.lit(16)), op.lit(0xff))));
}

// 777 -> 565 through the engine's own rgb71 tables (fidelity.js `to16`).
export function to16(op, T, s777raw) {
  // Bind first: all three channels read the same accumulator, and without a
  // local the GLSL backend inlines the whole expression three times over,
  // re-running every texture fetch inside it.
  const s777 = op.bind(s777raw);
  return op.add(op.add(op.lut(T.rgb71_0, op.and(s777, op.lit(0xff))),
    op.lut(T.rgb71_1, op.and(op.shr(s777, op.lit(8)), op.lit(0xff)))),
  op.lut(T.rgb71_2, op.and(op.shr(s777, op.lit(16)), op.lit(0xff))));
}

// Displacement offset tables hold SIGNED shifts, and there is no unsigned
// texture format that carries a sign. Rather than thread signed samplers
// through the whole op set, the table is uploaded biased by this constant and
// the shader subtracts it back.
//
// That is safe because every operation here is modular (uint in GLSL,
// `>>> 0` in the numeric backend) and the FINAL index is provably
// non-negative: the saturation tables carry a 256-entry guard band on each
// side precisely so that `256 + x + offset` stays inside them. Intermediate
// values may wrap; the result does not.
export const DSP_BIAS = 1 << 20;
