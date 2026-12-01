// surf.mjs — parse a Noir3D `.surf` mesh (scenes/Hedra0N.surf).
//
//   import { parseSurf } from './surf.mjs'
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
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseSurf } from '../../web/js/engine/surf.js';

export { parseSurf, SURF_MAGIC, TAG_INDICES, TAG_STREAM4, TAG_STREAM5 } from '../../web/js/engine/surf.js';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error('usage: surf.mjs <file.surf>'); process.exit(2); }
  const s = parseSurf(fs.readFileSync(file));
  console.log(`${file}: version ${s.version}, ${s.chunks.length} chunks`);
  for (const c of s.chunks) console.log(`  @${c.offset}  tag ${c.tag.toString(16)}  ${c.count} x ${c.elementBytes} bytes`);
}
