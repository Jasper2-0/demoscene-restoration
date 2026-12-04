import { buildEnergiaHardcodedCylinder } from './hardcoded-cylinder.js';
import { refineCylinderPositions, immediateLayout, submitImmediate } from './refine.js';

const SEGMENTS = 40;   // length and radial, +0x1c = +0x20 = 0x28

const MAP_SIZE = 256;
const MAP_PERIOD = 255;
const FIRST_ALPHA = Math.fround(0.8999999761581421);
const SECOND_ALPHA = Math.fround(0.3100000023841858);
const THIRD_ALPHA = Math.fround(0.531000018119812);

function roundToNearestEven(value) {
  const lower = Math.floor(value);
  const fraction = value - lower;
  if (fraction < 0.5) return lower;
  if (fraction > 0.5) return lower + 1;
  return (lower & 1) === 0 ? lower : lower + 1;
}

function sampleMap(bytes, u, v, scaleU, scaleV, offsetU, offsetV) {
  const mappedU = Math.fround(u * scaleU * MAP_SIZE + offsetU);
  const mappedV = Math.fround(v * scaleV * MAP_SIZE + offsetV);
  const roundedU = roundToNearestEven(mappedU);
  const roundedV = roundToNearestEven(mappedV);
  const baseU = ((roundedU % MAP_PERIOD) + MAP_PERIOD) % MAP_PERIOD;
  const baseV = ((roundedV % MAP_PERIOD) + MAP_PERIOD) % MAP_PERIOD;
  const fractionU = mappedU - roundedU;
  const fractionV = mappedV - roundedV;
  const offset = baseV * MAP_SIZE + baseU;
  const upper = bytes[offset] * (1 - fractionU) + bytes[offset + 1] * fractionU;
  const lower = bytes[offset + MAP_SIZE] * (1 - fractionU)
    + bytes[offset + MAP_SIZE + 1] * fractionU;
  return upper * (1 - fractionV) + lower * fractionV;
}

function displaceStage(source, destination, texcoords, bytes, settings, weights = null) {
  for (let vertex = 0; vertex < texcoords.length / 2; vertex++) {
    const x = source[vertex * 3];
    const y = source[vertex * 3 + 1];
    const z = source[vertex * 3 + 2];
    const sample = sampleMap(
      bytes,
      texcoords[vertex * 2],
      texcoords[vertex * 2 + 1],
      settings.scaleU,
      settings.scaleV,
      settings.offsetU,
      settings.offsetV,
    );
    const normalized = Math.fround(sample * Math.fround(1 / 255));
    const length = Math.hypot(x, y, z) || 1;
    const factor = 1 + sample * settings.amplitude / (length * 255);
    destination[vertex * 3] = Math.fround(x * factor);
    destination[vertex * 3 + 1] = Math.fround(y * factor);
    destination[vertex * 3 + 2] = Math.fround(z * factor);
    if (weights) weights[vertex] = Math.fround(normalized * normalized);
  }
}

/** Exact dynamic channels written by 0x40f570 into its DISP2/wave modifiers. */
export function energiaLateCylinderState(seconds) {
  const time = Math.fround(seconds);
  const sine = Math.sin(time * 0.1);
  const cosine = Math.cos(time * 0.16);
  return {
    rotation: Math.fround(time * 32),
    disp: {
      scaleU: Math.fround(Math.abs(sine * 10)),
      scaleV: Math.fround(Math.abs(cosine * 3)),
      offsetU: 0,
      offsetV: 0,
      amplitude: 64,
    },
    wave: {
      scaleU: Math.fround(Math.abs(sine * 3)),
      scaleV: Math.fround(Math.abs(cosine * 10)),
      offsetU: Math.fround(time * 32),
      offsetV: Math.fround(time * 53),
      amplitude: 114,
    },
  };
}

