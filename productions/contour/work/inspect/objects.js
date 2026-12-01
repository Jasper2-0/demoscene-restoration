// objects.js — the scene object inspector (work/inspect/objects.html). A development tool, not shipped:
// it re-textures contour's ARSE meshes with candidate UV mappings so the remaster's fix can be chosen
// by eye. It reads the same asset pack and parsers as the port (web/js/engine/arse.js, jpeg.js).
import { ArseScene } from '../../web/js/engine/arse.js';
import { decodeJpeg } from '../../web/js/engine/jpeg.js';
import { REMASTER_UV } from '../../web/js/engine/uvmap.js';
import { subdivide } from '../../web/js/engine/subdivide.js';

const $ = (id) => document.getElementById(id);
const canvas = $('c');
const gl = canvas.getContext('webgl2', { antialias: true });

// ---- assets -------------------------------------------------------------------------------------------
const pack = await (await fetch('../../web/assets/filedat.pack')).arrayBuffer();
const hl = new DataView(pack).getUint32(0, true);
const header = JSON.parse(new TextDecoder().decode(new Uint8Array(pack, 4, hl)));
const file = (n) => { const [o, l] = header[n]; return new Uint8Array(pack, 4 + hl + o, l); };

// ---- GL ---------------------------------------------------------------------------------------------------
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 aP; in vec2 aT; in vec3 aN; in vec3 aB; in vec3 aF;
uniform mat4 uM;
out vec2 vT; out vec3 vN; out vec3 vB; out vec3 vP; out vec3 vF;
void main() { vT = aT; vN = aN; vB = aB; vP = aP; vF = aF; gl_Position = uM * vec4(aP, 1.0); }`));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
in vec2 vT; in vec3 vN; in vec3 vB; in vec3 vP; in vec3 vF; uniform sampler2D uS; uniform float uWire; uniform vec3 uL; uniform float uLit;
// per-pixel mapping: uPix 0 = use vT; 1 sphere, 2 cylinder, 3 cone, 4 sphere from normals
uniform int uPix; uniform vec3 uC; uniform int uAx; uniform float uFlip; uniform vec2 uRep, uOff, uFlipUV; uniform vec2 uH; uniform vec3 uApex; uniform float uDmax;
out vec4 o;
const float PI = 3.14159265;
vec3 axes(vec3 q) { return uAx == 0 ? q.xyz : uAx == 1 ? q.yzx : q.zxy; }   // (along, b1, b2)
void main() {
  vec2 uv = vT;
  if (uPix > 0) {
    vec3 q = axes(uPix == 4 ? vF : vP - uC); q.x *= uFlip;
    float ang = atan(q.z, q.y) / (2.0 * PI) + 0.5, v;
    if (uPix == 1 || uPix == 4) v = acos(clamp(q.x / max(length(q), 1e-6), -1.0, 1.0)) / PI;
    else if (uPix == 2) v = (q.x - uH.x) / max(uH.y - uH.x, 1e-6);
    else v = length(vP - uApex) / uDmax;
    uv = vec2(ang, v);
    uv = mix(uv, 1.0 - uv, uFlipUV) * uRep + uOff;
  }
  // gradients from a seam-free twin of u (shifted half a turn), so mip selection does not jump at the seam
  vec2 g1x = dFdx(uv), g1y = dFdy(uv);
  vec2 uv2 = vec2(fract(uv.x + 0.5 * uRep.x), uv.y); vec2 g2x = dFdx(uv2), g2y = dFdy(uv2);
  vec2 gx = abs(g1x.x) < abs(g2x.x) ? g1x : g2x, gy = abs(g1y.x) < abs(g2y.x) ? g1y : g2y;
  vec3 c = textureGrad(uS, uv, gx, gy).rgb;
  float l = uLit > 0.5 ? 0.45 + 0.55 * abs(dot(normalize(vN), uL)) : 1.0;
  c *= l;
  if (uWire > 0.5) { vec3 d = fwidth(vB); vec3 a = smoothstep(vec3(0.0), d * 1.2, vB); float e = 1.0 - min(min(a.x, a.y), a.z); c = mix(c, vec3(0.84, 0.67, 0.43), e * 0.8); }
  o = vec4(c, 1.0);
}`));
['aP', 'aT', 'aN', 'aB', 'aF'].forEach((nm, k) => gl.bindAttribLocation(prog, k, nm));
gl.linkProgram(prog); gl.useProgram(prog);
const U = Object.fromEntries(['uM', 'uWire', 'uL', 'uLit', 'uPix', 'uC', 'uAx', 'uFlip', 'uRep', 'uOff', 'uFlipUV', 'uH', 'uApex', 'uDmax'].map((n) => [n.slice(1), gl.getUniformLocation(prog, n)]));
gl.enable(gl.DEPTH_TEST);

