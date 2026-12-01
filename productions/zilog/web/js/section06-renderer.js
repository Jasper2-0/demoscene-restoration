// Section 06 (orders 27-31): the projected mesh's bounding frame.
//
// The section copies circles.gfx to the primary buffer, transforms and projects
// cones3.mob, dispatches render mode 9, measures the projection's screen-space
// bounds with FUN_0040d0f3, and then draws EIGHT antialiased gradient lines:
// the raw bounding box and a 5.0-pixel inset of it, each as top/bottom/left/
// right. The gradient direction alternates from edge to edge and the two boxes
// run in opposite phase, so the highlight chases around the frame.
//
// Every constant here is byte-confirmed; see work/re/section06-evidence.json
// (gate `section06-evidence`) and PIPELINE.md's Section 06 table.
import {
  drawMeshMode9, drawNativeClippedGradientLine, projectedBounds, projectNative,
  rotateNative,
} from './software-renderer.js';
import { deformSection06Mesh } from './section06-deformer.js';
import { SECTION06_DEFORMER_DATA } from './section06-deformer-data.js';

// 0x0041d290. The inner rectangle is inset by five pixels on every side.
const FRAME_INSET = 5;
// 0x0041d238. Callers scale to 16.16 before _ftol; the rasteriser reads the
// coordinates as fixed point, not as pixel integers.
const FIXED_ONE = 65536;
// 0x0041f204 starts at 255.0 on section entry (0x00402f41).
export const SECTION06_INTENSITY_START = 255;
// 0x0041d294, and the row gate at 0x00402f56.
const INTENSITY_DECAY = 4;
const FADE_AFTER_EFFECT_ROW = 0x7b0;

// The eight calls at 0x004030e6-0x00403397, in issue order. `lit` names which
// ENDPOINT carries the intensity: the pair is (endpoint1, endpoint2), so
// endpoint2 puts the value in the high byte (the SHL EDI,8 at 0x0040309d).
// EVIDENCE: zilog.section06.bounds [PROVEN]
export const SECTION06_FRAME = Object.freeze([
  { box: 'inset5', from: ['minX', 'minY'], to: ['maxX', 'minY'], lit: 2 },
  { box: 'inset5', from: ['minX', 'maxY'], to: ['maxX', 'maxY'], lit: 1 },
  { box: 'inset5', from: ['minX', 'minY'], to: ['minX', 'maxY'], lit: 2 },
  { box: 'inset5', from: ['maxX', 'minY'], to: ['maxX', 'maxY'], lit: 1 },
  { box: 'bounds', from: ['minX', 'minY'], to: ['maxX', 'minY'], lit: 1 },
  { box: 'bounds', from: ['minX', 'maxY'], to: ['maxX', 'maxY'], lit: 2 },
  { box: 'bounds', from: ['minX', 'minY'], to: ['minX', 'maxY'], lit: 1 },
  { box: 'bounds', from: ['maxX', 'minY'], to: ['maxX', 'maxY'], lit: 2 },
].map(Object.freeze));

// FSUBR at 0x00402f9b: ST(0) = intensity - step*4, NOT step*4 - intensity.
// Reading it as a plain FSUB inverts the sign and the frame brightens.
// EVIDENCE: zilog.section06.bounds [PROVEN]
export function advanceSection06Intensity(intensity, frameStep, effectRow) {
  if (effectRow <= FADE_AFTER_EFFECT_ROW) return intensity;
  const next = intensity - frameStep * INTENSITY_DECAY;
  return next < 0 ? 0 : next;
}

// The inset box moves each edge inward; the outer box uses the bounds as-is.
function frameCoordinate(bounds, name, box, axis) {
  const value = bounds[name];
  if (box !== 'inset5') return value;
  const inward = name.startsWith('min') ? FRAME_INSET : -FRAME_INSET;
  return value + inward;
}

