// exp-view.js — the EXP inspector page (exp.html): a production's .exp scenes, mesh by mesh.
//
// MODE:       REPORT — a viewer; it measures through exp-analysis.js and judges nothing.
// OBSERVABLE: the .exp bytes the production ships, parsed by the canonical shared parser
//             (/shared/sunflower/js/exp.js), shown in MODEL space at rest (no tracks applied).
// UNITS:      model units; degrees; radius deviation as a fraction of the mean radius.
//
// Served by tools/inspect/serve.mjs (repo root), which lists the scenes at /_inspect/exp-list.
// URL state: ?prod=<production>&scene=<file>&mesh=<name> — linkable from the draw-functions
// panel's "scene › mesh" rows.
//
// LIMITATIONS: the shading here is a READING of the file's smoothing flags (flag 0 = faceted,
// else faces sharing a bit share a normal), not the production's own normal path; whether an
// executable honours the flags is answered by that production's code and call stream.
import { parseExp } from '/shared/sunflower/js/exp.js';
import { analyzeScene, parseAnyVariant } from './exp-analysis.js';

const $ = (s) => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const prod = qs.get('prod') ?? '';
$('#back').href = `index.html?prod=${encodeURIComponent(prod)}`;

const GROUP_COLOURS = ['#5aa9e6', '#e6a85a', '#7bd389', '#d97bd3', '#e6e15a', '#5ae6d1', '#e65a6e', '#a59be6'];
const state = { scenes: [], scene: null, parsed: null, analysis: null, mesh: null, filter: qs.get('filter') ?? '' };

// ---------------------------------------------------------------- scene list
const list = await fetch('/_inspect/exp-list').then((r) => r.json()).catch(() => ({ scenes: [] }));
state.scenes = list.scenes ?? [];
const sel = $('#scene');
for (const s of state.scenes) sel.append(new Option(s.name, s.name));
if (!state.scenes.length) $('#meta').textContent = `${prod}: no .exp files (or the page is not served by serve.mjs)`;
sel.onchange = () => loadScene(sel.value, null);
$('#filter').value = state.filter;
$('#filter').oninput = (e) => { state.filter = e.target.value; paintRows(); syncUrl(); };

async function loadScene(name, meshName) {
  const entry = state.scenes.find((s) => s.name.toLowerCase() === String(name).toLowerCase()) ?? state.scenes[0];
  if (!entry) return;
  sel.value = entry.name;
  const bytes = new Uint8Array(await fetch(entry.url).then((r) => r.arrayBuffer()));
  state.parsed = parseAnyVariant(parseExp, bytes, entry.name);
  state.analysis = analyzeScene(state.parsed);
  state.scene = entry.name;
  // a swatch per shared topology
  state.groupOf = new Map();
  state.analysis.groups.filter((g) => g.names.length > 1)
    .forEach((g, i) => g.names.forEach((n) => state.groupOf.set(n, { colour: GROUP_COLOURS[i % GROUP_COLOURS.length], g })));
  const a = state.analysis;
  $('#meta').textContent = `${prod} · ${a.magic} (${a.variant}) · ${a.byteLength} bytes · frameEnd ${a.frameEnd} · `
    + `${a.meshes.length} meshes, ${a.cameras.length} cameras, ${a.lights.length} lights, ${a.materials.length} materials`;
  paintSceneInfo();
  paintRows();
  selectMesh(meshName && a.meshes.find((m) => m.name === meshName) ? meshName : a.meshes[0]?.name);
}

function globRe(g) {
  if (!g.trim()) return null;
  const body = g.trim().replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
  return new RegExp(g.includes('*') || g.includes('?') ? `^${body}$` : body, 'i');
}

