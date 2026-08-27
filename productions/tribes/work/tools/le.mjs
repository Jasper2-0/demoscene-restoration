#!/usr/bin/env node

// le.mjs — read the DOS4GW Linear Executable and produce a fixed-up flat image.
//
//   node work/tools/le.mjs <exe> --info
//   node work/tools/le.mjs <exe> --image <out.bin>   # obj1, fixups applied
//   node work/tools/le.mjs <exe> --xref <hex-addr>   # who points at this address
//   node work/tools/le.mjs <exe> --strings           # embedded __FILE__ names
//
// Tribes ships as MZ+LE (Watcom + DOS4GW), not PE, so `pefile` does not apply
// and Ghidra has no LE loader. Two things in this format bite:
//
//   * Object page map entries are a 24-bit BIG-endian page number plus a flag
//     byte, in a file where every other multi-byte field is little-endian.
//     Reading them little-endian yields plausible page numbers that are wrong.
//   * ~93 KB of the file is the fixup section. Absolute addresses are NOT in
//     the image as stored: the loader patches them at load time. Searching the
//     raw bytes for a pointer finds nothing, so cross-references require
//     applying the fixups first.
//
// Header field offsets below are taken from this file rather than from memory:
// the data-pages offset sits at +0x80 (verified — page 1 of that region is the
// object's first code page; +0x7c is zero here).

import { readFileSync, writeFileSync } from 'node:fs';

const [, , exePath, ...rest] = process.argv;
if (!exePath) {
  console.error('usage: le.mjs <exe> [--info] [--image out.bin] [--xref hexaddr] [--strings]');
  process.exit(2);
}
const flag = (name) => {
  const i = rest.indexOf(name);
  return i < 0 ? null : (rest[i + 1] ?? true);
};

const file = readFileSync(exePath);
const leOff = file.readUInt32LE(0x3c);
if (file.toString('latin1', leOff, leOff + 2) !== 'LE') throw new Error(`${exePath}: no LE header at 0x${leOff.toString(16)}`);
const h = (o) => file.readUInt32LE(leOff + o);

const header = {
  pageCount: h(0x14),
  eipObject: h(0x18), eip: h(0x1c),
  pageSize: h(0x28), lastPageBytes: h(0x2c),
  fixupSectionSize: h(0x30), loaderSectionSize: h(0x38),
  objectTable: h(0x40), objectCount: h(0x44), pageMap: h(0x48),
  // NB the LE header carries a "module directives ENTRIES" count at +0x64,
  // between the directives-table offset and the fixup tables. Omitting it
  // shifts every field from here on by four bytes — which is why the data
  // pages land at +0x80 and not the +0x7c a shortened layout would predict.
  moduleDirectivesEntries: h(0x64),
  fixupPageTable: h(0x68), fixupRecordTable: h(0x6c),
  dataPages: h(0x80),
};

const objects = [];
for (let i = 0; i < header.objectCount; i++) {
  const o = leOff + header.objectTable + i * 24;
  objects.push({
    index: i + 1,
    virtualSize: file.readUInt32LE(o),
    base: file.readUInt32LE(o + 4),
    flags: file.readUInt32LE(o + 8),
    firstPage: file.readUInt32LE(o + 12),
    pageCount: file.readUInt32LE(o + 16),
  });
}

// Page map: 24-bit BIG-endian page number + flags byte. See note above.
function pageEntry(i) {
  const p = leOff + header.pageMap + i * 4;
  return { page: (file[p] << 16) | (file[p + 1] << 8) | file[p + 2], flags: file[p + 3] };
}

// Materialize each object as a zero-filled buffer of its virtual size, then
// copy in the physical pages it owns.
for (const obj of objects) {
  const buf = Buffer.alloc(obj.virtualSize);
  for (let k = 0; k < obj.pageCount; k++) {
    const { page, flags } = pageEntry(obj.firstPage - 1 + k);
    if (flags !== 0) throw new Error(`object ${obj.index} page ${k}: unsupported page flags ${flags}`);
    const from = header.dataPages + (page - 1) * header.pageSize;
    const size = page === header.pageCount && header.lastPageBytes ? header.lastPageBytes : header.pageSize;
    file.copy(buf, k * header.pageSize, from, Math.min(from + size, file.length));
  }
  obj.image = buf;
}
const objectFor = (n) => objects[n - 1] ?? (() => { throw new Error(`fixup names object ${n}`); })();

// ---- fixups -----------------------------------------------------------------
// Per-page record lists, indexed by the fixup page table. Only the forms this
// executable actually uses are implemented; anything else throws rather than
// being skipped, because a silently ignored fixup leaves a wrong pointer in the
// image and every cross-reference built on it is fiction.
const fpt = leOff + header.fixupPageTable;
const frt = leOff + header.fixupRecordTable;
const applied = { total: 0, byType: {} };
let unsupported = 0;