// Draws the eight lines over `rgba` in place. `projected` is the transformed
// mesh; `stride` matches projectNative's packed (x, y, 1/z) triples.
// EVIDENCE: zilog.section06.bounds [PROVEN]
export function renderSection06Frame(rgba, projected, intensity, options = {}) {
  const width = options.width ?? 320;
  const stride = options.stride ?? 3;
  const level = Math.trunc(intensity) & 0xff;
  const bounds = projectedBounds(projected, stride);
  if (level === 0) return { bounds, level, drawn: 0 };

  let drawn = 0;
  for (const line of SECTION06_FRAME) {
    const x1 = frameCoordinate(bounds, line.from[0], line.box, 'x');
    const y1 = frameCoordinate(bounds, line.from[1], line.box, 'y');
    const x2 = frameCoordinate(bounds, line.to[0], line.box, 'x');
    const y2 = frameCoordinate(bounds, line.to[1], line.box, 'y');
    // The pair is (endpoint1 | endpoint2 << 8); the lit end takes the value.
    const pair = line.lit === 2 ? (level << 8) : level;
    drawNativeClippedGradientLine(
      rgba,
      Math.trunc(x1 * FIXED_ONE), Math.trunc(y1 * FIXED_ONE),
      Math.trunc(x2 * FIXED_ONE), Math.trunc(y2 * FIXED_ONE),
      pair, undefined, width,
    );
    drawn += 1;
  }
  return { bounds, level, drawn };
}

// The section camera (0x00402edd-0x00403051). Three rotation angles, each a
// sine of the section clock scaled by a different rate and halved
// ([0x0041d2d8] = 0.5), fed to FUN_0040ab71 in that order.
//
// The projection constants are written to the same stack slots as Section 01's
// (0x00402f05-0x00402f1d vs 0x00401894-0x004018b2) and differ in exactly one
// value: the z offset is 3.0 here and 6.5 there. Everything else — the 160/100
// centre and the 140 focal length — is identical.
// All three angles pass through float32 locals before the transform call.
// EVIDENCE: zilog.s06.deformer [PROVEN]
export function section06Camera(localRow) {
  const [angleXY, angleXZ, angleYZ] = SECTION06_DEFORMER_DATA.camera
    .map(({ rate, scale }) => Math.fround(Math.sin(localRow * rate) * scale));
  return {
    angleXY, angleXZ, angleYZ,
    centerX: 160,
    centerY: 100,
    zOffset: 3,                                  // 0x00402f1d — 6.5 in section 01
    focalLength: 140,
  };
}

// RESOLVED: 0x00402fd1 writes 100.0 - v*v to mesh+0x08, which is centerY. The
// earlier reading -- that it went to some separate block -- was a stack-counting
// error; tracking ESP mechanically puts FUN_0040ab71's argument 1 and the
// dispatched mesh at the SAME base, and independently reproduces the known mode
// offset of +0x1c, which is what makes the mapping trustworthy:
//
//   mesh+0x04 centerX 160     mesh+0x0c zOffset 3.0 (6.5 in section 01)
//   mesh+0x08 centerY 100     mesh+0x10 focalLength 140
//
// So the term is a VERTICAL CAMERA MODULATION, not a depth term -- the section's
// vertical exit, not dead code.
//
// AND `v` IS RESOLVED TOO. It is ONE frame slot with TWO writers, which is why
// reading only the first left the provenance open. 0x00402f39 stores 0 exactly
// once, in the entry preamble: section 05 falls into section 06 at 0x00402ec2
// (JG at 0x00402bcb) and the frame loop closes at 0x004033b2 back to 0x00402f51,
// PAST the preamble, so 0x00402f0d (centerY 100.0), 0x00402f29 (mode 9),
// 0x00402f39 (v = 0) and 0x00402f41 (intensity 255.0) each run once per section
// entry. 0x00402f88 then overwrites the slot AS FLOAT32, on every frame the
// effect-row gate at 0x00402f56 is open, with the clamped ramp
// FUN_00401040(G, 1893.0, 1908.0, 0.0, 30.0). [ESP+0x48] at 0x00402f39,
// [ESP+0x5c] at 0x00402f88 and [ESP+0x50] at 0x00402fd1 are the SAME slot; only
// an ESP model says so. The FSUBR at 0x00402fde is mem - ST(0): 100.0 minus the
// square, never the reverse.
// EVIDENCE: zilog.s06.accumulate [PROVEN]
export const SECTION06_CENTER_Y = Object.freeze({
  site: '0x00402fd1', field: 'mesh+0x08 (centerY)', formula: 'f32(100.0 - v*v)',
  store: '0x00402fe4', subtract: 'FSUBR at 0x00402fde, mem - ST(0)',
  vZeroedOncePerEntry: '0x00402f39',
  vRampSite: '0x00402f88',
  // FUN_00401040 at 0x00402f83, arguments decoded from the pushed immediates.
  ramp: Object.freeze({ clock: 'G', t0: 1893, t1: 1908, v0: 0, v1: 30 }),
  gate: '0x00402f56, effect row > 1968',
  status: 'adopted with the deformer; gate on E, ramp on G',
});

