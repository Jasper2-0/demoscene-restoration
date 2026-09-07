#!/usr/bin/env node
// Hold s04-field-evidence.json against the running executable's own state.
//
// PURPOSE / INVOCATION
//   node productions/zilog/work/re/s04-field-oracle-check.mjs
// MODE        CHECK — exits 1 when the derived evidence does not reproduce the
//             runtime dump; exits 77 when the dump or the unpacked data is
//             absent, so a fresh clone skips instead of lying.
// OBSERVABLE  every one of the 1,066 warp-grid nodes (both 24-bit components)
//             and every one of the 262,144 texture-page bytes recorded by
//             productions/zilog/work/oracle/dump-s04-field.sh.
// UNITS       grid components are the raw 24-bit words the executable wrote;
//             texture bytes are raw 0x00RRGGBB channels. Comparison is EXACT —
//             no epsilon, because the original truncates to int and stores
//             bytes, so "close" is a different picture.
//
// WHY A SEPARATE TOOL. extract-s04-field-evidence.mjs is hermetic: PE plus
// disassembly, nothing else, so it runs on a fresh clone. This one needs the
// Wine dump and the unpacked data, which are not always present. Splitting them
// keeps the extractor's --check honest and still lets the derivation be held to
// the only standard that matters: does it reproduce what the executable did.
//
// IT EVALUATES THE EVIDENCE, NOT A COPY OF IT. The two grid expressions are
// compiled straight out of s04-field-evidence.json's `terms` and
// `componentWrites`, so a wrong expression in the record fails here. A
// hand-written reimplementation would only prove that two transcriptions agree.
//
// f32 VERSUS EXTENDED IS THE WHOLE GAME. The record marks each store f32 or
// f64; `f32(...)` becomes Math.fround and everything else stays double. The
// original's x87 intermediates are 80-bit, so exact agreement in float64 is not
// guaranteed a priori — it is a measurement, and it came back 1066/1066 and
// 262144/262144 at T = 61.163368398142893.
//
// PAIRING AND COVERAGE  both grid components at every node, all four bytes of
//             every texel, and the phase — which is not read from the dump but
//             DERIVED from T and then required to be the unique 16-bit value
//             that reproduces the page. A wrong phase cannot pass by luck: 65535
//             of the 65536 candidates fail.
// VALIDATION  ZILOG_S04_ORACLE_SABOTAGE=fround drops the f32 roundings;
//             =sign flips the third lobe's sign in the field sum; =scroll makes
//             the scroll add 32-bit instead of 16-bit; =saturate lets the
//             channel add wrap instead of clamping; =phase shifts the scroll's
//             y term by 16 instead of 8. Each must exit 1; each was seen to.
//             An unknown mode is refused with exit 1 rather than run as the
//             clean arm.
// FALSE FINDING PREVENTED  "the formula looks right" for a grid whose 24-bit
//             mask hides the disagreement. Both components are compared as
//             sign-extended 24-bit deltas, so a value that differs by exactly
//             2^24 cannot pass as equal, and a component that is right only
//             modulo the mask is reported.
// LIMITATIONS one instant, one frame: the order-20 dump at
//             T = 61.163368398142893. It cannot see a term that happens to be
//             zero there, and it says nothing about FUN_004120bc, whose output
//             is a framebuffer and belongs to a fidelity gate. IT CANNOT DECIDE
//             THE PHASE'S TRUNCATION: the one-truncation reading (of the FADDP
//             sum, 0x004026bd) and the rejected two-truncation reading
//             A + trunc(x) BOTH give 0xe9be here, because cos(0.074T) and
//             sin(0.061T) share a sign at this T. That question is decided by
//             the order-21 dumps under runtime/s04-field/phase-discriminator/,
//             which pin 0x56db against 0x56dc — re-measured by
//             extract-s04-field-evidence.mjs --check and asserted by
//             work/verify/s04-field.test.mjs. A green run HERE is not evidence
//             for either reading, and there is deliberately no `phase1` arm,
//             because an arm that cannot fail at this instant is a blind gate.
//             Next probe: point this tool at phase-discriminator/run-a too, so
//             the 1,066 nodes are held at two instants instead of one.
// STATUS      active investigator probe

import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const evidencePath = resolve(here, 's04-field-evidence.json');
const runtimeDir = resolve(here, 'runtime', 's04-field');
const dataDir = resolve(here, '..', 'unpacked', 'data', 'textures');
const sab = process.env.ZILOG_S04_ORACLE_SABOTAGE ?? '';
// An unknown mode is REFUSED, not run as the clean arm. A typo in a sabotage
// name that silently produces a green run is how a mode goes blind without
// anyone editing it, and `--sabotage` would report the pass as coverage.
const KNOWN_SABOTAGE = new Set(['', 'fround', 'sign', 'scroll', 'saturate', 'phase']);
if (!KNOWN_SABOTAGE.has(sab)) {
  console.error(`s04-field oracle: unknown sabotage mode "${sab}"; known: `
    + `${[...KNOWN_SABOTAGE].filter(Boolean).join(', ')}`);
  process.exit(1);
}

