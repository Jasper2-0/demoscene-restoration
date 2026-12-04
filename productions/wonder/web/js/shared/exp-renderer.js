import {
  buildMeshGeometry, buildWonderVertexNormals, wonderFacingFlags, wonderFacingIndices,
  wonderFacingIndicesFromGeometry,
  WONDER_FACING_FIT,
} from './mesh-geometry.js';
import { perspectiveMatrix, sampleScene } from './scene.js';

function transformPoint(matrix, point) {
  const m = matrix.m;
  return [
    point[0] * m[0] + point[1] * m[4] + point[2] * m[8] + m[12],
    point[0] * m[1] + point[1] * m[5] + point[2] * m[9] + m[13],
    point[0] * m[2] + point[1] * m[6] + point[2] * m[10] + m[14],
  ];
}

/**
 * Reproduce Wonder's software-generated 2D environment coordinates from
 * Wonder's mesh update routine at 0x40752a-0x40762a. Unlike GL_SPHERE_MAP,
 * this is a linear projection of the eye-space normal. Each model-view basis
 * is divided by its scale before the half-range/bias transform.
 */
export function wonderEnvironmentTexcoords(normals, modelViewMatrix, scale = [1, 1, 1], output = null) {
  const m = modelViewMatrix.m ?? modelViewMatrix;
  const result = output ?? new Float32Array((normals.length / 3) * 2);
  // 0x0040755f-0x004075d0 divides each matrix ROW by twice ITS OWN scale, and
  // only the first two columns of each, because only eyeX and eyeY are used:
  //
  //   [ESP+0x64] doubled -> divides m0 and m1     (row 0)
  //   [ESP+0x68] doubled -> divides m4 and m5     (row 1)
  //   [ESP+0x6c] doubled -> divides m8 and m9     (row 2)
  //
  // The previous form divided each COLUMN by one scale — eyeX by 2*scaleX and
  // eyeY by 2*scaleY — which agrees only when the scale is uniform. woah3's
  // meshes are not uniformly scaled, and this path feeds the second texture unit,
  // so the error showed up as a large brightness excess rather than as skew.
  const s0 = 2 * (scale[0] || 1);
  const s1 = 2 * (scale[1] || 1);
  const s2 = 2 * (scale[2] || 1);
  for (let vertex = 0; vertex < normals.length / 3; vertex++) {
    const nx = normals[vertex * 3];
    const ny = normals[vertex * 3 + 1];
    const nz = normals[vertex * 3 + 2];
    const eyeX = nx * m[0] / s0 + ny * m[4] / s1 + nz * m[8] / s2;
    const eyeY = nx * m[1] / s0 + ny * m[5] / s1 + nz * m[9] / s2;
    result[vertex * 2] = eyeX + 0.5;
    result[vertex * 2 + 1] = -(eyeY + 0.5);
  }
  return result;
}

export class ExpSceneRenderer {
  // facingCull: 'fitted' uses the superseded load-time fit (the shipping default
  // for woah3, because it still renders it best); true uses the PROVEN per-frame
  // rule; false/null disables rejection entirely.
  constructor(mgl, scene, assets, { lighting = false, sphereMap = false, facingCull = null } = {}) {
    this.mgl = mgl;
    this.scene = scene;
    this.assets = assets;
    this.lighting = lighting;
    this.sphereMap = sphereMap;
    const wonder = scene.variant === 'wonder';
    this.geometries = scene.meshes.map((mesh) => buildMeshGeometry(mesh, {
      wonderNormals: wonder,
      facingCull: facingCull === 'fitted' ? WONDER_FACING_FIT : null,
    }));
    // Wonder rejects triangles per frame from a per-vertex camera-facing flag
    // (wonderFacingFlags). `facingCull: false` disables it. The normals are built
    // once; the flags and surviving index list are rebuilt per frame into scratch
    // buffers so a long sequence does not allocate per mesh per frame.
    this.facing = wonder && facingCull === true;
    this.facingNormals = this.facing ? scene.meshes.map(buildWonderVertexNormals) : null;
    this.facingFlags = this.facing ? scene.meshes.map(() => null) : null;
    this.facingIndices = this.facing ? scene.meshes.map(() => null) : null;
    this.envNormals = scene.meshes.map(() => null);
    this.materialTextures = [];
  }

