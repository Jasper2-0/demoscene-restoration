#!/usr/bin/env node

// ppm2png.mjs — convert the oracle's binary PPM captures to PNG.
//
//   node work/tools/ppm2png.mjs <in.ppm> [out.png]
//
// The capture shim writes P6 PPM because it needs no library inside the
// container and compares byte-for-byte. PNG is only for looking at.

import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const [, , inPath, outArg] = process.argv;
if (!inPath) { console.error('usage: ppm2png.mjs <in.ppm> [out.png]'); process.exit(2); }
const outPath = outArg ?? inPath.replace(/\.ppm$/i, '.png');

const buf = readFileSync(inPath);
// P6 header: magic, width height, maxval — each followed by one whitespace byte.
let p = 0;
const token = () => {
  while (buf[p] === 0x20 || buf[p] === 0x0a || buf[p] === 0x0d || buf[p] === 0x09) p++;
  if (buf[p] === 0x23) { while (buf[p] !== 0x0a) p++; return token(); }   // comment
  const start = p;
  while (p < buf.length && ![0x20, 0x0a, 0x0d, 0x09].includes(buf[p])) p++;
  return buf.toString('latin1', start, p);
};
if (token() !== 'P6') throw new Error(`${inPath}: not a P6 PPM`);
const w = Number(token());
const h = Number(token());
const maxval = Number(token());
if (maxval !== 255) throw new Error(`${inPath}: maxval ${maxval} unsupported`);
p++;                                    // single whitespace byte before the raster
const raster = buf.subarray(p);
if (raster.length < w * h * 3) throw new Error(`${inPath}: raster short (${raster.length} < ${w * h * 3})`);

// PNG wants a filter byte per scanline; 0 = None.
const raw = Buffer.alloc((w * 3 + 1) * h);
for (let y = 0; y < h; y++) {
  raw[y * (w * 3 + 1)] = 0;
  raster.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b) => {
  let c = 0xffffffff;
  for (const byte of b) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;   // 8-bit RGB

writeFileSync(outPath, Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]));
console.log(`${outPath}: ${w}x${h}`);
