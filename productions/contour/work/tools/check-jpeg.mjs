#!/usr/bin/env node
// check-jpeg.mjs — does the port's JPEG decoder give exactly libjpeg's pixels for every FILEDAT JPEG?
//
//   node productions/contour/work/tools/check-jpeg.mjs
//   JPEG_SABOTAGE=idct  node productions/contour/work/tools/check-jpeg.mjs   # must exit 1
//   JPEG_SABOTAGE=fancy node productions/contour/work/tools/check-jpeg.mjs   # must exit 1
//
// PURPOSE / INVOCATION: web/js/engine/jpeg.js is a pure-JS decoder meant to reproduce the IJG
//             libjpeg default decode path (ISLOW IDCT, fancy upsampling, jdcolor YCbCr->RGB) so the
//             port gets contour.exe's textures in any browser. This decodes every JPEG listed in
//             work/verify/filedat-manifest.json from work/unpacked/filedat/ with jpeg.js AND with
//             node-canvas (libjpeg-turbo, whose ISLOW + fancy-upsampling output equals IJG 6b's),
//             and compares R, G, B of every pixel. Run from the repo root so `canvas` resolves.
// MODE:       CHECK — exit 1 if any channel of any pixel differs, if dimensions differ, if jpeg.js
//             throws, or if the number of files compared is not the manifest's JPEG count; exit 77
//             if the unpacked files (extract-filedat.mjs) or the canvas package are absent.
// OBSERVABLE: the RGB bytes jpeg.js returns (rgb) and canvas getImageData's RGBA after drawImage of
//             the same bytes (A is 255 for a JPEG and is ignored).
// UNITS:      files; channels (one R, G or B byte of one pixel); pixel values 0..255.
// PAIRING AND COVERAGE: one pair per manifest JPEG name (the manifest's 43 unique names are 40 JPEGs,
//             one MP3 and two .bin scenes; the duplicate record saftext/fx12.jpg counts once). The
//             count compared, the total pixels and channels compared, and per-file sampling are
//             printed, so a zero-file run cannot pass. The corpus covers 4:4:4, 4:2:0 (h2v2 fancy),
//             1-component grayscale, DRI 4/8/32/64 restart intervals and 25 files with an APP2 ICC
//             profile (plus JFIF APP0, APP13 and Adobe APP14). Of the 12 2x2 files, letters/abc.jpg
//             is achromatic (R=G=B everywhere: flat chroma), so it does not exercise the upsampler.
// VALIDATION: JPEG_SABOTAGE=idct loads jpeg.js with the IDCT's final-pass DESCALE rounding constant
//             set to 0 (truncation); JPEG_SABOTAGE=fancy loads it with the h2v2 fancy upsampler's
//             "+7" rounding turned into "+8". The source text is patched in memory (the replacement
//             must hit exactly once, else exit 1) and imported from a data: URL, as the honest run
//             imports it too; the check must
//             then fail. Seen to fail on both, 2026-11-30 (idct: 40 files, 12,019,187 channels;
//             fancy: 11 files, 148,849 channels). The honest run asserts every hook still matches
//             exactly once, so a hook broken by a reformat turns the gate red instead of faking a bite.
// FALSE FINDING PREVENTED: "the port's textures are the original's" resting on a decoder that is
//             only close — a browser's decoder colour-manages ICC-tagged files and uses its own
//             IDCT and upsampling, so off-by-one channels (or a tinted ICC file) would pass any
//             visual review and every tolerance-based comparison.
// LIMITATIONS: the reference is libjpeg-turbo, not the exe; the link from contour.exe's decoder to
//             IJG 6b's numbers rests on node-canvas reproducing 20 of the original's uploaded
//             textures with zero differing channels (match-textures.mjs). Only paths the corpus
//             exercises are proven: no h2v1 (4:2:2), int_upsample, multi-scan, 16-bit DQT, RGB/Adobe
//             transform-0 colour files, or sizes that are not MCU multiples. Turbo's h1v2 fancy
//             upsampling differs from 6b's and would make this reference wrong for 1x2 chroma.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const DIR = path.join(PROD, 'work', 'unpacked', 'filedat');
const MANIFEST = path.join(PROD, 'work', 'verify', 'filedat-manifest.json');
const DECODER = path.join(PROD, 'web', 'js', 'engine', 'jpeg.js');
const SABOTAGE = process.env.JPEG_SABOTAGE ?? '';

const PATCHES = {
  idct: ['const PASS2_ROUND = 1 << (PASS2_SHIFT - 1);', 'const PASS2_ROUND = 0;'],
  // the h2v2Fancy inner-loop line (the first-column copy is followed by `let lastcolsum`).
  fancy: ['nextcolsum + 7) >> 4;\n    lastcolsum', 'nextcolsum + 8) >> 4;\n    lastcolsum'],
};

