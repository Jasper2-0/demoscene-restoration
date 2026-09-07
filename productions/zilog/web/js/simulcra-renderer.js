import { drawNativeText } from './font.js';
import { drawNativePointSprite, POINT_FALLOFF } from './software-renderer.js';

// PROVISIONAL DIAGNOSTIC. work/re/PIPELINE.md records the byte-confirmed native
// section. The code below predates that audit and is known not to be native:
// its grid coordinates still approximate the executable's x87 generator, its
// particle driver does not implement recovered S2-P, and the order-10
// framebuffer-inversion pass is absent. The isolated 41x26x3 integer warp
// raster is adopted below; work/re/ADOPTION.md is the status authority.

const DEFAULT_WIDTH = 320;
const DEFAULT_HEIGHT = 200;
const WARP_COLUMNS = 41;
const WARP_ROWS = 26;
const WARP_COMPONENTS = 3;

const SIMULCRA_WARP_TEXTURE = (() => {
  const texture = new Uint8Array(256 * 256);
  const step = Math.PI * 2 / 256;
  let at = 0;
  for (let y = 0; y < 256; y += 1) {
    const vertical = Math.cos(y * step + Math.PI) + 1;
    for (let x = 0; x < 256; x += 1) {
      texture[at] = Math.trunc(
        vertical * (Math.cos(x * step + Math.PI) + 1) * 56 + 16,
      );
      at += 1;
    }
  }
  return texture;
})();

// FUN_00401040, the clamped ramp. Section 02 accounts for five of its fifteen
// call sites. Every argument crosses the boundary as float32 — the callee loads
// all five parameters as `float ptr` and the caller pushes the clock through
// `FSTP float ptr [ESP]` — and the body is `(t - t0) * (v1 - v0) / (t1 - t0) + v0`,
// the divide being FDIVP ST(1)/ST(0) at 0x00401082.
//
// The RESULT is deliberately NOT rounded here. FUN_00401040 contains no store
// instruction at all, so it returns in ST(0) and every rounding decision belongs
// to the caller: ten of the fifteen sites pop into an `FSTP float` and five keep
// the unrounded 53-bit double for an FCOMP or an MSVCRT `_ftol`. Rounding inside
// this helper would corrupt those five — simulcraExitThreshold below is one of
// them (zilog.clock.t, resultBoundary.rule).
// EVIDENCE: zilog.clock.t [PROVEN]
function mapClamped(value, start, end, from, to) {
  const t = Math.fround(value);
  const t0 = Math.fround(start);
  const t1 = Math.fround(end);
  const v0 = Math.fround(from);
  const v1 = Math.fround(to);
  if (t < t0) return v0;
  if (t > t1) return v1;
  return (t - t0) * (v1 - v0) / (t1 - t0) + v0;
}

// FUN_004110e0 darkens a 32-bit picture wherever an 8-bit mask exceeds the
// supplied threshold. Its 32-value feather is a lookup-table multiply.
export function applyMaskThresholdNative(rgba, maskRgba, threshold) {
  if (maskRgba.length < rgba.length) throw new Error('mask: image is smaller than the framebuffer');
  const cutoff = Math.trunc(threshold);
  for (let at = 0; at < rgba.length; at += 4) {
    const distance = maskRgba[at] - cutoff;
    if (distance <= 0) continue;
    if (distance >= 32) {
      rgba[at] = 0;
      rgba[at + 1] = 0;
      rgba[at + 2] = 0;
      continue;
    }
    const multiplier = 255 - distance * 8;
    rgba[at] = Math.trunc(rgba[at] * multiplier / 256);
    rgba[at + 1] = Math.trunc(rgba[at + 1] * multiplier / 256);
    rgba[at + 2] = Math.trunc(rgba[at + 2] * multiplier / 256);
  }
  return rgba;
}

