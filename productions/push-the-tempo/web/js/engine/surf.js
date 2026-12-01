// surf.js — parse a Noir3D 1.0 (Jul 2004) `.surf` mesh as shipped with Push the Tempo.
// Shared by the port (mesh.js) and work/verify/mesh-vs-oracle.mjs, so the format is
// implemented once.
//
// MODE:       EXTRACT — returns what is in the file. It judges nothing beyond refusing a
//             file that does not have exactly one of the two shipped structures (throws).
// OBSERVABLE: the bytes of one .surf file.
// UNITS:      offsets and sizes in bytes; counts in elements (indices, vectors).
//
// LAYOUT (every shipped file, 17 of them, is consumed to the last byte by this parser):
//
//   u32 magic   = 0xDEADBEEF    (the root chunk tag: the model loader FUN_00582e80 asks
//                                the reader for chunk 0xdeadbeef — `push 0xdeadbeef` /
//                                call 0x59c3c0 — and the surface deserialises inside it)
//   u32 size    = file length - 12
//   u32 version = 3 or 5
//   then chunks until end of file, each
//     u32 tag, u64 payload size, payload = u32 count + count elements
//
//   version 3: 0xE0000001 u16 indices · 0xE0000004 3×f32 positions · 0xE0000005 3×f32
//   version 5: the same plus 0xE0000002 u16 texIndices (count == indices) and
//              0xE000000A 2×f32 texcoords (its own count)
//
// WHAT THE ENGINE READS OF IT (work/re/mesh.md §1). The surface deserialiser
// Surface::read = FUN_00546d00 (vtable slot +0x10 of Noir3D::Surface / TriangleList)
// asks for tags 1 (+0x2c indices), 2 (+0x34 texIndices), 4 (+0x4c positions), 6 (+0x5c
// tangents), 7 (+0x64) and NOTHING ELSE: tags 5 and 0xA occur only in the writer
// FUN_00546c00. So the normals and texcoords in these files are never loaded; the engine
// generates both (mesh.js). They are parsed here only so that the parser accounts for
// every byte and can refuse a malformed file.
export const SURF_MAGIC = 0xdeadbeef;
export const TAG_INDICES = 0xe0000001;
export const TAG_TEX_INDICES = 0xe0000002;
export const TAG_POSITIONS = 0xe0000004;
export const TAG_NORMALS = 0xe0000005;
export const TAG_TEXCOORDS = 0xe000000a;

const ELEMENT = new Map([
  [TAG_INDICES, { bytes: 2, kind: 'u16' }],
  [TAG_TEX_INDICES, { bytes: 2, kind: 'u16' }],
  [TAG_POSITIONS, { bytes: 12, kind: 'f32' }],
  [TAG_NORMALS, { bytes: 12, kind: 'f32' }],
  [TAG_TEXCOORDS, { bytes: 8, kind: 'f32' }],
]);
// the chunk sequence of each shipped version, in file order
const LAYOUT = new Map([
  [3, [TAG_INDICES, TAG_POSITIONS, TAG_NORMALS]],
  [5, [TAG_INDICES, TAG_TEX_INDICES, TAG_POSITIONS, TAG_NORMALS, TAG_TEXCOORDS]],
]);

const hex = (t) => `0x${(t >>> 0).toString(16)}`;

// bytes: Uint8Array (or Buffer). Returns
//   { version, indices: Uint16Array, texIndices: Uint16Array|null, positions: Float32Array,
//     fileNormals: Float32Array, fileTexCoords: Float32Array|null, chunks: [...] }
// EVIDENCE: push-the-tempo.engine-generators [PROVEN]
export function parseSurf(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (buf.length < 12) throw new Error('shorter than the 12-byte header');
  const magic = dv.getUint32(0, true);
  if (magic !== SURF_MAGIC) throw new Error(`magic ${hex(magic)}, expected 0xdeadbeef`);
  const size = dv.getUint32(4, true);
  if (size !== buf.length - 12) throw new Error(`header size ${size}, file has ${buf.length - 12} bytes after the header`);
  const version = dv.getUint32(8, true);
  const layout = LAYOUT.get(version);
  if (!layout) throw new Error(`version ${version}; only 3 and 5 are known`);
  const chunks = [];
  let o = 12;
  while (o < buf.length) {
    if (o + 16 > buf.length) throw new Error(`truncated chunk header at ${o}`);
    const tag = dv.getUint32(o, true);
    const bytesLo = dv.getUint32(o + 4, true);
    const bytesHi = dv.getUint32(o + 8, true);
    const count = dv.getUint32(o + 12, true);
    const el = ELEMENT.get(tag);
    if (!el) throw new Error(`chunk at ${o}: unknown tag ${hex(tag)}`);
    if (bytesHi !== 0) throw new Error(`chunk ${hex(tag)} at ${o}: payload size does not fit 32 bits`);
    if (bytesLo !== 4 + count * el.bytes) throw new Error(`chunk ${hex(tag)} at ${o}: size ${bytesLo} != 4 + ${count} x ${el.bytes}`);
    const start = o + 16;
    const end = start + count * el.bytes;
    if (end > buf.length) throw new Error(`chunk ${hex(tag)} at ${o} runs past end of file`);
    const data = el.kind === 'u16'
      ? Uint16Array.from({ length: count }, (_, i) => dv.getUint16(start + 2 * i, true))
      : Float32Array.from({ length: count * el.bytes / 4 }, (_, i) => dv.getFloat32(start + 4 * i, true));
    chunks.push({ tag, offset: o, bytes: bytesLo, count, data });
    o = end;
  }
  const tags = chunks.map((c) => c.tag);
  if (tags.length !== layout.length || tags.some((t, i) => t !== layout[i])) {
    throw new Error(`version ${version}: chunk tags ${tags.map(hex).join(',')} != ${layout.map(hex).join(',')}`);
  }
  const get = (tag) => chunks.find((c) => c.tag === tag) ?? null;
  const indices = get(TAG_INDICES).data;
  const positions = get(TAG_POSITIONS).data;
  const fileNormals = get(TAG_NORMALS).data;
  const texIndices = get(TAG_TEX_INDICES)?.data ?? null;
  const fileTexCoords = get(TAG_TEXCOORDS)?.data ?? null;
  if (fileNormals.length !== positions.length) throw new Error(`normals ${fileNormals.length / 3} != positions ${positions.length / 3}`);
  if (texIndices && texIndices.length !== indices.length) throw new Error(`texIndices ${texIndices.length} != indices ${indices.length}`);
  return { version, indices, texIndices, positions, fileNormals, fileTexCoords, chunks };
}
