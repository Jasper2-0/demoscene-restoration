import { drawNativeText } from './font.js';

// Section 01 is recovered as one pipeline: root clocks/state, FUN_0040ab71,
// projection, mode 5/mode 9, their two native primitives, and framebuffer
// routing. See work/re/section01-pipeline-evidence.json.

const DEFAULT_WIDTH = 320;
const DEFAULT_HEIGHT = 200;
const FIXED_ONE = 0x10000;
const SUBPIXEL_ONE = 0x100;

// FUN_00404b80 builds this table once at startup, into the THIRD of five
// 64K-aligned sub-buffers carved out of one 0x100000 allocation (0x004012f4,
// 0x00401313, pushed at 0x00401365). The point routines sample it as a 256x256
// texture, with a 1.17 vertical correction for the 320x200 mode, and it reaches
// zero at the clamp radius so the sprites have soft round edges.
//
// EVERY sprite in the production reads this one table. There are four table
// builders in the image and the other three fill other buffers; picking one by
// proximity to the startup code rather than by tracing the pushed argument gets
// FUN_00404ee0's separable cosine table, which floors at 16 instead of zero and
// which nothing reads. Measured against section 03's golden frames, that wrong
// table scores 52.81% where this one scores 86.18%.
//
// The 64K alignment is not incidental: the sprites index the table by
// overwriting BL and BH of the pointer, which only works on a 64K boundary.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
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
export function drawNativeLine(rgba, width, height, x0, y0, x1, y1, intensity = 255) {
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

// FUN_00414b2f and FUN_0041479c: the same sprite, blending opposite ways.
//
// Three emissions of one generator live in this image. FUN_00414ec2 (section 02)
// takes an `inverse` byte and saturating-ADDS a scaled coverage; FUN_0041479c
// saturating-ADDS the RAW table byte; FUN_00414b2f saturating-SUBTRACTS it. The
// clipping geometry is identical in all three -- the extractors compare the
// clipped paths' screen-boundary constants and they agree exactly -- so it lives
// here once and each caller supplies only its blend.
//
// One rejection test does differ from the section-02 one: `y + r < 0` here
// against `y + r <= 0` there, so a sprite whose bottom edge lands exactly on
// y = 0 is drawn by these two and dropped by that one.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
function walkNativeRawSprite(rgba, width, height, xFixed, yFixed, rFixed, table, apply) {
  if (rFixed <= 0) return false;
  const step = Math.trunc(0x01000000 / (2 * rFixed));
  const xi = xFixed >> 8, yi = yFixed >> 8, ri = rFixed >> 8;

  let x0, y0, columns, rows, uBias = 0, vBias = 0;
  const contained = (xi - ri) >= 0 && (xi + ri) < 319
                 && (yi - ri) >= 0 && (yi + ri) < 199;
  if (contained) {
    x0 = xi - ri; y0 = yi - ri; columns = 2 * ri; rows = 2 * ri;
  } else {
    if ((xi - ri) >= 319) return false;
    if ((xi + ri) < 0) return false;
    if ((yi - ri) >= 199) return false;
    if ((yi + ri) < 0) return false;      // 0x00414cd2 is JL, not JLE
    x0 = xi - ri; y0 = yi - ri; columns = 2 * ri; rows = 2 * ri;
    if (x0 < 0) { columns += x0; uBias = Math.trunc(-x0 * step); x0 = 0; }
    if (x0 + columns >= 319) columns = 320 - x0;
    if (y0 < 0) { rows += y0; vBias = Math.trunc(-y0 * step); y0 = 0; }
    if (y0 + rows >= 199) rows = 200 - y0;
    columns = Math.max(columns, 2);
    rows = Math.min(Math.max(rows, 2), 250);
  }
  if (columns <= 0 || rows <= 0) return false;

  const u0 = uBias + ((((127 - (xFixed & 0xff)) + (rFixed & 0xff)) * step) >>> 8);
  const v0 = vBias + ((((127 - (yFixed & 0xff)) + (rFixed & 0xff)) * step) >>> 8);

  let v = v0;
  for (let row = 0; row < rows; row += 1) {
    const py = y0 + row;
    let u = u0;
    for (let column = 0; column < columns; column += 1) {
      const px = x0 + column;
      if (px >= 0 && px < width && py >= 0 && py < height) {
        const coverage = table[((v >>> 8) & 0xff) * 256 + ((u >>> 8) & 0xff)];
        if (coverage !== 0) {
          const at = (py * width + px) * 4;
          rgba[at] = apply(rgba[at], coverage);
          rgba[at + 1] = apply(rgba[at + 1], coverage);
          rgba[at + 2] = apply(rgba[at + 2], coverage);
        }
      }
      u += step;
    }
    v += step;
  }
  return true;
}

// FUN_00414b2f: SUB with a borrow clamping the channel to zero. This is the
// section-03 sphere, and it reads as dark dots on a bright picture. Porting it
// as an add brightens exactly the pixels the original darkens.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
export function drawNativeSubtractSprite(
  rgba, width, height, xFixed, yFixed, rFixed, table,
) {
  return walkNativeRawSprite(
    rgba, width, height, xFixed, yFixed, rFixed, table,
    (channel, coverage) => (channel < coverage ? 0 : channel - coverage),
  );
}

// FUN_0041479c: ADD with a carry clamping the channel to 255. Section 03 calls
// it once directly, for a radius-70 glow at the camera centre.
// EVIDENCE: zilog.section03.overlay [PROVEN]
export function drawNativeAddSprite(
  rgba, width, height, xFixed, yFixed, rFixed, table,
) {
  return walkNativeRawSprite(
    rgba, width, height, xFixed, yFixed, rFixed, table,
    (channel, coverage) => (channel + coverage > 255 ? 255 : channel + coverage),
  );
}

// FUN_0040bec7 and FUN_0040c14f, which are ONE loop with the depth predicate
// inverted: the far half draws transformed z > 0 and the near half z < 0. The
// root issues them either side of the mesh-A passes and the ring mesh, so the
// pair is a painter split, not one pass called twice.
//
// The size is scale * the projection's reciprocal depth, and a size of 1.0 or
// less draws nothing at all. Note which z each test reads: the predicate is on
// the TRANSFORMED model-space z at +8 of a 12-byte vertex, while the size comes
// from the separate reciprocal-depth array the projection filled.
// EVIDENCE: zilog.section03.point-cloud [PROVEN]
export function drawNativePointCloudHalf(
  rgba, width, height, transformed, projected, table, options = {},
) {
  const scale = options.scale ?? 17;
  const half = options.half === 'near' ? 'near' : 'far';
  const count = options.count ?? (transformed.length / 3);
  let drawn = 0;
  for (let point = 0; point < count; point += 1) {
    const z = transformed[point * 3 + 2];
    if (half === 'far' ? !(z > 0) : !(z < 0)) continue;
    const size = Math.fround(scale) * projected[point * 3 + 2];
    if (!(size > 1)) continue;
    const drew = drawNativeSubtractSprite(
      rgba, width, height,
      Math.trunc(projected[point * 3] * 256),
      Math.trunc(projected[point * 3 + 1] * 256),
      Math.trunc(size * 256),
      table,
    );
    if (drew) drawn += 1;
  }
  return drawn;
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

// FUN_0040a298: a spherical radial-wave deformer, run per frame over one mesh's
// SOURCE points into its DESTINATION points. Sections 03 (three meshes) and 11
// call it; the Section 03 root ledger labelled it "reset" from the call graph
// alone, and the body is nothing of the kind.
//
// Each vertex goes to (r, theta, phi), its radius is displaced by a wave, and it
// comes back. Two things a decompiled reading loses:
//
//  * `phi`, `theta`, `y*y` and the three drivers a/b/c are STORED to float32
//    locals and re-read, so the reconstruction sees rounded angles. `d`, `x*x`,
//    `r` and the displaced radius never leave the x87 stack.
//  * the wave's inner term is `FSUB ST0,ST2` at 0x0040a347, so it is `r*b - d`.
//    Worth knowing, and NOT worth chasing: the difference feeds a cosine, which
//    is even, so `d - r*b` computes the same displaced radius. No gate here can
//    tell the two apart and none claims to. The observable sign error is on `d`
//    itself (`r*b + d`), which is what the deformer's sabotage mode injects.
// EVIDENCE: zilog.mesh.deformer [PROVEN]
export const MESH_DEFORMER = Object.freeze({
  waveRadiusRate: 0.03,      // 0x0041d1e0
  waveAmplitudeScale: 0.01,  // 0x0041d300
  phaseInnerRate: 0.1,       // 0x0041d2d0
  phaseOuterRate: 0.04,      // 0x0041d218
  waveTimeRate: 0.0041,      // 0x0041d478
  phaseTimeRate: 0.0062,     // 0x0041d470
  radialAmplitude: 140,      // 0x0041d46c, a float
});

// EVIDENCE: zilog.mesh.deformer [PROVEN]
export function meshDeformerDrivers(sectionRow) {
  const time = Number(sectionRow) || 0;
  const scale = MESH_DEFORMER.waveAmplitudeScale;
  return {
    a: Math.fround(Math.sin(MESH_DEFORMER.waveRadiusRate * time) * scale),
    b: Math.fround(Math.cos(MESH_DEFORMER.phaseOuterRate * time
      + Math.sin(MESH_DEFORMER.phaseInnerRate * time)) * scale),
    c: Math.fround(MESH_DEFORMER.waveTimeRate * time),
    // Never stored, so never rounded. Keeping it double is the point.
    d: MESH_DEFORMER.phaseTimeRate * time,
  };
}

// EVIDENCE: zilog.mesh.deformer [PROVEN]
export function deformNativeMesh(points, sectionRow) {
  const { a, b, c, d } = meshDeformerDrivers(sectionRow);
  const output = new Float32Array(points.length);
  for (let at = 0; at < points.length; at += 3) {
    const x = points[at];
    const y = points[at + 1];
    const z = points[at + 2];
    const phi = Math.fround(Math.atan2(y, x));
    const yy = Math.fround(y * y);
    const xx = x * x;
    const theta = Math.fround(Math.atan2(Math.sqrt(xx + yy), z));
    const radius = Math.sqrt(z * z + xx + yy);
    const displaced = radius + MESH_DEFORMER.radialAmplitude
      * Math.sin(radius * a + c + Math.cos(radius * b - d));
    const sinTheta = Math.sin(theta);
    output[at] = Math.fround(displaced * Math.cos(phi) * sinTheta);
    output[at + 1] = Math.fround(displaced * Math.sin(phi) * sinTheta);
    output[at + 2] = Math.fround(displaced * Math.cos(theta));
  }
  return output;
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

// FUN_00401040, the clamped ramp. All fifteen call sites push the clock through
// `FSTP float ptr [ESP]`, and the callee loads all five parameters as
// `float ptr`, so every argument crosses the boundary as float32 — the clock
// included, which is the only one of the five that is not already exact there.
// The body is `(t - t0) * (v1 - v0) / (t1 - t0) + v0`; the divide is FDIVP at
// 0x00401082, ST(1)/ST(0).
//
// Nothing in this chain is EXTENDED, which this comment used to claim. The x87
// control word was measured at 0x027f on both threads at three sites
// (zilog.fpu.cw), i.e. PC = 53-bit double and RC = nearest even, so the
// interpolating path of FUN_00401040 is a plain double — a JavaScript number
// exactly — and the caller's own `FSTP float` is the boundary. The same word is
// why the sampler's `FMUL ST1` at 0x00401124 and the writers' `FMUL double ptr
// [0x0041e000]` multiply the SAME bits: the non-popping FST at 0x0040110f
// stores a 53-bit significand into a double without loss.
//
// The helper therefore does NOT round its result: FUN_00401040 contains no
// store instruction at all and returns in ST(0). Ten of the fifteen call sites
// pop into an `FSTP float` — those consumers round — and five keep the
// unrounded double for an FCOMP or an MSVCRT `_ftol`, which must not.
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
// Render mode 9 (FUN_0040b44b body at 0x0040b8e8): the point pass.
//
// The original keeps 2D points at [mesh+0x44] with stride 8 and their
// reciprocal depths in a SEPARATE array at [mesh+0x50]; this port packs both
// into projectNative's (x, y, 1/z) triples, which is equivalent for every use.
// Per point: size = depth * 26.0 ([0x0041d598]), skipped when size <= 1.0
// ([0x0041d1c8]). Submode 3 ([mesh+0x20], which BOTH section 01 and section 06
// set) takes the colour path, complementing a packed colour from [0x0041f208];
// other submodes take the monochrome sprite FUN_0041479c, which is not ported.
//
// `count` is the mesh's own point count at [mesh+0x0]. Section 01 shrinks it
// per frame to reveal the mesh progressively; section 06 passes all of them.
// The original also supports a per-point visibility mask at [mesh+0xc] (the
// second loop at 0x0040b9d4); neither adopted section uses it, so it is not
// ported rather than guessed.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function drawMeshMode9(rgba, width, height, projected, colourMapRgba, count) {
  let drawn = 0;
  for (let point = 0; point < count; point += 1) {
    const at = point * 3;
    const size = projected[at + 2] * 26;
    if (!Number.isFinite(size) || size <= 1) continue;
    const colourAt = point * 4;
    const packed = colourAt + 2 < colourMapRgba.length
      ? (colourMapRgba[colourAt] << 16)
        | (colourMapRgba[colourAt + 1] << 8) | colourMapRgba[colourAt + 2]
      : 0xffffff;
    if (drawNativeColourSprite(
      rgba, width, height, projected[at], projected[at + 1], size, (~packed) & 0xffffff,
    )) drawn += 1;
  }
  return drawn;
}

// FUN_0040b44b mode 7 (0x0040b67d-0x0040b6f8): every stored edge becomes
// one clipped scalar-white FUN_00413920 call. The native projected array is
// tightly packed float XY (8 bytes per point), unlike projectNative's separate
// port representation used by Sections 01 and 06.
//
// Keeping the fixed arguments observable gives the verifier an exact
// state/value oracle for edge order, endpoint order, and _ftol truncation. The
// accepted evidence domain is finite float32 coordinates whose scaled values
// fit signed int32; generated-mesh construction and input bounds remain a
// separate Section 03 proof obligation.
// EVIDENCE: zilog.section03.mode7 [PROVEN]
export function meshMode7LineArguments(projectedXY, edges, edgeCount) {
  const count = Number(edgeCount) | 0;
  if (count <= 0) return new Int32Array(0);
  const calls = new Int32Array(count * 5);
  const toFixed = (value) => Math.trunc(Math.fround(value) * FIXED_ONE);
  for (let edge = 0; edge < count; edge += 1) {
    const second = (Number(edges[edge * 2 + 1]) >>> 0) * 2;
    const secondY = toFixed(projectedXY[second + 1]);
    const secondX = toFixed(projectedXY[second]);
    const first = (Number(edges[edge * 2]) >>> 0) * 2;
    const firstY = toFixed(projectedXY[first + 1]);
    const firstX = toFixed(projectedXY[first]);
    const at = edge * 5;
    calls[at] = firstX;
    calls[at + 1] = firstY;
    calls[at + 2] = secondX;
    calls[at + 3] = secondY;
    calls[at + 4] = 255;
  }
  return calls;
}

// EVIDENCE: zilog.section03.mode7 [PROVEN]
export function drawMeshMode7(rgba, width, height, projectedXY, edges, edgeCount) {
  const calls = meshMode7LineArguments(projectedXY, edges, edgeCount);
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeLine(
      rgba, width, height,
      calls[at] / FIXED_ONE, calls[at + 1] / FIXED_ONE,
      calls[at + 2] / FIXED_ONE, calls[at + 3] / FIXED_ONE,
      calls[at + 4],
    );
  }
}

// FUN_0040b44b mode 6 (body 0x0040b532-0x0040b66f, exit 0x0040bd01): the
// SILHOUETTE renderer with a per-endpoint intensity gradient — mode 5's edge
// test, mode 7's 16.16 conversion, and the gradient line primitive.
//
// The body walks TWO lock-step 8-byte arrays, and they are not interchangeable:
// `adjacency` (mesh+0x38) holds two adjacent FACE indices per edge and indexes
// `faceWinding` (mesh+0x4c); `edges` (mesh+0x40) holds two VERTEX indices and
// indexes `projected` (mesh+0x44) and `shade` (mesh+0x48). Swapping them renders
// a plausible wrong picture and nothing fails. The executable hides that: the
// adjacency load is written `[p + EBX]` with `p = adjacency - edges`
// (0x0040b572) and `EBX = edges + 4` (0x0040b575), which folds to
// `adjacency + 4 + 8i` — an edges access only if you stop folding.
//
// Rejection (the Jcc chain at 0x0040b591-0x0040b5a3, identical to mode 5's at
// 0x0040b4ab): skip iff both windings are strictly positive or both strictly
// negative. A ZERO winding always draws.
//
// The two intensities are truncated WITHOUT the 65536 multiply (FLD 0x0040b5b6
// / 0x0040b5c7 straight into _ftol), and the pair is `(i2 << 8) | i1` with i2
// from the SECOND vertex (SHL 0x0040b5e0, OR 0x0040b5e3). Scaling them, masking
// them to bytes or reordering them loses the gradient the effect is made of.
//
// f32 boundaries: the array loads are the ONLY quantisation. No `FSTP dword`
// appears in the body, so the product `f32(coord) * 65536.0` is never stored
// back to float32 and must not be re-frounded here.
//
// The winding array is an INPUT. The body does refill it (CALL FUN_0040b23b at
// 0x0040b53b), but this port's `nativeFaceWinding` indexes projectNative's
// stride-3 triples while mode 6's projected array is the stride-2 native one;
// re-deriving the windings from a stride-2 array is outside zilog.mode6, so the
// caller supplies them.
// EVIDENCE: zilog.mode6 [PROVEN]
export function meshMode6LineArguments(
  projected, shade, edges, adjacency, faceWinding, edgeCount,
) {
  const count = Number(edgeCount) | 0;
  // 0x0040b55b TEST EDX,EDX / 0x0040b560 JLE 0x0040bd01.
  if (count <= 0) {
    const empty = new Int32Array(0);
    Object.defineProperty(empty, 'drawnEdges', { value: new Int32Array(0) });
    return empty;
  }
  const toFixed = (value) => Math.trunc(Math.fround(value) * FIXED_ONE);
  const emitted = [];
  const drawnEdges = [];
  // Both cursors advance 8 bytes per iteration (0x0040b65d, 0x0040b661) and the
  // loop runs exactly edgeCount times in stored order (0x0040b664/0x0040b667).
  for (let edge = 0; edge < count; edge += 1) {
    const windingA = faceWinding[adjacency[edge * 2]] | 0;
    const windingB = faceWinding[adjacency[edge * 2 + 1]] | 0;
    if ((windingA > 0 && windingB > 0) || (windingA < 0 && windingB < 0)) continue;
    // MOV EAX,[EBX-0x4] (0x0040b5a9) and MOV ESI,[EBX] (0x0040b5ac).
    const first = (edges[edge * 2] >>> 0) * 2;
    const second = (edges[edge * 2 + 1] >>> 0) * 2;
    // Evaluation order: both intensities first, then endpoint 2, y before x.
    const intensityFirst = Math.trunc(Math.fround(shade[first]));
    const intensitySecond = Math.trunc(Math.fround(shade[second]));
    const secondY = toFixed(projected[second + 1]);
    const secondX = toFixed(projected[second]);
    const firstY = toFixed(projected[first + 1]);
    const firstX = toFixed(projected[first]);
    emitted.push(
      firstX, firstY, secondX, secondY,
      ((intensitySecond << 8) | intensityFirst) | 0,
    );
    drawnEdges.push(edge);
  }
  const calls = Int32Array.from(emitted);
  Object.defineProperty(calls, 'drawnEdges', { value: Int32Array.from(drawnEdges) });
  return calls;
}

// The rasterising half. `submode` is renderer+0x20, compared against 5 at
// 0x0040b5cf: not-equal calls FUN_00413d11 at 0x0040b610, which is PROVEN as
// zilog.line-primitive; EQUAL calls FUN_00414257 at 0x0040b64f, 1348 bytes of
// unrecovered rasteriser with no evidence record. The argument tuple is
// byte-identical on both branches, so the tuples above are produced either way,
// but submode 5 RASTERISES NOTHING here — substituting the proven primitive for
// the unrecovered one would be a guess wearing a proven record's marker. That is
// also why section 04 (which sets submode 5 at 0x0040294e) cannot be drawn.
//
// The coordinates go to the callee as the 16.16 integers the body computed, NOT
// divided back to pixels: FUN_00413d11 clips against the 16.16 rectangle in
// NATIVE_LINE_CLIP (0x0041e9c8..0x0041e9d4). `height` is carried for signature
// parity — the clip rectangle is the executable's, not the surface's.
// EVIDENCE: zilog.mode6 [PROVEN]
export function drawMeshMode6(
  rgba, width, height, projected, shade, edges, adjacency, faceWinding, edgeCount,
  submode = 0,
) {
  const calls = meshMode6LineArguments(
    projected, shade, edges, adjacency, faceWinding, edgeCount,
  );
  if ((Number(submode) | 0) === 5) return 0;
  let drawn = 0;
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeClippedGradientLine(
      rgba, calls[at], calls[at + 1], calls[at + 2], calls[at + 3],
      calls[at + 4], undefined, width,
    );
    drawn += 1;
  }
  return drawn;
}