// S2-07. Takes G, the ABSOLUTE clock: the 787..848 window is on that scale.
//
// THE ONE RESULT THAT IS NOT ROUNDED, and it is the only one of the fifteen.
// Site 0x004020a2's store at 0x004020a7 is `FST float ptr [0x0041f174]` — it
// does NOT pop, and that global is never read again anywhere in the image (its
// only other reference is the `MOV dword ptr [0x0041f174],0x43870000`
// initialiser at 0x00401be6). The sole consumer of the value is the `_ftol` at
// 0x004020ad, which is handed the UNROUNDED 53-bit double still in ST(0) and
// whose EAX becomes FUN_004110e0's threshold. Rounding it here would be wrong
// at exactly the frames where the f32 rounds up across an integer.
// EVIDENCE: zilog.clock.t [PROVEN]
export function simulcraExitThreshold(globalRow) {
  return mapClamped(Number(globalRow) || 0, 787, 848, 270, -26);
}

// S2-01. Takes G, the ABSOLUTE clock. Feeding it the section-local T puts the
// 303..848 window out of range and collapses the frame (measured: 0.04%).
//
// Site 0x00401c33 stores the result with `FSTP float ptr [0x0041f1b8]` at
// 0x00401c40 — it pops, so the double is gone and every read of that global
// (`FLD float` at 0x00401cc5, the `< 260` test, and at 0x00401cf1, the _ftol
// that feeds the mask call) sees an f32. Hence the fround.
// EVIDENCE: zilog.clock.t [PROVEN]
export function simulcraRevealThreshold(globalRow) {
  return Math.fround(mapClamped(Number(globalRow) || 0, 303, 848, -32, 1492));
}

// S2-02/S2-03. Takes G, the ABSOLUTE clock.
//
// Both ramps store through `FSTP float ptr [0x0041f1cc]` — site 0x00401c6c at
// 0x00401c71, site 0x00401ca4 at 0x00401ca9 — and both pop, so the amount is an
// f32 wherever it is read back (`FLD float` at 0x00401d0d and the chain through
// 0x00401e27). The orders 7-8 branch is the port's own MODEL of a frame where
// NEITHER ramp runs and [0x0041f1cc] simply keeps what site 0x00401c6c last
// stored. What zilog.clock.t proves is only that whatever is retained is an
// f32: every reference to that global image-wide is an f32 access or a MOV of
// an f32 bit pattern, never a `double ptr`. So the literal is Math.fround(9.66)
// — the double 9.66 is a value the original cannot hold at this address.
//
// THAT THE RETAINED VALUE IS THE RAMP'S ENDPOINT IS NOT PROVEN, and there is a
// counterexample in this repository. It holds only if some order-6 frame landed
// at G >= 424, and the oracle's own whole-show recording steps 700 ms — about
// 12.3 rows per frame — so it skips that window: its last order-6 frame is
// frame 34 at G = 417.643589, where the retained f32 is 9.15253734588623 and
// not 9.66 (work/re/runtime/clock-T/frames.idx, read by column name). At a real
// cadence the step is a fraction of a row and a frame always falls in the
// window, which is why the branch is right for the show and wrong for a
// coarse-stepped replay. STATUS GRANULARITY: this symbol carries a PROVEN
// marker for the two ramps and their f32 boundary; this one branch of it is a
// model, and a probe that reads [0x0041f1cc] on an order-7 frame would settle
// it.
// EVIDENCE: zilog.clock.t [PROVEN]
export function simulcraParticleAmount(globalRow, effectRow = globalRow) {
  const time = Number(globalRow) || 0;
  const order = Math.floor((Number(effectRow) || 0) / 64);
  if (order < 7) return Math.fround(mapClamped(time, 303, 424, 0, 9.66));
  if (order <= 8) return Math.fround(9.66);
  return Math.fround(mapClamped(time, 545, 787, 9.66, 0));
}

