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
// EVIDENCE: zilog.section06.bounds [PROVEN]
export function section06Camera(localRow) {
  return {
    angleXY: Math.sin(localRow * 0.01) * 0.5,   // 0x0041d300
    angleXZ: Math.sin(localRow * 0.02) * 0.5,   // 0x0041d2e8
    angleYZ: Math.sin(localRow * 0.03) * 0.5,   // 0x0041d1e0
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
// So the term is a VERTICAL CAMERA MODULATION, not a depth term. It is still not
// applied here because `v` -- the value squared at 0x00402fd1 -- is read from a
// frame slot whose own provenance is not yet traced.
export const SECTION06_CENTER_Y = Object.freeze({
  site: '0x00402fd1', field: 'mesh+0x08 (centerY)', formula: '100.0 - v*v',
  status: 'formula recovered; the source of v is not',
});

// THE MEASURED DEFECT (median r 0.435). cones3.mob spans z in [-500, +500] and
// section 06 projects with zOffset 3.0 and focalLength 140, so the projection's
// denominator z/140 + 3 crosses ZERO at z = -420: a point at z = -419 yields a
// 3640-pixel sprite. That is the saturated white wedge the sweep shows.
//
// FUN_0040b148 (0x0040b1a9-0x0040b1e2) has NO near-plane guard -- it is a bare
// FDIVR by 1.0 -- and mode 9 only rejects size <= 1.0, which catches the negative
// side and not the positive one. Section 01 never meets this because its zOffset
// of 6.5 keeps the denominator at 2.93 or above for the same +/-500 range.
//
// THE LIKELY CAUSE: this section transforms the mesh IN PLACE and section 01
// does not. FUN_0040ab71's mode branch at 0x0040ac28 selects only the source
// array -- modes 0 and 2 read [submesh+0x8], everything else reads
// [submesh+0x4], and both write [submesh+0x8]. Section 06 sets the mode to 0 at
// 0x00403049 purely for the transform (then 9 for the dispatch), so its source
// IS its destination and rotations accumulate frame over frame. rotateNative
// implements section 01's mode-5 semantics -- absolute angles on a pristine
// source -- which is a different orientation from the second frame onward.
//
// Not yet ported, because a per-frame accumulating buffer is state, and this
// adapter's render() must stay a pure function of its arguments. Getting that
// wrong is how a tick-only replay desyncs every later frame. Clamping the
// projection instead would be inventing behaviour to move a number.
export const SECTION06_PROJECTION_SINGULARITY = Object.freeze({
  crossesZeroAtZ: -420, meshZRange: [-500, 500], zOffset: 3, focalLength: 140,
  measured: 'median r 0.435 against the reference capture, ceiling 0.957',
});

// The whole section: background, transformed mesh through render mode 9, then
// the eight-line frame around its projected bounds.
// EVIDENCE: zilog.section06.bounds [PROVEN]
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
  const rotated = rotateNative(mesh.points, camera.angleXY, camera.angleXZ, camera.angleYZ);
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