// FUN_0040b44b mode 8 (body 0x0040b706-0x0040b7bd, 183 bytes, dispatched by the
// CMP EAX,0x8 at 0x0040b6fd): mode 7's edge renderer with mode 7's literal
// `PUSH 0xff` replaced by a PAIR of per-vertex intensities read from a fourth
// mesh array. Called by section 08 (0x004038fc) and section 11 (0x004048a0),
// each writing 8 into the mode word at state+0x1c (0x004038e9, 0x00404884).
//
// Layout, all read in the prologue: elementCount = mesh+0x3c (0x0040b708),
// elements = mesh+0x40 (0x0040b711, stride 8 = two uint32), projectedXY =
// mesh+0x44 (0x0040b70b, stride 8 = two float32), vertexIntensity = mesh+0x48
// (0x0040b70e). Both float arrays are addressed `index << 3` (0x0040b73c for
// i0, 0x0040b739 for i1). The intensity record is 8 bytes wide but only the
// float32 at +0 is ever loaded, so this port takes it as one value per vertex
// while `projectedXY` stays interleaved — the extractor's oracle inputs fix
// exactly that representation. Both producers of mesh+0x48 corroborate the
// stride independently of this reader (FUN_0040c877 at 0x0040c889/0x0040c948,
// FUN_0040c780 at 0x0040c792/0x0040c7e4).
//
// There is NO rejection in the body, which is what separates mode 8 from modes
// 4/5/6: no FUN_0040b23b pre-pass (otherCalls = 0), and mesh+0x4c is never read
// (readsOfMeshVisibility = 0), so there is no visibility or backface test and
// no degenerate-edge skip. Every element becomes exactly one FUN_00413d11 call
// (lineCalls = 1), unconditionally, in stored order, the cursor advancing 8
// bytes per element (0x0040b7a8). All rejection is the primitive's: the
// zero-pair early-out at 0x00413d25 and the parametric clip.
//
// Evaluation order (0x0040b748 onward): intensity(i1), intensity(i0), y2, x2,
// y1, x1; the pushes run argument 5 first, so the cdecl frame comes out in
// signature order and `ADD ESP,0x14` at 0x0040b7ac releases five dwords.
//
// f32 boundaries: the `FLD float ptr` loads are the ONLY float32 rounding
// boundaries. 65536.0 (the double at 0x0041d258, the single constant in the
// body) is exactly representable, so the product introduces none and no
// intermediate is stored back — do not re-fround it.
//
// The pair is a full 32-bit `SHL EDX,0x8` (0x0040b755) and `OR ECX,EAX`
// (0x0040b76f): NO mask, NO clamp, NO saturation, and the two operands are the
// only FLDs in the body with no FMUL (fmulAgainstScale = 4, all coordinates).
// FUN_00413d11 then reads only AX and zero-extends AH and AL separately
// (0x00413d25/0x00413d2e/0x00413d3a), so an intensity of 300 gives AL = 0x2c
// and carries 0x01 into AH instead of saturating, and -1.5 gives a pair of -1
// with both bytes 0xff. Neither producer clamps above 255 and the array
// contents are not extracted, so "the values are small, clamp them" is not a
// supported repair.
// EVIDENCE: zilog.mode8 [PROVEN]
export function meshMode8LineArguments(
  projectedXY, vertexIntensity, elements, elementCount,
) {
  const count = Number(elementCount) | 0;
  // 0x0040b714 TEST EDX,EDX / 0x0040b71c JLE 0x0040bd01 — nothing is touched.
  if (count <= 0) return new Int32Array(0);
  const calls = new Int32Array(count * 5);
  const toFixed = (value) => Math.trunc(Math.fround(value) * FIXED_ONE);
  for (let element = 0; element < count; element += 1) {
    // MOV EDX,[EAX] (0x0040b732) and MOV EAX,[EAX+0x4] (0x0040b734).
    const first = Number(elements[element * 2]) >>> 0;
    const second = Number(elements[element * 2 + 1]) >>> 0;
    // Evaluation order: both intensities first, i1 before i0, then endpoint 2,
    // y before x. Only the float32 at +0 of each 8-byte intensity record is read.
    const intensitySecond = Math.trunc(Math.fround(vertexIntensity[second]));
    const intensityFirst = Math.trunc(Math.fround(vertexIntensity[first]));
    const secondY = toFixed(projectedXY[second * 2 + 1]);
    const secondX = toFixed(projectedXY[second * 2]);
    const firstY = toFixed(projectedXY[first * 2 + 1]);
    const firstX = toFixed(projectedXY[first * 2]);
    const at = element * 5;
    calls[at] = firstX;
    calls[at + 1] = firstY;
    calls[at + 2] = secondX;
    calls[at + 3] = secondY;
    calls[at + 4] = ((intensitySecond << 8) | intensityFirst) | 0;
  }
  return calls;
}

// The rasterising half. The coordinates go to FUN_00413d11 as the 16.16
// integers the body computed, NOT divided back to pixels: the callee clips
// against the 16.16 rectangle in NATIVE_LINE_CLIP (0x0041e9c8..0x0041e9d4).
// `height` is carried for signature parity — the clip rectangle is the
// executable's, not the surface's. Mode 8 has no submode branch: the call at
// 0x0040b7a3 is unconditional.
// EVIDENCE: zilog.mode8 [PROVEN]
export function drawMeshMode8(
  rgba, width, height, projectedXY, vertexIntensity, elements, elementCount,
) {
  const calls = meshMode8LineArguments(
    projectedXY, vertexIntensity, elements, elementCount,
  );
  let drawn = 0;
  for (let at = 0; at < calls.length; at += 5) {
    drawNativeClippedGradientLine(
      rgba, calls[at], calls[at + 1], calls[at + 2], calls[at + 3],
      calls[at + 4], undefined, width,
    );
    drawn += 1;
  }
  return drawn;
}

// ---------------------------------------------------------------------------
// FUN_0040b44b mode 4 (body 0x0040b7e9-0x0040b8da, exit through the shared
// epilogue at 0x0040bd01): the FILLED-TRIANGLE path. Selected by the
// CMP EAX,0x4 / JNZ pair at 0x0040b7e0/0x0040b7e3 on the mode word at
// state+0x1c. The image has exactly ONE mode-4 call site: section 11 at
// 0x00404760 (render-modes.json). 0x00403e2d in section 09 is mode 9, and mode
// 4 invokes none of the sprite routines — its callees are triangle rasterizers.
//
// The renderer-state fields this body reads, all int32/pointer with no
// conversion: mesh = state+0x00, rasterArg2 = state+0x14 (0x0040b7f9, spilled
// to EBP+0x8 at 0x0040b7fd), mode = state+0x1c, submode = state+0x20 (read ONCE
// at 0x0040b806 into EBP-0x14, so it cannot change between elements).
//
// The mesh object models the native block field for field:
//   vertexCount     mesh+0x00
//   transformedXYZ  mesh+0x08  f32, stride 3 (x,y,z)
//   faceCount       mesh+0x18
//   faces           mesh+0x1c  uint32, stride 3
//   depthKeys       mesh+0x24  int32,  capacity faceCount (allocated on demand)
//   visibleFaces    mesh+0x28  uint32, capacity faceCount (allocated on demand)
//   visibleCount    mesh+0x2c
//   projectedXY     mesh+0x44  f32, stride 2 (x,y)
//   planarUV        mesh+0x48  f32, stride 2 (u,v)
//   faceAreas       mesh+0x4c  int32, capacity faceCount
//
// WHAT IS NOT HERE. The three rasterizers FUN_0040d86f, FUN_0040dfa4 and
// FUN_0040d5dc are 200+ instruction x87 routines with NO evidence record: the
// scan conversion, the interpolation, the clip path, the blend, the meaning of
// FUN_0040dfa4's third argument and the globals at 0x0041fae0.. are all
// unproven. Only WHICH one is called with WHICH arguments is proven, so
// `drawMeshMode4` ends at the call boundary and returns the call list. It
// produces no pixels, and none of this can be wired into a section until a
// rasterizer obligation lands. What state+0x14 points at is likewise unproven —
// the measured uv range [0,320]x[0,200] and the 320 argument are CONSISTENT
// with a 320-wide image and consistency is not proof, so it is carried through
// opaquely and never named.
//
// The imported MSVCRT _ftol thunk at 0x00407036: truncation toward zero. NaN,
// infinity and operands outside signed 32 bits are OUTSIDE zilog.mode4 (the
// wrap that the Int32Array store then performs is not the native contract).
function ftol(value) {
  return Math.trunc(value);
}

