// Section 04's field stage — the three routines called back to back at the top
// of the section-04 frame loop, from the PROVEN record `zilog.s04.field`
// (productions/zilog/work/evidence/claims/s04-field.json), plus the one routine
// that runs BEFORE that loop and produces the word table they consume, from the
// PROVEN record `zilog.s04.warp-table` (claims/s04-warp-table.json).
//
//   0x00402618  FUN_00404e00(dst, src)
//               the 0x20000-byte word table, built ONCE per section entry
//   0x004026dc  FUN_004116b0(dst, src, byteTable, wordTable, phase16)
//               the 256x256 32-bit texture page at scratch+0x40000
//   0x0040267f  the phase itself, computed in the root
//   0x004026e9  FUN_00415f2d(grid)
//               the 41x26 warp grid, 0x31f8 bytes, from the clock alone
//
// PIPELINE.md used to call this "generate an 8-bit field". It is neither 8-bit
// nor one field: it is a 32-bit texture page, a 41x26 grid of 8.16 fixed-point
// texel coordinates, and (elsewhere) a cell rasteriser.
//
// T IS THE SECTION-LOCAL CLOCK IN ROWS, the double at 0x0041f190 rebased for
// this section at 0x00402648 (`zilog.clock.t`). Not seconds, not absolute rows.
//
// PRECISION MODEL. The process runs with x87 control word 0x027F, PC = 53-bit
// double (`zilog.fpu.cw`), so a JS double IS the x87 register, and Math.fround
// appears exactly where the original stores through FST/FSTP dword — nowhere
// else. Every f32 boundary below is named by site in s04-field-evidence.json
// `gridGenerator.terms`; the expression tree here is a transcription of that
// machine-derived record, not of a decompilation.
//
// DELIBERATELY ABSENT, and not to be filled in from this file's neighbours:
//
//  * FUN_004120bc, the cell rasteriser at 0x004026f6. `zilog.s04.field`
//    [PROVEN] pins its geometry (25x40 cells of 8x8, grid row stride 492,
//    +0x20 / +0x4e0 / +0x2300 destination steps), its fixed-point asymmetry
//    (u and v sign-extend from 24 bits by SHL 8 / SAR 11 at
//    0x00412107-0x00412110, while the light delta at 0x00412113 is a plain
//    SAR EDI,0x3 on the full 32-bit word) and its three light paths — but NOT
//    the arithmetic that
//    binds its six self-patched immediates (0x00412295, 0x004122a1,
//    0x004122b7, 0x004122bd, 0x004123b1, 0x004123b9) to the per-pixel and
//    per-row steps, and not how the diagonal node at [ESI+0x1f8] enters the
//    interpolation. `rasteriser.selfPatch` carries no `fromArgument`, unlike
//    `composite.selfPatch`. Writing the inner loop would mean deriving it from
//    the disassembly here, which is investigator work. The record's own
//    permission is bounded by "fully specified", and the interpolator is not.
//  * the lit (0x0041226a) and saturated (0x0041245f) paths of that rasteriser.
//    `zilog.s04.field` [PROVEN] states they never execute in this section
//    (FUN_00415f2d zeroes every light byte at 0x00416177, so the OR at
//    0x00412255 is always zero) and no runtime state exercises them.
//  * every wiring decision — main.js, the section-04 root, the zilog2.gfx
//    lattice, kph2.mob, the jp0* overlays, the row filter. Another unit.
//
// NO LONGER ABSENT, and it is the ONLY thing this second record adds: the
// CONTENTS of the 0x20000 word table. `zilog.s04.field` [PROVEN] takes it as an
// opaque input and forbids inventing it; `zilog.s04.warp-table` [PROVEN]
// recovers FUN_00404e00, which fills it at 0x00402618, and buildWarpTable below
// is that routine. HOW the table is READ is still s04-field's — buildTexturePage
// keeps taking the table as a parameter and does not call buildWarpTable.

