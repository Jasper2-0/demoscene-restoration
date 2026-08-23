// zeu.js — the Zeus scene format and scene graph (Nowhere, threestate, 2000).
//
// Ported from Zeus.dll (image base 0x10000000). The file grammar is the one
// `work/parse-zeu.mjs` asserts against all 11 shipped scenes; the runtime
// side is LoadZeu @ 0x10006b70 and the cScene / c3dObject / cCamera / cLight
// methods named at each entry point below. work/re/NOTES.md carries the
// readings these came from.
//
// SHAPE KEPT ON PURPOSE. Effect plugins reach into loaded scenes and rewrite
// bucket vertices in place every frame (fire rewrites a cube 914 times a
// frame, slierten runs marching cubes into one), so `Bucket.verts` is a plain
// Float32Array laid out in FVF 0x252 order — the same 44-byte records the
// original hands to DrawIndexedPrimitive — and the ported effects can be read
// beside their specs in work/re/plugins/.
//
// FVF 0x252 = XYZ | NORMAL | DIFFUSE | TEX2, 11 dwords per vertex:
//   0..2  position      3..5  normal      6  diffuse (D3DCOLOR)
//   7..8  uv1           9..10 uv2
export const VERTEX_FLOATS = 11;
export const VERTEX_BYTES = 44;

import { Spline, Key } from './spline.js';

const CHK = { SCENE: 0x1000, MESH: 0x2000, CAMERA: 0x3000, HELPER: 0x4000, LIGHT: 0x5000 };

// Object type ids, from the `+4` discriminator Zeus tests everywhere
// (RenderNode @ 0x10007360, HiearchyNode @ 0x100073c0).
export const TYPE_MESH = 1;
export const TYPE_CAMERA = 2;
export const TYPE_HELPER = 3;
export const TYPE_LIGHT = 4;

// c3dObject flag byte at +0xc0. Effects set these to take control of an
// object the scene would otherwise animate or draw.
export const FLAG_EXTERNAL = 1;   // bit0: skip spline evaluation in Handle
export const FLAG_HIDDEN = 2;     // bit1: skip drawing in Render

class Reader {
  constructor(buf) { this.b = buf; this.p = 0; }
  u8() { return this.b[this.p++]; }
  u16() { const v = this.b[this.p] | (this.b[this.p + 1] << 8); this.p += 2; return v; }
  u32() { const v = this.dv().getUint32(this.p, true); this.p += 4; return v; }
  i32() { const v = this.dv().getInt32(this.p, true); this.p += 4; return v; }
  f32() { const v = this.dv().getFloat32(this.p, true); this.p += 4; return v; }
  dv() { return this._dv ??= new DataView(this.b.buffer, this.b.byteOffset, this.b.byteLength); }
  /** cFile::ReadString @ 0x100017f0 — u8 length, then raw bytes, no terminator. */
  str() {
    const n = this.u8();
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(this.b[this.p + i]);
    this.p += n;
    return s;
  }
}

/** One material bucket of a mesh — the unit Zeus draws (c3dObject::Render). */
class Bucket {
  constructor(material, verts, indices) {
    this.material = material;      // name; resolved to an id by the material manager
    this.materialId = -1;
    this.verts = verts;            // Float32Array, VERTEX_FLOATS per vertex
    this.indices = indices;        // Uint16Array, 3 per triangle
    this.vertexCount = verts.length / VERTEX_FLOATS;
    this.faceCount = indices.length / 3;
    // Normal accumulator, the bucket+0x10 array: 4 floats per vertex, w is the
    // face count. CalcNormals divides by w and does NOT renormalize.
    this.normalAccum = new Float32Array(this.vertexCount * 4);
  }

