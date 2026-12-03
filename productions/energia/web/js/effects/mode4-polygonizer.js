// Mode-4 metaball polygonizer: transcription of Energia_FIXED.exe FUN_00404610
// (field + marching cubes + gradient normals), from the disassembly
// (productions/energia/work/re/disasm.asm). Only the arrays the original hands
// to glVertexPointer / glNormalPointer / glDrawElements are produced here; the
// draws themselves are not.
//
//   0x404610  zero field (0x8000 dwords), 0x4040f0 accumulate, walk 31^3 cells
//             through 8 cell variants, normalise gradients
//   0x4040f0  field accumulation      0x4044d0  per-vertex gradient (normal)
//   0x404d00 / 0x404eb0 / 0x405020 / 0x405190 / 0x4052d0 / 0x405440 / 0x405580 /
//   0x4056c0  cell variants (cube index + subset of edge functions)
//   0x4057f0 .. 0x406a10  edge functions 0..11      0x4043e0  triangle emission
//
// Arrays: positions = [0x4fceb0] (glVertexPointer), normals = [0x44b2e0]
// (glNormalPointer; the trace also passes it as the 3-component texcoord array), indices = [0x4a3140].
//
// Floating point: CRT x87 at 53-bit precision, so register intermediates are
// JS doubles; Math.fround sits exactly where the code FST/FSTPs a float.

import { ENERGIA_MODE4_TRI_TABLE } from './mode4-marching-table.js';

const f32 = Math.fround;
const bitsToF32 = (bits) => new Float32Array(new Uint32Array([bits]).buffer)[0];

// Constants read from the executable's bytes (VA -> raw float32 bits).
const INV_1024 = bitsToF32(0x3a800000);   // [0x4372a0] 1/1024
const R2 = bitsToF32(0x44800000);         // [0x4372a4] 1024 (radius^2)
const CELL = bitsToF32(0x40ed6b5b);       // [0x4372a8] 7.4193549 (= imm stored to [0x44a29c] at 0x404638)
const INV_CELL = bitsToF32(0x3e0a0474);   // [0x4372ac] 0.13478261
const RADIUS = bitsToF32(0x42000000);     // [0x4372b0] 32
const OFFSET = bitsToF32(0x42e60000);     // [0x4372b4] 115 (grid origin -115 = imm 0xc2e60000)
const ISO = bitsToF32(0x3f000000);        // [0x437204] 0.5
const EPS = bitsToF32(0x3727c5ac);        // [0x4372c0] 1e-5
const ONE = bitsToF32(0x3f800000);        // [0x4371e0] 1.0
const ORIGIN = bitsToF32(0xc2e60000);     // -115

