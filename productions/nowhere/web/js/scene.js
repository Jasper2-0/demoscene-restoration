// scene.js — the Zeus runtime: animate a scene, build its matrices, draw it.
//
// Ported from Zeus.dll (image base 0x10000000):
//   cScene::Render        @ 0x10007700
//   cScene::HandleNode    @ 0x10007310
//   cScene::HiearchyNode  @ 0x100073c0
//   cScene::RenderNode    @ 0x10007360
//   c3dObject::Handle     @ 0x10003e50
//   c3dObject::SetupMatrices @ 0x10004000
//   c3dObject::Render     @ 0x10004350
//   c3dObject::CalcEnv    @ 0x10003c60
//   cCamera::Handle       @ 0x10004b80
//   cCamera::CalcMatrix   @ 0x10004730
//   cCamera::SetAsCurrent @ 0x10004be0
//   cMatrix::SetProjection @ 0x10001a10
//   cLight::Render        @ 0x10005360
//
// Matrices are D3D row-vector, row-major (v' = v * M), which is what the shim
// expects and what the original stores — nothing is transposed anywhere.
import {
  D3DMatrix, D3DTS_WORLD, D3DTS_VIEW, D3DTS_PROJECTION,
  D3DPT_TRIANGLELIST, D3DPT_TRIANGLEFAN,
  D3DRS_CULLMODE, D3DCULL_NONE, D3DCULL_CCW,
  FVF_XYZ_NORMAL_DIFFUSE_TEX2, makeVertexScratch,
} from './shared/minid3d7.js';
import { TYPE_MESH, TYPE_CAMERA, TYPE_LIGHT, FLAG_EXTERNAL, FLAG_HIDDEN, VERTEX_FLOATS } from './zeu.js';
import { ENV_UV1 } from './materials.js';

const DEG2RAD = 0.01745329238474369;   // 0x10011198

const vec3 = () => new Float64Array(3);
const quat = () => new Float64Array(4);

/** Row-major 4x4 multiply, C = A * B, matching cMatrix's operator*. */
export function matMul(out, a, b) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[r * 4 + k] * b[k * 4 + c];
      out[r * 4 + c] = s;
    }
  }
  return out;
}