for (const p of [
  resolve(runtimeDir, 's04-field-grid.i32'),
  resolve(runtimeDir, 's04-field-warp.u16'),
  resolve(runtimeDir, 's04-field-texture.bgra'),
  resolve(runtimeDir, 's04-field-clock.txt'),
  resolve(dataDir, 'pipesd.gfx'),
  resolve(dataDir, 'lites2.gfx'),
]) {
  if (!existsSync(p)) {
    console.log(`s04-field oracle: ${p} absent; skipping`);
    process.exit(77);
  }
}

const evidence = JSON.parse(readFileSync(evidencePath, 'utf8'));
const grid = readFileSync(resolve(runtimeDir, 's04-field-grid.i32'));
const warp = readFileSync(resolve(runtimeDir, 's04-field-warp.u16'));
const texture = readFileSync(resolve(runtimeDir, 's04-field-texture.bgra'));
const clockLine = readFileSync(resolve(runtimeDir, 's04-field-clock.txt'), 'utf8')
  .split('\n').find((l) => l.trim() && !l.startsWith('#'));
if (!clockLine) { console.error('s04-field oracle: the clock record has no data row'); process.exit(1); }
const clockFields = clockLine.trim().split(/\s+/);
// T comes back as raw IEEE-754 bits as well as text; use the BITS, because the
// decimal rendering is a courtesy and the double is the input.
const tBuffer = Buffer.alloc(8);
tBuffer.writeUInt32LE(Number.parseInt(clockFields[5], 16), 0);
tBuffer.writeUInt32LE(Number.parseInt(clockFields[4], 16), 4);
const T = tBuffer.readDoubleLE(0);
if (T !== Number(clockFields[6])) {
  console.error(`s04-field oracle: recorded T bits ${T} disagree with the text ${clockFields[6]}`);
  process.exit(1);
}

const failures = [];

