#!/usr/bin/env node
// parse-apitrace.mjs — an apitrace dump of the ORIGINAL, as one draw-stream record per frame, in
// the vocabulary tools/record-minigl-draws.mjs writes for the PORT (tools/DRAWSTREAM.md).
//
//   apitrace dump --color=never trace.trace | node tools/winebox/parse-apitrace.mjs --swaps swap.log > original.jsonl
//   node tools/winebox/parse-apitrace.mjs dump.txt --swaps swap.log --out original.jsonl
//
// PURPOSE / INVOCATION: the original's side of the call-stream comparison. record-stepped.sh
//             records a window of frames on a stepped clock; this cuts the dump at each
//             glXSwapBuffers and keeps the frames the stub's swap.log names (`swap frame=N
//             clock=S swap=K`: dump swap K is stepped frame N at clock S), dropping startup frames.
// MODE:       EXTRACT.
// OBSERVABLE: per frame, in submission order: glRotatef / glTranslatef / glScalef (values to 3
//             decimals, as the port recorder prints them), glBindTexture (texture identity = order
//             of first bind within the frame, as the port numbers them; unit from
//             glActiveTextureARB), glBegin..glEnd as `prim MODE:n:tT` (n = glVertex* calls), and
//             glDrawArrays / glDrawElements as `arrays N` / `elems N`; the matrix stack as mm /
//             li / push / pop / lm / mul (record-minigl-draws.mjs --matrix writes the same). Per prim also its vertex
//             positions' bounding box and a digest of the positions rounded to 1e-3.
// UNITS:      seconds (clock), GL object-space units (positions), degrees (rotations).
// LIMITATIONS: no GL STATE is reconstructed from the log (tools/DRAWSTREAM.md: observe state,
//             never reconstruct it) — blend, depth and the like are compared another way.
// STATUS:     2026-12-03, energia's call-stream oracle.
import fs from 'node:fs';
import crypto from 'node:crypto';
import readline from 'node:readline';

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const swapsFile = opt('--swaps'), outFile = opt('--out');
if (!swapsFile) { console.error('usage: parse-apitrace.mjs [dump.txt] --swaps swap.log [--out file.jsonl]'); process.exit(2); }
// dump swap index K -> { frame, clock }
const swapMap = new Map();
for (const l of fs.readFileSync(swapsFile, 'utf8').split('\n')) {
  const m = l.match(/swap frame=(\d+) clock=([\d.]+) swap=(\d+)/);
  if (m) swapMap.set(Number(m[3]), { frame: Number(m[1]), clock: Number(m[2]) });
}
if (!swapMap.size) { console.error(`${swapsFile}: no "swap frame=N clock=S swap=K" lines (stub built before 2026-12-03?)`); process.exit(1); }

const n3 = (x) => +Number(x).toFixed(3);
const num = (s) => Number(s);
const args0 = (line) => {           // "name = value" pairs of a call, values kept as strings
  const a = {}; const body = line.slice(line.indexOf('(') + 1, line.lastIndexOf(')'));
  const re = /(\w+) = (\{[^}]*\}|[^,]+)/g; let m;
  while ((m = re.exec(body))) a[m[1]] = m[2].trim();
  return a;
};
const vec = (s) => s.replace(/[{}]/g, '').split(',').map((x) => Number(x));

// MATRICES at each draw: the modelview and projection stacks, from the recorded matrix calls and
// their values (column-major, post-multiplied, as GL defines them). Only these two stacks — no
// per-unit selector state is reconstructed (tools/DRAWSTREAM.md). Rounded to 1e-4, as the port's
// recorder rounds its snapshot (m16).
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) for (let k = 0; k < 4; k++) r[c * 4 + rr] += a[k * 4 + rr] * b[c * 4 + k]; return r; };
const rotM = (deg, x, y, z) => {
  const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0,
          t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1];
};
const m16 = (m) => m.map((v) => Math.round(v * 1e4) / 1e4);
const stacks = { MODELVIEW: [I()], PROJECTION: [I()], TEXTURE: [I()] };
let mmode = 'MODELVIEW';
const top = () => stacks[mmode][stacks[mmode].length - 1];
const setTop = (m) => { stacks[mmode][stacks[mmode].length - 1] = m; };
const post = (m) => setTop(mul(top(), m));

let swap = 0, frame = newFrame();
const out = [];
const texIds = new Map();   // GL name -> order of first bind over the whole recording (the port numbers its textures the same way)
function newFrame() { return { ops: [], prims: [], draws: [], unit: 0, bound: [0, 0, 0, 0], prim: null }; }
// numbered from the first STEPPED frame on, as the port's recorder numbers from its first recorded
// frame (binds during loading would otherwise shift every id)
const texId = (f, name) => { if (name === '0') return 0; if (!swapMap.has(swap)) return -1; if (!texIds.has(name)) texIds.set(name, texIds.size + 1); return texIds.get(name); };
const draw = (f, kind, mode, n, extra = {}) => f.draws.push({ i: f.draws.length, kind, mode, n, tex: f.bound[0], ...extra,
  modelview: m16(stacks.MODELVIEW[stacks.MODELVIEW.length - 1]), projection: m16(stacks.PROJECTION[stacks.PROJECTION.length - 1]) });
