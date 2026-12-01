#!/usr/bin/env node
// extract-oracle-evidence.mjs — a committed, hash-pinned digest of what the ORIGINAL drew.
//
//   node productions/push-the-tempo/work/tools/extract-oracle-evidence.mjs           # write work/evidence/oracle-frames.json
//   node productions/push-the-tempo/work/tools/extract-oracle-evidence.mjs --check   # recompute and compare
//
// MODE:       EXTRACT (default) / CHECK (--check: exits 1 if the committed digest differs
//             from what the local recordings give, 77 if the recordings are absent).
// OBSERVABLE: the oracle recordings under work/oracle/out/ — the original running under Wine
//             with ptthook pinning its clocks (work/oracle/ptthook/ptthook.c), its Direct3D 9
//             calls for one frame (frame.json via d3dframe.mjs, draws via drawstate.mjs), the
//             frame's own back buffer (wbframe.bin) and the clock it read every frame (CLOCK
//             lines of wbtrace.log).
// UNITS:      per draw: shader bytecode identity (the baked file the compiled bytecode is),
//             named shader constants as the float32 values sent, render state, texture names,
//             and SHA-256 of each vertex attribute's values (by usage, little-endian, in
//             vertex order) and of the index list (rebased to its minimum); per recording the
//             back buffer's SHA-256 and the per-frame clock bits.
//
// WHY THIS EXISTS: the recordings are tens of megabytes of the release's own data and are
//             not distributed; evidence records (work/evidence/schema.json) must cite a
//             committed file. This digest is that file: every number port-vs-oracle.mjs
//             compares is pinned here, so a record can say what the original did without
//             the recording being present.
// PAIRING AND COVERAGE: every recording carrying run.json, frame.json and wbframe.bin; the
//             count is written into the digest and printed.
// VALIDATION: ORACLE_EVIDENCE_SABOTAGE=drop omits the last recording from the recomputation;
//             --check must then exit 1.
// LIMITATIONS: a digest, not the data — it pins what was recorded; replaying it still needs
//             the recordings.
// STATUS:     evidence extractor, 2026-11-29 (adapted from wunderbar's).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { drawStates } from './drawstate.mjs';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(WORK, 'oracle', 'out');
const DEST = path.join(WORK, 'evidence', 'oracle-frames.json');
const check = process.argv.includes('--check');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

let recs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => ['run.json', 'frame.json', 'wbframe.bin'].every((f) => fs.existsSync(path.join(OUT, d, f)))).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)) || a.localeCompare(b)) : [];
if (!recs.length) { console.error('SKIP  no oracle recordings (work/oracle/out)'); process.exit(77); }
if (process.env.ORACLE_EVIDENCE_SABOTAGE === 'drop') recs = recs.slice(0, -1);
const manifest = JSON.parse(fs.readFileSync(path.join(WORK, '..', 'web', 'assets', 'manifest.json'), 'utf8'));
let frameNow = null; let dirNow = null;
const bytecode = (label) => { const e = Object.values(frameNow.shaders).find((x) => x.source === label); if (!e) return null; const h = sha(fs.readFileSync(path.join(dirNow, e.bytecode))).slice(0, 16); return manifest.shaders.find((x) => x.file === `shaders/${h}.bin`)?.source ?? `shaders/${h}.bin`; };

const ELEM = { 0: [1, 4], 1: [2, 4], 2: [3, 4], 3: [4, 4], 4: [4, 1], 5: [4, 1], 8: [4, 1] };
const USAGE = ['POSITION', 'BLENDWEIGHT', 'BLENDINDICES', 'NORMAL', 'PSIZE', 'TEXCOORD', 'TANGENT', 'BINORMAL', 'TESSFACTOR', 'POSITIONT', 'COLOR', 'FOG', 'DEPTH', 'SAMPLE'];
function attributeHashes(dir, d) {
  const out = {};
  for (const el of d.decl) {
    const s = d.streams.find((x) => x.stream === el.stream);
    const spec = ELEM[el.type];
    if (!s || !spec) continue;
    const bytes = fs.readFileSync(path.join(dir, s.file));
    const n = Math.floor(bytes.length / s.stride);
    const w = spec[0] * spec[1];
    const buf = Buffer.alloc(n * w);
    for (let v = 0; v < n; v++) bytes.copy(buf, v * w, v * s.stride + el.offset, v * s.stride + el.offset + w);
    out[`${USAGE[el.usage]}${el.usageIndex}`] = { vertices: n, sha256: sha(buf) };
  }
  return out;
}

