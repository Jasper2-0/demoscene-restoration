#!/usr/bin/env node
// port-vs-oracle.mjs — does the port submit what the original submitted, draw for draw?
//
//   node productions/push-the-tempo/work/verify/port-vs-oracle.mjs <recordingDir> [--schedule=…] [--verbose] [--draw=N]
//
// MODE:       CHECK — exits 1 when the port's last frame differs structurally from the
//             recorded one (draw count, shader files, texture names, render state, index
//             lists) or numerically beyond the tolerances below (named shader constants,
//             vertex attributes), or when the pixels differ by more than --mean levels.
// OBSERVABLE: (port) web/js/demo.js run in headless Chrome through the recording's clock
//             schedule with d3d/device.js capturing every draw; (original) the recording's
//             frame.json + draw dumps, through work/tools/drawstate.mjs; and the two
//             640x480 pictures (the original's: wbframe.bin, its back buffer read back
//             before Present by ptthook).
// UNITS:      constants and vertex attributes compared per float: |a-b| <= abs + rel·|b|
//             (defaults abs 2e-5, rel 2e-5 — a few float32 ulps of the magnitudes in this
//             show; sin/cos/exp are not bit-reproducible across libraries, NOTES
//             "Arithmetic"); pixels in 8-bit levels.
//
// SCHEDULE: every recording carries run.json { schedule } (work/oracle/record.sh); the
//             recorded frame is the 4th pass at the held clock (port.js).
//
// PAIRING AND COVERAGE: draws are paired by index; a draw-count mismatch fails and the
//             common prefix is still compared, so the first divergence is located. Every
//             constant the ORIGINAL shader declares is compared; every vertex element of the
//             original's declaration is compared, by usage, regardless of stream layout.
//
// LIMITATIONS: compares the LAST frame only. Integrated state that has diverged earlier
//             shows up there or not at all. Pixels come from two rasterisers (llvmpipe under
//             Wine, Chrome's WebGL) — see replay-all.mjs for the floor (≤ 1.77 levels mean).
// STATUS:     the port's main instrument, 2026-11-29 (adapted from wunderbar's).
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from 'canvas';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';
import { drawStates } from '../tools/drawstate.mjs';

const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) ?? '');
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const verbose = args.includes('--verbose');
const onlyDraw = opt('draw', null);
const ABS = Number(opt('abs', 2e-5)); const REL = Number(opt('rel', 2e-5)); const MEAN = Number(opt('mean', 3));
if (!fs.existsSync(path.join(dir, 'frame.json'))) { console.error('no frame.json — run work/tools/d3dframe.mjs on the recording'); process.exit(2); }
const run = fs.existsSync(path.join(dir, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')) : {};
const schedule = opt('schedule', run.schedule ?? null);
if (!schedule) { console.error('no run.json schedule; pass --schedule'); process.exit(2); }

// ---- the port ---------------------------------------------------------------------------
const port = await withPage({ root: 'productions/push-the-tempo', path: `/work/verify/port/index.html?schedule=${encodeURIComponent(schedule)}&repeat=4${process.env.PORT_ALL_SABOTAGE ? `&sabotage=${process.env.PORT_ALL_SABOTAGE}` : ''}` }, async ({ page, errors }) => {
  await page.waitForFunction('window.__port !== undefined', { timeout: 600000 });
  const r = await page.evaluate('window.__port');
  const png = await page.evaluate('document.getElementById("c").toDataURL("image/png")');
  return { ...r, png, pageErrors: errors };
});
if (port.error) { console.log(`FAIL  the port threw:\n${port.error}`); process.exit(1); }
fs.writeFileSync(path.join(dir, 'port.png'), Buffer.from(port.png.split(',')[1], 'base64'));

// ---- the original -----------------------------------------------------------------------
const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
const orig = drawStates(frame);

// ---- comparison helpers -----------------------------------------------------------------
const ELEM = { 0: [1, 'f32'], 1: [2, 'f32'], 2: [3, 'f32'], 3: [4, 'f32'], 4: [4, 'u8'], 5: [4, 'u8'], 8: [4, 'u8'] };
const USAGE = ['POSITION', 'BLENDWEIGHT', 'BLENDINDICES', 'NORMAL', 'PSIZE', 'TEXCOORD', 'TANGENT', 'BINORMAL', 'TESSFACTOR', 'POSITIONT', 'COLOR', 'FOG', 'DEPTH', 'SAMPLE'];
function attributes(decl, streams, readStream) {
  const out = {};
  for (const el of decl) {
    const s = streams.find((x) => x.stream === el.stream);
    if (!s) continue;
    const bytes = readStream(s);
    const [n, kind] = ELEM[el.type] ?? [0, null];
    if (!kind) continue;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = Math.floor(bytes.length / s.stride);
    const vals = [];
    for (let v = 0; v < count; v++) {
      for (let k = 0; k < n; k++) {
        const o = v * s.stride + el.offset + (kind === 'f32' ? 4 * k : k);
        vals.push(kind === 'f32' ? dv.getFloat32(o, true) : dv.getUint8(o));
      }
    }
    out[`${USAGE[el.usage]}${el.usageIndex}`] = { n, kind, vals, swapped: (s.bgraSwapped ?? []).includes(`${el.offset}/${s.stride}`) };
  }
  return out;
}
const near = (a, b) => Math.abs(a - b) <= ABS + REL * Math.abs(b) || (Number.isNaN(a) && Number.isNaN(b));
const file = (label) => (label ?? '').split(' ')[0].toLowerCase();
// Two source files can compile to the same bytecode (Particle.psh and Interface.psh do);
// the recorder labels a bytecode with the first file it saw compile to it. Shaders are
// therefore the same when their compiled bytecode is, per the baked manifest.
const manifest = JSON.parse(fs.readFileSync(path.join(dir, '..', '..', '..', '..', 'web', 'assets', 'manifest.json'), 'utf8'));
// the original's labels are vs#N / ps#N: resolve them through the recording's bytecode to
// the baked manifest's source name; the port's labels ARE source names
const crypto = await import('node:crypto');
const bytecodeOf = (label) => {
  const e = Object.values(frame.shaders).find((x) => x.source === label);
  if (e) { const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, e.bytecode))).digest('hex').slice(0, 16); return `shaders/${h}.bin`; }
  return manifest.shaders.find((x) => x.source.toLowerCase() === (label ?? '').toLowerCase())?.file ?? label;
};
const sameShader = (a, b) => file(a) === file(b) || bytecodeOf(a) === bytecodeOf(b);
const texName = (n) => (n ?? '').replace(/^\.[\\/]/, '').replace(/\\/g, '/').toLowerCase();
const STATES = ['ZENABLE', 'ZWRITEENABLE', 'ALPHATESTENABLE', 'SRCBLEND', 'DESTBLEND', 'CULLMODE', 'ZFUNC', 'ALPHAREF', 'ALPHAFUNC', 'ALPHABLENDENABLE', 'STENCILENABLE', 'COLORWRITEENABLE', 'BLENDOP', 'SCISSORTESTENABLE'];

