#!/usr/bin/env node
// opstream.mjs — one recorded frame's Direct3D calls, compactly, for reading.
//
//   node productions/push-the-tempo/work/tools/opstream.mjs <recordingDir> [--constants]
//
// MODE:       REPORT — prints frame.json's ops after the inherited state; always exits 0 on
//             valid input. Decides nothing.
// OBSERVABLE: <recordingDir>/frame.json (work/tools/d3dframe.mjs): render targets, clears,
//             shaders (named by the baked manifest where the bytecode matches), textures by
//             engine name, render/sampler state changes, constant uploads, draws.
// UNITS:      render-state numbers are D3DRS_* values; constants as uploaded (4 floats per
//             register) with --constants, else only their register ranges.
// STATUS:     reading aid, 2026-11-29.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const dir = process.argv[2];
const withConst = process.argv.includes('--constants');
const f = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
const manPath = path.join(dir, '..', '..', '..', '..', 'web', 'assets', 'manifest.json');
const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : { shaders: [] };
const sname = (p) => { const s = f.shaders[p]; if (!s) return String(p); const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, s.bytecode))).digest('hex').slice(0, 16); return man.shaders.find((x) => x.file === `shaders/${h}.bin`)?.source ?? s.source; };
const tname = (p) => (p ? f.textures[p]?.name ?? p : 'null');
const out = []; let n = 0;
for (const o of f.ops) {
  if (o.initial) continue;
  switch (o.op) {
    case 'rt': out.push(`\nRT ${o.texture ? tname(o.texture) : 'backbuffer'}`); break;
    case 'clear': out.push(`clear(${o.flags},${o.color.toString(16)})`); break;
    case 'vs': case 'ps': out.push(`${o.op}=${o.shader ? sname(o.shader) : 'null'}`); break;
    case 'tex': out.push(`t${o.stage}=${tname(o.texture)}`); break;
    case 'rs': out.push(`rs${o.state}=${o.value}`); break;
    case 'samp': out.push(`s${o.sampler}.${o.type}=${o.value}`); break;
    case 'vc': case 'pc': out.push(withConst ? `${o.op}${o.reg}=[${o.values.map((x) => +x.toPrecision(6)).join(',')}]` : `${o.op}${o.reg}x${o.values.length / 4}`); break;
    case 'drawIndexed': case 'draw': out.push(`\n  DRAW#${n++} type=${o.type} prims=${o.prims}\n`); break;
    case 'present': out.push('\nPRESENT'); break;
    default: out.push(o.op);
  }
}
console.log(out.join(' '));
