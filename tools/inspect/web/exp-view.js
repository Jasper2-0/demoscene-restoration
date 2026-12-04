// exp-view.js — the EXP inspector page (exp.html): a production's .exp scenes, mesh by mesh.
//
// MODE:       REPORT — a viewer; it measures through exp-analysis.js and judges nothing.
// OBSERVABLE: the .exp bytes the production ships, parsed by the canonical shared parser
//             (/shared/sunflower/js/exp.js), shown in MODEL space at rest (no tracks applied).
// UNITS:      model units; degrees; radius deviation as a fraction of the mean radius.
//
// Served by tools/inspect/serve.mjs (repo root), which lists the scenes at /_inspect/exp-list.
// URL state: ?prod=&scene=&mesh=&filter=&view=mesh&frame=&cam=1 — linkable from the
// draw-functions panel's "scene › mesh" rows.
//
// SCENE view: every mesh placed by the shared sampleScene(scene, frame) at the scrubbed frame;
// "scene camera" looks through the file's camera with the port's projection. Click a mesh to
// select it (picked against the drawn triangles), double-click a row to frame it; the filter
// dims what it excludes. Play advances 25 EXP frames per second — the file's clock, not a show
// time (each production maps show seconds to frames its own way).
//
// LIMITATIONS: the shading here is a READING of the file's smoothing flags (flag 0 = faceted,
// else faces sharing a bit share a normal), not the production's own normal path; whether an
// executable honours the flags is answered by that production's code and call stream.
import { parseExp } from '/shared/sunflower/js/exp.js';
import { sampleScene, perspectiveMatrix } from '/shared/sunflower/js/scene.js';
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
$('#filter').oninput = (e) => { state.filter = e.target.value; paintRows(); pushView(); syncUrl(); };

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
  $('#frame').max = String(a.frameEnd);
  state.frame = Math.min(state.frame, a.frameEnd); $('#frame').value = state.frame;
  selectMesh(meshName && a.meshes.find((m) => m.name === meshName) ? meshName : a.meshes[0]?.name, { reframe: true });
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
    tr.ondblclick = () => { selectMesh(m.name); view.frameOn(m.name); };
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

function selectMesh(name, { reframe = false } = {}) {
  state.mesh = name;
  for (const tr of $('#rows').children) {
    tr.classList.toggle('sel', tr.dataset.name === name);
    if (tr.dataset.name === name) tr.scrollIntoView({ block: 'nearest' });
  }
  const raw = state.parsed.meshes.find((m) => m.name === name), m = state.analysis.meshes.find((x) => x.name === name);
  if (!raw) return;
  pushView({ reframe: reframe || state.what === 'mesh' });
  paintStats(raw, m);
  syncUrl();
}