function endFrame() {
  const s = swapMap.get(swap);
  if (s) out.push({ side: 'original', api: { name: 'gl', version: 1 }, frame: s.frame, clock: s.clock, ops: frame.ops, prims: frame.prims, draws: frame.draws });
  swap++; frame = newFrame();
}
function vertex(f, p) {
  const pr = f.prim; if (!pr) return;
  pr.n++; pr.pos.push(p.map((x) => Math.round(x * 1000)));
  for (let k = 0; k < 3; k++) { pr.lo[k] = Math.min(pr.lo[k], p[k] ?? 0); pr.hi[k] = Math.max(pr.hi[k], p[k] ?? 0); }
}
const rl = readline.createInterface({ input: input ? fs.createReadStream(input) : process.stdin, crlfDelay: Infinity });
for await (const raw of rl) {
  const sp = raw.indexOf(' '); if (sp < 0) continue;
  const line = raw.slice(sp + 1);
  const name = line.slice(0, line.indexOf('('));
  if (!name.startsWith('gl')) continue;
  const f = frame;
  switch (name) {
    case 'glXSwapBuffers': endFrame(); break;
    case 'glMatrixMode': { const a = args0(line); mmode = a.mode.replace(/^GL_/, ''); stacks[mmode] ??= [I()]; f.ops.push(`mm ${mmode}`); break; }
    case 'glLoadIdentity': setTop(I()); f.ops.push('li'); break;
    case 'glPushMatrix': stacks[mmode].push(top().slice()); f.ops.push('push'); break;
    case 'glPopMatrix': if (stacks[mmode].length > 1) stacks[mmode].pop(); f.ops.push('pop'); break;
    case 'glLoadMatrixf': case 'glLoadMatrixd': { const a = args0(line); setTop(vec(a.m)); f.ops.push('lm'); break; }
    case 'glMultMatrixf': case 'glMultMatrixd': { const a = args0(line); post(vec(a.m)); f.ops.push('mul'); break; }
    case 'glFrustum': { const a = args0(line); const [l, r, b, t, n, fa] = ['left', 'right', 'bottom', 'top', 'zNear', 'zFar'].map((k) => num(a[k]));
      post([2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0]); f.ops.push('frustum'); break; }
    case 'glOrtho': { const a = args0(line); const [l, r, b, t, n, fa] = ['left', 'right', 'bottom', 'top', 'zNear', 'zFar'].map((k) => num(a[k]));
      post([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (fa - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(fa + n) / (fa - n), 1]); f.ops.push('ortho'); break; }
    case 'glRotatef': { const a = args0(line); post(rotM(num(a.angle), num(a.x), num(a.y), num(a.z))); f.ops.push(`rot ${n3(a.angle)} ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glTranslatef': { const a = args0(line); post([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, num(a.x), num(a.y), num(a.z), 1]); f.ops.push(`tr ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glScalef': { const a = args0(line); post([num(a.x), 0, 0, 0, 0, num(a.y), 0, 0, 0, 0, num(a.z), 0, 0, 0, 0, 1]); f.ops.push(`sc ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glActiveTextureARB': case 'glActiveTexture': { const a = args0(line); f.unit = Number((a.texture.match(/TEXTURE(\d+)/) ?? [0, 0])[1]); break; }
    case 'glBindTexture': { const a = args0(line); const t = texId(f, a.texture); f.bound[f.unit] = t; f.ops.push(`bind ${t}@${f.unit}`); break; }
    case 'glBegin': { const a = args0(line); f.prim = { mode: a.mode.replace(/^GL_/, ''), n: 0, tex: f.bound[0], pos: [], lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }; break; }
    case 'glEnd': {
      const pr = f.prim; if (!pr) break; f.prim = null;
      if (!pr.n) break;
      const digest = crypto.createHash('sha256').update(pr.pos.join(';')).digest('hex').slice(0, 12);
      f.ops.push(`prim ${pr.mode}:${pr.n}:t${pr.tex}`);
      draw(f, 'prim', pr.mode, pr.n, { lo: pr.lo.map(n3), hi: pr.hi.map(n3) });
      f.prims.push({ i: f.prims.length, mode: pr.mode, n: pr.n, tex: pr.tex, lo: pr.lo.map(n3), hi: pr.hi.map(n3), posDigest: digest });
      break;
    }
    case 'glVertex3f': case 'glVertex2f': case 'glVertex4f': { const a = args0(line); vertex(f, [num(a.x), num(a.y), num(a.z ?? 0)]); break; }
    case 'glVertex3fv': case 'glVertex2fv': case 'glVertex4fv': { const a = args0(line); vertex(f, vec(a.v)); break; }
    case 'glDrawArrays': { const a = args0(line); f.ops.push(`arrays ${a.count}:t${f.bound[0]}`); draw(f, 'arrays', a.mode.replace(/^GL_/, ''), Number(a.count)); break; }
    case 'glDrawElements': { const a = args0(line); f.ops.push(`elems ${a.count}:t${f.bound[0]}`); draw(f, 'elems', a.mode.replace(/^GL_/, ''), Number(a.count)); break; }
    default: break;
  }
}
const text = out.map((r) => JSON.stringify(r)).join('\n') + (out.length ? '\n' : '');
if (outFile) fs.writeFileSync(outFile, text); else process.stdout.write(text);
console.error(`parse-apitrace: ${swap} swaps, ${out.length} stepped frame(s) kept (swap.log names ${swapMap.size})`);
if (!out.length) process.exit(1);
