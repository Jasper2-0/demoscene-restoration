// geometry.js — Noir3D::GeometryManager's procedural generators that the show reaches.
//
// Source: work/re/specs/effects-b.md §1.6 (grid generator FUN_00581f00, reached through
// FUN_005a4330 -> FUN_0059b530). Float32 per operation in the listing's order (math.js).
// The toroid and plane generators (§1.7) are NOT READ and not here.
import { f } from './math.js';
import { TriangleList } from './mesh.js';
import { Model } from './scene.js';

// FUN_00581f00(name, xsegs, ysegs, width, height, texcoords) — positions in rows (y outer),
// z = 0; texcoords i/xsegs, j/ysegs; two triangles per cell. No normals, no tangents.
// EVIDENCE: wunderbar.engine [PROVEN]
export function makeGrid(name, xsegs, ysegs, width, height, texcoords = true) {
  const nx = xsegs + 1; const ny = ysegs + 1;
  const s = new TriangleList(name, nx * ny, xsegs * ysegs * 2);
  const P = new Float32Array(3 * nx * ny);
  const x0 = f(f(-width) * 0.5);                 // fld width ; fchs ; fmul [0x7b17ac]
  const y0 = f(height * 0.5);
  let k = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      P[3 * k] = f(f(f(i * width) / xsegs) + x0);          // fild i ; fmul width ; fidiv xsegs ; fadd x0
      P[3 * k + 1] = f(y0 - f(f(j * height) / ysegs));     // fild j ; fmul height ; fidiv ysegs ; fsubr y0
      P[3 * k + 2] = 0;
      k++;
    }
  }
  s.positions = P;
  if (texcoords) {
    const UV = new Float32Array(2 * nx * ny);
    k = 0;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        UV[2 * k] = f(f(i * 1.0) / xsegs);                 // fild i ; fmul [0x7b130c] ; fidiv xsegs
        UV[2 * k + 1] = f(f(j * 1.0) / ysegs);
        k++;
      }
    }
    s.uvs = UV;
  }
  const I = new Uint16Array(6 * xsegs * ysegs);
  k = 0;
  for (let j = 0; j < ysegs; j++) {
    for (let i = 0; i < xsegs; i++) {
      const a = j * nx + i; const b = (j + 1) * nx + i;
      I[k++] = a; I[k++] = b; I[k++] = b + 1;
      I[k++] = a; I[k++] = b + 1; I[k++] = a + 1;
    }
  }
  s.indices = I;
  return s;
}

// FUN_005a4330(name, xsegs, ysegs, width, height) on a node -> FUN_0059b530: the grid with
// texcoords, the surface's vtbl +0x2c (normals, then tangents from the UVs), and a model
// node named "Grid" added to `parent`.
export function addGrid(parent, name, xsegs, ysegs, width, height) {
  const s = makeGrid(name, xsegs, ysegs, width, height, true);
  s.prepare();
  return parent.add(new Model('Grid', s));
}
