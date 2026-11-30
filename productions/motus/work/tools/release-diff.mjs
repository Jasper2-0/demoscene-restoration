#!/usr/bin/env node
// release-diff.mjs — what the release MOTUS.TOS changed against the source's out.tos, by kind.
//
//   node productions/motus/work/tools/release-diff.mjs
//
// PURPOSE / INVOCATION: the port follows out.tos (the source build); the party release is a
//             later build. This accounts for every TEXT byte that differs, and for every DATA
//             label range of out.tos: found in the release (at which shift) or not.
// MODE:       REPORT — prints, judges nothing; exits 0 (2 if an input is missing).
// OBSERVABLE: work/unpacked/src/motuspublic-*/out.tos, work/unpacked/rel/motus.unpacked.tos
//             (work/unpack.mjs: the release, UPX-unpacked), their TOS headers and relocation
//             tables; the vasm listing's DATA labels (work/oracle/out/listing/motus.lst).
// UNITS:      bytes; offsets from the start of TEXT or DATA.
// FINDINGS (2026-11-30): TEXT — all 804 differing bytes lie in 329 relocated longs pointing
//             into DATA/BSS: 322 moved by 32,158 (the DATA growth), 6 by 22, 1 by 2; nothing
//             else differs. DATA — every label range of out.tos is in the release unchanged
//             (relocations masked) at shift 0, 22, 30 or 32,158, but for 13 chunks of outtro
//             code whose differences are instruction encodings: PC-relative forms (lea d16(pc),
//             bsr.w) become absolute ones (lea abs.l, jsr abs.l) — the release inserted 32,128
//             bytes between endHeartPalette and creditsPointer (a 16-colour palette twice, in STE 4-bit form, then
//             mostly zeros), pushing those targets out of PC-relative range. That block is
//             not reached by any relocated pointer: UNKNOWN use. No immediate, opcode or
//             table of the show differs.
// LIMITATIONS: chunks under 8 bytes are not compared; references to the inserted block by
//             PC-relative operands are only scanned for heuristically (none plausible found).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const srcDir = fs.readdirSync(path.join(ROOT, 'work', 'unpacked', 'src')).find((d) => d.startsWith('motuspublic-'));
const SRC = srcDir && path.join(ROOT, 'work', 'unpacked', 'src', srcDir, 'out.tos');
const REL = path.join(ROOT, 'work', 'unpacked', 'rel', 'motus.unpacked.tos');
const LST = path.join(ROOT, 'work', 'oracle', 'out', 'listing', 'motus.lst');
for (const f of [SRC, REL, LST]) if (!f || !fs.existsSync(f)) { console.error(`missing ${f}`); process.exit(2); }

function parse(file) {
  const b = fs.readFileSync(file);
  const text = b.readUInt32BE(2), data = b.readUInt32BE(6), bss = b.readUInt32BE(10), sym = b.readUInt32BE(14);
  const body = Buffer.from(b.subarray(28, 28 + text + data));
  let p = 28 + text + data + sym; const rel = new Set(); let off = b.readUInt32BE(p); p += 4;
  if (off) { rel.add(off); for (;;) { const c = b[p++]; if (c === 0) break; if (c === 1) { off += 254; continue; } off += c; rel.add(off); } }
  const masked = Buffer.from(body); for (const r of rel) masked.writeUInt32BE(0, r);
  return { text, data, bss, body, rel, masked };
}
const a = parse(SRC); const b = parse(REL);
console.log(`TEXT ${a.text} / ${b.text}, DATA ${a.data} / ${b.data}, BSS ${a.bss} / ${b.bss}, relocations ${a.rel.size} / ${b.rel.size}`);

// TEXT
const longOf = (r, i) => { for (let k = 0; k < 4; k++) if (r.has(i - k)) return i - k; return -1; };
let nDiff = 0; const seen = new Set(); const deltas = new Map(); let plain = 0; let textToText = 0;
for (let i = 0; i < a.text; i++) {
  if (a.body[i] === b.body[i]) continue;
  nDiff++;
  const ra = longOf(a.rel, i); const rb = longOf(b.rel, i);
  if (ra < 0 || ra !== rb) { plain++; continue; }
  if (seen.has(ra)) continue; seen.add(ra);
  const va = a.body.readUInt32BE(ra); const vb = b.body.readUInt32BE(ra);
  if (va < a.text && vb < b.text) textToText++;
  deltas.set(vb - va, (deltas.get(vb - va) ?? 0) + 1);
}
console.log(`TEXT: ${nDiff} bytes differ; in ${seen.size} relocated longs (into TEXT: ${textToText}), shifts ${[...deltas].map(([d, n]) => `${d} x${n}`).join(', ')}; outside relocations: ${plain}`);

// DATA, by label range
const L = fs.readFileSync(LST, 'latin1');
const labs = [...new Map([...L.matchAll(/^ ?(\S+(?: \.\S+)?) LAB \(0x([0-9a-f]+)\)(?:\s+\w+)* sec=DATA\s*$/gm)].map((m) => [parseInt(m[2], 16), m[1]])).entries()].sort((x, y) => x[0] - y[0]);
const A = a.masked.subarray(a.text); const B = b.masked.subarray(b.text);
let shift = 0; const shifts = new Map(); const missing = [];
for (let k = 0; k < labs.length; k++) {
  const [o, name] = labs[k]; const e = k + 1 < labs.length ? labs[k + 1][0] : a.data; const len = e - o;
  if (len < 8) continue;
  const chunk = A.subarray(o, e);
  const at = B.subarray(o + shift, o + shift + len).equals(chunk) ? o + shift : B.indexOf(chunk);
  if (at < 0) { missing.push([name, o, len]); continue; }
  shift = at - o; shifts.set(shift, (shifts.get(shift) ?? 0) + len);
}
console.log(`DATA: label ranges found at shifts ${[...shifts].map(([s, n]) => `${s} (${n} bytes)`).join(', ')}; not found: ${missing.length}`);
for (const [name, o, len] of missing) {
  let best = null;
  for (const s of shifts.keys()) { let d = 0; for (let i = 0; i < len; i++) if (A[o + i] !== B[o + s + i]) d++; if (!best || d < best[1]) best = [s, d]; }
  console.log(`  ${name} (DATA+${o.toString(16)}, ${len} bytes): ${best[1]} bytes differ at shift ${best[0]}`);
}
