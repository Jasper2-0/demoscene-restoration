#!/usr/bin/env node
// unpack-stv.mjs — extract the cFileSys pack `nowhere.stv` (Nowhere, Threestate, 2000)
//
// PURPOSE     Unpack every file from nowhere.stv into work/unpacked/stv/,
//             preserving the directory paths stored in the archive.
// INVOCATION  node productions/nowhere/work/unpack-stv.mjs [path/to/nowhere.stv]
//             (default input: originals/threestate/3s-nowhere/nowhere.stv,
//              resolved relative to the repo root, not the caller's cwd)
// MODE        EXTRACT
// OBSERVABLE  The archive's own directory: entry names, flag byte, offsets,
//             sizes; and the payload bytes copied verbatim (no transform).
// UNITS       Offsets and sizes are bytes from the start of the .stv file.
//
// FORMAT (hypothesis from crib attack, 2026-08-22 — TO BE CONFIRMED against
// cFileSys::OpenFile in Axiom.dll per METHOD.md "the binary is the source of
// truth"):
//   u16le  entryCount
//   entryCount times:
//     u8    nameLen
//     u8[]  name, obfuscated: plain[i] = obf[i] ^ ((0x73 + i) & 0xff)
//     u8    flag              (observed 0x01 on sampled entries; tabulated
//                              across the whole population below per
//                              METHOD.md "count the population")
//     u32le offset            (absolute, from start of file)
//     u32le uncompressedSize
//   at each entry offset: u32le compressedSize, then compressedSize bytes of
//   compressed stream. Verified: 0xb66 + 4 + 0x180d = 0x2377 = next entry.
//
// CODEC — read out of the disassembly of FUN_1000a870 in Axiom.dll (called
// from cFileSys::OpenFile when entry flag bit0 is set). An aPLib-family
// hand-written LZ77 with interleaved gamma codes; bits are consumed MSB-first
// from tag bytes inline in the stream (DL buffer, DH counter, initial DH=1 so
// the stream begins with a tag byte). Code table (bits in read order):
//   0        literal byte (copied from stream)
//   10       g = gamma();  g == 2 -> rep-match: len = gamma(), offset = last
//            g != 2 -> offset = ((g-3)<<8) | byte(); len = gamma();
//                      if offset <= 0x7f: len += 2;  last = offset
//   110      x = byte(); len = 2 + (x&1); offset = x>>1;
//            offset == 0 -> END of stream
//   111      o = 4 bits; o == 0 -> emit 0x00; else emit dst[dst.length - o]
//   gamma(): n = 1; do { cont = bit(); n = n*2 + bit(); } while (cont); n >= 2
// The rep-match uses the *saved* EBP as last offset; a well-formed stream sets
// it (code 10, g != 2) before the first rep-match. The 0x500/0x7d00 length
// bonuses of released aPLib are ABSENT here — only the <= 0x7f one exists.
// (Addresses: depacker 0x1000a870, gamma helper 0x1000a97a, consumer check
// `flag & 1` at 0x1000a6f4 region of cFileSys::OpenFile.)
//
// PRECONDITIONS ASSERTED
//   - directory walk ends exactly at the first entry's payload offset
//     (no gap, no overlap into the directory);
//   - every decoded name is printable ASCII;
//   - every (offset, size) lies inside the file;
//   - flag byte tabulated and reported — the extractor refuses values it has
//     not seen documented rather than silently reinterpreting the record.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const stvPath = process.argv[2]
  ? resolve(process.argv[2])
  : join(repoRoot, 'originals', 'threestate', '3s-nowhere', 'nowhere.stv');
const outRoot = join(here, 'unpacked', 'stv');

// Exact port of the depacker at 0x1000a870 in Axiom.dll (see header).
function depack(src, expectedLen) {
  const dst = Buffer.alloc(expectedLen);
  let sp = 0, dp = 0, tag = 0, bitsLeft = 1, last = 0;
  const bit = () => {
    if (--bitsLeft === 0) { tag = src[sp++]; bitsLeft = 8; }
    const b = (tag >> 7) & 1; tag = (tag << 1) & 0xff; return b;
  };
  const gamma = () => { let n = 1, cont; do { cont = bit(); n = n * 2 + bit(); } while (cont); return n; };
  const copy = (offset, len) => { for (let i = 0; i < len; i++) { dst[dp] = dst[dp - offset]; dp++; } };
  for (;;) {
    if (bit() === 0) { dst[dp++] = src[sp++]; continue; }
    if (bit() === 0) {                      // code 10
      const g = gamma();
      if (g === 2) copy(last, gamma());     // rep-match
      else {
        const offset = ((g - 3) << 8) | src[sp++];
        let len = gamma();
        if (offset <= 0x7f) len += 2;
        last = offset;
        copy(offset, len);
      }
    } else if (bit() === 0) {               // code 110
      const x = src[sp++];
      const offset = x >> 1;
      if (offset === 0) break;              // END marker
      copy(offset, 2 + (x & 1));
    } else {                                // code 111
      let o = 0;
      for (let i = 0; i < 4; i++) o = o * 2 + bit();
      dst[dp] = o === 0 ? 0 : dst[dp - o];
      dp++;
    }
  }
  if (dp !== expectedLen) throw new Error(`depacked ${dp} bytes, directory says ${expectedLen}`);
  return dst;
}

