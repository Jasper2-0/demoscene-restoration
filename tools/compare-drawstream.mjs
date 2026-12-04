#!/usr/bin/env node
// compare-drawstream.mjs — diff two draw streams, draw for draw.
//
// MODE:       REPORT — prints the per-draw comparison. Exits 1 only when the two
//             streams cannot be compared at all (missing, empty, partial, or a
//             different API), never because they disagree. A disagreement is the
//             finding; refusing to compare is a failure.
// OBSERVABLE: primitive type, vertex count and stride per draw, then vertex-data
//             digest, then the state in force — paired by SUBMISSION ORDER.
// UNITS:      counts are vertices, never triangles. `stride` is bytes.
//
//   node tools/compare-drawstream.mjs <a.jsonl> <b.jsonl> [--limit N] [--state] [--json]
//
// --json prints ONE JSON summary instead of the report (drawsA/B, shapeAgree, firstDiff,
// and per pass when both sides are pass-tagged) — what a gate reads.
//
// PASS BY PASS, when both sides carry `walk.pass` (the oracle: the k-th FUN_00406004
// call this frame; sonnet's port: the k-th #drawAll). Whole-frame pairing by order
// lets ONE divergence shift every later pair — the beach's reflection and main passes
// read as one long mismatch after draw 133. Within a pass, a divergence stays in that
// pass, so "the reflection pairs, the main pass diverges at its draw 66" is an address.
//
// Reads tools/DRAWSTREAM.md envelopes and nothing else, so it does not care which
// machine produced either side — a browser wrapping MiniD3D8, or an x86 emulator
// running the original.
//
// PAIRING IS BY ORDER, NEVER BY COUNT. From tools/winebox/compare-draws.mjs: with
// three clips live, two different effects both submitted 4719 vertices, and
// pairing on that cost three wrong fixes and a -0.14 regression. A vertex count
// is not an identity. The Nth draw is the Nth draw, and where the two sides stop
// lining up, THAT is the answer — so the first divergence is reported loudly
// rather than being averaged into a similarity score.
import { readFileSync } from 'node:fs';

const argv = process.argv.slice(2);
// Positional args are what is left after each option AND ITS VALUE is removed.
// Filtering on a leading `--` alone counts the value of `--limit 12` as a third
// file, which reports a usage error for a command line that is correct.
const VALUE_OPTS = new Set(['limit']);
const files = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) { if (VALUE_OPTS.has(a.slice(2))) i++; continue; }
  files.push(a);
}
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i < 0 ? d : (argv[i + 1]?.startsWith('--') ? true : argv[i + 1]) ?? true;
};
if (files.length !== 2) {
  console.error('usage: compare-drawstream.mjs <a.jsonl> <b.jsonl> [--limit N] [--state]');
  process.exit(2);
}
const LIMIT = Number(opt('limit', 20));
const SHOW_STATE = argv.includes('--state');
const JSON_OUT = argv.includes('--json');
const say = JSON_OUT ? () => {} : (...a) => console.log(...a);

const load = (f) => {
  const line = readFileSync(f, 'utf8').split('\n').find((l) => l.trim());
  if (!line) throw new Error(`${f} is empty`);
  return JSON.parse(line);
};
const [A, B] = files.map(load);

// REFUSE A MISMATCHED API rather than paper over it (DRAWSTREAM.md). Mapping one
// API's state onto another's is a translation, and a translation's bugs arrive
// looking exactly like findings about the port.
if (A.api?.name !== B.api?.name || A.api?.version !== B.api?.version) {
  console.error(`refusing to compare ${JSON.stringify(A.api)} against ${JSON.stringify(B.api)}`);
  console.error('these are different APIs; a diff between them would be a diff of the');
  console.error('translation, not of the demo.');
  process.exit(1);
}
for (const [f, r] of [[files[0], A], [files[1], B]]) {
  if (r.partial) {
    console.error(`${f} is a PARTIAL frame (${r.partial.drawsBefore} draws, stopped: ` +
                  `${r.partial.error}). A truncated frame is not a short frame, so it`);
    console.error('is not comparable. Fix the recorder before reading anything into this.');
    process.exit(1);
  }
  if (!r.draws?.length) { console.error(`${f} has no draws`); process.exit(1); }
}

const label = (r, f) => `${r.side ?? '?'} (${f.split('/').pop()})`;
say(`A = ${label(A, files[0])}   ${A.draws.length} draws, ` +
            `${A.draws.reduce((n, d) => n + d.vertexCount, 0)} vertices`);
say(`B = ${label(B, files[1])}   ${B.draws.length} draws, ` +
            `${B.draws.reduce((n, d) => n + d.vertexCount, 0)} vertices`);
say(`A at ${JSON.stringify(A.at)}`);
say(`B at ${JSON.stringify(B.at)}`);
say();

// The shape of a draw, WITHOUT identity that cannot line up across recorders.
// Texture ids are creation-order on both sides and their pools differ, so they
// are reported but never used to decide agreement — a difference there would be
// an artefact of numbering rather than of the demo.
const shape = (d) => `${d.prim}:${d.vertexCount}:${d.stride}`;

let firstDiff = -1;
const rows = [];
const n = Math.max(A.draws.length, B.draws.length);
for (let i = 0; i < n; i++) {
  const a = A.draws[i], b = B.draws[i];
  const sa = a ? shape(a) : '(none)', sb = b ? shape(b) : '(none)';
  const same = sa === sb;
  if (!same && firstDiff < 0) firstDiff = i;
  const vsame = a?.vertsDigest && b?.vertsDigest ? a.vertsDigest === b.vertsDigest : null;
  rows.push({ i, sa, sb, same, vsame,
              ta: a ? JSON.stringify(a.textures) : '-',
              tb: b ? JSON.stringify(b.textures) : '-' });
}