// FUN_0040b23b (called at 0x0040b7eb with the mesh): the per-face signed area,
// for every face in [0, mesh+0x18) in stored order, from the PROJECTED xy at
// mesh+0x44 (MOV EDI,[EAX+0x44] at 0x0040b245) into the int32 array at
// mesh+0x4c (0x0040b2a6, cursor +0xc per face at 0x0040b2a8).
//
//   area[i] = trunc32((c.y - b.y) * (a.x - b.x) - (c.x - b.x) * (a.y - b.y))
//
// with a = face[0], b = face[1], c = face[2]. The operand order is load-bearing
// and is proven instruction by instruction: FSUB ST0,ST2 at 0x0040b287 is
// c.y-b.y, FSUB ST0,ST4 at 0x0040b28b is a.x-b.x, FMULP at 0x0040b28d forms the
// first product, FSUB ST0,ST4 at 0x0040b291 is c.x-b.x, FSUB ST0,ST4 at
// 0x0040b295 is a.y-b.y, FMULP at 0x0040b297 forms the second, and the FSUBP at
// 0x0040b299 is ST1 - ST0 — the FIRST product minus the SECOND. Writing that
// subtraction the other way round inverts the sign of every area and therefore
// inverts every cull, silently.
//
// f32 boundaries: the six `FLD float ptr` loads are the ONLY ones. The four
// differences and both products stay in the x87 stack and nothing is stored
// back to float32, so they must not be re-frounded here. The stack runs at the
// MEASURED precision control PC = 53-bit double — cw 0x027F at every site in
// two runs, and no FLDCW anywhere in .text (zilog.fpu.cw) — so the register
// stack IS IEEE-754 binary64 and the JS doubles below are the executable's own
// arithmetic, not a model of a wider format. (Independently, the difference of
// two f32 values and the product of two such differences need at most 24 and 48
// significant bits, so they are exact here in any case.)
// EVIDENCE: zilog.mode4 [PROVEN]
export function meshFaceAreas(mesh) {
  const faceCount = Number(mesh.faceCount) | 0;
  // TEST EAX,EAX / JLE 0x0040b2b8 at 0x0040b251: nothing is touched.
  if (faceCount <= 0) return mesh.faceAreas;
  const projectedXY = mesh.projectedXY;
  const faces = mesh.faces;
  const areas = mesh.faceAreas;
  if (!areas) {
    throw new Error('zilog.mode4: FUN_0040b23b writes mesh+0x4c and never '
      + 'allocates it; which producer establishes it is a caller fact this '
      + 'claim does not cover');
  }
  const load = (value) => Math.fround(value);
  for (let face = 0; face < faceCount; face += 1) {
    const a = (Number(faces[face * 3]) >>> 0) * 2;
    const b = (Number(faces[face * 3 + 1]) >>> 0) * 2;
    const c = (Number(faces[face * 3 + 2]) >>> 0) * 2;
    const ax = load(projectedXY[a]);
    const ay = load(projectedXY[a + 1]);
    const bx = load(projectedXY[b]);
    const by = load(projectedXY[b + 1]);
    const cx = load(projectedXY[c]);
    const cy = load(projectedXY[c + 1]);
    const first = (cy - by) * (ax - bx);
    const second = (cx - bx) * (ay - by);
    areas[face] = ftol(first - second);
  }
  return areas;
}

// FUN_0040b2bc (called at 0x0040b43e as (keys, visibleFaces, 0, count-1)):
// keys ASCENDING, in place, carrying the face-id array as a parallel array.
//
// This is TRANSCRIBED, not delegated to Array.prototype.sort, and that is the
// point: it is an UNSTABLE Hoare partition, so any other sort produces a
// different draw order — and therefore different overdraw — whenever two faces
// share a depth key. The pivot is the VALUE at (lo+hi)>>1 taken once per
// partition (SAR EAX,0x1 at 0x0040b2d2 — arithmetic, so it floors for a
// negative sum; MOV EAX,[ESI+EAX*4] at 0x0040b2d6). That load happens BEFORE
// the i>j test at 0x0040b2d4/0x0040b2dc, so the empty call (0,-1) reads one
// slot before the array and discards it; here the read is simply unused. The
// scans are strict — advance i while key[i] < pivot (0x0040b2e3/0x0040b2f1),
// retreat j while pivot < key[j] (0x0040b2f9) — the partition stops when i > j
// (0x0040b303/0x0040b305), the swap carries keys (0x0040b313/0x0040b318) and
// ids (0x0040b32f/0x0040b334) and is followed by i++/j-- (0x0040b329,
// 0x0040b32a) with the loop repeating while i <= j (0x0040b339). It then
// recurses on the low half when lo < j (0x0040b33e/0x0040b348) and
// TAIL-ITERATES on the high half when i < hi (0x0040b355/0x0040b35a).
// EVIDENCE: zilog.mode4 [PROVEN]
export function meshDepthSortAscending(keys, ids, lo, hi) {
  let low = lo | 0;
  const high = hi | 0;
  for (;;) {
    let i = low;
    let j = high;
    const pivot = keys[(i + j) >> 1];
    if (i <= j) {
      do {
        while (keys[i] < pivot) i += 1;
        while (pivot < keys[j]) j -= 1;
        if (i > j) break;
        const key = keys[i];
        keys[i] = keys[j];
        keys[j] = key;
        const id = ids[i];
        ids[i] = ids[j];
        ids[j] = id;
        i += 1;
        j -= 1;
      } while (i <= j);
    }
    if (low < j) meshDepthSortAscending(keys, ids, low, j);
    if (i >= high) return;
    low = i;
  }
}

// FUN_0040b364 (called at 0x0040b7f2 with the mesh): rejection, depth key and
// order. mesh+0x24 and mesh+0x28 are allocated at faceCount*4 bytes ON FIRST
// USE only (CMP against 0 at 0x0040b370 and 0x0040b386, SHL EAX,0x2 at
// 0x0040b379/0x0040b38f), so a second frame reuses the same two arrays.
//
// REJECTION: a face is kept iff area[i] < 0, strictly. CMP dword ptr [ECX],0x0
// at 0x0040b3d7 with JGE 0x0040b41e at 0x0040b3da — a ZERO area is rejected.
//
// DEPTH KEY, for a kept face:
//   key = trunc32((z[face[0]] + z[face[2]] + z[face[1]]) * -100.0)
// z read as f32 from mesh+0x08 + index*12 + 8 and summed in THAT order —
// FLD face[0] at 0x0040b3e5, FADD face[2] at 0x0040b3ec, FADD face[1] at
// 0x0040b3f5 — then FMUL against the double in the PE .rdata at 0x0041d590,
// whose value the extractor reads mechanically as -100.0, and one _ftol at
// 0x0040b3ff. The sum accumulates on the x87 stack with no float32 store, at
// the measured PC = 53-bit double (zilog.fpu.cw) — so a JS double sum is the
// bit-exact model — and floating addition is not associative, so the (0,2,1)
// order is part of the formula. Whether -100.0 sorts far-to-near or near-to-far depends on the sign
// convention of mesh+0x08 z, which is a producer fact outside this claim: no
// painter's-algorithm direction is asserted here.
//
// The pair is appended in ascending face order and the count published to
// mesh+0x2c (0x0040b433) before the sort call, which for count == 0 is
// (0, -1) and returns immediately.
// EVIDENCE: zilog.mode4 [PROVEN]
export function meshCullAndDepthSort(mesh) {
  const faceCount = Number(mesh.faceCount) | 0;
  if (!mesh.depthKeys) mesh.depthKeys = new Int32Array(faceCount > 0 ? faceCount : 0);
  if (!mesh.visibleFaces) mesh.visibleFaces = new Uint32Array(faceCount > 0 ? faceCount : 0);
  const keys = mesh.depthKeys;
  const visibleFaces = mesh.visibleFaces;
  const areas = mesh.faceAreas;
  const z = mesh.transformedXYZ;
  const faces = mesh.faces;
  let kept = 0;
  // TEST EDX,EDX / JLE 0x0040b430 at 0x0040b3bc/0x0040b3c1.
  if (faceCount > 0) {
    if (!areas) {
      throw new Error('zilog.mode4: FUN_0040b364 reads the int32 areas at '
        + 'mesh+0x4c; run meshFaceAreas first');
    }
    for (let face = 0; face < faceCount; face += 1) {
      if ((areas[face] | 0) >= 0) continue;
      const a = (Number(faces[face * 3]) >>> 0) * 3;
      const b = (Number(faces[face * 3 + 1]) >>> 0) * 3;
      const c = (Number(faces[face * 3 + 2]) >>> 0) * 3;
      const sum = (Math.fround(z[a + 2]) + Math.fround(z[c + 2])) + Math.fround(z[b + 2]);
      keys[kept] = ftol(sum * MODE4_DEPTH_KEY_SCALE);
      visibleFaces[kept] = face;
      kept += 1;
    }
  }
  mesh.visibleCount = kept;
  meshDepthSortAscending(keys, visibleFaces, 0, kept - 1);
  return kept;
}

// The double in the PE .rdata at 0x0041d590, read out of the image by
// extract-mode4-evidence.mjs and re-measured by the mode4-evidence gate.
// EVIDENCE: zilog.mode4 [PROVEN]
export const MODE4_DEPTH_KEY_SCALE = -100;

// The three rasterizers, by virtual address. NOTHING is proven about what any
// of them draws; these constants exist so the call list names the callee the
// executable would enter instead of a JS function that does not exist yet.
// EVIDENCE: zilog.mode4 [PROVEN]
export const MODE4_RASTERIZERS = Object.freeze({
  submode2: 0x0040d86f,   // CALL at 0x0040b89d, two cdecl args, POP ECX / POP ECX
  submode4: 0x0040dfa4,   // CALL at 0x0040b8b6, three cdecl args, ADD ESP,0xc
  default: 0x0040d5dc,    // CALL at 0x0040b8c7, two cdecl args, POP ECX / POP ECX
});

// FUN_0040dfa4's third argument, asserted at its PUSH site 0x0040b8aa.
// EVIDENCE: zilog.mode4 [PROVEN]
export const MODE4_SUBMODE4_ARGUMENT3 = 0x140;

// The submode the executable actually uses at the image's only mode-4 call
// site. This is MEASURED by work/oracle/dump-mode4.sh — 99 calls, all to
// FUN_0040dfa4 with third argument 320 — and it CONTRADICTS the decompiler,
// which reads section 11 as leaving 0 in the submode slot and would therefore
// have wired mode 4 to FUN_0040d5dc. No store of 4 into that slot has been
// located, so the measured value is pinned and no submode DERIVATION is ported.
// EVIDENCE: zilog.mode4 [PROVEN]
export const MODE4_SECTION11_SUBMODE = 4;

// The three vertex records are one contiguous 3 x 0x14 = 60-byte block based at
// EBP-0x58, whose address is the first cdecl argument. Per record:
//   +0x00 f32 projected x   +0x04 f32 projected y
//   +0x08 f32 planar u      +0x0c f32 planar v
//   +0x10 OUTPUT — the 4-bit clip outcode FUN_0040d591 stores through the
//         callee (0x0040d5f5 / 0x0040d5fe / 0x0040d606). The dispatcher NEVER
//         writes it, so it is poisoned to NaN here: a port that reads +0x10 as
//         an input is reading uninitialised stack, and a plausible 0 would hide
//         that where a NaN cannot.
// All four inputs are copied VERBATIM as 32-bit words — the dispatcher performs
// no float conversion, no scaling, no rounding and no integer conversion at all
// (0x0040b836-0x0040b891).
//
// THE WINDING IS SWAPPED: record 0 <- face[0], record 1 <- face[2],
// record 2 <- face[1]. The three assignments are interleaved in the instruction
// stream, so reading the body top to bottom yields the natural (0,1,2) order
// and the wrong orientation; the runtime dump measures 0 argument mismatches
// for (0,2,1) against 756 for (0,1,2).
// EVIDENCE: zilog.mode4 [PROVEN]
export const MODE4_RECORD_WINDING = Object.freeze([0, 2, 1]);
const MODE4_RECORD_FLOATS = 5;

// EVIDENCE: zilog.mode4 [PROVEN]
export function meshMode4VertexRecords(mesh, faceIndex) {
  const projectedXY = mesh.projectedXY;
  const planarUV = mesh.planarUV;
  if (!planarUV) {
    throw new Error('zilog.mode4: mesh+0x48 is NULL. FUN_0040d3ec zeroes it '
      + '(0x0040d448) and never allocates it, so a mesh straight off a .mob '
      + 'load has no planar-uv array and mode 4 would read the null page. '
      + 'Which meshes have been through FUN_0040c615 is a caller fact outside '
      + 'this claim');
  }
  const records = new Float32Array(3 * MODE4_RECORD_FLOATS);
  const face = (Number(faceIndex) >>> 0) * 3;
  for (let record = 0; record < 3; record += 1) {
    const slot = MODE4_RECORD_WINDING[record];
    const vertex = (Number(mesh.faces[face + slot]) >>> 0) * 2;
    const at = record * MODE4_RECORD_FLOATS;
    records[at] = projectedXY[vertex];
    records[at + 1] = projectedXY[vertex + 1];
    records[at + 2] = planarUV[vertex];
    records[at + 3] = planarUV[vertex + 1];
    records[at + 4] = NaN;
  }
  return records;
}