/** Apply the two linked native modifiers and retain the final position.w field. */
export function deformEnergiaLateCylinder(
  geometry, dispBytes, waveBytes, seconds,
  scratch = null, destination = null, weights = null,
) {
  if (dispBytes.byteLength !== MAP_SIZE * MAP_SIZE
      || waveBytes.byteLength !== MAP_SIZE * MAP_SIZE) {
    throw new Error('Energia late cylinder expects DISP2.raw and wave1.raw as 256x256 maps');
  }
  const state = energiaLateCylinderState(seconds);
  const intermediate = scratch ?? new Float32Array(geometry.positions.length);
  const result = destination ?? new Float32Array(geometry.positions.length);
  const resultWeights = weights ?? new Float32Array(geometry.positions.length / 3);
  displaceStage(geometry.positions, intermediate, geometry.texcoords, dispBytes, state.disp);
  displaceStage(intermediate, result, geometry.texcoords, waveBytes, state.wave, resultWeights);
  return { positions: result, weights: resultWeights, state };
}

/**
 * REMASTER ONLY (`?remaster`, detail k > 1). The fine mesh's triangle soup, from the ORIGINAL
 * displaced mesh: positions spline-refined (refine.js) through every original vertex, and each
 * fine corner's colour and alpha evaluated — by barycentric weights — on the COARSE triangle that
 * contains it, from that triangle's own per-corner values (brightness weight·(corner 2 ? ½ : 1),
 * alphas 0.9 / 0.31 / 0.531). So the shading gradients keep the original triangles' scale and
 * pattern exactly; refining them per fine triangle turned them into fine hatching (2026-12-04).
 */
export function buildFineLateCylinderTriangles(
  fine, k, coarsePositions, coarseWeights, finePositions, expandedPositions, colors, map = null,
) {
  refineCylinderPositions(coarsePositions, SEGMENTS, SEGMENTS, k, finePositions);
  if (map) {
    // The fast path (2026-12-04): the corner → coarse-triangle mapping and the alphas depend only
    // on the mesh layout (fineLateCylinderMap, once per detail); the same expressions as below.
    const { vertex, srcA, srcB, srcC, w0, w1, w2, alpha } = map;
    for (let out = 0; out < vertex.length; out++) {
      const v = vertex[out];
      const b0 = Math.fround(coarseWeights[srcA[out]] * 1), b1 = Math.fround(coarseWeights[srcB[out]] * 1);
      const b2 = Math.fround(coarseWeights[srcC[out]] * 0.5);
      const br = w0[out] * b0 + w1[out] * b1 + w2[out] * b2;
      expandedPositions[out * 3] = finePositions[v * 3];
      expandedPositions[out * 3 + 1] = finePositions[v * 3 + 1];
      expandedPositions[out * 3 + 2] = finePositions[v * 3 + 2];
      colors[out * 4] = br; colors[out * 4 + 1] = br; colors[out * 4 + 2] = br;
      colors[out * 4 + 3] = alpha[out];
    }
    return;
  }
  const stride = SEGMENTS + 1, fineStride = SEGMENTS * k + 1;
  const alphas = [FIRST_ALPHA, SECOND_ALPHA, THIRD_ALPHA];
  const idx = fine.indices;
  for (let t = 0; t < idx.length; t += 3) {
    // the coarse cell and triangle that hold this fine triangle (by its centroid)
    let rs = 0, cs = 0;
    for (let j = 0; j < 3; j++) { rs += Math.floor(idx[t + j] / fineStride); cs += idx[t + j] % fineStride; }
    const R = Math.min(Math.floor(rs / 3 / k), SEGMENTS - 2), C = Math.min(Math.floor(cs / 3 / k), SEGMENTS - 1);
    const lower = (rs / 3 / k - R) >= (cs / 3 / k - C);   // (a, b, d) when fr ≥ fc, else (a, d, c)
    const a = R * stride + C, b = (R + 1) * stride + C, c = R * stride + C + 1, d = (R + 1) * stride + C + 1;
    const corners = lower ? [a, b, d] : [a, d, c];
    const bright = corners.map((src, n) => Math.fround(coarseWeights[src] * (n === 2 ? 0.5 : 1)));
    for (let j = 0; j < 3; j++) {
      const v = idx[t + j], out = t + j;
      const fr = Math.floor(v / fineStride) / k - R, fc = (v % fineStride) / k - C;
      const w = lower ? [1 - fr, fr - fc, fc] : [1 - fc, fr, fc - fr];
      const br = w[0] * bright[0] + w[1] * bright[1] + w[2] * bright[2];
      expandedPositions[out * 3] = finePositions[v * 3];
      expandedPositions[out * 3 + 1] = finePositions[v * 3 + 1];
      expandedPositions[out * 3 + 2] = finePositions[v * 3 + 2];
      colors[out * 4] = br; colors[out * 4 + 1] = br; colors[out * 4 + 2] = br;
      colors[out * 4 + 3] = w[0] * alphas[0] + w[1] * alphas[1] + w[2] * alphas[2];
    }
  }
}

