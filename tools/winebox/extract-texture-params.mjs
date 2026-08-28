#!/usr/bin/env node
// extract-texture-params.mjs — every texture object's size, mip chain and filters.
//
//   node extract-texture-params.mjs <gl.log> --out oracle-texture-params.json
//
// MODE:       EXTRACT — turns a recording into an artifact; it does not judge one.
// OBSERVABLE: per texture name, the level-0 size, how many mip levels were uploaded,
//             and the GL_TEXTURE_MIN_FILTER / GL_TEXTURE_MAG_FILTER in force.
// UNITS:      pixels, and GL filter enums.
//
// WHY MIP LEVELS ARE COUNTED RATHER THAN INFERRED. The engine never calls
// gluBuild2DMipmaps — zero occurrences in the whole recording. It uploads each level
// with its own glTexImage2D, so the chain is visible as `level 0..N` on one texture
// name and a texture with one level is genuinely unmipmapped. That is what makes the
// script's `nomipmap` flag CHECKABLE rather than merely transcribed.
//
// WHAT THE FILTERS SAY, and it is not what the flag suggests. In Genoaux:
//
//   8 textures  512x256, 1 level   MIN = GL_NEAREST                MAG = GL_LINEAR
//   5 textures  various,  1 level  MIN = GL_LINEAR                 MAG = GL_LINEAR
//   3 textures  various,  N levels MIN = GL_LINEAR_MIPMAP_NEAREST  MAG = GL_LINEAR
//
// `nomipmap` does NOT mean GL_NEAREST: Tunnel.jpg is 1024x1024, carries the flag, and
// gets GL_LINEAR. Every GL_NEAREST texture is 512x256 — the size the engine allocates
// for its own overlay tiles and render-to-texture targets. So the filter follows WHO
// CREATED the texture, not what the script said about it.
//
// Exit: 0 wrote the artifact · 2 bad invocation · 77 no textures in the recording
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args.find((a) => !a.startsWith('--'));
const outArg = args.find((a) => a.startsWith('--out'));
const outPath = outArg?.includes('=') ? outArg.split('=')[1] : args[args.indexOf(outArg) + 1];
if (!logPath || !outPath) {
  console.error('usage: extract-texture-params.mjs <gl.log> --out <oracle-texture-params.json>');
  process.exit(2);
}

const FILTER = { 9728: 'GL_NEAREST', 9729: 'GL_LINEAR', 9984: 'GL_NEAREST_MIPMAP_NEAREST',
  9985: 'GL_LINEAR_MIPMAP_NEAREST', 9986: 'GL_NEAREST_MIPMAP_LINEAR', 9987: 'GL_LINEAR_MIPMAP_LINEAR' };
const BIND = /glBindTexture target 3553, texture (\d+)/;
const IMG = /glTexImage2D target 3553, level (\d+), internalformat \d+, width (\d+), height (\d+)/;
const PAR = /glTexParameteri target 3553, pname (\d+), param (-?\d+)/;

const rec = new Map();
let cur = null;
for (const line of readFileSync(logPath, 'utf8').split('\n')) {
  let m = BIND.exec(line);
  if (m) { cur = Number(m[1]); continue; }
  const e = () => {
    if (!rec.has(cur)) rec.set(cur, { name: cur, levels: 0, width: null, height: null, min: null, mag: null });
    return rec.get(cur);
  };
  m = IMG.exec(line);
  if (m && cur != null) {
    const r = e();
    r.levels = Math.max(r.levels, Number(m[1]) + 1);
    if (m[1] === '0') { r.width = Number(m[2]); r.height = Number(m[3]); }
    continue;
  }
  m = PAR.exec(line);
  if (m && cur != null) {
    const r = e();
    if (m[1] === '10241') r.min = Number(m[2]);
    if (m[1] === '10240') r.mag = Number(m[2]);
  }
}

const textures = [...rec.values()].filter((r) => r.width != null || r.min != null)
  .map((r) => ({ ...r, minFilter: FILTER[r.min] ?? r.min, magFilter: FILTER[r.mag] ?? r.mag }));
if (!textures.length) { console.error(`${logPath}: no textures (absent)`); process.exit(77); }

// gluBuild2DMipmaps is never used; the chain is uploaded level by level.
const src = readFileSync(logPath, 'utf8');
const out = {
  source: logPath.split('/').slice(-2).join('/'),
  count: textures.length,
  mipmapped: textures.filter((t) => t.levels > 1).length,
  buildMipmapsCalls: (src.match(/gluBuild2DMipmaps/g) ?? []).length,
  classes: Object.entries(textures.reduce((a, t) => {
    const k = `${t.minFilter} / ${t.magFilter}${t.levels > 1 ? ' (mipmapped)' : ''}`;
    (a[k] ??= []).push(`${t.width}x${t.height}`);
    return a;
  }, {})).map(([k, sizes]) => ({ filters: k, count: sizes.length, sizes: [...new Set(sizes)] })),
  textures: textures.sort((a, b) => a.name - b.name),
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`extract-texture-params: ${out.count} texture(s), ${out.mipmapped} mipmapped, ${out.buildMipmapsCalls} gluBuild2DMipmaps call(s)`);
for (const c of out.classes) console.log(`  ${String(c.count).padStart(2)} x  ${c.filters.padEnd(42)} ${c.sizes.join(', ')}`);
process.exit(0);