// centerY for one frame of section 06, as the executable computes it.
//
// TWO CLOCKS, AND MIXING THEM IS THE TRAP THIS UNIT MEASURED. The gate is on the
// ABSOLUTE effect row E ([0x0041f1d0], an integer); the ramp runs on G, the
// continuous show row f32(moduleSeconds * rowsPerSecond). They are the same
// scale, so the obvious inference is that the ramp has long saturated by the
// time the gate at row 1968 opens and v is simply 30. That inference is FALSE by
// measurement: at effect row 1970 the executable wrote centerY 94.14989, i.e.
// v = 2.4187 and G = 1894.21 -- G LAGS the effect row by about 76 rows, and the
// exit therefore slides over the section's last frames instead of snapping.
// Driving this ramp from the effect row yields -800.0 on that same frame.
//
// Applied by renderSection06Native with the caller's E and G. T alone cannot
// determine this exit: the section base depends on the rendering cadence.
// EVIDENCE: zilog.s06.accumulate [PROVEN]
export function section06CenterY(effectRow, showRows) {
  // The ramp is FUN_00401040 (FORMULAS G-06): the argument crosses as float32,
  // the quotient is a 53-bit DOUBLE (control word 0x027f, PC = 53-bit —
  // zilog.fpu.cw; it is not extended, as this comment used to say), and the
  // result is rounded by the caller's own FSTP float at 0x00402f88, which is
  // where the boundary is for all fifteen sites — the helper itself contains no
  // store. Written out here rather than through a fourth copy
  // of `mapClamped`, so the frame-neutrality measurement ADOPTION.md records for
  // the existing three copies keeps saying what it says.
  let v = 0;
  if ((Number(effectRow) || 0) > FADE_AFTER_EFFECT_ROW) {
    const t = Math.fround(Number(showRows) || 0);
    const { t0, t1, v0, v1 } = SECTION06_CENTER_Y.ramp;
    const ramp = t < t0 ? v0 : t > t1 ? v1 : (t - t0) * (v1 - v0) / (t1 - t0) + v0;
    v = Math.fround(ramp);
  }
  // v*v is never stored, so it stays at the x87 working precision (53-bit PC,
  // `zilog.fpu.cw`); only the difference is rounded, by the FSTP at 0x00402fe4.
  return Math.fround(100 - v * v);
}

// HISTORICAL DEFECT, before deformer adoption (median r 0.435 against capture).
// cones3.mob spans z in [-500, +500] and
// section 06 projects with zOffset 3.0 and focalLength 140, so the projection's
// denominator z/140 + 3 crosses ZERO at z = -420: a point at z = -419 yields a
// 3640-pixel sprite. That is the saturated white wedge the sweep shows.
//
// FUN_0040b148 (0x0040b1a9-0x0040b1e2) has NO near-plane guard -- it is a bare
// FDIVR by 1.0 -- and mode 9 only rejects size <= 1.0, which catches the negative
// side and not the positive one. Section 01 never meets this because its zOffset
// of 6.5 keeps the denominator at 2.93 or above for the same +/-500 range.
//
// THAT ARGUMENT IS ABOUT UNDEFORMED z, AND SECTION 06 DOES NOT PROJECT
// UNDEFORMED z. FUN_0040a6e5 rewrites every z before the transform runs (see
// SECTION06_TRANSFORM_SOURCE), so the z = -420 crossing has to be redone against
// deformed geometry before anything is concluded from it -- and clamping the
// projection would still be inventing behaviour to move a number.
export const SECTION06_PROJECTION_SINGULARITY = Object.freeze({
  crossesZeroAtZ: -420, meshZRange: [-500, 500], zOffset: 3, focalLength: 140,
  measured: 'before deformer adoption: median r 0.435 against capture, ceiling 0.957',
  scope: 'computed for the UNDEFORMED mob z range; FUN_0040a6e5 rewrites z per '
    + 'frame, so this analysis is open, not concluded',
});

