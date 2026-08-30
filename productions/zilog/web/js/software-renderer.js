import { drawNativeText } from './font.js';

// Section 01 is recovered as one pipeline: root clocks/state, FUN_0040ab71,
// projection, mode 5/mode 9, their two native primitives, and framebuffer
// routing. See work/re/section01-pipeline-evidence.json.

const DEFAULT_WIDTH = 320;
const DEFAULT_HEIGHT = 200;
const FIXED_ONE = 0x10000;
const SUBPIXEL_ONE = 0x100;

// FUN_00404b80 builds this table once at startup. The point routines sample it
// as a 256×256 texture, with a 1.17 vertical correction for the 320×200 mode.
export const POINT_FALLOFF = (() => {
  const table = new Uint8Array(256 * 256);
  let at = 0;
  for (let y = -128; y < 128; y += 1) {
    const vertical = y * 1.17;
    for (let x = -128; x < 128; x += 1) {
      const distance = Math.min(127, Math.sqrt(x * x + vertical * vertical));
      table[at] = Math.trunc(
        (Math.cos(distance * 0.024752475247524754) + 1) * 0.5 * 255,
      );
      at += 1;
    }
  }
  return table;
})();

function clampByte(value) {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

function addPixel(rgba, width, height, x, y, red, green, blue, coverage = 1) {
  const ix = Math.trunc(x);
  const iy = Math.trunc(y);
  if (ix < 0 || ix >= width || iy < 0 || iy >= height || coverage <= 0) return;
  const at = (iy * width + ix) * 4;
  rgba[at] = clampByte(rgba[at] + red * coverage);
  rgba[at + 1] = clampByte(rgba[at + 1] + green * coverage);
  rgba[at + 2] = clampByte(rgba[at + 2] + blue * coverage);
}

function screenByte(background, foreground) {
  return 255 - Math.trunc(((255 - foreground) * (255 - background)) / 256);
}

function screenPixel(rgba, width, height, x, y, foreground) {
  if (x < 0 || x >= width || y < 0 || y >= height) return;
  const at = (y * width + x) * 4;
  rgba[at] = screenByte(rgba[at], foreground);
  rgba[at + 1] = screenByte(rgba[at + 1], foreground);
  rgba[at + 2] = screenByte(rgba[at + 2], foreground);
}

function fixedInterpolate(left, right, amount) {
  return Math.floor(left * (FIXED_ONE - amount) / FIXED_ONE)
    + Math.floor(right * amount / FIXED_ONE);
}

function clipNativeLine(x0, y0, x1, y1, width, height) {
  const minimumX = FIXED_ONE;
  const maximumX = (width - 2) * FIXED_ONE;
  const minimumY = FIXED_ONE;
  const maximumY = (height - 2) * FIXED_ONE;
  if (x1 < x0) [x0, x1, y0, y1] = [x1, x0, y1, y0];
  if (x0 < minimumX && minimumX < x1) {
    const amount = Math.trunc((minimumX - x0) * FIXED_ONE / (x1 - x0));
    y0 = fixedInterpolate(y0, y1, amount);
    x0 = minimumX;
  }
  if (x0 <= maximumX && maximumX < x1) {
    const amount = Math.trunc((maximumX - x0) * FIXED_ONE / (x1 - x0));
    y1 = fixedInterpolate(y0, y1, amount);
    x1 = maximumX;
  }
  if (y1 < y0) [x0, x1, y0, y1] = [x1, x0, y1, y0];
  if (y0 < minimumY && minimumY < y1) {
    const amount = Math.trunc((minimumY - y0) * FIXED_ONE / (y1 - y0));
    x0 = fixedInterpolate(x0, x1, amount);
    y0 = minimumY;
  }
  if (y0 < maximumY && maximumY < y1) {
    const amount = Math.trunc((maximumY - y0) * FIXED_ONE / (y1 - y0));
    x1 = fixedInterpolate(x0, x1, amount);
    y1 = maximumY;
  }
  if (x0 < minimumX || x0 > maximumX || x1 < minimumX || x1 > maximumX
      || y0 < minimumY || y0 > maximumY || y1 < minimumY || y1 > maximumY) return null;
  return [x0, y0, x1, y1];
}

// FUN_00413920: clipped 16.16 Wu line with screen blending. The original
// accepts a scalar intensity, so 0xff produces a white—not red—silhouette.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
function drawNativeLine(rgba, width, height, x0, y0, x1, y1, intensity = 255) {
  if (![x0, y0, x1, y1].every(Number.isFinite)) return;
  const clipped = clipNativeLine(
    Math.trunc(x0 * FIXED_ONE), Math.trunc(y0 * FIXED_ONE),
    Math.trunc(x1 * FIXED_ONE), Math.trunc(y1 * FIXED_ONE), width, height,
  );
  if (!clipped) return;
  [x0, y0, x1, y1] = clipped;
  let dx = x1 - x0;
  let dy = y1 - y0;
  if (dx === 0 && dy === 0) return;
  let steep = false;
  if (Math.abs(dx) <= Math.abs(dy)) {
    steep = true;
    [x0, y0, x1, y1] = [y0, x0, y1, x1];
    [dx, dy] = [dy, dx];
  }
  if (x1 < x0) {
    [x0, y0, x1, y1] = [x1, y1, x0, y0];
    dx = -dx;
    dy = -dy;
  }
  const slope = Math.trunc(dy * FIXED_ONE / dx);
  const roundedStart = Math.floor((x0 + 0x8000) / FIXED_ONE) * FIXED_ONE;
  let minor = y0 + Math.floor((roundedStart - x0) * slope / FIXED_ONE);
  const end = Math.floor((x1 + 0x8000) / FIXED_ONE);
  for (let major = roundedStart / FIXED_ONE; major < end; major += 1) {
    const minorPixel = Math.floor(minor / FIXED_ONE);
    const fraction = (minor & 0xffff) >>> 8;
    const primary = Math.trunc((intensity * (255 - fraction)) / 256);
    const secondary = Math.trunc((intensity * fraction) / 256);
    if (steep) {
      screenPixel(rgba, width, height, minorPixel, major, primary);
      screenPixel(rgba, width, height, minorPixel + 1, major, secondary);
    } else {
      screenPixel(rgba, width, height, major, minorPixel, primary);
      screenPixel(rgba, width, height, major, minorPixel + 1, secondary);
    }
    minor += slope;
  }
}

// FUN_00415702 receives the one's-complement 0x00RRGGBB value prepared by
// mode 9. Its mulInv lookup complements those bytes again while applying the
// cosine coverage, then saturating-adds the contribution to the framebuffer.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function drawNativeColourSprite(
  rgba, width, height, x, y, radius, packedComplement,
) {
  const xFixed = Math.trunc(x * SUBPIXEL_ONE);
  const yFixed = Math.trunc(y * SUBPIXEL_ONE);
  const radiusFixed = Math.trunc(radius * SUBPIXEL_ONE);
  if (radiusFixed <= 0) return false;
  const radiusPixels = radiusFixed >> 8;
  const diameter = radiusPixels * 2;
  if (diameter <= 0) return false;
  const step = Math.trunc(0x1000000 / (radiusFixed * 2));
  const initialX = Math.trunc(((127 - (xFixed & 0xff)) + (radiusFixed & 0xff)) * step / 256);
  const initialY = Math.trunc(((127 - (yFixed & 0xff)) + (radiusFixed & 0xff)) * step / 256);
  const left = (xFixed >> 8) - radiusPixels;
  const top = (yFixed >> 8) - radiusPixels;
  const colour = [
    255 - ((packedComplement >>> 16) & 0xff),
    255 - ((packedComplement >>> 8) & 0xff),
    255 - (packedComplement & 0xff),
  ];
  let ySample = initialY;
  for (let row = 0; row < diameter; row += 1) {
    const py = top + row;
    let xSample = initialX;
    for (let column = 0; column < diameter; column += 1) {
      const px = left + column;
      if (px >= 0 && px < width && py >= 0 && py < height) {
        const coverage = POINT_FALLOFF[((ySample >> 8) & 0xff) * 256
          + ((xSample >> 8) & 0xff)];
        if (coverage !== 0) {
          addPixel(
            rgba, width, height, px, py,
            Math.trunc(colour[0] * coverage / 256),
            Math.trunc(colour[1] * coverage / 256),
            Math.trunc(colour[2] * coverage / 256),
          );
        }
      }
      xSample += step;
    }
    ySample += step;
  }
  return true;
}

