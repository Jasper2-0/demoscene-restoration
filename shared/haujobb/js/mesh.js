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
 * @returns {{positions:Float32Array, uvs:Float32Array, count:number}}
 */
export function buildGeometry(mesh) {
  const corners = cornerStream(mesh);
  const positions = new Float32Array(corners.length * 3);
  const uvs = new Float32Array(corners.length * 2);
  for (const [i, c] of corners.entries()) {
    positions[i * 3] = mesh.verts[c.v * 3];
    positions[i * 3 + 1] = mesh.verts[c.v * 3 + 1];
    positions[i * 3 + 2] = mesh.verts[c.v * 3 + 2];
    uvs[i * 2] = c.u;
    uvs[i * 2 + 1] = c.t;
  }
  return { positions, uvs, count: corners.length };
}
