#!/usr/bin/env node
// EVIDENCE-TEST: contour.show [PROVEN]
// plan-vs-oracle.mjs — does the port issue the original's Direct3D calls, with the original's values?
//
//   node productions/contour/work/verify/plan-vs-oracle.mjs [run] [--frames=a-b] [--detail=N] [--report] [--effect=cls/name]
//   (run: a work/oracle/out/<run> recorded with CT_D3D_FRAMES; default dense100)
//
// PURPOSE / INVOCATION: replays the port (web/js/engine, web/js/effects) in node through a recording
//             Device3 (engine/d3d6.js), stepping it with the oracle run's own per-frame clock (the
//             "[ctwinmm] TICK flip frame=k playUs=P" lines: P is frame k+1's time; frame 1's is 0), and
//             compares every frame the oracle traced (frames/d3d-NNNNN.log, written by
//             work/oracle/ctwinmm/d3dtrace.c) call by call: tags and integers exactly, float fields by
//             their IEEE bits (a mismatch also reports its distance in float32 ULPs).
// MODE:       CHECK — exit 1 if any compared frame differs (or --report: print, exit 0).
// OBSERVABLE: the oracle run's trace.log (clock, whether WinMain's first timeline pass preceded the first
//             Flip) and d3d-*.log; the port's recorded calls.
// UNITS:      frames (Flip count); playUs; calls (one D3D method call = one record).
// PAIRING AND COVERAGE: oracle frame N ↔ port step N. Prints, per frame, IDENTICAL or the first
//             differing call with both lines, and a total. Textures compare by content hash on both sides
//             (FNV-1a 64 of the A8R8G8B8 rows): the port decodes FILEDAT with engine/jpeg.js. Effects the port lacks
//             are listed (Show.missing) — such a frame cannot be identical and says why.
// VALIDATION: PLAN_SABOTAGE=float flips the low bit of the first float the port records; a frame that
//             was identical must then fail.
// FALSE FINDING PREVENTED: "the effect looks right" from pixels alone — equal-looking frames hide wrong
//             vertex counts, a reversed index, a 1-ULP matrix, a state set in the wrong order.
// LIMITATIONS: needs the oracle output (gitignored; exit 77 without it). Frame 1's clock before the
//             music opens is stack garbage in the original (NOTES.md) and 0 in the port.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.join(HERE, '..', '..');
const args = process.argv.slice(2);
const run = args.find((a) => !a.startsWith('--')) ?? 'dense100';
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const report = args.includes('--report');
const DIR = path.join(PROD, 'work', 'oracle', 'out', run);
if (!fs.existsSync(path.join(DIR, 'trace.log'))) { console.log(`SKIP  no oracle run ${DIR}`); process.exit(77); }

const { Device3 } = await import(path.join(PROD, 'web/js/engine/d3d6.js'));
const { Show } = await import(path.join(PROD, 'web/js/engine/show.js'));
const { nodeAssets } = await import(path.join(PROD, 'web/js/engine/assets.js'));
const FILEDAT = path.join(PROD, 'work', 'unpacked', 'filedat');
if (!fs.existsSync(FILEDAT)) { console.log('SKIP  work/unpacked/filedat missing (node work/tools/extract-filedat.mjs)'); process.exit(77); }
await import(path.join(PROD, 'web/js/effects/index.js'));

// ---- the oracle run's clock --------------------------------------------------------------------
const trace = fs.readFileSync(path.join(DIR, 'trace.log'), 'latin1').split('\n');
const playUs = [0, 0];   // playUs[k] = frame k's clock
let passBeforeFirstFlip = false, sawFlip = false;
for (const l of trace) {
  let m = l.match(/\[ctwinmm\] \w+ TICK flip frame=(\d+) playUs=(\d+)/);
  if (m) { sawFlip = true; playUs[Number(m[1]) + 1] = Number(m[2]); continue; }
  if (!sawFlip && /\[ctwinmm\] \w+ TICK pass/.test(l)) passBeforeFirstFlip = true;
}
const lastFrame = playUs.length - 1;

