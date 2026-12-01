#!/usr/bin/env node

// uexp.mjs — the UEXP scene header, read out of the loader.
//
//   node work/tools/uexp.mjs            # dump every scene's header
//
// UEXP is Tribes' scene format: a third variant beside the SUNF/KEXP that
// shared/sunflower/js/exp.js reads for wonder and energia, and NOT parse
// compatible with them (patching the magic and running that parser fails on
// every scene). "U" is plausibly Unreal, who coded Tribes and later worked with
// Sunflower -- the same exporter lineage, two years earlier.
//
// THE HEADER, transcribed from the loader at 0x2b7a0. After LoadEntry (0x14f64)
// returns the decompressed file it walks a cursor from base+8 reading
// [cursor-4] and advancing 4, so it consumes six u32 counts and one float and
// leaves records starting at +0x20:
//
//     +0x00  char[4]  'UEXP'
//     +0x04  u32      mesh count       -> calloc(n * 0x358)   loaduexp.c:76
//     +0x08  u32      camera count     -> calloc(n * 312)     loaduexp.c:78
//     +0x0c  u32      count (448 B)    -> calloc(n * 448)     loaduexp.c:77
//     +0x10  u32      count (244 B)    -> calloc(n * 244)     loaduexp.c:79
//     +0x14  u32      count            (no allocation in that block)
//     +0x18  u32      material count   -> calloc(n * 0xb9)    loaduexp.c:80
//     +0x1c  f32      end frame
//
// Each record SIZE is the multiply the loader applies to the count, so the
// sizes are not inferred -- they are the constants in the instruction stream.
//
// The names are evidenced, not guessed:
//   * material: 185 bytes, against SUNF/KEXP's 0xAD/0xAE (173/174) for the same
//     concept -- the nearest neighbour in the family by an order of magnitude.
//   * camera: the count equals the number of distinct camera indices the
//     director script drives for that scene. SCENE2 declares 1 and the script
//     only ever says `Setcam 0`; SCENE5 declares 8 and the script uses
//     SetCam 0..7. That cross-check is what `--check` below asserts.
//
// The two remaining counts (448 B and 244 B records) are lights and targets by
// elimination -- SUNF has exactly those left -- but which is which is NOT yet
// established and is deliberately left unnamed.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const work = join(dirname(fileURLToPath(import.meta.url)), '..');

export const UEXP_HEADER_BYTES = 0x20;

// The material block follows the header immediately, and its on-disk record is
// FIXED at 94 bytes. That is read off the loop at 0x2b90d, which copies, in
// order: 16 bytes -> +0x34, 13 -> +0x44, 13 -> +0x51, 13 -> +0x5e, nine floats
// -> +0x70..+0x90, then three single bytes. 16+13+13+13+36+3 = 94.
//
// Do not mistake the in-memory stride for the on-disk one: the loop ends with
// `add eax,0xb9`, so a record occupies 185 bytes in RAM and 94 on disk. Reading
// with 185 -- or with any guessed value -- drifts, and the drift is quiet: an
// early record still looks plausible and only the leading character of a later
// texture name goes missing.
//
// Thirteen is a DOS 8.3 name plus its NUL (8 + 1 + 3 + 1), which is what the
// three map slots are; SUNF/KEXP hold the same concept in 32-byte fields.
// UEXP_SABOTAGE=stride perturbs this by one byte. It must break the map-name
// resolution below -- that is the whole point of that check, and a gate that
// cannot fail is a report.
export const MATERIAL_BYTES = process.env.UEXP_SABOTAGE === 'stride' ? 95 : 94;
export const MATERIAL_MAPS = 3;
export const RECORD_BYTES = Object.freeze({ mesh: 0x358, camera: 312, kind448: 448, kind244: 244, material: 0xb9 });

export function parseUexpHeader(bytes, source = '<uexp>') {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length < UEXP_HEADER_BYTES) throw new Error(`${source}: shorter than a header`);
  const magic = String.fromCharCode(b[0], b[1], b[2], b[3]);
  if (magic !== 'UEXP') throw new Error(`${source}: magic ${JSON.stringify(magic)}, not UEXP`);
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return {
    source, magic,
    meshes: view.getUint32(0x04, true),
    cameras: view.getUint32(0x08, true),
    kind448: view.getUint32(0x0c, true),
    kind244: view.getUint32(0x10, true),
    kindUnallocated: view.getUint32(0x14, true),
    materials: view.getUint32(0x18, true),
    endFrame: view.getFloat32(0x1c, true),
    byteLength: b.length,
  };
}