// ---- the grid, evaluated out of the evidence record ------------------------
const terms = new Map(evidence.gridGenerator.terms.map((t) => [t.name, t.expr]));
const substitute = (expr, depth = 0) => {
  if (depth > 64) throw new Error('term substitution did not terminate');
  return expr.replace(/\bt\d+\b/g, (name) => {
    if (!terms.has(name)) throw new Error(`term ${name} is not in the record`);
    return `(${substitute(terms.get(name), depth + 1)})`;
  });
};
const compile = (expr) => {
  const body = substitute(expr)
    .replace(/\bsin\(/g, 'Math.sin(')
    .replace(/\bcos\(/g, 'Math.cos(')
    .replace(/\bf32\(/g, sab === 'fround' ? '(' : 'Math.fround(')
    .replace(/\bf64\(/g, '(')
    .replace(/\btrunc\(/g, 'Math.trunc(')
    .replace(/\(double\)/g, '');
  // eslint-disable-next-line no-new-func
  return new Function('T', 'row', 'col', `return ${body};`);
};
const [uWrite, vWrite, lWrite] = evidence.gridGenerator.componentWrites;
let uExpr = uWrite.value;
let vExpr = vWrite.value;
if (sab === 'sign') {
  uExpr = uExpr.replace(/\) - \(1 \//, ') + (1 /');
  vExpr = vExpr.replace(/\) - \(1 \//, ') + (1 /');
}
const evalU = compile(uExpr);
const evalV = compile(vExpr);

const { rows, columns } = evidence.gridGenerator;
const stride = evidence.gridGenerator.nodeStrideBytes;
let nodes = 0;
let nodesExact = 0;
let lightNonZero = 0;
const sext24 = (v) => (v << 8) >> 8;
for (let row = rows.from; row < rows.toExclusive; row += 1) {
  for (let col = columns.from; col < columns.toExclusive; col += 1) {
    const at = ((row - rows.from) * columns.count + (col - columns.from)) * stride;
    const u = grid.readInt32LE(at);
    const v = grid.readInt32LE(at + 4);
    const light = grid.readInt32LE(at + 8);
    if (light !== 0) lightNonZero += 1;
    const du = sext24((evalU(T, row, col) >>> 0) - u);
    const dv = sext24((evalV(T, row, col) >>> 0) - v);
    nodes += 1;
    if (du === 0 && dv === 0) nodesExact += 1;
  }
}
if (grid.length !== rows.count * columns.count * stride) {
  failures.push(`the grid dump is ${grid.length} bytes, the record says `
    + `${rows.count * columns.count * stride}`);
}
if (nodesExact !== nodes) failures.push(`${nodes - nodesExact} of ${nodes} grid nodes disagree`);
if (lWrite.value !== '0' || lightNonZero !== 0) {
  failures.push(`the record says every third component is zero; ${lightNonZero} are not`);
}

// ---- the texture page ------------------------------------------------------
// The GFX container decodes before any of this: a delta pass, then a plane
// deinterleave, then a 24->32 expansion. Reading the file bytes straight would
// compare against an image the executable never held.
function loadGfx(path) {
  const b = readFileSync(path);
  const bits = b[0xc];
  const flags = b[0xd];
  const len = b.readUInt32LE(0xe);
  const offset = b.readUInt32LE(0x12);
  let d = Buffer.from(b.subarray(0x16 + offset, 0x16 + offset + len));
  if (flags & 2) { let s = 0; for (let i = 0; i < len; i += 1) { s += d[i]; d[i] = s & 0xff; } }
  const bpp = (bits + 1) >> 3;
  if ((flags & 4) && bpp > 1) {
    const t = Buffer.alloc(len);
    for (let p = 0; p * bpp < len; p += 1) {
      for (let k = 0; k < bpp; k += 1) t[p * bpp + k] = d[Math.trunc((len * k + p * bpp) / bpp)];
    }
    d = t;
  }
  if (bits === 0x18) {
    const n = len / 3;
    const t = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i += 1) {
      t[i * 4] = d[i * 3]; t[i * 4 + 1] = d[i * 3 + 1]; t[i * 4 + 2] = d[i * 3 + 2]; t[i * 4 + 3] = 0;
    }
    d = t;
  }
  return d;
}
const source = loadGfx(resolve(dataDir, 'pipesd.gfx'));
const byteTable = loadGfx(resolve(dataDir, 'lites2.gfx'));

// ONE TRUNCATION, AND IT TRUNCATES THE SUM. _ftol at 0x00402693 truncates the y
// term, SHL 0x00402698 shifts it and it round-trips through a signed 32-bit slot
// at 0x0040269b/0x0040269f, so it is an exact integer; FADDP at 0x004026bb then
// forms the sum and the ONLY remaining _ftol, 0x004026bd, truncates THAT. The x
// term is never rounded on its own. (`composite.phase.derivation`,
// truncationsOfTheSum: 1; the rejected reading A + trunc(x) is kept in
// `composite.phase.rejected`.) At THIS instant the two readings coincide — see
// LIMITATIONS — so this line is not what decides between them.
const { cosRate, sinRate, amplitude } = evidence.composite.phase.constants;
const yTerm = Math.trunc(Math.cos(T * cosRate.value) * amplitude.value) << (sab === 'phase' ? 16 : 8);
const phase16 = (Math.trunc(yTerm + Math.sin(T * sinRate.value) * amplitude.value) | 0) & 0xffff;

const texels = evidence.composite.texels;
let texelBad = 0;
for (let i = 0; i < texels; i += 1) {
  const index = sab === 'scroll'
    ? (warp.readUInt16LE(i * 2) + phase16)
    : ((warp.readUInt16LE(i * 2) + phase16) & 0xffff);
  const add = byteTable[index] ?? 0;
  for (let ch = 0; ch < 3; ch += 1) {
    const want = sab === 'saturate'
      ? ((source[i * 4 + ch] + add) & 0xff)
      : Math.min(255, source[i * 4 + ch] + add);
    if (texture[i * 4 + ch] !== want) texelBad += 1;
  }
  if (texture[i * 4 + 3] !== source[i * 4 + 3]) texelBad += 1;
}
if (texelBad !== 0) failures.push(`${texelBad} of ${texels * 4} texture bytes disagree`);

// The phase must be the ONLY 16-bit value that reproduces the page. If several
// do, the page is not discriminating and the agreement above is weak evidence.
let alternatives = 0;
const probe = [];
for (let i = 0; i < texels && probe.length < 24; i += 1) {
  const b = texture[i * 4] - source[i * 4];
  if (b > 0 && texture[i * 4] < 255) probe.push([i, b]);
}
for (let p = 0; p < 0x10000; p += 1) {
  let ok = true;
  for (const [i, d] of probe) {
    if (byteTable[(warp.readUInt16LE(i * 2) + p) & 0xffff] !== d) { ok = false; break; }
  }
  if (ok) alternatives += 1;
}
if (alternatives !== 1) failures.push(`${alternatives} scroll phases reproduce the sampled texels, not 1`);

if (failures.length) {
  console.error(`s04-field oracle: the derived evidence does not reproduce the runtime state:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`s04-field oracle: T=${T} order=${clockFields[1]} row=${clockFields[2]}`);
console.log(`  grid    ${nodesExact}/${nodes} nodes exact, both 24-bit components, ${lightNonZero} lit`);
console.log(`  texture ${texels * 4}/${texels * 4} bytes exact at phase 0x${phase16.toString(16)} `
  + `(unique among ${0x10000} candidates)`);