const pct = (v) => (Number.isFinite(v) ? (v < 1e-4 ? '<0.01%' : `${(v * 100).toFixed(2)}%`) : '—');
function paintRows() {
  const re = globRe(state.filter), tb = $('#rows');
  tb.textContent = '';
  let shown = 0;
  for (const m of state.analysis?.meshes ?? []) {
    if (re && !re.test(m.name)) continue;
    shown++;
    const tr = document.createElement('tr');
    tr.dataset.name = m.name;
    if (m.name === state.mesh) tr.className = 'sel';
    const grp = state.groupOf.get(m.name);
    const cls = m.shape.startsWith('sphere') || m.shape.startsWith('ellipsoid') ? 'round' : m.shape.startsWith('near') ? 'near' : '';
    tr.innerHTML = `<td><span class="grp" style="background:${grp?.colour ?? 'transparent'}" title="${grp ? `${grp.g.names.length} meshes share this topology${grp.g.identicalShape ? ' and positions' : ''}` : ''}"></span>${esc(m.name)}</td>`
      + `<td>${m.vertices}</td><td>${m.faces}</td><td class="l ${cls}">${esc(m.shape)}</td>`
      + `<td>${pct(m.sphereErr)}</td><td>${m.edgeLength.mean.toFixed(1)}</td><td>${m.turn.max.toFixed(1)}</td>`
      + `<td>${m.smoothing.hardEdges}</td><td class="dim">${m.keys.translation}/${m.keys.rotation}/${m.keys.scale}</td>`;
    tr.onclick = () => selectMesh(m.name);
    tb.append(tr);
  }
  $('#count').textContent = `${shown} / ${state.analysis?.meshes.length ?? 0}`;
}

function paintSceneInfo() {
  const a = state.analysis;
  const groups = a.groups.filter((g) => g.names.length > 1).map((g) => `${g.names.length} × ${g.vertices}V/${g.faces}F `
    + `(${g.identicalShape ? 'identical positions' : `${g.shapes} shapes`})`);
  $('#sceneInfo').innerHTML = [
    groups.length ? `<div>shared topology: ${groups.join(' · ')}</div>` : '',
    `<div>materials: ${a.materials.map((m) => `${m.index} ${esc(m.name)}${m.maps.length ? ` [${esc(m.maps.join(', '))}]` : ''}`
      + `${m.doubleSided ? ' 2-sided' : ''}${m.blendMode ? ` blend ${m.blendMode}` : ''}`).join(' · ') || '—'}</div>`,
    `<div>cameras: ${a.cameras.map((c) => `${esc(c.name)} → ${esc(c.target ?? '—')} (${Object.entries(c.keys).map(([k, v]) => `${k} ${v}`).join(', ')})`).join(' · ') || '—'}</div>`,
    a.lights.length ? `<div>lights: ${a.lights.map(esc).join(', ')}</div>` : '',
  ].join('');
}

function selectMesh(name) {
  state.mesh = name;
  for (const tr of $('#rows').children) tr.classList.toggle('sel', tr.dataset.name === name);
  const raw = state.parsed.meshes.find((m) => m.name === name), m = state.analysis.meshes.find((x) => x.name === name);
  if (!raw) return;
  view.setMesh(raw, m);
  paintStats(raw, m);
  syncUrl();
}

function paintStats(raw, m) {
  const f3 = (v) => v.map((x) => x.toFixed(2)).join(', ');
  const flags = Object.entries(m.smoothing.flags).map(([k, v]) => `${k === '0' ? 'flat' : `0x${Number(k).toString(16)}`} × ${v}`).join(', ');
  const tr = raw.tracks ?? {};
  const keyLine = (label, t) => {
    const ks = t?.keys ?? [];
    if (!ks.length) return `${label}: —`;
    const show = ks.slice(0, 8).map((k) => `@${+k.time.toFixed(2)} [${k.value.map((x) => +x.toFixed(3)).join(', ')}]`).join(' ');
    return `${label} (${ks.length}): ${show}${ks.length > 8 ? ' …' : ''}`;
  };
  const grp = state.groupOf.get(m.name);
  $('#stats').textContent = [
    `${m.name}   object ${m.objectId}, parent ${m.parentId}, material ${m.materialIndex}${state.analysis.materials[m.materialIndex] ? ` (${state.analysis.materials[m.materialIndex].name})` : ''}`,
    `${m.vertices} vertices, ${m.faces} faces, ${m.edges} edges, ${m.texcoords} texcoords · χ ${m.euler} · `
      + `${m.closed ? 'closed' : `OPEN (${m.boundaryEdges} boundary edges)`}${m.nonManifoldEdges ? `, ${m.nonManifoldEdges} non-manifold` : ''}`
      + `${m.degenerateFaces ? `, ${m.degenerateFaces} degenerate` : ''}${m.duplicatePositions ? `, ${m.duplicatePositions} duplicated positions` : ''}`,
    `shape: ${m.shape}   radius ${m.radius.min.toFixed(3)} … ${m.radius.max.toFixed(3)} (spread ${pct(m.sphereErr)})   `
      + `ellipsoid ${m.ellipsoidAxes ? f3(m.ellipsoidAxes) : '—'} (worst ${pct(m.ellipsoidErr)})`,
    `centre [${f3(m.center)}]  centroid [${f3(m.centroid)}]   bbox [${f3(m.bbox.min)}] … [${f3(m.bbox.max)}]`,
    `edges ${m.edgeLength.min.toFixed(2)} … ${m.edgeLength.max.toFixed(2)} (mean ${m.edgeLength.mean.toFixed(2)})   `
      + `turn between faces: max ${m.turn.max.toFixed(1)}°, mean ${m.turn.mean.toFixed(1)}°`,
    `smoothing: ${flags}; ${m.smoothing.hardEdges} hard edges`,
    grp ? `shares topology with ${grp.g.names.length - 1} other meshes${grp.g.identicalShape ? ' (identical positions)' : ''}` : 'unique topology',
    keyLine('translation', tr.translation), keyLine('rotation', tr.rotation), keyLine('scale', tr.scale),
  ].join('\n');
}

