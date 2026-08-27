#!/usr/bin/env node

// tribes — repeatable unpack.
//
// 1. extracts the release archives (rehydrate first with
//    `node tools/fetch/originals.mjs tribes`) into work/src/{party,final,wrappers}/
// 2. parses each generation of the asset container into work/unpacked/
//
// The container (ENGINE.ARC in the party release, TRIBES.TP7 in the final) is a
// singly-linked list of records, no central directory — which is why the build
// could append to it during development. Every offset is an ABSOLUTE file
// offset, not relative to the record:
//
//    u32 sizeUncompressed
//    u32 sizeStored          (== sizeUncompressed when the entry is not packed)
//    u32 nameLen             (including the NUL)
//    u32 dataOffset          (== nameOffset + nameLen)
//    u32 nameOffset          (== recordOffset + 25)
//    u32 nextOffset          (absolute; 0 or past EOF ends the list)
//    u8  codec
//    char name[nameLen]      (NUL-terminated)
//    u8  data[sizeStored]
//
// codec is a single ASCII byte and it OUTRANKS THE FILE EXTENSION — five
// entries named *.PNG carry JPEG streams and one named *.UNR carries a PNG.
// Naming the output from the extension would hand a decoder the wrong bytes.
//
//    '0'  stored, no container-level codec
//    'j'  stored JPEG stream
//    'p'  stored PNG stream
//    '2'  packed, "dlz" — 9-byte magic B4 4C CD 21 9D 89 'd' 'l' 'z', then a
//         mode byte (0 or 1). B4 4C CD 21 is `mov ah,4Ch / int 21h`, a joke
//         signature. Across the party container the mode byte tracks the
//         uncompressed size exactly: every entry <= 128012 bytes is mode 0 and
//         every entry >= 169828 is mode 1, so it reads as a window-size
//         selector. The corpus only bounds the threshold to (128012, 169828];
//         128 KiB falls in that interval but is NOT proven here — the packer in
//         the LE binary decides it.
//    '3'  packed, LZ77-family — u32 LE uncompressed size, then the stream
//
// Both packed codecs are reconstructed from the LE executable rather than
// guessed (METHOD.md §3) and are decoded here — see work/tools/dlz.mjs and
// work/tools/lzh.mjs, and work/re/NOTES.md leg 2 for where in the binary each
// came from. Every entry in both containers decodes, so the unpack is total.

import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dlzDecompress } from './tools/dlz.mjs';
import { lzhDecompress } from './tools/lzh.mjs';

const workDir = dirname(fileURLToPath(import.meta.url));
const originalsDir = join(workDir, '..', '..', '..', 'originals', 'pulse');

const archives = [
  { zip: 'pmtribes.zip', dest: 'party', container: 'ENGINE.ARC', out: 'engine_arc' },
  { zip: 'tribesfi.zip', dest: 'final', container: 'TRIBES.TP7', out: 'tribes_tp7' },
  { zip: 'tribes-dev-sun-303_win_linux_wrappers.zip', dest: 'wrappers', container: null, out: null },
];

// codec byte -> how to write it out. `stored` entries are the original bytes;
// packed ones are decoded, so nothing is left for a later pass to forget.
const CODECS = {
  '0': { ext: null, stored: true },
  j: { ext: 'jpg', stored: true },
  p: { ext: 'png', stored: true },
  2: { ext: null, stored: false, decode: (data, size) => dlzDecompress(data, size).out },
  3: { ext: null, stored: false, decode: (data) => lzhDecompress(data).out },
};

const DLZ_MAGIC = Buffer.from([0xb4, 0x4c, 0xcd, 0x21, 0x9d, 0x89, 0x64, 0x6c, 0x7a]);