export function matIdentity(m) {
  m.fill(0);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

/**
 * cMatrix::SetProjection @ 0x10001a10.
 *
 * NOTE the fov convention: the angle is HORIZONTAL and in DEGREES, and the
 * vertical scale is divided by the aspect ratio rather than multiplied — the
 * reverse of D3DX's fovY helper. Getting this backwards squashes every scene
 * by 4:3 while still looking like a plausible projection.
 */
export function setProjection(m, near, far, fovDegrees, width, height) {
  m.fill(0);
  // cCamera::CalcMatrix passes fov * (pi/180) [0x10011198], and SetProjection
  // then multiplies by 0.5 [0x10011130] before taking cos/sin — so the scale
  // is cot(fov/2) with fov the HORIZONTAL angle in degrees. Dropping the 0.5
  // widens the field of view and shrinks everything on screen, which reads as
  // "the geometry loaded at the wrong scale" rather than as a projection bug.
  const half = fovDegrees * DEG2RAD * 0.5;
  const cot = Math.cos(half) / Math.sin(half);
  const q = far / (far - near);
  m[0] = cot;                       // _11
  // _22 = cot / (demo[0] / demo[1]) — and demo+0 is the HEIGHT (0x1e0 = 480)
  // while demo+4 is the WIDTH (0x280 = 640), stored in that order by
  // AxiomMain. So the divisor is h/w and the vertical scale is cot * (w/h),
  // i.e. the vertical field of view is NARROWER than the horizontal one.
  // Reading the pair as (width, height) inverts it, which widens the vertical
  // view by 16/9ths and shows far too much of every scene — it looks like the
  // camera is too far back rather than like a projection error.
  m[5] = cot * (width / height);    // _22
  m[10] = q;                        // _33
  m[11] = 1;                        // _34  (D3D left-handed, w = z)
  m[14] = -q * near;                // _43
  return m;
}

/** cMatrix::Roll @ 0x10001a80 — post-multiply a roll about the view's z. */
export function applyRoll(m, radians) {
  const c = Math.cos(radians), s = Math.sin(radians);
  const r = new Float64Array(16);
  matIdentity(r);
  r[0] = c; r[1] = s;
  r[4] = -s; r[5] = c;
  const out = new Float64Array(16);
  matMul(out, m, r);
  m.set(out);
  return m;
}

/** Quaternion -> row-major rotation matrix, as c3dObject::Handle builds it. */
export function quatToMatrix(m, q) {
  const [w, x, y, z] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  matIdentity(m);
  m[0] = 1 - (y2 * y + z2 * z);
  m[1] = y2 * x + z2 * w;
  m[2] = z2 * x - y2 * w;
  m[4] = y2 * x - z2 * w;
  m[5] = 1 - (x2 * x + z2 * z);
  m[6] = z2 * y + x2 * w;
  m[8] = z2 * x + y2 * w;
  m[9] = z2 * y - x2 * w;
  m[10] = 1 - (x2 * x + y2 * y);
  return m;
}

/**
 * cCamera::CalcMatrix @ 0x10004730 — look-at from the camera's position to
 * its Target helper, with the world Y axis Gram-Schmidt'd against the view
 * direction for `up`, plus the Z fallback for a camera looking straight up.
 */
export function cameraCalcMatrix(cam, width, height) {
  if (!cam.target) return;                       // no target: matrix untouched
  const p = cam.pos, t = cam.target.pos;
  let dx = t[0] - p[0], dy = t[1] - p[1], dz = t[2] - p[2];
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  dx /= len; dy /= len; dz /= len;

  // up = normalize(worldY - dir * dir.y)
  let ux = -(dx * dy), uy = 1 - dy * dy, uz = -(dz * dy);
  let ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
  if (ul < 1e-6) {
    // The original retries the same Y branch (a redundant copy) and then
    // falls back to the Z axis; only the Z fallback can change the result.
    ux = -(dx * dz); uy = -(dy * dz); uz = 1 - dz * dz;
    ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
  }
  ux /= ul; uy /= ul; uz /= ul;

  // right = up x dir
  const rx = uy * dz - uz * dy;
  const ry = uz * dx - ux * dz;
  const rz = ux * dy - uy * dx;

  const m = cam.view;
  matIdentity(m);
  m[0] = rx; m[1] = ux; m[2] = dx;
  m[4] = ry; m[5] = uy; m[6] = dy;
  m[8] = rz; m[9] = uz; m[10] = dz;
  m[12] = -(rx * p[0] + ry * p[1] + rz * p[2]);
  m[13] = -(ux * p[0] + uy * p[1] + uz * p[2]);
  m[14] = -(dx * p[0] + dy * p[1] + dz * p[2]);

  applyRoll(m, -cam.roll);
  setProjection(cam.projection, cam.near, cam.far, cam.fov, width, height);
}

/**
 * cCamera::SetAsCurrent @ 0x10004be0 — recompute, bind both transforms, and
 * become the scene's current camera. cLight::Render depends on the fact that
 * this both recomputes AND rebinds.
 */
export function setCameraAsCurrent(device, scene, cam, width, height) {
  cameraCalcMatrix(cam, width, height);
  device.SetTransform(D3DTS_VIEW, cam.view);
  device.SetTransform(D3DTS_PROJECTION, cam.projection);
  scene.currentCamera = cam;
}

/** c3dObject::SetupMatrices @ 0x10004000 — compose scale, rotation, position. */
function setupMatrices(obj) {
  const s = new Float64Array(16);
  matIdentity(s);
  s[0] = obj.scale[0]; s[5] = obj.scale[1]; s[10] = obj.scale[2];

  const sr = new Float64Array(16);
  matMul(sr, s, obj.rotation);

  obj.local.set(sr);
  obj.local[12] = obj.pos[0];
  obj.local[13] = obj.pos[1];
  obj.local[14] = obj.pos[2];
  obj.world.set(obj.local);
}

/**
 * The per-object half of HandleNode: evaluate an object's splines at `t` and
 * rebuild its matrices. Exported because a plugin that has taken an object
 * under external control still has to drive this itself — slierten does
 * exactly that with its flags ^1 / Handle / |1 dance, and an object whose
 * transform is never evaluated keeps an all-zero world matrix, which
 * projects every vertex to w = 0 and makes the mesh vanish.
 */
export function evaluateObjectTransform(obj, t) {
  obj.rotation ??= new Float64Array(16);
  obj.posSpline?.evaluate(t, obj.pos);
  obj.scaleSpline?.evaluate(t, obj.scale);
  if (obj.rotSpline?.keys.length) {
    const q = quat();
    obj.rotSpline.evaluate(t, q);
    quatToMatrix(obj.rotation, q);
  } else {
    matIdentity(obj.rotation);
  }
  setupMatrices(obj);
}

/**
 * cScene::HandleNode @ 0x10007310 — evaluate every object's splines at `t`.
 * An object with FLAG_EXTERNAL set is being driven by a plugin and is skipped,
 * which is how fire, smoke and slierten take control of their geometry.
 */
function handleNodes(scene, t, device, width, height) {
  for (const obj of scene.objects) {
    if (obj.type === TYPE_CAMERA) {
      obj.posSpline?.evaluate(t, obj.pos);
      const one = new Float64Array(1);
      if (obj.rollSpline?.keys.length) { obj.rollSpline.evaluate(t, one); obj.roll = one[0]; }
      if (obj.fovSpline?.keys.length) { obj.fovSpline.evaluate(t, one); obj.fov = one[0]; }
      if (obj === scene.currentCamera) setCameraAsCurrent(device, scene, obj, width, height);
      continue;
    }
    if (obj.flags & FLAG_EXTERNAL) continue;
    obj.rotation ??= new Float64Array(16);
    obj.posSpline?.evaluate(t, obj.pos);
    obj.scaleSpline?.evaluate(t, obj.scale);
    if (obj.rotSpline?.keys.length) {
      const q = quat();
      obj.rotSpline.evaluate(t, q);
      quatToMatrix(obj.rotation, q);
    } else {
      matIdentity(obj.rotation ??= new Float64Array(16));
    }
    setupMatrices(obj);
  }
}

/**
 * cScene::HiearchyNode @ 0x100073c0 — concatenate each object's matrix with
 * its parent's, EXCEPT where the parent is a camera: a Target helper hangs off
 * its camera and must not inherit the camera's transform.
 */
function hierarchyNodes(scene) {
  const visit = (obj) => {
    const p = obj.parent;
    if (p && p.type !== TYPE_CAMERA) {
      const out = new Float64Array(16);
      matMul(out, obj.local, p.world);
      obj.world.set(out);
      obj.scale[0] *= p.scale[0];
      obj.scale[1] *= p.scale[1];
      obj.scale[2] *= p.scale[2];
    }
    for (const c of obj.children) visit(c);
  };
  for (const root of scene.roots) visit(root);
}

/**
 * c3dObject::CalcEnv @ 0x10003c60 — sphere-map UVs from the object's normals
 * through (object x camera). Writes UV1 when the material's env mode is 1 and
 * UV2 otherwise. The normals are the averaged, NOT renormalized ones, and the
 * division by their accumulated w is part of the formula.
 */
function calcEnv(obj, bucket, camera, envMode) {
  const m = new Float64Array(16);
  matMul(m, obj.local, camera.view);
  const v = bucket.verts, acc = bucket.normalAccum;
  const S = VERTEX_FLOATS;
  const uOff = envMode === ENV_UV1 ? 7 : 9;
  for (let i = 0; i < bucket.vertexCount; i++) {
    const a = i * 4;
    const w = acc[a + 3];
    const inv = w !== 0 ? 1 / w : 0;
    const nx = acc[a] * inv, ny = acc[a + 1] * inv, nz = acc[a + 2] * inv;
    const o = i * S;
    v[o + uOff] = (m[0] * nx + m[4] * ny + m[8] * nz) * 0.5 + 0.5;
    v[o + uOff + 1] = (m[1] * nx + m[5] * ny + m[9] * nz) * 0.5 + 0.5;
  }
}

/**
 * c3dObject::Render @ 0x10004350.
 *
 * The pass flag RenderNode hands over is NEVER READ — verified in the
 * disassembly — so every mesh is submitted TWICE per frame, once in each
 * pass. Additive materials therefore accumulate twice; opaque ones redraw
 * over themselves and z LESSEQUAL lets the second pass through. Preserved.
 */
function renderObject(device, materials, scene, obj) {
  if (obj.flags & FLAG_HIDDEN) return;
  device.SetTransform(D3DTS_WORLD, obj.world);
  for (const bucket of obj.buckets) {
    if (bucket.materialId === -1) bucket.materialId = materials.getMaterial(bucket.material);
    materials.setMaterial(bucket.materialId);
    const mat = materials.materialAt(bucket.materialId);
    if (mat && mat.env > 0 && scene.currentCamera) calcEnv(obj, bucket, scene.currentCamera, mat.env);
    device.DrawIndexedPrimitive(
      D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
      bucket.verts, bucket.vertexCount, bucket.indices, bucket.faceCount * 3, 0,
    );
  }
}

/**
 * cLight::Render @ 0x10005360 — a "light" is a camera-facing textured quad of
 * half-size `size`, not a light at all. Zeus never enables D3D lighting.
 */
function renderLight(device, materials, scene, light, width, height) {
  if (light.flags & FLAG_HIDDEN) return;
  if (light.materialId === -1 || !scene.currentCamera) return;
  materials.setMaterial(light.materialId);
  device.SetRenderState(D3DRS_CULLMODE, D3DCULL_NONE);

  const id = new Float64Array(16);
  matIdentity(id);
  device.SetTransform(D3DTS_WORLD, id);

  // Position through the current view, then a screen-aligned quad about it.
  const v = light.pos, m = scene.currentCamera.view;
  const x = v[0] * m[0] + v[1] * m[4] + v[2] * m[8] + m[12];
  const y = v[0] * m[1] + v[1] * m[5] + v[2] * m[9] + m[13];
  const z = v[0] * m[2] + v[1] * m[6] + v[2] * m[10] + m[14];
  const s = light.size;

  const scratch = makeVertexScratch(FVF_XYZ_NORMAL_DIFFUSE_TEX2, 4);
  const f = scratch.f32, u32 = scratch.u32, stride = scratch.strideF;
  const corners = [[-s, -s, 0, 0], [s, -s, 1, 0], [s, s, 1, 1], [-s, s, 0, 1]];
  for (let i = 0; i < 4; i++) {
    const b = i * stride;
    f[b] = x + corners[i][0]; f[b + 1] = y + corners[i][1]; f[b + 2] = z;
    f[b + 3] = 0; f[b + 4] = 0; f[b + 5] = -1;      // normal, unread
    u32[scratch.colorIndex(i)] = 0xffffffff;
    f[b + 7] = corners[i][2]; f[b + 8] = corners[i][3];
    f[b + 9] = corners[i][2]; f[b + 10] = corners[i][3];
  }
  // The light's quad is built in VIEW space, so bind an identity view for it.
  device.SetTransform(D3DTS_VIEW, id);
  device.DrawPrimitive(D3DPT_TRIANGLEFAN, FVF_XYZ_NORMAL_DIFFUSE_TEX2, scratch.bytes, 4, 0);
  setCameraAsCurrent(device, scene, scene.currentCamera, width, height);
  device.SetRenderState(D3DRS_CULLMODE, D3DCULL_CCW);
}

/**
 * cScene::Render @ 0x10007700 — Handle(t), then the hierarchy pass, then
 * RenderNode twice. `t` is in FRAMES (the .zeu key unit), i.e. the effect's
 * phase, which at the default SPEED of 30 counts frames at 30fps.
 */
export function renderScene(device, materials, scene, t, { width = 640, height = 480 } = {}) {
  handleNodes(scene, t, device, width, height);
  hierarchyNodes(scene);
  for (let pass = 0; pass < 2; pass++) {
    for (const obj of scene.objects) {
      if (obj.type === TYPE_MESH) renderObject(device, materials, scene, obj);
      else if (obj.type === TYPE_LIGHT && pass === 1) renderLight(device, materials, scene, obj, width, height);
    }
  }
}