// THE ACCUMULATION READING IS REFUTED, statically and at runtime.
//
// What is true, and is section 03's S3-T01 rather than a new fact: FUN_0040ab71
// picks its SOURCE on the mode -- modes 0 and 2 read [record+0x8] (0x0040ac38),
// every other mode reads [record+0x4] (0x0040ac31) -- and every mode writes
// [record+0x8] (0x0040ac3b). Section 06 sets mode 0 at 0x00403049 for the
// transform and 9 back at 0x0040305a for the dispatch, so its transform really
// does run in place. In place is safe: all three source components are on the
// x87 stack (0x0040ac5d/60/63) before the first store at 0x0040ac83.
//
// What is FALSE is the conclusion that rotations therefore compose frame over
// frame. One instruction earlier, at 0x00403030, section 06 calls FUN_0040a6e5
// with the same record (the compiler defers its stack cleanup, so 0x00402fdd's
// push is still at [ESP]), and that routine REGENERATES the destination: three
// destination writes, ZERO destination reads, three source reads, over all
// 9*((count+8)/9) = 909 points. Measured, not only derived -- two runs identical
// but for overwriting all 909 points of [record+0x8] with 0x7f7f7f7f immediately
// before the deformer (read back to prove the intervention landed) produce
// byte-identical transformed arrays. The array does persist between frames --
// before(k+1) is byte-identical to transformed(k) -- which is why the reading
// was reasonable; persistence is not dependence.
//
// render() stays a pure function of its arguments. FUN_0040a6e5 is now supplied
// by zilog.s06.deformer; each frame transforms its newly regenerated points.
// EVIDENCE: zilog.s06.accumulate [PROVEN]
export const SECTION06_TRANSFORM_SOURCE = Object.freeze({
  sourceSelection: 'S3-T01: modes 0 and 2 read [record+0x8], others [record+0x4]',
  sites: Object.freeze({
    modeTest: '0x0040ab84', branch: '0x0040ac28',
    sourceInPlace: '0x0040ac38', sourceModel: '0x0040ac31',
    destination: '0x0040ac3b',
    modeToTransform: '0x00403049', modeToDispatch: '0x0040305a',
  }),
  regeneratedBy: Object.freeze({
    routine: 'FUN_0040a6e5', callSite: '0x00403030',
    writes: ['dst+0 @0x0040a814', 'dst+4 @0x0040a826', 'dst+8 @0x0040a830'],
    destinationReads: 0, points: 909, arithmetic: 'zilog.s06.deformer',
  }),
  accumulates: false,
  counterfactual: 'poisoning [record+0x8] before the deformer changes nothing '
    + 'downstream: work/re/runtime/s06-accumulate/{control,poison}',
});

// The whole section: background, transformed mesh through render mode 9, then
// the eight-line frame around its projected bounds.
// EVIDENCE: zilog.s06.deformer [PROVEN]
export function renderSection06Native(mesh, colourMapRgba, localRow, options = {}) {
  const width = options.width ?? 320;
  const height = options.height ?? 200;
  const rgba = new Uint8ClampedArray(width * height * 4);
  if (options.background && options.background.length === rgba.length) {
    rgba.set(options.background);
  } else {
    for (let at = 3; at < rgba.length; at += 4) rgba[at] = 255;
  }

  const camera = section06Camera(localRow);
  if (options.effectRow !== undefined) {
    if (!Number.isFinite(options.effectRow) || !Number.isFinite(options.globalRow)) {
      throw new RangeError('Section 06 exit camera needs finite effectRow and globalRow');
    }
    camera.centerY = section06CenterY(options.effectRow, options.globalRow);
  }
  const deformed = deformSection06Mesh(mesh.points, localRow);
  const rotated = rotateNative(deformed, camera.angleXY, camera.angleXZ, camera.angleYZ);
  const projected = projectNative(rotated, camera);
  // Section 06 reveals nothing: every point is drawn, unlike section 01, which
  // shrinks the mesh's own count field per frame.
  const pointSprites = drawMeshMode9(
    rgba, width, height, projected, colourMapRgba, mesh.pointCount,
  );
  const intensity = options.intensity ?? SECTION06_INTENSITY_START;
  const frame = renderSection06Frame(rgba, projected, intensity, { width });
  return {
    rgba, width, height, camera, intensity,
    bounds: frame.bounds, pointSprites, frameLines: frame.drawn,
  };
}