import { decodeGfxRgba, parseGfx } from './gfx.js';

// FUN_00404e00, 0x00404e00-0x00404ed9, 66 instructions of which ZERO are x87.
// Called EXACTLY ONCE in the program, at 0x00402618 — before the section-04
// frame-loop head at 0x00402673 (back edge JLE 0x00402673 at 0x00402b2e) — so
// the table is built once per section entry, not per frame. It reads nothing
// but its two arguments: no clock, no global, no second texture. Measured, not
// argued: the two runtime dumps under work/re/runtime/s04-field/ were taken at
// different tracker orders (20 and 21) and different T, in independent Wine
// runs, and they are byte-identical.
//
// Per cell (y = 0..255 outer, x = 0..255 inner):
//
//   lo = (src[y*256 + ((x-1) & 255)] - src[y*256 + ((x+2) & 255)] + x) & 0xff
//   hi = (src[((y-1) & 255)*256 + x] - src[((y+2) & 255)*256 + x] + y) & 0xff
//   dst[y*256 + x] = lo | (hi << 8)        // ONE 16-bit store, stride 2
//
// FOUR ASYMMETRIES THAT MUST NOT BE TIDIED. Each is asserted by instruction in
// s04-warp-table-evidence.json and each is re-measured against the dump:
//
//  1. THE TAPS ARE THREE APART AND OFF-CENTRE. LEA EAX,[ECX + -0x1] and
//     LEA EBX,[EAX + 0x3] give x-1 and x+2 — a difference centred half a texel
//     to the RIGHT of the cell — and the vertical pair is the same shape, seeded
//     by MOV EDX,0xffffff00 (row y-1) and reached by LEA ESI,[EDX + 0x300] (row
//     y+2). A symmetric central difference changes 53,205 of the 65,536 words.
//  2. THE SUBTRACTION IS EARLIER MINUS LATER. SUB EAX,EBX at 0x00404e68 and
//     0x00404e8b compute tap(-1) - tap(+2), so the displacement is the NEGATED
//     gradient of the height field. Reversed it still looks like refraction and
//     59,437 words are wrong — the integer form of the x87 reversed-operand trap
//     this repository has shipped bugs for.
//  3. THE LOW BYTE IS A HORIZONTAL PAIR AND THE HIGH BYTE A VERTICAL ONE, both
//     of the SAME page. Swapping them changes 65,278 words.
//  4. THE TWO HALVES ARE DISJOINT, NOT SUMMED. AND EAX,0xff at 0x00404e72 masks
//     the low half before SHL EAX,0x8 and XOR EBX,EAX, so the XOR is a packing
//     OR and nothing carries from the u axis into the v axis. Shifting by
//     anything but 8 changes 65,219 words.
//
// The identity ramp — ADD AL,CL (+x) and ADD EAX,ESI (+y) — is what makes this a
// DISPLACEMENT MAP rather than a difference image: without it, 65,535 of 65,536
// words are wrong. Everything is integer and modulo 256 per byte; both index
// axes wrap by masking, so the page is sampled TOROIDALLY; there is no
// saturation and no clamp.
//
// THE SOURCE IS pip_h.gfx, AND THE SLOT IS A TRAP. The argument is read at
// 0x004025c6 from [ESP + 0xf8] — normalised root slot 0xd4, textures/pip_h.gfx
// — and that same slot is overwritten with pipesd.gfx+0x16 at 0x0040266c, after
// this call and before the frame loop, which is what s04-field's composite
// resolves at 0x004026c9. Resolving the displacement without ordering the writes
// says this table is built from pipesd. It is not: only pip_h reproduces the
// dumped table, and every other 8-bit 256x256 texture in the archive misses on
// more than 65,400 words.
//
// `gfxBytes` is the RECORD, not the page: the +0x16 at 0x004025d1 skips the
// 22-byte GFX header, and pip_h is encoding 2, so the pixels the routine reads
// are the cumulative-delta-decoded ones. Decoding runs through this production's
// own gfx.js rather than a second transcription of the loader at 0x00409e04.
// EVIDENCE: zilog.s04.warp-table [PROVEN]
export function buildWarpTable(gfxBytes) {
  // The header this record pins, by SHA-256, in s04-warp-table-evidence.json
  // `source.header`. The routine has no bounds check of its own — it indexes a
  // 256-wide, 256-high, one-byte-per-pixel page unconditionally — so a record of
  // another shape is refused here rather than read past.
  const header = parseGfx(gfxBytes);
  if (header.width !== 256 || header.height !== 256) {
    throw new Error(`GFX: the warp source is ${header.width}x${header.height}, not 256x256`);
  }
  if (header.depth !== 8) {
    throw new Error(`GFX: the warp source is depth ${header.depth}, not 8`);
  }
  if (header.encoding !== 2) {
    throw new Error(`GFX: the warp source encoding is ${header.encoding}, not 2`);
  }
  if (header.decodedBytes !== 0x10000) {
    throw new Error(`GFX: the warp source decodes to ${header.decodedBytes} bytes, not 65536`);
  }
  if (header.dataOffset !== 0) {
    throw new Error(`GFX: the warp source data offset is ${header.dataOffset}, not 0`);
  }

  // Depth 8 replicates the one stored byte across R, G and B, so lane 0 IS the
  // page byte FUN_00404e00 loads with MOV AL,byte ptr [EAX + EBP*0x1].
  //
  // THE COPY IS NOT DEFENSIVE PROGRAMMING, it is a bug this call would otherwise
  // have. gfx.js's cumulative-delta pass writes back into `payload.slice(...)`,
  // and `slice` on a plain Uint8Array copies — but on a node Buffer it is an
  // ALIAS for subarray, so handing this function a Buffer would delta-decode the
  // caller's file bytes IN PLACE and leave the second call reading an
  // already-decoded record. The browser never sees a Buffer; a test, an
  // extractor or a build step does. `new Uint8Array(view)` copies the elements,
  // so buildWarpTable stays a pure function of its argument either way.
  const { rgba } = decodeGfxRgba(new Uint8Array(gfxBytes));
  const src = new Uint8Array(0x10000);
  for (let index = 0; index < 0x10000; index += 1) src[index] = rgba[index * 4];

  const dst = new Uint16Array(0x10000);
  let at = 0;
  for (let y = 0; y < 256; y += 1) {
    // MOV EDX,0xffffff00 seeded row y-1 and LEA ESI,[EDX + 0x300] is three rows
    // on; both are masked with AND ...,0xff00, which is the toroidal wrap.
    const row = y * 256;
    const rowBefore = ((y - 1) & 0xff) * 256;
    const rowAfter = ((y + 2) & 0xff) * 256;
    for (let x = 0; x < 256; x += 1) {
      // AND EAX,0xff on each column index: the row wraps within itself.
      const lo = (src[row + ((x - 1) & 0xff)] - src[row + ((x + 2) & 0xff)] + x) & 0xff;
      const hi = (src[rowBefore + x] - src[rowAfter + x] + y) & 0xff;
      // XOR EBX,EAX at 0x00404e96 over a low half already masked at 0x00404e72.
      dst[at] = lo | (hi << 8);
      at += 1;
    }
  }
  return dst;
}

