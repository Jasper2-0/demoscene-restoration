#!/usr/bin/env node
// exe-constants.mjs — hold every address-annotated constant in energia's port to the bytes of the
// pinned executable at that address.
//
//   node productions/energia/work/verify/exe-constants.mjs
//   EXE_CONSTANTS_SABOTAGE=ulp node productions/energia/work/verify/exe-constants.mjs
//
// PURPOSE / INVOCATION: the port's simulation and mesh constants (modes 2–4, the lattice, the
//             polygonizer) were read out of Energia_FIXED.exe by a scratch PE reader and typed in by
//             hand, with the address in a comment. This is the extractor those facts belong to: it
//             scans productions/energia/web/js/**/*.js (vendored shared/ excluded) for declarations
//             whose trailing comment BEGINS with `// [0xVA]`, maps VA → file offset through the PE
//             section table, and compares. Grammar:
//               const N = bitsToF32(0xBITS);                 // [0xVA]          u32 bits at VA
//               const N = new Float32Array(new Uint32Array([0xBITS]).buffer)[0];  // [0xVA] …
//               const N = <number>;                          // [0xVA]          f32 at VA (fround)
//               const N = <number>;                          // [0xVA] double   f64 at VA
//               // [0xVA] table
//               const N = new Float32Array(new Uint32Array([0x…, …]).buffer);   u32 × n from VA
//               // [0xVA] rows stride S
//               const N = Object.freeze([[…], …]);          row r, entry j = f32 at VA + 4(rS + j),
//                                                            and the row count = u32 at VA − 8
//                                                            (the key tables' count field)
//             The VA may be in .text (an instruction's immediate operand) or in data.
// MODE:       CHECK (exit 1 when any held constant differs from the executable; 2 on bad invocation
//             or a SHA mismatch of the executable; 77 when the executable is absent — originals are
//             not in git: node tools/fetch/originals.mjs energia).
// OBSERVABLE: per held constant: its bits (u32), f32 or f64 value in the port source vs the
//             executable's bytes at the annotated VA.
// UNITS:      raw IEEE-754 values; addresses are virtual addresses of the PE image.
// PAIRING AND COVERAGE: pairs by the annotation itself. Held only what is annotated in one of those forms;
//             annotated lines the grammar cannot evaluate, or whose VA lies in uninitialised data
//             (runtime-written variables, e.g. PI32's FSTP target), are listed as NOT HELD with the
//             reason — never silently dropped. Unannotated constants (the 0.74 texture scale
//             pushed as an immediate, colours) are not held.
// VALIDATION: sabotage `ulp` flips the lowest mantissa bit of the first held value before the
//             comparison; the check must fail.
// FALSE FINDING PREVENTED: a constant transcribed from the wrong width — LIFETIME at 0x437410 was
//             annotated as a plain value and is a DOUBLE (read as f32 it is 0.0); a hand-typed
//             value one ulp off that every frame-level gate would absorb as noise; and "constants
//             read by a scratch PE reader" standing in the INVENTORY as if they were evidence.
// LIMITATIONS: holds the value, not its use (which instruction reads it, at what width it is
//             loaded — the call-stream and mode4-mesh gates hold the consequences); a constant
//             annotated with the wrong-but-equal-valued address would pass.
// STATUS:     2026-12-03 — 14 scalar constants (polygonizer, step, lifetime, lattice, hole
//             threshold), the 11-entry kick table and the mode 2/3/4 camera key tables (7, 10, 7
//             keys) held; the field array and PI32 listed NOT HELD.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const work = path.join(repo, 'productions/energia/work');
const exePath = path.join(work, 'src/Energia_FIXED.exe');
const sabotage = process.env.EXE_CONSTANTS_SABOTAGE ?? '';
if (sabotage && sabotage !== 'ulp') { console.error(`unknown EXE_CONSTANTS_SABOTAGE=${sabotage}`); process.exit(2); }
if (process.argv.length > 2) { console.error('usage: exe-constants.mjs (no arguments)'); process.exit(2); }
if (!fs.existsSync(exePath)) { console.log('SKIP  Energia_FIXED.exe absent (node tools/fetch/originals.mjs energia)'); process.exit(77); }

