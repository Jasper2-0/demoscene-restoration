import { Mat4 } from '../shared/mathlib.js';
import { mode4System } from './particle-system.js';
import { buildEnergiaMode4Polygons } from './mode4-polygonizer.js';

function expandIndexed({ positions, normals, indices }) {
  const P = new Float32Array(indices.length * 3), N = new Float32Array(indices.length * 3);
  indices.forEach((v, i) => {
    for (let j = 0; j < 3; j++) { P[3 * i + j] = positions[3 * v + j]; N[3 * i + j] = normals[3 * v + j]; }
  });
  return { positions: P, normals: N };
}
import { ENERGIA_MODE4_TRI_TABLE } from './mode4-marching-table.js';
import { refineMetaballMesh } from './refine-metaballs.js';
import { immediateLayout, submitImmediate } from './refine.js';

const METABALL_MAX_DETAIL = 2;   // ?remaster only, see render()
const FIELD_MIN = -115;
const FIELD_MAX = 115;
const FIELD_RADIUS_SQUARED = 1024;
const FIELD_ISO = 0.5;
const FIELD_RESOLUTION = 32;
const NATIVE_TEXTURE_SCALE = 0.7400000095367432;
const NATIVE_BLACK_SHELL_SCALE = 2.0999999046325684;

// DAT_0043eef0: seven keys, each followed by the six values consumed by
// 0x406ed0 and the tangent storage filled by 0x404060.
// [0x43eef0] rows stride 22
export const ENERGIA_MODE4_CAMERA_KEYS = Object.freeze([
  [0, -4.3333330154418945, 0, 23.33333396911621, -45, 0, 120],
  [4, 13.624480247497559, 0, 64.63258361816406, -45, -70, 120],
  [8, 31.145668029785156, 23.33333396911621, 54.0597038269043,
    -44.66666793823242, -133.3333282470703, 120],
  [13, -15.54237174987793, 23.33333396911621, -2.1285629272460938,
    -36, -190, 120],
  [16, -79.47869873046875, 53.333335876464844, 49.29085159301758,
    -49.66666793823242, -216.6666717529297, 120],
  [20, -80.34727478027344, 53.333335876464844, 206.29885864257812,
    -75.66667175292969, -265, 120],
  [24, 303.2231140136719, 53.333335876464844, 171.9003448486328,
    -55.999996185302734, -323.6666564941406, 120],
]);

function prepareCameraKeys(source) {
  const keys = source.map((key) => ({
    time: key[0],
    values: key.slice(1),
    tangent7: Array(6).fill(0),
    tangent13: Array(6).fill(0),
  }));
  const duration = keys.at(-1).time;
  const setTangents = (previous, current, next) => {
    let previousTime = previous.time;
    let currentTime = current.time;
    let nextTime = next.time;
    if (previousTime <= currentTime) {
      if (nextTime < currentTime) nextTime += duration;
    } else {
      currentTime += duration;
      nextTime += duration;
    }
    const previousWeight = (currentTime - previousTime) / (nextTime - previousTime);
    const nextWeight = (nextTime - currentTime) / (nextTime - previousTime);
    for (let channel = 0; channel < 6; channel++) {
      const into = current.values[channel] - previous.values[channel];
      const out = next.values[channel] - current.values[channel];
      current.tangent7[channel] = Math.fround((
        into * 1.25 * 0.75 * 0.75 + out * 0.75 * 0.75 * 1.25
      ) * previousWeight);
      current.tangent13[channel] = Math.fround((
        into * 1.25 * 1.25 * 0.75 + out * 0.75 * 0.75 * 0.75
      ) * nextWeight);
    }
  };
  for (let index = 1; index < keys.length - 1; index++) {
    setTangents(keys[index - 1], keys[index], keys[index + 1]);
  }
  setTangents(keys.at(-2), keys[0], keys[1]);
  setTangents(keys.at(-2), keys.at(-1), keys[1]);
  return keys;
}

const PREPARED_CAMERA_KEYS = prepareCameraKeys(ENERGIA_MODE4_CAMERA_KEYS);

