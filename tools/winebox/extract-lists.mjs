#!/usr/bin/env node
// extract-lists.mjs — recover the geometry the original compiled into display lists.
//
//   node extract-lists.mjs <gl.log> [--out lists.json] [--list N] [--summary]
//
// The Haujobb engines build their geometry ONCE at load, into GL display lists,
// and then draw by replaying them. The Wine +opengl trace records that
// compilation in full — glGenLists, glNewList(GL_COMPILE), the vertices, glEndList
// — so the trace contains the exact geometry the original submitted, per list, in
// allocation order.
//
// TWO DRAW PATHS, and only one puts positions in the trace. A couple of lists are
// built in immediate mode (glVertex3f), so their vertices are recorded outright.
// The rest bind VERTEX ARRAYS and draw with glArrayElement, and Wine logs only the
// array POINTER — the positions live in memory the trace cannot see. What those
// lists do record is better suited to checking a reader anyway: the ordered
// glArrayElement INDEX stream, which is exactly the face-corner index list, and the
// per-corner UVs, plus the texture bound and the state set around them.
//
// That makes this a geometry oracle for the .HJB and .OB3 readers: a reimplementation
// that produces the same vertices, in the same order, with the same UVs, is right
// for a reason you can point at. Allocation order is what ties a list id to the
// scene object that owns it, exactly as METHOD.md's recorder note describes —
// identity falls out of the order calls were made in, with no tag to decode.
//
// THE ACCOUNTING IS SEPARABLE FROM THE GEOMETRY, and that matters for gating.
// The full artifact is ~7 MB because it carries every index and UV; the accounting
// check downstream reads exactly three fields per list (`path`, `ncorners`,
// `maxIndex`). `--accounting-out` writes those and nothing else, ~1 KB, so the
// oracle's verdict can be committed as blessed evidence and the gate stays runnable
// on a machine with no Docker. Refreshing it needs the container; reading it does not.
//
// Exit: 0 lists found · 1 malformed · 77 no list compilation in the trace (absent)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const argv = process.argv.slice(2);
const path = argv.find((a) => !a.startsWith('--'));
const opt = (n, d = null) => {
  const i = argv.indexOf(`--${n}`);
  return i < 0 ? d : (argv[i + 1]?.startsWith('--') ? true : argv[i + 1]) ?? true;
};
if (!path) {
  console.error('usage: extract-lists.mjs <gl.log> [--out lists.json] [--accounting-out a.json] [--list N] [--summary]');
  process.exit(2);
}

const LINE = /^([0-9a-f]+):trace:opengl:(\w+)(?:\s+(.*))?$/;
const MODE = { 0: 'POINTS', 1: 'LINES', 2: 'LINE_LOOP', 3: 'LINE_STRIP', 4: 'TRIANGLES',
               5: 'TRIANGLE_STRIP', 6: 'TRIANGLE_FAN', 7: 'QUADS', 8: 'QUAD_STRIP', 9: 'POLYGON' };

function args(rest) {
  const out = {};
  if (!rest) return out;
  for (const part of rest.split(', ')) {
    const m = part.match(/^(\w+)\s+(.*)$/);
    if (m) { const v = Number(m[2]); out[m[1]] = Number.isNaN(v) ? m[2] : v; }
  }
  return out;
}

const lists = [];
let cur = null, prim = null, uv = null, nrm = null, unit = 33984;
// glNormal3fv's argument is a POINTER in a +opengl log, so its VALUE is unrecoverable
// here — but its PRESENCE is not, and that turns out to be the interesting bit.
let normals = 0;
const uploads = [];   // every glTexImage2D, in call order — see --textures-out
let unbalanced = 0;