// FUN_004116b0, 0x004116b0-0x0041171e, self-modifying: the three patched
// immediates at 0x004116ec / 0x004116f3 / 0x004116e3 are filled from arguments
// 3, 2 and 4 in the prologue, which is what fixes the argument order below.
//
// Per texel i in 0..0xffff:
//   dst[i] = satRGB(src[i] + byteTable[(uint16)(wordTable[i] + phase16)])
//
// TWO THINGS THAT LOOK LIKE DETAILS AND ARE NOT:
//  * `ADD BP,DX` at 0x004116e7 is SIXTEEN BIT. EBP is zeroed once at
//    0x004116d8 and only BP is written afterwards, so the lookup index wraps at
//    65536 and the low byte carries into the high byte — that carry is how one
//    addend scrolls the table in both axes. A 32-bit add reads past lites2.
//  * the three channel adds CLAMP at 0xff on carry (JNC over MOV reg,0xff at
//    0x004116f9 / 0x004116ff / 0x00411708); they do not wrap. Byte 3 is never
//    touched: ROR EAX,0x8 at 0x00411703 and ROL EAX,0x8 at 0x0041170c rotate
//    channel 2 through AH and back, and the store at 0x0041170f is the source
//    dword with three bytes modified.
//
// dst and src are byte views of 65,536 texels of 0x00RRGGBB (byte 0 blue,
// 1 green, 2 red, 3 padding); byteTable is the 8-bit lites2.gfx image, indexed
// over its full 16-bit range; wordTable is the 65,536-entry uint16 table
// FUN_00404e00 produced. The original reads whatever memory follows a short
// table, so nothing here bounds the caller's buffers.
// EVIDENCE: zilog.s04.field [PROVEN]
export function buildTexturePage(dst, src, byteTable, wordTable, phase16) {
  // Only DX reaches the add at 0x004116e7.
  const phase = phase16 & 0xffff;
  for (let i = 0; i < 0x10000; i += 1) {
    const add = byteTable[(wordTable[i] + phase) & 0xffff];
    const at = i * 4;
    const blue = src[at] + add;
    const green = src[at + 1] + add;
    const red = src[at + 2] + add;
    dst[at] = blue > 0xff ? 0xff : blue;
    dst[at + 1] = green > 0xff ? 0xff : green;
    dst[at + 2] = red > 0xff ? 0xff : red;
    dst[at + 3] = src[at + 3];
  }
  return dst;
}

