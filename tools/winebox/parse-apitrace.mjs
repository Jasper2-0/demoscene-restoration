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
//             of first bind from the first stepped frame on, as the port numbers them; unit from
//             glActiveTextureARB), glBegin..glEnd as `prim MODE:n:tT` (n = glVertex* calls), and
//             glDrawArrays / glDrawElements as `arrays N` / `elems N`; the matrix stack as mm /
//             li / push / pop / lm / mul (record-minigl-draws.mjs --matrix writes the same). Per prim also its vertex
//             positions' bounding box and a digest of the positions rounded to 1e-3.
// UNITS:      seconds (clock), GL object-space units (positions), degrees (rotations).
// VALIDATION: the matrix stacks ARE rebuilt from the recorded calls (blend, depth and other state
//             are not), so they carry a positive control: every glGetFloatv(GL_MODELVIEW_MATRIX /
//             GL_PROJECTION_MATRIX) in the trace — the driver's own answer — must equal the tracked
//             top of stack to 1e-4, and a matrix call this parser does not model (glRotated,
//             glMultTransposeMatrixf, …) is an error, not a silent skip: a dropped call would read as
//             a port defect and the port would be "fixed" towards it. Exit 1 on either.
// LIMITATIONS: blend, depth and colour state are not reconstructed (tools/DRAWSTREAM.md); texture
//             identity is first-bind order, so two textures swapped consistently are not caught.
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
// the TEXTURE stack is per texture unit (glMatrixMode(GL_TEXTURE) addresses the active unit)
const sk = () => { const k = mmode === 'TEXTURE' ? `TEXTURE${gls.unit}` : mmode; return (stacks[k] ??= [I()]); };
const top = () => sk()[sk().length - 1];
const setTop = (m) => { sk()[sk().length - 1] = m; };
const post = (m) => setTop(mul(top(), m));

let curUV = [0, 0];   // the current unit-0 texcoord: GL state, persists across frames
let texGen = false;
let tex2d = false;    // unit-0 GL_TEXTURE_2D: while off, a draw's texture identity is 0 (not sampled)   // unit-0 GL_TEXTURE_GEN_S: while on, the current texcoord is not used — recorded as null
// RASTER STATE (2026-12-03): blend / depth / cull and the current colour are GL state, persisting
// from load. Initial values are GL's defaults. Recorded per draw as `gl`, and the current colour
// per vertex (verts[5..8]), so a fade's alpha or a lattice's hole colour is held, not just its shape.
const rs = { blend: false, blendFunc: 'ONE,ZERO', depthTest: false, depthMask: true, cull: false, cullFace: 'BACK', shade: 'SMOOTH', normalize: false };
let curColor = [1, 1, 1, 1];
// unit-0 GL_TEXTURE_ENV_MODE: GL's default until a glTexEnv names target GL_TEXTURE_ENV (a call
// with any other target is GL_INVALID_ENUM and changes nothing — energia's GL_TEXTURE_2D ones)
let env0 = 'MODULATE';
let curNormal = [0, 0, 1];
// the normal as a vertex field: read only by unit-0 texgen here (lighting is never on), and only as a
// direction when GL_NORMALIZE is on — null where nothing reads it
const normalField = () => (!(texGen && tex2d) ? [null, null, null]
  : rs.normalize ? (() => { const l = Math.hypot(...curNormal) || 1; return curNormal.map((v) => v / l); })() : curNormal);
