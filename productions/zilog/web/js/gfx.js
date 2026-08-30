// Decoder for Sunflower's GFX: records, recovered from the Win32 loader at
// 0x00409e04. The encoding byte is a bitfield:
//
//   bit 0  sparse zero/literal runs (already stored that way for 8-bit data)
//   bit 1  cumulative byte delta, with one accumulator for the whole payload
//   bit 2  planar channels that must be interleaved
//
// Native colour pixels are 0x00RRGGBB. On little-endian x86 their stored byte
// order is therefore B, G, R; Canvas ImageData needs R, G, B, A.

const HEADER_BYTES = 22;

function bytesOf(value) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return new Uint8Array(value);
}

function u32le(bytes, offset) {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, true);
}

export function parseGfx(source) {
  const bytes = bytesOf(source);
  if (bytes.length < HEADER_BYTES
      || bytes[0] !== 0x47 || bytes[1] !== 0x46
      || bytes[2] !== 0x58 || bytes[3] !== 0x3a) {
    throw new Error('GFX: missing GFX: header');
  }
  const width = u32le(bytes, 4);
  const height = u32le(bytes, 8);
  const depth = bytes[12];
  const encoding = bytes[13];
  const decodedBytes = u32le(bytes, 14);
  const dataOffset = u32le(bytes, 18);
  if (!width || !height || width > 8192 || height > 8192) {
    throw new Error(`GFX: implausible dimensions ${width}x${height}`);
  }
  if (HEADER_BYTES + dataOffset > bytes.length) {
    throw new Error(`GFX: data offset ${dataOffset} exceeds the record`);
  }
  return {
    width,
    height,
    depth,
    encoding,
    decodedBytes,
    dataOffset,
    payload: bytes.subarray(HEADER_BYTES + dataOffset),
  };
}

function expandSparse8(gfx) {
  const output = new Uint8Array(gfx.decodedBytes);
  const view = new DataView(
    gfx.payload.buffer, gfx.payload.byteOffset, gfx.payload.byteLength,
  );
  let source = 0;
  let destination = 0;

  while (source + 4 <= gfx.payload.length) {
    const token = view.getUint32(source, true);
    source += 4;
    if (token === 0xffffffff) {
      if (destination !== output.length) {
        throw new Error(`GFX: sparse stream covers ${destination}/${output.length} bytes`);
      }
      return output;
    }

    const count = token & 0x7fffffff;
    if (count > output.length - destination) {
      throw new Error('GFX: sparse run exceeds the decoded image');
    }
    if ((token & 0x80000000) !== 0) {
      if (count > gfx.payload.length - source) {
        throw new Error('GFX: truncated sparse literal run');
      }
      output.set(gfx.payload.subarray(source, source + count), destination);
      source += count;
    }
    destination += count;
  }
  throw new Error('GFX: sparse stream has no terminator');
}

function decodeStoredPixels(gfx) {
  const bytesPerPixel = (gfx.depth + 1) >> 3;
  const expectedBytes = gfx.width * gfx.height * bytesPerPixel;
  if (gfx.decodedBytes !== expectedBytes) {
    throw new Error(`GFX: dimensions require ${expectedBytes} bytes, header says ${gfx.decodedBytes}`);
  }

  let pixels;
  if ((gfx.encoding & 1) !== 0 && gfx.depth === 8
      && gfx.payload.length !== gfx.decodedBytes) {
    pixels = expandSparse8(gfx);
  } else {
    if (gfx.payload.length < gfx.decodedBytes) {
      throw new Error(`GFX: expected ${gfx.decodedBytes} bytes, payload has ${gfx.payload.length}`);
    }
    pixels = gfx.payload.slice(0, gfx.decodedBytes);
  }

  if ((gfx.encoding & 2) !== 0) {
    let previous = 0;
    for (let index = 0; index < pixels.length; index += 1) {
      previous = (previous + pixels[index]) & 0xff;
      pixels[index] = previous;
    }
  }

  if ((gfx.encoding & 4) !== 0 && bytesPerPixel > 1) {
    const interleaved = new Uint8Array(pixels.length);
    const planeBytes = pixels.length / bytesPerPixel;
    for (let pixel = 0; pixel < planeBytes; pixel += 1) {
      for (let channel = 0; channel < bytesPerPixel; channel += 1) {
        interleaved[pixel * bytesPerPixel + channel] = pixels[channel * planeBytes + pixel];
      }
    }
    pixels = interleaved;
  }

  return { bytesPerPixel, pixels };
}

export function decodeGfxRgba(source) {
  const gfx = parseGfx(source);
  if (gfx.depth !== 8 && gfx.depth !== 24 && gfx.depth !== 32) {
    throw new Error(`GFX: unsupported depth ${gfx.depth}`);
  }
  if ((gfx.encoding & ~7) !== 0) {
    throw new Error(`GFX: unsupported encoding flags ${gfx.encoding}`);
  }

  const { bytesPerPixel, pixels } = decodeStoredPixels(gfx);
  const pixelCount = gfx.width * gfx.height;
  const rgba = new Uint8ClampedArray(pixelCount * 4);
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const sourceAt = pixel * bytesPerPixel;
    const targetAt = pixel * 4;
    if (gfx.depth === 8) {
      rgba[targetAt] = pixels[sourceAt];
      rgba[targetAt + 1] = pixels[sourceAt];
      rgba[targetAt + 2] = pixels[sourceAt];
    } else {
      rgba[targetAt] = pixels[sourceAt + 2];
      rgba[targetAt + 1] = pixels[sourceAt + 1];
      rgba[targetAt + 2] = pixels[sourceAt];
    }
    rgba[targetAt + 3] = 255;
  }
  return { ...gfx, rgba };
}