// ---- textures -------------------------------------------------------------------------------------------
const texNames = Object.keys(header).filter((n) => /\.jpg$/i.test(n)).sort();
const texCache = new Map();
function texture(name) {
  if (texCache.has(name)) return texCache.get(name);
  let w, h, rgba;
  if (name === 'uv checker') {
    w = h = 256; rgba = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = ((x >> 5) + (y >> 5)) & 1; rgba[i] = k ? 230 : 40 + x * 0.7; rgba[i + 1] = k ? 230 : 40; rgba[i + 2] = k ? 230 : 40 + y * 0.7; rgba[i + 3] = 255; }
  } else {
    const j = decodeJpeg(file(name)); w = j.width; h = j.height; rgba = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) { rgba[i * 4] = j.rgb[i * 3]; rgba[i * 4 + 1] = j.rgb[i * 3 + 1]; rgba[i * 4 + 2] = j.rgb[i * 3 + 2]; rgba[i * 4 + 3] = 255; }
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  texCache.set(name, t); return t;
}
$('tex').innerHTML = ['uv checker', ...texNames].map((n) => `<option>${n}</option>`).join('');
const defaultTex = { 'scenes/dildo.bin': 'textures/dildo.jpg', 'scenes/neuron.bin': 'saftext/fx6.jpg' };

// ---- the mesh and its mappings -------------------------------------------------------------------------
let scene, sceneName, objs = [], sel = 0;
const DEFAULT = { map: 'tim', axis: 'y', flipAxis: false, su: 1, sv: 1, ou: 0, ov: 0, fu: false, fv: false, wrap: true, pole: true, sub: 'none', lv: 1, weld: true };
let store = {};
try { store = JSON.parse(localStorage.getItem('contour-uv') || '{}'); } catch { store = {}; }
const ORIG = () => (sceneName.includes('neuron') ? 'jace' : 'tim');   // the reader the show uses for this scene
const cfg = (i) => { const c = ((store[sceneName] ??= {})[i] ??= { ...DEFAULT, ...(REMASTER_UV[sceneName]?.[i + 1] ?? { map: ORIG() }) }); c.pole ??= true; c.sub ??= 'none'; c.lv ??= 1; c.weld ??= true; return c; };

