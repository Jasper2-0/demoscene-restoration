// refine.js — REMASTER ONLY (`?remaster`, mgl.meshDetail > 1): a finer mesh of the SAME shape.
//
// The original's procedural meshes (the wave field 0x411e10, the cylinders 0x40f070 / 0x40f570)
// are computed exactly as before, at the original's density; this module only fills in between
// their vertices. Decided 2026-12-04 by the maintainer, against the alternative of sampling the
// height maps finer: that showed data the original stepped over — new bumps, moved silhouettes,
// the late cylinder's per-triangle shading turned into fine hatching, parts 7–9% brighter at
// 1920x1440 — which is a different picture, not the same one finer.
//
// SPLINE. Catmull-Rom, tensor product over (row, column): it passes through every coarse vertex
// (at t = 0 the weights are 0,1,0,0), so each original vertex is still a vertex, exactly. A
// missing neighbour past an open edge is extrapolated LINEARLY (2·P0 − P1), so a straight run
// stays straight; a periodic direction (around a cylinder) wraps.
//
// Never called at detail 1 — the effects keep their original code path there, and remaster-inert
// holds it bit for bit.

/** Catmull-Rom weights for P[-1], P[0], P[1], P[2] at t in [0, 1]. */
export function catmullRomWeights(t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * (-t3 + 2 * t2 - t),
    0.5 * (3 * t3 - 5 * t2 + 2),
    0.5 * (-3 * t3 + 4 * t2 + t),
    0.5 * (t3 - t2),
  ];
}

/**
 * Refine a grid of `components`-wide vectors.
 *   get(row, col, component)  reads the coarse grid (0 ≤ row < rows, 0 ≤ col < cols)
 *   set(row, col, component, value)  optional: also writes each fine value through a callback
 * Returns { fineRows, fineCols, data } — `data` is the fine grid, row-major, `components` wide.
 * The fine grid has (rows−1)·k+1 rows and, for open columns, (cols−1)·k+1 columns; for periodic
 * columns (`periodicCols`), cols·k columns (the caller writes any duplicated seam itself).
 *
 * PERFORMANCE (2026-12-04, bench-remaster.mjs): the first version evaluated a 16-tap closure per
 * fine sample per component, recursing through the edge rules — ~5 ms of a 1920 opening frame.
 * Now the edge rules are tabulated once into an extended coarse grid E (one `get` per coarse
 * value) and the column pass Σ_j wc[j]·E is cached per (coarse row, fine column). The terms are
 * the same and are added in the same order, so every value is bit-identical to the old version
 * (checked against frames rendered before the change: 0 channels differ).
 */
export function refineGrid({ rows, cols, components, k, periodicCols = false, get, set = null }) {
  const fineRows = (rows - 1) * k + 1;
  const fineCols = periodicCols ? cols * k : (cols - 1) * k + 1;
  const C = components;
  // coarse sample with the edge rule: periodic wrap, or linear extrapolation past an open edge
  const at = (r, c, comp) => {
    if (periodicCols) c = ((c % cols) + cols) % cols;
    else if (c < 0) return 2 * at(r, 0, comp) - at(r, 1, comp);
    else if (c >= cols) return 2 * at(r, cols - 1, comp) - at(r, cols - 2, comp);
    if (r < 0) return 2 * get(0, c, comp) - get(1, c, comp);
    if (r >= rows) return 2 * get(rows - 1, c, comp) - get(rows - 2, c, comp);
    return get(r, c, comp);
  };
  // E: rows −1 … rows, cols −1 … cols+1 (the taps reach c0−1 … c0+2 with c0 ≤ span−1)
  const ER = rows + 2, EC = cols + 3;
  const E = new Float64Array(ER * EC * C);
  for (let r = -1; r <= rows; r++) for (let c = -1; c <= cols + 1; c++) for (let comp = 0; comp < C; comp++)
    E[((r + 1) * EC + (c + 1)) * C + comp] = at(r, c, comp);
  const e = (r, c, comp) => E[((r + 1) * EC + (c + 1)) * C + comp];

  const span = periodicCols ? cols : cols - 1;
  const colC0 = new Int32Array(fineCols), colTc = new Float64Array(fineCols), colW = new Array(fineCols);
  for (let fc = 0; fc < fineCols; fc++) {
    const c0 = Math.min(Math.floor(fc / k), span - 1);
    colC0[fc] = c0; colTc[fc] = fc / k - c0; colW[fc] = catmullRomWeights(colTc[fc]);
  }
  // column pass for every extended coarse row: P[r][fc][comp] = Σ_{j, wc[j]≠0} wc[j]·E(r, c0−1+j)
  const P = new Float64Array(ER * fineCols * C);
  for (let r = -1; r <= rows; r++) for (let fc = 0; fc < fineCols; fc++) {
    const wc = colW[fc], c0 = colC0[fc];
    for (let comp = 0; comp < C; comp++) {
      let row = 0;
      for (let j = 0; j < 4; j++) if (wc[j] !== 0) row += wc[j] * e(r, c0 - 1 + j, comp);
      P[((r + 1) * fineCols + fc) * C + comp] = row;
    }
  }
  const data = new Float64Array(fineRows * fineCols * C);
  for (let fr = 0; fr < fineRows; fr++) {
    const r0 = Math.min(Math.floor(fr / k), rows - 2), tr = fr / k - r0;
    const wr = catmullRomWeights(tr);
    for (let fc = 0; fc < fineCols; fc++) {
      const c0 = colC0[fc], tc = colTc[fc];
      for (let comp = 0; comp < C; comp++) {
        let v;
        // exactly the coarse value on a coarse vertex — no rounding drift from the weights
        if (tr === 0 && tc === 0) v = e(r0, c0, comp);
        else {
          v = 0;
          for (let i = 0; i < 4; i++) if (wr[i] !== 0) v += wr[i] * P[((r0 - 1 + i + 1) * fineCols + fc) * C + comp];
        }
        data[(fr * fineCols + fc) * C + comp] = v;
        if (set) set(fr, fc, comp, v);
      }
    }
  }
  return { fineRows, fineCols, data };
}