// Outdated approximation of FUN_004161ab. S2-G1 in work/re/FORMULAS.md records
// the recovered x87 formula and float-store boundaries. This diagnostic now
// supplies the correct triple layout and generator-owned zero z component, but
// its u/v arithmetic remains provisional until an original-output oracle pins
// the x87-to-JavaScript translation.
export function createSimulcraWarpGridProvisional(animationRow) {
  const time = Number(animationRow) || 0;
  const angle = Math.sin(time * 0.012 + Math.sin(time * 0.013)) * 3;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const center = Math.sin(time * 0.12) * 0.01 + 0.09;
  const columnOffset = Math.sin(time * 0.05 - Math.sin(time * 0.02)) * 6;
  const rowOffset = Math.cos(time * 0.063 - Math.sin(time * 0.026)) * 6;
  const columnScale = Math.sin(time * 0.09) * 0.9 + 1;
  const rowScale = Math.sin(time * 0.07) * 0.9 + 1;
  const grid = new Int32Array(WARP_COLUMNS * WARP_ROWS * WARP_COMPONENTS);
  let at = 0;
  for (let row = -13; row < 13; row += 1) {
    const ry = row * 1.2 + rowOffset;
    const rowSquared = ry * ry * rowScale;
    const rowSine = ry * sine;
    const rowCosine = ry * cosine;
    for (let column = -20; column < 21; column += 1) {
      const cx = column + columnOffset;
      const reciprocal = 1 / ((cx * cx * columnScale + rowSquared) * 0.001 + center);
      grid[at] = Math.trunc((cx * cosine - rowSine) * reciprocal * 524288) & 0xffffff;
      grid[at + 1] = Math.trunc((cx * sine + rowCosine) * reciprocal * 524288) & 0xffffff;
      grid[at + 2] = 0;
      at += WARP_COMPONENTS;
    }
  }
  return grid;
}

// EVIDENCE: zilog.section02.warp-raster [PROVEN]
function nativeWarpEighthDelta(from, to) {
  // The executable obtains a signed 24-bit delta by shifting the subtraction
  // left eight in a 32-bit register, then arithmetically right by eleven.
  return ((to - from) << 8) >> 11;
}