function loadScene(name) {
  sceneName = name; scene = new ArseScene(file(name)); const dv = scene.dv;
  objs = scene.objects.map((o, i) => {
    const P = [], T = [], J = [], N = [];
    for (let v = 0; v < o.nverts; v++) { const a = o.verts + v * 32; P.push([dv.getFloat32(a, true), dv.getFloat32(a + 4, true), dv.getFloat32(a + 8, true)]); T.push([dv.getFloat32(a + 0xc, true), dv.getFloat32(a + 0x10, true)]); J.push([dv.getFloat32(a + 0x18, true), dv.getFloat32(a + 0x1c, true)]); N.push([dv.getFloat32(a + 0xc, true), dv.getFloat32(a + 0x10, true), dv.getFloat32(a + 0x14, true)]); }
    const F = []; for (let f = 0; f < o.nfaces; f++) F.push([0, 2, 4].map((k) => dv.getUint16(o.faces + f * 6 + k, true)));
    const lo = [0, 1, 2].map((k) => Math.min(...P.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...P.map((p) => p[k])));
    // the object's first key: 3x4, row vectors (p' = p·R + t), as TimScene draws it
    const key = Array.from({ length: 12 }, (_, j) => scene.key(i, 0, j));
    return { i, P, T, J, N, F, lo, hi, key, nverts: o.nverts, nfaces: o.nfaces, vao: null };
  });
  sel = 0; renderList(); syncUI(); objs.forEach(buildOriginal); rebuildAll(); fitCamera();
  $('tex').value = defaultTex[name] ?? 'uv checker';
}
/** The object's geometry for config c (cached per setting). */
function geometry(o, c) {
  const key = c.sub === 'none' ? 'none' : `${c.sub}/${c.lv}/${c.weld}`;
  o.geo ??= {};
  if (!o.geo[key]) {
    const g = subdivide({ P: o.P, N: o.N, T: o.T, J: o.J, F: o.F }, c.sub, c.lv, c.weld);
    o.geo[key] = { ...o, ...g, nverts: g.P.length, nfaces: g.F.length };
  }
  return o.geo[key];
}
const AX = { x: 0, y: 1, z: 2 };
function mapUV(o, c, tri, p, vi) {
  const a = AX[c.axis], b1 = (a + 1) % 3, b2 = (a + 2) % 3;
  const ctr = o.lo.map((l, k) => (l + o.hi[k]) / 2);
  const q = [p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]];
  let h = q[a]; const hmin = o.lo[a] - ctr[a], hmax = o.hi[a] - ctr[a];
  if (c.flipAxis) h = -h;
  const ang = Math.atan2(q[b2], q[b1]) / (2 * Math.PI) + 0.5;
  const along = (h - (c.flipAxis ? -hmax : hmin)) / (hmax - hmin || 1);
  switch (c.map) {
    case 'nsphere': { // the vertex NORMAL's direction, as longitude/latitude about the axis
      const n = o.N[vi]; const nh = c.flipAxis ? -n[a] : n[a];
      return [Math.atan2(n[b2], n[b1]) / (2 * Math.PI) + 0.5, Math.acos(Math.max(-1, Math.min(1, nh))) / Math.PI];
    }
    case 'sphere': { const r = Math.hypot(q[0], q[1], q[2]) || 1; return [ang, Math.acos(Math.max(-1, Math.min(1, h / r))) / Math.PI]; }
    case 'cylinder': return [ang, along];
    case 'cone': { // distance from the apex (the far end of the axis), against the longest such distance
      const apexH = c.flipAxis ? hmin : hmax; const apex = ctr.slice(); apex[a] += apexH;
      const d = Math.hypot(p[0] - apex[0], p[1] - apex[1], p[2] - apex[2]);
      const dmax = Math.max(...o.P.map((x) => Math.hypot(x[0] - apex[0], x[1] - apex[1], x[2] - apex[2]))) || 1;
      return [ang, d / dmax];
    }
    case 'planar': return [(q[b1] - (o.lo[b1] - ctr[b1])) / ((o.hi[b1] - o.lo[b1]) || 1), (q[b2] - (o.lo[b2] - ctr[b2])) / ((o.hi[b2] - o.lo[b2]) || 1)];
    case 'cube': { // the triangle's dominant normal axis picks the face; the other two coordinates map over the box
      const [A, B, C] = tri.map((v) => o.P[v]); const e1 = [0, 1, 2].map((k) => B[k] - A[k]), e2 = [0, 1, 2].map((k) => C[k] - A[k]);
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]].map(Math.abs);
      const d = n[0] >= n[1] && n[0] >= n[2] ? 0 : n[1] >= n[2] ? 1 : 2; const s1 = (d + 1) % 3, s2 = (d + 2) % 3;
      return [(p[s1] - o.lo[s1]) / ((o.hi[s1] - o.lo[s1]) || 1), (p[s2] - o.lo[s2]) / ((o.hi[s2] - o.lo[s2]) || 1)];
    }
    default: return null;
  }
}
function buildOriginal(o) {
  const key = ORIG(), n = o.F.length * 3, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nrm = new Float32Array(n * 3), bar = new Float32Array(n * 3), fnm = new Float32Array(n * 3);
  o.F.forEach((tri, t) => tri.forEach((v, k) => { const i = t * 3 + k; pos.set(o.P[v], i * 3); uv.set(key === 'tim' ? o.T[v] : o.J[v], i * 2); nrm.set(o.N[v], i * 3); bar.set([k === 0, k === 1, k === 2].map(Number), i * 3); fnm.set(o.N[v], i * 3); }));
  o.ovao = gl.createVertexArray(); gl.bindVertexArray(o.ovao);
  [[pos, 3], [uv, 2], [nrm, 3], [bar, 3], [fnm, 3]].forEach(([d, sz], k) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, sz, gl.FLOAT, false, 0, 0); });
  gl.bindVertexArray(null);
}
function rebuild(o0) {
  const c = cfg(o0.i), o = geometry(o0, c); const n = o.F.length * 3; o0.cur = o;
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nrm = new Float32Array(n * 3), bar = new Float32Array(n * 3), fnm = new Float32Array(n * 3);
  o.F.forEach((tri, t) => {
    const P3 = tri.map((v) => o.P[v]);
    const e1 = [0, 1, 2].map((k) => P3[1][k] - P3[0][k]), e2 = [0, 1, 2].map((k) => P3[2][k] - P3[0][k]);
    const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const tuv = tri.map((v, k) => {
      let w = c.map === 'tim' ? o.T[v].slice() : c.map === 'jace' ? o.J[v].slice() : mapUV(o, c, tri, P3[k], v);
      if (c.fu) w[0] = 1 - w[0]; if (c.fv) w[1] = 1 - w[1];
      return [w[0] * c.su + c.ou, w[1] * c.sv + c.ov];
    });
    if (c.wrap) for (const k of [0, 1]) for (const j of [1, 2]) { while (tuv[j][k] - tuv[0][k] > 0.5 * c[k ? 'sv' : 'su']) tuv[j][k] -= c[k ? 'sv' : 'su']; while (tuv[0][k] - tuv[j][k] > 0.5 * c[k ? 'sv' : 'su']) tuv[j][k] += c[k ? 'sv' : 'su']; }
    if (c.pole && ['sphere', 'nsphere', 'cylinder', 'cone'].includes(c.map)) {
      const a = AX[c.axis], b1 = (a + 1) % 3, b2 = (a + 2) % 3, ctr = o.lo.map((l, k) => (l + o.hi[k]) / 2);
      const R = Math.max(o.hi[b1] - o.lo[b1], o.hi[b2] - o.lo[b2]) || 1;
      // "on the pole": within 1% of the bounding radius of the axis (position), or a normal along it
      const polar = tri.map((v) => c.map === 'nsphere' ? Math.hypot(o.N[v][b1], o.N[v][b2]) < 0.02 : Math.hypot(o.P[v][b1] - ctr[b1], o.P[v][b2] - ctr[b2]) < 0.01 * R);
      const others = [0, 1, 2].filter((k) => !polar[k]);
      if (others.length && others.length < 3) { const m = others.reduce((s, k) => s + tuv[k][0], 0) / others.length; for (let k = 0; k < 3; k++) if (polar[k]) tuv[k][0] = m; }
    }
    for (let k = 0; k < 3; k++) {
      const i = t * 3 + k; pos.set(P3[k], i * 3); uv.set(tuv[k], i * 2); nrm.set($('smooth').checked ? o.N[tri[k]] : fn, i * 3); bar.set([k === 0, k === 1, k === 2].map(Number), i * 3); fnm.set(o.N[tri[k]], i * 3);
    }
  });
  if (!o0.vao) { o0.vao = gl.createVertexArray(); o0.bufs = [0, 1, 2, 3, 4].map(() => gl.createBuffer()); }
  gl.bindVertexArray(o0.vao);
  [[pos, 3], [uv, 2], [nrm, 3], [bar, 3], [fnm, 3]].forEach(([d, s], k) => { gl.bindBuffer(gl.ARRAY_BUFFER, o0.bufs[k]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, s, gl.FLOAT, false, 0, 0); });
  o0.count = n;
  gl.bindVertexArray(null);
}
const rebuildAll = () => { objs.forEach(rebuild); writeOut(); };

