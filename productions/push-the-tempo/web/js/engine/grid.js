// grid.js — Scene::CreateGrid (FUN_00565050) as the Spikes effect uses it
// (xsegs 5, ysegs 5, width 2500, height 2500). Recovered from ptt.unpacked.exe; the
// algorithm and VAs are in work/re/mesh.md §7, the check is work/verify/mesh-vs-oracle.mjs.
//
// FUN_00565050 logs "Creating grid, xsegs: …", builds the surface with
// FUN_00563360(out, xsegs, ysegs, width, height, texcoords = 1), then calls the surface's
// vtable +0x30 — TriangleList::prepare FUN_005acf10, the same step a loaded mesh gets.
//
// FUN_00563360: a TriangleList (FUN_00561f80 -> ctor FUN_005acd70) with
//   vertexCount = xsegs·ysegs, triangleCount = (xsegs−1)(ysegs−1)·2, stream flags 0x87
//   (indices | positions | normals | texcoord layer 0; 7 without texcoords).
//   "segs" are therefore VERTEX counts per side, not segment counts.
//   positions are default-constructed (Vector3 ctor FUN_00521110 zeroes all three), then
//   for j < ysegs, i < xsegs, vertex n = j·xsegs + i:
//     x = (i·width)/xsegs + (−width·0.5)      0x56348e: fild i; fmul width; fidiv xsegs; fadd [−w·0.5]
//     y = height·0.5 − (j·height)/ysegs       0x5634bb: fild j; fmul height; fidiv ysegs; fsubr [h·0.5]
//     z = 0 (from the constructor);  normal = (0, 0, 1)   (push 0x3f800000, 0, 0 -> 51a0c0)
//     (−width·0.5: 0x563431 fld width; fchs; fmul [0x6ea580 = 0.5]; h·0.5 likewise)
//   texcoords (when asked): u = (i + i)/xsegs, v = (j + j)/ysegs   (fild; fadd st,st; fidiv)
//   indices per cell (j < ysegs−1, i < xsegs−1), a = j·xsegs + i:
//     a, a + xsegs, a + xsegs + 1,   a, a + xsegs + 1, a + 1
// prepare: normals and texcoords exist, so only the tangents are generated
// (FUN_005ad280, mesh.js computeTangents; no texIndices). No unweld at upload.
import { computeTangents, DECL_MESH, STRIDE_FLOATS } from './mesh.js';

const f = Math.fround;

// EVIDENCE: push-the-tempo.engine-generators [PROVEN]
export function buildGrid(xsegs, ysegs, width, height) {
  if (!(Number.isInteger(xsegs) && Number.isInteger(ysegs) && xsegs > 1 && ysegs > 1)) throw new Error('grid: xsegs and ysegs are integer vertex counts > 1');
  const W = f(width); const H = f(height);
  const n = xsegs * ysegs;
  const P = new Float32Array(3 * n); const N = new Float32Array(3 * n); const UV = new Float32Array(2 * n);
  const x0 = f(f(-W) * f(0.5)); const y0 = f(H * f(0.5));
  for (let j = 0; j < ysegs; j++) {
    for (let i = 0; i < xsegs; i++) {
      const k = j * xsegs + i;
      P[3 * k] = f(f(f(i * W) / xsegs) + x0);
      P[3 * k + 1] = f(y0 - f(f(j * H) / ysegs));
      N[3 * k + 2] = 1;
      UV[2 * k] = f((i + i) / xsegs);
      UV[2 * k + 1] = f((j + j) / ysegs);
    }
  }
  const I = new Uint16Array((xsegs - 1) * (ysegs - 1) * 6);
  let o = 0;
  for (let j = 0; j < ysegs - 1; j++) {
    for (let i = 0; i < xsegs - 1; i++) {
      const a = j * xsegs + i;
      I[o++] = a; I[o++] = a + xsegs; I[o++] = a + xsegs + 1;
      I[o++] = a; I[o++] = a + xsegs + 1; I[o++] = a + 1;
    }
  }
  const { T } = computeTangents(P, UV, I, I, n);
  const vertices = new Float32Array(n * STRIDE_FLOATS);
  for (let k = 0; k < n; k++) {
    const v = k * STRIDE_FLOATS;
    vertices.set(P.subarray(3 * k, 3 * k + 3), v);
    vertices.set(N.subarray(3 * k, 3 * k + 3), v + 3);
    vertices.set(T.subarray(3 * k, 3 * k + 3), v + 6);
    vertices.set(UV.subarray(2 * k, 2 * k + 2), v + 9);
  }
  return { vertices, strideFloats: STRIDE_FLOATS, indices: I, vertexCount: n, unknown: new Uint8Array(vertices.length), decl: DECL_MESH, positions: P };
}
