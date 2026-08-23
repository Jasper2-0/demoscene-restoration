// slierten.js — slierten.srx, the demo's last scene: a sine-displaced mesh
// and a pair of marching-cubes metaballs.
//
// Read from re/plugins/slierten.md: ctor FUN_100019b0, OnCommand @ 0x10001ed0,
// Draw @ 0x10001e20, DeformSlierten @ 0x10002090, UpdateBlobs @ 0x10002770,
// grid fill FUN_10002850, field FUN_100026e0, marching cubes FUN_10001080,
// edge interpolation FUN_100016c0, normals/UVs FUN_10002950.
//
// The tables come from the binary (see mctables.js), not from a reference.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent, matMul, evaluateObjectTransform } from '../scene.js';
import { VERTEX_FLOATS, FLAG_EXTERNAL } from '../zeu.js';
import { EDGE_TABLE, TRI_TABLE } from '../mctables.js';

const MAX_VERTS = 2000;
const MAX_TRIS = 4000;
const THRESHOLD = 0.7;          // 0x3f333333

export class SliertenEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.periodx = 2000; this.periody = 2000; this.periodz = 2000;
    this.uitslagx = 20; this.uitslagy = 20; this.uitslagz = 20;   // script sets 5
    this.maxLength = 88;
    this.multi = 0;               // overwritten every frame with phase/30
    this.scene = null;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    for (const ax of ['x', 'y', 'z']) {
      f('period' + ax, () => this['period' + ax], (v) => { this['period' + ax] = v; });
      f('uitslag' + ax, () => this['uitslag' + ax], (v) => { this['uitslag' + ax] = v; });
    }
    f('maxlength', () => this.maxLength, (v) => { this.maxLength = v; });
    f('multi', () => this.multi, (v) => { this.multi = v; });
    this.registerCommand('reset');
    this.registerCommand('load');

    // Two blobs, radius 80, strength 1.
    this.blobs = [
      { x: 0, y: 0, z: 0, r: 80.0, strength: 1.0 },
      { x: 0, y: 0, z: 0, r: 80.0, strength: 1.0 },
    ];
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (!this.scene) return;

    const cam2 = this.scene.get('camera02');
    if (cam2) setCameraAsCurrent(this.device, this.scene, cam2, 640, 480);

    const obj = this.scene.get('slierten');
    if (!obj) throw new Error("slierten: no object named 'Slierten'");
    this.mesh = obj;
    this.backup = new Float32Array(obj.buckets[0].verts);

    const blobs = this.scene.get('blobs');
    if (!blobs) throw new Error("slierten: no object named 'Blobs'");
    this.blobObj = blobs;
    const b = blobs.buckets[0];
    b.verts = new Float32Array(MAX_VERTS * VERTEX_FLOATS);
    b.indices = new Uint16Array(MAX_TRIS * 3);
    b.normalAccum = new Float32Array(MAX_VERTS * 4);
    const u32 = new Uint32Array(b.verts.buffer);
    for (let i = 0; i < MAX_VERTS; i++) u32[i * VERTEX_FLOATS + 6] = 0xffffffff;
    b.vertexCount = 0;
    b.faceCount = 0;

    // SetCellSize(25, 8, 8) then SetBounds(-140..140): dims are
    // trunc((max-min)/cell + 1) = 12 x 36 x 36.
    this.cell = [25.0, 8.0, 8.0];
    this.min = [-140, -140, -140];
    this.max = [140, 140, 140];
    this.dims = this.cell.map((c, i) => Math.trunc((this.max[i] - this.min[i]) / c + 1.0));
    const [nx, ny, nz] = this.dims;
    this.gridPos = new Float32Array(nx * ny * nz * 3);
    this.gridVal = new Float32Array(nx * ny * nz);
    this.edgeCache = new Int32Array(nx * ny * nz * 6);
  }

  /** DeformSlierten @ 0x10002090. */
  deform() {
    const b = this.mesh.buckets[0];
    const live = b.verts, orig = this.backup;
    // `axis` is deliberately NOT reset per vertex: on an exact tie the
    // original silently reuses the previous vertex's axis, including the
    // skip value 100. Faithful, not a bug to fix.
    let axis = 100;
    const period = [this.periodx, this.periody, this.periodz];
    const uitslag = [this.uitslagx, this.uitslagy, this.uitslagz];
    for (let i = 0; i < b.vertexCount; i++) {
      const o = i * VERTEX_FLOATS;
      const ox = orig[o], oy = orig[o + 1], oz = orig[o + 2];
      const ax = Math.abs(Math.trunc(ox)), ay = Math.abs(Math.trunc(oy)), az = Math.abs(Math.trunc(oz));
      if (ax > ay && ax > az) axis = 0;
      else if (ay > ax && ay > az) axis = 1;
      else if (az > ax && az > ay) axis = 2;

      const len = Math.sqrt(ox * ox + oy * oy + oz * oz);
      if (len < this.maxLength) { axis = 100; continue; }
      // The carry-over can still be the skip value here: a vertex whose
      // |x|,|y|,|z| tie leaves `axis` at whatever the last vertex set, and if
      // that was a skipped one it is 100. The original then indexes its
      // period/uitslag arrays with 100 and reads whatever lies past them;
      // this port leaves such a vertex untouched instead, because the value
      // it would read is not recoverable and writing NaN loses the entire
      // mesh. Flagged in the spec as the one place slierten is not literal.
      if (axis > 2) continue;

      const d = Math.sin((2 * (len - this.maxLength) * Math.PI / period[axis]) * (Math.sin(this.multi) * 8.0 + 12.0));
      const u = uitslag[axis];
      if (axis === 0) { live[o] = ox; live[o + 1] = oy + d * u; live[o + 2] = oz - d * u; }
      else if (axis === 1) { live[o] = ox + d * u; live[o + 1] = oy; live[o + 2] = oz + d * u; }
      else if (axis === 2) { live[o] = ox + d * u; live[o + 1] = oy - d * u; live[o + 2] = oz; }
    }
    b.calcNormals();
    // The original clears bit0, calls Handle explicitly, then sets bit0 again
    // — so the transform IS evaluated every frame from frame 2 on, while the
    // scene's own pass leaves the object alone. Skipping this leaves the world
    // matrix at zero and the whole mesh disappears.
    evaluateObjectTransform(this.mesh, this.phase);
    this.mesh.flags |= FLAG_EXTERNAL;

    // camera02 supplies the env matrix; camera01 does the actual rendering.
    const cam2 = this.scene.get('camera02');
    if (cam2) {
      setCameraAsCurrent(this.device, this.scene, cam2, 640, 480);
      const M = new Float64Array(16);
      matMul(M, cam2.view, this.mesh.local);
      const acc = b.normalAccum;
      for (let i = 0; i < b.vertexCount; i++) {
        const p = i * 4, o = i * VERTEX_FLOATS, w = acc[p + 3] || 1;
        const nx = acc[p] / w, ny = acc[p + 1] / w, nz = acc[p + 2] / w;
        live[o + 9] = (M[0] * nx + M[4] * ny + M[8] * nz) * 0.499 + 0.5;
        live[o + 10] = (M[1] * nx + M[5] * ny + M[9] * nz) * 0.499 + 0.5;
      }
      // The plugin supplies its own env UVs, so Zeus's CalcEnv is switched
      // off for this material — which is why the script's `calcenv` on
      // sliertmat does not apply.
      if (b.materialId === -1) b.materialId = this.demo.materials.getMaterial(b.material);
      const mat = this.demo.materials.materialAt(b.materialId);
      if (mat) mat.env = 0;
    }
    const cam1 = this.scene.get('camera01');
    if (cam1) setCameraAsCurrent(this.device, this.scene, cam1, 640, 480);
  }

  field(x, y, z) {
    let s = 0;
    for (const b of this.blobs) {
      const dx = x - b.x, dy = y - b.y, dz = z - b.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      const r2 = b.r * b.r;
      if (d2 <= r2) { const t = 1 - d2 / r2; s += b.strength * t * t; }
    }
    return s;
  }

  /** UpdateBlobs @ 0x10002770 — motion, grid fill, marching cubes, normals. */
  updateBlobs() {
    if (!this.blobObj) return;
    const phi = this.phase * 0.05;
    this.blobs[0].x = Math.sin(phi) * 50.0;
    this.blobs[0].y = Math.cos(phi) * 60.0;
    this.blobs[0].z = Math.sin(phi) * 50.0;
    this.blobs[1].x = Math.cos(phi) * 50.0;
    this.blobs[1].y = Math.sin(phi) * 40.0;
    this.blobs[1].z = Math.sin(phi) * -60.0;

    const [nx, ny, nz] = this.dims;
    const gp = this.gridPos, gv = this.gridVal;
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const idx = (z * ny + y) * nx + x;
          const px = this.min[0] + x * this.cell[0];
          const py = this.min[1] + y * this.cell[1];
          const pz = this.min[2] + z * this.cell[2];
          gp[idx * 3] = px; gp[idx * 3 + 1] = py; gp[idx * 3 + 2] = pz;
          gv[idx] = this.field(px, py, pz) - THRESHOLD;
        }
      }
    }

    const b = this.blobObj.buckets[0];
    b.vertexCount = 0;
    b.faceCount = 0;
    this.edgeCache.fill(-1);
    const verts = b.verts, indices = b.indices;
    const at = (x, y, z) => (z * ny + y) * nx + x;

    // Edge -> (corner a, corner b, cache slot on a) exactly as the original
    // caches them: +x edges share slot 5/4, z edges 8/9 (stored as 2/3 here
    // since we keep six slots), -y edges 7/6.
    const interp = (ai, bi, slot) => {
      const cached = this.edgeCache[ai * 6 + slot];
      if (cached >= 0) return cached;
      const vi = b.vertexCount++;
      if (vi >= MAX_VERTS) return 0;
      const va = gv[ai], vb = gv[bi];
      const o = vi * VERTEX_FLOATS;
      for (let c = 0; c < 3; c++) {
        const pa = gp[ai * 3 + c], pb = gp[bi * 3 + c];
        verts[o + c] = va === vb ? pa : pa + (pb - pa) * (va / (va - vb));
      }
      new Uint32Array(verts.buffer)[o + 6] = 0xffffffff;
      this.edgeCache[ai * 6 + slot] = vi;
      return vi;
    };

    for (let z = 0; z < nz - 1; z++) {
      for (let y = 0; y < ny - 1; y++) {
        for (let x = 0; x < nx - 1; x++) {
          // Corner order from the original: v0..v3 are the y+1 layer.
          const c = [
            at(x, y + 1, z), at(x + 1, y + 1, z), at(x + 1, y + 1, z + 1), at(x, y + 1, z + 1),
            at(x, y, z), at(x + 1, y, z), at(x + 1, y, z + 1), at(x, y, z + 1),
          ];
          let cube = 0;
          for (let i = 0; i < 8; i++) if (gv[c[i]] < 0) cube |= 1 << i;
          const edges = EDGE_TABLE[cube];
          if (!edges) continue;
          const ev = new Array(12);
          if (edges & 1) ev[0] = interp(c[0], c[1], 0);
          if (edges & 2) ev[1] = interp(c[1], c[2], 2);
          if (edges & 4) ev[2] = interp(c[3], c[2], 0);
          if (edges & 8) ev[3] = interp(c[0], c[3], 2);
          if (edges & 16) ev[4] = interp(c[4], c[5], 1);
          if (edges & 32) ev[5] = interp(c[5], c[6], 3);
          if (edges & 64) ev[6] = interp(c[7], c[6], 1);
          if (edges & 128) ev[7] = interp(c[4], c[7], 3);
          if (edges & 256) ev[8] = interp(c[0], c[4], 4);
          if (edges & 512) ev[9] = interp(c[1], c[5], 4);
          if (edges & 1024) ev[10] = interp(c[2], c[6], 4);
          if (edges & 2048) ev[11] = interp(c[3], c[7], 4);

          const row = TRI_TABLE[cube];
          for (let i = 0; row[i] >= 0; i += 3) {
            if (b.faceCount >= MAX_TRIS - 2) break;   // the original AxErrors here
            const o = b.faceCount * 3;
            indices[o] = ev[row[i]] ?? 0;
            indices[o + 1] = ev[row[i + 1]] ?? 0;
            indices[o + 2] = ev[row[i + 2]] ?? 0;
            b.faceCount++;
          }
        }
      }
    }

    // FUN_10002950 — a fake normal pointing away from the blobs, used for
    // BOTH texture coordinate sets.
    for (let i = 0; i < b.vertexCount; i++) {
      const o = i * VERTEX_FLOATS;
      let gx = 0, gy = 0, gz = 0;
      for (const bl of this.blobs) {
        const dx = bl.x - verts[o], dy = bl.y - verts[o + 1], dz = bl.z - verts[o + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const inv = 1 / Math.max(d * d * d, 1e-5);
        gx += dx * inv; gy += dy * inv; gz += dz * inv;
      }
      const len = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
      const nx2 = gx * (-1.0 / len), ny2 = gy * (-1.0 / len), nz2 = gz * (-1.0 / len);
      verts[o + 3] = nx2; verts[o + 4] = ny2; verts[o + 5] = nz2;
      const u = nx2 * 0.499 + 0.5, v = ny2 * 0.499 + 0.5;
      verts[o + 7] = u; verts[o + 8] = v;
      verts[o + 9] = u; verts[o + 10] = v;
    }
  }

  draw() {
    if (!this.scene || !this.mesh) return;
    this.beginFrame();
    this.multi = this.phase * (1 / 30);
    this.deform();
    this.updateBlobs();
    renderScene(this.device, this.demo.materials, this.scene, this.phase);
  }
}