// EVIDENCE: zilog.section02.warp-raster [PROVEN]
export function warpSimulcraMaskNative(grid, texture = SIMULCRA_WARP_TEXTURE) {
  if (grid.length !== WARP_COLUMNS * WARP_ROWS * WARP_COMPONENTS) {
    throw new Error('simulcra: warp grid must contain 41x26 (u,v,z) triples');
  }
  if (texture.length !== 256 * 256) {
    throw new Error('simulcra: warp texture must be 256x256 bytes');
  }
  const mask = new Uint8Array(DEFAULT_WIDTH * DEFAULT_HEIGHT);
  for (let cellY = 0; cellY < WARP_ROWS - 1; cellY += 1) {
    for (let cellX = 0; cellX < WARP_COLUMNS - 1; cellX += 1) {
      const topLeft = (cellY * WARP_COLUMNS + cellX) * WARP_COMPONENTS;
      const topRight = topLeft + WARP_COMPONENTS;
      const bottomLeft = topLeft + WARP_COLUMNS * WARP_COMPONENTS;
      const bottomRight = bottomLeft + WARP_COMPONENTS;
      let sourceU = grid[topLeft] | 0;
      let sourceV = grid[topLeft + 1] | 0;
      let sourceZ = grid[topLeft + 2] | 0;
      const leftStepU = nativeWarpEighthDelta(grid[topLeft], grid[bottomLeft]);
      const leftStepV = nativeWarpEighthDelta(grid[topLeft + 1], grid[bottomLeft + 1]);
      const leftStepZ = ((grid[bottomLeft + 2] - grid[topLeft + 2]) | 0) >> 3;
      let rowStepU = nativeWarpEighthDelta(grid[topLeft], grid[topRight]);
      let rowStepV = nativeWarpEighthDelta(grid[topLeft + 1], grid[topRight + 1]);
      let rowStepZ = ((grid[topRight + 2] - grid[topLeft + 2]) | 0) >> 3;
      const bottomStepU = nativeWarpEighthDelta(grid[bottomLeft], grid[bottomRight]);
      const bottomStepV = nativeWarpEighthDelta(grid[bottomLeft + 1], grid[bottomRight + 1]);
      const bottomStepZ = ((grid[bottomRight + 2] - grid[bottomLeft + 2]) | 0) >> 3;
      const stepChangeU = ((bottomStepU - rowStepU) | 0) >> 3;
      const stepChangeV = ((bottomStepV - rowStepV) | 0) >> 3;
      const stepChangeZ = ((bottomStepZ - rowStepZ) | 0) >> 3;
      const topLeftZ = (grid[topLeft + 2] >>> 16) & 0xff;
      const topRightZ = (grid[topRight + 2] >>> 16) & 0xff;
      const bottomLeftZ = (grid[bottomLeft + 2] >>> 16) & 0xff;
      const bottomRightZ = (grid[bottomRight + 2] >>> 16) & 0xff;
      const zOr = topLeftZ | topRightZ | bottomLeftZ | bottomRightZ;
      const zAnd = topLeftZ & topRightZ & bottomLeftZ & bottomRightZ;
      for (let subY = 0; subY < 8; subY += 1) {
        let u = sourceU;
        let v = sourceV;
        let z = sourceZ;
        let destination = (cellY * 8 + subY) * DEFAULT_WIDTH + cellX * 8;
        for (let subX = 0; subX < 8; subX += 1) {
          const sourceByte = texture[((v >>> 16) & 0xff) * 256 + ((u >>> 16) & 0xff)];
          if (zOr === 0) {
            mask[destination] = 255 - sourceByte;
          } else if (zAnd === 0xff) {
            mask[destination] = 0;
          } else {
            const zByte = (z >>> 16) & 0xff;
            mask[destination] = Math.imul(255 - zByte, 255 - sourceByte) >>> 8;
          }
          destination += 1;
          u = (u + rowStepU) | 0;
          v = (v + rowStepV) | 0;
          z = (z + rowStepZ) | 0;
        }
        sourceU = (sourceU + leftStepU) | 0;
        sourceV = (sourceV + leftStepV) | 0;
        sourceZ = (sourceZ + leftStepZ) | 0;
        rowStepU = (rowStepU + stepChangeU) | 0;
        rowStepV = (rowStepV + stepChangeV) | 0;
        rowStepZ = (rowStepZ + stepChangeZ) | 0;
      }
    }
  }
  return mask;
}

