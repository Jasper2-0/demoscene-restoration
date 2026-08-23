#!/usr/bin/env node
// parse-zeu.mjs — structural parser for Zeus .zeu scene files (Nowhere, 2000)
//
// PURPOSE     Parse every .zeu extracted from nowhere.stv and report the scene
//             contents; assert the grammar consumes each chunk and the file
//             exactly, so the layout claims in re/NOTES.md stay checked.
// INVOCATION  node productions/nowhere/work/parse-zeu.mjs [file.zeu ...]
//             (default: all *.zeu under work/unpacked/stv/)
// MODE        CHECK — exit 1 if any file violates the grammar (misaligned
//             chunk end, non-monotonic key times, count/EOF mismatch).
// OBSERVABLE  The file structure as defined by the Zeus.dll loaders (below);
//             values are reported, not interpreted — no spline evaluation.
// UNITS       Key times are integer FRAMES in the file (int32, converted to
//             float by the engine); positions are Max world units; colors are
//             u8 RGB (engine packs 0xFF|r|g|b and clamps each byte to a
//             floor byte DAT_10014f71); UVs are f32.
//
// GRAMMAR — read from Zeus.dll (addresses; see re/NOTES.md):
//   file: u16 version (==1, LoadZeu 0x10006b70), then chunks to EOF.
//   chunk: u16 id, u32 size INCLUDING this 6-byte header (walker 0x10006d00);
//     after a handler's fixed part, child chunks fill the rest of the chunk.
//   string: u8 len, len raw bytes, NO terminator (cFile::ReadString 0x100017f0).
//   splineVec / splineQuat / splineScalar (0x10006380 / 0x10006050 / 0x10006740):
//     u8 flag, u32 nkeys, then per key:
//       i32 time, f32 p1..p5 (TCB tension/continuity/bias/easeTo/easeFrom —
//       naming pending CompDeriv/CompAB reading), value = 3 / 4 / 1 f32.
//   CHK_SCENE  0x1000 (0x10005690): string source, u16 a, u16 b (frame range,
//     stored at scene+0xc/+0x10), then children.
//   CHK_MESH   0x2000 (0x10005750, pass 2): string name, string parent,
//     u16 nverts, u16 npolys,
//     nverts × { f32 x,y,z; u8 r,g,b; f32 u,v }          (23 bytes)
//     npolys × { u16 i0,i1,i2 }   (engine emits per-bucket indices in
//                                  REVERSE order i2,i1,i0 — winding flip)
//     u32 nbuckets, nbuckets × { string material, u32 nvertsInBucket,
//       u32 nfacesInBucket, nfacesInBucket × u32 globalFaceIndex },
//     splineVec pos, splineQuat rot, splineVec scale.
//   CHK_CAMERA 0x3000 (0x10006680, pass 1): name, parent,
//     splineVec pos, splineScalar ROLL, splineScalar FOV — in that order.
//     (Loader 0x10006680 fills camera+0x120/0x124/0x128 in file order;
//     cCamera::Handle @ 0x10004b80 assigns 0x124 -> +0xd4 which CalcMatrix
//     feeds to cMatrix::Roll, and 0x128 -> +0xd0 which it feeds to
//     SetProjection. Confirmed against data: the 0x124 spline is 0.000 in
//     every shipped scene except greets (0.227 rad = 13 deg), while 0x128
//     is 45.000/46.126/54.432/61.281/83.974/87.240 — degrees, Max's
//     default camera FOV being 45. An earlier note had these swapped.)
//   CHK_HELPER 0x4000 (0x100069a0, pass 2): string type ("Target" links to a
//     parent camera via SetTarget), name, parent,
//     splineVec pos, splineQuat rot, splineVec scale.
//   CHK_LIGHT  0x5000 (0x10006ad0, pass 1): name, parent, splineVec pos.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CHUNK_NAMES = { 0x1000: 'SCENE', 0x2000: 'MESH', 0x3000: 'CAMERA', 0x4000: 'HELPER', 0x5000: 'LIGHT' };

class Reader {
  constructor(buf, name) { this.b = buf; this.p = 0; this.name = name; }
  u8() { return this.b[this.p++]; }
  u16() { const v = this.b.readUInt16LE(this.p); this.p += 2; return v; }
  u32() { const v = this.b.readUInt32LE(this.p); this.p += 4; return v; }
  i32() { const v = this.b.readInt32LE(this.p); this.p += 4; return v; }
  f32() { const v = this.b.readFloatLE(this.p); this.p += 4; return v; }
  str() { const n = this.u8(); const s = this.b.toString('latin1', this.p, this.p + n); this.p += n; return s; }
}

function spline(r, valueFloats) {
  const flag = r.u8();
  const n = r.u32();
  const keys = [];
  let prev = -Infinity;
  for (let i = 0; i < n; i++) {
    const time = r.i32();
    const p = [r.f32(), r.f32(), r.f32(), r.f32(), r.f32()];
    const value = Array.from({ length: valueFloats }, () => r.f32());
    if (time < prev) throw new Error(`${r.name}: spline key time ${time} after ${prev} — not monotonic`);
    prev = time;
    keys.push({ time, p, value });
  }
  return { flag, keys };
}

