#!/usr/bin/env node
// d3dframe.mjs — turn one oracle recording (work/oracle/editor-run.sh with WB_D3D=1) into
// a self-contained, replayable frame description.
//
//   node productions/push-the-tempo/work/tools/d3dframe.mjs <recordingDir>     # writes <recordingDir>/frame.json
//
// MODE:       EXTRACT — rewrites what the recorder logged into JSON. It adds no values:
//             every number in frame.json is a number wbhook printed, and every shader is
//             the bytecode wbhook saved, run through web/js/d3d/bytecode.js.
// OBSERVABLE: wbtrace.log (the original's Direct3D 9 calls for one frame, preceded by a
//             snapshot of the device state the frame inherited), shaders/wbshader_NNN.bin,
//             draws/wbdraw_NNN_*.bin, textures/wbtex_*.bin, and the engine's log.txt.
// UNITS:      pointers are the recording's hex strings, used only as identities.
//
// PAIRING AND COVERAGE: a shader pointer is resolved pointer -> fnv (CreateVertexShader /
//             CreatePixelShader line) -> saved bytecode (Compile line with that fnv), and
//             the fnv is RECOMPUTED over the saved file, so a mismatched or truncated
//             blob throws. Every draw must have its dumps; every texture bound at a draw
//             must have been described. Counts are printed.
//
// LIMITATIONS: a texture's NAME is the engine's own "[CORE] Creating texture: 'NAME'."
//             log line, echoed into the trace by ptthook, and only when it is the line
//             directly before the CreateTexture; otherwise the name is omitted, never guessed. Render-target
//             contents are not recorded (the frame draws them).
// STATUS:     extractor for the replay gate, 2026-11-28.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// the shared Direct3D 9 layer (shared/d3d9/js) — push-the-tempo has no web tree of its own yet
const { parseShader, toGLSL } = await import(pathToFileURL(path.join(WORK, '..', '..', '..', 'shared', 'd3d9', 'js', 'bytecode.js')));