function walk(buf, label) {
  const entries = [];
  const seen = new Set();
  let off = 0;
  for (;;) {
    if (seen.has(off)) throw new Error(`${label}: record list cycles at ${off}`);
    seen.add(off);
    if (off + 25 > buf.length) throw new Error(`${label}: record header at ${off} runs past EOF`);
    const u = buf.readUInt32LE(off);
    const c = buf.readUInt32LE(off + 4);
    const nameLen = buf.readUInt32LE(off + 8);
    const dataOff = buf.readUInt32LE(off + 12);
    const nameOff = buf.readUInt32LE(off + 16);
    const next = buf.readUInt32LE(off + 20);
    const codec = String.fromCharCode(buf[off + 24]);

    // Every one of these is an invariant the format itself asserts, so a
    // malformed read fails here rather than producing plausible garbage.
    if (nameOff !== off + 25) throw new Error(`${label}: record ${off} nameOffset ${nameOff} != ${off + 25}`);
    if (buf[nameOff + nameLen - 1] !== 0) throw new Error(`${label}: record ${off} name not NUL-terminated`);
    if (dataOff !== nameOff + nameLen) throw new Error(`${label}: record ${off} dataOffset ${dataOff} != ${nameOff + nameLen}`);
    if (dataOff + c > buf.length) throw new Error(`${label}: record ${off} data runs past EOF`);
    if (!CODECS[codec]) throw new Error(`${label}: record ${off} unknown codec ${JSON.stringify(codec)}`);
    if (CODECS[codec].stored !== (u === c)) {
      throw new Error(`${label}: record ${off} codec '${codec}' disagrees with sizes ${u}/${c}`);
    }

    const name = buf.toString('latin1', nameOff, nameOff + nameLen - 1);
    const data = buf.subarray(dataOff, dataOff + c);
    let mode = null;
    if (codec === '2') {
      if (!data.subarray(0, DLZ_MAGIC.length).equals(DLZ_MAGIC)) {
        throw new Error(`${label}: ${name} is codec '2' but lacks the dlz magic`);
      }
      mode = data[DLZ_MAGIC.length];
      if (mode !== 0 && mode !== 1) throw new Error(`${label}: ${name} dlz mode byte ${mode} is neither 0 nor 1`);
    }
    if (codec === '3' && data.readUInt32LE(0) !== u) {
      throw new Error(`${label}: ${name} codec '3' size prefix ${data.readUInt32LE(0)} != ${u}`);
    }
    entries.push({ off, name, codec, mode, sizeUncompressed: u, sizeStored: c, dataOff, data });

    if (next === 0 || next >= buf.length) break;
    off = next;
  }

  // The decidable check: the list must account for the whole file. Any slack
  // means a record was missed, and a parser that silently stops early is how
  // you end up porting three quarters of a demo.
  const last = entries[entries.length - 1];
  const end = last.dataOff + last.sizeStored;
  if (end !== buf.length) throw new Error(`${label}: list ends at ${end}, file is ${buf.length} (${buf.length - end} bytes unaccounted)`);
  return entries;
}

for (const { zip, dest, container, out } of archives) {
  const zipPath = join(originalsDir, zip);
  if (!existsSync(zipPath)) {
    throw new Error(`${zipPath} missing — run: node tools/fetch/originals.mjs tribes`);
  }
  const destDir = join(workDir, 'src', dest);
  mkdirSync(destDir, { recursive: true });
  const r = spawnSync('/usr/bin/unzip', ['-qo', zipPath, '-d', destDir], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout || `unzip exited ${r.status}`);
  if (!container) { console.log(`${zip} -> work/src/${dest}/`); continue; }

  const buf = readFileSync(join(destDir, container));
  const entries = walk(buf, container);

  const outDir = join(workDir, 'unpacked', out);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const index = [];
  for (const e of entries) {
    const { ext, stored, decode } = CODECS[e.codec];
    let payload = e.data;
    if (!stored) {
      payload = Buffer.from(decode(e.data, e.sizeUncompressed));
      // Decidable: the packed stream knows its own length, so a decoder that
      // drifted cannot land on the record's size by accident.
      if (payload.length !== e.sizeUncompressed) {
        throw new Error(`${container}: ${e.name} decoded to ${payload.length}, record says ${e.sizeUncompressed}`);
      }
    }
    // Keep the container's own name; append the real codec's extension when it
    // contradicts the name, so *.PNG-that-is-JPEG cannot be opened by accident.
    const declared = e.name.includes('.') ? e.name.slice(e.name.lastIndexOf('.') + 1).toLowerCase() : '';
    const file = ext && ext !== declared ? `${e.name}.${ext}` : e.name;
    writeFileSync(join(outDir, file), payload);
    index.push({
      name: e.name, file, codec: e.codec, stored, mode: e.mode,
      recordOffset: e.off, dataOffset: e.dataOff,
      sizeUncompressed: e.sizeUncompressed, sizeStored: e.sizeStored,
    });
  }
  writeFileSync(join(outDir, 'index.json'), `${JSON.stringify({ container, bytes: buf.length, entries: index }, null, 2)}\n`);

  const packed = index.filter((e) => !e.stored).length;
  const bytesOut = index.reduce((n, e) => n + e.sizeUncompressed, 0);
  console.log(`${container} -> work/unpacked/${out}/  ${index.length} entries (${packed} decoded, ${index.length - packed} stored), ${buf.length} bytes in accounted exactly, ${bytesOut} bytes out`);
}