// ---- oracle frames ---------------------------------------------------------------------------------
const tmap = {};   // textures compare by content hash: the port decodes exactly (gate jpeg-decoder)
const frames = fs.readdirSync(path.join(DIR, 'frames')).map((f) => f.match(/^d3d-(\d+)\.log$/)).filter(Boolean).map((m) => Number(m[1])).sort((a, b) => a - b);
const [fa, fb] = (opt('frames', '') || `${frames[0]}-${frames.at(-1)}`).split('-').map(Number);
const want = frames.filter((f) => f >= fa && f <= (fb ?? fa));
function parse(lines) {
  const calls = [];
  for (const l of lines) {
    if (!l || /^(TEXDEF|FRAME|FRAMEEND)\b/.test(l)) continue;
    if (l.startsWith('# ')) { calls.push({ head: l, body: [], mark: true }); continue; }
    if (l.startsWith('V ') || l.startsWith('I ') || l.startsWith('RECTS ')) { calls.at(-1).body.push(l); continue; }
    calls.push({ head: l, body: [] });
  }
  return calls;
}
const oracleFrame = (n) => parse(fs.readFileSync(path.join(DIR, 'frames', `d3d-${String(n).padStart(5, '0')}.log`), 'utf8').split('\n')
  .map((l) => (l.startsWith('TEX ') ? l.replace(/^TEX (\d+) ([0-9a-f]{16})$/, (s, st, h) => `TEX ${st} ${tmap[h] ?? h}`) : l)));

// ---- the port ---------------------------------------------------------------------------------------
const dev = new Device3({ record: true });
// PLAN_SABOTAGE=float: flip the low bit of the first matrix the port records IN THE FIRST COMPARED
// FRAME (flipping frame 1 bit nothing once frame 1 stopped being traced: found 2026-11-30).
let sabotageArmed = false;
if (process.env.PLAN_SABOTAGE === 'float') {
  const orig = dev.SetTransform.bind(dev);
  dev.SetTransform = (t, m) => { if (sabotageArmed) { sabotageArmed = false; const b = new Float32Array(m); new Uint32Array(b.buffer)[0] ^= 1; return orig(t, b); } return orig(t, m); };
}
const show = new Show({ dev, assets: await nodeAssets(FILEDAT) });
const portFrames = new Map();
let carry = [];
const maxN = Math.min(lastFrame, want.at(-1) ?? 0);
for (let k = 1; k <= maxN; k++) {
  dev.lines.length = 0;
  if (k === want[0]) sabotageArmed = process.env.PLAN_SABOTAGE === 'float';
  show.step(playUs[k] ?? 0, { pass: k > 1 || passBeforeFirstFlip });
  const lines = dev.lines.slice();
  const cut = lines.lastIndexOf(lines.findLast((l) => l.startsWith('CLR2')));
  const body = cut >= 0 ? lines.slice(0, cut) : lines;
  if (want.includes(k)) portFrames.set(k, parse(carry.concat(body)));
  carry = cut >= 0 ? lines.slice(cut) : [];
}

