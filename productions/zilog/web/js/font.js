// Bitmap-font constructor and normal text blitter recovered from
// FUN_0041038a/FUN_00410434/FUN_00410568. Font atlases are 8-bit GFX images;
// a completely black column terminates each glyph cell.

function screenByte(background, foreground) {
  return 255 - Math.trunc(((255 - foreground) * (255 - background)) / 256);
}

// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function createNativeFont(gfx, firstCharacter = 0x21, glyphCount = 0x5e) {
  if (gfx.depth !== 8) throw new Error(`font: expected an 8-bit GFX atlas, got ${gfx.depth}`);
  if (!(gfx.rgba instanceof Uint8ClampedArray)
      || gfx.rgba.length !== gfx.width * gfx.height * 4) {
    throw new Error('font: atlas has no decoded RGBA pixels');
  }
  if (!Number.isInteger(firstCharacter) || firstCharacter < 0 || firstCharacter > 255
      || !Number.isInteger(glyphCount) || glyphCount < 1 || glyphCount > 256) {
    throw new Error('font: invalid character range');
  }

  const starts = new Uint16Array(glyphCount);
  const widths = new Uint8Array(glyphCount);
  let glyph = 0;
  let columnsSinceBoundary = 0;
  for (let x = 0; x < gfx.width; x += 1) {
    let occupied = 0;
    for (let y = 0; y < gfx.height; y += 1) {
      occupied |= gfx.rgba[(y * gfx.width + x) * 4];
    }
    if (occupied === 0) {
      if (glyph >= glyphCount) {
        throw new Error(`font: atlas has more than ${glyphCount} blank-column boundaries`);
      }
      // The executable resets this counter on the boundary, then increments it
      // with the column. Consequently every later cell starts on the preceding
      // blank column and includes that one-pixel left bearing.
      starts[glyph] = x - columnsSinceBoundary;
      widths[glyph] = columnsSinceBoundary;
      glyph += 1;
      columnsSinceBoundary = 0;
    }
    columnsSinceBoundary += 1;
  }
  if (glyph !== glyphCount) {
    throw new Error(`font: atlas defines ${glyph}/${glyphCount} glyphs`);
  }

  return Object.freeze({
    atlas: gfx.rgba,
    atlasWidth: gfx.width,
    height: gfx.height,
    firstCharacter,
    glyphCount,
    starts,
    widths,
  });
}

// The opening only needs plain text, but the spacing, colour and newline
// controls are retained because later sections call the same native routine.
// EVIDENCE: zilog.section01.pipeline [PROVEN]
export function drawNativeText(
  rgba, width, height, font, text, startX, startY, initialIntensity = 255,
) {
  let x = Math.trunc(startX);
  let y = Math.trunc(startY);
  const lineX = x;
  let intensity = initialIntensity & 0xff;
  let letterSpacing = 0;
  let lineSpacing = 0;
  let inverted = false;
  let glyphsDrawn = 0;

  for (let index = 0; index < text.length; index += 1) {
    const character = text.charCodeAt(index) & 0xff;
    if (character === 0x20) {
      x += 5 + letterSpacing;
      continue;
    }
    if (character === 0x0a) {
      y += font.height + lineSpacing;
      x = lineX;
      continue;
    }
    if (character === 0x0b) {
      inverted = !inverted;
      continue;
    }
    if (character === 0x08 || character === 0x07 || character === 0x0c) {
      if (index + 1 >= text.length) break;
      const argument = text.charCodeAt(index + 1) & 0xff;
      index += 1;
      if (character === 0x08) intensity = argument;
      if (character === 0x07) letterSpacing = argument - 0x30;
      if (character === 0x0c) lineSpacing = argument - 0x30;
      continue;
    }

    const glyph = character - font.firstCharacter;
    if (glyph < 0 || glyph >= font.glyphCount) continue;
    const glyphWidth = font.widths[glyph];
    const sourceX = font.starts[glyph];
    for (let row = 0; row < font.height; row += 1) {
      const py = y + row;
      if (py < 0 || py >= height) continue;
      for (let column = 0; column < glyphWidth; column += 1) {
        const px = x + column;
        if (px < 0 || px >= width) continue;
        const alpha = font.atlas[((row * font.atlasWidth + sourceX + column) * 4)];
        if (alpha === 0) continue;
        const foreground = Math.trunc(alpha * intensity / 256);
        const at = (py * width + px) * 4;
        if (inverted) {
          rgba[at] = 255 - screenByte(255 - rgba[at], foreground);
          rgba[at + 1] = 255 - screenByte(255 - rgba[at + 1], foreground);
          rgba[at + 2] = 255 - screenByte(255 - rgba[at + 2], foreground);
        } else {
          rgba[at] = screenByte(rgba[at], foreground);
          rgba[at + 1] = screenByte(rgba[at + 1], foreground);
          rgba[at + 2] = screenByte(rgba[at + 2], foreground);
        }
      }
    }
    x += glyphWidth + letterSpacing;
    glyphsDrawn += 1;
  }

  return Object.freeze({ x, y, glyphsDrawn });
}