const exe = fs.readFileSync(exePath);
const pinned = fs.readFileSync(path.join(work, 'MANIFEST.sha256'), 'utf8')
  .split('\n').find((l) => l.endsWith(' src/Energia_FIXED.exe'))?.split(/\s+/)[0];
const sha = crypto.createHash('sha256').update(exe).digest('hex');
if (!pinned || sha !== pinned) { console.error(`executable SHA ${sha} is not the pinned ${pinned}`); process.exit(2); }

// PE: e_lfanew → COFF header → optional header (ImageBase at +28) → section table
const pe = exe.readUInt32LE(0x3c);
const sectionCount = exe.readUInt16LE(pe + 6), optionalSize = exe.readUInt16LE(pe + 20);
const imageBase = exe.readUInt32LE(pe + 24 + 28);
const sections = Array.from({ length: sectionCount }, (_, i) => {
  const o = pe + 24 + optionalSize + 40 * i;
  return { va: imageBase + exe.readUInt32LE(o + 12), virtualSize: exe.readUInt32LE(o + 8),
    rawSize: exe.readUInt32LE(o + 16), rawOffset: exe.readUInt32LE(o + 20) };
});
const fileOffset = (va, bytes) => {
  const s = sections.find((x) => va >= x.va && va < x.va + Math.max(x.virtualSize, x.rawSize));
  if (!s) return { error: 'outside every section' };
  if (va - s.va + bytes > s.rawSize) return { error: 'uninitialised data (runtime-written)' };
  return { offset: s.rawOffset + va - s.va };
};

const f32bits = (v) => { const b = Buffer.alloc(4); b.writeFloatLE(v); return b.readUInt32LE(0); };
const hex = (n) => `0x${(n >>> 0).toString(16).padStart(8, '0')}`;
const files = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) { if (e.name !== 'shared') walk(p); } else if (e.name.endsWith('.js')) files.push(p);
});
walk(path.join(repo, 'productions/energia/web/js'));

const held = [], notHeld = [];
for (const file of files.sort()) {
  const rel = path.relative(repo, file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    const where = `${rel}:${i + 1}`;
    const table = /^\s*\/\/ \[(0x[0-9a-fA-F]+)\] table\s*$/.exec(line);
    if (table) {
      const body = lines.slice(i + 1, i + 6).join('\n');
      const m = /^\s*(?:export )?const (\w+) = new Float32Array\(\s*new Uint32Array\(\[([^\]]+)\]\)\.buffer\);/.exec(body);
      if (!m) { notHeld.push(`${where}: table annotation not followed by a Float32Array(Uint32Array([…])) declaration`); return; }
      const words = m[2].split(',').map((w) => Number(w.trim()));
      held.push({ where, name: m[1], va: Number(table[1]), kind: 'u32', port: words });
      return;
    }
    const rows = /^\s*\/\/ \[(0x[0-9a-fA-F]+)\] rows stride (\d+)\s*$/.exec(line);
    if (rows) {
      const body = lines.slice(i + 1).join('\n');
      const m = /^\s*(?:export )?const (\w+) = Object\.freeze\(\[([\s\S]*?)\]\);/.exec(body);
      let parsed = null;
      try { parsed = m && JSON.parse(`[${m[2].replace(/,\s*$/, '')}]`); } catch { parsed = null; }
      if (!parsed?.every((r) => Array.isArray(r) && r.every(Number.isFinite))) {
        notHeld.push(`${where}: rows annotation not followed by an Object.freeze([[numbers…], …]) declaration`); return;
      }
      held.push({ where, name: m[1], va: Number(rows[1]), kind: 'rows', stride: Number(rows[2]), port: parsed });
      return;
    }
    const decl = /^\s*(?:export )?const (\w+) = (.+?);\s*\/\/ \[(0x[0-9a-fA-F]+)\](.*)$/.exec(line);
    if (!decl) return;
    const [, name, value, vaText, rest] = decl;
    const va = Number(vaText);
    let m;
    if ((m = /^bitsToF32\((0x[0-9a-fA-F]+)\)$/.exec(value))
      || (m = /^new Float32Array\(new Uint32Array\(\[(0x[0-9a-fA-F]+)\]\)\.buffer\)\[0\]$/.exec(value))) {
      held.push({ where, name, va, kind: 'u32', port: [Number(m[1])] });
    } else if (/^-?\d+(\.\d+)?(e-?\d+)?$/.test(value)) {
      held.push({ where, name, va, kind: /\bdouble\b/i.test(rest) ? 'f64' : 'f32', port: [Number(value)] });
    } else {
      notHeld.push(`${where}: ${name} = ${value} — not a literal the grammar evaluates`);
    }
  });
}
if (!held.length) { console.error('no annotated constants found — the scan is blind'); process.exit(1); }