/**
 * Refine a cylinder's positions (layout: `lengthSegments` rings of radialSegments+1 vertices, the
 * last a duplicated seam) into the layout of buildEnergiaHardcodedCylinder({ detail: k }).
 */
export function refineCylinderPositions(coarse, lengthSegments, radialSegments, k, out) {
  const stride = radialSegments + 1;
  const fineRadial = radialSegments * k, fineStride = fineRadial + 1;
  const { fineRows: rowsOut, data } = refineGrid({
    rows: lengthSegments, cols: radialSegments, components: 3, k, periodicCols: true,
    get: (r, c, comp) => coarse[(r * stride + c) * 3 + comp],
  });
  for (let r = 0; r < rowsOut; r++) out.set(data.subarray(r * fineRadial * 3, (r + 1) * fineRadial * 3), r * fineStride * 3);
  // the seam: the fine ring's last vertex repeats its first, as the coarse one does
  const fineRows = (lengthSegments - 1) * k + 1;
  for (let r = 0; r < fineRows; r++) for (let comp = 0; comp < 3; comp++)
    out[(r * fineStride + fineRadial) * 3 + comp] = out[(r * fineStride) * 3 + comp];
  return out;
}

// ---- IMMEDIATE BLOCKS (REMASTER ONLY). The refined meshes are 9× the original's vertices, and
// submitting them one glVertex-style call at a time was most of their CPU cost
// (bench-remaster.mjs, 2026-12-04). MiniGL's vertex3 only COPIES the current state beside the
// position into its immediate buffer — matrices are uniforms applied at end() — so writing that
// same record directly is the same submission, value for value. The record layout is PROBED from
// MiniGL itself (never hard-coded), and the authentic paths never use this.

const layouts = new WeakMap();
/** Offsets of position / uv0 / uv1 / colour / normal in one immediate record, and its stride. */
export function immediateLayout(mgl) {
  let L = layouts.get(mgl);
  if (L) return L;
  const save = { uv0: [...mgl.curUV[0]], uv1: [...mgl.curUV[1]], color: [...mgl.curColor], normal: [...mgl.curNormal],
    mode: mgl.immMode, count: mgl.immCount };
  mgl.begin(mgl.TRIANGLES);
  mgl.curUV[0][0] = 101; mgl.curUV[0][1] = 102; mgl.curUV[1][0] = 103; mgl.curUV[1][1] = 104;
  mgl.curColor[0] = 105; mgl.curColor[1] = 106; mgl.curColor[2] = 107; mgl.curColor[3] = 108;
  mgl.curNormal[0] = 109; mgl.curNormal[1] = 110; mgl.curNormal[2] = 111;
  mgl.vertex3(97, 98, 99); mgl.vertex3(201, 202, 203);
  const d = mgl.immData, find = (x) => Array.prototype.indexOf.call(d.subarray(0, 64), x);
  L = { pos: find(97), uv0: find(101), uv1: find(103), color: find(105), normal: find(109), stride: find(201) };
  mgl.curUV[0].splice(0, 2, ...save.uv0); mgl.curUV[1].splice(0, 2, ...save.uv1);
  for (let i = 0; i < 4; i++) mgl.curColor[i] = save.color[i];
  for (let i = 0; i < 3; i++) mgl.curNormal[i] = save.normal[i];
  mgl.immMode = save.mode; mgl.immCount = save.count;
  if (Object.values(L).some((x) => x < 0) || find(98) !== L.pos + 1 || find(108) !== L.color + 3)
    throw new Error('refine.js: MiniGL immediate record layout not recognised');
  layouts.set(mgl, L);
  return L;
}

/** Submit `count` prebuilt records (immediateLayout) as one begin(mode) … end() batch. */
export function submitImmediate(mgl, mode, block, first, count) {
  const S = immediateLayout(mgl).stride;
  mgl.begin(mode);
  mgl.immData.set(block.subarray(first * S, (first + count) * S));
  mgl.immCount = count;
  mgl.end();
}
