#!/usr/bin/env node
// textures-vs-trace.mjs — check the texture pipeline against the original's uploads.
//
//   node textures-vs-trace.mjs <oracle-textures.json> <data-dir> <script.txt>
//
// MODE:       CHECK — exits 1 when the predicted upload sequence is not the one the
//             original produced.
// OBSERVABLE: the ordered sequence of glTexImage2D level-0 uploads, by dimensions.
// UNITS:      uploads, in call order. Never a count of textures.
//
// THREE THINGS AT ONCE, from one sequence. The engine uploads textures in the order
// `script.txt`'s [textures] section lists them, at the dimensions of the file it
// resolved, and with a mipmap pyramid or not according to each entry's flag. So the
// sequence pins the LOAD ORDER, the FILE RESOLUTION and the FLAG HANDLING together —
// and it does it without a single pixel being compared.
//
// THE FLAG IS VISIBLE IN THE STREAM, and this is the part worth knowing:
//
//   nomipmap   ->  ONE glTexImage2D at level 0
//   no flag    ->  glTexImage2D at level 0, then gluBuild2DMipmaps, which re-uploads
//                  level 0 AGAIN and then every level down to 1x1
//
// Measured on Genoaux: Black.jpg (16x16, unflagged) produces level 0, then levels
// 0..4; Tunnel.jpg (1024x1024, nomipmap) produces one call. A port that mipmaps
// everything, or nothing, diverges immediately.
//
// DIMENSIONS ARE READ FROM THE JPEG, not from a table, so this also catches a wrong
// .bmp -> .jpg resolution: the materials name `D:\\Textures\\Black.bmp` while the
// script ships `Black.jpg`, and picking the wrong file lands the wrong size in the
// sequence.
//
// `fullscreen` CHANGES HOW A TEXTURE IS LOADED, NOT WHETHER. This gate first read the
// rule as "a fullscreen entry is never uploaded", because filtering the sequence to
// RGB uploads made End_Titles.jpg vanish from it. It does not vanish: it is uploaded
// as FOUR 512x256 RGBA tiles, at exactly its position in [textures] — after Galaxies,
// before Star.
//
// The overlay path then draws those four as a 2x2 grid of screen-space quads under
// glOrtho(0, w, 0, h, -1, 1), with UVs running to s=0.625 and t=0.9375 — which is
// 320/512 and 240/256. So a 640x480 image becomes four 320x240 tiles in power-of-two
// textures, because GL 1.1 has no non-power-of-two textures and 640x480 is neither.
//
// The FIRST four 512x256 RGBA uploads are different again: they precede every script
// texture and are render2texture's targets. Formats are therefore part of the
// sequence here, not a filter applied to it — the earlier version of this check threw
// away the very evidence that would have corrected it.
//
// VALIDATION: TEXTURES_TRACE_SABOTAGE=allmip mipmaps every texture, ignoring the
//             flag. =nomip mipmaps none. =order reverses the [textures] list.
//             =nofullscreen loads a `fullscreen` entry as one ordinary RGB texture
//             instead of four RGBA tiles. =notiles uploads one tile instead of four.
//             All exit 1; a clean run exits 0.
//
// Exit: 0 sequence reproduced · 1 it is not · 77 no oracle artifact (absent)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseScript } from '../js/script.js';