let failures = 0;
let unknownSkipped = 0;
const fail = (msg) => { failures++; console.log(`  FAIL ${msg}`); };
console.log(`port ran ${port.frames} frames to clock ${port.clock}; placeholders: ${port.placeholders.length ? port.placeholders.join(', ') : 'none'}`);
for (const w of port.warnings) console.log(`  device warning: ${w}`);
for (const e of port.pageErrors ?? []) console.log(`  page error: ${e}`);
if (port.draws.length !== orig.length) fail(`draw count: port ${port.draws.length}, original ${orig.length}`);

for (let i = 0; i < Math.min(port.draws.length, orig.length); i++) {
  if (onlyDraw !== null && Number(onlyDraw) !== i) continue;
  const p = port.draws[i]; const o = orig[i];
  const before = failures;
  console.log(`#${i} original ${o.vs} / ${o.ps} prims=${o.prims} -> ${o.target}`);
  if (!sameShader(p.vs, o.vs) || !sameShader(p.ps, o.ps)) fail(`shaders: port ${p.vs} / ${p.ps}`);
  if (p.prims !== o.prims || p.primType !== o.primType) fail(`primitives: port type ${p.primType} x${p.prims}, original type ${o.primType} x${o.prims}`);
  if ((p.target === 'backbuffer') !== (o.target === 'backbuffer')) fail(`target: port ${p.target}, original ${o.target}`);
  for (const s of STATES) if (o.state[s] !== undefined && p.state[s] !== o.state[s]) fail(`state ${s}: port ${p.state[s]}, original ${o.state[s]}`);
  for (const [side, oc, pc] of [['vs', o.vsConstants, p.vsConstants], ['ps', o.psConstants, p.psConstants]]) {
    for (const [name, rows] of Object.entries(oc)) {
      const mine = pc[name];
      if (!mine) { fail(`${side} constant ${name} not set by the port`); continue; }
      const a = mine.flat(); const b = rows.flat();
      let worst = 0; let bad = 0;
      for (let k = 0; k < b.length; k++) { if (!near(a[k], b[k])) bad++; worst = Math.max(worst, Math.abs(a[k] - b[k])); }
      if (bad) fail(`${side} ${name}: ${bad}/${b.length} floats off (max |diff| ${worst.toExponential(2)})\n         port ${JSON.stringify(mine.map((r) => r.map((x) => +x.toPrecision(7))))}\n         orig ${JSON.stringify(rows.map((r) => r.map((x) => +x.toPrecision(7))))}`);
      else if (verbose) console.log(`  ok   ${side} ${name} (max |diff| ${worst.toExponential(2)})`);
    }
  }
  for (const [name, s] of Object.entries(o.samplers)) {
    const mine = p.samplers[name];
    if (!mine) { fail(`sampler ${name} not bound by the port`); continue; }
    const want = texName(s.texture); const got = texName(mine.texture);
    const rt = (n) => /^temp\d*$|^rendertarget/.test(n);
    if (want !== got && !(rt(want) && rt(got))) fail(`sampler ${name}: port ${mine.texture}, original ${s.texture}`);
    for (const k of ['ADDRESSU', 'ADDRESSV', 'MAGFILTER', 'MINFILTER', 'MIPFILTER']) if (s[k] !== undefined && mine[k] !== s[k]) fail(`sampler ${name} ${k}: port ${mine[k]}, original ${s[k]}`);
  }
  // vertex data, by usage
  const oa = attributes(o.decl, o.streams, (s) => fs.readFileSync(path.join(dir, s.file)));
  const pa = attributes(p.decl, p.streams, (s) => Buffer.from(s.bytes, 'base64'));
  for (const [u, ov] of Object.entries(oa)) {
    const pv = pa[u];
    if (!pv) { fail(`vertex element ${u} not supplied by the port`); continue; }
    let pvals = pv.vals;
    if (pv.swapped && pv.kind === 'u8') { pvals = pvals.slice(); for (let k = 0; k + 3 < pvals.length; k += 4) [pvals[k], pvals[k + 2]] = [pvals[k + 2], pvals[k]]; }
    if (pvals.length !== ov.vals.length) { fail(`vertex ${u}: port ${pvals.length / pv.n} vertices, original ${ov.vals.length / ov.n}`); continue; }
    let bad = 0; let worst = 0; let first = -1;
    // floats the port marks unknown (heap reads past the original's UV array, mesh.md):
    // skipped and counted, per vertex element
    const stride = (o.streams.find((x) => x.stream === 0)?.stride ?? 4) / 4;
    const el = o.decl.find((e) => `${USAGE[e.usage]}${e.usageIndex}` === u);
    const unknownSet = new Set((p.unknownFloats ?? []).filter((i) => el && i % stride >= el.offset / 4 && i % stride < el.offset / 4 + ov.n).map((i) => Math.floor(i / stride) * ov.n + (i % stride) - el.offset / 4));
    if (unknownSet.size) unknownSkipped += unknownSet.size;
    for (let k = 0; k < ov.vals.length; k++) {
      if (unknownSet.has(k)) continue;
      const ok = ov.kind === 'u8' ? pvals[k] === ov.vals[k] : near(pvals[k], ov.vals[k]);
      if (!ok) { bad++; if (first < 0) first = k; }
      worst = Math.max(worst, Math.abs(pvals[k] - ov.vals[k]));
    }
    if (bad) fail(`vertex ${u}: ${bad}/${ov.vals.length} values off (max |diff| ${worst.toExponential(2)}); first at vertex ${Math.floor(first / ov.n)}: port ${pvals.slice(first - (first % ov.n), first - (first % ov.n) + ov.n)} original ${ov.vals.slice(first - (first % ov.n), first - (first % ov.n) + ov.n)}`);
    else if (verbose) console.log(`  ok   vertex ${u} (${ov.vals.length / ov.n} vertices, max |diff| ${worst.toExponential(2)})`);
  }
  if (o.index) {
    const raw = fs.readFileSync(path.join(dir, o.index));
    const oi = Array.from(new Uint16Array(raw.buffer, raw.byteOffset, raw.length / 2));
    const minOf = (a) => { let m = Infinity; for (const x of a) if (x < m) m = x; return m; };
    const omin = minOf(oi); const pmin = p.indices && p.indices.length ? minOf(p.indices) : 0;
    const a = (p.indices ?? []).map((x) => x - pmin); const b = oi.map((x) => x - omin);
    let bad = 0; for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) bad++;
    if (bad) fail(`indices: ${bad} of ${b.length} differ`);
  }
  if (failures === before) console.log('  ok');
}

