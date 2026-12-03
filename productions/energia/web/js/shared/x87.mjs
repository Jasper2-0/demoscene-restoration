// x87.mjs — the x87 semantics every hand-port keeps re-deriving, once.
//
// Every visual bug in nowhere traced to one x87 instruction read with the
// wrong direction: FDIVR at 0x1000158f read as a plain divide (the kaleido
// ellipse), FPATAN at 0x100016df read as one-argument atan (the credits
// sphere). Neither mistake is possible to WRITE with these helpers, because
// the direction is in the signature and pinned by shared/fp/test/x87.test.mjs
// against values derived from the instruction definitions, not from any
// port's expectations.
//
// NAMING CONVENTION. Each helper is named for its instruction, and its FIRST
// parameter is ST(0) — the stack top, the value most recently loaded — so a
// call site reads in the same order as the disassembly line it transcribes:
//
//     fdivr  dword ptr [demo]         =>   fdivr(st0, demoValue)
//
// The R in FDIVR/FSUBR means the destination is on the RIGHT of the
// operator: ST(0) <- SRC op ST(0). (Intel SDM vol. 2A: FDIVR — "Reverse
// Divide", ST(0) <- SRC / ST(0); FSUBR — ST(0) <- SRC - ST(0).)
//
// INT CONVERSION comes in three distinct semantics, and which one a site
// needs is a property of the surrounding instructions, not of taste:
//   * ftol()    — the MSVC __ftol helper: FLDCW sets round-toward-zero, FISTP
//                 stores, FLDCW restores. Truncation toward zero, kept as a
//                 double (the helper returns edx:eax; sites that consume only
//                 eax want fistp32 instead).
//   * fistp32() — FISTP dword with the DEFAULT control word after __ftol's
//                 FLDCW: truncate; NaN and out-of-int32-range store the
//                 "integer indefinite" 0x80000000.
//   * fist32()  — FIST/FISTP dword under the power-on control word (no FLDCW
//                 in sight): round to NEAREST, ties to EVEN. Math.round is
//                 ties-away-from-zero and is the wrong function here.
// A port site that shows the OR AH,0xc / FLDCW dance is __ftol; one without
// it rounds to nearest-even. Ask the instruction, not the arithmetic.

/** FDIVR: ST(0) <- src / st0 — the memory/register operand divided BY the stack top. */
export const fdivr = (st0, src) => src / st0;

/** FSUBR: ST(0) <- src - st0 — the memory/register operand MINUS the stack top. */
export const fsubr = (st0, src) => src - st0;

/**
 * FPATAN: ST(1) <- atan(ST(1) / ST(0)), quadrant-correct — i.e. atan2(st1, st0).
 * The instruction takes TWO operands off the stack; reading it as a
 * one-argument atan collapses the left half-plane onto the right.
 * Typical sequence: fld y; fld x; fpatan  =>  fpatan(x, y)  (x was loaded
 * last, so x is ST(0)).
 */
export const fpatan = (st0, st1) => Math.atan2(st1, st0);

/** __ftol: truncation toward zero, value kept as a double (fits 64-bit stores). */
export const ftol = (x) => Math.trunc(x);

/**
 * FISTP dword with truncation (after __ftol's FLDCW): int32, toward zero;
 * NaN or out-of-range stores the integer indefinite -0x80000000.
 */
export function fistp32(x) {
  const t = Math.trunc(x);
  if (!Number.isFinite(t) || t < -2147483648 || t > 2147483647) return -2147483648;
  return t | 0;
}

/**
 * FIST/FISTP dword under the default control word: round to nearest, ties to
 * EVEN. NaN or out-of-range stores the integer indefinite -0x80000000.
 */
export function fist32(x) {
  if (!Number.isFinite(x) || x < -2147483648.5 || x >= 2147483647.5) return -2147483648;
  const f = Math.floor(x), d = x - f;
  const n = d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1);
  return n | 0;
}

/** FST dword: store at single precision, round to nearest (the default CW). */
export const f32 = Math.fround;