// ---- UI ----------------------------------------------------------------------------------------------------
function renderList() {
  $('objs').innerHTML = objs.map((o) => `<button data-i="${o.i}" class="${o.i === sel ? 'on' : ''}">${sceneName.split('/')[1].replace('.bin', '')}-${String(o.i + 1).padStart(2, '0')}<small>${o.nverts}v ${o.nfaces}f</small></button>`).join('');
}
$('objs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.i; renderList(); syncUI(); fitCamera(); });
const fields = ['map', 'axis', 'flipAxis', 'su', 'sv', 'ou', 'ov', 'fu', 'fv', 'wrap', 'pole', 'sub', 'lv', 'weld'];
function syncUI() { const c = cfg(sel); for (const f of fields) { const el = $(f); if (el.type === 'checkbox') el.checked = c[f]; else el.value = c[f]; } }
for (const f of fields) $(f).addEventListener('input', () => {
  const el = $(f); cfg(sel)[f] = el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' ? +el.value : el.value;
  rebuild(objs[sel]); writeOut();
});
$('all').addEventListener('click', () => { const c = cfg(sel); objs.forEach((o) => { store[sceneName][o.i] = { ...c }; }); rebuildAll(); });
$('reset').addEventListener('click', () => { delete store[sceneName][sel]; syncUI(); rebuild(objs[sel]); writeOut(); });
$('scene').addEventListener('change', () => loadScene($('scene').value));
$('show').addEventListener('change', fitCamera);
$('smooth').addEventListener('change', rebuildAll);
function writeOut() {
  try { localStorage.setItem('contour-uv', JSON.stringify(store)); } catch {}
  const s = store[sceneName] ?? {};
  $('out').value = JSON.stringify({ [sceneName]: Object.fromEntries(objs.map((o) => [o.i + 1, s[o.i] ?? cfg(o.i)])) }, null, 1);
}

// ---- camera and frame ------------------------------------------------------------------------------------
let yaw = 0.6, pitch = 0.3, dist = 300, target = [0, 0, 0];
const placed = (o, p) => { const m = o.key; return [p[0] * m[0] + p[1] * m[3] + p[2] * m[6] + m[9], p[0] * m[1] + p[1] * m[4] + p[2] * m[7] + m[10], p[0] * m[2] + p[1] * m[5] + p[2] * m[8] + m[11]]; };
function fitCamera() {
  const all = $('show').value === 'all';
  const pts = all ? objs.flatMap((o) => [placed(o, o.lo), placed(o, o.hi)]) : [objs[sel].lo, objs[sel].hi];
  const lo = [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k])));
  target = lo.map((l, k) => (l + hi[k]) / 2); dist = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * 1.2 || 10;
}
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw += (e.clientX - drag[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); dist *= Math.exp(e.deltaY * 0.001); }, { passive: false });
const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
function drawPanel(x0, w, h, original) {
  gl.viewport(x0, 0, w, h);
  const f = 1 / Math.tan(0.5), near = dist / 100, far = dist * 10;
  const P = new Float32Array([f * h / w, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
  const eye = [target[0] + dist * Math.cos(pitch) * Math.sin(yaw), target[1] + dist * Math.sin(pitch), target[2] + dist * Math.cos(pitch) * Math.cos(yaw)];
  const z = eye.map((e, k) => e - target[k]), zl = Math.hypot(...z); const zz = z.map((v) => v / zl);
  const x = [zz[2], 0, -zz[0]], xl = Math.hypot(...x) || 1; const xx = x.map((v) => v / xl);
  const yy = [zz[1] * xx[2] - zz[2] * xx[1], zz[2] * xx[0] - zz[0] * xx[2], zz[0] * xx[1] - zz[1] * xx[0]];
  const V = new Float32Array([xx[0], yy[0], zz[0], 0, xx[1], yy[1], zz[1], 0, xx[2], yy[2], zz[2], 0, -(xx[0] * eye[0] + xx[1] * eye[1] + xx[2] * eye[2]), -(yy[0] * eye[0] + yy[1] * eye[1] + yy[2] * eye[2]), -(zz[0] * eye[0] + zz[1] * eye[1] + zz[2] * eye[2]), 1]);
  gl.uniform3f(U.L, zz[0], zz[1], zz[2]); gl.uniform1f(U.Wire, $('wire').checked ? 1 : 0); gl.uniform1f(U.Lit, $('light').checked ? 1 : 0);
  gl.bindTexture(gl.TEXTURE_2D, texture(original ? defaultTex[sceneName] : $('tex').value));
  const list = $('show').value === 'all' ? objs : [objs[sel]];
  for (const o of list) {
    const m = o.key; const Mo = $('show').value === 'all' ? new Float32Array([m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, m[9], m[10], m[11], 1]) : new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    gl.uniformMatrix4fv(U.M, false, mul(P, mul(V, Mo)));
    const c = cfg(o.i), pix = !original && $('pix').checked ? ({ sphere: 1, cylinder: 2, cone: 3, nsphere: 4 })[c.map] ?? 0 : 0;
    const a = AX[c.axis], ctr = o.lo.map((l, k) => (l + o.hi[k]) / 2);
    gl.uniform1i(U.Pix, pix); gl.uniform3fv(U.C, ctr); gl.uniform1i(U.Ax, a); gl.uniform1f(U.Flip, c.flipAxis ? -1 : 1);
    gl.uniform2f(U.Rep, c.su, c.sv); gl.uniform2f(U.Off, c.ou, c.ov); gl.uniform2f(U.FlipUV, c.fu ? 1 : 0, c.fv ? 1 : 0);
    gl.uniform2f(U.H, (c.flipAxis ? -(o.hi[a] - ctr[a]) : o.lo[a] - ctr[a]), (c.flipAxis ? -(o.lo[a] - ctr[a]) : o.hi[a] - ctr[a]));
    const apex = ctr.slice(); apex[a] += c.flipAxis ? o.lo[a] - ctr[a] : o.hi[a] - ctr[a];
    o.dmax ??= {}; const dk = apex.join(); o.dmax[dk] ??= Math.max(...o.P.map((q) => Math.hypot(q[0] - apex[0], q[1] - apex[1], q[2] - apex[2]))) || 1;
    gl.uniform3fv(U.Apex, apex); gl.uniform1f(U.Dmax, o.dmax[dk]);
    gl.bindVertexArray(original ? o.ovao : o.vao); gl.drawArrays(gl.TRIANGLES, 0, original ? o.F.length * 3 : o.count);
  }
}
function frame(t) {
  if ($('spin').checked && !drag) yaw += 0.004;
  const w = canvas.clientWidth * devicePixelRatio, h = canvas.clientHeight * devicePixelRatio;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0.04, 0.035, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const split = $('split').checked;
  document.body.classList.toggle('split', split);
  // left: the object as contour draws it (the reader's UVs, the scene's texture, unlit);
  // right (or alone): the adjusted mapping with the panel's texture
  if (split) { drawPanel(0, w / 2, h, true); drawPanel(w / 2, w / 2, h, false); } else drawPanel(0, w, h, false);
  const o = objs[sel], c = cfg(sel);
  $('hud').textContent = `${sceneName} · object ${sel + 1} of ${objs.length} · ${o.nverts} vertices ${o.nfaces} faces${o.cur && o.cur.nfaces !== o.nfaces ? ` → ${o.cur.nverts} / ${o.cur.nfaces} (${c.sub} x${c.lv})` : ''} · ${c.map}${['sphere', 'cylinder', 'cone', 'planar'].includes(c.map) ? ' about ' + c.axis : ''}`;
  requestAnimationFrame(frame);
}
loadScene($('scene').value);
requestAnimationFrame(frame);
