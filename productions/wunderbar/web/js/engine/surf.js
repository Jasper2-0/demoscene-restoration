// surf.js — parse a Noir3D `.surf` mesh (scenes/Hedra0N.surf). Shared by the port and by
// work/tools/surf.mjs / check-surf.mjs (gate `surf`), so the format is implemented once.
//
//   node productions/wunderbar/work/tools/surf.mjs <file.surf>      # print the chunk table
//
// MODE:       EXTRACT — returns/prints what is in the file. It judges nothing beyond
//             refusing a file that does not have this structure (throws).
// OBSERVABLE: the bytes of one .surf file.
// UNITS:      offsets and sizes in bytes; counts in elements (indices, vertices).
//
// THE LAYOUT, and where each part of it comes from:
//
//   u32 magic   = 0xDEADBEEF
//   u32 size    = file length - 12            (OBSERVED: holds for all three shipped files)
//   u32 version = 3                           (OBSERVED: all three)
//   then chunks until end of file, each
//     u32 tag
//     u64 size  — bytes of payload that follow this field
//     payload:  u32 count, then count elements
//
// Tags are the constants the exe's surface reader at VA 0x5513f0 asks for, in this
// order: 0xE0000001, 2, 4, 5, 6, 7 (each `push tag` / call 0x611930 "is this chunk
// next?" / read into a member). The writer at 0x5512f0 emits 1, 2, 3, 4, 5, 0xA. The
// reader stores them at different members of one object:
//
//   tag         member   element   in the shipped files
//   0xE0000001  +0x2c    u16       present — triangle-list indices
//   0xE0000002  +0x34    u16?      absent
//   0xE0000004  +0x44    3 x f32   present — count equals the scene XML's NumVertices
//   0xE0000005  +0x4c    3 x f32   present — same count; every vector has unit length (normals)
//   0xE0000006  +0x54    3 x f32?  absent
//   0xE0000007  +0x5c    3 x f32?  absent
//
// NAMES. The surface code names its own members: at VA 0x5523b8..0x55247e it fetches
// each stream and asserts on it, and the assert's expression text is in the image —
// member +0x44 "positions", +0x4c "normals", +0x54 "tangents", +0x6c "texCoords".
// The reader stores tag 4 at +0x44 and tag 5 at +0x4c, so tag 4 = positions and
// tag 5 = normals. Tag 6 (+0x54) is the tangent stream; no shipped file has one.
// A second index list, tag 2 (+0x34), is "texIndices" per the asserts in 0x54f100
// (`indices.size() == texIndices.size()`); no shipped file has that either.
// Element sizes for 2/6/7 are marked `?` because no shipped file exercises them;
// this parser refuses those tags rather than guess a stride.
//
// There are NO texture coordinates and NO tangents in these files, although
// Interaction.vsh takes TEXCOORD0 and TANGENT. See work/re/NOTES.md "Meshes".

export const SURF_MAGIC = 0xdeadbeef;
export const TAG_INDICES = 0xe0000001;
export const TAG_STREAM4 = 0xe0000004;   // positions (forced by count)
export const TAG_STREAM5 = 0xe0000005;   // normals (member +0x4c, named by the exe's own assert)

const ELEMENT_BYTES = new Map([[TAG_INDICES, 2], [TAG_STREAM4, 12], [TAG_STREAM5, 12]]);

// opts.vec3Bytes exists only so check-surf.mjs can prove it notices a wrong stride.
// EVIDENCE: wunderbar.engine-generators [PROVEN]
export function parseSurf(buf, opts = {}) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (buf.length < 12) throw new Error('shorter than the 12-byte header');
  const magic = dv.getUint32(0, true);
  if (magic !== SURF_MAGIC) throw new Error(`magic ${magic.toString(16)}, expected deadbeef`);
  const size = dv.getUint32(4, true);
  const version = dv.getUint32(8, true);
  if (size !== buf.length - 12) throw new Error(`header size ${size}, file has ${buf.length - 12} after the header`);
  const chunks = [];
  let o = 12;
  while (o < buf.length) {
    if (o + 16 > buf.length) throw new Error(`truncated chunk header at ${o}`);
    const tag = dv.getUint32(o, true);
    const sizeHi = dv.getUint32(o + 8, true);
    const bytes = dv.getUint32(o + 4, true);
    if (sizeHi !== 0) throw new Error(`chunk at ${o}: size does not fit 32 bits`);
    const count = dv.getUint32(o + 12, true);
    let per = ELEMENT_BYTES.get(tag);
    if (per === undefined) throw new Error(`chunk at ${o}: tag ${tag.toString(16)} has no known element size`);
    if (per === 12 && opts.vec3Bytes) per = opts.vec3Bytes;
    if (bytes !== 4 + count * per) throw new Error(`chunk ${tag.toString(16)} at ${o}: size ${bytes} != 4 + ${count} x ${per}`);
    const start = o + 16;
    if (start + count * per > buf.length) throw new Error(`chunk ${tag.toString(16)} at ${o} runs past end of file`);
    const data = per === 2
      ? Uint16Array.from({ length: count }, (_, i) => dv.getUint16(start + 2 * i, true))
      : Float32Array.from({ length: count * 3 }, (_, i) => dv.getFloat32(start + 4 * i, true));
    chunks.push({ tag, offset: o, bytes, count, elementBytes: per, data });
    o = start + count * per;
  }
  const get = (tag) => chunks.find((c) => c.tag === tag) ?? null;
  return { version, chunks, indices: get(TAG_INDICES)?.data ?? null, stream4: get(TAG_STREAM4)?.data ?? null, stream5: get(TAG_STREAM5)?.data ?? null };
}

