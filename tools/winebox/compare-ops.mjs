#!/usr/bin/env node
// compare-ops.mjs — the original's draw stream against the port's, frame by frame, op by op.
//
//   node tools/winebox/compare-ops.mjs original.jsonl port.jsonl [--context 3] [--max 12] [--strict]
//   node tools/winebox/compare-ops.mjs original.jsonl port.jsonl --draws [--tol 1e-3]
//
// --draws compares DRAWS instead of ops: each side's draws (the original's `draws`, the port's
// `states` snapshots — matrices OBSERVED in MiniGL, not rebuilt) paired by submission order on
// mode:vertexCount:texture, then the modelview and projection in effect compared numerically
// (max |difference| relative to the matrix's own scale, against --tol).
//
// PURPOSE / INVOCATION: the call-stream comparison. original.jsonl from parse-apitrace.mjs (rows
//             carry `clock`), port.jsonl from record-minigl-draws.mjs --times … --matrix (rows carry
//             `showTime`). Frames pair by instant; within a frame the two op lists are aligned by
//             a longest-common-subsequence diff — SUBMISSION ORDER, never counts (tools/DRAWSTREAM.md).
// MODE:       REPORT by default (always exits 0 unless malformed); CHECK with --strict (exit 1 when
//             any paired frame differs).
// OBSERVABLE: per frame, the ops each side has that the other lacks at that point in the order:
//             transforms with their values, matrix-stack ops, texture binds, primitives with mode,
//             vertex count and texture.
// UNITS:      ops; times in show seconds.
// VALIDATION: the port's annotations that the original's side cannot carry (colour summaries,
//             `[blend… depth…]` state) are stripped before comparing; `raw elems`/`raw arrays` (draws
//             outside a MiniGL method) are compared as `elems`/`arrays`.
// FALSE FINDING PREVENTED: pairing two different effects' draws because their vertex counts match
//             (compare-draws.mjs's history); and a "match" between frames of different instants.
// STATUS:     2026-12-03, energia's call-stream oracle.
import fs from 'node:fs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d);
const files = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--context', '--max'].includes(args[i - 1])));
if (files.length !== 2) { console.error('usage: compare-ops.mjs original.jsonl port.jsonl [--context N] [--max N] [--strict]'); process.exit(2); }
const read = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const orig = read(files[0]), port = read(files[1]);
const CTX = opt('--context', 3), MAX = opt('--max', 12), strict = args.includes('--strict');

const norm = (op) => op
  .replace(/^raw (elems|arrays)/, '$1')
  .replace(/(:t\d+)\s.*$/, '$1');          // drop the port's colour / state annotations

function diff(a, b) {                       // LCS table, then the edit script
  const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ed = []; let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { ed.push(['=', a[i], i, j]); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { ed.push(['+', b[j], i, j]); j++; }
    else { ed.push(['-', a[i], i, j]); i++; }
  }
  return ed;
}