// Edge-flag table, 256 dwords at VA 0x43a1e0, read mechanically from
// Energia_FIXED.exe (PE section map, little-endian int32). Do not hand-edit.
const EDGE_TABLE = Object.freeze([
  0x000, 0x109, 0x203, 0x30a, 0x406, 0x50f, 0x605, 0x70c, 0x80c, 0x905, 0xa0f, 0xb06, 0xc0a, 0xd03, 0xe09, 0xf00,
  0x190, 0x099, 0x393, 0x29a, 0x596, 0x49f, 0x795, 0x69c, 0x99c, 0x895, 0xb9f, 0xa96, 0xd9a, 0xc93, 0xf99, 0xe90,
  0x230, 0x339, 0x033, 0x13a, 0x636, 0x73f, 0x435, 0x53c, 0xa3c, 0xb35, 0x83f, 0x936, 0xe3a, 0xf33, 0xc39, 0xd30,
  0x3a0, 0x2a9, 0x1a3, 0x0aa, 0x7a6, 0x6af, 0x5a5, 0x4ac, 0xbac, 0xaa5, 0x9af, 0x8a6, 0xfaa, 0xea3, 0xda9, 0xca0,
  0x460, 0x569, 0x663, 0x76a, 0x066, 0x16f, 0x265, 0x36c, 0xc6c, 0xd65, 0xe6f, 0xf66, 0x86a, 0x963, 0xa69, 0xb60,
  0x5f0, 0x4f9, 0x7f3, 0x6fa, 0x1f6, 0x0ff, 0x3f5, 0x2fc, 0xdfc, 0xcf5, 0xfff, 0xef6, 0x9fa, 0x8f3, 0xbf9, 0xaf0,
  0x650, 0x759, 0x453, 0x55a, 0x256, 0x35f, 0x055, 0x15c, 0xe5c, 0xf55, 0xc5f, 0xd56, 0xa5a, 0xb53, 0x859, 0x950,
  0x7c0, 0x6c9, 0x5c3, 0x4ca, 0x3c6, 0x2cf, 0x1c5, 0x0cc, 0xfcc, 0xec5, 0xdcf, 0xcc6, 0xbca, 0xac3, 0x9c9, 0x8c0,
  0x8c0, 0x9c9, 0xac3, 0xbca, 0xcc6, 0xdcf, 0xec5, 0xfcc, 0x0cc, 0x1c5, 0x2cf, 0x3c6, 0x4ca, 0x5c3, 0x6c9, 0x7c0,
  0x950, 0x859, 0xb53, 0xa5a, 0xd56, 0xc5f, 0xf55, 0xe5c, 0x15c, 0x055, 0x35f, 0x256, 0x55a, 0x453, 0x759, 0x650,
  0xaf0, 0xbf9, 0x8f3, 0x9fa, 0xef6, 0xfff, 0xcf5, 0xdfc, 0x2fc, 0x3f5, 0x0ff, 0x1f6, 0x6fa, 0x7f3, 0x4f9, 0x5f0,
  0xb60, 0xa69, 0x963, 0x86a, 0xf66, 0xe6f, 0xd65, 0xc6c, 0x36c, 0x265, 0x16f, 0x066, 0x76a, 0x663, 0x569, 0x460,
  0xca0, 0xda9, 0xea3, 0xfaa, 0x8a6, 0x9af, 0xaa5, 0xbac, 0x4ac, 0x5a5, 0x6af, 0x7a6, 0x0aa, 0x1a3, 0x2a9, 0x3a0,
  0xd30, 0xc39, 0xf33, 0xe3a, 0x936, 0x83f, 0xb35, 0xa3c, 0x53c, 0x435, 0x73f, 0x636, 0x13a, 0x033, 0x339, 0x230,
  0xe90, 0xf99, 0xc93, 0xd9a, 0xa96, 0xb9f, 0x895, 0x99c, 0x69c, 0x795, 0x49f, 0x596, 0x29a, 0x393, 0x099, 0x190,
  0xf00, 0xe09, 0xd03, 0xc0a, 0xb06, 0xa0f, 0x905, 0x80c, 0x70c, 0x605, 0x50f, 0x406, 0x30a, 0x203, 0x109, 0x000,
]);

// --- process-lifetime globals (the exe's .bss) -------------------------------
const field = new Float32Array(0x8000);            // [0x4faf80] -> malloc(0x20000)

// Edge-slot caches, addressed by the exe's byte VAs so the pointer walk of
// 0x404610 can be transcribed literally.
const SLOT_REGIONS = [
  { base: 0x4fafa8, mem: new Int32Array(0x1f00 / 4) },  // x-edge slices (2 x 0xf80)
  { base: 0x554cf0, mem: new Int32Array(0x1f00 / 4) },  // y-edge slices (2 x 0xf80)
  { base: 0x44a2d8, mem: new Int32Array(0x1000 / 4) },  // z-edge slice
];
function slotRef(addr) {
  for (const r of SLOT_REGIONS) {
    const o = addr - r.base;
    if (o >= 0 && o < r.mem.length * 4) return [r.mem, o >> 2];
  }
  throw new Error(`mode4 polygonizer: slot address 0x${addr.toString(16)} outside modelled caches`);
}
const slotWrite = (addr, v) => { const [m, i] = slotRef(addr); m[i] = v; };
const slotRead = (addr) => { const [m, i] = slotRef(addr); return m[i]; };

