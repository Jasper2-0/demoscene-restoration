// pe.mjs — the pinned contour.exe as an addressable image, shared by contour's extractors.
//
// MODE:       library (no CLI). Imported by work/tools/extract-*.mjs.
// OBSERVABLE: originals/tbl/contour.exe; refuses any file whose sha256 is not prod.json's.
// UNITS:      VA (virtual address, image base 0x400000) unless a name says `file`.
// LIMITATIONS: .bss (virtual size beyond raw size) reads as zeros, as the loader leaves it.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PROD = path.join(HERE, '..', '..');
export const REPO = path.join(PROD, '..', '..');
export const EXE_PATH = path.join(REPO, 'originals', 'tbl', 'contour.exe');

export function loadExe() {
  if (!fs.existsSync(EXE_PATH)) { console.error(`SKIP  ${EXE_PATH} missing (node tools/fetch/originals.mjs contour)`); process.exit(77); }
  const file = fs.readFileSync(EXE_PATH);
  const pinned = JSON.parse(fs.readFileSync(path.join(PROD, 'prod.json'), 'utf8')).originals.find((o) => o.path === 'originals/tbl/contour.exe').sha256;
  const sha = crypto.createHash('sha256').update(file).digest('hex');
  if (sha !== pinned) { console.error(`FAIL  contour.exe is not the pinned original (${sha.slice(0, 12)}…)`); process.exit(1); }
  const pe = file.readUInt32LE(0x3c); const opt = pe + 24;
  const base = file.readUInt32LE(opt + 28); const optSize = file.readUInt16LE(pe + 20);
  const sections = [];
  for (let i = 0; i < file.readUInt16LE(pe + 6); i++) {
    const s = opt + optSize + 40 * i;
    sections.push({ name: file.toString('latin1', s, s + 8).replace(/\0.*$/, ''), va: base + file.readUInt32LE(s + 12), vsize: file.readUInt32LE(s + 8), raw: file.readUInt32LE(s + 20), rawSize: file.readUInt32LE(s + 16) });
  }
  // a writable copy of every section, so emulated stores can land in it
  const mem = sections.map((s) => { const b = Buffer.alloc(Math.max(s.vsize, s.rawSize)); file.copy(b, 0, s.raw, s.raw + Math.min(s.rawSize, b.length)); return { ...s, buf: b }; });
  const at = (va, n = 1) => {
    const s = mem.find((x) => va >= x.va && va + n <= x.va + x.buf.length);
    if (!s) throw new Error(`VA 0x${va.toString(16)} (+${n}) is in no section`);
    return [s.buf, va - s.va];
  };
  return {
    file, sha, base, sections,
    u8: (va) => { const [b, o] = at(va); return b[o]; },
    u16: (va) => { const [b, o] = at(va, 2); return b.readUInt16LE(o); },
    u32: (va) => { const [b, o] = at(va, 4); return b.readUInt32LE(o); },
    i32: (va) => { const [b, o] = at(va, 4); return b.readInt32LE(o); },
    f32: (va) => { const [b, o] = at(va, 4); return b.readFloatLE(o); },
    f64: (va) => { const [b, o] = at(va, 8); return b.readDoubleLE(o); },
    bytes: (va, n) => { const [b, o] = at(va, n); return b.subarray(o, o + n); },
    put32: (va, v) => { const [b, o] = at(va, 4); b.writeUInt32LE(v >>> 0, o); },
    cstr: (va) => { const [b, o] = at(va); const e = b.indexOf(0, o); return b.toString('latin1', o, e); },
    inSection: (va) => mem.find((x) => va >= x.va && va < x.va + x.buf.length)?.name ?? null,
  };
}