// STEP 4, the element loop. The count comes from mesh+0x2c and NOT from
// mesh+0x18 (MOV EAX,[EAX+0x2c] at 0x0040b816); TEST/JLE at
// 0x0040b819/0x0040b81b makes a non-positive visible count draw nothing at all.
// Otherwise the loop runs exactly visibleCount times over mesh+0x28, the cursor
// advancing 4 bytes per element (0x0040b8ce) under DEC/JNZ
// (0x0040b8d1/0x0040b8d4), and each element's face record is
// mesh+0x1c + visibleFaces[n] * 12 (LEA*3 at 0x0040b82b, LEA*4 at 0x0040b82e).
//
// STEP 6, the raster call, cdecl with the caller cleaning up:
//   submode 2 -> FUN_0040d86f(records, state+0x14)
//   submode 4 -> FUN_0040dfa4(records, state+0x14, 0x140)
//   anything else -> FUN_0040d5dc(records, state+0x14)
// state+0x14 and state+0x20 are each read EXACTLY ONCE for the whole frame
// (0x0040b7f9 into EBP+0x8, 0x0040b806 into EBP-0x14), before the loop.
// EVIDENCE: zilog.mode4 [PROVEN]
export function meshMode4RasterCalls(state) {
  const mesh = state.mesh;
  const rasterArg2 = state.rasterArg2;
  const submode = Number(state.submode) | 0;
  const visibleCount = Number(mesh.visibleCount) | 0;
  if (visibleCount <= 0) return [];
  const visibleFaces = mesh.visibleFaces;
  const calls = [];
  for (let element = 0; element < visibleCount; element += 1) {
    const records = meshMode4VertexRecords(mesh, visibleFaces[element]);
    if (submode === 2) {
      calls.push({ callee: MODE4_RASTERIZERS.submode2, args: [records, rasterArg2] });
    } else if (submode === 4) {
      calls.push({
        callee: MODE4_RASTERIZERS.submode4,
        args: [records, rasterArg2, MODE4_SUBMODE4_ARGUMENT3],
      });
    } else {
      calls.push({ callee: MODE4_RASTERIZERS.default, args: [records, rasterArg2] });
    }
  }
  return calls;
}

// The whole body, in its three proven steps. It returns the raster call list
// and STOPS THERE: FUN_0040d86f, FUN_0040dfa4 and FUN_0040d5dc have no evidence
// record, so no pixels are produced and no framebuffer is touched. Substituting
// any triangle filler here would be a guess wearing a PROVEN marker.
// EVIDENCE: zilog.mode4 [PROVEN]
export function drawMeshMode4(state) {
  const mesh = state.mesh;
  meshFaceAreas(mesh);        // CALL 0x0040b23b at 0x0040b7eb
  meshCullAndDepthSort(mesh); // CALL 0x0040b364 at 0x0040b7f2
  return meshMode4RasterCalls(state);
}

// ---------------------------------------------------------------------------
// FUN_0040b44b modes 2 AND 3 (body 0x0040ba99-0x0040bbd4, exit through the
// shared epilogue at 0x0040bd01-0x0040bd05): the TEXTURED-TRIANGLE path.
// Reached by CMP EAX,0x2 / JZ at 0x0040b7ce/0x0040b7d1 and by CMP EAX,0x3 / JZ
// at 0x0040b7d7/0x0040b7da — TWO mode values, ONE body.
//
// WHAT THE MODE VALUE DISTINGUISHES, which is this unit's question: exactly one
// thing. The body RE-READS the mode word at 0x0040baa9 (CMP dword ptr
// [ESI+0x1c],0x2) and the JNZ at 0x0040babb sends value 2 to
// MOV ECX,[EAX+0x10] (0x0040babd) and everything else to MOV ECX,[EAX+0x14]
// (0x0040bac2). Nothing else in 0x0040ba99-0x0040bbd4 branches on it. So the
// value is a SOURCE SELECTOR, not a renderer selector: mesh+0x10 is the
// averaged vertex-normal array FUN_0040b075 allocates at 0x0040b09f/0x0040b0a0
// (count*12 bytes) and mesh+0x14 is the separately rotated copy FUN_0040ad6a
// allocates at 0x0040ae38 (count*12). Both are three floats per vertex and this
// body reads only components 0 and 1.
//
// The mesh fields, over and above the ones mode 4 already names above:
//   normals         mesh+0x10  f32, stride 3 — the mode-2 attribute source
//   rotatedNormals  mesh+0x14  f32, stride 3 — the mode-3 attribute source
// and on the renderer state, texture = state+0x14, mode = state+0x1c. Both are
// read ONCE, in the prologue, before the visible-count test at
// 0x0040bad1/0x0040bad6 (the texture through the EBP-0x18 spill the per-face
// PUSH at 0x0040baf0 reads).
//
// THE PREREQUISITE PASSES ARE THE SAME TWO CALLEES MODE 4 USES, at different
// call sites: PUSH/CALL FUN_0040b23b at 0x0040ba99/0x0040ba9b and PUSH/CALL
// FUN_0040b364 at 0x0040baa0/0x0040baa2. They are implemented above under
// zilog.mode4 (meshFaceAreas / meshCullAndDepthSort / meshDepthSortAscending)
// and are NOT reimplemented here: the strictly-negative cull (JGE skip at
// 0x0040b3da), the -100.0 depth key at 0x0041d590 and the unstable Hoare
// partition are one piece of machine code serving both bodies. mesh+0x28 and
// mesh+0x2c are REBUILT by FUN_0040b364, which is why `drawMeshMode2` reads
// them only after the call. (zilog.mode23 declares the dependsOn edge to
// zilog.mode4 that this reuse creates. The edge used to point the other way,
// which was backwards: mode 4 consumes nothing from mode 23 — the agreement of
// their two independent derivations is corroboration, not consumption — while
// `drawMeshMode2` below literally calls two zilog.mode4 symbols. The evidence
// checker rejects cycles, so only one direction can be declared and it is this
// one.)
//
// WHAT IS NOT HERE, and must not be filled in: the rasteriser itself.
// FUN_0040db5c (0x0040db5c-0x0040dfa2, 1095 bytes) and its callees
// FUN_0040d591 (the per-vertex outcode that writes slot +0x18), FUN_0040e81e
// and FUN_0040f66d (the span writer), together with the interpolator globals at
// 0x0041f4a0/0x0041f4ac and the 16.16 gradient scaling at 0x0040dbcc, have NO
// evidence record. Neither do k_1.mob's arrays nor the 256x256 texture section
// 07 builds at 0x004033b8-0x004033de and stores into state+0x14 at 0x00403426.
// So this body ends at the call boundary and returns the call list: it writes
// no pixel, samples no texel and clips nothing. An affine texture mapper
// written here "because that is what a 1999 rasteriser does" would be invention
// wearing a PROVEN marker. Section 07 cannot be wired until FUN_0040db5c has
// its own record.
//
// MODE 3 IS UNEXECUTED CODE. No dispatch site in the image writes 3 into
// state+0x1c (render-modes.json pins seventeen of the eighteen sites and
// mode23-evidence.json derives the eighteenth, section 04's 0x0040292d, as mode
// 0). The mesh+0x14 selection is still proven from the branch, but no frame can
// contradict a wrong implementation of it, so it is implemented as the array
// switch and NOTHING else is invented for it.

// The two float32 constants in the PE .rdata, resolved BY ADDRESS out of the
// image by extract-mode23-evidence.mjs and re-measured by the mode23-evidence
// gate; the mode23-state gate re-asserts them against that JSON. FLD
// float ptr [0x0041d1c8] at 0x0040bae8 and FLD float ptr [0x0041d360] at
// 0x0040baf3, both ONCE PER FACE, both left on the x87 stack for all six
// coordinates of the face.
// EVIDENCE: zilog.mode23 [PROVEN]
export const MODE23_TEXCOORD_ADDEND = 1;

// EVIDENCE: zilog.mode23 [PROVEN]
export const MODE23_TEXCOORD_SCALE = 127;

// The triangle rasteriser, by virtual address. NOTHING is proven about what it
// draws; the constant exists so the call list names the callee the executable
// would enter instead of a JS function that does not exist yet.
// EVIDENCE: zilog.mode23 [PROVEN]
export const MODE23_RASTERIZER = 0x0040db5c; // CALL at 0x0040bbc0

// THE SLOT ORDER IS PERMUTED, and it is not cosmetic: block slot 0 takes face
// index 0, slot 1 takes face index TWO and slot 2 takes face index ONE. The
// reason is derivable — FUN_0040b23b culls on
// (x0-x1)(y2-y1) - (x2-x1)(y0-y1) < 0 while FUN_0040db5c's own cross product at
// 0x0040db9f-0x0040dbb7 is (s0x-s2x)(s1y-s2y) - (s1x-s2x)(s0y-s2y) over its
// three slots, and substituting this permutation makes the two expressions
// identical, so the rasteriser sees the sign the culler tested. Emitting the
// stored winding flips that sign for every triangle, which is exactly the
// defect no pixel gate can see while the rasteriser is unrecovered.
// EVIDENCE: zilog.mode23 [PROVEN]
export const MODE23_SLOT_WINDING = Object.freeze([0, 2, 1]);

// Three slots of 0x1c bytes = the 84-byte block based at EBP-0x70.
const MODE23_SLOT_FLOATS = 7;

// THE ONLY ARITHMETIC IN THE BODY, and its single float32 boundary.
//
//   texCoord = f32((f32(attribute) + 1.0) * 127.0)
//
// The addend and the multiplier are FLD'd once per face and stay in the x87
// stack, so the FADD ST0,ST2 and the FMUL ST0,ST1 both run in the register
// stack and the ONLY rounding to float32 is the FSTP float ptr into the block —
// 0x0040bb25, 0x0040bb2f, 0x0040bb64, 0x0040bb6e, 0x0040bb9d, 0x0040bbaa, one
// per stored coordinate. There is NO float-to-int conversion anywhere in this
// body; the only _ftol sites in the chain are upstream, at 0x0040b29b and
// 0x0040b3ff.
//
// THE DOUBLE BELOW IS THE HARDWARE, NOT A MODEL OF ONE. The process's x87
// control word is MEASURED as 0x027F at every site on both threads in two
// independent runs, and no FLDCW/FINIT/FLDENV/FRSTOR/FSAVE exists anywhere in
// .text (zilog.fpu.cw). PC = 2 is a 53-bit significand, so FADD and FMUL round
// exactly as IEEE-754 binary64 does and the x87 stack IS a JavaScript number.
// Modelling this chain as a double with Math.fround only at the FSTP dword is
// therefore bit-exact by construction.
//
// WHAT STILL NEEDED PROVING is narrower: that the two roundings the chain really
// performs — 53 bits at the FMUL, then 24 at the FSTP — never differ from
// rounding the exact product 127*(1+attr) to float32 once. Write the loaded
// attribute as m*2^(e-23) with m a 24-bit integer.
//   * |attr| >= 2^-29: the lowest set bit of attr is at or above 2^-52, so
//     1 + attr is EXACT in a double and no rounding has happened yet. The
//     product 127*(1+attr) then needs at most 60 significant bits; the FMUL
//     rounds it to 53 and the FSTP to 24, and that double rounding can differ
//     from the single one ONLY if the 53-bit result lands exactly on a float32
//     midpoint. That needs the exact product to be within 2^-47 of
//     127 + j*2^-18 for odd j, i.e. |127m - j*2^(29+q)| <= 2^q with
//     q = -(e+24) in [0,5], and since 2^7 = 1 (mod 127) the residues of
//     j*2^(29+q) for j in {+-1,+-3} are 2,4,8,16,32,64 and 6,12,24,48,96,192 —
//     every one of them further than 2^q from a multiple of 127. The band is
//     EMPTY. (mode23-state re-runs that lattice argument and also compares the
//     port against a BigInt single-rounding reference over the adversarial
//     mantissas it names.)
//   * |attr| < 2^-29: 1 + attr rounds to within 2^-29 of 1.0 and
//     127*(1 +- 2^-29) is nearer to 127.0f than a half-ulp (2^-18), so the
//     stored coordinate is exactly 127.0f either way.
// The outer Math.fround IS the FSTP and must not be removed; the inner one IS
// the FLD float ptr and must not be removed either.
function mode23TextureCoordinate(attribute) {
  return Math.fround(
    (Math.fround(attribute) + MODE23_TEXCOORD_ADDEND) * MODE23_TEXCOORD_SCALE,
  );
}

// The attribute base, chosen ONCE in the prologue (0x0040baa9 / 0x0040babb /
// 0x0040babd / 0x0040bac2). A NULL array is returned as-is: the native loads
// the pointer before the visible-count test and only dereferences it inside the
// loop, so a mesh with no visible face never touches it.
// EVIDENCE: zilog.mode23 [PROVEN]
export function meshMode23AttributeArray(mesh, mode) {
  return (Number(mode) | 0) === 2 ? mesh.normals : mesh.rotatedNormals;
}

// One 84-byte block: three 28-byte slots, and per slot
//   +0x00 f32 projected x   raw 32-bit copy of mesh+0x44[v*8+0]
//   +0x04 f32 projected y   raw 32-bit copy of mesh+0x44[v*8+4]
//   +0x08 f32 texture u     f32((attr[v*12+0] + 1.0) * 127.0)
//   +0x0c f32 texture v     f32((attr[v*12+4] + 1.0) * 127.0)
//   +0x10 f32 planar u      raw 32-bit copy of mesh+0x48[v*8+0]
//   +0x14 f32 planar v      raw 32-bit copy of mesh+0x48[v*8+4]
//   +0x18 OUTPUT — the outcode FUN_0040d591 stores from inside the callee. The
//         dispatcher NEVER writes it, so it is poisoned to NaN here: a port
//         that reads it as an input is reading uninitialised stack, and a
//         plausible 0 would hide that where a NaN cannot.
// The four coordinate fields never enter the FPU (MOV/MOV pairs, not FLD/FSTP),
// and attribute component 2 (v*12+8) is never read at all.
// EVIDENCE: zilog.mode23 [PROVEN]
export function meshMode23VertexBlock(mesh, faceIndex, attributes) {
  const projectedXY = mesh.projectedXY;
  const planarUV = mesh.planarUV;
  if (!attributes) {
    throw new Error('zilog.mode23: the selected attribute array is NULL. '
      + 'mesh+0x10 is allocated by FUN_0040b075 (0x0040b09f) and mesh+0x14 by '
      + 'FUN_0040ad6a (0x0040ae38), both on first use; which passes a caller '
      + 'has run is outside this claim');
  }
  if (!planarUV) {
    throw new Error('zilog.mode23: mesh+0x48 is NULL. FUN_0040c615 allocates '
      + 'it at 0x0040c631 and the dispatcher does not check it, so which '
      + 'meshes have planar uv is a caller fact outside this claim');
  }
  const block = new Float32Array(3 * MODE23_SLOT_FLOATS);
  const face = (Number(faceIndex) >>> 0) * 3;
  for (let slot = 0; slot < 3; slot += 1) {
    const vertex = Number(mesh.faces[face + MODE23_SLOT_WINDING[slot]]) >>> 0;
    const coordinate = vertex * 2;
    const attribute = vertex * 3;
    const at = slot * MODE23_SLOT_FLOATS;
    block[at] = projectedXY[coordinate];
    block[at + 1] = projectedXY[coordinate + 1];
    block[at + 2] = mode23TextureCoordinate(attributes[attribute]);
    block[at + 3] = mode23TextureCoordinate(attributes[attribute + 1]);
    block[at + 4] = planarUV[coordinate];
    block[at + 5] = planarUV[coordinate + 1];
    block[at + 6] = NaN;
  }
  return block;
}

