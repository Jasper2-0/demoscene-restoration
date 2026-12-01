#!/usr/bin/env node
// drawstate.mjs — what each draw of a recorded frame was submitted WITH, in the engine's
// own terms: shader source files, uniforms by the names the HLSL gave them, textures by
// the names the engine gave them, and the render states that differ from Direct3D's
// defaults.
//
//   node productions/wunderbar/work/tools/drawstate.mjs <recordingDir> [--json]
//
// MODE:       EXTRACT — a re-presentation of frame.json (work/tools/d3dframe.mjs). The
//             state at a draw is obtained by applying the recorded calls in order; no
//             value is computed, only looked up at the moment of the draw.
// OBSERVABLE: per draw: render target, vertex/pixel shader, every float constant the
//             shader's constant table names (register range -> name), every sampler the
//             pixel shader declares (-> bound texture), and non-default render states.
// UNITS:      matrices are printed as the 4 registers D3DX assigned, one row per register,
//             exactly as sent — NOT transposed or re-ordered. Whether a register is a row
//             or a column of the engine's matrix is for the reader to establish.
//
// LIMITATIONS: a uniform the compiler optimised away has no register and is absent. A
//             register written by the engine but named by neither shader is not shown.
// STATUS:     investigation + comparison format for the port's draw stream, 2026-11-28.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RS = { 7: 'ZENABLE', 14: 'ZWRITEENABLE', 15: 'ALPHATESTENABLE', 19: 'SRCBLEND', 20: 'DESTBLEND', 22: 'CULLMODE', 23: 'ZFUNC', 24: 'ALPHAREF', 25: 'ALPHAFUNC', 27: 'ALPHABLENDENABLE', 52: 'STENCILENABLE', 53: 'STENCILFAIL', 54: 'STENCILZFAIL', 55: 'STENCILPASS', 56: 'STENCILFUNC', 57: 'STENCILREF', 58: 'STENCILMASK', 59: 'STENCILWRITEMASK', 168: 'COLORWRITEENABLE', 171: 'BLENDOP', 174: 'SCISSORTESTENABLE', 185: 'TWOSIDEDSTENCILMODE', 186: 'CCW_STENCILFAIL', 187: 'CCW_STENCILZFAIL', 188: 'CCW_STENCILPASS', 189: 'CCW_STENCILFUNC' };
const SAMP = { 1: 'ADDRESSU', 2: 'ADDRESSV', 5: 'MAGFILTER', 6: 'MINFILTER', 7: 'MIPFILTER' };

export function drawStates(frame) {
  const rs = new Map(); const samp = Array.from({ length: 16 }, () => new Map()); const tex = new Array(16).fill(null);
  const vc = new Float64Array(96 * 4); const pc = new Float64Array(32 * 4);
  let vs = null; let ps = null; let decl = null; let rt = null; let viewport = null;
  const out = [];
  for (const o of frame.ops) {
    switch (o.op) {
      case 'rs': rs.set(o.state, o.value); break;
      case 'samp': samp[o.sampler].set(o.type, o.value); break;
      case 'tex': tex[o.stage] = o.texture; break;
      case 'vs': vs = o.shader; break;
      case 'ps': ps = o.shader; break;
      case 'vc': vc.set(o.values, o.reg * 4); break;
      case 'pc': pc.set(o.values, o.reg * 4); break;
      case 'decl': decl = o.decl; break;
      case 'rt': rt = o.texture; viewport = null; break;
      case 'viewport': viewport = [o.x, o.y, o.w, o.h]; break;
      case 'drawIndexed': case 'draw': {
        const V = frame.shaders[vs]; const P = frame.shaders[ps];
        const consts = (sh, arr) => Object.fromEntries(sh.constants.filter((c) => c.set === 'float4').sort((a, b) => a.index - b.index)
          .map((c) => [`${c.name}@c${c.index}`, Array.from({ length: c.count }, (_, k) => Array.from(arr.subarray((c.index + k) * 4, (c.index + k) * 4 + 4)))]));
        out.push({
          n: out.length, op: o.op, primType: o.type, prims: o.prims, numVertices: o.numVertices ?? null,
          target: rt ? `texture ${rt}` : 'backbuffer', viewport,
          vs: `${V.source}${V.macros ? ` [${V.macros}]` : ''}`, ps: `${P.source}${P.macros ? ` [${P.macros}]` : ''}`,
          vsConstants: consts(V, vc), psConstants: consts(P, pc),
          samplers: Object.fromEntries(P.constants.filter((c) => c.set === 'sampler').sort((a, b) => a.index - b.index).map((c) => {
            const t = tex[c.index]; const d = t ? frame.textures[t] : null;
            const st = Object.fromEntries([...samp[c.index]].filter(([k]) => SAMP[k]).map(([k, v]) => [SAMP[k], v]));
            return [`${c.name}@s${c.index}`, { texture: d ? (d.name ?? (d.renderTarget ? `renderTarget ${t}` : t)) : null, size: d ? [d.width, d.height] : null, ...st }];
          })),
          state: Object.fromEntries([...rs].filter(([k]) => RS[k]).sort((a, b) => a[0] - b[0]).map(([k, v]) => [RS[k], v])),
          decl: frame.decls[decl], streams: o.streams.map((s) => ({ stream: s.stream, stride: s.stride, file: s.file })), index: o.index?.file ?? null,
        });
        break;
      }
      default: break;
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: drawstate.mjs <recordingDir> [--json]'); process.exit(2); }
  const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
  const ds = drawStates(frame);
  if (process.argv.includes('--json')) { console.log(JSON.stringify(ds)); process.exit(0); }
  const r = (x) => (Number.isInteger(x) ? String(x) : x.toPrecision(7).replace(/\.?0+(e|$)/, '$1'));
  for (const d of ds) {
    console.log(`\n#${d.n} ${d.op} type=${d.primType} prims=${d.prims} verts=${d.numVertices} -> ${d.target}`);
    console.log(`  vs ${d.vs}   ps ${d.ps}`);
    for (const [k, rows] of Object.entries(d.vsConstants)) console.log(`  vs ${k.padEnd(26)} ${rows.map((row) => `[${row.map(r).join(' ')}]`).join(' ')}`);
    for (const [k, rows] of Object.entries(d.psConstants)) console.log(`  ps ${k.padEnd(26)} ${rows.map((row) => `[${row.map(r).join(' ')}]`).join(' ')}`);
    for (const [k, s] of Object.entries(d.samplers)) console.log(`  ${k.padEnd(22)} ${s.texture} ${s.size ? s.size.join('x') : ''} ${Object.entries(s).filter(([n]) => !['texture', 'size'].includes(n)).map(([n, v]) => `${n}=${v}`).join(' ')}`);
    console.log(`  state ${Object.entries(d.state).map(([k, v]) => `${k}=${v > 255 ? '0x' + v.toString(16) : v}`).join(' ')}`);
  }
}