for (const line of readFileSync(path, 'latin1').split('\n')) {
  const m = line.match(LINE);
  if (!m) continue;
  const fn = m[2], a = args(m[3]);
  switch (fn) {
    case 'glNewList':
      if (cur) unbalanced++;
      cur = { id: a.list, mode: a.mode, prims: [], binds: [], state: [] };
      normals = 0;
      break;
    case 'glEndList':
      if (!cur) { unbalanced++; break; }
      if (prim) { unbalanced++; cur.prims.push(prim); prim = null; }
      cur.normalCount = normals;
      lists.push(cur); cur = null;
      break;
    case 'glBegin':
      if (!cur) break;                       // immediate-mode drawing, not compilation
      prim = { mode: MODE[a.mode] ?? a.mode, verts: [], corners: [] };
      break;
    case 'glEnd':
      if (cur && prim) { cur.prims.push(prim); prim = null; }
      break;
    // Texcoord and normal are CURRENT STATE: they are set before the vertex they
    // apply to, and persist. Latch them and attach at the glVertex, which is what
    // the fixed-function pipeline does.
    case 'glTexCoord2f': uv = [a.s, a.t]; break;
    case 'glMultiTexCoord2fARB': uv = [a.s, a.t]; unit = a.target; break;
    case 'glTexImage2D':
      uploads.push({ target: a.target, level: a.level, w: a.width, h: a.height, format: a.format });
      break;
    case 'glNormal3f': nrm = [a.nx, a.ny, a.nz]; normals++; break;
    case 'glNormal3fv': normals++; break;   // value is a pointer; count it, do not invent it
    case 'glVertex3f':
      if (prim) prim.verts.push({ p: [a.x, a.y, a.z], uv, n: nrm });
      break;
    // The array path: the index IS the recoverable datum. glNormal3fv logs only a
    // pointer, so normals are unavailable here and deliberately not faked.
    case 'glArrayElement':
      if (prim) prim.corners.push({ i: a.i, uv, unit });
      break;
    case 'glBindTexture':
      if (cur) cur.binds.push({ texture: a.texture, unit });
      break;
    case 'glActiveTextureARB': unit = a.texture; break;
    case 'glEnable': if (cur && !prim) cur.state.push(`+${a.cap}`); break;
    case 'glDisable': if (cur && !prim) cur.state.push(`-${a.cap}`); break;
    case 'glPolygonMode': if (cur) cur.state.push(`poly ${a.face}:${a.mode}`); break;
  }
}

if (!lists.length) {
  console.error(`${path}: no glNewList in the trace — nothing compiled (absent)`);
  process.exit(77);
}

for (const l of lists) {
  l.nverts = l.prims.reduce((n, p) => n + p.verts.length, 0);
  l.ncorners = l.prims.reduce((n, p) => n + p.corners.length, 0);
  l.path = l.nverts ? 'immediate' : (l.ncorners ? 'array' : 'empty');
  // Integral positions and /256 UVs are the .OB3 fixed-point signature; .HJB
  // carries float positions and float UVs. Reported, not assumed: the mapping
  // from a list to its source file is settled by comparing against the readers.
  const all = l.prims.flatMap((p) => p.verts);
  const cuv = l.prims.flatMap((p) => p.corners).map((c) => c.uv).filter(Boolean);
  l.uvIs256corners = cuv.length > 0 && cuv.every((c) =>
    c.every((x) => Math.abs(x * 256 - Math.round(x * 256)) < 1e-3));
  l.maxIndex = Math.max(-1, ...l.prims.flatMap((p) => p.corners).map((c) => c.i));
  l.integralPos = all.length > 0 && all.every((v) => v.p.every((c) => Number.isInteger(c)));
  l.uvIs256 = all.length > 0 && all.every((v) => v.uv === null ||
    v.uv.every((c) => Math.abs(c * 256 - Math.round(c * 256)) < 1e-3));
  // WAS WRONG until 2026-08-27, and wrong in the one place it mattered: this read
  // the VERTEX array, which is empty for every array-path list, so it reported false
  // for the only two lists in Genoaux that carry normals. `normalCount` is counted
  // from the call stream instead. glNormal3fv was not even parsed before.
  l.hasNormals = (l.normalCount ?? 0) > 0;
}

const out = opt('out');
if (out) { writeFileSync(out, JSON.stringify(lists, null, 1)); console.log(`wrote ${out}`); }

