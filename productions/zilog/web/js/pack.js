// Zilog's data.dat reader.
//
// The Win32 port starts the file with "mfj\x03\0\0". What follows is a
// sequence of independently zlib-compressed records:
//
//   "zl" | packed:u32le | unpacked:u32le | deflate stream
//
// Record zero is the directory. Each directory entry is a NUL-terminated
// path followed by the stored record size and its offset relative to the first
// asset record. A final NUL ends the directory. This module keeps the original
// pack intact and inflates records only when a caller asks for them.

const PACK_HEADER_BYTES = 6;
const RECORD_HEADER_BYTES = 10;

function bytesOf(value) {
  if (value instanceof Uint8Array) return value;
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return new Uint8Array(value);
}

function u24le(bytes, offset) {
  return bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
}

function u32le(bytes, offset) {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, true);
}

function ascii(bytes, start, end) {
  let text = '';
  for (let i = start; i < end; i += 1) text += String.fromCharCode(bytes[i]);
  return text;
}

function recordAt(bytes, offset) {
  if (offset < PACK_HEADER_BYTES || offset + RECORD_HEADER_BYTES > bytes.length) {
    throw new Error(`data.dat: record header outside file at 0x${offset.toString(16)}`);
  }
  if (bytes[offset] !== 0x7a || bytes[offset + 1] !== 0x6c) {
    throw new Error(`data.dat: missing zl record marker at 0x${offset.toString(16)}`);
  }
  const packedBytes = u32le(bytes, offset + 2);
  const unpackedBytes = u32le(bytes, offset + 6);
  const payloadStart = offset + RECORD_HEADER_BYTES;
  const nextOffset = payloadStart + packedBytes;
  if (nextOffset > bytes.length) {
    throw new Error(`data.dat: record at 0x${offset.toString(16)} extends beyond the file`);
  }
  return {
    offset,
    packedBytes,
    unpackedBytes,
    storedBytes: RECORD_HEADER_BYTES + packedBytes,
    payload: bytes.subarray(payloadStart, nextOffset),
    nextOffset,
  };
}

async function inflateDeflate(payload) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser does not provide the deflate decoder Zilog needs');
  }
  const stream = new Blob([payload]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function parseDirectory(bytes, assetsStart) {
  const entries = [];
  let offset = 0;
  while (offset < bytes.length && bytes[offset] !== 0) {
    const end = bytes.indexOf(0, offset);
    if (end < 0 || end + 9 > bytes.length) {
      throw new Error(`data.dat: truncated directory entry at 0x${offset.toString(16)}`);
    }
    const name = ascii(bytes, offset, end);
    if (!name || name.startsWith('/') || name.split('/').includes('..')) {
      throw new Error(`data.dat: unsafe directory path ${JSON.stringify(name)}`);
    }
    const storedBytes = u32le(bytes, end + 1);
    const relativeOffset = u32le(bytes, end + 5);
    entries.push({ name, storedBytes, relativeOffset, offset: assetsStart + relativeOffset });
    offset = end + 9;
  }
  if (offset >= bytes.length || bytes[offset] !== 0) {
    throw new Error('data.dat: directory has no terminator');
  }
  return entries;
}

export async function createZilogPack(source, { inflate = inflateDeflate } = {}) {
  const bytes = bytesOf(source);
  if (bytes.length < PACK_HEADER_BYTES + RECORD_HEADER_BYTES
      || ascii(bytes, 0, 3) !== 'mfj') {
    throw new Error('data.dat: missing mfj header');
  }

  const version = u24le(bytes, 3);
  const directoryRecord = recordAt(bytes, PACK_HEADER_BYTES);
  const directoryBytes = bytesOf(await inflate(directoryRecord.payload));
  if (directoryBytes.length !== directoryRecord.unpackedBytes) {
    throw new Error(`data.dat: directory inflated to ${directoryBytes.length}, expected ${directoryRecord.unpackedBytes}`);
  }

  const entries = parseDirectory(directoryBytes, directoryRecord.nextOffset);
  const byName = new Map();
  for (const entry of entries) {
    if (byName.has(entry.name)) throw new Error(`data.dat: duplicate path ${entry.name}`);
    const record = recordAt(bytes, entry.offset);
    if (record.storedBytes !== entry.storedBytes) {
      throw new Error(`data.dat: directory size for ${entry.name} is ${entry.storedBytes}, record says ${record.storedBytes}`);
    }
    byName.set(entry.name, { ...entry, ...record });
  }

  const final = entries.at(-1);
  if (final) {
    const last = byName.get(final.name);
    if (last.nextOffset !== bytes.length) {
      throw new Error(`data.dat: ${bytes.length - last.nextOffset} trailing byte(s)`);
    }
  }

  const cache = new Map();
  return {
    version,
    names: Object.freeze(entries.map((entry) => entry.name)),
    metadata(name) {
      const record = byName.get(name);
      if (!record) return null;
      const { payload: _payload, ...metadata } = record;
      return { ...metadata };
    },
    has(name) { return byName.has(name); },
    async get(name) {
      const record = byName.get(name);
      if (!record) throw new Error(`data.dat: no entry named ${name}`);
      if (!cache.has(name)) {
        cache.set(name, Promise.resolve(inflate(record.payload)).then((value) => {
          const output = bytesOf(value);
          if (output.length !== record.unpackedBytes) {
            throw new Error(`${name}: inflated to ${output.length}, expected ${record.unpackedBytes}`);
          }
          return output;
        }));
      }
      return cache.get(name);
    },
  };
}

