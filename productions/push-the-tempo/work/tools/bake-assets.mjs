#!/usr/bin/env node
// bake-assets.mjs — build web/assets/ from the pinned extraction and the oracle recordings.
//
//   node productions/push-the-tempo/work/tools/bake-assets.mjs [recordingDir ...]   # default: every work/oracle/out/g*
//
// Each recording must come from work/oracle/record.sh (WB_D3D=1 WB_TEXALL=1: every texture
// the engine created by the recorded frame is dumped, every mip level) and have frame.json.
//
// MODE:       EXTRACT — copies and re-packs; computes nothing but the shader naming below.
// OBSERVABLE: (1) texture pixels AS THE ORIGINAL BUILT THEM, every mip level, read back
//             from Direct3D after ijl10.dll / libpng13.dll decoded the file and the engine
//             resized it to a power of two and built its mip chain. A browser's decoders
//             and resampler are different code; baking the readback removes that
//             difference instead of measuring it later. Names come from the engine's own
//             log, interleaved by ptthook (frame.json textures[].name).
//             (2) the compiled bytecode of every shader the engine created (wbshader_*),
//             named by source file (below). (3) the release's XML, meshes and music, byte
//             for byte.
// UNITS:      textures: zlib-deflated raw rows in Direct3D's byte order (B G R A, top row
//             first), all levels concatenated, level 0 first; manifest.json gives sizes.
//
// PAIRING AND COVERAGE: a texture name that occurs in several recordings must carry
//             identical pixels at every level or the bake stops; likewise a shader fnv.
//             SHADER NAMES: the engine compiles at load and creates the Direct3D object on
//             first use, so no log line names a created blob. Each blob is matched to the
//             DX9Shaders source whose USED inputs and uniforms (comments stripped; a name
//             counts as used when it occurs in the body outside its declaration) equal the
//             blob's declared inputs (dcl usages) and constant table exactly. A blob that
//             matches no source, or more than one, stops the bake — never guessed.
//             HEAP READS: where the original's mesh build reads past the end of its own UV
//             array (web/js/engine/mesh.js `unknown`, work/re/mesh.md), the floats it
//             produced are taken from the recorded vertex buffers — OBSERVED values, not
//             computed — and the bake stops unless every recording that draws the mesh
//             carries the same bits. Draws are paired to meshes by vertex count, index count
//             and the bit patterns of the first three positions.
//             Generated textures (*_Identity, Temp*, render targets) are NOT baked: the
//             port generates them, and their dumps stay in the recordings as its oracle.
//
// VALIDATION: BAKE_SABOTAGE=ctab drops one constant from every blob's table before naming,
//             which must stop the bake (exit 1): naming that survives a corrupted table is
//             not checking the table.
// LIMITATIONS: only what the engine had created by each recorded frame; a shader first
//             used after the last recording is absent (the port then throws by name).
//             Output is the authors' artwork and music and is gitignored.
// STATUS:     asset pipeline, 2026-11-29.
//
// Exit: 0 baked · 1 a pairing/naming check failed · 2 bad invocation.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseShader } from '../../../../shared/d3d9/js/bytecode.js';
import { parseSurf } from '../../web/js/engine/surf.js';
import { buildSurface, surfaceAttrsFromXml } from '../../web/js/engine/mesh.js';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(WORK, 'unpacked', 'push-the-tempo', 'Push_the_tempo_by_Solar');
const OUT = path.join(WORK, '..', 'web', 'assets');
const OUTDIR = path.join(WORK, 'oracle', 'out');
const SABOTAGE = process.env.BAKE_SABOTAGE ?? '';
let dirs = process.argv.slice(2);
if (!dirs.length) dirs = fs.readdirSync(OUTDIR).filter((n) => /^[gf]\d/.test(n) && fs.existsSync(path.join(OUTDIR, n, 'frame.json'))).map((n) => path.join(OUTDIR, n));
if (!dirs.length) { console.error('no recordings with frame.json'); process.exit(2); }
const fail = (m) => { console.error(`FAIL  ${m}`); process.exit(1); };

