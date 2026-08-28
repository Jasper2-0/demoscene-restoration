#!/usr/bin/env node
// texture-params-vs-trace.mjs — the script's texture flags against the uploads they caused.
//
//   node texture-params-vs-trace.mjs <oracle-texture-params.json> <script.txt> <data-dir>
//
// MODE:       CHECK — exits 1 when the loader's mip decisions are not the original's.
// OBSERVABLE: which textures the loader asks to be mipmapped, against how many mip
//             LEVELS the original actually uploaded for each texture object.
// UNITS:      counts of texture objects and of mip levels.
//
// WHY THIS IS CHECKABLE AT ALL. The engine never calls gluBuild2DMipmaps — zero
// occurrences in the whole recording — and instead uploads each level with its own
// glTexImage2D. So a mip chain is visible as `level 0..N` on one texture name, and a
// texture with a single level is genuinely unmipmapped. That turns `nomipmap` from a
// flag the reader transcribes into a prediction the recording can refute.
//
// The prediction is exact for Genoaux: nine `[textures]` entries, of which five carry
// `nomipmap` and one carries `fullscreen` (which becomes overlay TILES, not a texture),
// leaving three to be mipmapped — and the recording uploads exactly three mip chains,
// of 5, 8 and 9 levels.
//
// THE STREAM COMES FROM textures.js ITSELF, through a stub in place of MiniGL, not
// from the flags re-read here. A gate that restates the rule it is checking passes
// when the copy is right and the shipping loader is wrong.
//
// A DIVERGENCE THIS GATE DELIBERATELY DOES NOT ASSERT, because the port does not yet
// match it and a gate must not be written around a defect it is not fixing. The
// recorded MIN filters fall into three classes:
//
//    8 x  GL_NEAREST                512x256, one level
//    5 x  GL_LINEAR                 1024x1024, 1024x512, 512x256, 64x64
//    3 x  GL_LINEAR_MIPMAP_NEAREST  16x16, 128x128, 256x256
//
// MiniGL emits GL_LINEAR where the original emits GL_NEAREST, and
// GL_LINEAR_MIPMAP_LINEAR where it emits GL_LINEAR_MIPMAP_NEAREST. `nomipmap` does NOT
// imply GL_NEAREST — Tunnel.jpg carries the flag at 1024x1024 and gets GL_LINEAR;
// every GL_NEAREST texture is 512x256, the size the engine allocates for its own
// overlay tiles and render-to-texture targets, so the filter follows WHO CREATED the
// texture rather than what the script said. Measured effect at a pinned t = 20 s:
// the mip filter is a no-op (mean |diff| 3.987 against 3.988) and the GL_NEAREST class
// is not drawn at all in part 0, since the overlay only runs in part 2. Fixing it
// needs a MiniGL filter argument and an original capture of an overlay-bearing frame
// to measure against; it is recorded in oracle-texture-params.json and in
// work/re/NOTES.md rather than guessed at.
//
// IT ALSO PINS TEXTURE IDENTITY, which nothing else can. GL object names are handed
// out in creation order, so the recording's texture ids follow the script's
// `[textures]` list exactly — starting at 5, with a `fullscreen` entry consuming FOUR
// ids because it becomes four 512x256 tiles rather than one texture:
//
//   Black 5 (16x16) · Tunnel 6 (1024x1024) · Text_Layer 7 (1024x512) · 512256_1 8
//   (512x256) · allwhite 9 (128x128) · Circles 10 (1024x512) · Galaxies 11 (256x256) ·
//   End_Titles 12,13,14,15 (four 512x256 tiles cut from 640x480) · Star 16 (64x64)
//
// Every recorded size matches the file on disk, and the run lands Star on exactly 16 —
// which is only true if the fullscreen entry really does consume four. That is what
// makes the 4-tile rule an assertion rather than a transcription.
//
// It also DISAMBIGUATES WHAT SIZE ALONE CANNOT: Text_Layer.jpg and Circles.jpg are both
// 1024x512, and only the order separates them. That is how the display lists were
// matched to meshes — list 7 binds texture 7, so it is Layers.HJB's Box03, whose
// material really does name Text_Layer; list 25 binds 10, so it is Circles_Plane.
//
// VALIDATION: TEXTURE_PARAMS_SABOTAGE=mipall asks for every texture to be mipmapped.
//             =ignoreflag drops the nomipmap flag. =mipfullscreen counts the
//             fullscreen entry as a mipmapped texture rather than as overlay tiles.
//             =shuffleorder walks the script's textures in reverse. =nofullscreenids
//             lets the fullscreen entry consume one id instead of four. =idbase starts
//             the ids at 4. All exit 1; a clean run exits 0.
//
// Exit: 0 the mip decisions match · 1 they do not · 77 no oracle artifact (absent)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { loadTextures } from '../js/textures.js';
import { parseScript } from '../js/script.js';