/** The layout-only half of buildFineLateCylinderTriangles, computed once per detail. */
export function fineLateCylinderMap(fine, k) {
  const stride = SEGMENTS + 1, fineStride = SEGMENTS * k + 1;
  const alphas = [FIRST_ALPHA, SECOND_ALPHA, THIRD_ALPHA];
  const idx = fine.indices, n = idx.length;
  const m = { vertex: new Int32Array(n), srcA: new Int32Array(n), srcB: new Int32Array(n), srcC: new Int32Array(n),
    w0: new Float64Array(n), w1: new Float64Array(n), w2: new Float64Array(n), alpha: new Float64Array(n) };
  for (let t = 0; t < n; t += 3) {
    let rs = 0, cs = 0;
    for (let j = 0; j < 3; j++) { rs += Math.floor(idx[t + j] / fineStride); cs += idx[t + j] % fineStride; }
    const R = Math.min(Math.floor(rs / 3 / k), SEGMENTS - 2), C = Math.min(Math.floor(cs / 3 / k), SEGMENTS - 1);
    const lower = (rs / 3 / k - R) >= (cs / 3 / k - C);
    const a = R * stride + C, b = (R + 1) * stride + C, c = R * stride + C + 1, d = (R + 1) * stride + C + 1;
    const corners = lower ? [a, b, d] : [a, d, c];
    for (let j = 0; j < 3; j++) {
      const v = idx[t + j], out = t + j;
      const fr = Math.floor(v / fineStride) / k - R, fc = (v % fineStride) / k - C;
      const w = lower ? [1 - fr, fr - fc, fc] : [1 - fc, fr, fc - fr];
      m.vertex[out] = v; m.srcA[out] = corners[0]; m.srcB[out] = corners[1]; m.srcC[out] = corners[2];
      m.w0[out] = w[0]; m.w1[out] = w[1]; m.w2[out] = w[2];
      m.alpha[out] = w[0] * alphas[0] + w[1] * alphas[1] + w[2] * alphas[2];
    }
  }
  return m;
}

export function buildEnergiaLateCylinderTriangles(
  geometry, positions, weights, expandedPositions = null, colors = null,
) {
  const vertexCount = geometry.indices.length;
  const resultPositions = expandedPositions ?? new Float32Array(vertexCount * 3);
  const resultColors = colors ?? new Float32Array(vertexCount * 4);
  for (let output = 0; output < vertexCount; output++) {
    const source = geometry.indices[output];
    const corner = output % 3;
    const brightness = Math.fround(weights[source] * (corner === 2 ? 0.5 : 1));
    resultPositions[output * 3] = positions[source * 3];
    resultPositions[output * 3 + 1] = positions[source * 3 + 1];
    resultPositions[output * 3 + 2] = positions[source * 3 + 2];
    resultColors[output * 4] = brightness;
    resultColors[output * 4 + 1] = brightness;
    resultColors[output * 4 + 2] = brightness;
    resultColors[output * 4 + 3] = corner === 0
      ? FIRST_ALPHA : (corner === 1 ? SECOND_ALPHA : THIRD_ALPHA);
  }
  return { positions: resultPositions, colors: resultColors };
}

/** Energia's final compiled six-pass displaced-cylinder layer at 0x40f570. */
export class EnergiaLateCylinderEffect {
  constructor(mgl, dispBytes, waveBytes, texture) {
    this.mgl = mgl;
    this.dispBytes = dispBytes;
    this.waveBytes = waveBytes;
    this.texture = texture;
    const gl = mgl.gl;
    this.positionBuffer = gl.createBuffer();
    this.texcoordBuffer = gl.createBuffer();
    this.colorBuffer = gl.createBuffer();
    this._setDetail(1);
  }

