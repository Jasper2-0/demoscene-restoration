#!/usr/bin/env node
// bake-assets.mjs — build web/assets/ from the pinned extraction and one oracle recording.
//
//   node productions/wunderbar/work/tools/bake-assets.mjs <recordingDir> [--pcm=<dir>/wbpcm.bin]
//
// <recordingDir> must come from a run with WB_D3D=1 WB_TEXALL=1 (every texture the engine
// created is then dumped) and have its frame.json (work/tools/d3dframe.mjs).
//
// MODE:       EXTRACT — copies and re-packs; computes nothing.
// OBSERVABLE: (1) texture pixels AS THE ORIGINAL DECODED THEM — level 0 of each named,
//             file-backed texture, read back from Direct3D after ijl10.dll / libpng13.dll
//             filled it. A browser's JPEG decoder is a different decoder; baking from the
//             readback removes that difference instead of measuring it later.
//             (2) the compiled shader bytecode of every (file, macros) pair the engine
//             compiled. (3) the release's own XML, meshes and music, byte for byte.
// UNITS:      textures are stored as zlib-deflated raw rows in Direct3D's byte order
//             (B G R A, top row first); manifest.json gives name, size and format.
//
// PAIRING AND COVERAGE: a texture name that occurs twice must carry identical pixels or
//             the bake stops. Generated textures (the *_Identity maps, AttenuationMap1/2,
//             render targets) are NOT baked: the port must generate them, and their
//             dumps stay in the recording as the oracle for that. Mip levels are not
//             baked either — level n+1 is the floor-average of 2x2 of level n (measured,
//             see NOTES) and the loader rebuilds them.
//
// LIMITATIONS: only textures the engine had created by the recorded frame. Output is
//             the author's artwork and music and is gitignored.
// STATUS:     asset pipeline, 2026-11-28.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(WORK, 'unpacked', 'wunderbar');
const OUT = path.join(WORK, '..', 'web', 'assets');
const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, 'frame.json'))) { console.error('usage: bake-assets.mjs <recordingDir with frame.json>'); process.exit(2); }
const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['tex', 'shaders', 'scenes', 'materials', 'oggs']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

const GENERATED = /(_Identity$|^AttenuationMap\d$|^Temp\d*$|^Normalizer)/;
const manifest = { textures: {}, generated: {}, shaders: [], files: [] };
const seen = new Map();
for (const [ptr, t] of Object.entries(frame.textures)) {
  if (!t.name || t.renderTarget || t.kind !== '2d') continue;
  const level0 = fs.readFileSync(path.join(dir, 'textures', `wbtex_${ptr}_0_0.bin`));
  if (level0.length !== t.width * t.height * t.bytesPerPixel) throw new Error(`${t.name}: ${level0.length} bytes for ${t.width}x${t.height}x${t.bytesPerPixel}`);
  const sha = crypto.createHash('sha256').update(level0).digest('hex');
  const entry = { width: t.width, height: t.height, format: t.format, levels: t.levels, sha256: sha };
  if (GENERATED.test(t.name)) { manifest.generated[t.name] = entry; continue; }
  if (seen.has(t.name)) { if (seen.get(t.name) !== sha) throw new Error(`texture name ${t.name} occurs twice with different pixels`); continue; }
  seen.set(t.name, sha);
  const file = `tex/${sha.slice(0, 16)}.z`;
  fs.writeFileSync(path.join(OUT, file), zlib.deflateSync(level0, { level: 9 }));
  manifest.textures[t.name] = { ...entry, file };
}

// every compiled (file, macros) pair, from the whole run's Compile lines
const trace = fs.readFileSync(path.join(dir, 'wbtrace.log'), 'latin1').split('\n');
const byKey = new Map();
for (const l of trace) {
  const m = l.match(/^Compile #(\d+) file=\.\/DX9Shaders\/(\S+) entry=\S+ profile=(\S+) flags=\S+ macros:(.*) -> bytes=\d+ fnv=(\w+)/);
  if (!m) continue;
  const key = `${m[2]}|${m[4].trim()}`;
  if (byKey.has(key)) { if (byKey.get(key).fnv !== m[5]) throw new Error(`${key} compiled to two different bytecodes`); continue; }
  byKey.set(key, { source: m[2], macros: m[4].trim(), profile: m[3], fnv: m[5], index: Number(m[1]) });
}
const written = new Set();
for (const s of byKey.values()) {
  const file = `shaders/${s.fnv}.bin`;
  if (!written.has(s.fnv)) { fs.copyFileSync(path.join(dir, 'shaders', `wbshader_${String(s.index).padStart(3, '0')}.bin`), path.join(OUT, file)); written.add(s.fnv); }
  manifest.shaders.push({ source: s.source, macros: s.macros, profile: s.profile, file });
}

const copy = (rel) => { fs.copyFileSync(path.join(SRC, rel), path.join(OUT, rel)); manifest.files.push(rel); };
for (const f of ['demo.xml', 'config.xml']) copy(f);
// The Morpher reads these as IMAGES (pixel positions become particle targets), not as
// textures, so they are not in any texture readback; shipped byte for byte.
fs.mkdirSync(path.join(OUT, 'misc'), { recursive: true });
for (let i = 1; i <= 5; i++) copy(`misc/credits${i}.png`);
for (const d of ['scenes', 'materials', 'oggs']) for (const f of fs.readdirSync(path.join(SRC, d)).sort()) if (!f.startsWith('.')) copy(`${d}/${f}`);
// The spectrum's PCM: the track as the ORIGINAL decoded it (its static 2002 libvorbis),
// dumped from its DirectSound buffer by wbhook (WB_PCM=1 -> wbpcm.bin). Neither a current
// libvorbis nor a browser decoder reproduces it sample for sample (NOTES "The spectrum");
// with it the level is exact at every recorded instant. Only the left channel is read by
// the analyser, so only it is shipped.
const pcmArg = process.argv.find((a) => a.startsWith('--pcm='));
if (pcmArg) manifest.pcm = bakePCM(pcmArg.slice(6));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
export function bakePCM(file, out = OUT) {
  const b = fs.readFileSync(file);
  if (b.length % 4) throw new Error(`${file}: ${b.length} bytes is not 16-bit stereo`);
  const st = new Int16Array(b.buffer, b.byteOffset, b.length / 2);
  const left = new Int16Array(st.length / 2);
  for (let i = 0; i < left.length; i++) left[i] = st[2 * i];
  const raw = Buffer.from(left.buffer);
  fs.writeFileSync(path.join(out, 'pcm-left.z'), zlib.deflateSync(raw, { level: 9 }));
  return { file: 'pcm-left.z', frames: left.length, rate: 44100, sha256: crypto.createHash('sha256').update(raw).digest('hex'), sourceSha256: crypto.createHash('sha256').update(b).digest('hex') };
}
const bytes = (p) => fs.readdirSync(p, { recursive: true }).reduce((n, f) => { const s = fs.statSync(path.join(p, f)); return n + (s.isFile() ? s.size : 0); }, 0);
console.log(`baked ${Object.keys(manifest.textures).length} textures (${Object.keys(manifest.generated).length} generated ones left to the port), ${written.size} shader bytecodes for ${manifest.shaders.length} (file, macros) pairs, ${manifest.files.length} files; ${(bytes(OUT) / 1e6).toFixed(1)} MB in web/assets`);