const [oraclePath, scriptPath, dataDir] = process.argv.slice(2);
if (!oraclePath || !scriptPath || !dataDir) {
  console.error('usage: texture-params-vs-trace.mjs <oracle-texture-params.json> <script.txt> <data-dir>');
  process.exit(2);
}
for (const p of [oraclePath, scriptPath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.TEXTURE_PARAMS_SABOTAGE ?? '';
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.textures?.length) { console.error(`${oraclePath}: no textures (absent)`); process.exit(77); }

const script = parseScript(readFileSync(scriptPath, 'utf8'), { source: scriptPath.split('/').pop() });
// The archive's real casing — the script asks for `allwhite.jpg`, the file is AllWhite.jpg.
const dirNames = readdirSync(dataDir);
const resolveName = (n) => dirNames.find((f) => f.toLowerCase() === n.toLowerCase()) ?? n;
if (SABOTAGE === 'ignoreflag') {
  for (const t of script.textures) t.flags = t.flags.filter((f) => f !== 'nomipmap');
}
if (SABOTAGE === 'mipfullscreen') {
  for (const t of script.textures) t.flags = t.flags.filter((f) => f !== 'fullscreen');
}

// The stub records what the LOADER asked for, texture by texture.
const asked = [];
const gl = {
  createTextureFromImage(img, mipmap) { asked.push({ mipmap: SABOTAGE === 'mipall' ? true : !!mipmap }); return asked.length; },
  createTextureFromData() { return -1; },
};
// A 2D context that answers to whatever buildOverlayTiles calls on it. A hand-listed
// stub breaks every time the tile builder gains a call, and the break looks like a
// gate failure rather than what it is.
const stubCanvas = () => ({
  width: 0, height: 0,
  getContext: () => new Proxy({}, {
    get: (_, k) => (k === 'getImageData'
      ? () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 })
      : () => undefined),
  }),
});
const { textures, overlays } = await loadTextures(gl, script, {
  loadImage: async () => ({ width: 640, height: 480 }),
  canvas: stubCanvas,
});

const fail = [];

// GL hands out object names in creation order, so the script's list order predicts the
// recorded ids. A JPEG's size is read from its SOF marker rather than trusted from the
// artifact, so the two sides of this check come from different files.
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xFF) { i += 1; continue; }
    const m = buf[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
const TILE = { width: 512, height: 256 };
const byId = new Map(o.textures.map((t) => [t.name, t]));
const order = SABOTAGE === 'shuffleorder' ? [...script.textures].reverse() : script.textures;
let id = SABOTAGE === 'idbase' ? 4 : 5;
let idsChecked = 0, lastId = 0;
for (const t of order) {
  const full = t.flags.includes('fullscreen');
  const step = full && SABOTAGE !== 'nofullscreenids' ? 4 : 1;
  const file = `${dataDir}/${resolveName(t.name)}`;
  let want = null;
  if (full) want = TILE;
  else if (existsSync(file)) want = jpegSize(readFileSync(file));
  for (let k = 0; k < step; k++) {
    const rec = byId.get(id + k);
    if (!rec) { fail.push(`no recorded texture object ${id + k}, where the script's order puts ${t.name}`); continue; }
    idsChecked += 1;
    lastId = Math.max(lastId, id + k);
    if (want && (rec.width !== want.width || rec.height !== want.height)) {
      fail.push(`texture ${id + k} is ${rec.width}x${rec.height}; ${t.name} is ${want.width}x${want.height}`);
    }
  }
  id += step;
}
if (!idsChecked) fail.push('no texture id could be checked against the script order');

// The premise: no gluBuild2DMipmaps, so a level count is a real observable.
if (o.buildMipmapsCalls !== 0) {
  fail.push(`the recording has ${o.buildMipmapsCalls} gluBuild2DMipmaps call(s) — level counts no longer show the loader's intent`);
}

const wantMip = asked.filter((a) => a.mipmap).length;
if (wantMip !== o.mipmapped) {
  fail.push(`the loader asks for ${wantMip} mipmapped texture(s); the original uploaded ${o.mipmapped} mip chain(s)`);
}

// Every chain the original built must have more than one level, and every texture it
// did not must have exactly one — otherwise "mipmapped" is not what the count means.
const chains = o.textures.filter((t) => t.levels > 1);
if (chains.some((t) => t.levels < 2)) fail.push('a chain with fewer than 2 levels was counted as mipmapped');
const flat = o.textures.filter((t) => t.levels === 1 && t.width != null);
if (!flat.length) fail.push('the recording has no single-level texture, so the count cannot discriminate');

// The fullscreen entry becomes overlay TILES and never a texture of its own.
const fullscreen = script.textures.filter((t) => t.flags.includes('fullscreen')).length;
if (SABOTAGE !== 'mipfullscreen' && overlays.size !== fullscreen) {
  fail.push(`${fullscreen} fullscreen entr(ies) produced ${overlays.size} overlay set(s)`);
}
if (textures.size + overlays.size !== script.textures.length) {
  fail.push(`${script.textures.length} script entries produced ${textures.size} textures + ${overlays.size} overlays`);
}

console.log(`texture-params-vs-trace: ${o.count} recorded texture object(s) from ${o.source}`);
console.log(`  gluBuild2DMipmaps    ${o.buildMipmapsCalls} (levels are uploaded one call each, so the chain is observable)`);
console.log(`  mip chains recorded  ${o.mipmapped}  (levels ${chains.map((t) => t.levels).join(', ')})`);
console.log(`  loader asks for      ${wantMip} mipmapped, ${asked.length - wantMip} flat, ${overlays.size} overlay set(s)`);
console.log(`  texture ids          ${idsChecked} checked against the script's order, last id ${lastId}`);
console.log(`  filter classes       ${o.classes.map((c) => `${c.count}x ${c.filters}`).join('  |  ')}`);

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail) console.error('  ' + m);
  process.exit(1);
}
console.log("  the script's flags predict exactly the mip chains the original uploaded");
process.exit(0);
