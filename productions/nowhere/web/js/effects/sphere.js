// sphere.js — sphere.srx, the per-triangle morph between two geospheres.
//
// Read from re/plugins/sphere.md: ctor FUN_10001000, OnCommand @ 0x100012d0,
// setup FUN_10001390, Draw @ 0x10001210, factor update FUN_100016e0, rebuild
// FUN_10001750.
//
// Each triangle of GeoSphere01 is rebuilt as a 6-vertex, 7-triangle prism
// whose far face slides toward the matching triangle of GeoSphere02. The
// prism's walls are what you see: the mesh appears to peel apart.
import { Effect, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent } from '../scene.js';
import { VERTEX_FLOATS, FLAG_EXTERNAL } from '../zeu.js';
import { D3DRS_CULLMODE, D3DCULL_NONE } from '../shared/minid3d7.js';

export class SphereEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.scene = null;
    this.src = null;          // per-triangle source vertices (3 x VERTEX_FLOATS)
    this.dst = null;          // per-triangle target vertices
    this.factor = null;       // morph factor per triangle
    this.triSpeed = null;
    this.numTris = 0;
    this.mesh = null;
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    this.registerCommand('reset');    // no-op
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (!this.scene) return;
    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(this.device, this.scene, cam, 640, 480);
    this.setup();
  }

  /** FUN_10001390. */
  setup() {
    const a = this.scene.get('geosphere01');
    const b = this.scene.get('geosphere02');
    if (!a) throw new Error('sphere: no object named GeoSphere01');
    if (!b) throw new Error('sphere: no object named GeoSphere02');
    const ba = a.buckets[0], bb = b.buckets[0];
    if (a.buckets.length !== 1) throw new Error("sphere: 'Please don't put 2 materials on the GeoSpheres'");

    this.mesh = a;
    const n = ba.faceCount;
    this.numTris = n;
    this.src = new Float32Array(n * 3 * VERTEX_FLOATS);
    this.dst = new Float32Array(n * 3 * VERTEX_FLOATS);
    this.factor = new Float32Array(n).fill(10.0);      // 0x41200000
    // Per-triangle "random" speed. The original computes
    //   speed = (float)(rand() / 0x1fffc) + 0.2
    // with INTEGER division, and rand() never exceeds 0x7fff, so the quotient
    // is always 0 and every triangle gets exactly 0.2. A float division was
    // surely meant. Preserved: the effect's whole motion depends on it.
    this.triSpeed = new Float32Array(n).fill(0.2);

    for (let t = 0; t < n; t++) {
      for (let k = 0; k < 3; k++) {
        const ia = ba.indices[t * 3 + k], ib = bb.indices[t * 3 + k];
        this.src.set(ba.verts.subarray(ia * VERTEX_FLOATS, (ia + 1) * VERTEX_FLOATS), (t * 3 + k) * VERTEX_FLOATS);
        this.dst.set(bb.verts.subarray(ib * VERTEX_FLOATS, (ib + 1) * VERTEX_FLOATS), (t * 3 + k) * VERTEX_FLOATS);
      }
    }

    b.flags |= FLAG_EXTERNAL;      // GeoSphere02 taken under plugin control

    // GeoSphere01 is reallocated to 6 vertices and 7 triangles per source
    // triangle, and the index pattern is fixed for the life of the effect.
    const verts = new Float32Array(n * 6 * VERTEX_FLOATS);
    const indices = new Uint16Array(n * 21);
    for (let t = 0; t < n; t++) {
      const s = t * 6, o = t * 21;
      const tri = [
        [s + 4, s + 3, s], [s, s + 2, s + 4], [s + 4, s + 5, s + 3],
        [s + 5, s + 4, s + 2], [s + 2, s + 1, s + 5], [s + 3, s + 5, s + 1],
        [s + 1, s, s + 3],
      ];
      for (let f = 0; f < 7; f++) for (let k = 0; k < 3; k++) indices[o + f * 3 + k] = tri[f][k];
    }
    ba.verts = verts;
    ba.indices = indices;
    ba.vertexCount = n * 6;
    ba.faceCount = n * 7;
    ba.normalAccum = new Float32Array(ba.vertexCount * 4);
    this.rebuild();
    ba.calcNormals();
  }

  /** FUN_100016e0 — the morph factors. */
  updateFactors() {
    const p = this.phase * 0.01;
    for (let i = 0; i < this.numTris; i++) {
      this.factor[i] = (Math.sin(((i & 0xf) + 10) * this.triSpeed[i] * Math.PI * p) + 1.0) * 0.5;
    }
  }

  /** FUN_10001750 — six vertices per source triangle; the far three lerp. */
  rebuild() {
    const b = this.mesh.buckets[0];
    const v = b.verts, S = VERTEX_FLOATS;
    for (let t = 0; t < this.numTris; t++) {
      const f = this.factor[t];
      for (let k = 0; k < 3; k++) {
        const from = (t * 3 + k) * S;
        // near face: the source vertex, verbatim
        v.set(this.src.subarray(from, from + S), (t * 6 + k) * S);
        // far face: the TARGET vertex verbatim, then its position lerped
        const to = (t * 6 + 3 + k) * S;
        v.set(this.dst.subarray(from, from + S), to);
        for (let c = 0; c < 3; c++) {
          v[to + c] = this.src[from + c] + (this.dst[from + c] - this.src[from + c]) * f;
        }
      }
    }
  }

  draw() {
    if (!this.scene || !this.mesh) return;
    this.beginFrame();
    this.device.SetRenderState(D3DRS_CULLMODE, D3DCULL_NONE);
    this.updateFactors();
    this.rebuild();
    renderScene(this.device, this.demo.materials, this.scene, this.phase);
  }
}