// The scroll phase, computed in the section-04 root at 0x0040267f-0x004026bd
// and passed as argument 5 of the call at 0x004026dc.
//
//   A       = (int32)(trunc(cos(T * 0.074) * 120.0f) << 8)
//   phase16 = trunc(A + sin(T * 0.061) * 120.0f) & 0xffff
//
// cosRate 0x0041d230 = 0.074 (double), sinRate 0x0041d220 = 0.061 (double),
// amplitude 0x0041d228 = 120.0f (float). The y term is a COSINE and the x term
// a SINE, at DIFFERENT rates; the FXCH pair at 0x004026b1/0x004026b3 is an
// identity. The `<< 8` round-trips through a 32-bit stack slot (MOV
// [ESP+0x74],EAX at 0x0040269b; FILD dword at 0x0040269f), so a negative y term
// stays negative — and so the y term is already an exact integer by the time
// the sum is formed, which is the only reason the truncation below can matter.
//
// ONE TRUNCATION, AND IT TRUNCATES THE SUM. There are two _ftol calls in this
// window, 0x00402693 and 0x004026bd, but the second follows FADDP at
// 0x004026bb, so the x term is never rounded on its own. `composite.phase.
// derivation` in s04-field-evidence.json is produced by the same symbolic x87
// interpreter that emits `gridGenerator.terms` and reports
// truncationsOfTheSum: 1; the two-truncation reading `A + trunc(x)` is kept and
// refuted in `composite.phase.rejected`. This file previously wrote the
// rejected reading and called the question surfaced rather than decided.
//
// IT IS DECIDED BY THE EXECUTABLE, not by the derivation. The two readings
// differ by exactly 1 whenever cos(0.074T) and sin(0.061T) have opposite signs
// — 1404 of 1777 instants (79%) over T = 12..234, the range section 04 reaches
// — and they COINCIDE at T = 61.163368398142893, which was the only dumped
// instant, so the old runtime check was green on the wrong reading. The dump at
// work/re/runtime/s04-field/phase-discriminator/run-a and run-b (order 21,
// T = 159.59613537434711, two independent runs, identical grid/texture/warp/
// clock SHA-256) separates them: the executable's own texture page pins 0x56db,
// which is this reading; the rejected reading gives 0x56dc.
// EVIDENCE: zilog.s04.field [PROVEN]
export function sectionPhase(T) {
  const amplitude = Math.fround(120);
  // FILD dword at 0x0040269f: an exact int32, back onto the x87 stack.
  const yTerm = Math.trunc(Math.cos(T * 0.074) * amplitude) << 8;
  // FADDP 0x004026bb, then the single _ftol at 0x004026bd.
  return (Math.trunc(yTerm + Math.sin(T * 0.061) * amplitude) | 0) & 0xffff;
}

