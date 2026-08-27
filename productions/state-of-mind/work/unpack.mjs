#!/usr/bin/env node

// state-of-mind — repeatable unpack.
//
// 1. extracts both release archives (rehydrate first with
//    `node tools/fetch/originals.mjs state-of-mind`) into work/src/{dos,w32}/
// 2. parses each generation of mind.dat into work/unpacked/
//
// The .dat container (demo_src/pak.c, read back via the USE_DAT_FILE hook in
// demo_src/io.c) is a plain concatenation of records:
//
//    <name> '\n' <ascii decimal size> '\n' <size raw bytes>
//
// No index, no compression at the container level — the engine reads it
// sequentially into a name→bytes table at startup. Individual entries carry
// their own formats (.3ds meshes, .jpg/.gif images, .msk masks, .vst/.lzw
// precomputed data, and the mp3 stream).

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const workDir = dirname(fileURLToPath(import.meta.url));
const originalsDir = join(workDir, '..', '..', '..', 'originals', 'bomb');

const archives = [
  { zip: 'b_state.zip', dest: join(workDir, 'src', 'dos'), dat: 'MIND.DAT', out: 'mind_dat' },
  { zip: 'b_state_w32_v12.zip', dest: join(workDir, 'src', 'w32'), dat: 'mind.dat', out: 'mind_dat_v12' },
];

for (const { zip, dest, dat, out } of archives) {
  const zipPath = join(originalsDir, zip);
  if (!existsSync(zipPath)) {
    throw new Error(`${zipPath} missing — run: node tools/fetch/originals.mjs state-of-mind`);
  }
  mkdirSync(dest, { recursive: true });
  const result = spawnSync('/usr/bin/unzip', ['-qo', zipPath, '-d', dest], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `unzip exited ${result.status}`);
  }

  const data = readFileSync(join(dest, dat));
  const outputDir = join(workDir, 'unpacked', out);
  mkdirSync(outputDir, { recursive: true });

  let offset = 0;
  let count = 0;
  while (offset < data.length) {
    const nameEnd = data.indexOf(0x0a, offset);
    const sizeEnd = data.indexOf(0x0a, nameEnd + 1);
    const name = data.subarray(offset, nameEnd).toString('latin1');
    const size = Number.parseInt(data.subarray(nameEnd + 1, sizeEnd).toString('latin1'), 10);
    if (!/^[\w.-]+$/.test(name) || !Number.isFinite(size)) {
      throw new Error(`${dat}: bad record at offset ${offset}: ${JSON.stringify(name)}`);
    }
    writeFileSync(join(outputDir, name), data.subarray(sizeEnd + 1, sizeEnd + 1 + size));
    offset = sizeEnd + 1 + size;
    count += 1;
  }
  if (offset !== data.length) throw new Error(`${dat}: trailing bytes after last record`);
  console.log(`${dat}: ${count} entries -> ${outputDir}`);
}

// -- lyric-event table -------------------------------------------------------
// FFx[] is compiled into dem/src/fonts2.c of the source release (v1.3);
// derive it mechanically from the pinned source zip into ffx.json.
// Entry shape in C: { start, len, "text", fx, x, y, scale },
{
  const srcZip = join(originalsDir, 'mind_src_v13_bug.zip');
  if (!existsSync(srcZip)) {
    throw new Error(`${srcZip} missing — run: node tools/fetch/originals.mjs state-of-mind`);
  }
  const r = spawnSync('/usr/bin/unzip', ['-p', srcZip, 'mind_v13/dem/src/fonts2.c'], {
    encoding: 'latin1', maxBuffer: 1 << 20,
  });
  if (r.status !== 0) throw new Error('cannot read fonts2.c from source zip');
  const table = r.stdout.slice(r.stdout.indexOf('static FFX FFx[]'));
  const re = /\{\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*(\d+)\s*,\s*(-?[\d.]+)f?\s*,\s*(-?[\d.]+)f?\s*,\s*(-?[\d.]+)f?\s*\}/g;
  const events = [];
  let m;
  while ((m = re.exec(table)) !== null) {
    events.push({
      start: Number(m[1]), len: Number(m[2]), text: m[3],
      fx: Number(m[4]), x: Number(m[5]), y: Number(m[6]), scale: Number(m[7]),
    });
  }
  if (events.length !== 68) throw new Error(`FFx parse: expected 68 events, got ${events.length}`);
  writeFileSync(join(workDir, 'unpacked', 'ffx.json'), JSON.stringify(events, null, 1));
  console.log(`fonts2.c: ${events.length} lyric events -> unpacked/ffx.json`);
}

// -- ASCII-art sprite table --------------------------------------------------
// Sprite_Data[16][8*8] is a baked header (dem/fx1/sprs2.h) rather than a pack
// asset: 16 8x8 tiles indexed by block luminance, used by
// Paste_JPEG_Anim_Sprites for the "consume"/"die" parts. Derive it from the
// pinned source the same way as the lyric table.
{
  const srcZip = join(originalsDir, 'mind_src_v13_bug.zip');
  const r = spawnSync('/usr/bin/unzip', ['-p', srcZip, 'mind_v13/dem/fx1/sprs2.h'], {
    encoding: 'latin1', maxBuffer: 1 << 20,
  });
  if (r.status !== 0) throw new Error('cannot read sprs2.h from source zip');
  // strip // comments first: each tile is labelled "// #0".."// #15", whose
  // digits would otherwise be scanned as data
  const body = r.stdout
    .slice(r.stdout.indexOf('Sprite_Data'))
    .replace(/\/\/[^\n]*/g, '');
  const nums = body.match(/-?\d+/g).map(Number);
  // the declaration itself contributes 16, 8, 8 before the initializer
  const data = nums.slice(3);
  if (data.length !== 16 * 64) {
    throw new Error(`sprs2.h parse: expected ${16 * 64} bytes, got ${data.length}`);
  }
  writeFileSync(join(workDir, 'unpacked', 'sprites.json'), JSON.stringify(data));
  console.log(`sprs2.h: 16 sprites (8x8) -> unpacked/sprites.json`);
}

// -- line table --------------------------------------------------------------
// Lines_1[130] in dem/src/lines4.h: the vector artwork the "lines" part
// tumbles. Only xo,yo,x,y are in the header; Scale/Rot are randomized at
// Init_10 time from the demo's own LCG.
{
  const srcZip = join(originalsDir, 'mind_src_v13_bug.zip');
  const r = spawnSync('/usr/bin/unzip', ['-p', srcZip, 'mind_v13/dem/src/lines4.h'], {
    encoding: 'latin1', maxBuffer: 1 << 20,
  });
  if (r.status !== 0) throw new Error('cannot read lines4.h from source zip');
  // start at the initializer itself: the identifiers "Lines_1" and
  // "NB_LINES1" both end in digits the number scan would otherwise pick up
  const decl = r.stdout.indexOf('Lines_1');
  const body = r.stdout.slice(r.stdout.indexOf('{', decl)).replace(/\/\/[^\n]*/g, '');
  const data = body.match(/-?\d+\.?\d*/g).map(Number);
  if (data.length !== 130 * 4) {
    throw new Error(`lines4.h parse: expected ${130 * 4} floats, got ${data.length}`);
  }
  writeFileSync(join(workDir, 'unpacked', 'lines.json'), JSON.stringify(data));
  console.log(`lines4.h: 130 lines -> unpacked/lines.json`);
}