export function energiaMode4Camera(localSeconds) {
  const firstTime = PREPARED_CAMERA_KEYS[0].time;
  const period = PREPARED_CAMERA_KEYS.at(-1).time - firstTime + 1;
  const seconds = ((Math.max(0, localSeconds) - firstTime) % period + period) % period + firstTime;
  let index = PREPARED_CAMERA_KEYS.length - 2;
  for (let key = 0; key < PREPARED_CAMERA_KEYS.length - 1; key++) {
    if (seconds <= PREPARED_CAMERA_KEYS[key + 1].time) {
      index = key;
      break;
    }
  }
  const left = PREPARED_CAMERA_KEYS[index];
  const right = PREPARED_CAMERA_KEYS[index + 1];
  const amount = Math.max(0, Math.min(1,
    (seconds - left.time) / (right.time - left.time)));
  const amount2 = amount * amount;
  const amount3 = amount2 * amount;
  const h00 = 2 * amount3 - 3 * amount2 + 1;
  const h10 = amount3 - 2 * amount2 + amount;
  const h01 = 3 * amount2 - 2 * amount3;
  const h11 = amount3 - amount2;
  const values = left.values.map((value, channel) => Math.fround(
    h10 * left.tangent13[channel] + h00 * value
      + h01 * right.values[channel] + h11 * right.tangent7[channel],
  ));
  return {
    translation: values.slice(0, 3),
    rotation: values.slice(3, 5),
    distance: values[5],
  };
}

/** State after the given call sequence (tests, tooling): 0x409240's system (particle-system.js). */
export function energiaMode4State(calls) {
  const simulation = mode4System().replay(calls);
  return {
    start: simulation.start,
    localSeconds: simulation.time,
    camera: energiaMode4Camera(Math.fround(calls.at(-1).previous - simulation.start)),
    particles: simulation.list,
    bounce: { clock: simulation.operators[2].clock, index: simulation.operators[2].index },
  };
}

