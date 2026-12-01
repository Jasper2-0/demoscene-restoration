#!/usr/bin/env node
// extract-oracle-evidence.mjs — a committed, hash-pinned digest of what the ORIGINAL drew.
//
//   node productions/wunderbar/work/tools/extract-oracle-evidence.mjs           # write work/evidence/oracle-frames.json
//   node productions/wunderbar/work/tools/extract-oracle-evidence.mjs --check   # recompute and compare
//
// MODE:       EXTRACT (default) / CHECK (--check: exits 1 if the committed digest differs
//             from what the local recordings give, 77 if the recordings are absent).
// OBSERVABLE: the oracle recordings under work/oracle/out/g<T>/ — the original running under
//             Wine with wbhook pinning its clocks (work/oracle/wbhook/wbhook.c), its Direct3D 9
//             calls for one frame (frame.json via d3dframe.mjs, draws via drawstate.mjs) and
//             its screenshot — plus the shipped log.txt's effect start/stop lines and the
//             original's decoded PCM (work/oracle/out/pcm/wbpcm.bin).
// UNITS:      per draw: shader bytecode identity (the baked file the compiled bytecode is),
//             named shader constants as the float32 values sent, render state, texture names,
//             and SHA-256 of each vertex attribute's values (by usage, little-endian, in
//             vertex order) and of the index list (rebased to its minimum); per recording the
//             screenshot's SHA-256.
//
// WHY THIS EXISTS: the recordings are tens of megabytes of the release's own data and are
//             not distributed; evidence records (work/evidence/schema.json) must cite a
//             committed file. This digest is that file: every number port-vs-oracle.mjs
//             compares is pinned here, so a record can say what the original did without
//             the recording being present.
// PAIRING AND COVERAGE: every g<T> recording, and every recording carrying run.json (its
//             schedule and timeline), with frame.json; the count is written into the
//             digest and printed.
// VALIDATION: ORACLE_EVIDENCE_SABOTAGE=drop omits the last recording from the recomputation;
//             --check must then exit 1.
// LIMITATIONS: a digest, not the data — it pins what was recorded; replaying it still needs
//             the recordings. Screenshot hashes pin the PNG files as written by the recorder.
// STATUS:     evidence extractor, 2026-11-28.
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

let recs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => (/^g\d+$/.test(d) || fs.existsSync(path.join(OUT, d, 'run.json'))) && fs.existsSync(path.join(OUT, d, 'frame.json'))).sort((a, b) => (a[0] === b[0] ? Number(a.replace(/\D/g, '')) - Number(b.replace(/\D/g, '')) : a < b ? -1 : 1)) : [];
if (!recs.length) { console.error('SKIP  no oracle recordings (work/oracle/out/g<T>)'); process.exit(77); }
if (process.env.ORACLE_EVIDENCE_SABOTAGE === 'drop') recs = recs.slice(0, -1);
const manifest = JSON.parse(fs.readFileSync(path.join(WORK, '..', 'web', 'assets', 'manifest.json'), 'utf8'));
const bytecode = (label) => { const [src, ...rest] = (label ?? '').split(' '); const macros = rest.join(' ').replace(/^\[|\]$/g, ''); return manifest.shaders.find((x) => x.source.toLowerCase() === src.toLowerCase() && x.macros === macros)?.file ?? null; };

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
  const T = Number(r.replace(/\D/g, ''));
  const run = fs.existsSync(path.join(dir, 'run.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')) : null;
  const shot = fs.readdirSync(dir).filter((x) => /^shot-\d+\.png$/.test(x)).sort((a, b) => parseInt(b.slice(5), 10) - parseInt(a.slice(5), 10))[0];
  const log = fs.readFileSync(path.join(dir, 'log.txt'), 'latin1').split(/\r?\n/).filter((l) => /\] (Starting|Stopping) effect: /.test(l)).map((l) => l.slice(7).trim());
  recordings.push({
    name: r,
    schedule: run?.schedule ?? `ff=500000,start=${(T - 1) * 1e6},step=100000,hold=${T * 1e6}`,
    recordedIteration: 'the 5th at the held clock',
    timeline: run?.timeline ? { path: run.timeline, sha256: sha(fs.readFileSync(path.join(WORK, '..', '..', '..', run.timeline))) } : 'release demo.xml',
    wineFrame: Number(frame.meta.frame), showMicros: Number(frame.meta.show_us),
    effectLog: log,
    screenshot: { file: shot, sha256: sha(fs.readFileSync(path.join(dir, shot))) },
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

const exe = path.join(WORK, 'unpacked', 'wunderbar', 'BH04 wunderbar.exe');
const releaseLog = path.join(WORK, 'unpacked', 'wunderbar', 'log.txt');
const pcm = path.join(OUT, 'pcm', 'wbpcm.bin');
const digest = {
  about: 'What the original BH04 wunderbar.exe drew at each oracle recording, as hashes and values. Produced by work/tools/extract-oracle-evidence.mjs from local recordings (not distributed).',
  exeSha256: fs.existsSync(exe) ? sha(fs.readFileSync(exe)) : null,
  recorder: { wbhookSourceSha256: sha(fs.readFileSync(path.join(WORK, 'oracle', 'wbhook', 'wbhook.c'))) },
  releaseLog: fs.existsSync(releaseLog) ? { sha256: sha(fs.readFileSync(releaseLog)), effectLines: fs.readFileSync(releaseLog, 'latin1').split(/\r?\n/).filter((l) => /\] (Starting|Stopping) effect: /.test(l)).length } : null,
  pcm: fs.existsSync(pcm) ? { file: 'work/oracle/out/pcm/wbpcm.bin (the original\'s DirectSound buffer, WB_PCM=1)', bytes: fs.statSync(pcm).size, sha256: sha(fs.readFileSync(pcm)) } : null,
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