// FUN_00415f2d, 0x00415f2d-0x004161aa, 213 instructions of which 180 are x87.
// Its only input is T: 26 rows (row = -13..12) x 41 columns (col = -20..20),
// three int32 per node, stride 12, row-major, 0x31f8 bytes.
//
// Per node it is a rotation by an angle derived from T, scaled by a three-lobe
// reciprocal field. FOUR ASYMMETRIES THAT MUST NOT BE TIDIED:
//
//  1. THE RECIPROCALS ARE FDIVR ST0,ST(i) — ST(i)/ST(0), the reversed form, at
//     0x00416118 / 0x0041612a / 0x0041613b. Read as FDIV the field turns
//     inside out. This is the shape of both of nowhere's shipped bugs.
//  2. THE THREE LOBES DO NOT SHARE A FREQUENCY PAIR. Lobe 3 swaps the two
//     factors (0.02T + 0.3 - sin(0.01T) where lobes 1 and 2 have
//     0.01T [+0.3] - sin(0.02T)) and uses 0.033/0.036, which appear nowhere
//     else in the routine (0x00416032, 0x00416076).
//  3. THE ANISOTROPY COEFFICIENTS ARE REUSED ACROSS LOBES, NOT PAIRED:
//     (t8,t10), (t14,t15), (t9,t13) — the routine copies the two it still
//     needs to EBP-0x54 and EBP-0x30 at 0x0041603c-0x00416048 before the
//     column loop reuses EBP-0x8/-0xc/-0x10. Collapsing the reused slots into
//     one variable per name silently corrupts lobe 3, so every term below has
//     its own binding and t9/t10 and t13/t14 are kept apart deliberately.
//  4. FST float ptr [EBP-0x8] at 0x004160b4 DOES NOT POP. P1 squares the
//     EXTENDED (y + F1) while the rotation reloads the f32-ROUNDED one. Same
//     value, two precisions, inside one node.
//
// Both outputs pass through _ftol (truncate toward zero) and are masked to 24
// bits with MOV EDI,0xffffff at 0x00416052, which is what zeroes the
// texture-page byte of every node; the third component is written zero
// outright at 0x00416177. 196608 at 0x0041d600 is 3 << 16, so the components
// are 8.16 fixed point in texels of a 256x256 page.
//
// `grid` is an Int32Array of at least 3198 entries (26 * 41 * 3).
// EVIDENCE: zilog.s04.field [PROVEN]
export function buildWarpGrid(grid, T) {
  const f32 = Math.fround;
  const sin = Math.sin;
  const cos = Math.cos;

  // Loaded FLD dword and widened, so the f32 value is the double the x87 sees.
  const milli = f32(0.001);      // 0.0010000000474974513
  const bias = f32(0.2);         // 0.20000000298023224
  const one = f32(1);            // the FDIVR numerator
  const scale = 196608;          // 0x0041d600, a double: 3 << 16

  // Terms t1..t17, loop-invariant in T. Names and expressions are
  // s04-field-evidence.json `gridGenerator.terms`, in program order.
  const t1 = T * 0.013;                                   // 0x00415f43 f64
  const b = sin(sin(T * 0.013) + T * 0.012) * 3;          // the rotation angle
  const t2 = f32(cos(b));                                 // 0x00415f5e f32
  const t3 = f32(sin(b));                                 // 0x00415f63 f32
  const t4 = sin(T * 0.02);                               // 0x00415f7a f64
  const t5 = f32(sin(T * 0.01 - t4) * 14);                // 0x00415f8c f32
  const t6 = sin(T * 0.026);                              // 0x00415f99 f64
  const t7 = f32(cos(t1 - t6) * 11);                      // 0x00415faa f32
  const t8 = f32(sin(T * 0.09) * 0.5 + 1);                // 0x00415fc7 f32
  const t9 = f32(sin(T * 0.07) * 0.5 + 1);                // 0x00415fd8 f32
  const t10 = f32(sin(T * 0.07) * 0.5 + 1);               // 0x00415fdb f32
  const t11 = f32(sin(T * 0.01 + 0.3 - t4) * 14);         // 0x00415fed f32
  const t12 = f32(cos(t1 + 0.3 - t6) * 11);               // 0x00416004 f32
  const t13 = f32(sin(T * 0.05) * 0.5 + 1);               // 0x00416015 f32
  const t14 = f32(sin(T * 0.05) * 0.5 + 1);               // 0x00416018 f32
  const t15 = f32(sin(T * 0.03) * 0.5 + 1);               // 0x00416029 f32
  const t16 = f32(sin(T * 0.02 + 0.3 - sin(T * 0.01)) * 14);   // 0x0041605d f32
  const t17 = f32(cos(T * 0.033 + 0.3 - sin(T * 0.036)) * 11); // 0x00416088 f32

  let at = 0;
  for (let row = -13; row < 13; row += 1) {
    const y = row * 1.2;
    // EXTENDED (y + F1): FST at 0x004160b4 leaves it on the stack.
    const yF1 = y + t7;
    const t18 = f32(yF1);                                 // 0x004160b4 f32
    const t19 = f32(yF1 * yF1 * t10);                     // 0x004160be f32
    const yF2 = y + t12;
    const t20 = f32(yF2 * yF2 * t15);                     // 0x004160cf f32
    const t21 = f32(t18 * t2);                            // 0x004160ec f32
    // Lobe 3's y term is never stored, so it is never rounded.
    const yF3 = y + t17;
    const p3 = yF3 * yF3 * t13;
    for (let col = -20; col < 21; col += 1) {
      const t22 = f32(col + t5);                          // 0x004160f7 f32
      const t23 = f32(col + t5);                          // 0x004160fa f32
      const t24 = f32(col + t11);                         // 0x00416102 f32
      // Lobe 3's x term is never stored either.
      const s3 = col + t16;

      const lobe1 = one / ((t23 * t23 * t8 + t19) * milli + bias);
      const lobe2 = one / ((t24 * t24 * t14 + t20) * milli + bias);
      const lobe3 = one / ((s3 * s3 * t9 + p3) * milli + bias);
      // FSUBP at 0x0041612c then FSUBP at 0x0041613d, in that order.
      const field = lobe1 - lobe2 - lobe3;

      // 0x0041615e and 0x00416175. The u term reloads the EXTENDED product
      // t18 * t3 while the v term reloads the f32-ROUNDED t21 — one rounding
      // boundary, on one of the two, and it is not symmetric.
      grid[at] = Math.trunc((t22 * t2 - t18 * t3) * field * scale) & 0xffffff;
      grid[at + 1] = Math.trunc((t22 * t3 + t21) * field * scale) & 0xffffff;
      // AND dword ptr [ESI + 0x4],0x0 at 0x00416177: the LIGHT byte, zero on
      // every node, which is why FUN_004120bc's unlit path is the live one.
      grid[at + 2] = 0;
      at += 3;
    }
  }
  return grid;
}
