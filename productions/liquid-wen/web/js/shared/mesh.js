// mesh.js — .HJB mesh geometry, in the order the engine submits it.
//
// The engine compiles every mesh into a GL display list at load and draws by
// replaying it. Inside that list it binds a vertex array and walks the faces,
// emitting per corner a texture coordinate and then a `glArrayElement(index)`. So
// the geometry a port must reproduce is an ORDERED CORNER STREAM, not a set.
//
// UVS LIVE ON THE FACE CORNER, NOT THE VERTEX. A shared vertex carries different UVs
// in different faces, so a port cannot index positions and UVs together — it has to
// expand to three independent vertices per face. `buildGeometry` does that;
// `cornerStream` is the same walk without the expansion, for checking.
//
// V IS NOT FLIPPED. `.OB3` flips its V coordinate relative to GL and `.HJB` does not
// — measured, not assumed: 26 of the 28 display lists Genoaux compiles reproduce
// exactly with the UVs as stored, and zero reproduce with `1 − v`.
//
// THE OTHER TWO ARE NOT AN EXCEPTION TO THAT, they are a different mechanism. See
// `usesTexGen`.

import { evalValue } from './track.js';

/**
 * A material whose only map is in a slot other than 1 (diffuse) is drawn with
 * SPHERE-MAP TEXGEN, and the engine then submits no per-corner UV at all.
 *
 * Measured on Genoaux's `Twist.HJB`, whose material carries `Galaxies.bmp` in slot 9:
 * the recorded display list holds one single texture coordinate — (0.7498, 0.5) —
 * repeated for all 21,168 corners, which is the stale current texcoord rather than
 * anything per-vertex. The trace says why in as many words:
 *
 *   glTexGenf(coord=GL_S, pname=GL_TEXTURE_GEN_MODE, param=GL_SPHERE_MAP)
 *   glTexGenf(coord=GL_T, pname=GL_TEXTURE_GEN_MODE, param=GL_SPHERE_MAP)
 *   glEnable(GL_TEXTURE_GEN_S) · glEnable(GL_TEXTURE_GEN_T)
 *
 * Its index stream still matches the file exactly; only the UVs are generated. So a
 * geometry check must compare indices for such a mesh and skip its UVs, and a
 * renderer must enable texgen rather than upload the file's coordinates.
 *
 * MiniGL already provides `texGenSphereMap`, so the substrate needs nothing new.
 */
export function usesTexGen(material) {
  if (!material?.maps?.length) return false;
  return !material.maps.some((m) => m.slot === 1);
}

/** The material a mesh's face belongs to, via its group table. */
export function materialOfFace(mesh, face) {
  for (const g of mesh.groups) if (g.faces.includes(face)) return g.mat;
  return mesh.groups[0]?.mat ?? 0;
}

/**
 * The ordered corner stream: one entry per face corner, in face order.
 * @returns {Array<{v:number,u:number,t:number}>}
 */
export function cornerStream(mesh) {
  const out = [];
  for (const face of mesh.faces) for (const c of face) out.push(c);
  return out;
}

/**
 * Expand to WebGL-ready arrays. Positions are duplicated per corner because the UVs
 * demand it; there is no index buffer worth building, since almost every vertex is
 * split anyway.
 *
 * INDICES ARE THE IDENTITY, and they are built anyway. Every corner is its own
 * vertex here, so the index buffer is 0..n−1 and carries no information — but MiniGL's
 * retained path draws with `drawElements` and will not synthesise one, so a mesh
 * without it binds no element array and silently draws nothing.
 *
 * @returns {{positions:Float32Array, uvs:Float32Array, indices:Uint16Array|Uint32Array, count:number}}
 */
export function buildGeometry(mesh) {
  const corners = cornerStream(mesh);
  const positions = new Float32Array(corners.length * 3);
  const uvs = new Float32Array(corners.length * 2);
  const indices = corners.length <= 65536
    ? new Uint16Array(corners.length) : new Uint32Array(corners.length);
  for (const [i, c] of corners.entries()) {
    positions[i * 3] = mesh.verts[c.v * 3];
    positions[i * 3 + 1] = mesh.verts[c.v * 3 + 1];
    positions[i * 3 + 2] = mesh.verts[c.v * 3 + 2];
    uvs[i * 2] = c.u;
    uvs[i * 2 + 1] = c.t;
    indices[i] = i;
  }
  return { positions, uvs, indices, count: corners.length };
}

/**
 * Vertex normals, which `.HJB` does not store and the engine computes at load.
 *
 * MEASURED, not chosen — against the normals the original submitted, recovered from
 * an apitrace recording of Genoaux (596 sampled vertices of `Twist.HJB`'s torus):
 *
 *   summed unnormalised cross products, file winding   worst error 1.72e-7   <-- this
 *   summed unnormalised cross products, flipped        2.00e+0
 *   summed NORMALISED face normals, file winding       1.73e+0
 *   summed NORMALISED face normals, flipped            2.00e+0
 *
 * So the face contributions are NOT normalised before summing: each face is weighted
 * by twice its area, which is what an unnormalised cross product carries. Normalising
 * first is not a slightly different smoothing, it is wrong by order one. And the
 * winding is the file's as it stands — flipping inverts every normal exactly.
 *
 * ONLY TEXGEN MESHES NEED THEM. Of Genoaux's 28 compiled display lists only two carry
 * normals, one per corner, and they are the sphere-map pair — because GL_SPHERE_MAP
 * derives its texture coordinates from the normal and the eye vector. Every other
 * mesh here is unlit and textured from file UVs and submits none.
 *
 * @returns {Float32Array} 3 floats per vertex, unit length.
 */