const recordings = [];
for (const r of recs) {
  const dir = path.join(OUT, r);
  const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
  frameNow = frame; dirNow = dir;
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  const clocks = fs.readFileSync(path.join(dir, 'wbtrace.log'), 'latin1').split('\n').filter((l) => l.startsWith('CLOCK ')).map((l) => l.match(/seconds=(?:0x)?([0-9a-f]+)/)[1]).slice(0, Number(frame.meta.frame) + 1);
  recordings.push({
    name: r,
    schedule: run.schedule,
    recordedIteration: 'the 4th at the held clock',
    wineFrame: Number(frame.meta.frame), showMicros: Number(frame.meta.show_us),
    clockBits: clocks.join(','),
    backBuffer: { file: 'wbframe.bin', sha256: sha(fs.readFileSync(path.join(dir, 'wbframe.bin'))) },
    draws: drawStates(frame).map((d) => {
      let indices = null;
      if (d.index) {
        const raw = fs.readFileSync(path.join(dir, d.index));
        const ix = new Uint16Array(raw.buffer, raw.byteOffset, raw.length / 2);
        let min = Infinity; for (const x of ix) if (x < min) min = x;
        const rebased = Uint16Array.from(ix, (x) => x - min);
        indices = { count: ix.length, sha256: sha(Buffer.from(rebased.buffer)) };
      }
      return {
        vs: { label: d.vs, bytecode: bytecode(d.vs) }, ps: { label: d.ps, bytecode: bytecode(d.ps) },
        primType: d.primType, prims: d.prims, target: d.target === 'backbuffer' ? 'backbuffer' : 'texture',
        vsConstants: d.vsConstants, psConstants: d.psConstants,
        samplers: Object.fromEntries(Object.entries(d.samplers).map(([k, s]) => [k, { texture: /^Temp\d*$/.test(s.texture ?? '') ? 'renderTarget' : s.texture, ADDRESSU: s.ADDRESSU, ADDRESSV: s.ADDRESSV, MAGFILTER: s.MAGFILTER, MINFILTER: s.MINFILTER, MIPFILTER: s.MIPFILTER }])),
        state: d.state, attributes: attributeHashes(dir, d), indices,
      };
    }),
  });
}

const exe = path.join(WORK, 'unpacked', 'push-the-tempo', 'Push_the_tempo_by_Solar', 'ptt.unpacked.exe');
const digest = {
  about: 'What the original Push the tempo.exe (UPX-unpacked) drew at each oracle recording, as hashes and values. Produced by work/tools/extract-oracle-evidence.mjs from local recordings (not distributed).',
  exeSha256: fs.existsSync(exe) ? sha(fs.readFileSync(exe)) : null,
  recorder: { ptthookSourceSha256: sha(fs.readFileSync(path.join(WORK, 'oracle', 'ptthook', 'ptthook.c'))) },
  recordingCount: recordings.length,
  recordings,
};
const text = `${JSON.stringify(digest, null, 1)}\n`;
if (check) {
  const want = fs.existsSync(DEST) ? fs.readFileSync(DEST, 'utf8') : '';
  if (want !== text) { console.log(`FAIL  ${path.relative(process.cwd(), DEST)} differs from what the ${recordings.length} local recordings give`); process.exit(1); }
  console.log(`PASS  oracle-frames.json equals the digest of ${recordings.length} recordings`);
  process.exit(0);
}
fs.mkdirSync(path.dirname(DEST), { recursive: true });
fs.writeFileSync(DEST, text);
console.log(`wrote ${path.relative(process.cwd(), DEST)}: ${recordings.length} recordings, ${recordings.reduce((n, r) => n + r.draws.length, 0)} draws, ${(text.length / 1024).toFixed(0)} KiB`);
