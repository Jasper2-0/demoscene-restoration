#!/usr/bin/env node
// extract-filedat.mjs — Contour's data files, cut from the FILEDAT resource of the pinned exe.
//
//   node productions/contour/work/tools/extract-filedat.mjs           # unpack + write the manifest
//   node productions/contour/work/tools/extract-filedat.mjs --check   # exit 1 if the manifest would change
//
// PURPOSE / INVOCATION: contour.exe carries every asset (JPEGs, the MP3, two ARSE scenes) inside one
//             custom PE resource, type "FILEDAT". This walks the PE resource tree to that resource,
//             decodes its container — uint32 dataStart, then records {uint32 nameLength, uint32
//             offset, uint32 size, char name[nameLength]} up to dataStart, then the file heap — and
//             writes each file to work/unpacked/filedat/<name without c:\todemo\data\> (gitignored),
//             with work/verify/filedat-manifest.json (committed) recording where each came from.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: originals/tbl/contour.exe (prod.json, sha256 390d2158…): its PE headers, section
//             table and .rsrc resource directory; the FILEDAT data entry's bytes.
// UNITS:      bytes; offsets within the container unless named `file` (offset in the exe).
// VALIDATION: the exe's sha256 must be prod.json's (else exit 1); exactly one FILEDAT resource;
//             the directory must end exactly at dataStart and every record lie inside the heap
//             (else exit 1). FILEDAT_SABOTAGE=drop drops a record; --check must then fail.
// FALSE FINDING PREVENTED: assets taken from a hand-extracted copy (the sandbox's) that nothing
//             ties to the original's bytes — a re-saved JPEG or a renamed file would be invisible.
// LIMITATIONS: names are stored as build-machine paths; the c:\todemo\data\ prefix is stripped and
//             backslashes become slashes (any other prefix is refused). Records naming the same path
//             are written once; the manifest keeps both and says whether their bytes are identical.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const REPO = path.join(PROD, '..', '..');
const EXE = path.join(REPO, 'originals', 'tbl', 'contour.exe');
const OUT_DIR = path.join(PROD, 'work', 'unpacked', 'filedat');
const MANIFEST = path.join(PROD, 'work', 'verify', 'filedat-manifest.json');
const check = process.argv.includes('--check');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fail = (m) => { console.error(`FAIL  ${m}`); process.exit(1); };

if (!fs.existsSync(EXE)) { console.error(`SKIP  ${EXE} missing (node tools/fetch/originals.mjs contour)`); process.exit(77); }
const exe = fs.readFileSync(EXE);
const pinned = JSON.parse(fs.readFileSync(path.join(PROD, 'prod.json'), 'utf8')).originals.find((o) => o.path === 'originals/tbl/contour.exe').sha256;
if (sha(exe) !== pinned) fail(`contour.exe is not the pinned original (${sha(exe).slice(0, 12)}… vs ${pinned.slice(0, 12)}…)`);

// ---- PE: sections, the resource directory -----------------------------------------------
const pe = exe.readUInt32LE(0x3c);
if (exe.readUInt32LE(pe) !== 0x00004550) fail('no PE signature');
const nSections = exe.readUInt16LE(pe + 6); const optSize = exe.readUInt16LE(pe + 20); const opt = pe + 24;
if (exe.readUInt16LE(opt) !== 0x10b) fail('not PE32');
const rsrcRva = exe.readUInt32LE(opt + 96 + 2 * 8);                    // data directory 2: resources
const sections = [];
for (let i = 0; i < nSections; i++) {
  const s = opt + optSize + 40 * i;
  sections.push({ name: exe.toString('latin1', s, s + 8).replace(/\0.*$/, ''), va: exe.readUInt32LE(s + 12), vsize: exe.readUInt32LE(s + 8), raw: exe.readUInt32LE(s + 20), rawSize: exe.readUInt32LE(s + 16) });
}
const fileOf = (rva) => { const s = sections.find((x) => rva >= x.va && rva < x.va + Math.max(x.vsize, x.rawSize)); if (!s) fail(`RVA 0x${rva.toString(16)} in no section`); return s.raw + rva - s.va; };
const root = fileOf(rsrcRva);
// IMAGE_RESOURCE_DIRECTORY: 16-byte header, then named entries, then id entries (8 bytes each)
function entries(dirOff) {
  const named = exe.readUInt16LE(dirOff + 12); const ids = exe.readUInt16LE(dirOff + 14); const out = [];
  for (let i = 0; i < named + ids; i++) {
    const e = dirOff + 16 + 8 * i; const n = exe.readUInt32LE(e); const t = exe.readUInt32LE(e + 4);
    let name;
    if (n & 0x80000000) { const p = root + (n & 0x7fffffff); const len = exe.readUInt16LE(p); name = exe.toString('utf16le', p + 2, p + 2 + 2 * len); } else name = n;
    out.push({ name, sub: (t & 0x80000000) ? root + (t & 0x7fffffff) : null, leaf: (t & 0x80000000) ? null : root + t });
  }
  return out;
}
const types = entries(root);
const fdType = types.filter((e) => e.name === 'FILEDAT');
if (fdType.length !== 1) fail(`expected one FILEDAT resource type, found ${fdType.length} (types: ${types.map((t) => t.name).join(', ')})`);
const names = entries(fdType[0].sub); if (names.length !== 1) fail(`FILEDAT has ${names.length} names`);
const langs = entries(names[0].sub); if (langs.length !== 1) fail(`FILEDAT has ${langs.length} languages`);
const leaf = langs[0].leaf;
const dataRva = exe.readUInt32LE(leaf); const dataSize = exe.readUInt32LE(leaf + 4);
const blobFile = fileOf(dataRva); const blob = exe.subarray(blobFile, blobFile + dataSize);