// --- 0x4040f0: field accumulation -------------------------------------------
// lo = 0x42c4a1 (floor: _ctrlfp cw [0x442814] = 0x173f, RC down)
// hi = 0x42c3d2 (ceil:  _ctrlfp cw [0x442810] = 0x1b3f, RC up)
function axisRange(c) {
  const t = c + OFFSET;                         // ST0, unrounded
  const tf = f32(t);                            // FST float [local]
  let lo = Math.floor((t - RADIUS) * INV_CELL); // FSUB/FMUL on ST0, floor, FISTP
  const hi0 = Math.ceil((tf + RADIUS) * INV_CELL); // FLD local, ceil, FISTP
  if (lo < 0) lo = 0;
  const hi = hi0 >= 32 ? 31 : hi0;
  return [lo, hi - lo];                         // count excludes hi
}

function accumulateField(particles) {
  for (const particle of particles) {
    const [px, py, pz] = particle.p;
    const [loZ, nZ] = axisRange(pz);
    if (nZ <= 0) continue;
    const [loY, nY] = axisRange(py);
    if (nY <= 0) continue;
    const [loX, nX] = axisRange(px);
    if (nX <= 0) continue;
    let zc = loZ * CELL - OFFSET;               // FILD/FMUL/FSUB, stays in ST
    const yc0 = f32(loY * CELL - OFFSET);       // FSTP float [ESP+0x10]
    const xc0 = f32(loX * CELL - OFFSET);       // FSTP float [ESP+0x14]
    let plane = (loZ * 32 + loY) * 32 + loX;
    for (let iz = 0; iz < nZ; iz += 1) {
      let yc = yc0;
      let row = plane;
      for (let iy = 0; iy < nY; iy += 1) {
        let xc = xc0;
        const dy = py - yc;
        const dz = pz - zc;
        const s = dz * dz + dy * dy;            // 0x404308..0x404314
        let cell = row;
        for (let ix = 0; ix < nX; ix += 1) {
          const dx = px - xc;
          const d2 = dx * dx + s;
          if (d2 <= R2) {                       // FCOM; TEST AH,0x41; JP -> <=
            const w = ONE - d2 * INV_1024;      // FMUL 1/1024; FSUBR 1.0
            field[cell] = f32(w * w + field[cell]);
          }
          cell += 1;
          xc += CELL;                           // register FADD, no store
        }
        row += 32;
        yc += CELL;
      }
      zc += CELL;
      plane += 1024;
    }
  }
}

// --- 0x4044d0: gradient for the vertex just written --------------------------
function gradient(particles, vx, vy, vz) {
  let nx = 0, ny = 0, nz = 0;
  for (const particle of particles) {
    const [px, py, pz] = particle.p;
    const dxf = f32(px - vx);                   // FSTP [0x44a2c4]
    const dyf = f32(py - vy);                   // FSTP [0x44a2c8]
    const dz = pz - vz;
    const dzf = f32(dz);                        // FST  [0x44a2cc] (ST0 kept)
    const d2 = (dz * dzf + dyf * dyf) + dxf * dxf;
    const d2f = f32(d2);                        // FST  [0x44a2b0]
    if (d2 < R2) {                              // FCOMP on unrounded; TEST AH,5 -> <
      const w = f32(ONE - d2f * INV_1024);      // FSTP [0x44a2b0]
      nx = f32((vx - px) * w + nx);
      ny = f32((vy - py) * w + ny);
      nz = f32((vz - pz) * w + nz);
    }
  }
  return [nx, ny, nz];
}