// The three fields geometry-vs-trace.mjs actually reads. Deliberately not "the same
// thing, smaller": it is the accounting, and everything the check cannot see is left
// out rather than trimmed, so nobody mistakes this file for the geometry.
// The ordered corner stream, as two hashes per list. Committing the stream itself
// would be ~7 MB; a hash is 16 hex characters and still pins ORDER, which a count
// cannot. Values are quantised to 1e-6 because that is the precision apitrace and
// Wine print — quantising coarser is WORSE, not safer, since more values land on a
// rounding boundary and the two sides disagree (measured: 26 full matches at 1e-6,
// 18 at 1e-4).
//
// TWO HASHES, because two things can be true separately. `stream` covers index and
// UV together; `index` covers the index walk alone, which is what still matches for
// a mesh whose UVs are generated by sphere-map texgen rather than submitted.
// The texture upload sequence, in call order. Load-time, not per frame.
//
// WHAT IT PINS. The engine uploads its textures in the order script.txt's [textures]
// section lists them, and the `nomipmap` flag is visible in the stream: a flagged
// texture produces ONE glTexImage2D at level 0, while an unflagged one produces that
// plus a full gluBuild2DMipmaps pyramid — which re-uploads level 0 and then every
// level down to 1x1. So the sequence checks the load order, the flag handling, and
// (through the dimensions) that the right file was resolved, all at once.
const textures = opt('textures-out');
if (textures && textures !== true) {
  writeFileSync(textures, JSON.stringify(uploads, null, 1) + '\n');
  console.log(`wrote ${textures} (${uploads.length} glTexImage2D calls, in order)`);
}

const streams = opt('streams-out');
if (streams && streams !== true) {
  const q = (x) => Math.round(x * 1e6);
  const rows = lists.filter((l) => l.path === 'array').map((l) => {
    const f = [], i = [];
    for (const p of l.prims) for (const c of p.corners) { f.push(c.i, q(c.uv[0]), q(c.uv[1])); i.push(c.i); }
    const h = (a) => createHash('sha256').update(a.join(',')).digest('hex').slice(0, 16);
    return { ncorners: l.ncorners, maxIndex: l.maxIndex, stream: h(f), index: h(i) };
  });
  writeFileSync(streams, JSON.stringify(rows, null, 1) + '\n');
  console.log(`wrote ${streams} (${rows.length} array lists, ordered-stream hashes)`);
}

const acc = opt('accounting-out');
if (acc && acc !== true) {
  const rows = lists.map((l) => ({ path: l.path, ncorners: l.ncorners, maxIndex: l.maxIndex }));
  writeFileSync(acc, JSON.stringify(rows, null, 1) + '\n');
  console.log(`wrote ${acc} (${rows.length} lists, accounting fields only)`);
}

const one = opt('list');
if (one !== null && one !== true) {
  const l = lists.find((x) => x.id === Number(one));
  if (!l) { console.error(`no list ${one}`); process.exit(1); }
  console.log(JSON.stringify(l, null, 1));
}

if (opt('summary') || (!out && one === null)) {
  console.log(`${path}\n  ${lists.length} display lists compiled\n`);
  console.log(`${'id'.padStart(4)}${'path'.padStart(11)}${'verts'.padStart(7)}${'corners'.padStart(9)}${'maxIdx'.padStart(8)}${'tex'.padStart(6)}  uv/256`);
  for (const l of lists) {
    const tex = l.binds.map((b) => b.texture).join(',') || '-';
    const u = l.path === 'array' ? (l.uvIs256corners ? 'yes' : 'no')
            : l.path === 'immediate' ? (l.uvIs256 ? 'yes' : 'no') : '-';
    console.log(`${String(l.id).padStart(4)}${l.path.padStart(11)}${String(l.nverts).padStart(7)}` +
                `${String(l.ncorners).padStart(9)}${String(l.maxIndex).padStart(8)}${tex.padStart(6)}  ${u}`);
  }
  console.log(`\n  ${lists.filter((l) => l.path === 'immediate').length} immediate, ` +
              `${lists.filter((l) => l.path === 'array').length} array, ` +
              `${lists.filter((l) => l.path === 'empty').length} empty`);
  console.log(`  vertices ${lists.reduce((n, l) => n + l.nverts, 0)}, ` +
              `corners ${lists.reduce((n, l) => n + l.ncorners, 0)}`);
}

if (unbalanced) {
  console.error(`FAIL: ${unbalanced} unbalanced glNewList/glEndList or glBegin/glEnd`);
  process.exit(1);
}