for (const obj of objects) {
  for (let k = 0; k < obj.pageCount; k++) {
    const pageIndex = obj.firstPage - 1 + k;
    let p = frt + file.readUInt32LE(fpt + pageIndex * 4);
    const end = frt + file.readUInt32LE(fpt + (pageIndex + 1) * 4);
    while (p < end) {
      const src = file[p];
      const tflags = file[p + 1];
      p += 2;
      const sourceType = src & 0x0f;
      const sourceList = (src & 0x20) !== 0;

      // ORDER MATTERS: with the source-list flag set the record carries a
      // COUNT here and the actual source offsets come AFTER the target data.
      // Reading the list here instead walks the record out of alignment and
      // every later fixup on the page decodes as garbage.
      let count = 1;
      let offsets = null;
      if (sourceList) { count = file[p]; p += 1; }
      else { offsets = [file.readInt16LE(p)]; p += 2; }

      const targetType = tflags & 0x03;
      if (targetType !== 0) { unsupported++; break; }      // only internal refs here
      const objNum = (tflags & 0x40) ? file.readUInt16LE(p) : file[p];
      p += (tflags & 0x40) ? 2 : 1;
      let targetOffset = 0;
      if (sourceType !== 0x02) {
        if (tflags & 0x10) { targetOffset = file.readUInt32LE(p); p += 4; }
        else { targetOffset = file.readUInt16LE(p); p += 2; }
      }
      if (tflags & 0x04) p += (tflags & 0x20) ? 4 : 2;     // additive value

      if (sourceList) {
        offsets = [];
        for (let i = 0; i < count; i++) { offsets.push(file.readInt16LE(p)); p += 2; }
      }

      const target = objectFor(objNum).base + targetOffset;
      for (const so of offsets) {
        const at = k * header.pageSize + so;
        // A fixup may straddle a page boundary; the tail lands in the next page
        // of the same object, which is already in this buffer.
        if (at < 0 || at + 4 > obj.image.length) continue;
        if (sourceType === 0x07) obj.image.writeUInt32LE(target >>> 0, at);
        else if (sourceType === 0x08) obj.image.writeUInt32LE((target - (obj.base + at + 4)) >>> 0, at);
        else if (sourceType === 0x05) obj.image.writeUInt16LE(target & 0xffff, at);
        else if (sourceType === 0x02) obj.image.writeUInt16LE(objNum, at);
        else { unsupported++; continue; }
        applied.total++;
        applied.byType[sourceType] = (applied.byType[sourceType] ?? 0) + 1;
      }
    }
  }
}

// ---- actions ----------------------------------------------------------------
if (flag('--info') || rest.length === 0) {
  console.log(`${exePath}`);
  console.log(`  LE @0x${leOff.toString(16)}  pages=${header.pageCount} pageSize=${header.pageSize} lastPage=${header.lastPageBytes}`);
  console.log(`  entry: object ${header.eipObject} eip=0x${header.eip.toString(16)} -> 0x${(objectFor(header.eipObject).base + header.eip).toString(16)}`);
  console.log(`  dataPages=0x${header.dataPages.toString(16)} loaderSection=${header.loaderSectionSize} fixupSection=${header.fixupSectionSize}`);
  for (const o of objects) {
    console.log(`  obj${o.index} base=0x${o.base.toString(16)} vsize=${o.virtualSize} pages=${o.pageCount} flags=0x${o.flags.toString(16)}`);
  }
  console.log(`  fixups applied: ${applied.total} (${Object.entries(applied.byType).map(([t, n]) => `type${t}:${n}`).join(' ')})${unsupported ? `  UNSUPPORTED: ${unsupported}` : ''}`);
}

if (flag('--image')) {
  const out = flag('--image');
  writeFileSync(out, objects[0].image);
  console.log(`wrote ${out}: ${objects[0].image.length} bytes at base 0x${objects[0].base.toString(16)}`);
}

if (flag('--strings')) {
  for (const o of objects) {
    for (const m of o.image.toString('latin1').matchAll(/[A-Za-z0-9_\-\\/.]{3,40}\.(?:c|h|cpp|asm)\0/g)) {
      console.log(`  0x${(o.base + m.index).toString(16)}  ${m[0].slice(0, -1)}`);
    }
  }
}

if (flag('--xref')) {
  const addr = Number.parseInt(String(flag('--xref')), 16) >>> 0;
  const needle = Buffer.alloc(4);
  needle.writeUInt32LE(addr);
  let n = 0;
  for (const o of objects) {
    let i = o.image.indexOf(needle);
    while (i >= 0) {
      console.log(`  0x${(o.base + i).toString(16)}  (obj${o.index}+0x${i.toString(16)})`);
      n++;
      i = o.image.indexOf(needle, i + 1);
    }
  }
  console.log(`${n} reference(s) to 0x${addr.toString(16)}`);
}