const drawsMode = args.includes('--draws');
const TOL = args.includes('--tol') ? Number(args[args.indexOf('--tol') + 1]) : 1e-3;
const key = (d) => `${d.mode}:${d.n}:t${d.tex ?? d.units?.[0]?.tex ?? 0}`;
// A matrix difference is NOT normalised by the matrix's largest entry: a translation of ~900
// once made a 50° rotation difference read as 1e-3. The linear part (and the projective row) is
// compared absolutely; only the translation column relative to its own magnitude.
const mdiff = (a, b) => {
  if (!a || !b) return Infinity;
  if (a.length !== 16) {                           // a vector (bbox corner): relative to its magnitude
    const scale = Math.max(1, ...a.map(Math.abs), ...b.map(Math.abs));
    return Math.max(...a.map((v, k) => Math.abs(v - b[k]))) / scale;
  }
  let worst = 0;
  for (let k = 0; k < 16; k++) if (k < 12 || k === 15) worst = Math.max(worst, Math.abs(a[k] - b[k]));
  const tScale = Math.max(1, Math.abs(a[12]), Math.abs(a[13]), Math.abs(a[14]));
  for (let k = 12; k < 15; k++) worst = Math.max(worst, Math.abs(a[k] - b[k]) / tScale);
  return worst;
};
let differing = 0, paired = 0;
if (drawsMode) {
  for (const o of orig) {
    const p = port.find((r) => Math.abs((r.showTime ?? r.time) - o.clock) < 1e-6);
    if (!p) { console.log(`clock ${o.clock}: no port row`); continue; }
    paired++;
    const A = o.draws ?? [], B = (p.states ?? []).filter((s) => s.kind);
    const ed = diff(A.map(key), B.map(key));
    let ia = 0, ib = 0, ok = 0; const lines = [];
    for (const [t, k] of ed) {
      if (t === '=') {
        const da = A[ia++], db = B[ib++];
        const mv = mdiff(da.modelview, db.modelview), pj = mdiff(da.projection, db.projection);
        // vertex bounding boxes (object space), where both sides recorded one
        let bbBad = false;
        const bb = da.lo && db.lo ? Math.max(mdiff(da.lo, db.lo), mdiff(da.hi, db.hi)) : null;
        if (da.verts && db.verts) {
          // a vertex-width mismatch (a field one side records and the other does not — e.g. an
          // oracle blessed before normals were recorded) is a disagreement, never a silent pass
          const vd = da.verts.length !== db.verts.length || da.verts.some((v, q) => v.length !== db.verts[q].length) ? Infinity
            : Math.max(0, ...da.verts.map((v, q) => Math.max(...v.map((x, c) => (x == null || db.verts[q][c] == null ? (x === (db.verts[q][c] ?? null) ? 0 : Infinity) : Math.abs(x - db.verts[q][c]) / (c < 3 ? Math.max(1, Math.abs(x)) : 1))))));
          if (vd > TOL) lines.push(`  ≠ ${k.padEnd(24)} draw ${da.i}: vertices/texcoords ${vd.toExponential(1)}\n      original ${JSON.stringify(da.verts.slice(0, 4))}\n      port     ${JSON.stringify(db.verts.slice(0, 4))}`);
          if (vd > TOL) bbBad = true;
        }
        if (bb != null && bb > TOL) lines.push(`  ≠ ${k.padEnd(24)} draw ${da.i}: vertex bbox ${bb.toExponential(1)}  original ${JSON.stringify([da.lo, da.hi])}  port ${JSON.stringify([db.lo, db.hi])}`);
        // raster state (blend / depth / cull / current colour), where both sides recorded it. The
        // blend function matters only while blending, the cull face only while culling.
        let stBad = false;
        if (da.gl && db.gl) {
          const g = da.gl, h = db.gl, why = [];
          // Only state that can change a pixel: GL writes no depth while the depth test is off
          // (whatever the mask says), and culling acts on polygons only, never on lines or points.
          const polygon = !/^(LINES|LINE_STRIP|LINE_LOOP|POINTS)$/.test(da.mode);
          for (const f of ['blend', 'depthTest', 'shade', 'texGen', 'env0']) if (g[f] !== undefined && h[f] !== undefined && g[f] !== h[f]) why.push(`${f} ${g[f]}/${h[f]}`);
          // GL_NORMALIZE changes a pixel only where the normal is read: under texgen (lighting is off)
          if ((g.texGen || h.texGen) && g.normalize !== undefined && h.normalize !== undefined && g.normalize !== h.normalize) why.push(`normalize ${g.normalize}/${h.normalize}`);
          if (g.depthTest && h.depthTest && g.depthMask !== h.depthMask) why.push(`depthMask ${g.depthMask}/${h.depthMask}`);
          if (polygon && g.cull !== h.cull) why.push(`cull ${g.cull}/${h.cull}`);
          if (g.blend && h.blend && g.blendFunc !== h.blendFunc) why.push(`blendFunc ${g.blendFunc}/${h.blendFunc}`);
          if (polygon && g.cull && h.cull && g.cullFace !== h.cullFace) why.push(`cullFace ${g.cullFace}/${h.cullFace}`);
          const cd = g.color && h.color ? Math.max(...g.color.map((x, c) => Math.abs(x - h.color[c]))) : 0;
          if (cd > TOL) why.push(`colour ${JSON.stringify(g.color)}/${JSON.stringify(h.color)}`);
          // the unit-0 texture matrix, while unit 0 samples (both sides record null otherwise)
          if (g.texMatrix0 && h.texMatrix0 && mdiff(g.texMatrix0, h.texMatrix0) > TOL) why.push(`texMatrix0 ${JSON.stringify(g.texMatrix0)}/${JSON.stringify(h.texMatrix0)}`);
          if (why.length) { stBad = true; lines.push(`  ≠ ${k.padEnd(24)} draw ${da.i}: state (original/port) ${why.join('; ')}`); }
        }
        if (mv <= TOL && pj <= TOL && !(bb > TOL) && !bbBad && !stBad) ok++;
        else if (mv > TOL || pj > TOL) lines.push(`  ≠ ${k.padEnd(24)} draw ${da.i}: modelview ${mv === Infinity ? 'missing' : mv.toExponential(1)}  projection ${pj === Infinity ? 'missing' : pj.toExponential(1)}`
          + (mv > TOL ? `\n      original mv ${JSON.stringify(da.modelview)}\n      port     mv ${JSON.stringify(db.modelview)}` : ''));
      } else if (t === '-') { lines.push(`  − ${k.padEnd(24)} original draw ${A[ia].i} has no port counterpart here`); ia++; }
      else { lines.push(`  + ${k.padEnd(24)} port draw ${ib} has no original counterpart here`); ib++; }
    }
    console.log(`\nframe ${o.frame} @ ${o.clock}s  original ${A.length} draws · port ${B.length} draws · ${ok} agree${lines.length ? '' : '  ·  ALL AGREE'}`);
    if (lines.length) { differing++; for (const l of lines.slice(0, MAX)) console.log(l); if (lines.length > MAX) console.log(`  … ${lines.length - MAX} more`); }
  }
  console.log(`\n${paired} frame(s) paired, ${differing} with disagreeing draws  (tolerance ${TOL} of the matrix scale)`);
  if (!paired) process.exit(1);
  process.exit(strict && differing ? 1 : 0);
}
for (const o of orig) {
  const p = port.find((r) => Math.abs((r.showTime ?? r.time) - o.clock) < 1e-6);
  if (!p) { console.log(`clock ${o.clock}: no port row`); continue; }
  paired++;
  const a = o.ops.map(norm), b = p.ops.map(norm);
  const ed = diff(a, b);
  const same = ed.filter((e) => e[0] === '=').length;
  const bad = ed.map((e, k) => (e[0] === '=' ? null : k)).filter((k) => k != null);
  console.log(`\nframe ${o.frame} @ ${o.clock}s  original ${a.length} ops · port ${b.length} ops · in common ${same}${bad.length ? `  ·  ${bad.length} differ` : '  ·  IDENTICAL'}`);
  if (!bad.length) continue;
  differing++;
  // print hunks: runs of non-'=' with context, at most MAX hunks
  const shown = new Set(); let hunks = 0;
  for (const k of bad) {
    if (shown.has(k)) continue;
    if (hunks++ >= MAX) { console.log('  …'); break; }
    let end = k; while (end + 1 < ed.length && ed[end + 1][0] !== '=') end++;
    console.log('  ' + '─'.repeat(40));
    for (let x = Math.max(0, k - CTX); x <= Math.min(ed.length - 1, end + CTX); x++) {
      shown.add(x);
      const [t, op] = ed[x];
      console.log(`  ${t === '=' ? ' ' : t === '-' ? '−' : '+'} ${t === '-' ? 'original' : t === '+' ? 'port    ' : '        '}  ${op}`);
    }
  }
}
console.log(`\n${paired} frame(s) paired, ${differing} differ${paired ? '' : ' — nothing to compare'}  (− original only · + port only)`);
if (!paired) process.exit(1);
if (strict && differing) process.exit(1);