// S2-G1: the 41x26x3 REVEAL grid, FUN_004161ab — the native generator.
//
// The provisional version this replaces had the right shape and the right
// trigonometry; what it lacked is the part ADOPTION.md called "the x87/f32
// boundaries", and those are not decoration. The routine rounds some
// intermediates to float32 and leaves others live in the x87 stack, and it does
// so ASYMMETRICALLY in two places that no tidy rewrite would guess:
//
//   * `sx` is stored to f32 while `sy` stays in the register;
//   * `rowSin` is stored to f32 while `rowCos` stays in the register.
//
// "Stays in the register" is a DOUBLE, not an extended value: the control word
// is 0x027f, PC = 53-bit (zilog.fpu.cw, measured on both threads at three
// sites), so an unstored x87 intermediate is a JavaScript number exactly. This
// comment said "extended" and was wrong; the code below was already right.
//
// The reciprocal is FDIVR at 0x004162c0, which is what proves `1.0f / denom`
// rather than the other ordering — the trap shared/fp/x87.mjs exists for.
// The two outputs are a 64-bit truncation whose LOW 32 BITS are then masked to
// 24: `Math.trunc(x) & 0xffffff` is only the same thing while the value fits in
// int32, so the wider form is used here.
// EVIDENCE: work/re/FORMULAS.md S2-G1, ranges 0x4161b1-0x4162fb
export function createSimulcraRevealGrid(animationRow) {
  const t = Number(animationRow) || 0;
  const f32 = Math.fround;
  const K = 524288;
  const MILLI = 0.0010000000474974513;      // the f32 0.001 the routine loads

  const a = 3 * Math.sin(0.012 * t + Math.sin(0.013 * t));
  const ca = f32(Math.cos(a));
  const sa = f32(Math.sin(a));
  const center = f32(0.09 + 0.01 * Math.sin(0.12 * t));
  const ox = f32(6 * Math.sin(0.05 * t - Math.sin(0.02 * t)));
  const oy = f32(6 * Math.cos(0.063 * t - Math.sin(0.026 * t)));
  const sx = f32(1 + 0.9 * Math.sin(0.09 * t));
  const sy = 1 + 0.9 * Math.sin(0.07 * t);          // x87, deliberately NOT f32
  const low24 = (x) => {
    if (!Number.isFinite(x)) return 0;
    return Number(BigInt.asUintN(32, BigInt(Math.trunc(x))) & 0xffffffn);
  };

  const grid = new Int32Array(41 * 26 * 3);
  let at = 0;
  for (let r = -13; r <= 12; r += 1) {
    const R = r * 1.2 + oy;
    const rowSq = f32(R * R * sy);
    const rowSin = f32(R * sa);
    const rowCos = R * ca;                          // x87, deliberately NOT f32
    for (let c = -20; c <= 20; c += 1) {
      const C = c + ox;
      const q = 1.0 / (MILLI * (C * C * sx + rowSq) + center);
      grid[at] = low24(K * q * (C * ca - rowSin));
      grid[at + 1] = low24(K * q * (C * sa + rowCos));
      grid[at + 2] = 0;
      at += 3;
    }
  }
  return grid;
}

// S2-05. Orders > 9 only.
//
// Site 0x00401ffc stores with `FSTP float ptr [0x0041f170]` at 0x00402008 and
// pops, and both back-reads are f32: `FLD float` at 0x00402014 (the
// `zControl > 0` test) and at 0x00402037 (then x 65536, then _ftol).
// EVIDENCE: zilog.clock.t [PROVEN]
export function simulcraZControl(globalRow) {
  return Math.fround(mapClamped(Number(globalRow) || 0, 606, 848, 255, -616));
}

