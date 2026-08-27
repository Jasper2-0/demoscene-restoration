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
// `fullscreen` TAKES A TEXTURE OUT OF THE LOAD SEQUENCE ENTIRELY, which this gate
// found rather than assumed. Genoaux's End_Titles.jpg (640x480, `fullscreen`) is the
// eighth entry in [textures] and is never uploaded: where it should appear, the
// recording holds Star.jpg's 64x64 instead. So the flag is not only about how the
// texture is drawn — a flagged entry is skipped here and loaded by the overlay path.
// Predicting without it gives 11 uploads against 11 recorded.
//
// The four 512x256 RGBA uploads that bracket the sequence are render2texture's own
// targets, not script textures; they are skipped by format.
//
// VALIDATION: TEXTURES_TRACE_SABOTAGE=allmip mipmaps every texture, ignoring the
//             flag. =nomip mipmaps none. =order reverses the [textures] list.
//             =loadfullscreen puts the `fullscreen` texture back into the load
//             sequence, i.e. states the rule above wrongly. All exit 1; a clean run
//             exits 0.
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
const GL_RGB = 6407;                 // the script's textures; 6408 (RGBA) is a render target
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

// Predict the level-0 sequence: one upload for a nomipmap texture, two for a
// mipmapped one (the direct call, then gluBuild2DMipmaps' own level 0).
const predicted = [];
const missing = [];
for (const t of entries) {
  if (t.flags.includes('fullscreen') && SABOTAGE !== 'loadfullscreen') continue;
  const path = onDisk.get(t.name.toLowerCase());
  if (!path) { missing.push(t.name); continue; }
  const size = jpegSize(readFileSync(path));
  if (!size) { missing.push(`${t.name} (no SOF marker)`); continue; }
  let mip = !t.flags.includes('nomipmap');
  if (SABOTAGE === 'allmip') mip = true;
  if (SABOTAGE === 'nomip') mip = false;
  predicted.push({ name: t.name, ...size });
  if (mip) predicted.push({ name: t.name, ...size, fromMipmaps: true });
}

// The recorded side: level-0 RGB uploads, in order, minus the render targets.
const observed = uploads.filter((u) => u.level === 0 && u.format === GL_RGB);

const fail = [];
if (missing.length) fail.push(`unresolved texture file(s): ${missing.join(', ')}`);

// The recording stops before part 2, so it need only be a PREFIX of the prediction —
// asserting equal length would fail for a reason that is about capture length rather
// than about the port.
const n = Math.min(predicted.length, observed.length);
for (let i = 0; i < n; i++) {
  const p = predicted[i], o = observed[i];
  if (p.w !== o.w || p.h !== o.h) {
    fail.push(`upload ${i}: predicted ${p.name} ${p.w}x${p.h}` +
              `${p.fromMipmaps ? ' (mipmap pass)' : ''}, recorded ${o.w}x${o.h}`);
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