// ---- the container --------------------------------------------------------------------
const dataStart = blob.readUInt32LE(0);
const PREFIX = 'c:\\todemo\\data\\';
let records = []; let p = 4;
while (p < dataStart) {
  const nameLen = blob.readUInt32LE(p); const offset = blob.readUInt32LE(p + 4); const size = blob.readUInt32LE(p + 8);
  const raw = blob.toString('latin1', p + 12, p + 12 + nameLen); p += 12 + nameLen;
  if (!raw.toLowerCase().startsWith(PREFIX)) fail(`record name ${JSON.stringify(raw)} lacks the ${PREFIX} prefix`);
  if (offset < dataStart || offset + size > blob.length) fail(`record ${raw}: bytes ${offset}+${size} outside the heap ${dataStart}..${blob.length}`);
  records.push({ name: raw.slice(PREFIX.length).replace(/\\/g, '/'), stored: raw, offset, size, sha256: sha(blob.subarray(offset, offset + size)) });
}
if (p !== dataStart) fail(`the directory ends at ${p}, not at dataStart ${dataStart}`);
if (process.env.FILEDAT_SABOTAGE === 'drop') records = records.slice(1);
const byName = new Map(); for (const r of records) (byName.get(r.name) ?? byName.set(r.name, []).get(r.name)).push(r);
const duplicates = [...byName].filter(([, rs]) => rs.length > 1).map(([name, rs]) => ({ name, records: rs.length, identical: rs.every((r) => r.sha256 === rs[0].sha256) }));

const manifest = {
  '//': 'GENERATED by work/tools/extract-filedat.mjs from originals/tbl/contour.exe. Do not edit.',
  exe: { path: 'originals/tbl/contour.exe', sha256: pinned },
  resource: { type: 'FILEDAT', name: names[0].name, language: langs[0].name, rva: dataRva, fileOffset: blobFile, size: dataSize, sha256: sha(blob) },
  container: { dataStart, records: records.length, uniqueNames: byName.size, heapBytes: blob.length - dataStart, storedPrefix: PREFIX },
  duplicates,
  files: records.map(({ name, offset, size, sha256 }) => ({ name, offset, size, sha256 })),
};
const text = JSON.stringify(manifest, null, 1) + '\n';
const summary = `FILEDAT ${dataSize} bytes at file 0x${blobFile.toString(16)}: ${records.length} records, ${byName.size} files`;
if (check) {
  const have = fs.existsSync(MANIFEST) ? fs.readFileSync(MANIFEST, 'utf8') : '';
  if (have !== text) { console.log(`FAIL  filedat-manifest.json is not what contour.exe holds (${summary})`); process.exit(1); }
  console.log(`PASS  filedat-manifest.json = contour.exe: ${summary}`); process.exit(0);
}
for (const r of records) {
  const dst = path.join(OUT_DIR, r.name); fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, blob.subarray(r.offset, r.offset + r.size));
}
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, text);
console.log(`wrote ${path.relative(REPO, OUT_DIR)}/ and ${path.relative(REPO, MANIFEST)}: ${summary}${duplicates.length ? `; duplicates: ${duplicates.map((d) => `${d.name} x${d.records}${d.identical ? ' (identical)' : ''}`).join(', ')}` : ''}`);