const CUBE_CORNERS = Object.freeze([
  [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
  [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
]);

const CUBE_EDGES = Object.freeze([
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
]);

function fieldValue(x, y, z, particles) {
  let value = 0;
  for (const particle of particles) {
    const dx = x - particle.position[0];
    const dy = y - particle.position[1];
    const dz = z - particle.position[2];
    const distanceSquared = dx * dx + dy * dy + dz * dz;
    if (distanceSquared < FIELD_RADIUS_SQUARED) {
      value += 1 - distanceSquared / FIELD_RADIUS_SQUARED;
    }
  }
  return value;
}

function fieldNormal(position, particles) {
  let x = 0, y = 0, z = 0;
  for (const particle of particles) {
    const dx = position[0] - particle.position[0];
    const dy = position[1] - particle.position[1];
    const dz = position[2] - particle.position[2];
    const distanceSquared = dx * dx + dy * dy + dz * dz;
    if (distanceSquared < FIELD_RADIUS_SQUARED) {
      const factor = 1 - distanceSquared / FIELD_RADIUS_SQUARED;
      x += dx * factor;
      y += dy * factor;
      z += dz * factor;
    }
  }
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function interpolate(left, right) {
  const denominator = right.value - left.value;
  const amount = denominator === 0 ? 0.5 : (FIELD_ISO - left.value) / denominator;
  return {
    position: [
      left.position[0] + (right.position[0] - left.position[0]) * amount,
      left.position[1] + (right.position[1] - left.position[1]) * amount,
      left.position[2] + (right.position[2] - left.position[2]) * amount,
    ],
  };
}

function polygoniseCube(corners, caseIndex, output) {
  const row = ENERGIA_MODE4_TRI_TABLE[caseIndex];
  if (row[0] === -1) return;
  const edgeVertices = new Array(CUBE_EDGES.length);
  const vertexForEdge = (edgeIndex) => {
    if (!edgeVertices[edgeIndex]) {
      const [left, right] = CUBE_EDGES[edgeIndex];
      edgeVertices[edgeIndex] = interpolate(corners[left], corners[right]);
    }
    return edgeVertices[edgeIndex];
  };
  for (let index = 0; index < row.length && row[index] !== -1; index += 3) {
    // FUN_004043e0 reads the native row as e0,e1,e2 but emits e0,e2,e1.
    output.push(
      vertexForEdge(row[index]),
      vertexForEdge(row[index + 2]),
      vertexForEdge(row[index + 1]),
    );
  }
}

/** Rebuild the native 32-cubed compact-field surface from the live particles. */
export function buildEnergiaMode4MetaballMesh(
  particles, { resolution = FIELD_RESOLUTION } = {},
) {
  if (!particles.length || resolution < 2) {
    return { positions: new Float32Array(), normals: new Float32Array(), triangleCount: 0 };
  }
  const step = (FIELD_MAX - FIELD_MIN) / (resolution - 1);
  const slice = resolution * resolution;
  const values = new Float32Array(resolution * slice);
  const valueAt = (x, y, z) => values[x + y * resolution + z * slice];
  for (let z = 0; z < resolution; z++) {
    const pz = FIELD_MIN + z * step;
    for (let y = 0; y < resolution; y++) {
      const py = FIELD_MIN + y * step;
      for (let x = 0; x < resolution; x++) {
        values[x + y * resolution + z * slice]
          = fieldValue(FIELD_MIN + x * step, py, pz, particles);
      }
    }
  }

  const vertices = [];
  for (let z = 0; z < resolution - 1; z++) {
    for (let y = 0; y < resolution - 1; y++) {
      for (let x = 0; x < resolution - 1; x++) {
        const corners = CUBE_CORNERS.map(([dx, dy, dz]) => ({
          position: [FIELD_MIN + (x + dx) * step,
            FIELD_MIN + (y + dy) * step, FIELD_MIN + (z + dz) * step],
          value: valueAt(x + dx, y + dy, z + dz),
        }));
        let caseIndex = 0;
        for (let corner = 0; corner < corners.length; corner++) {
          // FUN_00404d00 sets each case bit when the scalar is below .5.
          if (corners[corner].value < FIELD_ISO) caseIndex |= 1 << corner;
        }
        polygoniseCube(corners, caseIndex, vertices);
      }
    }
  }
  for (const vertex of vertices) vertex.normal = fieldNormal(vertex.position, particles);
  const positions = new Float32Array(vertices.length * 3);
  const normals = new Float32Array(vertices.length * 3);
  vertices.forEach((vertex, index) => {
    positions.set(vertex.position, index * 3);
    normals.set(vertex.normal, index * 3);
  });
  return { positions, normals, triangleCount: vertices.length / 3 };
}

// 0x404a45 feeds the normalized field vectors to glTexCoordPointer(size=3),
// then transforms them by T(.5,.5,0) S(.74) Rx(cameraX) Ry(cameraY).
// MiniGL takes 2-component texcoords only, so the port applies that texture matrix on the CPU
// and draws with an identity GL texture matrix; energiaMode4TextureMatrix is the matrix it
// applies, which the call-stream recorder reports in its place (mgl.bakedTexMatrix0).
export function energiaMode4TextureMatrix(camera) {
  return new Mat4()
    .translate(0.5, 0.5, 0)
    .scale(NATIVE_TEXTURE_SCALE, NATIVE_TEXTURE_SCALE, NATIVE_TEXTURE_SCALE)
    .rotate(camera.rotation[0], 1, 0, 0)
    .rotate(camera.rotation[1], 0, 1, 0)
    .m;
}

export function energiaMode4TextureCoordinate(normal, camera, matrix = energiaMode4TextureMatrix(camera)) {
  const [x, y, z] = normal;
  return [
    Math.fround(x * matrix[0] + y * matrix[4] + z * matrix[8] + matrix[12]),
    Math.fround(x * matrix[1] + y * matrix[5] + z * matrix[9] + matrix[13]),
  ];
}

export class EnergiaMode4MetaballEffect {
  constructor(mgl, { primary, reflection }) {
    this.mgl = mgl;
    this.primary = primary;
    this.reflection = reflection;
    this.simulation = mode4System();
  }

  _drawMesh(mesh, camera, { textureCoordinates = false } = {}) {
    const { mgl } = this;
    // Keep each immediate draw below MiniGL's retained buffer while preserving
    // the executable's single indexed triangle stream exactly.
    const floatsPerBatch = 65535 * 3;   // one draw, as glDrawElements (MiniGL holds 65536)
    const texMatrix = textureCoordinates ? energiaMode4TextureMatrix(camera) : null;
    mgl.bakedTexMatrix0 = texMatrix ? { m: texMatrix } : null;
    for (let batchStart = 0; batchStart < mesh.positions.length;
      batchStart += floatsPerBatch) {
      const batchEnd = Math.min(mesh.positions.length, batchStart + floatsPerBatch);
      mgl.begin(mgl.TRIANGLES);
      for (let index = batchStart; index < batchEnd; index += 3) {
        mgl.normal3(mesh.normals[index], mesh.normals[index + 1], mesh.normals[index + 2]);
        if (textureCoordinates) {
          mgl.texCoord2(...energiaMode4TextureCoordinate(
            [mesh.normals[index], mesh.normals[index + 1], mesh.normals[index + 2]], camera, texMatrix,
          ));
        }
        mgl.vertex3(mesh.positions[index], mesh.positions[index + 1], mesh.positions[index + 2]);
      }
      mgl.end();
    }
    mgl.bakedTexMatrix0 = null;
  }

  _drawWireframe(mesh) {
    const { mgl } = this;
    // 0x404bc0 resubmits the triangle index stream as GL_LINES. OpenGL pairs
    // consecutive indices; it does not expand every triangle into three
    // edges, so preserve that cross-triangle pairing here.
    const floatsPerBatch = 65534 * 3;   // one draw, as glDrawElements
    for (let batchStart = 0; batchStart < mesh.positions.length;
      batchStart += floatsPerBatch) {
      const batchEnd = Math.min(mesh.positions.length, batchStart + floatsPerBatch);
      mgl.begin(mgl.LINES);
      for (let index = batchStart; index + 5 < batchEnd; index += 6) {
        mgl.vertex3(mesh.positions[index], mesh.positions[index + 1], mesh.positions[index + 2]);
        mgl.vertex3(
          mesh.positions[index + 3], mesh.positions[index + 4], mesh.positions[index + 5],
        );
      }
      mgl.end();
    }
  }

  // ---- REMASTER ONLY (mgl.meshDetail > 1; refine-metaballs.js). The fine stream, as prebuilt
  // immediate records (refine.js submitImmediate): per corner the normal (and, textured, the
  // texcoord 0x404a45's matrix makes of it), every other attribute the current state — what
  // _drawMesh's per-corner calls would record. The state is left where those calls would leave it.
  _drawFineMesh(positions, normals, camera, { textureCoordinates = false } = {}) {
    const { mgl } = this;
    const L = immediateLayout(mgl), S = L.stride, n = positions.length / 3;
    if (!this.surfaceBlock || this.surfaceBlock.length < n * S) this.surfaceBlock = new Float32Array(n * S);
    const B = this.surfaceBlock, m = textureCoordinates ? energiaMode4TextureMatrix(camera) : null;
    const uv0 = mgl.curUV[0], uv1 = mgl.curUV[1], color = mgl.curColor;
    let u = uv0[0], v = uv0[1];
    for (let i = 0; i < n; i++) {
      const o = i * S, x = normals[i * 3], y = normals[i * 3 + 1], z = normals[i * 3 + 2];
      if (m) {
        u = Math.fround(x * m[0] + y * m[4] + z * m[8] + m[12]);
        v = Math.fround(x * m[1] + y * m[5] + z * m[9] + m[13]);
      }
      B[o + L.pos] = positions[i * 3]; B[o + L.pos + 1] = positions[i * 3 + 1]; B[o + L.pos + 2] = positions[i * 3 + 2];
      B[o + L.uv0] = u; B[o + L.uv0 + 1] = v; B[o + L.uv1] = uv1[0]; B[o + L.uv1 + 1] = uv1[1];
      B[o + L.color] = color[0]; B[o + L.color + 1] = color[1]; B[o + L.color + 2] = color[2]; B[o + L.color + 3] = color[3];
      B[o + L.normal] = x; B[o + L.normal + 1] = y; B[o + L.normal + 2] = z;
    }
    mgl.bakedTexMatrix0 = m ? { m } : null;
    for (let start = 0; start < n; start += 65535) submitImmediate(mgl, mgl.TRIANGLES, B, start, Math.min(65535, n - start));
    mgl.bakedTexMatrix0 = null;
    if (n) {
      mgl.normal3(normals[n * 3 - 3], normals[n * 3 - 2], normals[n * 3 - 1]);
      if (m) mgl.texCoord2(u, v);
    }
  }

  // The shell: the surface pass's block again (same positions, same normals, the wireframe used
  // its own), recoloured with the current colour. Its texcoords stay the surface's, where
  // _drawMesh would repeat the last one — invisible: texturing is off for this pass (0x406ed0).
  _drawFineShell(n) {
    const { mgl } = this;
    const L = immediateLayout(mgl), S = L.stride, B = this.surfaceBlock, color = mgl.curColor;
    for (let i = 0; i < n; i++) {
      const o = i * S + L.color;
      B[o] = color[0]; B[o + 1] = color[1]; B[o + 2] = color[2]; B[o + 3] = color[3];
    }
    for (let start = 0; start < n; start += 65535) submitImmediate(mgl, mgl.TRIANGLES, B, start, Math.min(65535, n - start));
  }

  _drawFineWireframe(lines) {
    const { mgl } = this;
    const L = immediateLayout(mgl), S = L.stride, n = lines.length / 3;
    if (!this.lineBlock || this.lineBlock.length < n * S) this.lineBlock = new Float32Array(n * S);
    const B = this.lineBlock, uv0 = mgl.curUV[0], uv1 = mgl.curUV[1], color = mgl.curColor, nrm = mgl.curNormal;
    for (let i = 0; i < n; i++) {
      const o = i * S;
      B[o + L.pos] = lines[i * 3]; B[o + L.pos + 1] = lines[i * 3 + 1]; B[o + L.pos + 2] = lines[i * 3 + 2];
      B[o + L.uv0] = uv0[0]; B[o + L.uv0 + 1] = uv0[1]; B[o + L.uv1] = uv1[0]; B[o + L.uv1 + 1] = uv1[1];
      B[o + L.color] = color[0]; B[o + L.color + 1] = color[1]; B[o + L.color + 2] = color[2]; B[o + L.color + 3] = color[3];
      B[o + L.normal] = nrm[0]; B[o + L.normal + 1] = nrm[1]; B[o + L.normal + 2] = nrm[2];
    }
    // a remaster's wide lines become quads, 4 vertices a segment (MiniGL._drawWideLines): half the
    // buffer per batch. Line batches split anywhere on a pair boundary without changing a pixel.
    for (let start = 0; start < n; start += 32766) submitImmediate(mgl, mgl.LINES, B, start, Math.min(32766, n - start));
  }

  /** `calls`: this mode's call sequence so far, [{t, previous}] (integrating-clock.js). */
  render(calls) {
    if (!calls?.length) return null;
    this.simulation.replay(calls);
    // 0x406ed0: camera at [0x556c20] − [0x556c04], the PREVIOUS call's clock
    const localSeconds = Math.fround(calls.at(-1).previous - this.simulation.start);
    const camera = energiaMode4Camera(localSeconds);
    // 0x404610 (mode4-polygonizer.js, bit-identical to the trace's arrays in s145), expanded
    // through its index list: the three draws submit the same indices.
    const indexed = buildEnergiaMode4Polygons(this.simulation.list);
    const mesh = expandIndexed(indexed);
    const { mgl } = this;
    // ?remaster: the same blobs, smoother; the wireframe the same pairs (refine-metaballs.js)
    // At most 2 subdivisions, whatever the render scale: every new point sits ON the field, so k=2
    // already reads round at 1920x1440, and k=3 put this part over a 16 ms frame (bench-remaster.mjs
    // 136–156 s, 2026-12-04: sync median 17.6 ms at k=3, 13.9 at k=2; frames compared by eye).
    const detail = Math.min(mgl.meshDetail ?? 1, METABALL_MAX_DETAIL);
    const fine = detail > 1 ? refineMetaballMesh(indexed, this.simulation.list, detail, this.refineScratch ??= {}) : null;
    if (fine) this.refinedRenders = (this.refinedRenders ?? 0) + 1;   // read by remaster-native
    this.fineStats = fine && { detail, coarseTriangles: fine.coarseTriangles, fineTriangles: fine.fineTriangles,
      linePairs: Math.floor(indexed.indices.length / 2), lineSegments: fine.lineSegments };
    const aspect = mgl.gl.drawingBufferWidth / mgl.gl.drawingBufferHeight;
    // 0x406f61 glFrustum, 0x406f7c glScaled(1, 1, −1) on the PROJECTION
    const projection = new Mat4().frustum(-aspect, aspect, -1, 1, 1, 2000).scale(1, 1, -1);
    const modelView = new Mat4()
      .translate(0, 0, camera.distance)
      .rotate(camera.rotation[0], 1, 0, 0)
      .rotate(camera.rotation[1], 0, 1, 0)
      .translate(...camera.translation);
    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadMatrix(projection);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadMatrix(modelView);
    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(true);
    mgl.texGenSphereMap(false);
    mgl.matrixMode(mgl.TEXTURE);
    mgl.loadIdentity();
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.enableFog(false);
    mgl.enableCullFace(true);
    mgl.enableDepthTest(true);
    mgl.depthFunc(mgl.LEQUAL);
    mgl.depthMask(true);
    mgl.enableLighting(false);
    mgl.enableBlend(false);
    mgl.bindTexture(this.primary);
    // The executable calls glTexEnvf(GL_TEXTURE_2D, GL_TEXTURE_ENV_MODE, GL_ADD) (trace s145 call
    // 21251) — target GL_TEXTURE_2D, not GL_TEXTURE_ENV, so GL raises GL_INVALID_ENUM and the
    // call does nothing. No glTexEnv in the show names a valid target (0 in every recorded
    // window; 24–30 invalid ones per mode-4 window), so the environment is GL's default,
    // MODULATE, throughout: with glColor3f(1,1,1) (call 21235) the surface is the sotku2 texel
    // alone — what the capture shows, and what the Mesa replay of the trace draws. The
    // call-stream gate holds the unit-0 env mode per draw (parse-apitrace.mjs `env0`).
    mgl.texEnv({ mode: 'modulate' });
    mgl.color4(1, 1, 1, 1);
    if (fine) this._drawFineMesh(fine.positions, fine.normals, camera, { textureCoordinates: true });
    else this._drawMesh(mesh, camera, { textureCoordinates: true });

    // 0x404bc0 repeats the triangle index stream as GL_LINES in opaque black.
    mgl.enableTexture(false);
    mgl.color4(0, 0, 0, 1);   // lighting stays off (0x406ed0 path: glDisable(GL_LIGHTING), never enabled)
    if (fine) this._drawFineWireframe(fine.lines);
    else this._drawWireframe(mesh);

    // The executable binds water2.jpg, then disables texturing and draws an
    // enlarged black shell. This displaced cover is what leaves the inner
    // sotku2 surface showing through in irregular metallic islands.
    mgl.bindTexture(this.reflection);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadMatrix(modelView.clone().scale(
      NATIVE_BLACK_SHELL_SCALE, NATIVE_BLACK_SHELL_SCALE, NATIVE_BLACK_SHELL_SCALE,
    ));
    mgl.enableTexture(false);
    mgl.color4(0, 0, 0, 1);
    if (fine) this._drawFineShell(fine.positions.length / 3);
    else this._drawMesh(mesh, camera);

    mgl.enableBlend(false);
    mgl.loadIdentity();
    return { localSeconds, camera, particleCount: this.simulation.list.length, mesh };
  }
}