// The element loop and the call. The count is mesh+0x2c and a non-positive one
// draws nothing (0x0040bad1/0x0040bad6 JLE to the shared exit); otherwise the
// loop runs exactly that many times over mesh+0x28 with the cursor advancing 4
// bytes per iteration (0x0040bbc5, JNZ back to 0x0040bae2 at 0x0040bbce), and
// each element's face record is mesh+0x1c + faceId*12.
//
// The call is cdecl with the caller cleaning up (POP ECX / POP ECX at
// 0x0040bbcc/0x0040bbcd): FUN_0040db5c(blockPointer, texture), the block pushed
// at 0x0040bbbd and the texture at 0x0040baf0 — so the ARGUMENT ORDER is
// (block, texture) even though the texture is pushed first. The body rejects no
// individual face: the backface test is upstream in FUN_0040b364, and the
// outcode reject (0x0040db97) and the zero-cross degenerate reject
// (0x0040dbb9/0x0040dbc2) are inside the unrecovered callee.
// EVIDENCE: zilog.mode23 [PROVEN]
export function meshMode23RasterCalls(state) {
  const mesh = state.mesh;
  // Prologue order, and it matters: the attribute base and the texture are read
  // once, before the count test; mesh+0x28 and mesh+0x2c are read after
  // FUN_0040b364 has rebuilt them.
  const attributes = meshMode23AttributeArray(mesh, state.mode);
  const texture = state.texture;
  const visibleCount = Number(mesh.visibleCount) | 0;
  if (visibleCount <= 0) return [];
  const visibleFaces = mesh.visibleFaces;
  const calls = [];
  for (let element = 0; element < visibleCount; element += 1) {
    const block = meshMode23VertexBlock(mesh, visibleFaces[element], attributes);
    calls.push({ callee: MODE23_RASTERIZER, args: [block, texture] });
  }
  return calls;
}

// The whole shared body, in the order the machine code runs it. Modes 2 and 3
// both enter here; state.mode is the renderer-state word at +0x1c and selects
// nothing but the attribute array. It returns the raster call list and STOPS
// THERE — see the header above for why substituting a triangle filler would be
// a guess wearing a PROVEN marker.
// EVIDENCE: zilog.mode23 [PROVEN]
export function drawMeshMode2(state) {
  const mesh = state.mesh;
  meshFaceAreas(mesh);        // PUSH/CALL FUN_0040b23b at 0x0040ba99/0x0040ba9b
  meshCullAndDepthSort(mesh); // PUSH/CALL FUN_0040b364 at 0x0040baa0/0x0040baa2
  return meshMode23RasterCalls(state);
}

// ---------------------------------------------------------------------------
// FUN_0040b44b modes 1 AND 0 (body 0x0040bbd9-0x0040bd05, 301 bytes): the third
// record-building path out of the same dispatcher. Section 05 is its only
// resolved call site (0x00402ccb).
//
// TWO MODE VALUES REACH THIS BODY, and render-modes.json lists only one of them.
// The mode is descriptor state read once at 0x0040b457 (MOV EAX,[ESI+0x1c]) and
// the chain tests value 0 with TEST EAX,EAX / JZ at 0x0040b7bd/0x0040b7bf and
// value 1 with CMP EAX,0x1 / JZ at 0x0040b7c5/0x0040b7c8 — both to 0x0040bbd9.
// render-modes.json's dispatch walker matches `CMP EAX,<imm>` only, so the TEST
// edge is invisible to it; extract-mode1-evidence.mjs asserts it instead, and
// MODE1_OBLIGATION.md records the correction under "A correction to
// render-modes.json". The body then RE-READS the mode at 0x0040bbe9
// (CMP dword ptr [ESI+0x1c],0x0) and that read selects NOTHING but the normal
// array: JNZ takes mesh+0x14 (0x0040bbff), fall-through takes mesh+0x10
// (0x0040bbfa) — the same "the value carries a flag the body reads separately"
// shape modes 2 and 3 have.
//
// THE PREREQUISITE PASSES ARE, AGAIN, THE SAME TWO CALLEES, at this body's own
// call sites: PUSH/CALL FUN_0040b23b at 0x0040bbd9/0x0040bbdb and PUSH/CALL
// FUN_0040b364 at 0x0040bbe0/0x0040bbe2, both arity 1 with the mesh. Their
// arithmetic — the signed area into mesh+0x4c, the strictly-negative cull, the
// trunc((z(i0)+z(i2)+z(i1)) * -100.0) key and the UNSTABLE ascending quicksort
// FUN_0040b2bc — is recovered by zilog.mode23 and DEPENDED ON, not re-derived
// here: meshFaceAreas / meshCullAndDepthSort / meshDepthSortAscending above are
// one piece of machine code serving all three bodies. mesh+0x28 and mesh+0x2c
// are rebuilt by the second call, which is why the loop reads them only after.
//
// WHAT IS NOT HERE, and must not be filled in: the drawn result. FUN_0040d5dc
// (0x0040d5dc-0x0040d86e, 659 bytes) and its span filler FUN_0040eeac have NO
// evidence record, and neither does FUN_0040d591's clip rectangle
// (0x0041ffe0/0x0041e7d8 x, 0x0041ffe4/0x0041e7dc y). So this body ends at the
// call boundary and returns the call list: no pixel, no span, no blend, no
// clipping. The dumped screen coordinates span 23.6 to 466.3 against a 320x200
// viewport, so a large fraction of these triangles cross the edge and what
// happens to them lives in the unrecovered callee.
//
// AND THE PAIR AT +0x8/+0xc IS NOT NAMED. It is a MEASURED f32 pair in
// [0.0086, 253.996] per vertex. Reading it as a texture coordinate, a uv, a
// colour or a light term is an inference from that range and from the 256x256
// 32-bit buffer section 05 copies into descriptor+0x14 at 0x00402b44 — it is
// not recovered, so the symbols below say "normal parameter" and nothing more.

// The two float32 constants in the PE .rdata, resolved BY ADDRESS out of the
// image by extract-mode1-evidence.mjs and re-measured by the mode1-evidence
// gate; the mode1-state gate re-asserts them against that JSON.
// FLD float ptr [0x0041d1c8] at 0x0040bc1c and FLD float ptr [0x0041d360] at
// 0x0040bc22 — loaded ONCE BEFORE THE LOOP, not once per face as in modes 2/3,
// resident in ST2/ST1 for every face, dropped by the two FSTP ST0 at
// 0x0040bcc1/0x0040bcc4 before each call and reloaded at 0x0040bce3/0x0040bce9
// after it. (zilog.mode23 independently resolves the same two addresses to the
// same two values; the extractor asserts that agreement.)
// EVIDENCE: zilog.mode1 [PROVEN]
export const MODE1_NORMAL_BIAS = 1;

// EVIDENCE: zilog.mode1 [PROVEN]
export const MODE1_NORMAL_SCALE = 127;

// The two callees, by virtual address, selected by the submode at
// descriptor+0x20. NOTHING is proven about what either draws.
//
//   submode 0 -> FUN_0040d5dc, CALL at 0x0040bcc6, arity 2, caller cleans with
//                two POP ECX at 0x0040bcef/0x0040bcf0.
//   submode 1 -> 0x0040dfa3, CALL at 0x0040bcde, arity 0 (derived from its own,
//                absent, frame reads) — A LONE 0xc3 RET, one byte, verified in
//                the PE: 0x0040dfa2 is FUN_0040db5c's terminating 0xc3 and
//                0x0040dfa4 is a DIFFERENT function starting 0x55 PUSH EBP.
//                Submode 1 therefore builds every record and DRAWS NOTHING.
//                Reading this as an off-by-one for FUN_0040dfa4 — which
//                0x0040b8b6 really does call, from the mode-4 body — would put
//                a second rasteriser into the port that the executable never
//                runs. Two further sites, 0x0040c3df and 0x0040c545, also call
//                0x0040dfa3, so it is not a disassembly artefact.
// EVIDENCE: zilog.mode1 [PROVEN]
export const MODE1_RASTERIZERS = Object.freeze({
  submode0: 0x0040d5dc,
  submode1: 0x0040dfa3,
});

// THE FILL ORDER IS REVERSED, exactly as in modes 2/3 and 4: record 0 <- face
// index 0, record 1 <- face index TWO, record 2 <- face index ONE. Derived from
// the frame offsets the three groups of stores write (EBP-0x58, EBP-0x44,
// EBP-0x30 against the 0x14 stride the CALLEE's own LEA EBX,[EDI+0x14] /
// LEA ESI,[EDI+0x28] at 0x0040d5e9/0x0040d5ec confirm), corroborated by the
// independent zilog.mode23 derivation, and REFUTED-ALTERNATIVE-WISE by the
// runtime dump: the natural order i0,i1,i2 misses 14,416 of 21,624 f32 fields.
// EVIDENCE: zilog.mode1 [PROVEN]
export const MODE1_RECORD_WINDING = Object.freeze([0, 2, 1]);

// Three records of 0x14 bytes = the 60-byte block based at EBP-0x58.
const MODE1_RECORD_FLOATS = 5;

// THE ONLY ARITHMETIC IN THE BODY, and its single float32 boundary.
//
//   parameter = f32((f32(normalComponent) + 1.0) * 127.0)
//
// FADD ST0,ST2 at 0x0040bc54 and FMUL ST1 at 0x0040bc56 (and their five
// siblings) are the ONLY x87 arithmetic here, and BOTH ARE SYMMETRIC — there is
// no FDIVR, no FSUBR and no FPATAN anywhere in 0x0040bbd9-0x0040bd05, so the
// reversed-operand trap does not apply and shared/fp/x87.mjs is deliberately
// not imported. Introducing an asymmetric op here would be inventing one.
//
// The SUM IS NOT ROUNDED: the constants live in the x87 stack across the whole
// loop and the only store is the FSTP dword into the record (0x0040bc58,
// 0x0040bc62, 0x0040bc82, 0x0040bc8c, 0x0040bcac, 0x0040bcb6 — one per stored
// field). The inner Math.fround IS the FLD float ptr of the normal component;
// the outer one IS the FSTP; there must be no third. There is also no
// float-to-int conversion anywhere in this body.
//
// The x87 stack runs at the measured PC = 53-bit double (cw 0x027F, no FLDCW
// in .text — zilog.fpu.cw), so the doubles below ARE this chain's arithmetic.
// That the chain's own two roundings never differ from a single exact rounding
// to float32 is a proof rather than a hope — it is the same expression
// zilog.mode23 recovered at 0x0040bae8/0x0040baf3, and the lattice argument is
// written out above mode23TextureCoordinate. mode1-state re-runs
// both halves of it against THIS function, and the runtime arm re-measures all
// 21,624 f32 fields of a real section-05 frame bit-for-bit.
function mode1NormalParameter(component) {
  return Math.fround(
    (Math.fround(component) + MODE1_NORMAL_BIAS) * MODE1_NORMAL_SCALE,
  );
}

// The normal base, chosen ONCE at 0x0040bbe9 and only after the two preamble
// calls have run. Mode 0 takes mesh+0x10 (the object-space normals FUN_0040b075
// builds), every other value that reaches the body — i.e. 1 — takes mesh+0x14
// (the rotated copy FUN_0040ad6a builds). Both generators are UNKNOWN; only the
// selection is proven. A NULL array is returned as-is: the native loads the
// pointer before the visible-count test and dereferences it only inside the
// loop, so a mesh with no visible face never touches it.
//
// MODE 0 IS NOT ASSUMED DEAD. No resolved call site selects it, but section
// 04's 0x0040292d does not resolve in render-modes.json, so the mesh+0x10
// branch is implemented rather than dropped.
// EVIDENCE: zilog.mode1 [PROVEN]
export function meshMode1NormalArray(mesh, mode) {
  return (Number(mode) | 0) === 0 ? mesh.normals : mesh.rotatedNormals;
}

// One 60-byte block: three 20-byte records, and per record
//   +0x00 f32 projected x   raw 32-bit copy of mesh+0x44[v*8+0]
//   +0x04 f32 projected y   raw 32-bit copy of mesh+0x44[v*8+4]
//   +0x08 f32 parameter u   f32((normal[v*12+0] + 1.0) * 127.0)
//   +0x0c f32 parameter v   f32((normal[v*12+4] + 1.0) * 127.0)
//   +0x10 OUTPUT — the outcode FUN_0040d591 stores from inside the callee
//         (0x0040d5f5, 0x0040d5fe, 0x0040d606). THE DISPATCHER NEVER WRITES IT,
//         so it is poisoned to NaN here: a port that reads it as an input is
//         reading uninitialised stack, and a plausible 0 would hide that where
//         a NaN cannot.
// The two coordinate fields never enter the FPU (MOV dword at 0x0040bc41,
// 0x0040bc4b, 0x0040bc6b, 0x0040bc75, 0x0040bc95, 0x0040bc9f — bit copies, no
// arithmetic and no conversion), and normal component 2 (v*12+8) is never read
// at all. Field roles 0 and 1 are confirmed by FUN_0040d591, which clips on
// [rec] as x (0x0040d5b9) and [rec+0x4] as y (0x0040d597).
// EVIDENCE: zilog.mode1 [PROVEN]
export function meshMode1VertexRecords(mesh, faceIndex, normals) {
  if (!normals) {
    throw new Error('zilog.mode1: the selected normal array is NULL. '
      + 'mesh+0x10 is built by FUN_0040b075 and mesh+0x14 by FUN_0040ad6a, '
      + 'both outside this claim; which pass a caller has run is a caller fact');
  }
  const projectedXY = mesh.projectedXY;
  const records = new Float32Array(3 * MODE1_RECORD_FLOATS);
  const face = (Number(faceIndex) >>> 0) * 3;
  for (let record = 0; record < 3; record += 1) {
    const vertex = Number(mesh.faces[face + MODE1_RECORD_WINDING[record]]) >>> 0;
    const coordinate = vertex * 2;
    const normal = vertex * 3;
    const at = record * MODE1_RECORD_FLOATS;
    records[at] = projectedXY[coordinate];
    records[at + 1] = projectedXY[coordinate + 1];
    records[at + 2] = mode1NormalParameter(normals[normal]);
    records[at + 3] = mode1NormalParameter(normals[normal + 1]);
    records[at + 4] = NaN;
  }
  return records;
}