const r4 = (v) => +(+v).toFixed(4);
// texGen: unit-0 sphere-map texgen while unit 0 samples — the one consumer of the normal (and so of
// GL_NORMALIZE) with lighting off, which energia never turns on.
const glState = () => ({ ...rs, texGen: tex2d && texGen, env0: tex2d ? env0 : null, color: curColor.map(r4), texMatrix0: tex2d ? m16((stacks.TEXTURE0 ?? [I()]).at(-1)) : null });
let swap = 0, frame = newFrame();
const out = [];
const texIds = new Map();   // GL name -> order of first bind over the whole recording (the port numbers its textures the same way)
// The active unit and the bound textures are GL STATE: they persist across frames (a frame may
// draw with what an earlier one bound). `bound` holds GL names; ids are handed out at a bind or
// a first use inside the stepped frames, as the port recorder numbers its textures.
const gls = { unit: 0, bound: ['0', '0', '0', '0'] };
function newFrame() { return { ops: [], prims: [], draws: [], prim: null }; }
// numbered from the first STEPPED frame on, as the port's recorder numbers from its first recorded
// frame (binds during loading would otherwise shift every id)
const texId = (f, name) => { if (name === '0') return 0; if (!swapMap.has(swap)) return -1; if (!texIds.has(name)) texIds.set(name, texIds.size + 1); return texIds.get(name); };
const draw = (f, kind, mode, n, extra = {}) => f.draws.push({ i: f.draws.length, kind, mode, n, tex: tex2d ? texId(f, gls.bound[0]) : 0, gl: glState(), ...extra,
  modelview: m16(stacks.MODELVIEW[stacks.MODELVIEW.length - 1]), projection: m16(stacks.PROJECTION[stacks.PROJECTION.length - 1]) });
function endFrame() {
  const s = swapMap.get(swap);
  if (s) out.push({ side: 'original', api: { name: 'gl', version: 1 }, frame: s.frame, clock: s.clock, ops: frame.ops, prims: frame.prims, draws: frame.draws });
  swap++; frame = newFrame();
}
function vertex(f, p) {
  const pr = f.prim; if (!pr) return;
  pr.n++; pr.pos.push(p.map((x) => Math.round(x * 1000)));
  if (pr.vt.length < 64) pr.vt.push([p[0], p[1], p[2] ?? 0, ...(texGen || !tex2d ? [null, null] : curUV), ...curColor, ...normalField()].map((v) => (v == null ? null : +(+v).toFixed(4))));
  for (let k = 0; k < 3; k++) { pr.lo[k] = Math.min(pr.lo[k], p[k] ?? 0); pr.hi[k] = Math.max(pr.hi[k], p[k] ?? 0); }
}
const MATRIX_CALL = /^gl(Rotate|Translate|Scale|LoadMatrix|MultMatrix|LoadTransposeMatrix|MultTransposeMatrix|PushMatrix|PopMatrix|LoadIdentity|MatrixMode|Frustum|Ortho)/;
const HANDLED = new Set(['glMatrixMode', 'glLoadIdentity', 'glPushMatrix', 'glPopMatrix', 'glLoadMatrixf', 'glLoadMatrixd',
  'glMultMatrixf', 'glMultMatrixd', 'glFrustum', 'glOrtho', 'glRotatef', 'glTranslatef', 'glScalef',
  'glRotated', 'glTranslated', 'glScaled']);