// ---- pixels -----------------------------------------------------------------------------
const W = 640; const H = 480;
const fb = fs.readFileSync(path.join(dir, 'wbframe.bin'));
const A = await loadImage(path.join(dir, 'port.png'));
const cv = createCanvas(W, H); const cx = cv.getContext('2d');
cx.drawImage(A, 0, 0); const pa = cx.getImageData(0, 0, W, H).data;
let sum = 0; let over = 0;
for (let i = 0; i < W * H; i++) { let m = 0; for (let c = 0; c < 3; c++) { const d = Math.abs(pa[4 * i + c] - fb[4 * i + 2 - c]); sum += d; m = Math.max(m, d); } if (m > 8) over++; }
const shot = 'wbframe.bin';
const mean = sum / (W * H * 3);
console.log(`pixels vs ${shot}: mean |diff| ${mean.toFixed(3)} levels, ${(100 * over / (W * H)).toFixed(2)}% of pixels off by more than 8`);
if (mean > MEAN) fail(`pixels: mean |diff| ${mean.toFixed(3)} > ${MEAN}`);
if (unknownSkipped) console.log(`(${unknownSkipped} vertex floats skipped: the original read them from past the end of its own UV array — not reproducible, mesh.md)`);
console.log(failures ? `FAIL  ${failures} difference(s)` : 'PASS  the port submits what the original submitted');
process.exit(failures ? 1 : 0);
