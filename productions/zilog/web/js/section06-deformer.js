// FUN_0040a6e5. The scalar expressions and their store widths are recorded in
// work/re/s06-deformer-evidence.json; constants are generated from the PE.
import { SECTION06_DEFORMER_DATA } from './section06-deformer-data.js';

const { groupSize, pointStride, constants: c } = SECTION06_DEFORMER_DATA;

// Six f32 locals and one unrounded z, evaluated once for a nine-point group.
// Math.sin/cos match the recorded x87 outputs at the seven probed clocks;
// this is not a claim of bit-exact transcendentals at every possible input.
// EVIDENCE: zilog.s06.deformer [PROVEN]
export function section06DeformerGroup(leaderZ, T) {
  const n = Math.trunc(leaderZ - c['0x0041d528']);
  if (!Number.isFinite(T) || !Number.isFinite(n) || n !== (n | 0)) {
    throw new RangeError('Section 06 needs a finite clock and an int32 group index');
  }
  const slow = T * c['0x0041d300'];
  const phi = Math.cos(Math.sin(T * c['0x0041d208']) + T * c['0x0041d2e8'])
    + Math.sin(slow) * n * c['0x0041d300'];
  return {
    n,
    sinPhi: Math.fround(Math.sin(phi)),
    cosPhi: Math.fround(Math.cos(phi)),
    ox: Math.fround(Math.sin(T * c['0x0041d4f8']) * Math.cos(slow) * n * c['0x0041d218']),
    oy: Math.fround(Math.sin(T * c['0x0041d4e8']) * n * c['0x0041d218']),
    sx: Math.fround(Math.sin(T * c['0x0041d518'] - n * c['0x0041d520']) * n * c['0x0041d530']),
    sy: Math.fround(Math.cos(T * c['0x0041d510'] - n * c['0x0041d520']) * n * c['0x0041d530']),
    z0: Math.cos(T * c['0x0041d218'] + n * c['0x0041d340']) * c['0x0041d4b8'],
  };
}

// Section 06 supplies complete groups. The executable overruns a partial last
// group; without a proven padding contract this API refuses that input.
// EVIDENCE: zilog.s06.deformer [PROVEN]
export function deformSection06Mesh(points, T) {
  const groupSpan = groupSize * pointStride;
  if (!(points instanceof Float32Array) || points.length % groupSpan !== 0) {
    throw new RangeError('Section 06 needs complete nine-point float32 groups');
  }
  const out = new Float32Array(points.length);
  for (let leader = 0; leader < points.length; leader += groupSpan) {
    const { sinPhi, cosPhi, ox, oy, sx, sy, z0 } = section06DeformerGroup(points[leader + 2], T);
    for (let at = leader; at < leader + groupSpan; at += pointStride) {
      // X and Y stay in the x87 stack across both stores. Rounding either
      // intermediate, or changing the final subtraction into a rotation,
      // disagrees with the native output words.
      const X = (points[at] - ox) * sx;
      const Y = (points[at + 1] - oy) * sy;
      out[at] = X * cosPhi + Y * sinPhi + ox;
      out[at + 1] = X * sinPhi + oy - Y * cosPhi;
      out[at + 2] = z0;
    }
  }
  return out;
}