// The element loop and the submode dispatch.
//
// REJECTION 1: the count is mesh+0x2c and a non-positive one returns having
// written no record at all (TEST EAX,EAX at 0x0040bc11, JLE 0x0040bd01 at
// 0x0040bc16) — but only AFTER the two preamble calls, which is why
// drawMeshMode1 runs them unconditionally.
//
// Otherwise the loop runs exactly mesh+0x2c times over mesh+0x28, the cursor
// advancing 4 bytes per iteration (ADD ESI,0x4 at 0x0040bcf1) under DEC/JNZ
// (0x0040bcf4/0x0040bcf7), and each element's face record is
// mesh+0x1c + faceId*12 — three int32 vertex indices. The runtime dump measures
// 1802 rasteriser calls for 1802 visible faces.
//
// REJECTION 2, per iteration: the submode is compared to 0 (CMP dword ptr
// [EBP+0x8],0x0 at 0x0040bc32) and to 1 (CMP at 0x0040bcd1), and ANY OTHER
// VALUE falls through the JNZ at 0x0040bcf1 having built every record and
// issued NO CALL. The test is loop-invariant but re-evaluated every iteration,
// and the records are built BEFORE it, so a submode of 5 still dereferences the
// normal array — which is why the branch below builds first and dispatches
// after.
//
// REJECTION 3: submode 1's callee is a lone RET, so it draws nothing either.
// The call is still emitted, with arity 0, because the executable makes it.
//
// THE CALL, cdecl: FUN_0040d5dc(&record0, descriptor+0x14). Argument 1 is the
// record base (LEA EAX,[EBP-0x58] / PUSH EAX at 0x0040bcc3), argument 2 is
// descriptor+0x14 forwarded VERBATIM (PUSH dword ptr [EBP-0x14] at 0x0040bcbb).
// Both the mode and descriptor+0x14 are read from the descriptor once — the
// per-face PUSH reads a frame slot, not the descriptor — and so is the submode,
// which the CMP reads out of EBP+0x8.
// EVIDENCE: zilog.mode1 [PROVEN]
export function meshMode1RasterCalls(descriptor) {
  const mesh = descriptor.mesh;
  // Prologue order, and it matters: the normal base is chosen at 0x0040bbe9,
  // before the visible-count test at 0x0040bc11; mesh+0x28 and mesh+0x2c are
  // read after FUN_0040b364 has rebuilt them.
  const normals = meshMode1NormalArray(mesh, descriptor.mode);
  const rasterArg = descriptor.rasterArg;
  const submode = Number(descriptor.submode) | 0;
  const visibleCount = Number(mesh.visibleCount) | 0;
  if (visibleCount <= 0) return [];
  const visibleFaces = mesh.visibleFaces;
  const calls = [];
  for (let element = 0; element < visibleCount; element += 1) {
    const records = meshMode1VertexRecords(mesh, visibleFaces[element], normals);
    if (submode === 0) {
      calls.push({ callee: MODE1_RASTERIZERS.submode0, args: [records, rasterArg] });
    } else if (submode === 1) {
      calls.push({ callee: MODE1_RASTERIZERS.submode1, args: [] });
    }
    // else: every record is built and NO call is issued (JNZ 0x0040bcf1).
  }
  return calls;
}

