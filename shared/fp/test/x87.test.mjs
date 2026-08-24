// x87.test.mjs — pin the DIRECTION of every asymmetric x87 helper.
//
//   node --test shared/fp/test/x87.test.mjs
//
// THE REFERENCES ARE INDEPENDENT of the implementations (the fpcheck.mjs
// rule): every expectation below is a literal derived by hand from the
// instruction definitions (Intel SDM vol. 2A) or from IEEE-754 rounding
// worked on paper — never by calling the helper and writing down what it
// said. The suite also proves it CAN fail: the last test hands the reference
// a deliberately swapped implementation — the exact bug that shipped in
// kaleido — and asserts the reference rejects it. (Seen to fail against
// swapped fdivr, swapped fsubr, one-argument fpatan, and ties-away fist32,
// 2026-08-24.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fdivr, fsubr, fpatan, ftol, fistp32, fist32, f32 } from '../x87.mjs';

// --- direction of the reversed arithmetic -----------------------------------

test('fdivr(st0, src) is src/st0 — SDM: ST(0) <- SRC / ST(0)', () => {
  assert.equal(fdivr(2, 10), 5);            // NOT 0.2 — 0.2 is the shipped kaleido bug
  assert.equal(fdivr(0.75, 3.1246), 3.1246 / 0.75);
  assert.equal(fdivr(10, 0), 0);
  assert.equal(fdivr(0, 10), Infinity);
});

test('fsubr(st0, src) is src-st0 — SDM: ST(0) <- SRC - ST(0)', () => {
  assert.equal(fsubr(2, 10), 8);            // NOT -8
  assert.equal(fsubr(0.25, 1), 0.75);       // the TCB endpoint-bias shape: 1 - 0.25
  assert.ok(Object.is(fsubr(5, 5), 0));
});

// --- fpatan is atan2, quadrant by quadrant ----------------------------------

test('fpatan(st0, st1) covers all four quadrants like atan2(st1, st0)', () => {
  const q = Math.PI / 4;
  // [x=st0, y=st1, angle] — worked from the atan2 definition, not from Math.
  for (const [x, y, want] of [
    [1, 1, q], [-1, 1, 3 * q], [-1, -1, -3 * q], [1, -1, -q],
    [1, 0, 0], [-1, 0, Math.PI], [0, 1, Math.PI / 2], [0, -1, -Math.PI / 2],
  ]) {
    assert.equal(fpatan(x, y), want, `fpatan(${x}, ${y})`);
  }
});

test('fpatan genuinely differs from one-argument atan on the left half-plane', () => {
  // The credits bug: atan(y/x) folds x<0 onto x>0. If these did not differ the
  // two-operand distinction would be untested.
  const x = -0.5, y = 0.3;
  assert.notEqual(fpatan(x, y), Math.atan(y / x));
  assert.equal(fpatan(x, y), Math.atan(y / x) + Math.PI);
});

// --- the three int conversions, distinguished -------------------------------

test('ftol truncates toward zero in both signs', () => {
  assert.equal(ftol(2.7), 2);
  assert.equal(ftol(-2.7), -2);             // NOT -3 — floor is the wrong function
  assert.equal(ftol(-0.9), -0);
  assert.equal(ftol(4e12), 4e12);           // 64-bit-wide store keeps big values
});

test('fistp32 truncates and stores the integer indefinite when it cannot', () => {
  assert.equal(fistp32(2.999), 2);
  assert.equal(fistp32(-2.999), -2);
  assert.equal(fistp32(2147483647.9), 2147483647);
  assert.equal(fistp32(2147483648), -2147483648);   // overflow -> 0x80000000
  assert.equal(fistp32(-3e9), -2147483648);
  assert.equal(fistp32(NaN), -2147483648);
});

test('fist32 rounds to nearest, TIES TO EVEN — not Math.round', () => {
  assert.equal(fist32(2.5), 2);             // Math.round says 3
  assert.equal(fist32(3.5), 4);
  assert.equal(fist32(-2.5), -2);           // Math.round says -2 as well, but…
  assert.equal(fist32(-3.5), -4);           // …Math.round says -3 here
  assert.equal(fist32(2.4), 2);
  assert.equal(fist32(2.6), 3);
  assert.equal(fist32(NaN), -2147483648);
});

test('f32 is round-to-nearest single (FST dword under the default CW)', () => {
  assert.equal(f32(0.1), Math.fround(0.1));
  assert.notEqual(f32(0.1), 0.1);
});

// --- the suite can fail: swapped implementations must be rejected ------------

test('the references reject the swapped-direction implementations', () => {
  const swappedFdivr = (st0, src) => st0 / src;      // the kaleido bug, as code
  const swappedFsubr = (st0, src) => st0 - src;
  const collapsedAtan = (st0, st1) => Math.atan(st1 / st0);
  const tiesAway = (x) => Math.round(x);
  assert.notEqual(swappedFdivr(2, 10), 5);
  assert.notEqual(swappedFsubr(2, 10), 8);
  assert.notEqual(collapsedAtan(-1, 1), 3 * (Math.PI / 4));
  assert.notEqual(tiesAway(2.5), 2);
});