// --- edge functions 0x4057f0..0x406a10 -----------------------------------------
// Corner float offsets / (x,y,z) bits, cube index bit order of 0x404d00.
const CORNER_OFFSET = [0, 1, 33, 32, 1024, 1025, 1057, 1056];
const CORNER_BITS = [
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
];
// [first corner, second corner, axis, interpolation form, slot pointer, slot byte offset]
// form 0: step*t + c (A at the low end); form 1: (1 - t)*step + c (A at the high end).
// Pointers: 0 = [0x4a3134] x bottom, 1 = [0x4a3138] y bottom,
//           2 = [0x4a312c] x top,    3 = [0x4a3130] y top, 4 = [0x4fcea8] z.
const EDGES = [
  [0, 1, 0, 0, 0, 0x00],   // 0x4057f0
  [1, 2, 1, 0, 1, 0x04],   // 0x405950
  [2, 3, 0, 1, 0, 0x7c],   // 0x405af0
  [3, 0, 1, 1, 1, 0x00],   // 0x405c80
  [4, 5, 0, 0, 2, 0x00],   // 0x405de0
  [5, 6, 1, 0, 3, 0x04],   // 0x405f70
  [6, 7, 0, 1, 2, 0x7c],   // 0x406160
  [7, 4, 1, 1, 3, 0x00],   // 0x406350
  [0, 4, 2, 0, 4, 0x00],   // 0x4064d0
  [1, 5, 2, 0, 4, 0x04],   // 0x406640
  [2, 6, 2, 0, 4, 0x84],   // 0x406800
  [3, 7, 2, 0, 4, 0x80],   // 0x406a10
];

// Edge subsets each cell variant tests (in call order).
const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const V404D00 = ALL;
const V404EB0 = [0, 1, 2, 4, 5, 6, 9, 10];
const V405020 = [1, 2, 3, 5, 6, 7, 10, 11];
const V405190 = [1, 2, 5, 6, 10];
const V4052D0 = [4, 5, 6, 7, 8, 9, 10, 11];
const V405440 = [4, 5, 6, 9, 10];
const V405580 = [5, 6, 7, 10, 11];
const V4056C0 = [5, 6, 10];