  /**
   * c3dObject::CalcNormals @ 0x10003a00.
   *
   * Face normals are unit; the per-vertex normal is their plain AVERAGE, left
   * un-normalized. That is not a bug to fix: CalcEnv divides by the same w and
   * the shortfall is what softens the env-mapping where geometry curves.
   *
   * THE DIVISION IS UNGUARDED, and the shipped data hits it: the `tv01`..`tv04`
   * meshes in flower/flower2 are flat quads exported as 8-vertex boxes, so 8 of
   * their 12 faces have zero area, `1/sqrt(0)` is infinite and the accumulated
   * normal comes out NaN. The original does exactly this — x87 divide-by-zero
   * yields infinity and infinity*0 yields NaN — and it is harmless there
   * because the `screen` material has no `calcenv` and lighting is off, so the
   * normal is never read. Preserved rather than papered over; `zeu-check.mjs`
   * asserts that non-finite normals occur ONLY on all-degenerate vertices.
   */
  calcNormals() {
    const acc = this.normalAccum;
    acc.fill(0);
    const v = this.verts, idx = this.indices, S = VERTEX_FLOATS;
    for (let f = 0; f < idx.length; f += 3) {
      const i0 = idx[f], i1 = idx[f + 1], i2 = idx[f + 2];
      const a = i0 * S, b = i1 * S, c = i2 * S;
      // e1 = v1 - v0, e2 = v2 - v0; the original forms cross(e2, e1) and
      // negates each component (see the disassembly at 0x10003a55).
      const e1x = v[b] - v[a], e1y = v[b + 1] - v[a + 1], e1z = v[b + 2] - v[a + 2];
      const e2x = v[c] - v[a], e2y = v[c + 1] - v[a + 1], e2z = v[c + 2] - v[a + 2];
      let nx = -(e2z * e1y - e2y * e1z);
      let ny = -(e2x * e1z - e2z * e1x);
      let nz = -(e2y * e1x - e2x * e1y);
      const inv = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= inv; ny *= inv; nz *= inv;
      for (const i of [i0, i1, i2]) {
        const o = i * 4;
        acc[o] += nx; acc[o + 1] += ny; acc[o + 2] += nz; acc[o + 3] += 1;
      }
    }
    const normalizeSabotage = globalThis.ZEU_SABOTAGE === 'normalize';
    for (let i = 0; i < this.vertexCount; i++) {
      const o = i * 4, d = acc[o + 3];
      let nx = acc[o] / d, ny = acc[o + 1] / d, nz = acc[o + 2] / d;
      if (normalizeSabotage) {
        const L = Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx /= L; ny /= L; nz /= L;
      }
      v[i * S + 3] = nx;
      v[i * S + 4] = ny;
      v[i * S + 5] = nz;
    }
  }
}

/** Base of every scene node — cSceneObject. */
class SceneObject {
  constructor(type, name, parentName) {
    this.type = type;
    this.name = name;
    this.parentName = parentName;
    this.parent = null;
    this.children = [];
    this.flags = 0;                       // +0xc0
    this.local = new Float64Array(16);    // +0x14
    this.world = new Float64Array(16);    // +0x54
    this.pos = new Float64Array(3);       // +0xa4
    this.scale = new Float64Array([1, 1, 1]); // +0xb0
  }
}

export class Mesh extends SceneObject {
  constructor(name, parentName, buckets, splines) {
    super(TYPE_MESH, name, parentName);
    this.buckets = buckets;
    this.posSpline = splines.pos;       // +0xdc
    this.rotSpline = splines.rot;       // +0xe0
    this.scaleSpline = splines.scale;   // +0xe4
  }
}

export class Camera extends SceneObject {
  constructor(name, parentName, splines) {
    super(TYPE_CAMERA, name, parentName);
    this.posSpline = splines.pos;       // +0x120
    this.rollSpline = splines.roll;     // +0x124 -> +0xd4, fed to cMatrix::Roll
    this.fovSpline = splines.fov;       // +0x128 -> +0xd0, degrees
    this.roll = 0;
    this.fov = 45;
    this.target = null;                 // +0xc0, set by a "Target" helper
    // cCamera::cCamera @ 0x10004490 ends with SetClip(10.0, 5000.0), so these
    // are the engine's own defaults and nothing in the .zeu or the plugins
    // ever changes them. They are not cosmetic: with a near/far of 1/10000
    // every scene lands at device depth ~0.9994, and sbs — which fills the
    // screen at z=0.999 with depth writes on — then occludes the entire demo.
    this.near = 10;                     // +0xd8
    this.far = 5000;                    // +0xdc
    this.view = new Float64Array(16);
    this.projection = new Float64Array(16);
  }
}

export class Helper extends SceneObject {
  constructor(kind, name, parentName, splines) {
    super(TYPE_HELPER, name, parentName);
    this.kind = kind;                   // "Target" links this helper to its camera
    this.posSpline = splines.pos;
    this.rotSpline = splines.rot;
    this.scaleSpline = splines.scale;
  }
}