  async prepare() {
    for (let materialIndex = 0; materialIndex < this.scene.materials.length; materialIndex++) {
      const material = this.scene.materials[materialIndex];
      const textures = [];
      for (let unit = 0; unit < Math.min(2, material.textureNames.length); unit++) {
        const name = material.textureNames[unit];
        const url = this.assets.resolve(name);
        if (!url || !/\.(?:jpe?g|png|bmp)$/i.test(url.pathname)) continue;
        const image = await this.assets.loadImage(name);
        this.mgl.activeTexture(unit);
        // Sunflower's OpenGL upload path sets GL_LINEAR for MIN/MAG and does
        // not construct mip levels; wrap remains the native GL_REPEAT default.
        textures[unit] = this.mgl.createTextureFromImage(image, false, false);
      }
      this.materialTextures[materialIndex] = textures;
    }
    this.mgl.activeTexture(0);
  }

  render(frame, {
    clear = true,
    cameraFrame = frame,
    meshIndices = null,
    materialTextureOffsets = null,
    materialTextureRotations = null,
    opacityScale = 1,
    materialOpacityScales = null,
    // Mirrors a runtime write of material[+0x94] = 1, which makes the gate at
    // 0x004076cd submit every triangle regardless of the per-vertex facing flag.
    bypassFacing = false,
    materialOpacityOverrides = null,
    materialColorOverrides = null,
    materialTextureOverrides = null,
    materialSphereMapUnits = null,
    materialEnvironmentMapUnits = null,
    meshMatrixOverrides = null,
    blendFuncOverride = null,
    depthTest = true,
    depthWrite = true,
    cullFaceOverride = null,
    projectionMatrix = null,
    modelViewMatrix = null,
    // Energia's scene flag [+0x1d] (set by 0x413150 for kurwa2, kurwa and freak): after every
    // mesh, 0x414be0 → 0x41b490 draws one GL_LINES segment per RENDER vertex from p to
    // p + length·d, coloured `color` at alpha `alpha` fading to 0. `directions[mesh][vertex]` is
    // the vertex record's +0x18 (supplied: its load-time rule is not recovered).
    // { length, color, alpha, directions } or null (off).
    normalLines = null,
    // Energia's 0x414a00: meshes whose material opacity > 0.999 ([0x437908]) are drawn FIRST,
    // qsorted (0x4149d0) ascending by the minimum z of their eight bounding-box corners in view
    // space; the rest follow in list order. Off by default (Wonder keeps list order).
    sortOpaqueByDepth = false,
    // Energia's 0x41b8c0 (always on: [0x440a34] = −1): every render vertex is lit ON THE CPU and
    // drawn with a colour array, no GL lighting. L = the scene's first light position (no light:
    // (0, 0, −1)), taken into mesh space by the inverse mesh matrix; colour = material ·
    // dot(d, unit(L − p)), UNCLAMPED (GL clamps per vertex), alpha = opacity. d is the vertex
    // record's +0x18 — `cpuLighting.directions[mesh]` (as normalLines) when known, else the
    // port's smoothed corner normal (an approximation: the +0x18 rule is not recovered).
    // Call-stream s90 colour arrays (apitrace --blobs): rms 4e-5 with the supplied directions.
    // { directions } or null (off).
    cpuLighting = null,
    alwaysBlend = false,
    // Energia's per-mesh 0x41bb50: once the show clock passes 230 s ([0x4379b8]) it issues
    // glDepthMask(1) before EVERY mesh, translucent ones included (call stream s183 at 231 s).
    forceDepthWrite = false,
    // Energia's 0x41bb50 hands GL the vertex record's +0x18 as the normal array (glNormalPointer,
    // stride 64), which GL_SPHERE_MAP consumes. Per mesh, per render vertex (as cpuLighting's
    // directions); null keeps the port's smoothed corner normals.
    normalDirections = null,
  } = {}) {
    const { mgl } = this;
    const sampled = sampleScene(this.scene, frame);
    const cameraSample = cameraFrame === frame ? sampled : sampleScene(this.scene, cameraFrame);
    const camera = cameraSample.camera;
    if (!camera) throw new Error('EXP scene has no camera');
    const width = mgl.gl.canvas.width;
    const height = mgl.gl.canvas.height;
    mgl.viewport(0, 0, width, height);
    mgl.enableDepthTest(depthTest);
    mgl.depthFunc(mgl.LEQUAL);
    mgl.depthMask(depthWrite);
    mgl.enableBlend(false);
    mgl.enableCullFace(false);
    mgl.color4(1, 1, 1, 1);
    if (clear) mgl.clear();

    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadMatrix(projectionMatrix
      ?? perspectiveMatrix(camera.fov, width / height, 1, 10000));
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadMatrix(modelViewMatrix ?? camera.viewMatrix);

    if (this.lighting && !cpuLighting) {
      mgl.enableLighting(true);
      mgl.setLights(sampled.lights.map((light) => ({
        pos: [...transformPoint(camera.viewMatrix, light.position), 1],
        diffuse: light.source.color.map((value) => value * light.source.multiplier),
      })));
    } else {
      mgl.enableLighting(false);
    }

    const selectedMeshes = meshIndices === null
      ? sampled.meshes.map((sampledMesh, index) => ({ sampledMesh, index }))
      : meshIndices.map((index) => ({ sampledMesh: sampled.meshes[index], index }));
    const drawOrder = sortOpaqueByDepth
      ? this._depthSortedOrder(selectedMeshes, sampled, modelViewMatrix ?? camera.viewMatrix,
        meshMatrixOverrides, materialOpacityOverrides)
      : selectedMeshes;
    drawOrder.forEach(({ sampledMesh, index }) => {
      if (!sampledMesh) throw new Error(`EXP mesh index ${index} is out of range`);
      const mesh = sampledMesh.source;
      const geometry = this.geometries[index];
      const textures = materialTextureOverrides?.get(mesh.materialIndex)
        ?? this.materialTextures[mesh.materialIndex] ?? [];
      const sampledMaterial = sampled.materials[mesh.materialIndex];
      const material = sampledMaterial?.source;
      const materialOpacityScale = materialOpacityScales?.get(mesh.materialIndex) ?? 1;
      const materialOpacity = (materialOpacityOverrides?.get(mesh.materialIndex)
        ?? sampledMaterial?.opacity ?? 1) * materialOpacityScale;
      const opacity = Math.max(0, Math.min(1, materialOpacity * opacityScale));
      // Wonder's unlit textured triangle callbacks (for example 0x4084b0)
      // emit one grayscale vertex intensity to all three glColor channels.
      // Supplied textured vertices saturate that intensity to white, leaving
      // the maps to carry authored colour. The untextured callbacks retain
      // material colour (notably the translucent black helper geometry).
      // Energia's animated material path and Wonder's lit scenes do too.
      const color = materialColorOverrides?.get(mesh.materialIndex)
        ?? (this.scene.variant === 'wonder' && !this.lighting && textures.some(Boolean)
          ? [1, 1, 1]
          : sampledMaterial?.diffuse ?? [1, 1, 1]);
      mgl.color4(color[0], color[1], color[2], opacity);
      const blendMode = material?.blendMode ?? 0;
      // The native callbacks at 0x408463/0x408580 compare the material's runtime +0x9c
      // opacity with 1.0 EXACTLY — `if (1.0 <= opacity) glDisable(GL_BLEND)`. The
      // threshold was 0.999 here, which is not the same test: end.js scales every
      // material by 0.9999999 (0x00433450), and that value blends natively while
      // failing a 0.999 comparison. DAT_004360c4 multiplies glColor alpha later and
      // does not participate in the enable decision.
      // Energia's per-mesh material call 0x415590 enables GL_BLEND UNCONDITIONALLY, then sets the
      // material's own factors — an opaque SRC_ALPHA/ONE_MINUS_SRC_ALPHA mesh still blends by its
      // colour-array alpha (call-stream s60). `alwaysBlend` selects that rule.
      mgl.enableBlend(alwaysBlend || Boolean(blendFuncOverride) || materialOpacity < 1 || blendMode !== 0);
      if (blendFuncOverride) mgl.blendFunc(...blendFuncOverride);
      // FOUR modes, not two. Wonder's renderer (0x004062xx, decompiled.c:6266-6273)
      // registers only 0 and 1, and this used to assert that 2 and 3 do not exist —
      // true of WONDER, and never true of the format. Energia's renderer
      // FUN_00414f40 maps all four (productions/energia/work/re/FORMATS.md):
      //   0 SRC_ALPHA/ONE_MINUS_SRC_ALPHA   2 SRC_COLOR/ONE
      //   1 SRC_ALPHA/ONE                   3 ONE_MINUS_SRC_ALPHA/ONE
      // No material in either production uses 2 or 3 today, so this changes no
      // pixel now; it stops the next scene that does from silently rendering as
      // mode 0.
      else if (blendMode === 1) mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
      else if (blendMode === 2) mgl.blendFunc(mgl.SRC_COLOR, mgl.ONE);
      else if (blendMode === 3) mgl.blendFunc(mgl.ONE_MINUS_SRC_ALPHA, mgl.ONE);
      else mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE_MINUS_SRC_ALPHA);
      // AN ADDITIVE MATERIAL DOES NOT WRITE DEPTH. depthMask was set once for the
      // whole frame, so an additive mesh occluded everything drawn after it —
      // which is how energia's kurwa2_scene managed to be WORSE than not drawing
      // at all (ablation: dropping it at show 63 is worth +0.1893).
      //
      // Measured from a real driver, not assumed: glretrace -D on the held frame
      // at show 63 reports, for the two materials the scenes use there,
      //   t20  SRC_ALPHA/ONE            GL_DEPTH_WRITEMASK GL_FALSE
      //   t23  SRC_ALPHA/ONE_MINUS_SRC  GL_DEPTH_WRITEMASK GL_TRUE
      // Two materials is two data points, and they are the only two fills in that
      // frame; if a third class ever contradicts "additive implies no depth write",
      // this is the line that is wrong.
      // The rule is DESTINATION FACTOR ONE, not "mode 1". Modes 1, 2 and 3 all
      // accumulate into the framebuffer and all three must leave depth alone;
      // keying on the mode number was right only while 2 and 3 were unimplemented.
      mgl.depthMask(forceDepthWrite
        || (depthWrite && !(blendMode === 1 || blendMode === 2 || blendMode === 3)));
      mgl.enableCullFace(cullFaceOverride ?? material?.doubleSided === false);
      const explicitEnvironmentUnits = materialEnvironmentMapUnits?.get(mesh.materialIndex);
      const nativeEnvironmentUnit = material?.mapMode && material?.maps?.[2]
        ? (material.maps[0] ? 1 : 0)
        : -1;
      const environmentUnits = explicitEnvironmentUnits
        ?? (nativeEnvironmentUnit < 0 ? null : new Set([nativeEnvironmentUnit]));
      for (let unit = 0; unit < 2; unit++) {
        mgl.activeTexture(unit);
        mgl.enableTexture(Boolean(textures[unit]));
        const sphereMapUnits = materialSphereMapUnits?.get(mesh.materialIndex);
        const environmentMap = material?.maps?.[2];
        const sphereMapped = sphereMapUnits
          ? sphereMapUnits.has(unit)
          : this.sphereMap && unit === 0 && Boolean(environmentMap);
        mgl.texGenSphereMap(Boolean(textures[unit]) && sphereMapped);
        if (textures[unit]) mgl.bindTexture(textures[unit]);
        mgl.texEnv({ mode: 'modulate' });
        mgl.matrixMode(mgl.TEXTURE);
        mgl.loadIdentity();
        // Wonder's renderer owns one animated UV offset pair and adds it to the
        // ordinary (unit-zero) coordinates.
        //
        // NOT a general rule about environment coordinates, though it reads like one:
        // the TWO-unit callback FUN_00408a70 (decompiled.c:6779-6803) leaves env
        // coordinates alone, but the SINGLE-texture environment callback FUN_00408bb0
        // (decompiled.c:6806-6829) adds the same material offsets to them. No current
        // Wonder material takes that path — it needs maps[0] empty and maps[2] set — so
        // nothing renders wrong today, but do not read this as "env never gets offset".
        if (sampledMaterial && unit === 0) {
          const override = materialTextureOffsets?.get(mesh.materialIndex);
          const offset = override ?? sampledMaterial.textureOffset;
          const rotation = materialTextureRotations?.get(mesh.materialIndex) ?? 0;
          if (rotation) mgl.translate(0.5, 0.5, 0);
          mgl.translate(offset[0], offset[1], 0);
          if (rotation) {
            mgl.rotate(rotation, 0, 0, 1);
            mgl.translate(-0.5, -0.5, 0);
          }
        }
      }
      mgl.activeTexture(0);
      mgl.matrixMode(mgl.MODELVIEW);
      mgl.pushMatrix();
      const overrideMatrix = typeof meshMatrixOverrides === 'function'
        ? meshMatrixOverrides(index, sampledMesh)
        : meshMatrixOverrides?.get(index);
      const meshMatrix = overrideMatrix ?? sampledMesh.matrix;
      mgl.multMatrix(meshMatrix);
      let environmentTexcoords = null;
      if (environmentUnits?.size) {
        const combinedModelView = (modelViewMatrix ?? camera.viewMatrix).clone().mult(meshMatrix);
        // 0x004075e4 reads the normal from the VERTEX at +0x3c/+0x40/+0x44 — the
        // ENGINE's smooth normal. buildWonderVertexNormals was measured to return
        // exactly its negation (dot = -1.0000 on 100% of vertices, against normals
        // dumped out of the running executable), so feeding its orientation here
        // mirrors U and V about the 0.5 bias and samples the wrong part of the
        // second texture. Negated once per mesh rather than per frame.
        if (this.scene.variant === 'wonder' && !this.envNormals[index]) {
          const src = geometry.nativeNormals;
          const dst = new Float32Array(src.length);
          for (let i = 0; i < src.length; i++) dst[i] = -src[i];
          this.envNormals[index] = dst;
        }
        environmentTexcoords = wonderEnvironmentTexcoords(
          this.scene.variant === 'wonder' ? this.envNormals[index] : geometry.normals,
          combinedModelView, sampledMesh.scale, geometry.environmentTexcoords);
        geometry.environmentTexcoords = environmentTexcoords;
      }
      // Clocal = inverse(objectMatrix) * cameraWorld, with NO sign correction.
      //
      // Verified against the oracle rather than guessed: at capture 102.88 the
      // executable submits 6408 / 2499 / 2472 / 2439 / 2388 / 1944 vertices for
      // woah3's Original, B2.LWO01-04 and QuadPatch, and this reproduces all eight
      // meshes EXACTLY (0.00% error). Two earlier attempts adopted a Z or YZ flip
      // because they searched over guessed frame numbers; computing the frames from
      // woah3's own clocks (camera local*10, object local*15) removes the freedom
      // that made a flip look necessary.
      let drawIndices = geometry.indices;
      // material[+0x94] != 0 bypasses rejection entirely (FUN_00407650 at
      // 0x004076cd). That runtime byte is loaded from the record's +0x84 at
      // 0x004015c0-0x004015c6 — the same byte exp.js reads as doubleSided — so
      // this is the port's name for the gate's own field, not a proxy.
      if (this.facing && !bypassFacing && material?.doubleSided !== true) {
        const c = transformPoint(meshMatrix.clone().inverse(), camera.position);
        // Read the CURRENT buffers, so a mesh a runtime modifier rewrote is tested
        // on the geometry the engine would actually have in its vertex array.
        this.facingIndices[index] = wonderFacingIndicesFromGeometry(
          geometry, c, this.facingIndices[index]);
        drawIndices = this.facingIndices[index];
      }
      const vertexColors = cpuLighting
        ? this._cpuLightColors(index, mesh, geometry, meshMatrix, sampled, color, opacity,
          cpuLighting.directions?.[index] ?? null)
        : null;
      const drawArgs = [
        geometry.positions,
        environmentUnits?.has(0) ? environmentTexcoords : geometry.texcoords,
        drawIndices, vertexColors,
        // the normal array is handed over with or without CPU lighting (0x41bb50 always sets
        // glNormalPointer to +0x18); with GL lighting off only texgen reads it.
        normalDirections?.[index] ? this._directionNormals(index, mesh, normalDirections[index]) : geometry.normals,
        null,
        environmentUnits?.has(1) ? environmentTexcoords : geometry.texcoords,
      ];
      // REMASTER HOOK. `refineDraw` is unset unless a production installs one (energia's
      // ?remaster sphere refinement); it may return finer arrays of the same layout, or null to
      // draw the original. Unset, this is the same drawElements call with the same arrays.
      const refined = this.refineDraw ? this.refineDraw(index, mesh, drawArgs) : null;
      mgl.drawElements(...(refined ?? drawArgs));
      mgl.popMatrix();
    });
    if (normalLines) this._normalLines(selectedMeshes, meshMatrixOverrides, normalLines);
    mgl.depthMask(true);
    return { ...sampled, camera };
  }

  // 0x41b490, per mesh in list order: LINE_SMOOTH, BLEND SRC_ALPHA/ONE, DEPTH_TEST on, textures
  // off, depth mask off, smooth shading, the mesh's modelview, line width 1. Lighting is left as
  // it is (the executable never enables it in these scenes).
  // The engine's render vertices (VERTEX array +0x300): one per distinct (position, texcoord)
  // corner pair, in first-appearance order through the face list — 210 for kurwa's 200
  // positions (call-stream s90: 32 of 32 checked starts agree). Without texcoords, per position.
  _renderVertexOrder(index, mesh) {
    this.renderVertexOrders ??= [];
    if (this.renderVertexOrders[index]) return this.renderVertexOrders[index];
    const seen = new Map(), order = [];
    const uv = mesh.texcoordCount > 0 ? mesh.texcoordIndices : null;
    for (let c = 0; c < mesh.indices.length; c++) {
      const key = uv ? `${mesh.indices[c]}:${uv[c]}` : mesh.indices[c];
      if (!seen.has(key)) { seen.set(key, order.length); order.push(mesh.indices[c]); }
    }
    this.renderVertexOrders[index] = order;
    return order;
  }

  // corner (face·3 + k, the geometry's expanded vertex) → render vertex (see _renderVertexOrder)
  _cornerRenderIndex(index, mesh) {
    this.cornerRenderIndices ??= [];
    if (this.cornerRenderIndices[index]) return this.cornerRenderIndices[index];
    const seen = new Map(), map = new Uint32Array(mesh.indices.length);
    const uv = mesh.texcoordCount > 0 ? mesh.texcoordIndices : null;
    for (let c = 0; c < mesh.indices.length; c++) {
      const key = uv ? `${mesh.indices[c]}:${uv[c]}` : mesh.indices[c];
      if (!seen.has(key)) seen.set(key, seen.size);
      map[c] = seen.get(key);
    }
    this.cornerRenderIndices[index] = map;
    return map;
  }

  // Per-render-vertex directions expanded to the geometry's corners (cached per mesh and array).
  _directionNormals(index, mesh, directions) {
    this.directionNormals ??= [];
    const cached = this.directionNormals[index];
    if (cached?.source === directions) return cached.normals;
    const order = this._renderVertexOrder(index, mesh);
    if (directions.length !== order.length) {
      throw new Error(`normal directions: mesh ${index} has ${order.length} render vertices, ${directions.length} directions`);
    }
    const corner = this._cornerRenderIndex(index, mesh);
    const normals = new Float32Array(corner.length * 3);
    for (let c = 0; c < corner.length; c++) normals.set(directions[corner[c]], 3 * c);
    this.directionNormals[index] = { source: directions, normals };
    return normals;
  }

  // 0x41b8c0 for one mesh, expanded to the geometry's corners (RGBA per corner).
  _cpuLightColors(index, mesh, geometry, meshMatrix, sampled, color, opacity, directions) {
    const world = sampled.lights[0]?.position ?? [0, 0, -1];
    const L = transformPoint(meshMatrix.clone().inverse(), world);
    const order = this._renderVertexOrder(index, mesh);
    const corner = this._cornerRenderIndex(index, mesh);
    if (directions && directions.length !== order.length) {
      throw new Error(`cpu lighting: mesh ${index} has ${order.length} render vertices, ${directions.length} directions`);
    }
    const P = mesh.positions, N = geometry.normals;
    const lit = new Float32Array(order.length).fill(NaN);
    const out = new Float32Array(corner.length * 4);
    const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    for (let c = 0; c < corner.length; c++) {
      const k = corner[c];
      if (Number.isNaN(lit[k])) {
        const pi = order[k];
        const dx = L[0] - P[3 * pi], dy = L[1] - P[3 * pi + 1], dz = L[2] - P[3 * pi + 2];
        const inv = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
        const d = directions ? directions[k] : [N[3 * c], N[3 * c + 1], N[3 * c + 2]];
        lit[k] = inv * dx * d[0] + inv * dy * d[1] + inv * dz * d[2];
      }
      out[4 * c] = clamp(Math.fround(color[0] * lit[k]));
      out[4 * c + 1] = clamp(Math.fround(color[1] * lit[k]));
      out[4 * c + 2] = clamp(Math.fround(color[2] * lit[k]));
      out[4 * c + 3] = opacity;
    }
    return out;
  }

  _depthSortedOrder(selectedMeshes, sampled, view, meshMatrixOverrides, materialOpacityOverrides) {
    const opaque = [], rest = [];
    for (const entry of selectedMeshes) {
      const { sampledMesh, index } = entry;
      const mesh = sampledMesh.source;
      const opacity = materialOpacityOverrides?.get(mesh.materialIndex)
        ?? sampled.materials[mesh.materialIndex]?.opacity ?? 1;
      if (!(opacity > 0.999)) { rest.push(entry); continue; }
      const overrideMatrix = typeof meshMatrixOverrides === 'function'
        ? meshMatrixOverrides(index, sampledMesh)
        : meshMatrixOverrides?.get(index);
      const mv = view.clone().mult(overrideMatrix ?? sampledMesh.matrix).m;
      const P = mesh.positions;
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i + 2 < P.length; i += 3) {
        for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], P[i + j]); hi[j] = Math.max(hi[j], P[i + j]); }
      }
      let key = Infinity;
      for (let c = 0; c < 8; c++) {
        const x = c & 1 ? hi[0] : lo[0], y = c & 2 ? hi[1] : lo[1], z = c & 4 ? hi[2] : lo[2];
        key = Math.min(key, Math.fround(mv[2] * x + mv[6] * y + mv[10] * z + mv[14]));
      }
      opaque.push({ ...entry, key });
    }
    opaque.sort((a, b) => (a.key < b.key ? -1 : 1));
    return [...opaque, ...rest];
  }

  _normalLines(selectedMeshes, meshMatrixOverrides, { length, color, alpha, directions }) {
    const { mgl } = this;
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    mgl.enableDepthTest(true);
    for (let unit = 1; unit >= 0; unit--) {
      mgl.activeTexture(unit);
      mgl.texGenSphereMap(false);
      mgl.enableTexture(false);
      mgl.matrixMode(mgl.TEXTURE);
      mgl.loadIdentity();
    }
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.depthMask(false);
    mgl.lineWidth(1);
    for (const { sampledMesh, index } of selectedMeshes) {
      const geometry = this.geometries[index];
      const overrideMatrix = typeof meshMatrixOverrides === 'function'
        ? meshMatrixOverrides(index, sampledMesh)
        : meshMatrixOverrides?.get(index);
      mgl.pushMatrix();
      mgl.multMatrix(overrideMatrix ?? sampledMesh.matrix);
      const mesh = sampledMesh.source, P = mesh.positions;
      const order = this._renderVertexOrder(index, mesh);
      const dirs = directions[index];
      if (!dirs || dirs.length !== order.length) {
        throw new Error(`normal lines: mesh ${index} has ${order.length} render vertices, ${dirs?.length ?? 0} directions`);
      }
      mgl.begin(mgl.LINES);
      order.forEach((pi, k) => {
        const x = P[3 * pi], y = P[3 * pi + 1], z = P[3 * pi + 2], d = dirs[k];
        mgl.color4(color[0], color[1], color[2], alpha);
        mgl.vertex3(x, y, z);
        mgl.color4(color[0], color[1], color[2], 0);
        mgl.vertex3(Math.fround(x + length * d[0]), Math.fround(y + length * d[1]), Math.fround(z + length * d[2]));
      });
      mgl.end();
      mgl.popMatrix();
    }
  }
}
