// facets.js — point at a layer and see where its polygons would show at remaster size.
//
// REPORT, interactive. A CHOICE AID for the remaster, not evidence: nothing here is
// compared with the original, and nothing reads it but the person at the inspector.
//
// WHAT IT DRAWS. Over the "ours" frame, every edge shared by two smooth-shaded triangles,
// coloured by its SAGITTA — the gap between that straight edge and the arc it stands for:
//
//     s = (L / 2) · tan(θ / 4)        L = edge length on screen, θ = angle between the faces
//
// scaled to the chosen TARGET width. Because every port here builds its projection from a
// ratio (see each production's present.js), on-screen lengths scale linearly with the
// drawing buffer, so measuring at 640x480 and multiplying by target/640 is exact — and the
// demo iframe never needs ?remaster, which would move the inspector's scores.
//
//   green  s < 0.5 px      invisible
//   amber  0.5 ≤ s < 1     borderline
//   red    s ≥ 1 px        a visible corner — a candidate for tessellation
//
// SILHOUETTE edges (one face toward the camera, one away) draw thick: that is the OUTLINE
// error. INTERIOR edges of smooth geometry draw thin: fixed-function lighting and sphere-map
// texgen are evaluated per VERTEX, so a large facet interpolates them linearly — the SHADING
// error.
//
// SMOOTH OR CREASE comes from the geometry's own normals: an edge counts only when both faces
// supply the same normal at each end. Split normals are a crease (a box corner) and are not
// faceting. FLAT-shaded draws are faceted by design and skipped. Draws without normals are
// measured on the outline only and say so.
//
// POINTING, BY NAME. The panel lists every function that drew through MiniGL in this frame,
// in draw order, named as the code names it (e.g. DustTunnelEffect.render ·
// effects/dust-tunnel.js:80) with its draw and triangle counts. Hover a name to outline what
// it drew; click to pin it, which also paints ITS facet edges (only its own, so the frame is
// not buried) and its numbers. Clicking the frame pins the topmost function under the cursor.
// Soloing a layer in "layers here" narrows the list to that layer's functions.
//
// MUTE. Each row has a checkbox; unchecking it skips that function's draw calls — and nothing
// else: its blend, texture, matrix and clear calls still run, so what remains is what the other
// functions draw over it. Muted by name, so it holds while stepping; a banner says the frame is
// then not the full composite. Turning "facets" off unmutes everything. Raw WebGL draws that
// bypass MiniGL (energia's opening cylinder) are hooked too, so every row's mute is real.

// Works for any port whose page imports ./js/shared/minigl.js (energia, wonder).
//
// D3D8 PORTS (sonnet, 2026-12-04): a page without MiniGL but with ./js/minid3d8.js gets the
// panel's NAMING and MUTE, not its measurement — every DrawPrimitiveUP/DrawIndexedPrimitiveUP is
// a row, named by the mesh it submits when the page publishes its objects (window.__sonnetObjects:
// any object reachable from there with `verts` and `name` is a mesh), so a row reads
// "obj 5 Landscape › tree.leaves". The facet edges and outlines need MiniGL's matrices and are not
// drawn for these rows. Others get a disabled toggle and a reason.

const IMM = 14, NORMAL_AT = 11;