// FUN_00414ec2: the SECTION 02 point sprite, contained and clipped paths.
//
// Not the same routine as drawNativeColourSprite above (FUN_00415702, section
// 01 mode 9). This one takes a single `inverse` byte rather than a packed
// colour, samples a caller-supplied 256x256 point table, and has a real
// two-path structure: a fast fully-contained loop, and a clipped path whose
// four edge recurrences are recorded as S2-PC in work/re/FORMULAS.md and gated
// by work/re/extract-section02-sprite-clip-evidence.mjs (106 pinned sites).
//
// THREE THINGS HERE ARE NOT WHAT A CLAMPED-RECTANGLE PORT WOULD DO, and each is
// in the executable rather than inferred:
//   1. the rejection tests are asymmetric -- the left edge rejects on `< 0`
//      (JL, 0x41508d) but the bottom edge on `<= 0` (JLE, 0x4150a8), so a
//      sprite whose bottom edge lands exactly on y=0 is dropped while one whose
//      right edge lands on x=0 is drawn;
//   2. both far-edge clamps GAIN a pixel -- tested `>= 319`/`>= 199` but
//      clamped to `320-x0`/`200-y0`;
//   3. the column floor of 2 is applied AFTER clipping, so a sprite clipped to
//      a single column still draws two.
// EVIDENCE: see work/re/section02-sprite-clip-evidence.json
export function drawNativePointSprite(
  rgba, width, height, xFixed, yFixed, rFixed, inverse, pointTable,
) {
  if ((inverse & 0xff) === 255) return false;      // 0x00414eda: CMP AL,0xff
  if (rFixed <= 0) return false;
  const step = Math.trunc(0x01000000 / (2 * rFixed));
  const xi = xFixed >> 8, yi = yFixed >> 8, ri = rFixed >> 8;
  const gain = 255 - (inverse & 0xff);

  let x0, y0, columns, rows, uBias = 0, vBias = 0;
  const contained = (xi - ri) >= 0 && (xi + ri) < 319
                 && (yi - ri) >= 0 && (yi + ri) < 199;
  if (contained) {
    x0 = xi - ri; y0 = yi - ri; columns = 2 * ri; rows = 2 * ri;
  } else {
    // S2-PC-01. Note offTop uses <= 0 where offLeft uses < 0.
    if ((xi - ri) >= 319) return false;
    if ((xi + ri) < 0) return false;
    if ((yi - ri) >= 199) return false;
    if ((yi + ri) <= 0) return false;
    x0 = xi - ri; y0 = yi - ri; columns = 2 * ri; rows = 2 * ri;
    if (x0 < 0) { columns += x0; uBias = Math.trunc(-x0 * step); x0 = 0; }   // S2-PC-03
    if (x0 + columns >= 319) columns = 320 - x0;                             // S2-PC-04
    if (y0 < 0) { rows += y0; vBias = Math.trunc(-y0 * step); y0 = 0; }      // S2-PC-05
    if (y0 + rows >= 199) rows = 200 - y0;                                   // S2-PC-06
    columns = Math.max(columns, 2);                                          // S2-PC-07
    rows = Math.min(Math.max(rows, 2), 250);
  }
  if (columns <= 0 || rows <= 0) return false;

  // S2-PC-08. The +0x6400 the executable adds here is inert (100*256, masked
  // immediately by 0xff), so it is not reproduced.
  const u0 = uBias + ((((127 - (xFixed & 0xff)) + (rFixed & 0xff)) * step) >>> 8);
  const v0 = vBias + ((((127 - (yFixed & 0xff)) + (rFixed & 0xff)) * step) >>> 8);

  let v = v0;
  for (let row = 0; row < rows; row += 1) {
    const py = y0 + row;
    let u = u0;
    for (let column = 0; column < columns; column += 1) {
      const px = x0 + column;
      if (px >= 0 && px < width && py >= 0 && py < height) {
        const q = pointTable[((v >>> 8) & 0xff) * 256 + ((u >>> 8) & 0xff)];
        if (q !== 0) {
          // mulInv[inverse, 255-q] = floor((255-inverse)*q/256), saturating.
          const add = Math.trunc(gain * q / 256);
          const at = (py * width + px) * 4;
          rgba[at] = Math.min(255, rgba[at] + add);
          rgba[at + 1] = Math.min(255, rgba[at + 1] + add);
          rgba[at + 2] = Math.min(255, rgba[at + 2] + add);
        }
      }
      u += step;
    }
    v += step;
  }
  return true;
}