// NB: compare RESOLVED PATHS, not the raw URL. This repo's path contains
// spaces, which import.meta.url percent-encodes and process.argv[1] does not,
// so the usual `import.meta.url === \`file://${process.argv[1]}\`` guard is
// silently false here and the CLI simply never runs.
const invokedDirectly = process.argv[1]
  && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
/** Parse the material block. `count` comes from the header. */
export function parseMaterials(bytes, count) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const str = (o, n) => {
    let end = o;
    while (end < o + n && b[end] !== 0) end++;
    return String.fromCharCode(...b.subarray(o, end));
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    const o = UEXP_HEADER_BYTES + i * MATERIAL_BYTES;
    if (o + MATERIAL_BYTES > b.length) throw new Error(`material ${i} runs past EOF`);
    out.push({
      index: i,
      name: str(o, 16),
      maps: Array.from({ length: MATERIAL_MAPS }, (_, k) => str(o + 16 + 13 * k, 13)),
      // Nine floats, all observed in [0,1] -- colour components and opacity,
      // matching what SUNF materials carry. Not yet individually named.
      values: Array.from({ length: 9 }, (_, k) => view.getFloat32(o + 55 + 4 * k, true)),
      flags: [b[o + 91], b[o + 92], b[o + 93]],
    });
  }
  return out;
}

/** Where the block after the materials begins. */
export function materialsEnd(header) {
  return UEXP_HEADER_BYTES + header.materials * MATERIAL_BYTES;
}

if (invokedDirectly) {
  const dir = join(work, 'unpacked', 'tribes_tp7');
  if (!existsSync(dir)) { console.error('run work/unpack.mjs first'); process.exit(77); }

  // Cross-check: the camera count must cover every camera index the director
  // script drives for that scene. A scene that declared fewer cameras than the
  // show asks for would mean the field is not what we think it is.
  const { parseScript } = await import(join(work, '..', 'web', 'js', 'script.js'));
  const assetNames = new Set(
    JSON.parse(readFileSync(join(work, '..', 'web', 'assets.json'), 'utf8'))
      .assets.map((a) => a.name.toUpperCase()));
  const camsByScene = new Map();
  for (const f of ['SCRIPT.UNR', 'SCRIPT2.UNR']) {
    const cues = parseScript(readFileSync(join(dir, f), 'latin1'), f).cues;
    let scene = null;
    for (const c of cues) {
      if (c.verb === 'init' && typeof c.args[0] === 'string') scene = c.args[0].toUpperCase();
      else if (c.verb === 'setcam' && scene && typeof c.args[0] === 'number') {
        camsByScene.set(scene, Math.max(camsByScene.get(scene) ?? -1, c.args[0]));
      }
    }
  }

  let bad = 0;
  let mapsOk = 0, mapsBad = 0;
  console.log('scene           meshes cams  448  244  (u)  mats   endFrame   scriptCams  maps');
  for (const f of readdirSync(dir).filter((n) => n.toUpperCase().endsWith('.EXP')).sort()) {
    const h = parseUexpHeader(readFileSync(join(dir, f)), f);
    const need = camsByScene.has(f.toUpperCase()) ? camsByScene.get(f.toUpperCase()) + 1 : null;
    const ok = need === null || need <= h.cameras;
    if (!ok) bad++;
    console.log(`  ${f.padEnd(14)}${String(h.meshes).padStart(4)}${String(h.cameras).padStart(6)}`
      + `${String(h.kind448).padStart(5)}${String(h.kind244).padStart(5)}${String(h.kindUnallocated).padStart(5)}`
      + `${String(h.materials).padStart(6)}${h.endFrame.toFixed(1).padStart(11)}`
      + `   ${need === null ? '-' : need}${ok ? '' : '  <-- MORE THAN DECLARED'}`
      + `   ${(() => {
          // Every non-empty texture name a material references must exist in
          // the container. This is the check that proves the 94-byte stride:
          // a wrong stride shifts the strings and the names stop resolving.
          const mats = parseMaterials(readFileSync(join(dir, f)), h.materials);
          let good = 0, miss = 0;
          for (const m of mats) for (const map of m.maps) {
            if (!map) continue;
            if (assetNames.has(map.toUpperCase())) good++; else { miss++; bad++; }
          }
          mapsOk += good; mapsBad += miss;
          return `${good} ok${miss ? `, ${miss} MISSING` : ''}`;
        })()}`);
  }
  console.log(`\n  material map references: ${mapsOk} resolve, ${mapsBad} missing`);
  process.exit(bad ? 1 : 0);
}