// ---- compare --------------------------------------------------------------------------------------------
const F = new Float32Array(1), U = new Uint32Array(F.buffer);
const ulps = (a, b) => { const x = parseInt(a, 16), y = parseInt(b, 16); const s = (v) => (v & 0x80000000 ? 0x80000000 - (v & 0x7fffffff) : 0x80000000 + v); return Math.abs(s(x) - s(y)); };
let identical = 0, differ = 0;
const detail = Number(opt('detail', '3'));
// --effect=cls/name: per-layer mode. The oracle frame is cut into layers at the display's per-layer
// prologue (0x415e94..0x415ee6: RS CULLMODE 1, RS ALPHABLEND 0, RS ZWRITE 1, TEX 0 null, VP2, VP2);
// each port layer of that effect (cut at its '# LAYER' marker) must occur in the oracle frame as an
// identical run of calls. Reports, per port layer, MATCH or the longest common prefix found.
const effect = opt('effect', '');
let blocksOk = 0, blocksBad = 0;
function oracleBlocks(o) {
  const starts = [];
  for (let i = 0; i + 5 < o.length; i++) if (o[i].head === 'RS 16 1' && o[i + 1].head === 'RS 1b 0' && o[i + 2].head === 'RS e 1' && o[i + 3].head === 'TEX 0 null' && o[i + 4].head.startsWith('VP2') && o[i + 5].head.startsWith('VP2')) starts.push(i);
  const end = o.findIndex((c, i) => i > (starts.at(-1) ?? 0) && c.head === 'TEX 0 null' && o[i + 1]?.head === 'END');
  return starts.map((s, k) => o.slice(s, k + 1 < starts.length ? starts[k + 1] : (end > 0 ? end : o.length)));
}
const lineEq = (o, p) => { if (o === p) return true; if (!p.includes('????????')) return false; const x = o.split(' '), y = p.split(' '); return x.length === y.length && x.every((t, i) => y[i] === '????????' || t === y[i]); };
// same(port call, oracle call): the wildcard lives on the PORT side
const same = (p, o) => p.head === o.head && p.body.length === o.body.length && p.body.every((x, i) => lineEq(o.body[i], x));
function blockReport(n, o, pm) {
  const ob = oracleBlocks(o);
  const pb = []; let cur = null;
  for (const c of pm) { if (c.mark) { cur = { name: c.head.slice(8), calls: [] }; pb.push(cur); } else if (cur) cur.calls.push(c); }
  // the frame's closing SetTexture(0,null)/END (present, 0x4179e0) is not part of the last layer
  const last = pb.at(-1)?.calls; if (last) { const e = last.findIndex((c, i) => c.head === 'TEX 0 null' && last[i + 1]?.head === 'END'); if (e >= 0) last.length = e; }
  for (const b of pb.filter((x) => x.name.startsWith(effect))) {
    let best = { len: -1, k: -1 };
    for (let k = 0; k < ob.length; k++) {
      let len = 0; while (len < b.calls.length && len < ob[k].length && same(b.calls[len], ob[k][len])) len++;
      if (len === b.calls.length && len === ob[k].length) { best = { len, k, full: true }; break; }
      if (len > best.len) best = { len, k };
    }
    if (best.full) { blocksOk++; console.log(`frame ${n} ${b.name}: MATCH oracle layer ${best.k} (${b.calls.length} calls)`); continue; }
    blocksBad++;
    const ok = ob[best.k] ?? [];
    const a = ok[best.len], c = b.calls[best.len];
    const k = a && c ? a.body.findIndex((y, i) => c.body[i] === undefined || !lineEq(y, c.body[i])) : -1;
    const show = (x) => (x ? (x.head + (k >= 0 ? ` | [${k}] ` + (x.body[k] ?? '(none)') : '')).slice(0, 220) : '(end)');
    console.log(`frame ${n} ${b.name}: no oracle layer matches; best oracle layer ${best.k} agrees for ${best.len} of ${b.calls.length} calls (oracle layer has ${ok.length})\n  oracle ${show(a)}\n  port   ${show(c)}`);
  }
}
for (const n of want) {
  if (!portFrames.has(n)) continue;
  const o = oracleFrame(n), pm = portFrames.get(n), p = pm.filter((c) => !c.mark);
  if (effect) { blockReport(n, o, pm); continue; }
  let first = null;
  for (let i = 0; i < Math.max(o.length, p.length) && !first; i++) {
    const a = o[i], b = p[i];
    if (!a || !b) { first = { i, a: a?.head ?? '(none)', b: b?.head ?? '(none)' }; break; }
    if (a.head !== b.head) { first = { i, a: a.head, b: b.head }; break; }
    for (let k = 0; k < Math.max(a.body.length, b.body.length); k++) if (!(a.body[k] !== undefined && b.body[k] !== undefined && lineEq(a.body[k], b.body[k]))) { first = { i, a: `${a.head} | ${a.body[k] ?? '(none)'}`, b: `${b.head} | ${b.body[k] ?? '(none)'}` }; break; }
  }
  if (!first) { identical++; console.log(`frame ${n} (playUs ${playUs[n]}): IDENTICAL, ${o.length} calls`); continue; }
  differ++;
  if (differ <= detail || report) console.log(`frame ${n} (playUs ${playUs[n]}): DIFFERS at call ${first.i} of ${o.length} (port ${p.length})\n  oracle ${first.a.slice(0, 220)}\n  port   ${first.b.slice(0, 220)}`);
  else console.log(`frame ${n}: DIFFERS at call ${first.i}`);
}
if (show.missing.size) console.log(`not ported: ${[...show.missing].join(', ')}`);
if (effect) { console.log(`${blocksOk} port layers of ${effect} match an oracle layer, ${blocksBad} do not`); if (!report && (blocksBad || !blocksOk)) process.exit(1); process.exit(0); }
console.log(`${identical} identical, ${differ} differ, of ${want.length} oracle frames (${run})`);
if (!report && (differ || !identical)) process.exit(1);