// FUN_004119d5: a vertical box filter into the secondary framebuffer. Missing
// samples above and below the picture are zero, but division remains by span.
// EVIDENCE: zilog.section01.box-filter [PROVEN]
export function blurVerticalNative(source, width, height, span) {
  const size = Math.max(1, Math.trunc(span));
  const before = size >> 1;
  const after = size - before;
  const output = new Uint8ClampedArray(source.length);
  const sums = new Uint32Array(3);
  for (let x = 0; x < width; x += 1) {
    sums.fill(0);
    for (let y = 0; y < Math.min(height, after); y += 1) {
      const at = (y * width + x) * 4;
      sums[0] += source[at];
      sums[1] += source[at + 1];
      sums[2] += source[at + 2];
    }
    for (let y = 0; y < height; y += 1) {
      const at = (y * width + x) * 4;
      output[at] = Math.trunc(sums[0] / size);
      output[at + 1] = Math.trunc(sums[1] / size);
      output[at + 2] = Math.trunc(sums[2] / size);
      output[at + 3] = 255;
      const removeY = y - before;
      if (removeY >= 0) {
        const removeAt = (removeY * width + x) * 4;
        sums[0] -= source[removeAt];
        sums[1] -= source[removeAt + 1];
        sums[2] -= source[removeAt + 2];
      }
      const addY = y + after;
      if (addY < height) {
        const addAt = (addY * width + x) * 4;
        sums[0] += source[addAt];
        sums[1] += source[addAt + 1];
        sums[2] += source[addAt + 2];
      }
    }
  }
  return output;
}