const agree = rows.filter((r) => r.same).length;
const vboth = rows.filter((r) => r.vsame !== null);
const vagree = vboth.filter((r) => r.vsame).length;

say(`shape agreement (prim:vertexCount:stride): ${agree}/${n}`);
if (vboth.length) {
  say(`vertex-data agreement: ${vagree}/${vboth.length}` +
              (vagree === vboth.length ? '' : '   (--verts on both sides to compare bytes)'));
}
say(firstDiff < 0
  ? '\nno shape divergence — every draw pairs'
  : `\nFIRST SHAPE DIVERGENCE AT DRAW ${firstDiff}. Everything before it pairs, which is\n` +
    'what makes this an address rather than a score: the frame is identical up to\n' +
    'here and the demo takes a different turn at this draw.');
say();

const show = firstDiff < 0 ? rows.slice(0, LIMIT)
  : rows.slice(Math.max(0, firstDiff - 3), Math.max(0, firstDiff - 3) + LIMIT);
say('  draw  A shape              B shape              verts  A tex / B tex');
for (const r of show) {
  const mark = r.same ? (r.vsame === false ? ' ~' : '  ') : ' *';
  const v = r.vsame === null ? ' - ' : r.vsame ? ' = ' : ' X ';
  say(`${mark}${String(r.i).padStart(5)}  ${r.sa.padEnd(20)} ${r.sb.padEnd(20)} ` +
              `${v}   ${r.ta} / ${r.tb}`);
}
say('\n  * shape differs   ~ same shape, different vertex bytes   = bytes equal');

if (SHOW_STATE && firstDiff >= 0) {
  const a = A.draws[firstDiff], b = B.draws[firstDiff];
  say(`\nstate at draw ${firstDiff}:`);
  for (const k of ['state', 'tss', 'xform']) {
    say(`  ${k}:`);
    say(`    A ${JSON.stringify(a?.[k])?.slice(0, 300)}`);
    say(`    B ${JSON.stringify(b?.[k])?.slice(0, 300)}`);
  }
}

// ---- pass by pass
// A draw belongs to a pass only while that pass is running: the oracle marks draws
// after FUN_00406004 returned with `in: null` (the render tail), and those are counted
// separately, never paired into the pass they happen to follow.
const passOf = (d) => (d?.walk && d.walk.in !== null && Number.isInteger(d.walk.pass) && d.walk.pass >= 0
  ? d.walk.pass : null);
const walkOf = (d) => (d?.walk?.in === 'walk' && Number.isInteger(d.walk.n) && d.walk.n >= 0 ? d.walk.n : null);
const pairUp = (a, b) => {
  let agreeP = 0, firstP = -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const same = a[i] && b[i] && shape(a[i]) === shape(b[i]);
    if (same) agreeP++; else if (firstP < 0) firstP = i;
  }
  return { agree: agreeP, firstDiff: firstP };
};
const tagged = (r) => r.draws.some((d) => passOf(d) !== null);
const passes = [];
if (tagged(A) && tagged(B)) {
  const ids = [...new Set([...A.draws, ...B.draws].map(passOf).filter((p) => p !== null))].sort((x, y) => x - y);
  say('\npass by pass (draws outside any pass are left out here):');
  say('  pass  A draws  B draws  shape agree  first divergence (index within the pass)');
  for (const p of ids) {
    const a = A.draws.filter((d) => passOf(d) === p), b = B.draws.filter((d) => passOf(d) === p);
    const { agree: agreeP, firstDiff: firstP } = pairUp(a, b);
    // ...and walk by walk inside it (FUN_00405f8b call n of this pass), when both sides say.
    const walks = [];
    const wids = [...new Set([...a, ...b].map(walkOf).filter((w) => w !== null))].sort((x, y) => x - y);
    for (const w of wids) {
      const aw = a.filter((d) => walkOf(d) === w), bw = b.filter((d) => walkOf(d) === w);
      walks.push({ walk: w, a: aw.length, b: bw.length, ...pairUp(aw, bw),
                   mask: (aw[0] ?? bw[0]).walk.mask, mode: (aw[0] ?? bw[0]).walk.mode });
    }
    passes.push({ pass: p, a: a.length, b: b.length, agree: agreeP, firstDiff: firstP, walks });
    say(`  ${String(p).padStart(4)}  ${String(a.length).padStart(7)}  ${String(b.length).padStart(7)}  ` +
        `${`${agreeP}/${Math.max(a.length, b.length)}`.padStart(11)}  ${firstP < 0 ? 'none — pairs fully' : firstP}`);
    for (const w of walks) {
      say(`        walk ${w.walk} (mask ${w.mask}, mode ${w.mode})  A ${w.a}  B ${w.b}  ` +
          `agree ${w.agree}  ${w.firstDiff < 0 ? 'pairs fully' : `first divergence ${w.firstDiff}`}`);
    }
  }
  const outside = (r) => r.draws.filter((d) => d.walk && d.walk.in === null).length;
  const untagged = (r) => r.draws.filter((d) => !d.walk).length;
  say(`  outside any pass: A ${outside(A)} (render tail)  B ${outside(B)};  untagged: A ${untagged(A)}  B ${untagged(B)}`);
} else {
  say('\n(no pass-by-pass section: ' + (tagged(A) ? 'B' : 'A') + ' carries no walk.pass tags)');
}

if (JSON_OUT) {
  process.stdout.write(JSON.stringify({
    drawsA: A.draws.length, drawsB: B.draws.length, shapeAgree: agree, firstDiff, passes,
  }) + '\n');
}
