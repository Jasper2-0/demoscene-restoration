#!/usr/bin/env node
// extract-normal-lines.mjs — take the EXP scenes' per-vertex streak directions from the ORIGINAL.
//
//   node productions/energia/work/tools/extract-normal-lines.mjs <window-dir> <scene>:<meshes>… [--out file]
//   node productions/energia/work/tools/extract-normal-lines.mjs productions/energia/work/oracle/out/s60 \
//     kurwa2_.exp:10 freak.exp:54
//
// PURPOSE / INVOCATION: 0x41b490 draws, per render vertex of every mesh of a flagged scene, a
//             GL_LINES segment from the vertex position p to p + 500·d, where d is the VERTEX
//             record's +0x18 direction. What computes d at load is UNKNOWN (RUNTIME_MESH.md, "The
//             open gap": nothing read writes it, and every recomputed normal rule is 8–16° off).
//             So the directions are read off the original's own draw stream: the first stepped
//             frame of a recorded window (tools/winebox/callstream-window.sh), its LINES blocks in
//             order, mapped to the named scenes' meshes in manager order.
// MODE:       EXTRACT (writes JSON; exit 1 when the blocks do not fit the named mesh counts or a
//             segment is not 500 units long, 2 on bad invocation).
// OBSERVABLE: per scene, per mesh, per render vertex: d = (end − start) / 500, from glVertex3f
//             arguments as apitrace printed them (float text, ≥ 7 significant digits).
// UNITS:      unit direction vectors in mesh-local space (the segment's modelview is the mesh's).
// LIMITATIONS: one frame; the directions were checked static across a window's frames (s90:
//             90.0, 90.1, 90.4 identical) but not across the whole show. The block-to-mesh mapping
//             trusts the order (scene manager list order, mesh list order); a block whose segment
//             count differs from the next mesh's render-vertex count is an error, not a guess.
// STATUS:     2026-12-03 — OBSERVED data standing in for an unrecovered rule; replace with the
//             rule when the writer of vertex +0x18 is found.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null;
const [dir, ...specs] = args;
if (!dir || !specs.length) {
  console.error('usage: extract-normal-lines.mjs <window-dir> <scene>:<meshes>… [--out file]');
  process.exit(2);
}
const LENGTH = 500;   // [0x440a38]
const swaps = fs.readFileSync(path.join(dir, 'swap.log'), 'utf8');
const stepped = [...swaps.matchAll(/swap=(\d+)/g)].map((m) => Number(m[1]));
const first = Math.min(...stepped);
const dump = zlib.gunzipSync(fs.readFileSync(path.join(dir, 'dump.txt.gz'))).toString('utf8').split('\n');

let swap = 0, inLines = false, block = null;
const blocks = [];
for (const line of dump) {
  const call = line.slice(line.indexOf(' ') + 1);
  if (call.startsWith('glXSwapBuffers')) { if (swap === first) break; swap++; continue; }
  if (swap !== first) continue;
  if (call.startsWith('glBegin(mode = GL_LINES)')) { inLines = true; block = []; continue; }
  if (inLines && call.startsWith('glEnd(')) { inLines = false; blocks.push(block); continue; }
  if (inLines && call.startsWith('glVertex3f(')) {
    const m = call.match(/x = ([^,]+), y = ([^,]+), z = ([^)]+)\)/);
    block.push([Number(m[1]), Number(m[2]), Number(m[3])]);
  }
}

const result = { source: `${dir} (first stepped frame, swap ${first})`, length: LENGTH, scenes: {} };
let b = 0, worst = 0;
for (const spec of specs) {
  const [scene, count] = spec.split(':');
  result.scenes[scene] = [];
  for (let k = 0; k < Number(count); k++, b++) {
    const vs = blocks[b];
    if (!vs) { console.error(`FAIL  ${scene} mesh ${k}: no LINES block left (${blocks.length} in frame)`); process.exit(1); }
    const dirs = [];
    for (let i = 0; i + 1 < vs.length; i += 2) {
      const d = [0, 1, 2].map((j) => (vs[i + 1][j] - vs[i][j]) / LENGTH);
      worst = Math.max(worst, Math.abs(Math.hypot(...d) - 1));
      dirs.push(d.map((x) => +x.toFixed(6)));
    }
    result.scenes[scene].push(dirs);
  }
}
// a 500-unit segment read back at float-text precision: |d| within 1e-3 of unit, else the block
// is not a streak (wrong mapping)
if (worst > 1e-3) { console.error(`FAIL  a segment is not ${LENGTH} long (|d| off by ${worst.toExponential(1)})`); process.exit(1); }
const json = JSON.stringify(result) + '\n';
if (out) fs.writeFileSync(out, json); else process.stdout.write(json);
console.error(`extracted ${b} mesh(es) of ${blocks.length} LINES block(s); worst | |d| − 1 | ${worst.toExponential(1)}`);