let readbacks = 0, readbackWorst = 0; const problems = [];
const rl = readline.createInterface({ input: input ? fs.createReadStream(input) : process.stdin, crlfDelay: Infinity });
for await (const raw of rl) {
  const sp = raw.indexOf(' '); if (sp < 0) continue;
  const line = raw.slice(sp + 1);
  const name = line.slice(0, line.indexOf('('));
  if (!name.startsWith('gl')) continue;
  const f = frame;
  switch (name) {
    case 'glXSwapBuffers': endFrame(); break;
    case 'glEnable': case 'glDisable':
      if (/GL_TEXTURE_GEN_S\b/.test(line) && gls.unit === 0) texGen = name === 'glEnable';
      if (/cap = GL_TEXTURE_2D\)/.test(line) && gls.unit === 0) tex2d = name === 'glEnable';
      if (/cap = GL_BLEND\)/.test(line)) rs.blend = name === 'glEnable';
      if (/cap = GL_DEPTH_TEST\)/.test(line)) rs.depthTest = name === 'glEnable';
      if (/cap = GL_CULL_FACE\)/.test(line)) rs.cull = name === 'glEnable';
      if (/cap = GL_NORMALIZE\)/.test(line)) rs.normalize = name === 'glEnable';
      break;
    case 'glBlendFunc': { const a = args0(line); rs.blendFunc = `${a.sfactor.replace(/^GL_/, '')},${a.dfactor.replace(/^GL_/, '')}`; break; }
    case 'glDepthMask': { const a = args0(line); rs.depthMask = !/^(GL_FALSE|0)$/.test(String(a.flag)); break; }
    case 'glShadeModel': { const a = args0(line); rs.shade = a.mode.replace(/^GL_/, ''); break; }
    case 'glCullFace': { const a = args0(line); rs.cullFace = a.mode.replace(/^GL_/, ''); break; }
    case 'glColor3f': case 'glColor4f': case 'glColor3d': case 'glColor4d': {
      const a = args0(line); curColor = [num(a.red), num(a.green), num(a.blue), a.alpha == null ? 1 : num(a.alpha)]; break; }
    case 'glColor3ub': case 'glColor4ub': {
      const a = args0(line); curColor = [num(a.red) / 255, num(a.green) / 255, num(a.blue) / 255, a.alpha == null ? 1 : num(a.alpha) / 255]; break; }
    case 'glColor3fv': case 'glColor4fv': case 'glColor3dv': case 'glColor4dv': {
      const a = args0(line), v = vec(a.v); curColor = [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; break; }
    case 'glNormal3f': case 'glNormal3d': { const a = args0(line); curNormal = [num(a.nx), num(a.ny), num(a.nz)]; break; }
    case 'glNormal3fv': case 'glNormal3dv': { const a = args0(line); curNormal = vec(a.v).slice(0, 3); break; }
    case 'glColor3ubv': case 'glColor4ubv': {
      const a = args0(line), v = vec(a.v).map((x) => x / 255); curColor = [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; break; }
    case 'glGetFloatv': case 'glGetDoublev': {
      const a = args0(line), which = { GL_MODELVIEW_MATRIX: 'MODELVIEW', GL_PROJECTION_MATRIX: 'PROJECTION' }[a.pname];
      if (!which || !a.params) break;
      const got = vec(a.params), st = stacks[which], mine = st[st.length - 1];
      const d = Math.max(...got.map((v, k) => Math.abs(v - mine[k]) / (k >= 12 && k < 15 ? Math.max(1, Math.abs(v)) : 1)));
      readbacks++; readbackWorst = Math.max(readbackWorst, d);
      if (d > 1e-4 && problems.length < 5) problems.push(`${raw.slice(0, sp)} ${which} readback differs from the tracked stack by ${d.toExponential(1)}`);
      break;
    }
    case 'glMatrixMode': { const a = args0(line); mmode = a.mode.replace(/^GL_/, ''); f.ops.push(`mm ${mmode}`); break; }
    case 'glLoadIdentity': setTop(I()); f.ops.push('li'); break;
    case 'glPushMatrix': sk().push(top().slice()); f.ops.push('push'); break;
    case 'glPopMatrix': if (sk().length > 1) sk().pop(); f.ops.push('pop'); break;
    case 'glLoadMatrixf': case 'glLoadMatrixd': { const a = args0(line); setTop(vec(a.m)); f.ops.push('lm'); break; }
    case 'glMultMatrixf': case 'glMultMatrixd': { const a = args0(line); post(vec(a.m)); f.ops.push('mul'); break; }
    case 'glFrustum': { const a = args0(line); const [l, r, b, t, n, fa] = ['left', 'right', 'bottom', 'top', 'zNear', 'zFar'].map((k) => num(a[k]));
      post([2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0]); f.ops.push('frustum'); break; }
    case 'glOrtho': { const a = args0(line); const [l, r, b, t, n, fa] = ['left', 'right', 'bottom', 'top', 'zNear', 'zFar'].map((k) => num(a[k]));
      post([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (fa - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(fa + n) / (fa - n), 1]); f.ops.push('ortho'); break; }
    case 'glRotatef': case 'glRotated': { const a = args0(line); post(rotM(num(a.angle), num(a.x), num(a.y), num(a.z))); f.ops.push(`rot ${n3(a.angle)} ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glTranslatef': case 'glTranslated': { const a = args0(line); post([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, num(a.x), num(a.y), num(a.z), 1]); f.ops.push(`tr ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glScalef': case 'glScaled': { const a = args0(line); post([num(a.x), 0, 0, 0, 0, num(a.y), 0, 0, 0, 0, num(a.z), 0, 0, 0, 0, 1]); f.ops.push(`sc ${n3(a.x)},${n3(a.y)},${n3(a.z)}`); break; }
    case 'glTexEnvf': case 'glTexEnvi': {
      const a = args0(line);
      if (a.target === 'GL_TEXTURE_ENV' && a.pname === 'GL_TEXTURE_ENV_MODE' && gls.unit === 0) env0 = String(a.param).replace(/^GL_/, '');
      break; }
    case 'glActiveTextureARB': case 'glActiveTexture': { const a = args0(line); gls.unit = Number((a.texture.match(/TEXTURE(\d+)/) ?? [0, 0])[1]); break; }
    case 'glBindTexture': { const a = args0(line); gls.bound[gls.unit] = a.texture; f.ops.push(`bind ${texId(f, a.texture)}@${gls.unit}`); break; }
    case 'glTexCoord2f': case 'glTexCoord2i': case 'glTexCoord2d': { const a = args0(line); curUV = [num(a.s), num(a.t)]; break; }
    case 'glTexCoord2fv': case 'glTexCoord2iv': case 'glTexCoord2dv': { const a = args0(line); curUV = vec(a.v).slice(0, 2); break; }
    case 'glMultiTexCoord2fARB': case 'glMultiTexCoord2f': { const a = args0(line); if (/TEXTURE0/.test(a.target)) curUV = [num(a.s), num(a.t)]; break; }
    case 'glBegin': { const a = args0(line); f.prim = { mode: a.mode.replace(/^GL_/, ''), n: 0, tex: tex2d ? texId(f, gls.bound[0]) : 0, pos: [], vt: [], lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }; break; }
    case 'glEnd': {
      const pr = f.prim; if (!pr) break; f.prim = null;
      if (!pr.n) break;
      const digest = crypto.createHash('sha256').update(pr.pos.join(';')).digest('hex').slice(0, 12);
      f.ops.push(`prim ${pr.mode}:${pr.n}:t${pr.tex}`);
      draw(f, 'prim', pr.mode, pr.n, { lo: pr.lo.map(n3), hi: pr.hi.map(n3),
        verts: pr.vt });
      f.prims.push({ i: f.prims.length, mode: pr.mode, n: pr.n, tex: pr.tex, lo: pr.lo.map(n3), hi: pr.hi.map(n3), posDigest: digest });
      break;
    }
    case 'glVertex3f': case 'glVertex2f': case 'glVertex4f': { const a = args0(line); vertex(f, [num(a.x), num(a.y), num(a.z ?? 0)]); break; }
    case 'glVertex3fv': case 'glVertex2fv': case 'glVertex4fv': { const a = args0(line); vertex(f, vec(a.v)); break; }
    case 'glDrawArrays': { const a = args0(line); f.ops.push(`arrays ${a.count}:t${tex2d ? texId(f, gls.bound[0]) : 0}`); draw(f, 'arrays', a.mode.replace(/^GL_/, ''), Number(a.count)); break; }
    case 'glDrawElements': { const a = args0(line); f.ops.push(`elems ${a.count}:t${tex2d ? texId(f, gls.bound[0]) : 0}`); draw(f, 'elems', a.mode.replace(/^GL_/, ''), Number(a.count)); break; }
    default:
      if (MATRIX_CALL.test(name) && !HANDLED.has(name) && problems.length < 5) problems.push(`${raw.slice(0, sp)} unmodelled matrix call ${name}`);
      break;
  }
}
const text = out.map((r) => JSON.stringify(r)).join('\n') + (out.length ? '\n' : '');
if (outFile) fs.writeFileSync(outFile, text); else process.stdout.write(text);
console.error(`parse-apitrace: ${swap} swaps, ${out.length} stepped frame(s) kept (swap.log names ${swapMap.size})`);
console.error(`parse-apitrace: positive control — ${readbacks} matrix readback(s), worst ${readbackWorst.toExponential(1)}`);
if (problems.length) { for (const p of problems) console.error(`FAIL  ${p}`); process.exit(1); }
if (!out.length) process.exit(1);