export function buildEnergiaMode4Polygons(particles) {
  // 0x404610: REP STOSD zero + 0x4040f0
  field.fill(0);
  accumulateField(particles);

  const pos = [];
  const nrm = [];
  const idx = [];
  let vertexCount = 0;                        // [0x44b2d8]
  let g = 0;                                  // [0x44a298] as float index
  let cx = ORIGIN, cy = ORIGIN, cz = ORIGIN;  // [0x44a2b4] [0x44a2b8] [0x44a2bc]
  // [0x4a3134] [0x4a3138] [0x4a312c] [0x4a3130] [0x4fcea8]
  const ptr = [0x4fafa8, 0x554cf0, 0x4fbf28, 0x555c70, 0x44a2d8];
  let cubeIndex = 0;                          // [0x44a2c0]

  const corner = (c, k) => (CORNER_BITS[c][k] ? f32((k === 0 ? cx : k === 1 ? cy : cz) + CELL)
    : (k === 0 ? cx : k === 1 ? cy : cz));

  function edge(e) {
    const [ca, cb, axis, form, slot, slotOff] = EDGES[e];
    const va = field[g + CORNER_OFFSET[ca]];
    const vb = field[g + CORNER_OFFSET[cb]];
    const a = ISO - va;
    const af = f32(a);                        // FST float [ESP]
    let useCorner = -1;
    if (Math.abs(a) < EPS) useCorner = ca;
    else if (Math.abs(ISO - vb) < EPS) useCorner = cb;
    else if (Math.abs(va - vb) < EPS) useCorner = ca;
    const p = [0, 0, 0];
    if (useCorner >= 0) {
      for (let k = 0; k < 3; k += 1) p[k] = corner(useCorner, k);
    } else {
      const t = f32(af / (vb - va));          // FDIVR [ESP+4]; FSTP [0x556bf0]
      for (let k = 0; k < 3; k += 1) p[k] = corner(ca, k);
      const base = axis === 0 ? cx : axis === 1 ? cy : cz;
      p[axis] = form === 0 ? f32(CELL * t + base) : f32((ONE - t) * CELL + base);
    }
    const n = vertexCount;
    pos.push(p[0], p[1], p[2]);
    const gr = gradient(particles, p[0], p[1], p[2]);
    nrm.push(gr[0], gr[1], gr[2]);
    slotWrite(ptr[slot] + slotOff, n);
    vertexCount = n + 1;
  }

  function cell(subset) {
    cubeIndex = 0;
    for (let c = 0; c < 8; c += 1) if (field[g + CORNER_OFFSET[c]] < ISO) cubeIndex |= 1 << c;
    const flags = EDGE_TABLE[cubeIndex];
    if (flags === 0) return;
    for (const e of subset) if (flags & (1 << e)) edge(e);
  }

  // 0x4043e0: slot table local_30, triangle written as (t0, t2, t1).
  function emit() {
    const slotAddr = [
      ptr[0], ptr[1] + 4, ptr[0] + 0x7c, ptr[1],
      ptr[2], ptr[3] + 4, ptr[2] + 0x7c, ptr[3],
      ptr[4], ptr[4] + 4, ptr[4] + 0x84, ptr[4] + 0x80,
    ];
    const tri = ENERGIA_MODE4_TRI_TABLE[cubeIndex];
    for (let k = 0; tri[k] !== -1; k += 3) {
      idx.push(slotRead(slotAddr[tri[k]]), slotRead(slotAddr[tri[k + 2]]), slotRead(slotAddr[tri[k + 1]]));
    }
  }

  const step = (dx, dy) => {
    ptr[0] += dx; ptr[1] += dy; ptr[2] += dx; ptr[3] += dy; ptr[4] += dy;
  };

  // slice z = 0
  cell(V404D00);
  for (let i = 0; i < 30; i += 1) {
    cx = f32(cx + CELL); step(4, 4); g += 1;
    cell(V404EB0);
  }
  for (let j = 0; j < 30; j += 1) {
    cy = f32(cy + CELL); step(4, 8); g += 2; cx = ORIGIN;
    cell(V405020);
    for (let i = 0; i < 30; i += 1) {
      cx = f32(cx + CELL); step(4, 4); g += 1;
      cell(V405190);
    }
  }
  // slices z = 1..30
  let half = 0;
  for (let k = 0; k < 30; k += 1) {
    cz = f32(cz + CELL);
    const top = half * 0xf80;
    half ^= 1;
    const bottom = half * 0xf80;
    ptr[2] = 0x4fafa8 + top; ptr[3] = 0x554cf0 + top;
    ptr[0] = 0x4fafa8 + bottom; ptr[1] = 0x554cf0 + bottom;
    g += 34; cy = ORIGIN; cx = ORIGIN; ptr[4] = 0x44a2d8;
    cell(V4052D0);
    for (let i = 0; i < 30; i += 1) {
      cx = f32(cx + CELL); step(4, 4); g += 1;
      cell(V405440);
    }
    for (let j = 0; j < 30; j += 1) {
      cy = f32(cy + CELL); step(4, 8); g += 2; cx = ORIGIN;
      cell(V405580);
      for (let i = 0; i < 30; i += 1) {
        cx = f32(cx + CELL); step(4, 4); g += 1;
        cell(V4056C0);
        emit();                               // only call site: 0x404a22
      }
    }
  }

  // 0x404ac0: normalise [0x44b2e0]; (y^2 + z^2) + x^2, 1/sqrt in double, no zero guard.
  for (let v = 0; v < vertexCount; v += 1) {
    const x = nrm[3 * v], y = nrm[3 * v + 1], z = nrm[3 * v + 2];
    const inv = ONE / Math.sqrt((y * y + z * z) + x * x);
    nrm[3 * v] = f32(inv * x);
    nrm[3 * v + 1] = f32(inv * y);
    nrm[3 * v + 2] = f32(inv * z);
  }

  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nrm),
    indices: new Uint32Array(idx),
  };
}