export function installFacets({ demo, $, rerender, onToggle = () => {} }) {
  const ui = {
    on: $('#facetsOn'), target: $('#facetsTarget'), canvas: $('#ovFacets'),
    block: $('#facetBlock'), list: $('#facetList'), pick: $('#facetPick'),
  };
  if (Object.values(ui).some((el) => !el)) {
    console.warn('[facets] panel elements missing (stale index.html?) — panel disabled');
    return { repaint() {}, enabled: false };
  }
  const st = { installed: false, enabled: false, muted: new Set(), edges: [], sites: new Map(), selected: null, bufW: 640, bufH: 480, error: null };

  const k = () => Number(ui.target.value) / st.bufW;

  // ---------------------------------------------------------------- the hook (iframe realm)
  async function install() {
    if (st.installed) return true;
    const win = demo.contentWindow;
    let MiniGL = null, MiniD3D8 = null;
    try {
      // A Function built in the IFRAME'S realm, so import() goes through the iframe's module
      // map and returns the SAME instance the demo draws through. The URL must be absolute:
      // a Function body has no script referrer, and a relative specifier resolved against
      // the inspector page instead (measured: .../tools/inspect/web/js/shared/minigl.js).
      const url = new URL('./js/shared/minigl.js', win.location.href).href;
      ({ MiniGL } = await new win.Function('u', 'return import(u)')(url));
    } catch (e) {
      try {
        const d3dUrl = new URL('./js/minid3d8.js', win.location.href).href;
        ({ MiniD3D8 } = await new win.Function('u', 'return import(u)')(d3dUrl));
        if (!MiniD3D8) throw new Error('no MiniD3D8 export');
      } catch (e2) {
        st.error = `this port draws through neither ./js/shared/minigl.js nor ./js/minid3d8.js (${e.message})`;
        return false;
      }
    }
    const P = MiniGL ? MiniGL.prototype : {};
    // EXP SCENES BY OBJECT. Every EXP draw comes from one line of the shared scene renderer, so
    // by call site a whole scene is one row. Wrapping its render() (when the port vendors it)
    // names the scene being drawn, and maps each mesh's position array to the mesh's own name,
    // so a row is "kurwa.exp › Sphere01" — the object a person means.
    const meshNames = new WeakMap();
    // The scene's FILE name: the parser does not keep it on the scene, so it comes from the
    // page's published scene map (window.__<port>Scenes: Map name -> { scene, renderer }).
    const sceneName = (renderer) => {
      for (const k of Object.keys(win)) {
        if (!/^__\w*Scenes$/.test(k) || !(win[k] instanceof win.Map)) continue;
        for (const [name, v] of win[k]) if (v?.renderer === renderer) return name;
      }
      return 'exp scene';
    };
    try {
      const expUrl = new URL('./js/shared/exp-renderer.js', win.location.href).href;
      const { ExpSceneRenderer } = await new win.Function('u', 'return import(u)')(expUrl);
      const R = ExpSceneRenderer?.prototype;
      if (R?.render) {
        const render = R.render;
        R.render = function facetExpRender() {
          const outer = st.scene;
          st.scene = this.scene?.source ?? sceneName(this);
          this.geometries?.forEach((g, i) => {
            if (g?.positions && !meshNames.has(g.positions)) meshNames.set(g.positions, this.scene.meshes[i]?.name ?? `mesh ${i}`);
          });
          try { return render.apply(this, arguments); } finally { st.scene = outer; }
        };
      }
    } catch { /* no vendored EXP renderer: rows stay by call site */ }
    // THE DRAW FUNCTION, as the code names it: the first stack frame outside MiniGL and this
    // file, e.g. "DustTunnelEffect.render" at effects/dust-tunnel.js:80. Chrome prints a
    // frame as "at Name (url:line:col)" or, for an anonymous function, "at url:line:col".
    // An arrow callback (exp-renderer's per-mesh loop) is "(anonymous)": it takes the name of
    // the nearest NAMED frame above it. A shared renderer (js/shared/) also says which effect
    // called it — "via EnergiaSceneEffect.render" — since that is what a person points at.
    const site = () => {
      const frames = (new Error().stack || '').split('\n').slice(2)
        .filter((l) => /\/js\//.test(l) && !/minigl\.js|minid3d8\.js|facets\.js/.test(l))
        // harness taps (`__drawTap`, `__renderTap` in sonnet's main.js) wrap the draw they
        // attribute and are never the call site a person points at. Matched on the RAW
        // frame: V8 prints them as "MiniD3D8.__drawTap [as DrawPrimitiveUP]", which the
        // name regex below does not parse.
        .filter((l) => !/__\w*Tap\b/.test(l))
        .map((l) => {
          const m = l.match(/\/js\/([^?:)]+):(\d+)/), n = l.match(/^\s*at (?:async )?([^\s(]+) \(/);
          return { file: m ? m[1] : '?', line: m ? m[2] : '?', name: n ? n[1].replace(/^Object\./, '') : null };
        });
      if (!frames.length) return { fn: '(unknown)', where: 'unknown', via: null };
      const top = frames[0];
      const fn = top.name ?? `${frames.find((f) => f.name)?.name ?? '(anonymous)'} ›λ`;
      const caller = /^shared\//.test(top.file) ? frames.find((f) => !/^shared\//.test(f.file) && f.name) : null;
      return { fn, where: `${top.file}:${top.line}`, via: caller ? caller.name : null };
    };
    // A quad's split diagonal is not an edge of the original's geometry: GL_QUADS hands the
    // driver a quad, and how it is cut is the driver's business. Counting it paired every
    // non-planar streak quad of late-overlay with itself (measured: 357 px "outline" error).
    const triList = (mode, n, g) => {
      const out = []; out.diag = [];
      if (mode === g.TRIANGLES) for (let i = 0; i + 2 < n; i += 3) out.push(i, i + 1, i + 2);
      else if (mode === g.QUADS) for (let i = 0; i + 3 < n; i += 4) { out.push(i, i + 1, i + 2, i, i + 2, i + 3); out.diag.push([i, i + 2]); }
      else if (mode === g.TRIANGLE_STRIP) for (let i = 0; i + 2 < n; i++) out.push(...(i & 1 ? [i + 1, i, i + 2] : [i, i + 1, i + 2]));
      else if (mode === g.QUAD_STRIP) for (let i = 0; i + 3 < n; i += 2) { out.push(i, i + 1, i + 3, i, i + 3, i + 2); out.diag.push([i, i + 3]); }
      return out;
    };
    // Every draw is ATTRIBUTED (its row exists, so it can be muted) whatever its mode; only
    // triangles and lines carry geometry for the outline and the facet measurement.
    // Returns the row id, so the caller can decide whether to let the draw through.
    const record = (gl, positions, normals, tris) => {
      // One normal for the whole draw means glNormal was never varied — it says nothing
      // about smoothness, so the draw is measured as having no normals.
      if (normals && normals.length > 3) {
        let varied = false;
        for (let i = 3; i < normals.length && !varied; i += 3)
          varied = normals[i] !== normals[0] || normals[i + 1] !== normals[1] || normals[i + 2] !== normals[2];
        if (!varied) normals = null;
      }
      let { fn, where, via } = site();
      if (st.scene) {   // inside an EXP scene render: name the object, not the loop line
        const mesh = positions ? meshNames.get(positions) : null;
        // Numbered copies (Box238…Box256) are one object kind: one row, with a count.
        const base = mesh ? mesh.replace(/[\s_.-]*\d+$/, '') || mesh : null;
        fn = `${st.scene} › ${base ? (base !== mesh ? `${base}*` : mesh) : (tris?.lines ? 'normal lines' : 'mesh')}`;
        if (mesh) (st.meshSeen ??= new Map()).set(fn, (st.meshSeen.get(fn) ?? new Set()).add(mesh));
        via = null;
      }
      const id = `${fn} · ${where}${via ? ` · ${via}` : ''}`;
      let s = st.sites.get(id);
      if (!s) st.sites.set(id, s = { id, fn, where, via, order: st.sites.size, draws: 0, tris: 0, segs: 0, other: 0,
        flat: 0, noNormals: true, creases: 0, folds: 0, sil: [], inner: [], wire: [] });
      s.draws++;
      if (!positions || !tris) { s.other++; return id; }   // points, raw buffer draws: attributed only
      if (tris.lines) { s.segs += tris.lines.length / 2; project(gl, positions, null, tris.lines, s, true); return id; }
      if (!tris.length) { s.other++; return id; }
      s.tris += tris.length / 3;
      if (normals) s.noNormals = false;
      if (gl.flatShade) s.flat++;
      measure(gl, positions, gl.flatShade ? null : normals, tris, s, gl.flatShade);
      return id;
    };
    // MUTE: the draw call is skipped, NOTHING ELSE. Every state change the function makes
    // (blend, textures, matrices, the clear before it) still happens, so what remains is exactly
    // what the other functions draw on top of it.
    const muted = (id) => st.enabled && st.muted.has(id);
    let inMiniGL = 0;   // raw gl.draw* issued by MiniGL itself is already attributed above
    // D3D8: mesh names from the page's published objects, rebuilt per render (cheap: a few
    // hundred meshes), so a mesh created by a later scene build is named too.
    let d3dMeshes = new WeakMap();
    const indexMeshes = () => {
      d3dMeshes = new WeakMap();
      const objs = win.__sonnetObjects;
      if (!Array.isArray(objs)) return;
      const seen = new Set();
      const walk = (v, owner, depth) => {
        if (!v || typeof v !== 'object' || seen.has(v) || depth > 4 || ArrayBuffer.isView(v)) return;
        seen.add(v);
        if (ArrayBuffer.isView(v.verts) && typeof v.name === 'string') d3dMeshes.set(v.verts, `${owner} › ${v.name || 'mesh'}`);
        for (const k of Object.keys(v)) walk(v[k], owner, depth + 1);
      };
      objs.forEach((o, i) => { if (o) walk(o, `obj ${i} ${o.constructor?.name ?? ''}`.trim(), 0); });
    };
    // ONE FRAME'S ROWS, not one render() call's. sonnet's render() is cold: it replays the
    // script and re-renders a 48-frame flare burst before the captured frame, so counting
    // every draw in the call reported "94×" for a mesh drawn twice (measured 2026-12-04, the
    // beach). Present() closes a frame: keep the rows of the LAST presented one.
    let d3dLastFrame = null;
    if (MiniD3D8) {
      const DP = MiniD3D8.prototype;
      const present = DP.Present;
      if (present) DP.Present = function facetPresent(...args) {
        if (st.enabled) { d3dLastFrame = st.sites; st.sites = new Map(); }
        return present.apply(this, args);
      };
      for (const [name, vertsAt] of [['DrawPrimitiveUP', 2], ['DrawIndexedPrimitiveUP', 6]]) {
        const orig = DP[name];
        if (!orig) continue;
        DP[name] = function facetD3D(...args) {
          let id = null;
          if (st.enabled) try {
            const mesh = d3dMeshes.get(args[vertsAt]);
            if (mesh) {
              const { where } = site();
              id = `${mesh} · ${where}`;
              let s2 = st.sites.get(id);
              if (!s2) st.sites.set(id, s2 = { id, fn: mesh, where, via: null, order: st.sites.size, draws: 0, tris: 0, segs: 0, other: 0,
                flat: 0, noNormals: true, creases: 0, folds: 0, sil: [], inner: [], wire: [] });
              s2.draws++; s2.other++;
            } else id = record(null, null, null, null);
          } catch (e) { console.warn('[facets]', e); }
          if (id && muted(id)) return 0;
          inMiniGL++;
          try { return orig.apply(this, args); } finally { inMiniGL--; }
        };
      }
    }
    const end = P.end;
    if (end) P.end = function facetEnd() {
      let id = null;
      if (st.enabled) try {
        const n = this.immCount;
        let tris = triList(this.immMode, n, this);
        if (this.immMode === this.LINES) { tris = []; tris.lines = []; for (let i = 0; i + 1 < n; i += 2) tris.lines.push(i, i + 1); }
        if (n > 0) {
          const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
          for (let v = 0; v < n; v++) for (let c = 0; c < 3; c++) {
            pos[v * 3 + c] = this.immData[v * IMM + c]; nor[v * 3 + c] = this.immData[v * IMM + NORMAL_AT + c];
          }
          id = record(this, pos, nor, (tris.length || tris.lines?.length) ? tris : null);
        }
      } catch (e) { console.warn('[facets]', e); }
      if (id && muted(id)) this.immCount = 0;   // end() returns at once on an empty batch
      inMiniGL++;
      try { return end.apply(this, arguments); } finally { inMiniGL--; }
    };
    const wrap = (name, attribute) => {
      const orig = P[name];
      if (!orig) return;
      P[name] = function facetWrapped(...args) {
        let id = null;
        if (st.enabled) try { id = attribute(this, ...args); } catch (e) { console.warn('[facets]', e); }
        if (id && muted(id)) return undefined;
        inMiniGL++;
        try { return orig.apply(this, args); } finally { inMiniGL--; }
      };
    };
    wrap('drawElements', (g, positions, uvs, indices, colors = null, normals = null, mode = null) =>
      record(g, positions, normals, (mode === null || mode === g.gl.TRIANGLES) ? indices : null));
    wrap('drawArraysTri', (g, positions) => record(g, positions, null, triList(g.TRIANGLES, positions.length / 3, g)));
    wrap('drawArraysLines', (g, positions) => {
      const t = []; t.lines = []; for (let i = 0; i + 1 < positions.length / 3; i += 2) t.lines.push(i, i + 1);
      return record(g, positions, null, t);
    });
    wrap('drawMesh', (g) => record(g, null, null, null));
    // RAW WebGL draws that bypass MiniGL (energia's opening cylinder: hardcoded-cylinder.js:243
    // calls mgl.gl.drawElements on its own buffers). Without this its row would not exist and
    // its mute would silently do nothing. Attributed, never outlined (the vertices live in a
    // GPU buffer the hook cannot read).
    const GLP = win.WebGL2RenderingContext?.prototype;
    for (const name of ['drawElements', 'drawArrays']) {
      const orig = GLP?.[name];
      if (!orig) continue;
      GLP[name] = function facetRaw(...args) {
        if (inMiniGL || !st.enabled) return orig.apply(this, args);
        let id = null;
        try { id = record(null, null, null, null); } catch (e) { console.warn('[facets]', e); }
        if (id && muted(id)) return undefined;
        return orig.apply(this, args);
      };
    }
    // Every render starts a fresh frame of edges and repaints after — so stepping, scrubbing
    // and layer solo/toggle all keep the overlay true without touching the inspector's flow.
    const d = win.__demo, render = d.render.bind(d);
    d.render = async (args) => {
      st.edges = []; st.sites = new Map(); st.meshSeen = new Map();
      if (MiniD3D8) { indexMeshes(); d3dLastFrame = null; }
      const out = await render(args);
      if (MiniD3D8 && d3dLastFrame) st.sites = d3dLastFrame;
      const cvs = win.document.querySelector('canvas');
      st.bufW = cvs.width; st.bufH = cvs.height;
      if (st.enabled) paint();
      return out;
    };
    st.installed = true;
    return true;
  }

  // ---------------------------------------------------------------- the measurement
  // Screen-space outline of what one draw put on screen, kept per function for the highlight.
  const WIRE_CAP = 60000;   // floats per function (10k triangles); enough to show the shape
  function project(gl, positions, normals, segs, s) {
    const W = gl.gl.drawingBufferWidth, H = gl.gl.drawingBufferHeight;
    const mv = gl.matrices[gl.MODELVIEW].m, pr = gl.matrices[gl.PROJECTION].m;
    const xy = (v) => {
      const x = positions[v * 3], y = positions[v * 3 + 1], z = positions[v * 3 + 2];
      const ex = mv[0] * x + mv[4] * y + mv[8] * z + mv[12], ey = mv[1] * x + mv[5] * y + mv[9] * z + mv[13];
      const ez = mv[2] * x + mv[6] * y + mv[10] * z + mv[14], ew = mv[3] * x + mv[7] * y + mv[11] * z + mv[15];
      const cx = pr[0] * ex + pr[4] * ey + pr[8] * ez + pr[12] * ew, cy = pr[1] * ex + pr[5] * ey + pr[9] * ez + pr[13] * ew;
      const cz = pr[2] * ex + pr[6] * ey + pr[10] * ez + pr[14] * ew, cw = pr[3] * ex + pr[7] * ey + pr[11] * ez + pr[15] * ew;
      return cw > 1e-6 && cz >= -cw && cz <= cw ? [(cx / cw * 0.5 + 0.5) * W, (cy / cw * 0.5 + 0.5) * H] : null;
    };
    for (let i = 0; i + 1 < segs.length && s.wire.length < WIRE_CAP; i += 2) {
      const a = xy(segs[i]), b = xy(segs[i + 1]);
      if (a && b) s.wire.push(a[0], a[1], b[0], b[1]);
    }
  }

  function measure(gl, positions, normals, tris, s, wireOnly = false) {
    const W = gl.gl.drawingBufferWidth, H = gl.gl.drawingBufferHeight;
    const mv = gl.matrices[gl.MODELVIEW].m, pr = gl.matrices[gl.PROJECTION].m;
    const nv = positions.length / 3;
    const eye = new Float64Array(nv * 3), scr = new Float64Array(nv * 2), ok = new Uint8Array(nv);
    for (let v = 0; v < nv; v++) {
      const x = positions[v * 3], y = positions[v * 3 + 1], z = positions[v * 3 + 2];
      const ex = mv[0] * x + mv[4] * y + mv[8] * z + mv[12], ey = mv[1] * x + mv[5] * y + mv[9] * z + mv[13];
      const ez = mv[2] * x + mv[6] * y + mv[10] * z + mv[14], ew = mv[3] * x + mv[7] * y + mv[11] * z + mv[15];
      eye[v * 3] = ex; eye[v * 3 + 1] = ey; eye[v * 3 + 2] = ez;
      const cx = pr[0] * ex + pr[4] * ey + pr[8] * ez + pr[12] * ew;
      const cy = pr[1] * ex + pr[5] * ey + pr[9] * ez + pr[13] * ew;
      const cz = pr[2] * ex + pr[6] * ey + pr[10] * ez + pr[14] * ew;
      const cw = pr[3] * ex + pr[7] * ey + pr[11] * ez + pr[15] * ew;
      // Inside the near/far planes only. A vertex just past the eye projects with a tiny w
      // to a screen position thousands of pixels away (measured: 52291 px "sagittas" on
      // exp-renderer meshes the camera flies through); GL clips such a triangle, so do we.
      if (cw > 1e-6 && cz >= -cw && cz <= cw) { ok[v] = 1; scr[v * 2] = (cx / cw * 0.5 + 0.5) * W; scr[v * 2 + 1] = (cy / cw * 0.5 + 0.5) * H; }
    }
    const diag = new Set((tris.diag ?? []).map(([p, q]) => {
      const kp = key(p), kq = key(q); return kp < kq ? `${kp}|${kq}` : `${kq}|${kp}`;
    }));
    function edgeKey(p, q) { const kp = key(p), kq = key(q); return kp < kq ? `${kp}|${kq}` : `${kq}|${kp}`; }
    function key(v) { return `${Math.round(positions[v * 3] * 1e4)},${Math.round(positions[v * 3 + 1] * 1e4)},${Math.round(positions[v * 3 + 2] * 1e4)}`; }

    const faces = [], edges = new Map();
    for (let t = 0; t + 2 < tris.length; t += 3) {
      const a = tris[t], b = tris[t + 1], c = tris[t + 2];
      if (!ok[a] || !ok[b] || !ok[c]) continue;
      const xs = [scr[a * 2], scr[b * 2], scr[c * 2]], ys = [scr[a * 2 + 1], scr[b * 2 + 1], scr[c * 2 + 1]];
      if (Math.max(...xs) < 0 || Math.min(...xs) > W || Math.max(...ys) < 0 || Math.min(...ys) > H) continue;
      const ux = eye[b * 3] - eye[a * 3], uy = eye[b * 3 + 1] - eye[a * 3 + 1], uz = eye[b * 3 + 2] - eye[a * 3 + 2];
      const wx = eye[c * 3] - eye[a * 3], wy = eye[c * 3 + 1] - eye[a * 3 + 1], wz = eye[c * 3 + 2] - eye[a * 3 + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const nl = Math.hypot(nx, ny, nz); if (!(nl > 0)) continue;
      nx /= nl; ny /= nl; nz /= nl;
      const area2 = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0]);
      const f = faces.length; faces.push({ n: [nx, ny, nz], front: area2 > 0, area: nl / 2 });
      if (s.wire.length < WIRE_CAP) for (const [p, q] of [[a, b], [b, c], [c, a]])
        if (!diag.has(edgeKey(p, q))) s.wire.push(scr[p * 2], scr[p * 2 + 1], scr[q * 2], scr[q * 2 + 1]);
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const kp = key(p), kq = key(q), kk = kp < kq ? `${kp}|${kq}` : `${kq}|${kp}`;
        let e = edges.get(kk); if (!e) edges.set(kk, e = { ends: [], faces: [] });
        e.faces.push(f); e.ends.push([p, q]);
      }
    }
    if (wireOnly) return;   // FLAT shaded: faceted by design — outlined, not measured
    const nAt = (v) => [normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]];
    const same = (u, v) => Math.abs(u[0] - v[0]) < 1e-4 && Math.abs(u[1] - v[1]) < 1e-4 && Math.abs(u[2] - v[2]) < 1e-4;
    for (const [kk, e] of edges) {
      if (e.faces.length !== 2 || diag.has(kk)) continue;
      if (normals) {
        const [p0, q0] = e.ends[0], [p1, q1] = e.ends[1];
        const flip = key(p1) !== key(p0);
        if (!(same(nAt(p0), nAt(flip ? q1 : p1)) && same(nAt(q0), nAt(flip ? p1 : q1)))) { s.creases++; continue; }
      }
      const [f0, f1] = e.faces.map((i) => faces[i]);
      const dot = Math.max(-1, Math.min(1, f0.n[0] * f1.n[0] + f0.n[1] * f1.n[1] + f0.n[2] * f1.n[2]));
      const theta = Math.acos(dot);
      if (!(theta > 1e-4)) continue;
      // Beyond 60 degrees between neighbours the chord-vs-arc model stops describing a curve:
      // it is a fold or a box corner with averaged normals (measured: a 36-vertex box scored
      // 259 px). Rounding those off is not tessellation, so they are counted, not ranked.
      if (theta > Math.PI / 3) { s.folds++; continue; }
      const [p, q] = e.ends[0];
      if (!(visibleLength(scr[p * 2], scr[p * 2 + 1], scr[q * 2], scr[q * 2 + 1], W, H) > 0)) continue;
      // THE CHORD IS THE FACES' WIDTH ACROSS THE EDGE, not the edge's length. Faceting is the
      // turn from one face to the next, so the arc runs ACROSS the edge: a cone or cylinder
      // has long straight edges and narrow faces (measured: the 1188-vertex burst fan scored
      // 80 px by edge length). Width = 2·area / |edge|, in eye space, then to pixels at the
      // edge's depth — unforeshortened, so a silhouette (faces edge-on) is not measured away.
      const ex = eye[q * 3] - eye[p * 3], ey = eye[q * 3 + 1] - eye[p * 3 + 1], ez = eye[q * 3 + 2] - eye[p * 3 + 2];
      const len = Math.hypot(ex, ey, ez); if (!(len > 0)) continue;
      const width = (f0.area + f1.area) / len;                     // mean of 2·area/len over both faces
      const mz = (eye[p * 3 + 2] + eye[q * 3 + 2]) / 2;
      const mw = pr[11] * mz + pr[15];                              // clip w at the edge midpoint
      if (!(mw > 1e-6)) continue;
      const pxPerUnit = (W / 2) * Math.abs(pr[0]) / mw;
      const sag = width * pxPerUnit * theta / 8;                    // chord·θ/8, θ ≤ 60° here
      const sil = f0.front !== f1.front;
      (sil ? s.sil : s.inner).push(sag);
      st.edges.push({ id: s.id, sil, sag, x0: scr[p * 2], y0: scr[p * 2 + 1], x1: scr[q * 2], y1: scr[q * 2 + 1] });
    }
  }

  // Liang–Barsky: length of segment (x0,y0)-(x1,y1) inside [0,W]x[0,H].
  function visibleLength(x0, y0, x1, y1, W, H) {
    const dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, x0], [dx, W - x0], [-dy, y0], [dy, H - y0]]) {
      if (p === 0) { if (q < 0) return 0; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return 0; if (r > t0) t0 = r; } else { if (r < t0) return 0; if (r < t1) t1 = r; }
    }
    return Math.hypot(dx, dy) * (t1 - t0);
  }

  // ---------------------------------------------------------------- the overlay
  const colourOf = (px) => (px >= 1 ? '#e5483b' : px >= 0.5 ? '#e0a52c' : '#3fae5a');
  function geometry() {
    const win = demo.contentWindow, cvs = win.document.querySelector('canvas');
    const f = demo.getBoundingClientRect(), r = cvs.getBoundingClientRect(), b = ui.canvas.getBoundingClientRect();
    const px = r.width / cvs.width, py = r.height / cvs.height;
    // drawing-buffer px (GL, y up) -> overlay css px
    return { b, map: (X, Y) => [f.x + r.x + X * px - b.x, f.y + r.y + (cvs.height - Y) * py - b.y] };
  }
  function paint() {
    const { b, map } = geometry();
    const dpr = window.devicePixelRatio || 1;
    ui.canvas.width = Math.round(b.width * dpr); ui.canvas.height = Math.round(b.height * dpr);
    const g = ui.canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, b.width, b.height);
    if (!st.enabled) return;
    const show = st.hover ?? st.selected;
    const site = show && st.sites.get(show);
    if (site) {
      // What this function drew, outlined.
      g.globalAlpha = 0.45; g.strokeStyle = '#4fd1ff'; g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i + 3 < site.wire.length; i += 4) {
        const [ax, ay] = map(site.wire[i], site.wire[i + 1]), [bx, by] = map(site.wire[i + 2], site.wire[i + 3]);
        g.moveTo(ax, ay); g.lineTo(bx, by);
      }
      g.stroke();
      // And where its polygons would show at the target size, worst on top.
      const scale = k();
      for (const e of st.edges.filter((x) => x.id === show).sort((x, y) => x.sag - y.sag)) {
        const px = e.sag * scale;
        if (px < 0.5) continue;
        g.globalAlpha = e.sil ? 0.95 : 0.7; g.strokeStyle = colourOf(px); g.lineWidth = e.sil ? 2.2 : 1.2;
        const [ax, ay] = map(e.x0, e.y0), [bx, by] = map(e.x1, e.y1);
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      }
    }
    g.globalAlpha = 1;
    if (!st.hover) paintList();
  }

  // ---------------------------------------------------------------- the side panel
  const q = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  const levels = (px) => { let n = 0; while (px / 4 ** n >= 0.5 && n < 6) n++; return n; };
  function summary(s) {
    const scale = k();
    const silMax = q(s.sil, 1) * scale, silP95 = q(s.sil, 0.95) * scale;
    const innerMax = q(s.inner, 1) * scale, innerP95 = q(s.inner, 0.95) * scale;
    return { ...s, silMax, silP95, innerMax, innerP95, levels: levels(Math.max(silP95, innerP95)) };
  }
  // "scene.exp › Mesh*" rows open that mesh in the EXP inspector (exp.html), filtered to the
  // row's object kind — the same pointing gesture, one level down: from the draw to the data.
  const prodOf = new URLSearchParams(location.search).get('prod') ?? '';
  function expLink(fn) {
    const m = /^(.+\.exp) › (.+)$/i.exec(fn);
    if (!m || m[2] === 'normal lines' || m[2] === 'mesh') return '';
    const first = [...(st.meshSeen?.get(fn) ?? [])].sort()[0] ?? m[2];
    const q = new URLSearchParams({ prod: prodOf, scene: m[1], mesh: first, filter: m[2] });
    return ` <a class="expLink" href="exp.html?${q}" target="_blank" title="open ${m[2]} in the EXP inspector">exp ↗</a>`;
  }

  function paintList() {
    // Every draw function live in this frame, in the order it drew. The swatch is its worst
    // facet error at the target size; grey when it has nothing to measure.
    const rows = [...st.sites.values()].sort((a, b) => a.order - b.order).map(summary);
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    ui.list.innerHTML = rows.map((s) => {
      const measured = s.sil.length || s.inner.length;
      const worst = Math.max(s.silMax, s.innerMax);
      const n = st.meshSeen?.get(s.fn)?.size;
      const what = (n > 1 ? `${n} meshes · ` : '')
        + (s.tris ? `${Math.round(s.tris)} tris` : s.segs ? `${s.segs} lines` : 'buffer/points, no outline');
      const off = st.muted.has(s.id);
      const tag = s.tris && s.flat === s.draws ? 'flat' : measured ? `${worst.toFixed(1)}px` : '—';
      return `<div class="facetRow${st.selected === s.id ? ' sel' : ''}${off ? ' muted' : ''}" data-id="${esc(s.id)}" title="${esc(s.id)}">`
        + `<input type="checkbox" class="mute" ${off ? '' : 'checked'} title="uncheck to mute this function's draw calls">`
        + `<i class="sw" style="background:${measured ? colourOf(worst) : '#555'}"></i>`
        + `<span class="nm"><b>${esc(s.fn)}</b>${s.via ? ` <span class="dim">via</span> ${esc(s.via)}` : ''} <span class="dim">${esc(s.where)}</span></span>`
        + `<span class="dim">${s.draws}× · ${what}</span>${expLink(s.fn)}`
        + `<span class="v">${tag}</span></div>`;
    }).join('') || '<div class="dim">nothing drawn here</div>';
    // A frame with something muted is NOT the frame the sweep scores: say so where it is seen.
    const mutedHere = rows.filter((s) => st.muted.has(s.id)).length;
    if (st.muted.size) ui.list.insertAdjacentHTML('afterbegin',
      `<div class="muteNote">${st.muted.size} function(s) muted${mutedHere < st.muted.size ? ` (${mutedHere} drawing here)` : ''}`
      + ` — this frame is not the full composite; scores and "measure" read it as shown.`
      + ` <button type="button" class="unmuteAll">unmute all</button></div>`);
    const sel = st.selected && st.sites.get(st.selected);
    if (!sel) { ui.pick.innerHTML = '<span class="dim">hover a function to outline what it drew · click to pin it</span>'; return; }
    if (!(sel.sil.length || sel.inner.length)) {
      ui.pick.innerHTML = `<b>${esc(sel.fn)}</b> <span class="dim">${esc(sel.where)}</span><br>${sel.draws} draw(s) · `
        + (sel.tris ? `${Math.round(sel.tris)} triangles` : `${sel.segs} line segments`)
        + `<br>${sel.tris && sel.flat === sel.draws ? 'FLAT shaded — faceted by design' : sel.tris ? 'no smooth shared edges (billboards, creases or folds only)' : 'lines: not geometry for tessellation'}`
        + (sel.creases || sel.folds ? `<br>${sel.creases} crease and ${sel.folds} fold (>60°) edge(s)` : '');
      return;
    }
    const s = summary(sel);
    ui.pick.innerHTML = `<b>${esc(s.fn)}</b> <span class="dim">${esc(s.where)}</span><br>`
      + `${s.draws} draw(s) · ${Math.round(s.tris)} triangles${s.noNormals ? ' · <i>no normals</i>' : ''}<br>`
      + `outline: max <b>${s.silMax.toFixed(2)}</b> px · p95 ${s.silP95.toFixed(2)} px · ${s.sil.length} edges<br>`
      + `shading: max <b>${s.innerMax.toFixed(2)}</b> px · p95 ${s.innerP95.toFixed(2)} px · ${s.inner.length} edges<br>`
      + `${s.creases} crease and ${s.folds} fold (>60°) edge(s) skipped<br>`
      + `subdivision to keep p95 under 0.5 px: <b>${s.levels}</b> level(s)`
      + `<br><span class="dim">at ${ui.target.value}x${Number(ui.target.value) * 3 / 4} (×${k().toFixed(2)} of this frame)</span>`;
  }

  ui.list.addEventListener('click', async (e) => {
    // The list does not repaint while hovered (paint skips it), so these repaint it themselves.
    if (e.target.closest('.unmuteAll')) { st.muted.clear(); await rerender(); paintList(); return; }
    if (e.target.closest('.expLink')) return;   // a link, not a selection
    const row = e.target.closest('.facetRow'); if (!row) return;
    if (e.target.classList.contains('mute')) {
      // Muted BY NAME, so it stays muted while stepping and scrubbing, until unmuted.
      const id = row.dataset.id;
      if (st.muted.has(id)) st.muted.delete(id); else st.muted.add(id);
      await rerender();
      paintList();
      return;
    }
    st.selected = st.selected === row.dataset.id ? null : row.dataset.id;
    st.hover = null; paint();
  });
  ui.list.addEventListener('mouseover', (e) => {
    const row = e.target.closest('.facetRow');
    const id = row ? row.dataset.id : null;
    if (id !== st.hover) { st.hover = id; paint(); }
  });
  ui.list.addEventListener('mouseleave', () => { st.hover = null; paint(); });
  ui.canvas.addEventListener('click', (e) => {
    if (!st.enabled) return;
    const { b, map } = geometry();
    const x = e.clientX - b.x, y = e.clientY - b.y;
    // The LAST function whose outline passes near the cursor — later draws sit on top.
    let best = null;
    for (const s of [...st.sites.values()].sort((a, b) => a.order - b.order)) {
      for (let i = 0; i + 3 < s.wire.length; i += 4) {
        const [ax, ay] = map(s.wire[i], s.wire[i + 1]), [bx, by] = map(s.wire[i + 2], s.wire[i + 3]);
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
        if (Math.hypot(x - (ax + t * dx), y - (ay + t * dy)) < 4) { best = s.id; break; }
      }
    }
    st.selected = best; st.hover = null;
    paint();
  });
  ui.target.addEventListener('change', paint);
  ui.on.addEventListener('change', async () => {
    st.enabled = ui.on.checked;
    ui.canvas.style.pointerEvents = st.enabled ? 'auto' : 'none';
    ui.block.hidden = !st.enabled;
    onToggle(st.enabled);
    if (st.enabled && !(await install())) {
      ui.on.checked = false; st.enabled = false; ui.block.hidden = false;
      ui.list.innerHTML = `<div class="dim">${st.error}</div>`;
      return;
    }
    if (!st.enabled && st.muted.size) st.muted.clear();   // never leave a page silently muted
    await rerender();   // re-draw THIS sample, under the current layer whitelist (and mutes)
    paint();
  });
  addEventListener('resize', () => st.enabled && paint());
  return { repaint: paint, get enabled() { return st.enabled; } };
}
