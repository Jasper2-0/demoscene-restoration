// greets.js — greets.srx, the greetings helix.
//
// Read from re/plugins/greets.md: ctor FUN_10001000, OnCommand @ 0x100013b0,
// buildSpring @ 0x10001450, Draw @ 0x10001300, scrollU @ 0x10001830.
//
// Load replaces the .zeu's `Spring01` mesh entirely with a four-turn helix
// ribbon built in code — 1000 segments, two rails, 1998 triangles — and then
// only the u coordinate changes per frame, sliding the greetings texture
// along the ribbon.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent } from '../scene.js';
import { VERTEX_FLOATS } from '../zeu.js';

const SEGMENTS = 1000;
const EIGHT_PI = 8 * Math.PI;

export class GreetsEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    // greets is the one plugin whose ms->phase constant is not 0.001: the
    // FMUL at 0x10001331 reads f32 0.002 from 0x1000a174. With SPEED 30 its
    // phase advances 60 units a second, so the .zeu camera spline (2 keys,
    // frames 0..399) finishes in about 6.7 s of the 14.05 s slot and holds
    // its last key for the rest.
    this.phaseScale = 0.002;
    this.filename = '';
    this.straal = 60;        // radius
    this.hoogte = 20;        // ribbon height
    this.hoogte2 = 250;      // total rise
    this.designmul = 1.2;    // shading slope
    this.scene = null;
    this.spring = null;
    this.savedU = null;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    f('straal', () => this.straal, (v) => { this.straal = v; });
    f('hoogte', () => this.hoogte, (v) => { this.hoogte = v; });
    f('hoogte2', () => this.hoogte2, (v) => { this.hoogte2 = v; });
    f('designmul', () => this.designmul, (v) => { this.designmul = v; });
    this.registerCommand('reset');       // registered, unhandled
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (this.scene) this.buildSpring();
  }

  /**
   * buildSpring @ 0x10001450 — throw away Spring01's geometry and generate the
   * ribbon. Positions, vertex colours and v are static after this; only u moves.
   */
  buildSpring() {
    const obj = this.scene.get('spring01');
    if (!obj) throw new Error("greets: the scene has no object named Spring01 ('Pleas name the object : Spring01')");
    this.spring = obj;

    const n = SEGMENTS;
    const verts = new Float32Array(2 * n * VERTEX_FLOATS);
    const u32 = new Uint32Array(verts.buffer);
    const indices = new Uint16Array((n - 1) * 6);
    this.savedU = new Float32Array(2 * n);

    // The z of the PREVIOUS segment shades this one. For i = 0 the original
    // reads an uninitialised stack slot, so the first pair of vertices gets an
    // arbitrary grey. Reproduced as a zero rather than as real garbage: the
    // value is unknowable, and pinning it to 0 at least makes the port
    // deterministic. It affects two vertices at the inner end of the ribbon.
    let zPrev = 0;

    for (let i = 0; i < n; i++) {
      const ang = (EIGHT_PI / n) * i;
      const p = Math.pow(i / n, 1.100000023841858);
      const h = p * 0.7 + 0.5;
      const R = (p + 0.5) * this.straal;

      const grey = Math.min(Math.max(255 - Math.trunc((zPrev + this.straal) * this.designmul), 0), 255) & 0xff;
      const diffuse = (grey * 0x01010101) >>> 0;

      const x = R * Math.sin(ang);
      const z = R * Math.cos(ang);
      const y1 = (i / n) * h * this.hoogte2 - this.hoogte2 * 0.5 + 80.0;
      const u = 1.0 - ang * (1 / EIGHT_PI);

      for (let k = 0; k < 2; k++) {
        const vi = 2 * i + k;
        const o = vi * VERTEX_FLOATS;
        verts[o] = x; verts[o + 1] = k ? y1 + this.hoogte : y1; verts[o + 2] = z;
        verts[o + 3] = 0; verts[o + 4] = 1; verts[o + 5] = 0;   // normal, unused here
        u32[o + 6] = diffuse;
        verts[o + 7] = u; verts[o + 8] = k ? 0.0 : 1.0;
        verts[o + 9] = u; verts[o + 10] = k ? 0.0 : 1.0;
        this.savedU[vi] = u;
      }

      if (i < n - 1) {
        const b = i * 6;
        indices[b] = 2 * i; indices[b + 1] = 2 * i + 1; indices[b + 2] = 2 * i + 2;
        indices[b + 3] = 2 * i + 2; indices[b + 4] = 2 * i + 3; indices[b + 5] = 2 * i + 1;
      }
      zPrev = z;
    }

    // Keep the bucket's material; replace its geometry.
    const bucket = obj.buckets[0];
    bucket.verts = verts;
    bucket.indices = indices;
    bucket.vertexCount = 2 * n;
    bucket.faceCount = indices.length / 3;
    bucket.normalAccum = new Float32Array(bucket.vertexCount * 4);
    // No CalcNormals: the original never calls it here, and the material does
    // not use env mapping.
  }

  /** scrollU @ 0x10001830 — the only thing that changes per frame. */
  scrollU() {
    const b = this.spring?.buckets[0];
    if (!b || !this.savedU) return;
    const v = b.verts, d = this.phase * 0.001;
    for (let i = 0; i < b.vertexCount; i++) v[i * VERTEX_FLOATS + 7] = this.savedU[i] + d;
  }

  draw() {
    if (!this.scene) return;
    // The 0.002 lives on this.phaseScale (set in the constructor), not here.
    // Keeping it here meant tick() advanced greets at the family-standard
    // 0.001 while draw() used 0.002, so the sweep — which ticks to a sample
    // and draws once — ran this effect at half speed.
    this.beginFrame();

    this.scrollU();
    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(this.device, this.scene, cam, 640, 480);
    renderScene(this.device, this.demo.materials, this.scene, this.phase);
  }
}