const [oraclePath, dataDir, scriptPath] = process.argv.slice(2);
if (!oraclePath || !dataDir || !scriptPath) {
  console.error('usage: textures-vs-trace.mjs <oracle-textures.json> <data-dir> <script.txt>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir, scriptPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.TEXTURES_TRACE_SABOTAGE ?? '';
const GL_RGB = 6407;
const MIN_TEXTURES = 5;

const uploads = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!Array.isArray(uploads) || !uploads.length) {
  console.error(`${oraclePath}: no uploads (absent)`);
  process.exit(77);
}

/** Width and height from a JPEG's first SOF marker. */
function jpegSize(bytes) {
  let o = 2;
  while (o < bytes.length - 1) {
    if (bytes[o] !== 0xff) { o++; continue; }
    const m = bytes[o + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { h: (bytes[o + 5] << 8) | bytes[o + 6], w: (bytes[o + 7] << 8) | bytes[o + 8] };
    }
    if (m === 0xd8 || m === 0xd9) { o += 2; continue; }
    o += 2 + ((bytes[o + 2] << 8) | bytes[o + 3]);
  }
  return null;
}

// The engine opens `data\Star.jpg` while the archive holds `Data/Star.jpg` and the
// script a third casing, so resolution is case-insensitive by basename.
const onDisk = new Map();
for (const f of readdirSync(dataDir)) onDisk.set(f.toLowerCase(), join(dataDir, f));

const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
let entries = script.textures;
if (SABOTAGE === 'order') entries = [...entries].reverse();

const GL_RGBA = 6408;
const TILE = { w: 512, h: 256 };     // the power-of-two tile a fullscreen image lands in
const RENDER_TARGETS = 4;            // render2texture's own, allocated before anything else

// Predict the whole level-0 sequence, formats included:
//   render targets   4 x 512x256 RGBA, before every script texture
//   nomipmap         1 x (w,h) RGB
//   unflagged        2 x (w,h) RGB   — the direct call, then gluBuild2DMipmaps' level 0
//   fullscreen       4 x 512x256 RGBA — one per 320x240 tile of the image
const predicted = [];
const missing = [];
for (let i = 0; i < RENDER_TARGETS; i++) predicted.push({ name: '<render target>', ...TILE, rgba: true });
for (const t of entries) {
  const path = onDisk.get(t.name.toLowerCase());
  if (!path) { missing.push(t.name); continue; }
  const size = jpegSize(readFileSync(path));
  if (!size) { missing.push(`${t.name} (no SOF marker)`); continue; }
  let full = t.flags.includes('fullscreen');
  if (SABOTAGE === 'nofullscreen') full = false;
  if (full) {
    const tiles = SABOTAGE === 'notiles' ? 1 : 4;
    for (let k = 0; k < tiles; k++) predicted.push({ name: t.name, ...TILE, rgba: true, tile: k });
    continue;
  }
  let mip = !t.flags.includes('nomipmap');
  if (SABOTAGE === 'allmip') mip = true;
  if (SABOTAGE === 'nomip') mip = false;
  predicted.push({ name: t.name, w: size.w, h: size.h });
  if (mip) predicted.push({ name: t.name, w: size.w, h: size.h, fromMipmaps: true });
}

// Every level-0 upload, in order. Formats are compared, not filtered.
const observed = uploads.filter((u) => u.level === 0);

const fail = [];
if (missing.length) fail.push(`unresolved texture file(s): ${missing.join(', ')}`);

// The recording stops before part 2, so it need only be a PREFIX of the prediction —
// asserting equal length would fail for a reason that is about capture length rather
// than about the port.
const n = Math.min(predicted.length, observed.length);
for (let i = 0; i < n; i++) {
  const p = predicted[i], o = observed[i];
  const wantRgba = !!p.rgba;
  const gotRgba = o.format === GL_RGBA;
  if (p.w !== o.w || p.h !== o.h || wantRgba !== gotRgba) {
    fail.push(`upload ${i}: predicted ${p.name} ${p.w}x${p.h} ${wantRgba ? 'RGBA' : 'RGB'}` +
              `${p.fromMipmaps ? ' (mipmap pass)' : ''}${p.tile !== undefined ? ` (tile ${p.tile})` : ''}` +
              `, recorded ${o.w}x${o.h} ${gotRgba ? 'RGBA' : 'RGB'}`);
  }
}
const unseen = predicted.slice(observed.length).filter((p) => !p.fromMipmaps).map((p) => p.name);

console.log(`textures-vs-trace: ${script.textures.length} script texture(s), ` +
            `${observed.length} recorded level-0 upload(s)`);
console.log(`  predicted uploads        ${predicted.length} ` +
            `(${predicted.filter((p) => p.fromMipmaps).length} from mipmap pyramids)`);
console.log(`  compared                 ${n}`);
if (unseen.length) console.log(`  never uploaded in this recording: ${unseen.join(', ')}`);

if (n < MIN_TEXTURES) {
  console.error(`FAIL precondition: only ${n} upload(s) to compare, expected >= ${MIN_TEXTURES}`);
  process.exit(1);
}
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 15)) console.error('  ' + m);
  process.exit(1);
}
console.log('  the upload sequence matches the script order, the files and the mipmap flags');
process.exit(0);
