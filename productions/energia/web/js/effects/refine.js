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
 *   set(row, col, component, value)  writes the fine grid
 * The fine grid has (rows−1)·k+1 rows and, for open columns, (cols−1)·k+1 columns; for periodic
 * columns (`periodicCols`), cols·k columns (the caller writes any duplicated seam itself).
 */
export function refineGrid({ rows, cols, components, k, periodicCols = false, get, set }) {
  const fineRows = (rows - 1) * k + 1;
  const fineCols = periodicCols ? cols * k : (cols - 1) * k + 1;
  // coarse sample with the edge rule: periodic wrap, or linear extrapolation past an open edge
  const at = (r, c, comp) => {
    if (periodicCols) c = ((c % cols) + cols) % cols;
    else if (c < 0) return 2 * at(r, 0, comp) - at(r, 1, comp);
    else if (c >= cols) return 2 * at(r, cols - 1, comp) - at(r, cols - 2, comp);
    if (r < 0) return 2 * get(0, c, comp) - get(1, c, comp);
    if (r >= rows) return 2 * get(rows - 1, c, comp) - get(rows - 2, c, comp);
    return get(r, c, comp);
  };
  for (let fr = 0; fr < fineRows; fr++) {
    const r0 = Math.min(Math.floor(fr / k), rows - 2), tr = fr / k - r0;
    const wr = catmullRomWeights(tr);
    for (let fc = 0; fc < fineCols; fc++) {
      const span = periodicCols ? cols : cols - 1;
      const c0 = Math.min(Math.floor(fc / k), span - 1), tc = fc / k - c0;
      const wc = catmullRomWeights(tc);
      for (let comp = 0; comp < components; comp++) {
        // exactly the coarse value on a coarse vertex — no rounding drift from the weights
        if (tr === 0 && tc === 0) { set(fr, fc, comp, at(r0, c0, comp)); continue; }
        let v = 0;
        for (let i = 0; i < 4; i++) {
          if (wr[i] === 0) continue;
          let row = 0;
          for (let j = 0; j < 4; j++) if (wc[j] !== 0) row += wc[j] * at(r0 - 1 + i, c0 - 1 + j, comp);
          v += wr[i] * row;
        }
        set(fr, fc, comp, v);
      }
    }
  }
  return { fineRows, fineCols };
}

/**
 * Refine a cylinder's positions (layout: `lengthSegments` rings of radialSegments+1 vertices, the
 * last a duplicated seam) into the layout of buildEnergiaHardcodedCylinder({ detail: k }).
 */
export function refineCylinderPositions(coarse, lengthSegments, radialSegments, k, out) {
  const stride = radialSegments + 1;
  const fineRadial = radialSegments * k, fineStride = fineRadial + 1;
  refineGrid({
    rows: lengthSegments, cols: radialSegments, components: 3, k, periodicCols: true,
    get: (r, c, comp) => coarse[(r * stride + c) * 3 + comp],
    set: (r, c, comp, v) => { out[(r * fineStride + c) * 3 + comp] = v; },
  });
  // the seam: the fine ring's last vertex repeats its first, as the coarse one does
  const fineRows = (lengthSegments - 1) * k + 1;
  for (let r = 0; r < fineRows; r++) for (let comp = 0; comp < 3; comp++)
    out[(r * fineStride + fineRadial) * 3 + comp] = out[(r * fineStride) * 3 + comp];
  return out;
}