// The whole body, in the order the machine code runs it. Modes 0 and 1 both
// enter here; descriptor.mode is the descriptor word at +0x1c and selects
// nothing but the normal array. It returns the raster call list and STOPS
// THERE — see the header above for why substituting a triangle filler would be
// a guess wearing a PROVEN marker.
// EVIDENCE: zilog.mode1 [PROVEN]
export function drawMeshMode1(descriptor) {
  const mesh = descriptor.mesh;
  meshFaceAreas(mesh);        // PUSH/CALL FUN_0040b23b at 0x0040bbd9/0x0040bbdb
  meshCullAndDepthSort(mesh); // PUSH/CALL FUN_0040b364 at 0x0040bbe0/0x0040bbe2
  return meshMode1RasterCalls(descriptor);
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
  const pointSprites = drawMeshMode9(
    rgba, width, height, projected, colourMapRgba, revealedPoints,
  );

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

// ---------------------------------------------------------------------------
// The line primitive: FUN_00413d11 (clipped) tail-jumping into FUN_00413fdb.
//
// Coordinates are 16.16 fixed point — callers scale by 65536.0 ([0x0041d238])
// before _ftol. The intensity argument is a PAIR: the low byte is the intensity
// at endpoint 1 and the high byte at endpoint 2, and the line is a gradient
// between them.
//
// Every step writes TWO adjacent pixels with complementary sub-pixel weights.
// That is why the clip rectangle is inset one pixel from the 320x200 screen:
// the companion pixel at +1 row (x-major) or +1 column (y-major) must stay in
// bounds without a per-pixel test.
// EVIDENCE: zilog.line-primitive [PROVEN]
export const NATIVE_LINE_CLIP = Object.freeze({
  xMin: 1 * 65536, xMax: 318 * 65536, yMin: 1 * 65536, yMax: 198 * 65536,
});

// The 64 KB table at [0x0041f1a4] is generated by FUN_00404cc0 and is exactly
// table[a][b] = 255 - (((255-a)*(255-b)) >> 8). Indexed with complements it is a
// multiply; indexed directly it is a screen blend. Both are arithmetic here.
const screenBlend = (source, destination) =>
  255 - (((255 - source) * (255 - destination)) >> 8);

// A 64-bit IMUL followed by SHRD 16 is an arithmetic shift of the full product,
// which floors toward negative infinity rather than truncating toward zero.
const mulShift16 = (a, b) => Math.floor((a * b) / 65536);

function blendNativePixel(target, at, intensity, weight) {
  const modulated = (weight * intensity) >> 8;
  target[at] = screenBlend(modulated, target[at]);
  target[at + 1] = screenBlend(modulated, target[at + 1]);
  target[at + 2] = screenBlend(modulated, target[at + 2]);
}

// FUN_00413fdb. Coordinates 16.16, already clipped. Draws nothing for a
// zero-length line.
//
// This is the GRADIENT sibling of the scalar drawNativeLine above (FUN_00413920
// -> 0x00413cf5). The binary carries both: same clip rectangle, same blend
// table, same Wu stepping, but this one takes an intensity PAIR and interpolates
// between the endpoints, where the scalar one stores a single value into
// 0x0041e9f4 and never swaps it. Section 01's mode 5 uses the scalar form;
// section 06 and dispatch modes 6 and 8 use this one.
// EVIDENCE: zilog.line-primitive [PROVEN]
export function drawNativeGradientLine(target, x1, y1, x2, y2, intensityPair, width = 320) {
  let intensityA = (intensityPair & 0xff) * 65536;
  let intensityB = ((intensityPair >> 8) & 0xff) * 65536;
  if ((intensityPair & 0xffff) === 0) return;

  let ax = x1, ay = y1, bx = x2, by = y2;
  let deltaMajor = bx - ax, deltaMinor = by - ay;
  const absX = Math.abs(deltaMajor), absY = Math.abs(deltaMinor);
  if (absX === 0 && absY === 0) return;

  // |dx| > |dy| keeps x as the major axis; otherwise the roles swap wholesale.
  const xMajor = absX > absY;
  if (!xMajor) {
    [ax, ay] = [ay, ax];
    [bx, by] = [by, bx];
    [deltaMajor, deltaMinor] = [deltaMinor, deltaMajor];
  }
  // Sort along the major axis, carrying the endpoint intensities with it.
  if (ax > bx) {
    [ax, bx] = [bx, ax];
    [ay, by] = [by, ay];
    [intensityA, intensityB] = [intensityB, intensityA];
    deltaMajor = -deltaMajor;
    deltaMinor = -deltaMinor;
  }
  const intensityStep = Math.trunc((intensityB - intensityA) * 65536 / deltaMajor);
  const minorSlope = Math.trunc(deltaMinor * 65536 / deltaMajor);

  // Start at the nearest whole major coordinate and carry the minor axis to it.
  const startFixed = (ax + 0x8000) & ~0xffff;
  let minor = mulShift16(startFixed - ax, minorSlope) + ay;
  let intensity = intensityA;
  const majorStart = startFixed >> 16;
  const majorEnd = (bx + 0x8000) >> 16;

  for (let major = majorStart; major < majorEnd; major += 1) {
    const minorWhole = minor >> 16;
    const fraction = minor & 0xffff;
    const level = (intensity >> 16) & 0xff;
    const at = xMajor
      ? ((minorWhole * width) + major) * 4
      : ((major * width) + minorWhole) * 4;
    const companion = xMajor ? at + width * 4 : at + 4;
    blendNativePixel(target, at, level, (0xffff - fraction) >> 8);
    blendNativePixel(target, companion, level, fraction >> 8);
    intensity += intensityStep;
    minor += minorSlope;
  }
}

// FUN_00413d11. Clips parametrically against the rectangle, interpolating the
// surviving coordinate AND the endpoint intensities, then draws. A min-bound
// clip moves endpoint 1, a max-bound clip endpoint 2.
// EVIDENCE: zilog.line-primitive [PROVEN]
export function drawNativeClippedGradientLine(
  target, x1, y1, x2, y2, intensityPair, clip = NATIVE_LINE_CLIP, width = 320,
) {
  if ((intensityPair & 0xffff) === 0) return;
  let ax = x1, ay = y1, bx = x2, by = y2;
  let intensityA = intensityPair & 0xff;
  let intensityB = (intensityPair >> 8) & 0xff;

  const lerp = (from, to, t) => mulShift16(from, 0x10000 - t) + mulShift16(to, t);

  // Each stage: sort on the axis, then clip whichever end is outside.
  for (const axis of ['x', 'y']) {
    if (axis === 'x' ? ax > bx : ay > by) {
      [ax, bx] = [bx, ax]; [ay, by] = [by, ay];
      [intensityA, intensityB] = [intensityB, intensityA];
    }
    const [lo, hi] = axis === 'x' ? [clip.xMin, clip.xMax] : [clip.yMin, clip.yMax];
    const a = axis === 'x' ? ax : ay;
    const b = axis === 'x' ? bx : by;
    if (a < lo && b > lo) {
      const t = Math.trunc((lo - a) * 65536 / (b - a));
      if (axis === 'x') { ay = lerp(ay, by, t); ax = lo; } else { ax = lerp(ax, bx, t); ay = lo; }
      intensityA = lerp(intensityA * 65536, intensityB * 65536, t) >> 16;
    }
    if (b > hi && a <= hi) {
      const t = Math.trunc((hi - a) * 65536 / (b - a));
      if (axis === 'x') { by = lerp(ay, by, t); bx = hi; } else { bx = lerp(ax, bx, t); by = hi; }
      intensityB = lerp(intensityA * 65536, intensityB * 65536, t) >> 16;
    }
  }
  // Both endpoints must survive; the original rejects the line outright.
  if (ax < clip.xMin || ax > clip.xMax || ay < clip.yMin || ay > clip.yMax) return;
  if (bx < clip.xMin || bx > clip.xMax || by < clip.yMin || by > clip.yMax) return;
  drawNativeGradientLine(target, ax, ay, bx, by, (intensityB << 8) | intensityA, width);
}

// FUN_0040d0f3. The projected mesh's screen-space bounding box, clamped to the
// viewport. Note the original keeps min y in ST0 across the whole loop while the
// other three bounds round-trip through 32-bit memory.
// EVIDENCE: zilog.section06.bounds [PROVEN]
export function projectedBounds(projected, stride = 3) {
  let minX = projected[0], maxX = projected[0];
  let minY = projected[1], maxY = projected[1];
  for (let at = 0; at < projected.length; at += stride) {
    const x = projected[at], y = projected[at + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return {
    minX: minX < 0 ? 0 : minX,
    maxX: maxX > 319 ? 319 : maxX,
    minY: minY < 0 ? 0 : minY,
    maxY: maxY > 199 ? 199 : maxY,
  };
}

// ---------------------------------------------------------------------------
// FUN_004106f2 — the additive picture composite, 0x004106f2-0x00410856.
//
// Two arguments, cdecl, DESTINATION FIRST: EDI = [EBP+0x8] at 0x004106f7 is the
// destination, ESI = [EBP+0xc] at 0x004106fa is the picture record. All three
// call sites push framebuffer A's base from [0x0041f1c4] (allocated 0x3e800 =
// 320*200*4 at 0x0040176a/0x0040176f). THERE IS NO PLACEMENT ARGUMENT — no x,
// no y, no offset. The picture's position lives inside its own run stream.
//
// The blend is an unsigned 8-bit SATURATING ADD on three channels, clamped at
// exactly 255 by the carry flag: ADD, then JNC over a MOV reg,0xff, at all
// twelve add sites. Never a wrap, never a shift, never >>8.
//
// The fourth byte is the fact a port gets wrong. The two 8-bit bodies seed EAX
// from the DESTINATION (MOV EAX,dword ptr [EDI]) so lane +3 SURVIVES; the two
// 32bpp bodies seed it from the SOURCE (MOV EAX,dword ptr [ESI]) so lane +3 is
// REPLACED by the source's fourth byte. Lane index is the byte position inside
// the little-endian destination dword; lane 0 is the lowest address.
//
// There is no clipping, no viewport bound, no colour key and no zero-source
// skip. That is asserted by instruction census — six memory writes and seven
// comparisons in the whole function — not by reading. The sibling font blitter
// FUN_00410605 DOES key on a zero source byte at 0x00410667, which is exactly
// the instruction this function does not contain. Integer only: zero F*
// instructions in the range, so there is no f32 store boundary and no x87
// operand-order question anywhere in this unit.
//
// Derived and gated by work/re/extract-overlay-evidence.mjs.
//
// WHAT IS DELIBERATELY ABSENT, and under whose record:
// * No x, y, offset or clip rectangle. zilog.overlay [PROVEN] proves there is no
//   placement argument and no clipping instruction; inventing either would be a
//   fact this claim does not carry.
// * No colour key and no zero-source skip. The sibling font blitter
//   FUN_00410605 keys on a zero source byte at 0x00410667 and is a different
//   routine with no record of its own.
// * No section-05 path. Section 05 does not call FUN_004106f2 — 0x00402de5 calls
//   FUN_004109ba, the absolute-difference composite, which has NO evidence
//   record at all, so nothing for it is written here.
// * No aph1-4 stream builder: see SECTION09_OVERLAY_ASSETS below.
// * Nothing schedules these into the show. Wiring a section root to call the
//   composite is that section's unit, not this one.
const OVERLAY_HEADER_BYTES = 22;              // payload at +0x16
const OVERLAY_DESTINATION_WIDTH = 320;        // MOV EAX,0x140, 0x00410713 / 0x0041076a
const OVERLAY_DESTINATION_PIXEL_BYTES = 4;    // SHL EAX,0x2 / SHL ECX,0x2

function overlayBytes(value, name) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  throw new TypeError(`${name}: expected a byte view`);
}

// DEC ECX / JNZ makes every per-pixel loop a do-while, so a zero-length literal
// run iterates 2^32 times in the original and a zero-width or zero-height dense
// record does the same. The loader never emits one (a literal run is opened only
// after a non-zero pixel is found). Reproducing the hang is useless and quietly
// turning it into a no-op would disagree with the executable, so the port stops
// and says which hazard it hit.
function overlayHazard(what, site) {
  throw new RangeError(`overlay: ${what} (${site}) — the original loops 2^32 times here`);
}

// The port's only addition to the function: the original walks off the end of a
// 256,000-byte framebuffer without a test, and a typed array would swallow that
// silently. Nothing in the committed assets reaches it.
function overlayBound(cursor, limit, what, site) {
  if (cursor > limit) {
    throw new RangeError(`overlay: ${what} ran past ${limit} bytes (${site}) — the original has no bound here`);
  }
}

// EVIDENCE: zilog.overlay [PROVEN]
export function overlayBodyOf(record) {
  const bytes = overlayBytes(record, 'record');
  // 0x004106fd CMP byte ptr [ESI + 0xd],0x1 / 0x00410701 JZ 0x004107b4. This is
  // an EQUALITY, not a bit mask: a flags byte of 3 or 5 takes the DENSE path
  // even though bit 0 is set, while the loader at 0x00409fb7 masks bit 0 of the
  // same byte. Every committed record makes the two readings agree and the
  // extractor asserts that agreement per asset.
  const sparse = bytes[0x0d] === 1;
  // 0x00410707 (dense root) and 0x004107b4 (sparse root), the same bpp test.
  const bpp32 = bytes[0x0c] === 0x20;
  if (sparse) return bpp32 ? 'sparse32' : 'sparse8';
  return bpp32 ? 'dense32' : 'dense8';
}

// One saturating channel add: ADD then JNC over MOV reg,0xff.
const overlaySaturate = (a, b) => (a + b > 255 ? 255 : a + b);

// The original returns nothing (POPAD / LEAVE / RET at 0x00410853). The tally
// this returns is PORT BOOKKEEPING, not a recovered output: it is the two
// cursors and the run census the test measures the walk by, because counting
// pixels is how a micro-oracle sees a stride or a terminator go wrong without a
// framebuffer. Nothing in the show reads it.
// EVIDENCE: zilog.overlay [PROVEN]
export function drawNativeOverlay(destination, record) {
  const target = overlayBytes(destination, 'destination');
  const bytes = overlayBytes(record, 'record');
  const body = overlayBodyOf(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const limit = target.length;

  let source = OVERLAY_HEADER_BYTES;
  let at = 0;
  let composited = 0;
  let skipped = 0;
  let runs = 0;

  if (body === 'sparse8' || body === 'sparse32') {
    const sparse32 = body === 'sparse32';
    // 0x004107ba / 0x0041080a. No width, no height, no row structure: skips are
    // linear across the whole destination and may cross any number of rows.
    for (;;) {
      // 0x004107bd / 0x0041080d MOV ECX,dword ptr [ESI]. The header is read
      // BEFORE the cursor moves.
      overlayBound(source + 4, bytes.length, 'the run header', '0x004107bd / 0x0041080d');
      const run = view.getInt32(source, true);
      // 0x004107bf / 0x0041080f CMP ECX,-0x1, tested BEFORE the sign bit at
      // 0x004107c7 / 0x00410817, so 0xffffffff ends the stream and is never
      // read as a literal run of 0x7fffffff. The JZ at 0x004107c2 / 0x00410812
      // leaves the function with ESI still ON the terminator: the ADD ESI,0x4
      // at 0x004107c4 / 0x00410814 is only reached by a run that is not -1.
      // sourceBytesConsumed therefore names the terminator's own offset, the
      // same value ESI holds at 0x00410853, and a well-formed record has
      // sourceBytesConsumed + 4 === record.length.
      if (run === -1) break;
      source += 4;
      runs += 1;
      if ((run & 0x80000000) === 0) {
        // 0x004107cf / 0x0041081f SHL ECX,0x2 then 0x004107d2 / 0x00410822
        // ADD EDI,ECX — a skip advances count * 4 BYTES, because the
        // destination is 32bpp whatever the source element size is.
        at += run * OVERLAY_DESTINATION_PIXEL_BYTES;
        skipped += run;
        overlayBound(at, limit, 'a skip run', '0x004107d2 / 0x00410822');
        continue;
      }
      // 0x004107d6 / 0x00410826 AND ECX,0x7fffffff.
      let remaining = run & 0x7fffffff;
      // DEC ECX / JNZ at 0x00410803 / 0x0041084e closes the loop, so this is a
      // do-while and a zero here is 2^32 iterations, not a no-op.
      if (remaining === 0) overlayHazard('a zero-length literal run', '0x00410803 / 0x0041084e');
      do {
        overlayBound(at + 4, limit, 'a literal run', '0x004107fb / 0x00410848');
        if (sparse32) {
          // 0x004107dc MOV EAX,dword ptr [ESI]: seeded from the SOURCE, so lane
          // +3 is the source's fourth byte.
          overlayBound(source + 4, bytes.length, 'a 32bpp literal element', '0x004107dc');
          target[at] = overlaySaturate(bytes[source], target[at]);
          target[at + 1] = overlaySaturate(bytes[source + 1], target[at + 1]);
          target[at + 2] = overlaySaturate(bytes[source + 2], target[at + 2]);
          target[at + 3] = bytes[source + 3];
          source += 4;
        } else {
          // 0x0041082c MOV EAX,dword ptr [EDI]: seeded from the DESTINATION, so
          // lane +3 is preserved. The one source BYTE (0x0041082e
          // MOV BL,byte ptr [ESI]) is added to all three channels; INC ESI at
          // 0x0041084a advances the source by 1.
          overlayBound(source + 1, bytes.length, 'an 8-bit literal element', '0x0041082e');
          const s = bytes[source];
          target[at] = overlaySaturate(target[at], s);
          target[at + 1] = overlaySaturate(target[at + 1], s);
          target[at + 2] = overlaySaturate(target[at + 2], s);
          source += 1;
        }
        at += OVERLAY_DESTINATION_PIXEL_BYTES;
        composited += 1;
        remaining -= 1;
      } while (remaining !== 0);
    }
    return {
      body,
      pixelsComposited: composited,
      pixelsSkipped: skipped,
      runs,
      sourceBytesConsumed: source,
      destinationBytesAdvanced: at,
    };
  }

  // The dense bodies, 0x0041070d (32bpp) and 0x00410764 (8-bit). No committed
  // asset reaches them; they are implemented because they are part of the
  // function, and the claim does not assert they are ever entered.
  const dense32 = body === 'dense32';
  const width = view.getUint32(0x04, true);    // MOV EBP,dword ptr [ESI + 0x4]
  const height = view.getUint32(0x08, true);   // MOV EDX,dword ptr [ESI + 0x8]
  // The column loop closes on DEC ECX / JNZ at 0x0041074e / 0x004107a0 and the
  // row loop on DEC EDX / JNZ at 0x00410757 / 0x004107a9: both are do-whiles,
  // so a zero is 2^32 iterations in the original, not an empty picture.
  if (width === 0) overlayHazard('a zero-width dense record', '0x0041074e / 0x004107a0');
  if (height === 0) overlayHazard('a zero-height dense record', '0x00410757 / 0x004107a9');
  // (320 - width) * 4 BYTES, written into the imm32 of the body's own
  // ADD EDI,0x11111111 at 0x00410751/0x00410753 and 0x004107a3/0x004107a5.
  // A width above 320 makes this negative and nothing rejects it.
  const rowAdvance = (OVERLAY_DESTINATION_WIDTH - width) * OVERLAY_DESTINATION_PIXEL_BYTES;
  let row = height;
  do {
    let column = width;
    do {
      overlayBound(at + 4, limit, 'a dense row', '0x00410746 / 0x0041079a');
      if (dense32) {
        // 0x00410727 MOV EAX,dword ptr [ESI]: seeded from the SOURCE.
        overlayBound(source + 4, bytes.length, 'a dense 32bpp element', '0x00410727');
        target[at] = overlaySaturate(bytes[source], target[at]);
        target[at + 1] = overlaySaturate(bytes[source + 1], target[at + 1]);
        target[at + 2] = overlaySaturate(bytes[source + 2], target[at + 2]);
        target[at + 3] = bytes[source + 3];
        source += 4;
      } else {
        // 0x0041077e MOV EAX,dword ptr [EDI]: seeded from the DESTINATION, and
        // 0x00410780 MOV BL,byte ptr [ESI] is the one source byte.
        overlayBound(source + 1, bytes.length, 'a dense 8-bit element', '0x00410780');
        const s = bytes[source];
        target[at] = overlaySaturate(target[at], s);
        target[at + 1] = overlaySaturate(target[at + 1], s);
        target[at + 2] = overlaySaturate(target[at + 2], s);
        source += 1;
      }
      at += OVERLAY_DESTINATION_PIXEL_BYTES;
      composited += 1;
      column -= 1;
    } while (column !== 0);
    at += rowAdvance;
    row -= 1;
  } while (row !== 0);

  return {
    body,
    pixelsComposited: composited,
    pixelsSkipped: skipped,
    runs,
    sourceBytesConsumed: source,
    destinationBytesAdvanced: at,
  };
}

// The three call sites, and only the arithmetic each one performs. Which asset
// a slot index names is the gated zilog.assets.slots map (this claim dependsOn
// it), so the tables below are re-measured against it by overlay.test.mjs
// rather than transcribed here.
//
// The clock these read is FUN_004010a0: effectRow = order * 64 + row
// (0x004010f0 SHL EDX,0x6 / 0x004010f9 / 0x004010fe) and
// cue = synchros[order * 100 + row] (0x0040110a / 0x0040111b / 0x00401126).
// Both are absolute (G), not section-local; sync.js publishes them.

// Section 03, 0x00402551: one fixed slot, drawn when the cue is exactly 1
// (0x0040253d CMP EAX,0x1 / 0x00402540 JNZ). Frame offset 0x0000014c.
// EVIDENCE: zilog.overlay [PROVEN]
export const SECTION03_OVERLAY_ASSET = 'smalpics/jp09.gfx';

// EVIDENCE: zilog.overlay [PROVEN]
export function section03OverlayDraws(cue) {
  return cue === 1;
}

// Section 04, 0x00402982. The GATE is the low nibble (0x00402965 TEST AL,0xf /
// 0x0040296f JZ) but the INDEX is only the low three bits (0x00402971
// AND EAX,0x7), so cue 17 and cue 18 draw the same pictures as 1 and 2. The
// table is ESP-normalised frame offset 0x170 + index * 4, and all eight entries
// — including the two no cue reaches — are the assets that map owns at those
// offsets, re-measured by overlay.test.mjs and not transcribed from a listing.
// EVIDENCE: zilog.overlay [PROVEN]
export const SECTION04_OVERLAY_ASSETS = Object.freeze([
  'smalpics/jp01.gfx', 'smalpics/jp02.gfx', 'smalpics/jp03.gfx', 'smalpics/jp05.gfx',
  'smalpics/jp08.gfx', 'smalpics/jp10.gfx', 'smalpics/jp11.gfx', 'smalpics/jp13.gfx',
]);

// Returns -1 when the composite is skipped. Indices 0 and 7 need a cue of 8 or
// of 7/15, none of which occurs in other/synchros over orders 19-23, so the
// pictures actually reachable there are jp02, jp03, jp05, jp08, jp10 and jp11 —
// NOT the jp01/02/03/05 inventory PIPELINE.md lists.
// EVIDENCE: zilog.overlay [PROVEN]
export function section04OverlaySlotIndex(cue) {
  if ((cue & 0xf) === 0) return -1;
  return cue & 7;
}

// Section 09, 0x00403ec9: a four-row window on the ABSOLUTE effect row
// (0x00403ea3 CMP EAX,0xac5 / 0x00403eaa CMP EAX,0xac8), indexed by the tracker
// row (0x00403ebc DEC ECX / 0x00403ebd AND ECX,0x3). Frame offset 0x160 +
// index * 4. It runs in BOTH section-09 branches: 0x00403e3c jumps into the
// join at 0x00403e9e, so it is not conditional on the visual branch.
//
// NAMING the picture is all this claim can do for section 09. aph1-4 are raw
// 24bpp on disk and the sparse32 stream the composite consumes is BUILT at run
// time by FUN_00409e04's expander and zero-dword-key encoder, which zilog.overlay
// does NOT claim (its own `unresolved[0]`). There is deliberately no decoder for
// them here: section 09 cannot be rendered from zilog.overlay [PROVEN] alone,
// and the next probe is work/oracle/dump-overlay.sh.
// EVIDENCE: zilog.overlay [PROVEN]
export const SECTION09_OVERLAY_ASSETS = Object.freeze([
  'smalpics/aph1.gfx', 'smalpics/aph2.gfx', 'smalpics/aph3.gfx', 'smalpics/aph4.gfx',
]);

// EVIDENCE: zilog.overlay [PROVEN]
export function section09OverlaySlotIndex(effectRow, trackerRow) {
  if (effectRow < 0xac5 || effectRow > 0xac8) return -1;
  return (trackerRow - 1) & 3;
}

// ---------------------------------------------------------------------------
// FUN_004114b4 — the cue-0x10 rectangle of Sections 04 and 05
// (0x004114b4-0x004115b9, 262 bytes). Derived and gated by
// work/re/extract-rect-evidence.mjs; measured against the runtime dump under
// work/re/runtime/rect/.
//
// IT IS NOT A FILL, AN INVERSION OR A DARKEN, AND ARGUMENT 6 IS NOT A COLOUR.
// It is a 3x3 colour-matrix pass over the image already in the rectangle, and
// argument 6 is a pointer to 9,216 bytes of generated int32 columns. Every
// other rectangle primitive in this production takes a colour or an intensity
// pair; a filled rectangle in roughly the right place would score well against
// a compressed capture while being the wrong effect entirely.
//
// The whole routine is integer. Nine table loads, two 32-bit ADDs per output
// byte, one UNSIGNED SHR EAX,0x18 (0x00411550), one ADD EAX,0x70 (0x00411553)
// and one byte store, per channel. No floating point, no clamping of the
// result, no clipping, and no rejection test of any kind.
//
// WHAT IS DELIBERATELY ABSENT, and under whose record:
// * No rejection of an empty or inverted rectangle, and no early return.
//   zilog.rect [PROVEN] pins both loops as do-while (DEC ESI / JNZ at
//   0x00411598, DEC dword ptr [0x0041e800] / JNZ at 0x004115aa), so a
//   non-positive span wraps its counter and runs 2^32 iterations. The port
//   refuses the call instead of inventing the no-op the executable lacks, the
//   same way drawNativeOverlay refuses its zero-length run.
// * No normalisation of the clamps. y1 is clamped DOWN to 319 — the X maximum,
//   on the Y axis — and neither x2 nor y1 is guarded on the side that could
//   matter. zilog.rect [PROVEN] records that as measured behaviour and
//   explicitly does NOT claim any clamp is unreachable, so nothing here treats
//   the asymmetry as a bug.
// * No closed form. out[c] = c - 0.94*luma + 112 describes the nine
//   coefficients to a few times 1e-7 and does NOT reproduce the 236 of 2,304
//   entries whose product exceeds 2^31 and is kept modulo 2^32 — which is
//   exactly where the effect is most visible. The table is built.
// * No blend, and no dependency on zilog.line-primitive. This routine calls
//   neither FUN_00413d11 nor FUN_00413fdb and never reads the 0x0041f1a4
//   screen-blend table.
// * No section dispatcher. Sections 04 and 05 are unrecovered; nothing here
//   schedules the rectangle, and in particular nothing tests `order < 23` —
//   zilog.rect [PROVEN] measured one Section 04 call at order 23 (frame 406,
//   row 1) because the section loop tests the order sampled on the PREVIOUS
//   frame, so a strict window would drop that frame.
// * No persistent table global. The pointer lives in root frame slot 52, which
//   Section 06 overwrites at 0x0040316e; it is the table only during Sections
//   04 and 05, so the caller passes it in.
// * Nothing about what the rectangle looks like in the reference capture. The
//   sections underneath it are unrecovered, so a fidelity comparison of this
//   unit can only mean "no worse", never "right".

// The destination is addressed as BYTES, so any byte view of the framebuffer
// is accepted and none of it is interpreted as anything but lanes 0..3.
function nativeRectBytes(value, name) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  throw new TypeError(`${name}: expected a byte view`);
}

const NATIVE_RECT_PITCH_BYTES = 0x500;        // ADD EDI,0x500 at 0x004115a4
const NATIVE_RECT_PIXEL_BYTES = 4;            // SHL EAX,0x2 at 0x00411516
const NATIVE_RECT_TABLE_ENTRIES = 9 * 256;    // PUSH 0x2400 at 0x004013c5

// The nine doubles FUN_00404d20 reads at 0x0041d3b0 - 8*k, k = 0..8, in the
// order the columns are built (0x00404d4c ... 0x00404dd6). Pinned by
// rect-evidence.json `table.columns`, cross-read against pipeline-evidence.json
// by the extractor, and re-measured bit-exact against the runtime dump of the
// table the CALL SITE ITSELF passed (rect.test.mjs, 2,304 entries).
// EVIDENCE: zilog.rect [PROVEN]
export const NATIVE_RECT_COEFFICIENTS = Object.freeze([
  12074352.21875,
  -9232767.931649923,
  -1793008.1040375829,
  -4702860.262276858,
  7544556.100040913,
  -1793119.9192190543,
  -4702985.504357517,
  -9232589.151892483,
  14984150.6640625,
]);

// column[k][i] = int32(trunc(i * c_k)). The conversion is MSVCRT _ftol
// (0x00407036 = JMP dword ptr [0x0041d034], named by the import descriptors):
// TRUNCATE TOWARD ZERO, then keep the low 32 bits. Both halves of that are
// load-bearing and both were measured rather than read off the CRT contract:
// flooring disagrees with the dumped table in 1,530 of 2,304 entries and
// saturating disagrees in exactly the 236 entries above 2^31. The x87
// precision-control setting cannot change any entry — for all 2,304 the exact
// dyadic product and the double-rounded product truncate to the same integer —
// so a plain double multiply reproduces the column exactly.
// EVIDENCE: zilog.rect [PROVEN]
export function buildNativeRectTable() {
  const table = new Int32Array(NATIVE_RECT_TABLE_ENTRIES);
  for (let column = 0; column < 9; column += 1) {
    const coefficient = NATIVE_RECT_COEFFICIENTS[column];
    for (let index = 0; index < 256; index += 1) {
      table[column * 256 + index] = Math.trunc(index * coefficient) | 0;
    }
  }
  return table;
}

// Which column feeds which (output byte, input byte) slot, derived at
// 0x0041153e..0x00411584 from the displacements the body indexes with and
// paired against the columns FUN_00404d20 builds — a column built but never
// read, or read but never built, is a failure in the extractor. Row c is
// output byte c; its three terms are always read in (blue, green, red) order,
// which is memory-byte order 0, 1, 2.
// EVIDENCE: zilog.rect [PROVEN]
export const NATIVE_RECT_COLUMNS = Object.freeze([
  Object.freeze([0, 1, 2]),
  Object.freeze([3, 4, 5]),
  Object.freeze([6, 7, 8]),
]);

// ADD EAX,0x70 at 0x00411553, 0x00411570 and 0x0041158e — after the shift, so
// it is not a table term, and the byte store is what keeps it modulo 256.
// EVIDENCE: zilog.rect [PROVEN]
export const NATIVE_RECT_BIAS = 0x70;

// The four clamps and the two spans, 0x004114ce-0x00411506, in the order the
// routine applies them: CLAMPED FIRST, so the spans are of the clamped
// rectangle. The asymmetry is the artifact's:
//   x1 = max(x1, 0)     0x004114ce CMP EAX,0x0   / JGE / MOV EAX,0x0
//   y1 = min(y1, 319)   0x004114d8 CMP EBX,0x13f / JLE / MOV EBX,0x13f
//   x2 = max(x2, 0)     0x004114e5 CMP ECX,0x0   / JGE / MOV ECX,0x0
//   y2 = min(y2, 199)   0x004114ef CMP EDX,0xc7  / JLE / MOV EDX,0xc7
// y1 is guarded against the X maximum, x2 is only ever raised to 0 and y1 is
// never raised at all. Spans are HALF-OPEN: columns x1..x2-1, rows y1..y2-1.
// EVIDENCE: zilog.rect [PROVEN]
export function nativeRectSpans(x1, y1, x2, y2) {
  const left = Math.max(x1, 0);
  const top = Math.min(y1, 319);
  const right = Math.max(x2, 0);
  const bottom = Math.min(y2, 199);
  return {
    x1: left,
    y1: top,
    x2: right,
    y2: bottom,
    columns: right - left,   // SUB ECX,EAX at 0x004114fc
    rows: bottom - top,      // SUB EDX,EBX at 0x00411504
  };
}

// applyNativeRect(dest, x1, y1, x2, y2, table) — cdecl, six dword arguments in
// this order (EBP+0x8/0xc/0x10/0x14/0x18/0x1c at 0x004114b9..0x004114c8).
//
// `dest` is the 320x200x4 primary framebuffer IN NATIVE MEMORY ORDER: the
// pixel is little-endian 0x00RRGGBB, so byte 0 is blue, byte 1 green, byte 2
// red and byte 3 padding that is never read and never written. `table` is the
// 2,304-entry Int32Array from buildNativeRectTable().
//
// The whole pixel is read into EBX/ECX/EDX before any store (0x00411533-3c),
// so the transform is a pure function of the original pixel and there is no
// read-after-write hazard between the three channels.
//
// The address arithmetic is LINEAR — base = dest + (x1 + y1*320)*4
// (0x0041150c-0x00411519), +4 per column, then rewind by columns*4 and
// +0x500 per row (0x0041159a-0x004115a4) — so an unguarded x2 past 320 spills
// into the following row exactly as the original does. That is the routine's
// arithmetic, not a defect to correct here.
// EVIDENCE: zilog.rect [PROVEN]
export function applyNativeRect(dest, x1, y1, x2, y2, table) {
  const bytes = nativeRectBytes(dest, 'dest');
  if (!(table instanceof Int32Array) || table.length !== NATIVE_RECT_TABLE_ENTRIES) {
    // Argument 6 is a 9,216-byte table pointer, never a colour or an intensity.
    throw new TypeError(
      `applyNativeRect: table must be an Int32Array of ${NATIVE_RECT_TABLE_ENTRIES} entries`,
    );
  }
  const span = nativeRectSpans(x1, y1, x2, y2);
  const { columns, rows } = span;
  if (columns <= 0 || rows <= 0) {
    // DEC ESI / JNZ at 0x00411598 and DEC [0x0041e800] / JNZ at 0x004115aa.
    // The original does not draw nothing here, it wraps the counter.
    throw new RangeError(
      `applyNativeRect: ${columns} x ${rows} span (0x00411598, 0x004115aa) — `
      + 'the original loops 2^32 times here',
    );
  }
  const base = (span.x1 + span.y1 * 320) * NATIVE_RECT_PIXEL_BYTES;
  const [blueRow, greenRow, redRow] = NATIVE_RECT_COLUMNS;
  let at = base;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const blue = bytes[at];
      const green = bytes[at + 1];
      const red = bytes[at + 2];
      bytes[at] = (((
        (table[blueRow[0] * 256 + blue]
          + table[blueRow[1] * 256 + green]
          + table[blueRow[2] * 256 + red]) | 0
      ) >>> 24) + NATIVE_RECT_BIAS) & 0xff;
      bytes[at + 1] = (((
        (table[greenRow[0] * 256 + blue]
          + table[greenRow[1] * 256 + green]
          + table[greenRow[2] * 256 + red]) | 0
      ) >>> 24) + NATIVE_RECT_BIAS) & 0xff;
      bytes[at + 2] = (((
        (table[redRow[0] * 256 + blue]
          + table[redRow[1] * 256 + green]
          + table[redRow[2] * 256 + red]) | 0
      ) >>> 24) + NATIVE_RECT_BIAS) & 0xff;
      at += NATIVE_RECT_PIXEL_BYTES;                    // ADD EDI,0x4, 0x00411594
    }
    at += NATIVE_RECT_PITCH_BYTES - columns * NATIVE_RECT_PIXEL_BYTES;
  }
  return {
    ...span,
    baseByte: base,
    pixelsTransformed: columns * rows,
    bytesAdvanced: at - base,
  };
}