// ---------------------------------------------------------------- scene / mesh, frames, play
state.what = qs.get('view') === 'mesh' ? 'mesh' : 'scene';
state.frame = Number(qs.get('frame') ?? 0) || 0;
document.querySelector(`input[name=what][value=${state.what}]`).checked = true;
$('#sceneCam').checked = qs.get('cam') === '1';
function pushView({ reframe = false } = {}) {
  if (!state.parsed) return;
  view.set({ parsed: state.parsed, analysis: state.analysis, selected: state.mesh, what: state.what,
    frame: state.frame, filter: globRe(state.filter) }, { reframe });
  $('#frameLabel').textContent = `frame ${state.frame.toFixed(0)} / ${state.parsed.frameEnd}`;
}
for (const r of document.querySelectorAll('input[name=what]')) r.addEventListener('change', (e) => {
  state.what = e.target.value; pushView({ reframe: true }); syncUrl();
});
$('#frame').addEventListener('input', (e) => { state.frame = Number(e.target.value); pushView(); syncUrl(); });
$('#sceneCam').addEventListener('change', syncUrl);
let playing = null;
function togglePlay() {
  if (playing) { cancelAnimationFrame(playing); playing = null; $('#play').textContent = '▶'; return; }
  if (state.what !== 'scene') { state.what = 'scene'; document.querySelector('input[name=what][value=scene]').checked = true; }
  $('#play').textContent = '❚❚';
  let last = performance.now();
  const step = (now) => {
    // the EXP clock: frames; the managers advance at 25 frames/s unless a production says otherwise
    state.frame = (state.frame + (now - last) / 1000 * 25) % Math.max(1, state.parsed.frameEnd);
    last = now; $('#frame').value = state.frame; pushView();
    playing = requestAnimationFrame(step);
  };
  playing = requestAnimationFrame(step);
}
$('#play').addEventListener('click', togglePlay);
addEventListener('keydown', (e) => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); togglePlay(); } });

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
  if (state.what === 'mesh') u.set('view', 'mesh');
  if (state.frame) u.set('frame', String(Math.round(state.frame)));
  if ($('#sceneCam').checked) u.set('cam', '1');
  history.replaceState(null, '', `?${u}`);
}

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// ---------------------------------------------------------------- the 3-D view
//
// Two subjects, one renderer. SCENE: every mesh placed by sampleScene(scene, frame) — the shared
// sampler the port's ExpSceneRenderer uses — optionally seen through the file's own camera with
// the port's projection (perspectiveMatrix(fov, aspect, 1, 10000)). MESH: the selected mesh alone
// in model space. Vertices are transformed on the CPU into one world-space triangle soup, so a
// click can be picked against the same triangles that were drawn.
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
      float l = uLit == 1 ? 0.25 + 0.75 * abs(n.z) : 1.0;
      vec3 c = vCol * l;
      if (uWire == 1) {
        vec3 w = fwidth(vBar); vec3 e = smoothstep(vec3(0.0), w * 1.2, vBar);
        c = mix(vec3(0.9, 0.95, 1.0) * max(vCol.r, max(vCol.g, vCol.b)) * 1.2, c, min(min(e.x, e.y), e.z));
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
  const counts = { tri: 0, line: 0, pt: 0 };
  let ctx = null;          // { parsed, analysis, selected, filter(re), what, frame }
  let soup = null;         // world-space positions + the mesh name per triangle, for picking
  let sceneCamera = null;  // sampled camera of the current frame
  const cornerCache = new Map();   // mesh name → per-corner model-space normals (smoothing groups / flat)

  const shadeMode = () => document.querySelector('input[name=shade]:checked').value;

  function cornerNormals(raw, flat) {
    const key = `${raw.name}|${flat}`;
    if (cornerCache.has(key)) return cornerCache.get(key);
    const p = raw.positions, idx = raw.indices, F = raw.faceCount, flags = raw.faceFlags ?? [];
    const fn = new Float32Array(F * 3), around = Array.from({ length: raw.vertexCount }, () => []);
    for (let f = 0; f < F; f++) {
      const [a, b, c] = [idx[f * 3], idx[f * 3 + 1], idx[f * 3 + 2]];
      const u = [0, 1, 2].map((k) => p[b * 3 + k] - p[a * 3 + k]), v = [0, 1, 2].map((k) => p[c * 3 + k] - p[a * 3 + k]);
      fn[f * 3] = u[1] * v[2] - u[2] * v[1]; fn[f * 3 + 1] = u[2] * v[0] - u[0] * v[2]; fn[f * 3 + 2] = u[0] * v[1] - u[1] * v[0];
      around[a].push(f); around[b].push(f); around[c].push(f);
    }
    const out = new Float32Array(F * 9);
    for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
      const v = idx[f * 3 + j], s = flags[f] ?? 0;
      let x = fn[f * 3], y = fn[f * 3 + 1], z = fn[f * 3 + 2];
      if (!flat && s !== 0) {
        x = y = z = 0;
        for (const g of around[v]) if ((flags[g] ?? 0) & s) { x += fn[g * 3]; y += fn[g * 3 + 1]; z += fn[g * 3 + 2]; }
      }
      const l = Math.hypot(x, y, z) || 1;
      out.set([x / l, y / l, z / l], (f * 3 + j) * 3);
    }
    cornerCache.set(key, out);
    return out;
  }

  /** The meshes to draw and where: [{ raw, m, M (column-major 4x4 or null) }]. */
  function items() {
    const { parsed, analysis, selected, what, frame } = ctx;
    if (what === 'mesh') {
      const i = parsed.meshes.findIndex((r) => r.name === selected);
      sceneCamera = null;
      return i < 0 ? [] : [{ raw: parsed.meshes[i], m: analysis.meshes[i], M: null }];
    }
    let sampled = null;
    try { sampled = sampleScene(parsed, frame); } catch (e) { console.warn('[exp] sampleScene', e); }
    sceneCamera = sampled?.camera ?? null;
    return parsed.meshes.map((raw, i) => ({ raw, m: analysis.meshes[i], M: sampled ? Array.from(sampled.meshes[i].matrix.m) : null }));
  }

  function build() {
    if (!ctx) return;
    const mode = shadeMode(), list = items(), re = ctx.filter;
    const total = list.reduce((s, it) => s + it.raw.faceCount * 9, 0);
    const pos = new Float32Array(total), nrm = new Float32Array(total), col = new Float32Array(total), bar = new Float32Array(total);
    const triMesh = [];
    const lp = [], lc = [], pp = [], pc = [];
    let o = 0;
    for (const { raw, m, M } of list) {
      const p = raw.positions, idx = raw.indices, F = raw.faceCount, flags = raw.faceFlags ?? [];
      const N = cornerNormals(raw, mode === 'flat');
      const isSel = raw.name === ctx.selected, inFilter = !re || re.test(raw.name);
      const xf = (x, y, z) => (M ? [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]] : [x, y, z]);
      const xn = (x, y, z) => { if (!M) return [x, y, z]; const v = [M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z]; const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      // colour: the mode's own, then the scene's emphasis (selected accent, filtered-out dim)
      const c0 = m.center, rMean = (m.radius.min + m.radius.max) / 2, rHalf = Math.max((m.radius.max - m.radius.min) / 2, 1e-9);
      const base = (f, v) => {
        if (mode === 'radius') {
          const r = Math.hypot(p[v * 3] - c0[0], p[v * 3 + 1] - c0[1], p[v * 3 + 2] - c0[2]);
          const t = Math.max(-1, Math.min(1, (r - rMean) / rHalf));
          return t < 0 ? [0.55 + 0.135 * t, 0.6 + 0.25 * t, 0.65 - 0.35 * t] : [0.65 + 0.35 * t, 0.6 - 0.35 * t, 0.55 - 0.4 * t];
        }
        if (mode === 'groups') {
          const s = flags[f] ?? 0; if (!s) return [0.9, 0.3, 0.3];
          const h = (Math.log2(s & -s) * 0.618) % 1;
          return [0.5 + 0.4 * Math.cos(6.283 * h), 0.5 + 0.4 * Math.cos(6.283 * (h + 0.33)), 0.5 + 0.4 * Math.cos(6.283 * (h + 0.67))];
        }
        return [0.72, 0.74, 0.78];
      };
      const emph = (c) => (ctx.what === 'mesh' ? c : isSel ? [c[0] * 0.35 + 0.35, c[1] * 0.45 + 0.45, c[2] * 0.25 + 0.75]
        : inFilter ? c : c.map((x) => x * 0.28));
      for (let f = 0; f < F; f++) {
        for (let j = 0; j < 3; j++) {
          const v = idx[f * 3 + j], at = o + j * 3;
          pos.set(xf(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]), at);
          const nb = (f * 3 + j) * 3;
          nrm.set(xn(N[nb], N[nb + 1], N[nb + 2]), at);
          col.set(emph(base(f, v)), at);
          bar.set([j === 0 ? 1 : 0, j === 1 ? 1 : 0, j === 2 ? 1 : 0], at);
        }
        triMesh.push(raw.name);
        o += 9;
      }
      const showDetail = ctx.what === 'mesh' || isSel;
      if (showDetail && $('#normals').checked) {
        const len = m.edgeLength.mean * 0.6 * (M ? Math.hypot(M[0], M[1], M[2]) : 1), seen = new Set();
        for (let f = 0; f < F; f++) for (let j = 0; j < 3; j++) {
          const v = idx[f * 3 + j], nb = (f * 3 + j) * 3, key = `${v}:${N[nb].toFixed(3)},${N[nb + 1].toFixed(3)},${N[nb + 2].toFixed(3)}`;
          if (seen.has(key)) continue; seen.add(key);
          const a = xf(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]), n = xn(N[nb], N[nb + 1], N[nb + 2]);
          lp.push(...a, a[0] + n[0] * len, a[1] + n[1] * len, a[2] + n[2] * len); lc.push(0.35, 0.8, 0.45, 0.35, 0.8, 0.45);
        }
      }
      if (showDetail && $('#verts').checked) for (let v = 0; v < raw.vertexCount; v++) { pp.push(...xf(p[v * 3], p[v * 3 + 1], p[v * 3 + 2])); pc.push(1, 0.85, 0.3); }
    }
    for (const [b, d] of [[buf.pos, pos], [buf.nrm, nrm], [buf.col, col], [buf.bar, bar],
      [buf.lpos, new Float32Array(lp)], [buf.lcol, new Float32Array(lc)], [buf.ppos, new Float32Array(pp)], [buf.pcol, new Float32Array(pc)]]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    }
    counts.tri = total / 3; counts.line = lp.length / 3; counts.pt = pp.length / 3;
    soup = { pos, triMesh };
    const sel = ctx.analysis.meshes.find((x) => x.name === ctx.selected);
    $('#legend').textContent = mode === 'radius' && sel
      ? `per mesh: blue = its min radius · red = its max (${ctx.selected}: ${sel.radius.min.toFixed(2)} … ${sel.radius.max.toFixed(2)})`
      : mode === 'groups' ? 'one colour per lowest smoothing bit; red = flat (flag 0)' : '';
    draw();
  }

  function matrices() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const a = w / Math.max(h, 1);
    if (ctx?.what === 'scene' && $('#sceneCam').checked && sceneCamera) {
      // the port's own projection and view (exp-renderer.js render())
      const proj = Array.from(perspectiveMatrix(sceneCamera.fov, a, 1, 10000).m);
      const viewM = Array.from(sceneCamera.viewMatrix.m);
      return { viewM, proj, mvp: mul(proj, viewM) };
    }
    const cp = Math.cos(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)];
    const f = norm3(sub(cam.target, eye)), s = norm3(cross(f, [0, 1, 0])), u = cross(s, f);
    const viewM = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
    const near = cam.dist * 0.005, far = cam.dist * 20, t = 1 / Math.tan(0.5 * 0.7);
    const proj = [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    return { viewM, proj, mvp: mul(proj, viewM) };
  }
  function draw() {
    const { viewM, mvp } = matrices();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.02, 0.024, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    if (!counts.tri) return;
    const mode = shadeMode();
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

  /** The nearest drawn triangle under a canvas point → its mesh name (Möller–Trumbore). */
  function pick(clientX, clientY) {
    if (!soup) return null;
    const r = canvas.getBoundingClientRect();
    const nx = ((clientX - r.left) / r.width) * 2 - 1, ny = 1 - ((clientY - r.top) / r.height) * 2;
    const inv = invert4(matrices().mvp);
    if (!inv) return null;
    const un = (z) => { const v = [0, 1, 2, 3].map((i) => inv[i] * nx + inv[4 + i] * ny + inv[8 + i] * z + inv[12 + i]); return [v[0] / v[3], v[1] / v[3], v[2] / v[3]]; };
    const o = un(-1), d = sub(un(1), o);
    const P = soup.pos;
    let best = Infinity, hit = null;
    for (let t = 0; t < soup.triMesh.length; t++) {
      const b = t * 9, a = [P[b], P[b + 1], P[b + 2]];
      const e1 = [P[b + 3] - a[0], P[b + 4] - a[1], P[b + 5] - a[2]], e2 = [P[b + 6] - a[0], P[b + 7] - a[1], P[b + 8] - a[2]];
      const pv = cross(d, e2), det = dot(e1, pv);
      if (Math.abs(det) < 1e-12) continue;
      const tv = sub(o, a), u = dot(tv, pv) / det; if (u < 0 || u > 1) continue;
      const qv = cross(tv, e1), v = dot(d, qv) / det; if (v < 0 || u + v > 1) continue;
      const s = dot(e2, qv) / det;
      if (s > 0 && s < best) { best = s; hit = soup.triMesh[t]; }
    }
    return hit;
  }

  // orbit: drag rotates (and leaves the scene camera), wheel zooms, click picks, double-click frames
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 3 && $('#sceneCam').checked) { $('#sceneCam').checked = false; }
    cam.yaw -= dx * 0.008; cam.pitch = Math.max(-1.55, Math.min(1.55, cam.pitch + dy * 0.008));
    drag.x = e.clientX; drag.y = e.clientY; draw();
  });
  canvas.addEventListener('pointerup', (e) => {
    const click = drag && drag.moved <= 3;
    drag = null; canvas.style.cursor = 'grab';
    if (click && ctx?.what === 'scene') { const name = pick(e.clientX, e.clientY); if (name) onPick(name); }
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist *= Math.exp(e.deltaY * 0.0015); draw(); }, { passive: false });
  canvas.addEventListener('dblclick', () => frameOn(ctx?.what === 'scene' ? null : ctx?.selected));
  new ResizeObserver(() => draw()).observe(canvas);
  for (const el of document.querySelectorAll('#viewBar input')) el.addEventListener('change', () => build());
  $('#sceneCam').addEventListener('change', () => draw());

  /** Frame the orbit on a mesh (by name) or on everything drawn. */
  function frameOn(name) {
    if (!soup) return;
    const P = soup.pos, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let t = 0; t < soup.triMesh.length; t++) {
      if (name && soup.triMesh[t] !== name) continue;
      for (let k = 0; k < 9; k++) { const a = k % 3; min[a] = Math.min(min[a], P[t * 9 + k]); max[a] = Math.max(max[a], P[t * 9 + k]); }
    }
    if (!Number.isFinite(min[0])) return;
    cam.target = min.map((v, a) => (v + max[a]) / 2);
    cam.dist = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2], 1e-3) * 1.6;
    draw();
  }
  let onPick = () => {};
  return {
    set(next, { reframe = false } = {}) { ctx = next; build(); if (reframe) frameOn(ctx.what === 'mesh' ? ctx.selected : null); },
    rebuild: () => build(),
    frameOn, onPick: (fn) => { onPick = fn; },
  };
})();

function invert4(m) {
  const inv = new Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
  const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  return Math.abs(det) < 1e-30 ? null : inv.map((x) => x / det);
}

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm3(a) { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function mul(a, b) { // column-major 4x4
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

view.onPick((name) => selectMesh(name));
await loadScene(qs.get('scene') ?? state.scenes[0]?.name, qs.get('mesh'));