function syncUrl() {
  const u = new URLSearchParams({ prod });
  if (state.scene) u.set('scene', state.scene);
  if (state.mesh) u.set('mesh', state.mesh);
  if (state.filter) u.set('filter', state.filter);
  history.replaceState(null, '', `?${u}`);
}

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// ---------------------------------------------------------------- the 3-D view
const view = (() => {
  const canvas = $('#view');
  const gl = canvas.getContext('webgl2', { antialias: true });
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const surf = prog(`#version 300 es
    in vec3 aPos; in vec3 aNrm; in vec3 aCol; in vec3 aBar;
    uniform mat4 uMvp; uniform mat4 uView;
    out vec3 vN; out vec3 vCol; out vec3 vBar;
    void main() { gl_Position = uMvp * vec4(aPos, 1.0); vN = mat3(uView) * aNrm; vCol = aCol; vBar = aBar; }`,
  `#version 300 es
    precision highp float;
    in vec3 vN; in vec3 vCol; in vec3 vBar;
    uniform int uLit; uniform int uWire;
    out vec4 o;
    void main() {
      vec3 n = normalize(vN);
      if (!gl_FrontFacing) n = -n;
      float l = uLit == 1 ? 0.25 + 0.75 * max(n.z, 0.0) : 1.0;
      vec3 c = vCol * l;
      if (!gl_FrontFacing) c *= vec3(0.55, 0.45, 0.45);
      if (uWire == 1) {
        vec3 w = fwidth(vBar); vec3 e = smoothstep(vec3(0.0), w * 1.2, vBar);
        c = mix(vec3(0.9, 0.95, 1.0), c, min(min(e.x, e.y), e.z));
      }
      o = vec4(c, 1.0);
    }`);
  const lines = prog(`#version 300 es
    in vec3 aPos; in vec3 aCol; uniform mat4 uMvp; uniform float uPt; out vec3 vCol;
    void main() { gl_Position = uMvp * vec4(aPos, 1.0); gl_PointSize = uPt; vCol = aCol; }`,
  `#version 300 es
    precision highp float; in vec3 vCol; out vec4 o; void main() { o = vec4(vCol, 1.0); }`);

  const vao = gl.createVertexArray(), lineVao = gl.createVertexArray(), ptVao = gl.createVertexArray();
  const buf = { pos: gl.createBuffer(), nrm: gl.createBuffer(), col: gl.createBuffer(), bar: gl.createBuffer(),
    lpos: gl.createBuffer(), lcol: gl.createBuffer(), ppos: gl.createBuffer(), pcol: gl.createBuffer() };
  const bindAttr = (p, name, b, size) => {
    const loc = gl.getAttribLocation(p, name); if (loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  };
  gl.bindVertexArray(vao);
  bindAttr(surf, 'aPos', buf.pos, 3); bindAttr(surf, 'aNrm', buf.nrm, 3); bindAttr(surf, 'aCol', buf.col, 3); bindAttr(surf, 'aBar', buf.bar, 3);
  gl.bindVertexArray(lineVao); bindAttr(lines, 'aPos', buf.lpos, 3); bindAttr(lines, 'aCol', buf.lcol, 3);
  gl.bindVertexArray(ptVao); bindAttr(lines, 'aPos', buf.ppos, 3); bindAttr(lines, 'aCol', buf.pcol, 3);
  gl.bindVertexArray(null);

  const cam = { yaw: 0.6, pitch: 0.35, dist: 300, target: [0, 0, 0] };
  let counts = { tri: 0, line: 0, pt: 0 }, current = null;

  function build() {
    if (!current) return;
    const { raw, m } = current;
    const mode = document.querySelector('input[name=shade]:checked').value;
    const p = raw.positions, idx = raw.indices, F = raw.faceCount, flags = raw.faceFlags ?? [];
    // face normals (area-weighted, un-normalised) and the faces around each vertex
    const fn = new Float32Array(F * 3), around = Array.from({ length: raw.vertexCount }, () => []);
    for (let f = 0; f < F; f++) {
      const [a, b, c] = [idx[f * 3], idx[f * 3 + 1], idx[f * 3 + 2]];
      const u = [0, 1, 2].map((k) => p[b * 3 + k] - p[a * 3 + k]), v = [0, 1, 2].map((k) => p[c * 3 + k] - p[a * 3 + k]);
      fn[f * 3] = u[1] * v[2] - u[2] * v[1]; fn[f * 3 + 1] = u[2] * v[0] - u[0] * v[2]; fn[f * 3 + 2] = u[0] * v[1] - u[1] * v[0];
      around[a].push(f); around[b].push(f); around[c].push(f);
    }
    const norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const cornerNormal = (f, v) => {
      const s = flags[f] ?? 0;
      if (mode === 'flat' || s === 0) return norm(fn[f * 3], fn[f * 3 + 1], fn[f * 3 + 2]);
      let x = 0, y = 0, z = 0;
      for (const g of around[v]) if ((flags[g] ?? 0) & s) { x += fn[g * 3]; y += fn[g * 3 + 1]; z += fn[g * 3 + 2]; }
      return norm(x, y, z);
    };
    // radius deviation: blue (inside the mean radius) → grey → red (outside), ± the spread
    const c0 = m.center, rMean = (m.radius.min + m.radius.max) / 2, rHalf = Math.max((m.radius.max - m.radius.min) / 2, 1e-9);
    const radiusColour = (v) => {
      const r = Math.hypot(p[v * 3] - c0[0], p[v * 3 + 1] - c0[1], p[v * 3 + 2] - c0[2]);
      const t = Math.max(-1, Math.min(1, (r - rMean) / rHalf));
      return t < 0 ? [0.55 + 0.45 * t * 0.3, 0.6 + 0.25 * t, 0.65 - 0.35 * t] : [0.65 + 0.35 * t, 0.6 - 0.35 * t, 0.55 - 0.4 * t];
    };
    const flagColour = (f) => {
      const s = flags[f] ?? 0; if (!s) return [0.9, 0.3, 0.3];
      const h = (Math.log2(s & -s) * 0.618) % 1;
      return [0.5 + 0.4 * Math.cos(6.283 * h), 0.5 + 0.4 * Math.cos(6.283 * (h + 0.33)), 0.5 + 0.4 * Math.cos(6.283 * (h + 0.67))];
    };
    const pos = new Float32Array(F * 9), nrm = new Float32Array(F * 9), col = new Float32Array(F * 9), bar = new Float32Array(F * 9);
    for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
      const v = idx[f * 3 + j], o = (f * 3 + j) * 3;
      pos.set([p[v * 3], p[v * 3 + 1], p[v * 3 + 2]], o);
      nrm.set(cornerNormal(f, v), o);
      col.set(mode === 'radius' ? radiusColour(v) : mode === 'groups' ? flagColour(f) : [0.72, 0.74, 0.78], o);
      bar.set([j === 0 ? 1 : 0, j === 1 ? 1 : 0, j === 2 ? 1 : 0], o);
    }
    for (const [b, d] of [[buf.pos, pos], [buf.nrm, nrm], [buf.col, col], [buf.bar, bar]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); }
    counts.tri = F * 3;
    $('#legend').textContent = mode === 'radius'
      ? `blue r=${m.radius.min.toFixed(2)} · grey ${rMean.toFixed(2)} · red r=${m.radius.max.toFixed(2)}`
      : mode === 'groups' ? 'one colour per lowest smoothing bit; red = flat (flag 0)' : '';

    // vertex normals as lines (smoothing-group normals, one per distinct corner normal), length ~ edge
    const len = m.edgeLength.mean * 0.6, lp = [], lc = [];
    if ($('#normals').checked) {
      const seen = new Set();
      for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
        const v = idx[f * 3 + j], n = cornerNormal(f, v), key = `${v}:${n.map((x) => x.toFixed(3))}`;
        if (seen.has(key)) continue; seen.add(key);
        lp.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2], p[v * 3] + n[0] * len, p[v * 3 + 1] + n[1] * len, p[v * 3 + 2] + n[2] * len);
        lc.push(0.35, 0.8, 0.45, 0.35, 0.8, 0.45);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.lpos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lp), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.lcol); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lc), gl.STATIC_DRAW);
    counts.line = lp.length / 3;
    const pp = [], pc = [];
    if ($('#verts').checked) for (let v = 0; v < raw.vertexCount; v++) { pp.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); pc.push(1, 0.85, 0.3); }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.ppos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pp), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.pcol); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pc), gl.STATIC_DRAW);
    counts.pt = pp.length / 3;
    draw();
  }

  function matrices() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const cp = Math.cos(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)];
    const f = norm3(sub(cam.target, eye)), s = norm3(cross(f, [0, 1, 0])), u = cross(s, f);
    const viewM = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
    const near = cam.dist * 0.01, far = cam.dist * 10, t = 1 / Math.tan(0.5 * 0.7), a = w / Math.max(h, 1);
    const proj = [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    return { viewM, mvp: mul(proj, viewM) };
  }
  function draw() {
    const { viewM, mvp } = matrices();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.02, 0.024, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    if (!counts.tri) return;
    const mode = document.querySelector('input[name=shade]:checked').value;
    gl.useProgram(surf);
    gl.uniformMatrix4fv(gl.getUniformLocation(surf, 'uMvp'), false, mvp);
    gl.uniformMatrix4fv(gl.getUniformLocation(surf, 'uView'), false, viewM);
    gl.uniform1i(gl.getUniformLocation(surf, 'uLit'), mode === 'smooth' || mode === 'flat' ? 1 : 0);
    gl.uniform1i(gl.getUniformLocation(surf, 'uWire'), $('#wire').checked ? 1 : 0);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, counts.tri);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.useProgram(lines);
    gl.uniformMatrix4fv(gl.getUniformLocation(lines, 'uMvp'), false, mvp);
    gl.uniform1f(gl.getUniformLocation(lines, 'uPt'), 5 * (devicePixelRatio || 1));
    if (counts.line) { gl.bindVertexArray(lineVao); gl.drawArrays(gl.LINES, 0, counts.line); }
    if (counts.pt) { gl.bindVertexArray(ptVao); gl.drawArrays(gl.POINTS, 0, counts.pt); }
    gl.bindVertexArray(null);
  }

  // orbit: drag rotates, wheel zooms, double-click re-frames
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    cam.yaw -= (e.clientX - drag.x) * 0.008; cam.pitch = Math.max(-1.55, Math.min(1.55, cam.pitch + (e.clientY - drag.y) * 0.008));
    drag = { x: e.clientX, y: e.clientY }; draw();
  });
  canvas.addEventListener('pointerup', () => { drag = null; canvas.style.cursor = 'grab'; });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist *= Math.exp(e.deltaY * 0.0015); draw(); }, { passive: false });
  canvas.addEventListener('dblclick', () => frame());
  new ResizeObserver(() => draw()).observe(canvas);
  for (const el of document.querySelectorAll('#viewBar input')) el.addEventListener('change', () => build());

  function frame() {
    if (!current) return;
    const { m } = current;
    cam.target = m.bbox.min.map((v, a) => (v + m.bbox.max[a]) / 2);
    cam.dist = Math.max(...m.bbox.size, 1e-3) * 1.9;
    draw();
  }
  return { setMesh(raw, m) { const fresh = current?.m.name !== m.name; current = { raw, m }; if (fresh) frame(); build(); } };
})();

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm3(a) { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function mul(a, b) { // column-major 4x4
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

await loadScene(qs.get('scene') ?? state.scenes[0]?.name, qs.get('mesh'));
