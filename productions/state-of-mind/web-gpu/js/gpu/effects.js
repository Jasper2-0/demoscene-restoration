// state-of-mind — the full-screen effects, written once for both backends.
//
// Each entry is a pure function of (op, tables, sources) returning the
// destination pixel. Run it with ops.NUM and it computes; run it with
// ops.makeGLSL() and it emits shader source. See gpu/ops.js for why.
//
// These mirror the hand-written mixers in fidelity.js, which are gated
// bit-exactly against the oracle. `gpu-effect-parity` asserts the numeric
// backend reproduces them exactly, so the shader is a transcription of
// arithmetic that is itself verified.
//
// Only GATHER effects live here. The show has exactly one true scatter --
// Do_Da_Funky_Caustics accumulates photons into a 65x65 grid at addresses
// computed from the field gradient -- which a fragment shader cannot express.
// WebGL2 can fake it by rendering points with additive blending; WebGPU does
// it exactly with atomics in a compute pass. It is deliberately not here.

import { fade777, to16, sat777, lo8, hi8, DSP_BIAS } from './ops.js';

// `src.at(op)` reads this pixel; `src.atOff(op, k)` reads at a linear offset.
// The backends supply those: an array index numerically, a texelFetch in GLSL.

export const EFFECTS = {
  // mix4.c Mix_Sat8_8 — two 8-bit layers through their own 777 palettes.
  // fidelity.js: dst[i] = to16(cm1[s1[i]] + cm2[s2[off2 + i]])
  mixSat8_8: {
    inputs: ['in1', 'in2'],
    run(op, T, s) {
      return to16(op, T, op.add(op.lut(s.in1.cmap, s.in1.at(op)),
        op.lut(s.in2.cmap, s.in2.atOff(op, 'off2'))));
    },
  },

  // mix4.c Mix_16_16_Mix — two 565 layers, each at its own fade level.
  // fidelity.js: to16(l1[a&255] + h1[a>>8] + l2[b&255] + h2[b>>8])
  mix16_16Mix: {
    inputs: ['in1', 'in2'],
    uniforms: ['lvl1', 'lvl2'],
    run(op, T, s, u) {
      return to16(op, T, op.add(fade777(op, T, u.lvl1, s.in1.at(op)),
        fade777(op, T, u.lvl2, s.in2.at(op))));
    },
  },

  // mix4.c Mix_Sat16_8 — a 565 layer at level 0 plus an 8-bit overlay
  // (the film scratch). fidelity.js: to16(lo0[p&255] + hi0[p>>8] + cm[s2[..]])
  mixSat16_8: {
    inputs: ['in16', 'in8'],
    run(op, T, s) {
      return to16(op, T, op.add(fade777(op, T, op.lit(0), s.in16.at(op)),
        op.lut(s.in8.cmap, s.in8.atOff(op, 'off8'))));
    },
  },

  // mix4.c Mix_16_8_Blend_Mask_II — the mask's palette entry carries BOTH a
  // 777 colour (high 24 bits) and a fade level (low byte) applied to the
  // image underneath. fidelity.js:
  //   e = cm[m[i]]; b = e & 0xff; dst = to16((e>>>8) + lo[b][c&255] + hi[b][c>>8])
  mix16_8BlendMaskII: {
    inputs: ['mask', 'in16'],
    run(op, T, s) {
      const e = op.lut(s.mask.cmap, s.mask.at(op));
      const level = op.and(e, op.lit(0xff));
      return to16(op, T, op.add(op.shr(e, op.lit(8)),
        fade777(op, T, level, s.in16.at(op))));
    },
  },

  // mix4.c Mix_8_8_Blend_Mask_II — as above but the underlying layer is an
  // 8-bit anim frame read through its own 565 palette.
  mix8_8BlendMaskII: {
    inputs: ['mask', 'anim'],
    run(op, T, s) {
      const e = op.lut(s.mask.cmap, s.mask.at(op));
      const level = op.and(e, op.lit(0xff));
      const c = op.lut(s.anim.cmap, s.anim.at(op));
      return to16(op, T, op.add(op.shr(e, op.lit(8)),
        fade777(op, T, level, c)));
    },
  },

  // appear.c Mix_16_16_Blend — a per-pixel 0..31 blend map crossfades two 565
  // layers through dedicated tables indexed by (blend<<8 | byte). The second
  // layer uses the complementary level (b ^ 31), which is what makes the wipe
  // conserve brightness across the crossfade.
  mix16_16Blend: {
    inputs: ['in1', 'in2', 'blend'],
    run(op, T, s) {
      const b = s.blend.at(op);
      const a = s.in1.at(op), c = s.in2.at(op);
      const side = (lvl, px) => op.add(
        op.lut(T.appearLo, op.or(op.shl(lvl, op.lit(8)), lo8(op, px))),
        op.lut(T.appearHi, op.or(op.shl(lvl, op.lit(8)), hi8(op, px))));
      return to16(op, T, op.add(side(b, a), side(op.xor(b, op.lit(31)), c)));
    },
  },

  // mixdsp.c Mix_Dsp_Off_Safe_X — horizontal displacement. Each destination
  // pixel reads its row at a shifted column: the displacement map gives a
  // byte, an offset table turns that into a signed shift, and a saturation
  // table clamps the result into the row. Pure gather, so a fragment shader
  // expresses it directly.
  dspX: {
    inputs: ['src', 'dspMap'],
    uniforms: ['sclX', 'sclY'],
    run(op, T, s, u) {
      // ENGINE SPACE THROUGHOUT. dspSatX has W+512 entries and dspSatY H+512:
      // they are indexed by a COLUMN or ROW of the 320x200 screen, so feeding
      // them a 1600-wide destination column runs off the end of the table.
      // The displacement field itself is authored at 320x200, so working in
      // engine space is not a compromise -- it is the only correct reading.
      const xe = op.div(op.px(), u.sclX), ye = op.div(op.py(), u.sclY);
      const off = op.lut(T.dspOff, s.dspMap.at(op));
      const idx = op.sub(op.add(op.add(off, op.lit(256)), xe), op.lit(DSP_BIAS));
      return s.src.atEngineXY(op, op.lutW(T.dspSatX, idx), ye);
    },
  },

  // mixdsp.c Mix_Dsp_Off_Safe_Y — the vertical twin. The saturation table
  // holds ROW offsets (built with a step of W), so the value is divided back
  // to a row index rather than used as a linear address.
  dspY: {
    inputs: ['src', 'dspMap'],
    uniforms: ['rowStep', 'sclX', 'sclY'],
    run(op, T, s, u) {
      const xe = op.div(op.px(), u.sclX), ye = op.div(op.py(), u.sclY);
      const off = op.lut(T.dspOff, s.dspMap.at(op));
      const idx = op.sub(op.add(op.add(off, op.lit(256)), ye), op.lit(DSP_BIAS));
      // dspSatY holds ROW offsets (satTable5 builds it with a step of W), so
      // divide back to a row index instead of using it as a linear address.
      return s.src.atEngineXY(op, xe, op.div(op.lutW(T.dspSatY, idx), u.rowStep));
    },
  },

  // part1.c Destroy_Screen_III — a horizontal stretch applied in place, with
  // alternate rows pulled from opposite ends. It LOOKS like a scatter (it
  // writes the buffer it reads) but it is a pure GATHER: the even rows walk
  // right-to-left reading a column <= the one they write, the odd rows walk
  // left-to-right reading a column >= it, so in both cases the source has not
  // been overwritten yet. That is what makes a fragment shader possible.
  //
  //   even row:  src = (x * off) >> 8
  //   odd row:   src = ((w-1) * (256 - off) + x * off) >> 8
  //
  // which is one expression once the row parity multiplies the odd term --
  // no branch, and `w` is the DESTINATION width, so the stretch resolves at
  // native resolution rather than replicating 320-wide blocks.
  destroyScreenIII: {
    inputs: ['screen'],
    uniforms: ['off', 'w1'],
    run(op, T, s, u) {
      const parity = op.and(op.py(), op.lit(1));
      const odd = op.mul(op.mul(parity, u.w1), op.sub(op.lit(256), u.off));
      const srcX = op.shr(op.add(odd, op.mul(op.px(), u.off)), op.lit(8));
      return s.screen.atXY(op, srcX, op.py());
    },
  },

  // janim.c Destroy_Screen_XOr — a flat XOR over the whole screen.
  destroyXOr: {
    inputs: ['screen'],
    uniforms: ['orMask'],
    run(op, T, s, u) { return op.xor(s.screen.at(op), u.orMask); },
  },

  // Identity. Used to seed a ping-pong target from an uploaded texture so the
  // GPU chain starts from the same image the CPU chain did.
  copy: {
    inputs: ['screen'],
    run(op, T, s) { return s.screen.at(op); },
  },

  // part2.c Loop_Ptcl_I's tail — Map_32_Bits + Mix_777_To_16 with the sprite
  // accumulation folded in. The engine accumulates 900 galaxy sprites into a
  // 32-bit 777 buffer that was seeded from the sky through its 777 palette,
  // saturating each add; the GPU accumulates them into an RGBA8 buffer with
  // ONE/ONE and folds once.
  //
  // Deferring the saturation across the 900 adds is exact -- min(127, .) is
  // monotone over non-negative adds, so clamping once lands on the same value
  // -- but the saturation itself cannot be dropped, and an earlier version
  // that leaned on rgb71's own ramp saturating was wrong. sat777 does two
  // jobs: it clamps, and it keeps each channel inside its 8-bit field. A base
  // palette entry above the 777 range plus a live accumulator carries into
  // the channel above, which the parity gate caught at one part in 65536.
  //
  // The accumulator is separately clamped at 127 as it is unpacked, because
  // an RGBA8 buffer saturates at 255 and would carry before sat777 ever saw
  // it. See renderer.js unpackAccum.
  spriteOver: {
    inputs: ['accum', 'base'],
    run(op, T, s) {
      return to16(op, T, sat777(op, T,
        op.add(s.accum.at(op), op.lut(s.base.cmap, s.base.at(op)))));
    },
  },

  // flare16.c Paste_Flare_Asm_16_Sat — the lens flares. Same shape as
  // spriteOver, but the base is a 565 layer read through the level-0 fade
  // tables rather than an 8-bit layer through a 777 palette:
  //   s777 = cmap[s] + lo0[screen & 255] + hi0[screen >> 8]; screen = to16(s777)
  //
  // DEVIATION where flares overlap. The engine applies this per flare, so
  // between two overlapping flares the value round-trips 777 -> 565 -> 777
  // and loses the low bits. Accumulating additively and folding once skips
  // those intermediate quantisations, which is more accurate but not
  // identical. On any pixel covered by a single flare the two agree exactly.
  spriteOver16: {
    inputs: ['accum', 'base'],
    run(op, T, s) {
      return to16(op, T, sat777(op, T,
        op.add(s.accum.at(op), fade777(op, T, op.lit(0), s.base.at(op)))));
    },
  },

  // bilin2.c Do_Bilinear_UV_Map_8 — the ray tunnel's texture mapping, and the
  // last thing in the show whose cost scales with output resolution.
  //
  // The CPU walks a 41x26 grid of (U,V) pairs and interpolates 8x8 blocks of
  // screen with 8.8 fixed-point accumulators that WRAP as 16-bit — the wrap is
  // what tiles the texture, so it is load-bearing, not an artifact.
  //
  // Two accumulators, and they are not alike:
  //   VERTICAL is stateful. lineUV is a running total updated eight times per
  //     grid row by a TRUNCATING divide, so it drifts away from the grid.
  //     That drift cannot be re-derived per pixel without replaying every
  //     earlier row, so the CPU hands over its 26 row-start snapshots.
  //   HORIZONTAL is a closed form within a cell: start at the row value, step
  //     by d3(next - this).
  //
  // `sub`/`den` carry the position inside the cell as a fraction. At 320x200
  // they are the C's 0..7 over 8 and the result is identical; at 1600x1200
  // the same endpoints are subdivided more finely, which is the whole point.
  bilinUVMap: {
    inputs: ['map', 'grid', 'acc'],
    uniforms: ['cellW', 'cellH', 'stride'],
    run(op, T, s, u) {
      // Sign-extend a 16-bit difference and divide by 8, truncating toward
      // zero the way an arithmetic shift on a signed short does.
      const d3 = (a, b) => op.shr(op.shl(op.and(op.sub(a, b), op.lit(0xffff)), op.lit(16)),
        op.lit(19));
      const cj = op.div(op.py(), u.cellH);
      const ci = op.div(op.px(), u.cellW);
      const sy = op.sub(op.py(), op.mul(cj, u.cellH));
      const sx = op.sub(op.px(), op.mul(ci, u.cellW));
      // Row-start accumulator and the next grid row, at this cell and the
      // one to its right; U and V are interleaved, hence the pairs.
      const col = op.mul(ci, op.lit(2));
      const at = (src, c, row) => op.bind(src.atXY(op, c, row));
      const rowVal = (comp) => {
        const c0 = op.add(col, op.lit(comp));
        const a0 = at(s.acc, c0, cj);
        const g0 = at(s.grid, c0, op.add(cj, op.lit(1)));
        const c1 = op.add(c0, op.lit(2));
        const a1 = at(s.acc, c1, cj);
        const g1 = at(s.grid, c1, op.add(cj, op.lit(1)));
        // Eight sub-rows of d3(next - acc), scaled to this cell height.
        const step0 = op.div(op.mul(d3(g0, a0), op.mul(sy, op.lit(8))), u.cellH);
        const step1 = op.div(op.mul(d3(g1, a1), op.mul(sy, op.lit(8))), u.cellH);
        return [op.and(op.add(a0, step0), op.lit(0xffff)),
          op.and(op.add(a1, step1), op.lit(0xffff))];
      };
      const [u0, u1] = rowVal(0);
      const [v0, v1] = rowVal(1);
      const acrossU = op.div(op.mul(d3(u1, u0), op.mul(sx, op.lit(8))), u.cellW);
      const acrossV = op.div(op.mul(d3(v1, v0), op.mul(sx, op.lit(8))), u.cellW);
      const U = op.and(op.add(u0, acrossU), op.lit(0xffff));
      const V = op.and(op.add(v0, acrossV), op.lit(0xffff));
      // map[(V & 0xff00) | (U >> 8)] -- a 256x256 texture addressed by the
      // two high bytes, which is exactly how the wrap tiles it.
      return s.map.atXY(op, op.shr(U, op.lit(8)), op.shr(V, op.lit(8)));
    },
  },

  // fx1/fade.c Loop_Fade — the screen fades into itself through a table built
  // per frame from the (frame-rate corrected) retention constant.
  fadeFeedback: {
    inputs: ['screen'],
    run(op, T, s) {
      const px = s.screen.at(op);
      return op.add(op.lut(T.fadeLo, lo8(op, px)),
        op.lut(T.fadeHi, hi8(op, px)));
    },
  },
};

