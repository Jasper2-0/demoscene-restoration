#!/usr/bin/env node
// pack-assets.mjs — the page's assets, from the FILEDAT files the extractor cut from contour.exe.
//
//   node productions/contour/work/tools/pack-assets.mjs           # write web/assets/{filedat.pack,music.mp3}
//   node productions/contour/work/tools/pack-assets.mjs --check   # exit 1 if they differ from the manifest
//
// PURPOSE / INVOCATION: the page needs the FILEDAT files (JPEGs, the two ARSE scenes) and the MP3.
//             filedat.pack = uint32 LE header length, a JSON header {name: [offset, length]} (names as
//             in the manifest, e.g. "credits/credbk-1-image.jpg"), then the files' bytes; music.mp3 =
//             test.mp3 unchanged (the browser decodes it). Both gitignored and regenerable.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: work/unpacked/filedat/** (work/tools/extract-filedat.mjs) and
//             work/verify/filedat-manifest.json (gate filedat-extract).
// UNITS:      bytes.
// VALIDATION: every packed file's sha256 must be the manifest's (else exit 1);
//             PACK_SABOTAGE=byte flips a byte of the first file and --check must fail.
// FALSE FINDING PREVENTED: a page drawing from assets that drifted from what the exe carries.
// LIMITATIONS: one copy of saftext/fx12.jpg (the exe stores it twice, identically).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const SRC = path.join(PROD, 'work', 'unpacked', 'filedat');
const OUT = path.join(PROD, 'web', 'assets');
const check = process.argv.includes('--check');
const manifest = JSON.parse(fs.readFileSync(path.join(PROD, 'work', 'verify', 'filedat-manifest.json'), 'utf8'));
if (!fs.existsSync(SRC)) { console.error('SKIP  work/unpacked/filedat missing (node work/tools/extract-filedat.mjs)'); process.exit(77); }
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const want = new Map(manifest.files.map((f) => [f.name, f.sha256]));
const names = [...want.keys()].filter((n) => n !== 'test.mp3').sort();
const header = {}; const parts = []; let off = 0;
for (const n of names) {
  const b = fs.readFileSync(path.join(SRC, n));
  if (process.env.PACK_SABOTAGE === 'byte' && n === names[0]) b[0] ^= 1;
  if (sha(b) !== want.get(n)) { console.log(`FAIL  ${n} is not the manifest's bytes`); process.exit(1); }
  header[n] = [off, b.length]; parts.push(b); off += b.length;
}
const hj = Buffer.from(JSON.stringify(header)); const len = Buffer.alloc(4); len.writeUInt32LE(hj.length);
const pack = Buffer.concat([len, hj, ...parts]);
const mp3 = fs.readFileSync(path.join(SRC, 'test.mp3'));
if (sha(mp3) !== want.get('test.mp3')) { console.log('FAIL  test.mp3 is not the manifest\'s bytes'); process.exit(1); }
if (check) {
  const ok = fs.existsSync(path.join(OUT, 'filedat.pack')) && fs.readFileSync(path.join(OUT, 'filedat.pack')).equals(pack) && fs.readFileSync(path.join(OUT, 'music.mp3')).equals(mp3);
  console.log(ok ? `PASS  web/assets = FILEDAT (${names.length} files, ${pack.length} bytes + music ${mp3.length})` : 'FAIL  web/assets differ from FILEDAT (run without --check)');
  process.exit(ok ? 0 : 1);
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'filedat.pack'), pack); fs.writeFileSync(path.join(OUT, 'music.mp3'), mp3);
console.log(`wrote web/assets/filedat.pack (${names.length} files, ${pack.length} bytes) and music.mp3 (${mp3.length} bytes)`);