const buf = readFileSync(stvPath);
const entryCount = buf.readUInt16LE(0);
let p = 2;
const entries = [];
for (let n = 0; n < entryCount; n++) {
  const nameLen = buf[p++];
  let name = '';
  for (let i = 0; i < nameLen; i++) name += String.fromCharCode(buf[p + i] ^ ((0x73 + i) & 0xff));
  p += nameLen;
  const flag = buf[p++];
  const offset = buf.readUInt32LE(p); p += 4;
  const size = buf.readUInt32LE(p); p += 4;
  if (!/^[\x20-\x7e]+$/.test(name)) {
    console.error(`entry ${n}: decoded name is not printable ASCII: ${JSON.stringify(name)}`);
    process.exit(1);
  }
  if (offset + 4 > buf.length) {
    console.error(`entry ${n} (${name}): offset 0x${offset.toString(16)} outside file (length 0x${buf.length.toString(16)})`);
    process.exit(1);
  }
  const csize = buf.readUInt32LE(offset);
  if (offset + 4 + csize > buf.length) {
    console.error(`entry ${n} (${name}): compressed extent 0x${offset.toString(16)}+4+0x${csize.toString(16)} exceeds file length 0x${buf.length.toString(16)}`);
    process.exit(1);
  }
  entries.push({ n, name, flag, offset, size, csize });
}

// Population counts before trusting any field (METHOD.md).
const flagCounts = new Map();
for (const e of entries) flagCounts.set(e.flag, (flagCounts.get(e.flag) ?? 0) + 1);
const unknownFlags = [...flagCounts.keys()].filter(f => f !== 0x01);
console.log(`entries: ${entries.length}`);
console.log('flag population:', [...flagCounts.entries()].map(([f, c]) => `0x${f.toString(16)}=${c}`).join(' '));
if (unknownFlags.length) {
  console.error(`undocumented flag value(s) ${unknownFlags.map(f => '0x' + f.toString(16)).join(', ')} — read the consumer before extracting these`);
  process.exit(1);
}

const firstPayload = Math.min(...entries.map(e => e.offset));
if (p !== firstPayload) {
  console.error(`directory ends at 0x${p.toString(16)} but first payload begins at 0x${firstPayload.toString(16)} — format hypothesis violated`);
  process.exit(1);
}

// Payloads must tile the rest of the file exactly: each entry's compressed
// extent (4 + csize) ends where the next begins, and the last ends at EOF.
const byOffset = [...entries].sort((a, b) => a.offset - b.offset);
for (let i = 0; i < byOffset.length; i++) {
  const e = byOffset[i];
  const end = e.offset + 4 + e.csize;
  const expected = i + 1 < byOffset.length ? byOffset[i + 1].offset : buf.length;
  if (end !== expected) {
    console.error(`entry ${e.n} (${e.name}): compressed extent ends at 0x${end.toString(16)}, expected 0x${expected.toString(16)} — payloads do not tile`);
    process.exit(1);
  }
}
console.log('payload tiling: OK (every compressed extent abuts the next; last ends at EOF)');

// Post-extraction signature checks: not proof of byte-exactness, but each is
// a property the decompressed content must have if the depacker is right.
function signatureCheck(rel, data) {
  if (/\.jpg$/i.test(rel)) {
    if (data[0] !== 0xff || data[1] !== 0xd8) return 'JPEG missing SOI';
    if (data[data.length - 2] !== 0xff || data[data.length - 1] !== 0xd9) return 'JPEG missing EOI';
  } else if (/\.pcx$/i.test(rel)) {
    if (data[0] !== 0x0a) return 'PCX missing 0x0A magic';
  } else if (/\.txt$/i.test(rel)) {
    for (const b of data) if (b !== 9 && b !== 10 && b !== 13 && (b < 0x20 || b > 0x7e)) return `non-printable byte 0x${b.toString(16)} in text`;
  }
  return null;
}

let sigFailures = 0;
for (const e of entries) {
  const rel = e.name.replace(/^\.\\/, '').replaceAll('\\', '/');
  const out = join(outRoot, rel);
  mkdirSync(dirname(out), { recursive: true });
  const data = depack(buf.subarray(e.offset + 4, e.offset + 4 + e.csize), e.size);
  writeFileSync(out, data);
  const sig = signatureCheck(rel, data);
  if (sig) { sigFailures++; console.error(`SIGNATURE FAIL ${rel}: ${sig}`); }
  console.log(`${String(e.n).padStart(3)}  0x${e.offset.toString(16).padStart(6, '0')}  comp ${String(e.csize).padStart(8)}  uncomp ${String(e.size).padStart(8)}  ${rel}`);
}
if (sigFailures) {
  console.error(`${sigFailures} signature check(s) failed`);
  process.exit(1);
}
console.log(`extracted + depacked ${entries.length} files to ${outRoot}; all signature checks passed`);