export class Light extends SceneObject {
  constructor(name, parentName, splines) {
    super(TYPE_LIGHT, name, parentName);
    this.posSpline = splines.pos;
    // Neither is in the file: cLight::Render reads them from the object and
    // plugin code sets them at runtime (+0xc8 size, +0xcc material).
    this.size = 0;
    this.materialId = -1;
  }
}

function readSpline(r, lanes, kind) {
  r.u8();                                // flag byte — read and DISCARDED by Zeus
  const count = r.u32();
  const keys = [];
  for (let i = 0; i < count; i++) {
    const time = r.i32();
    const params = [r.f32(), r.f32(), r.f32(), r.f32(), r.f32()];
    const value = new Float64Array(lanes);
    for (let j = 0; j < lanes; j++) value[j] = r.f32();
    keys.push(new Key(time, params, value));
  }
  return new Spline(keys, kind);
}

/**
 * LoadZeu @ 0x10006b70.
 *
 * The original walks the chunk stream TWICE with different pass flags —
 * cameras and lights on pass 1, meshes and helpers on pass 2 — because a
 * "Target" helper needs its camera to already exist. We parse once and do the
 * one ordering-dependent step (target binding) afterwards, which is
 * equivalent and easier to read; nothing else in the loaders is order
 * sensitive.
 */