let failures = 0;
held.forEach((c, k) => {
  if (c.kind === 'rows') {
    const span = 4 * c.stride * c.port.length;
    const at = fileOffset(c.va - 8, span + 8);
    if (at.error) { notHeld.push(`${c.where}: ${c.name} [${hex(c.va)}] — ${at.error}`); return; }
    const port = c.port.map((r) => r.slice());
    if (sabotage === 'ulp' && k === 0) port[0][1] = new Float32Array(new Uint32Array([f32bits(port[0][1]) ^ 1]).buffer)[0];
    const count = exe.readUInt32LE(at.offset);
    const bad = [];
    if (count !== port.length) bad.push(`count: port ${port.length} rows ≠ exe ${count}`);
    port.forEach((r, ri) => r.forEach((v, j) => {
      const e = exe.readFloatLE(at.offset + 8 + 4 * (ri * c.stride + j));
      if (Math.fround(v) !== e) bad.push(`row ${ri}[${j}]: port ${v} ≠ exe ${e}`);
    }));
    if (bad.length) failures++;
    console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${c.name.padEnd(18)} [${hex(c.va)}] f32 rows ${port.length}×${port[0].length} stride ${c.stride}`
      + `${bad.length ? `  ${bad.slice(0, 3).join('; ')}` : ', count at VA−8 agrees'}  (${c.where})`);
    return;
  }
  const width = c.kind === 'f64' ? 8 : 4;
  const at = fileOffset(c.va, width * c.port.length);
  if (at.error) { notHeld.push(`${c.where}: ${c.name} [${hex(c.va)}] — ${at.error}`); return; }
  const port = c.port.slice();
  if (sabotage === 'ulp' && k === 0) {
    if (c.kind === 'u32') port[0] ^= 1;
    else if (c.kind === 'f32') port[0] = new Float32Array(new Uint32Array([f32bits(port[0]) ^ 1]).buffer)[0];
    else { const b = Buffer.alloc(8); b.writeDoubleLE(port[0]); b[0] ^= 1; port[0] = b.readDoubleLE(0); }
  }
  const exeValues = port.map((_, j) => (c.kind === 'f64' ? exe.readDoubleLE(at.offset + 8 * j)
    : c.kind === 'f32' ? exe.readFloatLE(at.offset + 4 * j) : exe.readUInt32LE(at.offset + 4 * j)));
  const same = port.every((v, j) => (c.kind === 'u32' ? (v >>> 0) === exeValues[j]
    : c.kind === 'f32' ? Math.fround(v) === exeValues[j] : Object.is(v, exeValues[j])));
  if (!same) failures++;
  const show = (vals) => (c.kind === 'u32' ? vals.map(hex).join(' ') : vals.join(' '));
  console.log(`${same ? 'ok  ' : 'FAIL'}  ${c.name.padEnd(18)} [${hex(c.va)}] ${c.kind}${c.port.length > 1 ? `×${c.port.length}` : ''}`
    + `  ${same ? show(exeValues) : `port ${show(port)} ≠ exe ${show(exeValues)}`}  (${c.where})`);
});
notHeld.forEach((n) => console.log(`NOT HELD  ${n}`));
console.log(failures
  ? `FAIL  ${failures} of ${held.length} constant(s) differ from the executable${sabotage ? ` [sabotage ${sabotage}]` : ''}`
  : `PASS  every held constant equals the executable's bytes`);
process.exit(failures ? 1 : 0);
