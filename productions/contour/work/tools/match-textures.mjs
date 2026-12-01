#!/usr/bin/env node
// match-textures.mjs — which FILEDAT JPEG is each texture the original uploaded?
//
//   node productions/contour/work/tools/match-textures.mjs [run] [--map]   (default run: d3d1)
//   --map also writes <run>/texture-map.json: {oracle hash: FILEDAT path} for exact RGB matches
//
// PURPOSE / INVOCATION: for every tex-<hash>.raw an oracle run dumped (d3dtrace.c), decode every
//             JPEG of work/unpacked/filedat with node-canvas (libjpeg-turbo) and report the
//             same-size JPEG whose RGB differs from it in the fewest channels, with the largest
//             difference, and the texture's alpha range.
// MODE:       REPORT — prints; decides nothing, always exits 0 when it ran.
// OBSERVABLE: work/oracle/out/<run>/frames/{tex-*.raw,d3d-*.log}; work/unpacked/filedat/**/*.jpg.
// UNITS:      channels (one 8-bit component of one texel).
// LIMITATIONS: brute force over same-size JPEGs; a texture built from two JPEGs (colour + alpha)
//             matches its colour JPEG on RGB only.
// STATUS:     2026-11-30.
import fs from 'node:fs'; import path from 'node:path';
import { createCanvas, loadImage } from 'canvas';
const U = 'productions/contour/work/unpacked/filedat', T = `productions/contour/work/oracle/out/${process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'd3d1'}/frames`;
const MAP = {};
const jpgs = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jpg$/i.test(e.name)) jpgs.push(p); } }; walk(U);
const dec = {};
for (const j of jpgs) { const img = await loadImage(fs.readFileSync(j)); const c = createCanvas(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, 0, 0); dec[j] = { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data }; }
const texs = fs.readdirSync(T).filter((f) => f.startsWith('tex-'));
const defs = {}; for (const f of fs.readdirSync(T).filter((f) => f.startsWith('d3d-'))) for (const l of fs.readFileSync(path.join(T, f), 'utf8').split('\n')) if (l.startsWith('TEXDEF')) { const [, h, w, hh] = l.split(' '); defs[h] = { w: +w, h: +hh }; }
for (const t of texs) {
  const h = t.slice(4, 20); const raw = fs.readFileSync(path.join(T, t)); const { w, h: hh } = defs[h];
  let best = null;
  for (const [j, D] of Object.entries(dec)) {
    if (D.w !== w || D.h !== hh) continue;
    let rgbDiff = 0, maxd = 0;
    for (let i = 0; i < w * hh; i++) for (let k = 0; k < 3; k++) { const a = raw[i * 4 + (2 - k)], b = D.d[i * 4 + k]; const dd = Math.abs(a - b); if (dd) rgbDiff++; if (dd > maxd) maxd = dd; }
    if (!best || rgbDiff < best.rgbDiff) best = { j: path.relative(U, j), rgbDiff, maxd };
  }
  // alpha summary
  let amin = 255, amax = 0; for (let i = 0; i < w * hh; i++) { amin = Math.min(amin, raw[i * 4 + 3]); amax = Math.max(amax, raw[i * 4 + 3]); }
  if (best && best.rgbDiff === 0) MAP[h] = 'c:\\todemo\\data\\' + best.j.replace(/\//g, '\\');
  console.log(h, `${w}x${hh}`, `alpha ${amin}..${amax}`, best ? `${best.j} differing channels ${best.rgbDiff} max ${best.maxd}` : 'NO SIZE MATCH');
}

if (process.argv.includes('--map')) { fs.writeFileSync(path.join(T, '..', 'texture-map.json'), JSON.stringify(MAP, null, 1)); console.log(`wrote ${Object.keys(MAP).length} entries to ${path.join(T, '..', 'texture-map.json')}`); }