  /** Build (or, under ?remaster, rebuild at mgl.meshDetail) the mesh and its scratch arrays. */
  _setDetail(detail) {
    const { mgl } = this;
    this.detail = detail;
    // 0x40f570 fills the SAME builder struct with its own numbers — +0x14
    // 0x43fa0000 (500), +0x18 0x42a00000 (80), +0x1c = +0x20 = 0x28 (40) — so the
    // length and radius are stated here now that they are no longer this effect's
    // values masquerading as the builder's defaults. See hardcoded-cylinder.js.
    // `geometry` is always the ORIGINAL mesh — it is what gets displaced. Under ?remaster
    // (detail > 1) `fine` supplies the refined layout, texcoords and indices that are drawn.
    this.geometry = buildEnergiaHardcodedCylinder({
      lengthSegments: SEGMENTS,
      radialSegments: SEGMENTS,
      length: 500,
      radius: 80,
    });
    this.fine = detail === 1 ? null : buildEnergiaHardcodedCylinder({
      lengthSegments: SEGMENTS, radialSegments: SEGMENTS, length: 500, radius: 80, detail,
    });
    this.fineMap = this.fine ? fineLateCylinderMap(this.fine, detail) : null;   // layout only, once
    const drawn = this.fine ?? this.geometry;
    this.scratch = new Float32Array(this.geometry.positions.length);
    this.positions = new Float32Array(this.geometry.positions.length);
    this.weights = new Float32Array(this.geometry.positions.length / 3);
    this.finePositions = this.fine ? new Float32Array(this.fine.positions.length) : null;
    this.expandedPositions = new Float32Array(drawn.indices.length * 3);
    this.colors = new Float32Array(drawn.indices.length * 4);
    this.expandedTexcoords = new Float32Array(drawn.indices.length * 2);
    for (let output = 0; output < drawn.indices.length; output++) {
      const source = drawn.indices[output];
      this.expandedTexcoords[output * 2] = drawn.texcoords[source * 2];
      this.expandedTexcoords[output * 2 + 1] = drawn.texcoords[source * 2 + 1];
    }

    const gl = mgl.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texcoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.expandedTexcoords, gl.STATIC_DRAW);
  }

  _bindGeometry() {
    const { mgl } = this;
    const gl = mgl.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.expandedPositions, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(mgl.aPos);
    gl.vertexAttribPointer(mgl.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texcoordBuffer);
    gl.enableVertexAttribArray(mgl.aUV[0]);
    gl.vertexAttribPointer(mgl.aUV[0], 2, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(mgl.aUV[1]);
    gl.vertexAttrib2f(mgl.aUV[1], 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.colors, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(mgl.aColor);
    gl.vertexAttribPointer(mgl.aColor, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1i(mgl.uUseVertexColor, 1);
    if (mgl.aNormal >= 0) {
      gl.disableVertexAttribArray(mgl.aNormal);
      gl.vertexAttrib3f(mgl.aNormal, 0, 0, 1);
    }
  }

  render(seconds) {
    const { mgl } = this;
    const gl = mgl.gl;
    const detail = mgl.meshDetail ?? 1;   // ?remaster only; 1 on the authentic path
    if (detail !== this.detail) this._setDetail(detail);
    const { state } = deformEnergiaLateCylinder(
      this.geometry,
      this.dispBytes,
      this.waveBytes,
      seconds,
      this.scratch,
      this.positions,
      this.weights,
    );
    if (this.fine) {
      buildFineLateCylinderTriangles(
        this.fine, this.detail, this.positions, this.weights, this.finePositions,
        this.expandedPositions, this.colors, this.fineMap,
      );
    } else {
      buildEnergiaLateCylinderTriangles(
        this.geometry,
        this.positions,
        this.weights,
        this.expandedPositions,
        this.colors,
      );
    }

    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const aspect = height / width;
    mgl.viewport(0, 0, width, height);
    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadIdentity();
    mgl.frustum(-0.5, 0.5, -aspect * 0.5, aspect * 0.5, 1, 5000);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadIdentity();

    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(true);
    mgl.bindTexture(this.texture);
    mgl.texGenSphereMap(false);
    mgl.texEnv({ mode: 'modulate' });
    mgl.matrixMode(mgl.TEXTURE);
    mgl.loadIdentity();
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    mgl.enableCullFace(false);
    mgl.enableDepthTest(false);
    mgl.depthMask(false);
    mgl.translate(0, 0, -700);
    mgl.rotate(state.rotation, 0, 1, 1);
    mgl.rotate(180, 1, 0, 0);
    // Six immediate-mode copies, as the executable submits them (glBegin(GL_TRIANGLES), per
    // corner glColor4f / glNormal3fv / glTexCoord2fv / glVertex3fv), and after EACH copy
    // glScalef(0.8, 0.8, 0.8) then glRotatef(30, 0, 1, 0) (call-stream s250: 491517–491518).
    // The port used to rotate only, and drew through raw gl.drawArrays the recorder never saw.
    const n = (this.fine ?? this.geometry).indices.length;
    const P = this.expandedPositions, C = this.colors, T = this.expandedTexcoords;
    // One batch per copy, as recorded. A ?remaster mesh can exceed MiniGL's 65536-vertex
    // immediate buffer, so only then is a copy split — at a triangle boundary, which GL_TRIANGLES
    // permits without changing a pixel.
    const batch = this.detail === 1 ? n : 60000;
    if (this.fine) {
      // ?remaster: the same records vertex3 would write (refine.js submitImmediate), built once
      // and submitted for all six copies — 6 × n per-corner calls were most of this frame's CPU.
      const L = immediateLayout(mgl), S = L.stride;
      const block = (this.block?.length === n * S) ? this.block : (this.block = new Float32Array(n * S));
      const uv1 = mgl.curUV[1], nrm = mgl.curNormal;
      for (let v = 0; v < n; v++) {
        const o = v * S;
        block[o + L.pos] = P[v * 3]; block[o + L.pos + 1] = P[v * 3 + 1]; block[o + L.pos + 2] = P[v * 3 + 2];
        block[o + L.uv0] = T[v * 2]; block[o + L.uv0 + 1] = T[v * 2 + 1];
        block[o + L.uv1] = uv1[0]; block[o + L.uv1 + 1] = uv1[1];
        block[o + L.color] = C[v * 4]; block[o + L.color + 1] = C[v * 4 + 1];
        block[o + L.color + 2] = C[v * 4 + 2]; block[o + L.color + 3] = C[v * 4 + 3];
        block[o + L.normal] = nrm[0]; block[o + L.normal + 1] = nrm[1]; block[o + L.normal + 2] = nrm[2];
      }
      for (let copy = 0; copy < 6; copy++) {
        for (let start = 0; start < n; start += batch) submitImmediate(mgl, mgl.TRIANGLES, block, start, Math.min(batch, n - start));
        mgl.scale(0.8, 0.8, 0.8);
        mgl.rotate(30, 0, 1, 0);
      }
      // leave the current colour / texcoord where the per-corner calls would have
      mgl.color4(C[(n - 1) * 4], C[(n - 1) * 4 + 1], C[(n - 1) * 4 + 2], C[(n - 1) * 4 + 3]);
      mgl.texCoord2(T[(n - 1) * 2], T[(n - 1) * 2 + 1]);
    } else for (let copy = 0; copy < 6; copy++) {
      for (let start = 0; start < n; start += batch) {
        mgl.begin(mgl.TRIANGLES);
        for (let v = start; v < Math.min(start + batch, n); v++) {
          mgl.color4(C[v * 4], C[v * 4 + 1], C[v * 4 + 2], C[v * 4 + 3]);
          mgl.texCoord2(T[v * 2], T[v * 2 + 1]);
          mgl.vertex3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
        }
        mgl.end();
      }
      mgl.scale(0.8, 0.8, 0.8);
      mgl.rotate(30, 0, 1, 0);
    }

    mgl.activeTexture(0);
    mgl.enableTexture(false);
    mgl.enableDepthTest(true);
    mgl.depthMask(true);
    mgl.enableBlend(true);
  }
}