// ---- shader sources: used inputs and uniforms -------------------------------------------
const USAGE = { POSITION: 0, BLENDWEIGHT: 1, BLENDINDICES: 2, NORMAL: 3, PSIZE: 4, TEXCOORD: 5, TANGENT: 6, BINORMAL: 7, COLOR: 10 };
function sourceInfo(file) {
  const text = fs.readFileSync(path.join(SRC, 'DX9Shaders', file), 'latin1').replace(/\r/g, '').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const kind = file.endsWith('.vsh') ? 'vs' : 'ps';
  // globals: `type a, b, c;` at line start, outside main (blur.vsh declares eight on one line)
  const decls = [...text.slice(0, text.search(/\bmain\s*\(/)).matchAll(/^\s*(?:uniform\s+)?(?:float[234]?(?:x[234])?|half[234]?|sampler2D|samplerCUBE|sampler3D)\s+([\w\s,]+);/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim()));
  const main = text.slice(text.search(/\bmain\s*\(/));
  const params = main.slice(main.indexOf('(') + 1, main.indexOf(')'));
  const body = main.slice(main.indexOf(')') + 1);
  const used = (name) => new RegExp(`\\b${name}\\b`).test(body);
  const uniforms = new Set(decls.filter(used));
  const inputs = new Set();
  if (kind === 'vs') for (const p of params.split(',')) {
    const m = p.match(/(\w+)\s*:\s*([A-Z]+)(\d*)/); if (!m) continue;
    if (used(m[1])) inputs.add(`${USAGE[m[2]]}:${Number(m[3] || 0)}`);
  }
  const literals = new Set([...body.matchAll(/\b\d+\.\d*(?:e[-+]?\d+)?f?|\b\d+(?=\s*[,)])/gi)].map((m) => Math.fround(parseFloat(m[0]))));
  return { file, kind, uniforms, inputs, literals };
}
const sources = fs.readdirSync(path.join(SRC, 'DX9Shaders')).filter((f) => /\.(vsh|psh)$/.test(f)).sort().map(sourceInfo);
const eq = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
function nameBlob(bytes) {
  const sh = parseShader(bytes);
  const kind = sh.kind;
  const ctab = new Set((sh.ctab?.constants ?? []).map((c) => c.name));
  if (SABOTAGE === 'ctab' && ctab.size) ctab.delete([...ctab][0]);
  const inputs = new Set(kind === 'vs' ? sh.dcl.filter((d) => d.type === 1).map((d) => `${d.usage}:${d.usageIndex}`) : []);
  let hits = sources.filter((s) => s.kind === kind && eq(s.uniforms, ctab) && (kind === 'ps' || eq(s.inputs, inputs)));
  // tie-break (debug.psh and shadow.psh use nothing at all): the blob's `def` immediates
  // must all be literals of the source (debug returns 1,1,1,1; shadow 0.1,0.1,0.1,0)
  if (hits.length > 1) {
    const defs = [...sh.def.values()].flat().map((x) => Math.fround(x)).filter((x) => x !== 0);
    hits = hits.filter((h) => defs.every((x) => h.literals.has(x)));
  }
  return { kind, hits: hits.map((h) => h.file), ctab: [...ctab].sort(), inputs: [...inputs].sort() };
}

// ---- gather ---------------------------------------------------------------------------
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['tex', 'shaders']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const GENERATED = /(_Identity$|^Temp\d*$)/;
const manifest = { textures: {}, generated: {}, shaders: [], files: [], recordings: dirs.map((d) => path.basename(d)) };
const texSeen = new Map(); const shaderSeen = new Map();
for (const dir of dirs) {
  const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
  for (const [ptr, t] of Object.entries(frame.textures)) {
    if (!t.name || t.renderTarget || t.kind !== '2d') continue;
    const levels = [];
    for (let lv = 0, w = t.width, h = t.height; lv < t.levels; lv++, w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) {
      const p = path.join(dir, 'textures', `wbtex_${ptr}_0_${lv}.bin`);
      if (!fs.existsSync(p)) fail(`${path.basename(dir)}: ${t.name} level ${lv} not dumped`);
      const b = fs.readFileSync(p);
      if (b.length !== w * h * t.bytesPerPixel) fail(`${t.name} level ${lv}: ${b.length} bytes for ${w}x${h}x${t.bytesPerPixel}`);
      levels.push(b);
    }
    const all = Buffer.concat(levels);
    // the hash that must agree across recordings EXCLUDES a 1x1 last level: that level of
    // the two 2048x512 overlays (loeigroot, a_loeigroot) reads back different bytes in
    // every recording — the engine's mip build evidently never writes it (OBSERVED:
    // g1..g20, all other levels identical). It is baked from the first recording and
    // flagged unstableLastLevel; nothing samples a 1x1 level of a full-screen overlay.
    const last = levels.at(-1); const stableLen = all.length - (levels.length > 1 && last.length === t.bytesPerPixel ? last.length : 0);
    const sha = crypto.createHash('sha256').update(all.subarray(0, stableLen)).digest('hex');
    const entry = { width: t.width, height: t.height, format: t.format, levels: t.levels, sha256: sha };
    if (GENERATED.test(t.name)) { manifest.generated[t.name] = entry; continue; }
    const key = t.name.toLowerCase();
    if (texSeen.has(key)) {
      const prev = texSeen.get(key);
      if (prev.sha !== sha) fail(`texture ${t.name} differs between recordings`);
      if (!prev.lastLevel.equals(last)) manifest.textures[prev.name].unstableLastLevel = true;
      continue;
    }
    texSeen.set(key, { sha, lastLevel: last, name: t.name });
    const file = `tex/${sha.slice(0, 16)}.z`;
    fs.writeFileSync(path.join(OUT, file), zlib.deflateSync(all, { level: 9 }));
    manifest.textures[t.name] = { ...entry, file };
  }
  for (const [ptr, s] of Object.entries(frame.shaders)) {
    if (!s.bytecode) continue;
    const bytes = fs.readFileSync(path.join(dir, s.bytecode));
    const fnv = crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    if (shaderSeen.has(fnv)) continue;
    const named = nameBlob(new Uint8Array(bytes));
    if (named.hits.length !== 1) fail(`${path.basename(dir)} ${s.source}: ${named.hits.length ? `ambiguous between ${named.hits.join(', ')}` : 'matches no source'} (constants ${named.ctab.join(',')}; inputs ${named.inputs.join(',')})`);
    shaderSeen.set(fnv, named.hits[0]);
    const file = `shaders/${fnv}.bin`;
    fs.writeFileSync(path.join(OUT, file), bytes);
    manifest.shaders.push({ source: named.hits[0], kind: named.kind, file });
  }
}
// ---- heap reads: the recorded values of the floats the port cannot compute ------------------
manifest.heapReads = {};
const frames = new Map(dirs.map((dir) => [dir, JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8')).ops.filter((o) => o.op === 'drawIndexed')]));
const dumps = new Map();
const dump = (dir, file) => { const k = path.join(dir, file); if (!dumps.has(k)) dumps.set(k, fs.readFileSync(k)); return dumps.get(k); };
const sceneDir = path.join(SRC, 'scenes');
for (const dname of fs.readdirSync(sceneDir)) {
  const d = path.join(sceneDir, dname); if (!fs.statSync(d).isDirectory()) continue;
  for (const x of fs.readdirSync(d).filter((n) => /\.xml$/i.test(n))) {
    const xml = fs.readFileSync(path.join(d, x), 'latin1');
    for (const m of xml.matchAll(/<NODE NAME="([^"]+)" TYPE="model"/g)) {
      const name = m[1]; const surfPath = path.join(d, `${name}.surf`); if (!fs.existsSync(surfPath)) continue;
      const surf = parseSurf(new Uint8Array(fs.readFileSync(surfPath)));
      for (const blendWeights of [false, true]) {
        const b = buildSurface(surf, surfaceAttrsFromXml(xml, name), { blendWeights });
        const unk = []; for (let i = 0; i < b.unknown.length; i++) if (b.unknown[i]) unk.push(i);
        if (!unk.length) continue;
        const stride = b.strideFloats * 4; let seen = null;
        for (const dir of dirs) {
          for (const o of frames.get(dir)) {
            if (o.numVertices !== b.vertexCount || o.prims * 3 !== b.indices.length) continue;
            const s0 = o.streams.find((x) => x.stream === 0); if (!s0 || s0.stride !== stride) continue;
            const buf = dump(dir, s0.file);
            const bits = new Uint32Array(buf.buffer, buf.byteOffset, buf.length >> 2);
            const mine = new Uint32Array(b.vertices.buffer);
            if (![0, 1, 2].every((k) => [0, 1, 2].every((c) => bits[k * b.strideFloats + c] === mine[k * b.strideFloats + c]))) continue;
            const vals = unk.map((i) => bits[i]);
            if (seen && vals.some((v, k) => v !== seen[k])) fail(`${dname}/${name}: the heap-read floats differ between recordings`);
            seen = vals;
          }
        }
        if (seen) manifest.heapReads[`${dname}/${name}${blendWeights ? '#blend' : ''}`.toLowerCase()] = unk.map((i, k) => [i, seen[k]]);
      }
    }
  }
}

const bySource = new Map();
for (const s of manifest.shaders) { if (bySource.has(s.source)) fail(`two different blobs both named ${s.source}`); bySource.set(s.source, s.file); }

// ---- the release's own files -----------------------------------------------------------
const copy = (rel) => { fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true }); fs.copyFileSync(path.join(SRC, rel), path.join(OUT, rel)); manifest.files.push(rel); };
copy('config.xml'); copy('track.ogg');
for (const d of ['scenes', 'materials']) for (const f of fs.readdirSync(path.join(SRC, d), { recursive: true }).sort()) { const rel = path.join(d, f); if (fs.statSync(path.join(SRC, rel)).isFile() && /\.(xml|surf)$/i.test(f)) copy(rel.split(path.sep).join('/')); }
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
const bytes = (p) => fs.readdirSync(p, { recursive: true }).reduce((n, f) => { const st = fs.statSync(path.join(p, f)); return n + (st.isFile() ? st.size : 0); }, 0);
console.log(`heap reads taken from the recordings for: ${Object.entries(manifest.heapReads).map(([k, v]) => `${k} (${v.length} floats)`).join(', ') || 'none'}`);
console.log(`baked from ${dirs.length} recording(s): ${Object.keys(manifest.textures).length} textures (${Object.keys(manifest.generated).length} generated ones left to the port), ${manifest.shaders.length} shaders [${manifest.shaders.map((s) => s.source).join(' ')}], ${manifest.files.length} files; ${(bytes(OUT) / 1e6).toFixed(1)} MB`);
