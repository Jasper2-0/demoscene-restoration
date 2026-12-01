#!/usr/bin/env node
// pack-remaster.mjs — the remaster's replacement textures (coat / Solar's 4x up-rezzes of the credit
// art), from their PNG sources into the JPEG pairs the page loads under ?remaster.
//
//   node productions/contour/work/tools/pack-remaster.mjs           # write web/remaster/*.jpg + manifest.json
//   node productions/contour/work/tools/pack-remaster.mjs --check   # exit 1 if web/remaster/ differs from what the sources give
//
// PURPOSE / INVOCATION: each source PNG (work/remaster/src/<name>-4x.png, gitignored: the artist's
//             files) replaces one FILEDAT texture at 4x its size. It ships as the original stores such
//             textures: a colour JPEG and, when the PNG has alpha, a greyscale alpha JPEG (both at
//             ffmpeg -q:v 2), decoded by the browser (the remaster need not be bit-exact; the port never
//             loads these). manifest.json maps each FILEDAT name to its files, size and the source's
//             sha256, so a re-export of a source is detected.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: work/remaster/src/*.png (the sources) and web/remaster/ (the shipped pairs).
// UNITS:      pixels (width, height), bytes, sha256 per file.
// VALIDATION: --check requires every shipped file to exist with the manifest's sha256 (hermetic: the
//             shipped files are committed) and, when work/remaster/src is present, every source to hash
//             to the manifest's (exit 1 otherwise). REMASTER_SABOTAGE=byte flips a byte of the first
//             shipped file as read, and --check must fail. Each source was compared with the original it replaces, scaled down
//             4x with area filtering (2026-12-01): mean |difference| under 2 levels per colour channel
//             and under 1.2 in alpha for all seven — the same pictures, registered, alpha not inverted. The
//             sharpened credits-tekst (2026-12-01) differs by 3.5 levels at zero offset, 7.6+ one pixel off;
//             credroto-bottom/-top (1024², opaque) by 0.19 / 0.14 at zero offset, 1.6+ one pixel off;
//             abc (2048x512, cropped and resampled as below) by 6.1 at zero offset, 12+ one pixel off.
// FALSE FINDING PREVENTED: a remaster texture silently replaced by a different export (a crop, a
//             shifted or premultiplied alpha) than the one checked.
// LIMITATIONS: JPEG re-encodes the PNGs (q 2); the alpha of cred-thumb/credbk-N is a second JPEG, as
//             the original's is.
// STATUS:     2026-12-01.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const SRC = path.join(PROD, 'work', 'remaster', 'src');
const OUT = path.join(PROD, 'web', 'remaster');
const check = process.argv.includes('--check');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
// FILEDAT name (as assets.js normalises it) → source PNG
const MAP = {
  'credits/credits-tekst.jpg': 'credits-tekst-4x.png',
  'credits/cred-thumb.jpg': 'cred-thumb-4x.png',
  'credits/credroto-bottom.jpg': 'credroto-bottom-4x.png',
  'credits/credroto-top.jpg': 'credroto-top-4x.png',
  // the font sheet: made from coat / Solar's 2170x725 up-rez ("Two-row geometric alphabet strip.png",
  // the sheet as a black band at 4.24x between white margins) by
  //   ffmpeg -i "Two-row geometric alphabet strip.png" -vf "crop=2170:543:0:91,scale=2048:512:flags=lanczos,format=rgb24" abc-4x.png
  'letters/abc.jpg': 'abc-4x.png',
  ...Object.fromEntries([1, 2, 3, 4, 5].map((k) => [`credits/credbk-${k}-image.jpg`, `credbk-${k}-4x.png`])),
};
const haveSrc = fs.existsSync(SRC);
if (!haveSrc && !check) { console.error('SKIP  work/remaster/src missing (the artist\'s source PNGs)'); process.exit(77); }
const probe = (p) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,pix_fmt', '-of', 'json', p])).streams[0];
if (check) {
  const m = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'), 'utf8'));
  let bad = 0, first = true;
  const shaOut = (p) => {
    const b = Buffer.from(fs.readFileSync(p));
    if (first && process.env.REMASTER_SABOTAGE === 'byte') b[b.length >> 1] ^= 0x40;
    first = false;
    return crypto.createHash('sha256').update(b).digest('hex');
  };
  for (const [name, e] of Object.entries(m.textures)) {
    if (MAP[name] !== e.source.file) { console.error(`FAIL  ${name}: manifest names source ${e.source.file}, the map ${MAP[name]}`); bad++; }
    const src = path.join(SRC, e.source.file);
    if (haveSrc && (!fs.existsSync(src) || sha(src) !== e.source.sha256)) { console.error(`FAIL  ${name}: source ${e.source.file} differs from the manifest`); bad++; }
    for (const f of [e.color, e.alpha].filter(Boolean)) if (!fs.existsSync(path.join(OUT, f.file)) || shaOut(path.join(OUT, f.file)) !== f.sha256) { console.error(`FAIL  ${name}: ${f.file} missing or changed`); bad++; }
  }
  console.log(bad ? `FAIL  ${bad} finding(s)` : `PASS  ${Object.keys(m.textures).length} remaster textures: shipped files as recorded${haveSrc ? ', sources unchanged' : ' (sources absent: not compared)'}`);
  process.exit(bad ? 1 : 0);
}
fs.mkdirSync(OUT, { recursive: true });
const textures = {};
for (const [name, file] of Object.entries(MAP)) {
  const src = path.join(SRC, file), base = path.basename(file, '.png');
  const { width, height, pix_fmt } = probe(src);
  const color = `${base}.jpg`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'format=rgb24', '-q:v', '2', path.join(OUT, color)]);
  const e = { width, height, source: { file, sha256: sha(src) }, color: { file: color, sha256: sha(path.join(OUT, color)) } };
  if (/a/.test(pix_fmt.replace('gray', ''))) {
    const alpha = `${base}-alpha.jpg`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'alphaextract,format=gray', '-q:v', '2', path.join(OUT, alpha)]);
    e.alpha = { file: alpha, sha256: sha(path.join(OUT, alpha)) };
  }
  textures[name] = e;
  console.log(`${name}  ←  ${file}  ${width}x${height}${e.alpha ? ' + alpha' : ''}`);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ scale: 4, textures }, null, 1) + '\n');