export function vertexNormals(mesh) {
  const V = mesh.verts;
  const acc = new Float64Array(mesh.nv * 3);
  for (const face of mesh.faces) {
    const a = face[0].v, b = face[1].v, c = face[2].v;
    const ax = V[a * 3], ay = V[a * 3 + 1], az = V[a * 3 + 2];
    const ux = V[b * 3] - ax, uy = V[b * 3 + 1] - ay, uz = V[b * 3 + 2] - az;
    const vx = V[c * 3] - ax, vy = V[c * 3 + 1] - ay, vz = V[c * 3 + 2] - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { acc[i * 3] += nx; acc[i * 3 + 1] += ny; acc[i * 3 + 2] += nz; }
  }
  const out = new Float32Array(mesh.nv * 3);
  for (let i = 0; i < mesh.nv; i++) {
    const x = acc[i * 3], y = acc[i * 3 + 1], z = acc[i * 3 + 2];
    const L = Math.hypot(x, y, z) || 1;
    out[i * 3] = x / L; out[i * 3 + 1] = y / L; out[i * 3 + 2] = z / L;
  }
  return out;
}

/**
 * Expand a parsed `.OB3` the same way `buildGeometry` expands a `.HJB` mesh.
 *
 * `.OB3` carries its UVs on the face corner too, and its V IS flipped relative to GL
 * — the reader already applies that, and it is the format's convention rather than a
 * bug to correct. Positions are `s16`, used as-is: the engine scales them with the
 * modelview, not at load.
 *
 * STAR.OB3 is 12 vertices and 6 faces, and `tunnel` replays it 480 times a frame.
 */
export function ob3Geometry(ob3) {
  const n = ob3.nfaces * 3;
  const positions = new Float32Array(n * 3);
  const uvs = new Float32Array(n * 2);
  const indices = new Uint16Array(n);
  let k = 0;
  for (const face of ob3.faces) {
    for (let c = 0; c < 3; c++) {
      const v = face.v[c];
      positions[k * 3] = ob3.verts[v * 3];
      positions[k * 3 + 1] = ob3.verts[v * 3 + 1];
      positions[k * 3 + 2] = ob3.verts[v * 3 + 2];
      uvs[k * 2] = face.uv[c * 2];
      uvs[k * 2 + 1] = face.uv[c * 2 + 1];
      indices[k] = k;
      k++;
    }
  }
  return { positions, uvs, indices, count: n };
}

/**
 * Whether a mesh animates by MORPHING rather than by its transform.
 *
 * A morph track is a list of BAKED FULL-MESH VERTEX SNAPSHOTS — not deltas, not blend
 * weights — keyed by frame with the same TCB parameters as any other track. So the
 * whole vertex array interpolates exactly the way a position does.
 *
 * THE ENGINE DOES NOT COMPILE THESE INTO A DISPLAY LIST, and that is measurable rather
 * than inferred: Channel 5's recording holds 132 lists for 66 meshes — 65 pairs — and
 * the one mesh with no pair is `Molecule.hjb`'s `Molecule03`, the only mesh in the
 * production with a morph track. A display list is static geometry; a mesh whose
 * vertices change every frame cannot be one.
 */
export const hasMorph = (mesh) => (mesh?.morph?.keys?.length ?? 0) > 1;

/**
 * The mesh's vertices at `frame`, interpolated across its morph snapshots.
 *
 * Reuses `evalValue` unchanged: it is generic over component count (it reads
 * `a.v.length`), so a morph key presented as `{ frame, v: verts, tcb }` goes through
 * the same Kochanek–Bartels path as a three-component position track. That is not a
 * convenience — it is the claim that the engine treats them identically, and doing it
 * any other way would be a second evaluator to keep in step with the first.
 *
 * @returns {Float32Array|null} nv*3 vertices, or null when the mesh does not morph
 */
export function morphVerts(mesh, frame) {
  if (!hasMorph(mesh)) return null;
  mesh._morphTrack ??= {
    kind: 'morph',
    keys: mesh.morph.keys.map((k) => ({ frame: k.frame, v: k.verts, tcb: k.tcb })),
  };
  return evalValue(mesh._morphTrack, frame);
}

/**
 * A morphing mesh's per-corner positions and normals at `frame`, ready for
 * `MiniGL.updateMesh`. The corner order is `buildGeometry`'s, so the UV and index
 * buffers built once at load stay valid.
 *
 * Normals are recomputed from the morphed vertices, because a morph moves the surface
 * and stale normals would light it as its rest pose.
 */
export function morphGeometry(mesh, frame, { normals = false } = {}) {
  const verts = morphVerts(mesh, frame);
  if (!verts) return null;
  const corners = cornerStream(mesh);
  const positions = new Float32Array(corners.length * 3);
  for (const [i, c] of corners.entries()) {
    positions[i * 3] = verts[c.v * 3];
    positions[i * 3 + 1] = verts[c.v * 3 + 1];
    positions[i * 3 + 2] = verts[c.v * 3 + 2];
  }
  if (!normals) return { positions, normals: null };
  const vn = vertexNormals({ ...mesh, verts });
  const out = new Float32Array(corners.length * 3);
  for (const [i, c] of corners.entries()) {
    out[i * 3] = vn[c.v * 3]; out[i * 3 + 1] = vn[c.v * 3 + 1]; out[i * 3 + 2] = vn[c.v * 3 + 2];
  }
  return { positions, normals: out };
}