// S2-G2: the 41x26x3 INVERSION grid, FUN_00416322.
//
// Same output shape as the reveal grid and a different generator. Two quirks are
// byte-confirmed and are reproduced rather than normalised away:
//
//   * THE FIRST COLUMN TAKES A DIFFERENT x87 STACK PATH. Later columns pass
//     through FLD [0x0041f190] at 0x004164a3; the first jumps straight to
//     0x004164a9, so FLD ST3 at 0x004164da selects R0 once and T thereafter.
//     That is the `d` selector below.
//   * THE SECOND OUTPUT MIXES THE TWO COORDINATE FIELDS. Its numerator loads
//     the rounded C0 at 0x0041651b while its denominator uses C1.
//
// Both reciprocals are FDIVR (0x004164ca, 0x00416515), which is what fixes the
// operand direction; the expressions below are already in resolved form.
// EVIDENCE: work/re/FORMULAS.md S2-G2, ranges 0x416328-0x416548
export function createSimulcraInversionGrid(animationRow) {
  const t = Number(animationRow) || 0;
  const f32 = Math.fround;
  const K = 524288;

  const a = 3 * Math.sin(0.012 * t + Math.sin(0.013 * t));
  const ca = f32(Math.cos(a));
  const sa = f32(Math.sin(a));
  const center = f32(0.3 + 0.01 * Math.sin(0.12 * t));

  const ox0 = f32(16 * Math.sin(0.02 * t - Math.sin(0.02 * t)));
  const oy0 = f32(16 * Math.cos(0.033 * t - Math.sin(0.026 * t)));
  const sx0 = f32(1 + 0.9 * Math.sin(0.09 * t));
  const sy0 = f32(0.5 + 0.1 * Math.sin(0.07 * t));

  const ox1 = f32(16 * Math.sin(0.03 * t - Math.sin(0.04 * t)));
  const oy1 = f32(16 * Math.cos(0.023 * t - Math.sin(0.016 * t)));
  const sx1 = f32(1 + 0.9 * Math.sin(0.04 * t));
  const sy1 = f32(0.5 + 0.1 * Math.sin(0.05 * t));

  const MILLI = 0.0010000000474974513;   // the f32 0.001 the routine loads
  const grid = new Int32Array(41 * 26 * 3);
  let at = 0;
  for (let r = -13; r <= 12; r += 1) {
    const rbx = r * 1.2;
    const rb = f32(rbx);
    const r0 = rbx + oy0;
    const rowSq0 = f32(r0 * r0 * sy0);
    const rowSin0 = f32(r0 * sa);
    const r1 = rb + oy1;
    const rowSq1 = f32(r1 * r1 * sy1);
    // R0, NOT R1 — and this is the mix the ledger gestures at without locating.
    // 0x00416496 stores rowSq1 and pops, 0x00416499 pops R1, and 0x0041649b
    // multiplies what is left — R0 — by ca. rowSq1 uses R1; rowCos1 uses R0.
    const rowCos1 = f32(r0 * ca);
    for (let c = -20; c <= 20; c += 1) {
      const c0x = c + ox0;
      const c0 = f32(c0x);
      const q0 = 1.0 / (MILLI * (c0x * c0x * sx0 + rowSq0) + center);
      // T FOR EVERY COLUMN. `fld %st(3)` at 0x004164da reaches past the two
      // C0x copies to whatever the row/column entry left on the stack, and both
      // loops push T (0x00416457, 0x004164a3). FORMULAS.md said this selected R0
      // on the first column; measured against the original's own grid that was
      // wrong, and it was the last structural difference — 26 components per
      // frame, exactly one per row, all in column 0.
      const d = t;
      const u = Math.trunc(K * (q0 * (c0x * ca - rowSin0) + 0.1 * d)) & 0x00ffffff;
      const c1 = f32(c) + ox1;
      const q1 = 1.0 / (MILLI * (c1 * c1 * sx1 + rowSq1) + center);
      const v = Math.trunc(K * q1 * (c0 * sa + rowCos1)) & 0x00ffffff;
      grid[at] = u; grid[at + 1] = v; grid[at + 2] = 0;
      at += 3;
    }
  }
  return grid;
}

// S2-10: FUN_00411392, the warped framebuffer inversion. For mask m and channel
// p it emits p at m == 0, 255-p at m == 255, and otherwise
// floor((255-m)*p/256) + floor(m*(255-p)/256) -- a cross-fade between the
// channel and its complement, driven by the warped byte mask. It mutates the
// destination IN PLACE and does not replace it with the mask (S2-11).
// EVIDENCE: work/re/FORMULAS.md S2-10, 0x411392-0x411410
export function applyWarpedInversionNative(rgba, mask, width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT) {
  const count = width * height;
  if (mask.length < count) throw new Error('inversion: mask does not cover the framebuffer');
  for (let i = 0; i < count; i += 1) {
    const m = mask[i];
    const at = i * 4;
    for (let ch = 0; ch < 3; ch += 1) {
      const p = rgba[at + ch];
      if (m === 0) continue;
      else if (m === 255) rgba[at + ch] = 255 - p;
      else rgba[at + ch] = Math.trunc((255 - m) * p / 256) + Math.trunc(m * (255 - p) / 256);
    }
  }
}