// Build the fragment shader for one effect. The body is produced by running
// the same `run` the numeric backend uses, so the two cannot diverge.
export function emitFragment(name, glslOp, T, sources, uniforms) {
  const eff = EFFECTS[name];
  if (!eff) throw new Error(`unknown effect: ${name}`);
  const expr = eff.run(glslOp, T, sources, uniforms ?? {});
  // Declare a sampler for every source and every source palette. Only table
  // lookups register themselves (ops.js lut/lut2), so without this the
  // emitted source referenced u_screen, u_scratch and friends without ever
  // declaring them — every shader in the show would have failed to compile
  // on the first frame.
  for (const src of Object.values(sources)) {
    if (!src) continue;
    if (src.sampler) {
      glslOp.decls.add(`uniform highp ${src.samplerType ?? 'usampler2D'} ${src.sampler};`);
    }
    if (src.cmap?.sampler) glslOp.decls.add(`uniform highp usampler2D ${src.cmap.sampler};`);
  }
  const decls = [...glslOp.decls].sort().join('\n');
  const body = glslOp.stmts.join('\n');
  return `#version 300 es
precision highp float;
precision highp int;
${decls}
in vec2 v_uv;
out uvec4 o_col;
void main() {
  // ENGINE SPACE: p.y = 0 is the TOP row, matching the demo's framebuffer.
  // gl_FragCoord's origin is bottom-left, so this inverts. Every texture read
  // below is expressed in engine space and converted per-texture, because
  // uploaded buffers and rendered targets do NOT share a convention:
  // an uploaded texture's texel row 0 holds engine row 0, whereas a target
  // written by this same shader holds engine row 0 in its TOP texel row.
  ivec2 p = ivec2(int(gl_FragCoord.x), DST_H - 1 - int(gl_FragCoord.y));
${body}
  o_col = uvec4(${expr.glsl}, 0u, 0u, 0u);
}
`;
}