export function loadZeu(bytes) {
  const r = new Reader(bytes);
  const version = r.u16();
  if (version !== 1) throw new Error(`zeu: version ${version}, expected 1 ("Incorrect file version")`);

  const scene = { source: null, frameStart: 0, frameEnd: 0, objects: [], roots: [] };

  const readMeshBody = (name, parentName) => {
    const nverts = r.u16(), npolys = r.u16();
    // Vertex records in the file are 23 bytes: f32 xyz, u8 rgb, f32 uv.
    const pos = new Float32Array(nverts * 3);
    const rgb = new Uint32Array(nverts);
    const uv = new Float32Array(nverts * 2);
    for (let i = 0; i < nverts; i++) {
      pos[i * 3] = r.f32(); pos[i * 3 + 1] = r.f32(); pos[i * 3 + 2] = r.f32();
      const cr = r.u8(), cg = r.u8(), cb = r.u8();
      rgb[i] = 0xff000000 | (cr << 16) | (cg << 8) | cb;
      uv[i * 2] = r.f32(); uv[i * 2 + 1] = r.f32();
    }
    const faces = new Uint16Array(npolys * 3);
    for (let i = 0; i < npolys * 3; i++) faces[i] = r.u16();

    const nbuckets = r.u32();
    const buckets = [];
    for (let bi = 0; bi < nbuckets; bi++) {
      const material = r.str();
      const nf = r.u32();          // face count FIRST — the file settled this
      const nv = r.u32();
      const faceIdx = new Uint32Array(nf);
      for (let i = 0; i < nf; i++) faceIdx[i] = r.u32();

      // The engine copies each bucket's vertices out of the mesh-wide array,
      // deduplicating as it goes, and emits every face's indices REVERSED
      // (i2,i1,i0) — the Max-to-D3D winding flip.
      const verts = new Float32Array(nv * VERTEX_FLOATS);
      const indices = new Uint16Array(nf * 3);
      const map = new Int32Array(nverts).fill(-1);
      let next = 0;
      // ZEU_SABOTAGE=winding keeps the file's face order instead of reversing
      // it; used by work/verify/zeu-check.mjs to prove the winding property
      // can fail. Off in every normal run.
      const reversed = globalThis.ZEU_SABOTAGE !== 'winding';
      for (let f = 0; f < nf; f++) {
        const src = faceIdx[f] * 3;
        for (let step = 0; step < 3; step++) {
          const k = reversed ? 2 - step : step;
          const gi = faces[src + k];
          let bIdx = map[gi];
          if (bIdx < 0) {
            bIdx = map[gi] = next++;
            const o = bIdx * VERTEX_FLOATS;
            verts[o] = pos[gi * 3]; verts[o + 1] = pos[gi * 3 + 1]; verts[o + 2] = pos[gi * 3 + 2];
            new Uint32Array(verts.buffer, verts.byteOffset)[o + 6] = rgb[gi];
            verts[o + 7] = uv[gi * 2]; verts[o + 8] = uv[gi * 2 + 1];
          }
          indices[f * 3 + step] = bIdx;
        }
      }
      // The engine ALLOCATES the declared count (AllocateVertices with the
      // file's nv) and fills only what the faces reference, so a bucket may
      // declare more vertices than it uses — slierten's `sliertmat` declares
      // 3376 and references 3374. The surplus slots are uninitialised heap in
      // the original; they are unreachable through the index buffer, so we
      // leave them zeroed and record the count rather than treating the
      // mismatch as corruption.
      if (next > nv) {
        throw new Error(`zeu: mesh '${name}' bucket '${material}' referenced ${next} vertices, file declares only ${nv}`);
      }
      const bucket = new Bucket(material, verts, indices);
      bucket.usedVertexCount = next;
      bucket.calcNormals();
      buckets.push(bucket);
    }
    const splines = {
      pos: readSpline(r, 3, 'vector'),
      rot: readSpline(r, 4, 'quat'),
      scale: readSpline(r, 3, 'vector'),
    };
    return new Mesh(name, parentName, buckets, splines);
  };

  const walk = (end) => {
    while (r.p < end) {
      const at = r.p;
      const id = r.u16();
      const size = r.u32();
      const chunkEnd = at + size;
      if (chunkEnd > end) throw new Error(`zeu: chunk 0x${id.toString(16)} at 0x${at.toString(16)} runs past its parent`);
      let obj = null;
      switch (id) {
        case CHK.SCENE:
          scene.source = r.str();
          scene.frameStart = r.u16();
          scene.frameEnd = r.u16();
          break;
        case CHK.MESH: {
          const name = r.str(), parentName = r.str();
          obj = readMeshBody(name, parentName);
          break;
        }
        case CHK.CAMERA: {
          const name = r.str(), parentName = r.str();
          obj = new Camera(name, parentName, {
            pos: readSpline(r, 3, 'vector'),
            roll: readSpline(r, 1, 'scalar'),   // order confirmed against the data
            fov: readSpline(r, 1, 'scalar'),
          });
          break;
        }
        case CHK.HELPER: {
          const kind = r.str(), name = r.str(), parentName = r.str();
          obj = new Helper(kind, name, parentName, {
            pos: readSpline(r, 3, 'vector'),
            rot: readSpline(r, 4, 'quat'),
            scale: readSpline(r, 3, 'vector'),
          });
          break;
        }
        case CHK.LIGHT: {
          const name = r.str(), parentName = r.str();
          obj = new Light(name, parentName, { pos: readSpline(r, 3, 'vector') });
          break;
        }
        default:
          // Zeus skips ids that are not in its 5-entry dispatch table, so
          // unknown chunks are tolerated by design.
          break;
      }
      if (obj) scene.objects.push(obj);
      walk(chunkEnd);
      if (r.p !== chunkEnd) throw new Error(`zeu: chunk 0x${id.toString(16)} at 0x${at.toString(16)} ended at 0x${r.p.toString(16)}, expected 0x${chunkEnd.toString(16)}`);
      r.p = chunkEnd;
    }
  };
  walk(bytes.length);
  if (r.p !== bytes.length) throw new Error(`zeu: ${bytes.length - r.p} trailing bytes`);

  // Names are lowercased on load (cFileSys and the loaders both toLower), and
  // every lookup the effects make — GetCamera("camera01"), Get3dObject(...) —
  // is therefore case-insensitive.
  const byName = new Map();
  for (const o of scene.objects) byName.set(o.name.toLowerCase(), o);
  for (const o of scene.objects) {
    const p = o.parentName ? byName.get(o.parentName.toLowerCase()) : null;
    if (p) { o.parent = p; p.children.push(o); } else scene.roots.push(o);
  }
  // A helper whose type string is "Target" becomes its parent camera's target
  // (the branch at 0x100069a0 checks the camera's type discriminator too).
  for (const o of scene.objects) {
    if (o.type === TYPE_HELPER && o.kind === 'Target' && o.parent?.type === TYPE_CAMERA) {
      o.parent.target = o;
    }
  }

  scene.get = (name) => byName.get(name.toLowerCase()) ?? null;
  return scene;
}