function applyByteMaskThresholdNative(rgba, mask, threshold) {
  const cutoff = Math.trunc(threshold);
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    const distance = mask[pixel] - cutoff;
    if (distance <= 0) continue;
    const at = pixel * 4;
    if (distance >= 32) {
      rgba[at] = 0;
      rgba[at + 1] = 0;
      rgba[at + 2] = 0;
      continue;
    }
    const multiplier = 255 - distance * 8;
    rgba[at] = Math.trunc(rgba[at] * multiplier / 256);
    rgba[at + 1] = Math.trunc(rgba[at + 1] * multiplier / 256);
    rgba[at + 2] = Math.trunc(rgba[at + 2] * multiplier / 256);
  }
}

function controlledCueText(text, intensity) {
  // Native strings begin with: set colour, space, set tracking to four,
  // toggle subtractive/inverted rendering, then the printable text.
  return String.fromCharCode(0x08, intensity & 0xff, 0x20, 0x07, 0x34, 0x0b) + text;
}

// S2-P: the sixteen-ring particle driver, root evidence 0x401d24-0x401f20.
//
// Adopted as a UNIT, which fix-loop #1 established was necessary: correcting one
// sub-expression while the driver was still fed the wrong clock made the frame
// WORSE (64.90% -> 42.39% identical), because two errors were partly cancelling.
// The clock separation landed first (#2), then the native sprite (#3).
//
// TWO defects were in the horizontal coordinate, not one:
//   * the cosine took `theta - 0.01*T` where the instruction stream takes
//     `P - 0.01*T` -- the RING SEED, not the angle;
//   * the radial-squared term carried an extra `* T`. The stream loads the same
//     stored `radial` twice at 0x401ebf/0x401ec3 and there is no T in it.
// EVIDENCE: work/re/FORMULAS.md S2-P
export function drawSimulcraParticles(rgba, animationRow, amount) {
  const time = Number(animationRow) || 0;
  const strength = Math.fround(amount);
  if (!(strength > 0)) return 0;
  let sprites = 0;
  let direction = 1;
  for (let phaseSeed = 0x1400; phaseSeed < 0x10000; phaseSeed += 0x0f00) {
    const radial = Math.fround((Math.trunc(time * 130 + phaseSeed) & 0xffff) * 0.003);
    const verticalPhase = phaseSeed * 0.3;
    const horizontalPhase = phaseSeed * 0.2;
    let theta = 0;
    while (theta < 6.28) {
      const radius = Math.sin(direction * time * 0.14 + theta + phaseSeed) * 4 + 5;
      const inverseIntensity = Math.trunc(255 - strength * 12 + radius * strength) & 0xff;
      const y = Math.sin(time * 0.013 + verticalPhase) * 60
        + Math.sin(theta) * radial + 100;
      const x = Math.sin((time * 0.02 + horizontalPhase)
          - Math.cos(phaseSeed - time * 0.01)) * 60
        + 0.01 * radial * radial * Math.cos(theta) + 160;
      // S2-P calls FUN_00414ec2, NOT the section-01 colour sprite
      // (FUN_00415702) this used to borrow. That routine takes 24.8 fixed
      // coordinates, a single `inverse` byte and the point table, and it has a
      // real clipped path -- the four edge recurrences recorded as S2-PC.
      // drawNativePointSprite implements it.
      if (drawNativePointSprite(
        rgba, DEFAULT_WIDTH, DEFAULT_HEIGHT,
        Math.trunc(x * 256), Math.trunc(y * 256), Math.trunc(radius * 256),
        inverseIntensity, POINT_FALLOFF,
      )) sprites += 1;
      theta = Math.fround(theta + 0.06);
    }
    direction = -direction;
  }
  return sprites;
}