// The two coordinate drivers both call sites compute once and reuse for all
// four coordinates: a = sin(T + T) * 7 (FADD ST0,ST0 at 0x00402995 /
// 0x00402df8) and b = sin(T * 1.3) * 7. T is the SECTION-LOCAL clock at
// 0x0041f190, in ROWS, from zilog.clock.t.
//
// NO f32 BOUNDARY EXISTS ON THIS PATH. There is no FST or FSTP to memory
// anywhere in either caller window, so nothing is rounded to float32 between
// the clock load and _ftol; Math.fround on a, on b or on any coordinate
// computes different pixels at the truncation boundary.
// EVIDENCE: zilog.rect [PROVEN]
export function nativeRectDrivers(T) {
  return { a: Math.sin(T + T) * 7, b: Math.sin(T * 1.3) * 7 };
}

// Section 04, 0x00402a1a. The two subtractions are FSUB ST0,ST1 = ST(0) - ST(1)
// (0x00402a09 for x1, 0x004029eb for y1), NOT the reversed FSUBR, so the
// rectangle travels the way these signs say. order*10 and order*10+60 come from
// LEA [ESI + ESI*4 (+0x1e)] / SHL 1 at 0x004029d0/d4 and 0x004029f4/f7. The
// only conversion is the final _ftol, which truncates toward zero.
// EVIDENCE: zilog.rect [PROVEN]
export function section04RectArguments(order, drivers) {
  const { a, b } = drivers;
  return {
    x1: Math.trunc(order * 10 - a),          // FSUB ST0,ST1 at 0x00402a09
    y1: Math.trunc(100 - b),                 // FSUB ST0,ST1 at 0x004029eb
    x2: Math.trunc(order * 10 + 60 + a),     // FADD ST0,ST2 at 0x004029de
    y2: Math.trunc(b + 160),
  };
}

// Section 05, 0x00402e62. Same shape, fixed left edge: FSUB ST0,ST1 at
// 0x00402e50 for x1 and 0x00402e40 for y1.
// EVIDENCE: zilog.rect [PROVEN]
export function section05RectArguments(drivers) {
  const { a, b } = drivers;
  return {
    x1: Math.trunc(20 - a),                  // FSUB ST0,ST1 at 0x00402e50
    y1: Math.trunc(20 - b),                  // FSUB ST0,ST1 at 0x00402e40
    x2: Math.trunc(a + 300),
    y2: Math.trunc(b + 40),
  };
}

// Both call sites are guarded by bit 0x10 of the synchro byte at 0x0041f1a0
// (TEST AL,0x10 at 0x00402997 and 0x00402dfa, JZ over the call). It is a BIT
// test, not an equality: every one of the 24 logged calls had the bit set, at
// cue values 16, 17, 18 and 19.
// EVIDENCE: zilog.rect [PROVEN]
export function rectDrawsOnCue(cue) {
  return (cue & 0x10) !== 0;
}