// FUN_00411851 is the transposed companion used by opening cues 2 and 3.
// EVIDENCE: zilog.section01.box-filter [PROVEN]
export function blurHorizontalNative(source, width, height, span) {
  const size = Math.max(1, Math.trunc(span));
  const before = size >> 1;
  const after = size - before;
  const output = new Uint8ClampedArray(source.length);
  const sums = new Uint32Array(3);
  for (let y = 0; y < height; y += 1) {
    sums.fill(0);
    for (let x = 0; x < Math.min(width, after); x += 1) {
      const at = (y * width + x) * 4;
      sums[0] += source[at];
      sums[1] += source[at + 1];
      sums[2] += source[at + 2];
    }
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      output[at] = Math.trunc(sums[0] / size);
      output[at + 1] = Math.trunc(sums[1] / size);
      output[at + 2] = Math.trunc(sums[2] / size);
      output[at + 3] = 255;
      const removeX = x - before;
      if (removeX >= 0) {
        const removeAt = (y * width + removeX) * 4;
        sums[0] -= source[removeAt];
        sums[1] -= source[removeAt + 1];
        sums[2] -= source[removeAt + 2];
      }
      const addX = x + after;
      if (addX < width) {
        const addAt = (y * width + addX) * 4;
        sums[0] += source[addAt];
        sums[1] += source[addAt + 1];
        sums[2] += source[addAt + 2];
      }
    }
  }
  return output;
}