export function renderSimulcraDiagnostic(baseRgba, maskRgba, effectRow, options = {}) {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const expected = width * height * 4;
  if (baseRgba.length < expected || maskRgba.length < expected) {
    throw new Error('simulcra: assets do not cover the framebuffer');
  }
  const rgba = new Uint8ClampedArray(baseRgba.slice(0, expected));
  /* TWO CLOCKS, not one. FORMULAS.md separates G (absolute) from
     T = G - sectionBase (section-local). The thresholds S2-01..S2-07 map
     clampMap(G, 303, 848, ...) on the ABSOLUTE scale -- measured: feeding them
     T collapses the frame to 0.04% identical -- while S2-P's driver consumes T
     throughout (130*T, dir*T*0.14, 0.013*T, 0.02*T, 0.01*T).
     Collapsing them made S2-P impossible to adopt even one term at a time
     (work/FIXLOOP_LOG.md #1). `globalRow` defaults to `animationRow` so every
     existing caller keeps its current behaviour exactly. */
  const globalRow = options.globalRow ?? options.animationRow ?? effectRow;
  const animationRow = options.animationRow ?? effectRow;

  let revealMaskThreshold = null;
  if (options.warp !== false) {
      const threshold = simulcraRevealThreshold(globalRow);
    if (threshold < 260) {
      // S2-G1, the native generator. `grid: 'provisional'` keeps the old one
      // reachable so section02-probe.mjs can measure the difference rather than
      // assert it.
      const grid = options.grid === 'provisional'
        ? createSimulcraWarpGridProvisional(animationRow)
        : createSimulcraRevealGrid(animationRow);
      const revealMask = warpSimulcraMaskNative(grid);
      applyByteMaskThresholdNative(rgba, revealMask, threshold);
      revealMaskThreshold = threshold;
    }
  }

  const particleAmount = options.particles === false
    ? 0 : simulcraParticleAmount(globalRow, effectRow);   // S2-02/S2-03 use G
  const particleSprites = drawSimulcraParticles(rgba, animationRow, particleAmount);

  let inversionApplied = false;
  let cueTextDrawn = false;
  if (options.cueText && options.cueTextIntensity > 0 && options.cueTextFont) {
    drawNativeText(
      rgba, width, height, options.cueTextFont,
      controlledCueText(options.cueText, options.cueTextIntensity), 2, 10,
    );
    cueTextDrawn = true;
  }

  // PIPELINE.md section 02 step 5: for orders greater than 9, generate the
  // SECOND grid, optionally write one z into all 1,066 vertices, warp the byte
  // texture into B, then invert A in place through it. This runs after the
  // particles and the cue text and before the mask5 exit threshold, and it is a
  // whole PASS that was previously absent -- not a sprite blend.
  let zControl = null;
  const order = Math.floor((Number(effectRow) || 0) / 64);
  if (options.inversion !== false && order > 9) {
    zControl = simulcraZControl(globalRow);                       // S2-05
    const grid = createSimulcraInversionGrid(animationRow);       // S2-G2
    if (zControl > 0) {                                           // S2-06
      // TIMES 65536. The z member is written in the SAME 16.16 scale as u and
      // v, because the warp samples every component as (value >>> 16) & 255.
      // 0x0040203d does `FMUL double [0x0041d258]` — that constant is exactly
      // 65536.0 — before the _ftol at 0x00407036 and the store at 0x00402048.
      // Writing the raw integer instead makes the sampled z byte 0 for any
      // plausible zControl, which is the ALL-ZERO branch: full inversion on
      // every cell, every frame, where the original wants almost none.
      const z = Math.trunc(zControl * 65536);
      for (let i = 2; i < grid.length; i += 3) grid[i] = z;
    }
    applyWarpedInversionNative(rgba, warpSimulcraMaskNative(grid), width, height);  // S2-10
    inversionApplied = true;
  }

  let exitMaskThreshold = null;
  if (effectRow > 831) {
    exitMaskThreshold = simulcraExitThreshold(globalRow);
    applyMaskThresholdNative(rgba, maskRgba, exitMaskThreshold);
  }

  return Object.freeze({
    width,
    height,
    rgba,
    revealMaskThreshold,
    particleAmount,
    exitMaskThreshold,
    stats: Object.freeze({
      cueTextDrawn,
      inversionApplied,
      zControl,
      revealWarpApplied: revealMaskThreshold !== null,
      particleSprites,
    }),
  });
}
