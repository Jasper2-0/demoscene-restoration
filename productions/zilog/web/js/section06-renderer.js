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
  drawNativeClippedGradientLine, projectedBounds,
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