export function openingBlurSpan(effectRow) {
  const time = Number(effectRow) || 0;
  return Math.trunc(Math.sin(time * 0.1 + Math.cos(time * 0.5)) * 3 + 7);
}

// FUN_0040ab71 is not a conventional XYZ Euler helper. These coefficients and
// the expanded multiply/subtract form follow its x87 body, including explicit
// float stores before the per-point loop.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function rotateNative(points, angleA, angleB, angleC) {
  const output = new Float32Array(points.length);
  const ca = Math.cos(angleA);
  const sa = Math.sin(angleA);
  const cb = Math.fround(Math.cos(angleB));
  const sb = Math.fround(Math.sin(angleB));
  const cc = Math.fround(Math.cos(angleC));
  const sc = Math.sin(angleC);
  const m00 = Math.fround(cb * ca);
  const m01 = Math.fround(cb * sa);
  const m10 = Math.fround(cc * sa + sc * sb * ca);
  const m11 = Math.fround(sc * sb * sa - cc * ca);
  const m12 = Math.fround(-sc * cb);
  const m20 = Math.fround(sc * sa - cc * sb * ca);
  const m21 = -sc * ca - cc * sb * sa;
  const m22 = cc * cb;
  const correctionX = Math.fround(m01 * m00);
  const correctionY = Math.fround(m11 * m10);
  const correctionZ = Math.fround(m21 * m20);
  for (let at = 0; at < points.length; at += 3) {
    const x = points[at];
    const y = points[at + 1];
    const z = points[at + 2];
    const xy = x * y;
    output[at] = Math.fround(
      (z * sb + (x + m01) * (y + m00)) - (xy + correctionX),
    );
    output[at + 1] = Math.fround(
      (z * m12 + (x + m11) * (y + m10)) - (xy + correctionY),
    );
    output[at + 2] = Math.fround(
      (z * m22 + (x + m21) * (y + m20)) - (xy + correctionZ),
    );
  }
  return output;
}

// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function projectNative(points, options = {}) {
  const centerX = options.centerX ?? 160;
  const centerY = options.centerY ?? 100;
  const zOffset = options.zOffset ?? 6.5;
  const focalLength = options.focalLength ?? 140;
  const verticalScale = options.verticalScale ?? 0.83;
  const projected = new Float32Array(points.length);
  for (let at = 0; at < points.length; at += 3) {
    const reciprocalDepth = 1 / (points[at + 2] / focalLength + zOffset);
    projected[at] = reciprocalDepth * points[at] + centerX;
    projected[at + 1] = reciprocalDepth * points[at + 1] * verticalScale + centerY;
    projected[at + 2] = reciprocalDepth;
  }
  return projected;
}

function nativeFaceWinding(projected, faces, face) {
  const ia = faces[face * 3] * 3;
  const ib = faces[face * 3 + 1] * 3;
  const ic = faces[face * 3 + 2] * 3;
  return (projected[ia] - projected[ib]) * (projected[ic + 1] - projected[ib + 1])
    - (projected[ic] - projected[ib]) * (projected[ia + 1] - projected[ib + 1]);
}

function mapClamped(value, start, end, from, to) {
  if (value < start) return from;
  if (value > end) return to;
  return from + (to - from) * ((value - start) / (end - start));
}

// The root deliberately uses three clock domains: local section row T for the
// transform/orbit, global row G for the two maps, and effect row E for the
// slide gate and point reveal.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function openingCamera(effectRow, localRow = effectRow, globalRow = localRow) {
  const effect = Number(effectRow) || 0;
  const local = Number(localRow) || 0;
  const global = Number(globalRow) || 0;
  const angleXY = Math.fround(Math.sin(local * 0.009 + Math.cos(local * 0.008)) * 3);
  const angleXZ = Math.fround(Math.sin(local * 0.018 + Math.cos(local * 0.007)) * 3);
  const angleYZ = Math.fround(Math.sin(local * 0.017 + Math.cos(local * 0.006)) * 3);
  const rise = Math.fround(mapClamped(global, 0, 86, 240, 0));
  const slide = effect > 288
    ? Math.fround(mapClamped(global, 272, 303, 0, 110)) : 0;
  const centerX = Math.fround(
    Math.sin(local * 0.0251 - Math.sin(local * 0.01)) * 50 + slide + 220,
  );
  const centerY = Math.fround(
    Math.cos(local * 0.0151 - Math.sin(local * 0.02)) * 50 + rise + 100,
  );
  return Object.freeze({ angleXY, angleXZ, angleYZ, centerX, centerY });
}

// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function advanceOpeningHorizontalBlur(previous, cue, frameStep) {
  let span = Number.isFinite(previous) ? previous : 0;
  if (cue === 2) span = 50;
  else if (cue === 3) span -= (Number(frameStep) || 0) * 3;
  if (span < 3) span = 3;
  return Object.freeze({ span, apply: cue === 2 || cue === 3 });
}

// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function renderOpeningNative(mesh, colourMapRgba, effectRow, options = {}) {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let at = 3; at < rgba.length; at += 4) rgba[at] = 255;

  const localRow = options.animationRow ?? effectRow;
  const globalRow = options.globalRow ?? localRow;
  const camera = openingCamera(effectRow, localRow, globalRow);
  const rotated = rotateNative(mesh.points, camera.angleXY, camera.angleXZ, camera.angleYZ);
  const projected = projectNative(rotated, camera);
  // FUN_0040b23b calls the imported MSVCRT _ftol before mode 5 checks signs.
  const winding = new Int32Array(mesh.faceCount);
  for (let face = 0; face < mesh.faceCount; face += 1) {
    winding[face] = Math.trunc(nativeFaceWinding(projected, mesh.faces, face));
  }

  let silhouetteEdges = 0;
  for (let edge = 0; edge < mesh.edgeCount; edge += 1) {
    const faceA = mesh.edgeFaces[edge * 2];
    const faceB = mesh.edgeFaces[edge * 2 + 1];
    const a = winding[faceA];
    const b = winding[faceB];
    // Mode 5 takes either zero as a crossing too (including zero/zero).
    if (!((a <= 0 && b >= 0) || (a >= 0 && b <= 0))) continue;
    const left = mesh.edges[edge * 2] * 3;
    const right = mesh.edges[edge * 2 + 1] * 3;
    drawNativeLine(
      rgba, width, height,
      projected[left], projected[left + 1], projected[right], projected[right + 1],
    );
    silhouetteEdges += 1;
  }

  const revealedPoints = Math.min(mesh.pointCount, Math.max(0, Math.trunc(effectRow)));
  let pointSprites = 0;
  for (let point = 0; point < revealedPoints; point += 1) {
    const at = point * 3;
    const size = projected[at + 2] * 26;
    if (!Number.isFinite(size) || size <= 1) continue;
    const colourAt = point * 4;
    const packed = colourAt + 2 < colourMapRgba.length
      ? (colourMapRgba[colourAt] << 16)
        | (colourMapRgba[colourAt + 1] << 8) | colourMapRgba[colourAt + 2]
      : 0xffffff;
    const packedComplement = (~packed) & 0xffffff;
    if (drawNativeColourSprite(
      rgba, width, height, projected[at], projected[at + 1], size, packedComplement,
    )) pointSprites += 1;
  }

  // Opening cue 1 overlays this exact string before either framebuffer blur.
  if (options.cue === 1 && options.cueTextFont) {
    drawNativeText(
      rgba, width, height, options.cueTextFont,
      'ugly, discrete jumps', 10, 0xaf,
    );
  }

  const verticalBlurSpan = openingBlurSpan(localRow);
  let presented = options.blur === false
    ? rgba : blurVerticalNative(rgba, width, height, verticalBlurSpan);
  if (options.horizontalBlurSpan !== undefined) {
    presented = blurHorizontalNative(
      presented, width, height, options.horizontalBlurSpan,
    );
  }
  return Object.freeze({
    width,
    height,
    rgba: presented,
    camera,
    verticalBlurSpan,
    stats: Object.freeze({ silhouetteEdges, revealedPoints, pointSprites }),
  });
}
