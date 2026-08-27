#!/usr/bin/env node
// PURPOSE: prove the ported JS JPEG decoder (web/js/jpeg.js) reproduces the
//   engine's own decoder byte for byte, so the web port can parse the
//   original pack directly instead of shipping oracle-exported pixels.
// INVOCATION: node productions/state-of-mind/work/verify/decoder-parity.mjs
// MODE: CHECK (exit 0 pass / 1 fail / 77 preconditions absent)
// OBSERVABLE: for each JPEG in mind.dat, the full decoded byte buffer
//   compared against the oracle's SOM_ASSET_DUMP export of the same image.
// UNITS: differing bytes (exact count); zero is the only passing value.
// PAIRING AND COVERAGE: every entry in work/unpacked/decoded/assets.idx —
//   all 21 JPEGs the demo loads, covering all three output formats the
//   engine asks for (0x0 grayscale, 0x2565 RGB565, 0x3888 RGB888) and both
//   1-component and 3-component sources.
// VALIDATION: sabotage DECODER_PARITY_SABOTAGE=onebyte flips a single byte
//   of one decoded image — must fail, proving the check would catch a
//   decoder that is off by one pixel; =truncate shortens one buffer, which
//   must fail on the size check rather than silently comparing a prefix.
// FALSE FINDING PREVENTED: a decoder that is visually indistinguishable but
//   rounds differently (any stock JPEG library) would pass a perceptual
//   comparison while drifting every textured 3D frame downstream, because
//   these pixels are texture data the rasterizer samples and the 777 mixers
//   blend. Only byte equality rules that out.
// LIMITATIONS: proves parity against the ORACLE's decoder, which is the
//   v1.3 C source path. It does not speak to the shipped 1998 binary.
// STATUS: active since 2026-08-25.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, '..');
const webJs = join(work, '..', 'web', 'js');

const decodedDir = join(work, 'unpacked', 'decoded');
if (!existsSync(join(decodedDir, 'assets.idx'))) {
  console.log('SKIP: no decoded assets — run the oracle with SOM_ASSET_DUMP');
  process.exit(77);
}

const { parseDat, parseAssetIndex } = await import(join(webJs, 'dat.js'));
const { decodeJpeg } = await import(join(webJs, 'jpeg.js'));

const sabotage = process.env.DECODER_PARITY_SABOTAGE || '';

const dat = parseDat(new Uint8Array(readFileSync(join(work, 'src', 'w32', 'mind.dat'))));
const idx = parseAssetIndex(readFileSync(join(decodedDir, 'assets.idx'), 'utf8'));

let checked = 0, failed = 0, totalBytes = 0;
let sabotaged = false;

for (const [name, meta] of idx) {
  const src = dat.get(name);
  if (!src) { console.log(`${name}: not in mind.dat`); failed++; continue; }
  const ref = new Uint8Array(readFileSync(join(decodedDir, `${name}.raw`)));

  let out;
  try {
    out = decodeJpeg(src, meta.fmt);
  } catch (err) {
    console.log(`${name.padEnd(14)} THREW ${err.message}`);
    failed++;
    continue;
  }
  if (!out) { console.log(`${name.padEnd(14)} decode returned null`); failed++; continue; }

  let bytes = out.bytes;
  if (!sabotaged && sabotage === 'onebyte') {
    bytes = bytes.slice();
    bytes[(bytes.length / 2) | 0] ^= 0x01;
    sabotaged = true;
  } else if (!sabotaged && sabotage === 'truncate') {
    bytes = bytes.slice(0, bytes.length - 1);
    sabotaged = true;
  }

  checked++;
  if (bytes.length !== ref.length) {
    console.log(`${name.padEnd(14)} SIZE ${bytes.length} != oracle ${ref.length}`);
    failed++;
    continue;
  }
  let diffs = 0, first = -1;
  for (let i = 0; i < ref.length; i++) {
    if (bytes[i] !== ref[i]) { if (first < 0) first = i; diffs++; }
  }
  totalBytes += ref.length;
  if (diffs) {
    console.log(`${name.padEnd(14)} ${diffs}/${ref.length} bytes differ (first @${first})`);
    failed++;
  } else {
    console.log(`${name.padEnd(14)} ok  ${out.width}x${out.height} fmt 0x${meta.fmt.toString(16)}`);
  }
}

console.log(`\nimages checked: ${checked}, exact: ${checked - failed}, differing: ${failed}`);
console.log(`bytes compared: ${totalBytes}`);
if (failed) {
  console.log('FAIL: the ported decoder does not reproduce the engine byte for byte');
  process.exit(1);
}
console.log('PASS');