const names = [...new Set(JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).files.map((f) => f.name))]
  .filter((n) => /\.jpe?g$/i.test(n)).sort();
if (!fs.existsSync(DIR) || !names.some((n) => fs.existsSync(path.join(DIR, n)))) {
  console.log(`SKIP  no FILEDAT JPEGs under ${path.relative(process.cwd(), DIR)} — run extract-filedat.mjs first`);
  process.exit(77);
}
let canvas;
try { canvas = await import('canvas'); } catch {
  console.log('SKIP  the canvas package is not installed (npm install)');
  process.exit(77);
}

// The decoder is always loaded from its source text through a data: URL, so the sabotaged and the
// honest run take the same path (and node does not reparse web/ as CommonJS first).
let src = fs.readFileSync(DECODER, 'utf8');
// Every sabotage hook must still hit exactly once on the HONEST run too: a hook that stopped
// matching (a reformat of jpeg.js) would otherwise exit 1 under sabotage and pass as a "bite".
for (const [mode, [from]] of Object.entries(PATCHES)) {
  const hits = src.split(from).length - 1;
  if (hits !== 1) { console.log(`FAIL  sabotage hook ${mode}: pattern found ${hits} times in jpeg.js, expected 1`); process.exit(1); }
}
if (SABOTAGE) {
  const patch = PATCHES[SABOTAGE];
  if (!patch) { console.error(`unknown JPEG_SABOTAGE=${SABOTAGE} (${Object.keys(PATCHES).join(', ')})`); process.exit(2); }
  const hits = src.split(patch[0]).length - 1;
  if (hits !== 1) { console.log(`FAIL  sabotage ${SABOTAGE}: pattern found ${hits} times, expected 1`); process.exit(1); }
  src = src.replace(patch[0], patch[1]);
  console.log(`SABOTAGE ${SABOTAGE}: ${JSON.stringify(patch[0])} -> ${JSON.stringify(patch[1])}`);
}
const { decodeJpeg } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));

const sampling = (b) => {
  for (let p = 2; p + 4 < b.length;) {
    const m = b[p + 1]; const len = (b[p + 2] << 8) | b[p + 3];
    if (m >= 0xc0 && m <= 0xc2) {
      const n = b[p + 9]; const s = [];
      for (let i = 0; i < n; i++) s.push(`${b[p + 11 + i * 3] >> 4}x${b[p + 11 + i * 3] & 15}`);
      return s.join('/');
    }
    p += 2 + len;
  }
  return '?';
};

let compared = 0, failedFiles = 0, totalChannels = 0, totalDiff = 0, totalMs = 0;
for (const name of names) {
  const file = path.join(DIR, name);
  if (!fs.existsSync(file)) { console.log(`FAIL  ${name}: missing from ${DIR}`); failedFiles++; continue; }
  const bytes = fs.readFileSync(file);
  const img = await canvas.loadImage(bytes);
  const cv = canvas.createCanvas(img.width, img.height);
  const g = cv.getContext('2d');
  g.drawImage(img, 0, 0);
  const ref = g.getImageData(0, 0, img.width, img.height).data;
  let out;
  const t0 = performance.now();
  try { out = decodeJpeg(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.length)); } catch (e) {
    console.log(`FAIL  ${name}: jpeg.js threw ${e.message}`); failedFiles++; compared++; continue;
  }
  totalMs += performance.now() - t0;
  compared++;
  if (out.width !== img.width || out.height !== img.height) {
    console.log(`FAIL  ${name}: jpeg.js ${out.width}x${out.height}, canvas ${img.width}x${img.height}`);
    failedFiles++; continue;
  }
  const n = out.width * out.height;
  let diff = 0, maxAbs = 0, first = -1;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(out.rgb[i * 3 + c] - ref[i * 4 + c]);
      if (d) { diff++; if (d > maxAbs) maxAbs = d; if (first < 0) first = i; }
    }
  }
  totalChannels += n * 3; totalDiff += diff;
  const tag = `${name}  ${out.width}x${out.height} ${out.components === 1 ? 'gray' : sampling(bytes)}`;
  if (diff) {
    failedFiles++;
    console.log(`FAIL  ${tag}: ${diff} of ${n * 3} channels differ, max |d| ${maxAbs}, first at (${first % out.width},${(first / out.width) | 0})`);
  } else console.log(`ok    ${tag}: 0 of ${n * 3} channels differ`);
}

console.log(`compared ${compared} of ${names.length} manifest JPEGs; ${totalChannels} channels, ${totalDiff} differ; jpeg.js decode time ${totalMs.toFixed(0)} ms`);
if (compared !== names.length || names.length === 0) { console.log('FAIL  not every manifest JPEG was compared'); process.exit(1); }
if (failedFiles) { console.log(`FAIL  ${failedFiles} file(s) differ from libjpeg`); process.exit(1); }
console.log(`PASS  all ${compared} JPEGs bit-identical to libjpeg (RGB)`);