function parseChunks(r, end, depth, out) {
  while (r.p < end) {
    const at = r.p;
    const id = r.u16();
    const size = r.u32();
    const cend = at + size;
    if (cend > end) throw new Error(`${r.name}: chunk 0x${id.toString(16)} at 0x${at.toString(16)} runs past parent end 0x${end.toString(16)}`);
    const kind = CHUNK_NAMES[id];
    if (!kind) throw new Error(`${r.name}: unknown chunk id 0x${id.toString(16)} at 0x${at.toString(16)}`);
    const node = { kind, at, size };
    if (kind === 'SCENE') {
      node.source = r.str();
      node.rangeA = r.u16();
      node.rangeB = r.u16();
    } else if (kind === 'MESH') {
      node.mname = r.str();
      node.parent = r.str();
      const nverts = r.u16(), npolys = r.u16();
      node.nverts = nverts; node.npolys = npolys;
      node.verts = [];
      for (let i = 0; i < nverts; i++) {
        node.verts.push({
          pos: [r.f32(), r.f32(), r.f32()],
          rgb: [r.u8(), r.u8(), r.u8()],
          uv: [r.f32(), r.f32()],
        });
      }
      node.faces = [];
      for (let i = 0; i < npolys; i++) node.faces.push([r.u16(), r.u16(), r.u16()]);
      for (const f of node.faces) for (const ix of f) {
        if (ix >= nverts) throw new Error(`${r.name}/${node.mname}: face index ${ix} >= nverts ${nverts}`);
      }
      const nbuckets = r.u32();
      node.buckets = [];
      for (let i = 0; i < nbuckets; i++) {
        const material = r.str();
        const nf = r.u32(), nv = r.u32();
        const faceIdx = Array.from({ length: nf }, () => r.u32());
        for (const fi of faceIdx) {
          if (fi >= npolys) throw new Error(`${r.name}/${node.mname}: bucket '${material}' face ${fi} >= npolys ${npolys}`);
        }
        node.buckets.push({ material, nv, nf, faceIdx });
      }
      node.pos = spline(r, 3); node.rot = spline(r, 4); node.scale = spline(r, 3);
    } else if (kind === 'CAMERA') {
      node.mname = r.str();
      node.parent = r.str();
      node.pos = spline(r, 3); node.roll = spline(r, 1); node.fov = spline(r, 1);
    } else if (kind === 'HELPER') {
      node.type = r.str();
      node.mname = r.str();
      node.parent = r.str();
      node.pos = spline(r, 3); node.rot = spline(r, 4); node.scale = spline(r, 3);
    } else if (kind === 'LIGHT') {
      node.mname = r.str();
      node.parent = r.str();
      node.pos = spline(r, 3);
    }
    node.children = [];
    parseChunks(r, cend, depth + 1, node.children);
    if (r.p !== cend) throw new Error(`${r.name}: ${kind} chunk at 0x${at.toString(16)} — parser at 0x${r.p.toString(16)}, chunk ends 0x${cend.toString(16)}`);
    out.push(node);
  }
}

function parseZeu(path) {
  const buf = readFileSync(path);
  const r = new Reader(buf, path);
  const version = r.u16();
  if (version !== 1) throw new Error(`${path}: version ${version}, expected 1`);
  const roots = [];
  parseChunks(r, buf.length, 0, roots);
  if (r.p !== buf.length) throw new Error(`${path}: ${buf.length - r.p} trailing bytes`);
  return roots;
}

function describe(node, indent) {
  const pad = '  '.repeat(indent);
  if (node.kind === 'SCENE') {
    console.log(`${pad}SCENE src='${node.source}' range=${node.rangeA}..${node.rangeB}`);
  } else if (node.kind === 'MESH') {
    const mats = node.buckets.map(b => `${b.material}(v${b.nv}/f${b.nf})`).join(' ');
    console.log(`${pad}MESH '${node.mname}'${node.parent ? ` parent='${node.parent}'` : ''} verts=${node.nverts} tris=${node.npolys} buckets=[${mats}] keys pos/rot/scl=${node.pos.keys.length}/${node.rot.keys.length}/${node.scale.keys.length}`);
  } else if (node.kind === 'CAMERA') {
    console.log(`${pad}CAMERA '${node.mname}'${node.parent ? ` parent='${node.parent}'` : ''} keys pos/roll/fov=${node.pos.keys.length}/${node.roll.keys.length}/${node.fov.keys.length} fov0=${node.fov.keys[0]?.value[0].toFixed(3)} roll0=${node.roll.keys[0]?.value[0].toFixed(3)}`);
  } else if (node.kind === 'HELPER') {
    console.log(`${pad}HELPER '${node.mname}' type='${node.type}'${node.parent ? ` parent='${node.parent}'` : ''} keys pos/rot/scl=${node.pos.keys.length}/${node.rot.keys.length}/${node.scale.keys.length}`);
  } else if (node.kind === 'LIGHT') {
    console.log(`${pad}LIGHT '${node.mname}'${node.parent ? ` parent='${node.parent}'` : ''} keys pos=${node.pos.keys.length}`);
  }
  for (const c of node.children) describe(c, indent + 1);
}

let files = process.argv.slice(2);
if (!files.length) {
  const rootDir = join(here, 'unpacked', 'stv');
  const walk = d => readdirSync(d).flatMap(f => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : /\.zeu$/i.test(f) ? [p] : [];
  });
  files = walk(rootDir).sort();
}

let failures = 0;
for (const f of files) {
  try {
    const roots = parseZeu(resolve(f));
    console.log(`== ${relative(process.cwd(), f)} OK`);
    for (const n of roots) describe(n, 1);
  } catch (e) {
    failures++;
    console.error(`== ${relative(process.cwd(), f)} FAIL: ${e.message}`);
  }
}
if (failures) { console.error(`${failures} file(s) failed`); process.exit(1); }