export function fnv(bytes) { let h = 2166136261; for (const b of bytes) { h ^= b; h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }

export function buildFrame(dir) {
  const lines = fs.readFileSync(path.join(dir, 'wbtrace.log'), 'latin1').split('\n');
  const kv = (line) => Object.fromEntries([...line.matchAll(/(\w+)=(\S+)/g)].map((m) => [m[1], m[2]]));
  const floats = (line) => line.slice(line.indexOf(':') + 1).trim().split(/\s+/).map(Number);

  // ---- whole-run tables ------------------------------------------------------------
  const blobs = new Map();          // fnv -> { index, file, macros, profile }
  const shaderPtr = new Map();      // pointer -> fnv
  const decls = {};
  const texCreates = [];
  let device = null;
  for (const l of lines) {
    if (l.startsWith('Compile #')) {
      const m = l.match(/^Compile #(\d+) file=(\S+) entry=(\S+) profile=(\S+) flags=(\S+) macros:(.*) -> bytes=(\d+) fnv=(\w+)/);
      if (!m) throw new Error(`unparsed Compile line: ${l}`);
      if (!blobs.has(m[8])) blobs.set(m[8], { index: Number(m[1]), file: m[2].replace(/^\.\/DX9Shaders\//, ''), profile: m[4], macros: m[6].trim() });
    } else if (l.startsWith('CreateVertexShader') || l.startsWith('CreatePixelShader')) {
      const m = l.match(/fnv=(\w+) -> (\w+)/); shaderPtr.set(m[2], m[1]);
      // ptthook: no D3DX import to hook, so the bytecode is dumped AT CREATION, as
      // wbshader_<#N>.bin; the source file name is not known from the trace.
      const n = l.match(/^Create(Vertex|Pixel)Shader #(\d+)/);
      if (n && !blobs.has(m[1])) blobs.set(m[1], { index: Number(n[2]), file: `${n[1] === 'Vertex' ? 'vs' : 'ps'}#${n[2]}`, profile: '', macros: '' });
    } else if (l.startsWith('CreateVertexDeclaration')) {
      const ptr = l.match(/-> (\w+)/)[1];
      decls[ptr] = [...l.matchAll(/\[stream=(\d+) offset=(\d+) type=(\d+) method=(\d+) usage=(\d+) index=(\d+)\]/g)]
        .map((m) => ({ stream: +m[1], offset: +m[2], type: +m[3], usage: +m[5], usageIndex: +m[6] }));
    } else if (l.startsWith('CreateTexture')) {
      const m = l.match(/^CreateTexture (\d+)x(\d+) levels=(\d+) usage=(\S+) fmt=(\d+) pool=(\d+) -> (\w+) hr=(\S+)/);
      if (m[8] === '0') texCreates.push({ ptr: m[7], width: +m[1], height: +m[2], usage: Number(m[4]) });
    } else if (l.startsWith('CreateDevice')) device = kv(l);
  }
  // ptthook echoes the engine's own log into the trace (ENGINELOG). The engine logs
  // "[CORE] Creating texture: 'NAME'." immediately before the CreateTexture it causes; a
  // name is attached only when that line is the trace line right before the call.
  const names = new Map();
  let unnamed = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('CreateTexture')) continue;
    const m = lines[i].match(/-> (\w+) hr=0$/); if (!m) continue;
    const n = (lines[i - 1] ?? '').match(/^ENGINELOG \[CORE\] Creating texture: '(.+)'\.$/);
    if (n) names.set(m[1], n[1]); else unnamed++;
  }
  // ---- the frame ---------------------------------------------------------------------
  const b = lines.findIndex((l) => l.startsWith('FRAME BEGIN'));
  const e = lines.findIndex((l) => l.startsWith('FRAME END'));
  if (b < 0 || e < 0) throw new Error('no complete FRAME BEGIN .. FRAME END in the trace');
  const meta = { ...kv(lines[b]), device, textureNames: `${names.size} named from the interleaved engine log, ${unnamed} unnamed` };
  const ops = [];
  const textures = {};
  const usedShaders = new Set();
  let initial = false;
  let lastDraw = null;
  for (const l of lines.slice(b + 1, e)) {
    if (l === 'STATE BEGIN') { initial = true; continue; }
    if (l === 'STATE END') { initial = false; continue; }
    const name = l.trim().split(' ')[0];
    const a = kv(l);
    const push = (o) => ops.push(initial ? { ...o, initial: true } : o);
    if (l.startsWith('  texture ')) {
      const m = l.match(/texture (\w+) (2d|cube) (?:(\d+)x(\d+)|edge=(\d+)) fmt=(\d+) usage=(\S+) pool=(\d+) levels=(\d+) bytesPerPixel=(\d+)/);
      if (m) textures[m[1]] = { kind: m[2], width: +(m[3] ?? m[5]), height: +(m[4] ?? m[5]), format: +m[6], renderTarget: !!(Number(m[7]) & 1), levels: +m[9], bytesPerPixel: +m[10], name: names.get(m[1]) ?? null };
      continue;
    }
    if (l.startsWith('  dump ')) {
      const m = l.match(/dump (\S+\.bin) (?:stream=(\d+) stride=(\d+) vertices=(\d+)|indexBytes=(\d+) indices=(\d+))/);
      if (!m) throw new Error(`draw dump failed in the recording: ${l.trim()}`);
      if (m[2] !== undefined) lastDraw.streams.push({ file: `draws/${m[1]}`, stream: +m[2], stride: +m[3], vertices: +m[4] });
      else lastDraw.index = { file: `draws/${m[1]}`, bytesPerIndex: +m[5], count: +m[6] };
      continue;
    }
    if (l.startsWith('  v')) continue;
    switch (name) {
      case 'SetRenderState': { const m = l.match(/SetRenderState (\d+) = (\S+)/); push({ op: 'rs', state: +m[1], value: Number(m[2]) }); break; }
      case 'SetSamplerState': push({ op: 'samp', sampler: +a.sampler, type: +a.type, value: Number(l.split('= ')[1]) }); break;
      case 'SetTexture': push({ op: 'tex', stage: +a.stage, texture: /^0+$/.test(a.texture) ? null : a.texture }); break;
      case 'SetVertexShader': case 'SetPixelShader': { const p = a.vs ?? a.ps; const none = /^0+$/.test(p); if (!none) usedShaders.add(p); push({ op: name === 'SetVertexShader' ? 'vs' : 'ps', shader: none ? null : p }); break; }
      case 'SetVertexShaderConstantF': case 'SetPixelShaderConstantF': push({ op: name === 'SetVertexShaderConstantF' ? 'vc' : 'pc', reg: +a.reg, values: floats(l) }); break;
      case 'SetVertexDeclaration': push({ op: 'decl', decl: /^0+$/.test(a.decl) ? null : a.decl }); break;
      case 'SetStreamSource': case 'SetIndices': break;      // each draw carries its own dumps
      case 'SetScissorRect': { const m = l.match(/SetScissorRect (-?\d+) (-?\d+) (-?\d+) (-?\d+)/); push({ op: 'scissor', rect: m.slice(1).map(Number) }); break; }
      case 'SetRenderTarget': push({ op: 'rt', texture: /^0+$/.test(a.texture) ? null : a.texture, size: l.match(/(\d+)x(\d+)/).slice(1).map(Number) }); break;
      case 'SetDepthStencilSurface': push({ op: 'ds', surface: /^0+$/.test(a.surface) ? null : a.surface }); break;
      case 'SetViewport': push({ op: 'viewport', x: +a.x, y: +a.y, w: +a.w, h: +a.h, minZ: +a.minz, maxZ: +a.maxz }); break;
      case 'Clear': push({ op: 'clear', flags: Number(a.flags), color: parseInt(a.color, 16), z: +a.z, stencil: +a.stencil }); break;
      case 'DrawIndexedPrimitive': lastDraw = { op: 'drawIndexed', type: +a.type, base: +a.base, minIndex: +a.minIndex, numVertices: +a.numVertices, startIndex: +a.startIndex, prims: +a.prims, streams: [], index: null }; ops.push(lastDraw); break;
      case 'DrawPrimitive': lastDraw = { op: 'draw', type: +a.type, start: +a.start, prims: +a.prims, streams: [], index: null }; ops.push(lastDraw); break;
      case 'BeginScene': case 'EndScene': break;
      case 'BACKBUFFER': break;                              // ptthook's readback of this frame (wbframe.bin)
      case 'Present': push({ op: 'present' }); break;
      case 'CLOCK': case 'ENGINELOG': case 'hooks:': case 'CreateVertexShader': case 'CreatePixelShader': case 'CreateVertexDeclaration': case 'CreateTexture': case 'CreateVertexBuffer': case 'CreateIndexBuffer': case '': break;
      default: throw new Error(`trace line not understood: ${l}`);
    }
  }

  const shaders = {};
  for (const p of usedShaders) {
    const h = shaderPtr.get(p);
    const blob = blobs.get(h);
    if (!blob) throw new Error(`shader ${p} (fnv ${h}) was never compiled in this recording`);
    const file = `shaders/wbshader_${String(blob.index).padStart(3, '0')}.bin`;
    const bytes = fs.readFileSync(path.join(dir, file));
    const parsed = parseShader(bytes);
    const got = fnv(bytes.subarray(0, parsed.byteLength)).toString(16).padStart(8, '0');
    if (got !== h) throw new Error(`${file}: fnv ${got} is not the ${h} the device was given`);
    shaders[p] = { source: blob.file, macros: blob.macros, profile: blob.profile, fnv: h, bytecode: file, ...toGLSL(parsed), constants: parsed.ctab?.constants ?? [] };
  }
  for (const o of ops) {
    if (o.op === 'tex' && o.texture && !textures[o.texture]) throw new Error(`texture ${o.texture} is bound but was never described`);
    if ((o.op === 'drawIndexed' && (!o.index || !o.streams.length)) || (o.op === 'draw' && !o.streams.length)) throw new Error('a draw has no dumps');
  }
  return { meta, decls, textures, shaders, ops };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: d3dframe.mjs <recordingDir>'); process.exit(2); }
  const frame = buildFrame(dir);
  fs.writeFileSync(path.join(dir, 'frame.json'), JSON.stringify(frame));
  const draws = frame.ops.filter((o) => o.op.startsWith('draw'));
  console.log(`frame ${frame.meta.frame} at show ${frame.meta.show_us} us: ${frame.ops.length} ops (${frame.ops.filter((o) => o.initial).length} inherited), ${draws.length} draws, ${Object.keys(frame.shaders).length} shaders, ${Object.keys(frame.textures).length} textures; texture names ${frame.meta.textureNames}`);
  for (const [p, s] of Object.entries(frame.shaders)) console.log(`  ${p} ${s.kind} ${s.source}${s.macros ? ` [${s.macros}]` : ''}`);
}
