// eff33.js — 33.srx, the flower: bending stem, metaball-deformed ball,
// eighteen additive ribbons and four scrolling TV screens.
//
// Read from re/plugins/33.md: ctor FUN_10001000, OnCommand @ 0x10001460,
// cylinder rebuild FUN_10001580, snapshot FUN_10001bb0, ribbon setup
// FUN_10001fc0, Draw @ 0x10001380 (a Ghidra gap, recovered with ndisasm),
// bendStem @ 0x10001930, deformSphere @ 0x10001d20, drawRibbons @ 0x100022b0,
// scrollTvUVs @ 0x10002600.
//
// Two instances: `33` plays flower/flower.zeu and `332` plays
// flower2/flower2.zeu, together covering 72.8s to 100.3s.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent, matIdentity } from '../scene.js';
import { VERTEX_FLOATS } from '../zeu.js';
import {
  D3DRS_CULLMODE, D3DRS_ALPHABLENDENABLE, D3DRS_SRCBLEND, D3DRS_DESTBLEND,
  D3DCULL_NONE, D3DBLEND_ONE, D3DTS_WORLD,
  D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
} from '../shared/minid3d7.js';

const TWO_PI = Math.PI * 2;
const RINGS = 50, SIDES = 10;
const STRIPS = 18, STRIP_RINGS = 40, STRIP_SIDES = 3;

export class Eff33 extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.uitslag = 50; this.center = 25; this.bolscale = 0.4;
    this.bolturbdiv = 50; this.bolanglediv = 60; this.movietime = 2;
    this.scene = null;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    f('uitslag', () => this.uitslag, (v) => { this.uitslag = v; });
    f('center', () => this.center, (v) => { this.center = v; });
    f('bolscale', () => this.bolscale, (v) => { this.bolscale = v; });
    f('bolturbdiv', () => this.bolturbdiv, (v) => { this.bolturbdiv = v; });
    f('bolanglediv', () => this.bolanglediv, (v) => { this.bolanglediv = v; });
    f('movietime', () => this.movietime, (v) => { this.movietime = v; });
    this.registerCommand('reset');
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (!this.scene) return;
    this.buildCylinder();
    this.snapshotSphere();
    this.buildRibbons();
    this.snapshotTv();
  }

  /** FUN_10001580 — Cylinder01 becomes a 51x10 tube. */
  buildCylinder() {
    const obj = this.scene.get('cylinder01');
    if (!obj) return;
    this.stem = obj;
    const b = obj.buckets[0];
    let maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < b.vertexCount; i++) {
      const o = i * VERTEX_FLOATS;
      maxX = Math.max(maxX, b.verts[o]);
      minY = Math.min(minY, b.verts[o + 1]);
      maxY = Math.max(maxY, b.verts[o + 1]);
    }
    this.radius = maxX;
    this.minY = minY;
    this.step = (maxY - minY) / RINGS;
    const height = maxY - minY;

    const nv = (RINGS + 1) * SIDES;
    const verts = new Float32Array(nv * VERTEX_FLOATS);
    const u32 = new Uint32Array(verts.buffer);
    const indices = new Uint16Array(2 * RINGS * SIDES * 3);
    let o = 0;
    for (let r = 0; r <= RINGS; r++) {
      const y = minY + r * this.step;
      for (let c = 0; c < SIDES; c++) {
        const a = (TWO_PI / SIDES) * c;
        const vi = (r * SIDES + c) * VERTEX_FLOATS;
        verts[vi] = Math.sin(a) * this.radius;
        verts[vi + 1] = y;
        verts[vi + 2] = Math.cos(a) * this.radius;
        u32[vi + 6] = 0xffffffff;
        verts[vi + 7] = Math.sin(a);          // x/radius
        verts[vi + 8] = y / height;           // NOT (y-minY)/h — as written
      }
    }
    for (let r = 0; r < RINGS; r++) {
      for (let c = 0; c < SIDES; c++) {
        const c1 = (c + 1) % SIDES;
        indices[o++] = r * SIDES + c; indices[o++] = r * SIDES + c1; indices[o++] = (r + 1) * SIDES + c1;
        indices[o++] = r * SIDES + c; indices[o++] = (r + 1) * SIDES + c1; indices[o++] = (r + 1) * SIDES + c;
      }
    }
    b.verts = verts; b.indices = indices;
    b.vertexCount = nv; b.faceCount = indices.length / 3;
    b.normalAccum = new Float32Array(nv * 4);
    b.calcNormals();
  }

  /**
   * FUN_10001bb0 — snapshot GeoSphere01's vertices.
   * The 256x256 "turbulence" table built alongside is provably all zeros
   * (it multiplies by sin(integer * 2pi)) and is never read, so it is not
   * reproduced.
   */
  snapshotSphere() {
    const obj = this.scene.get('geosphere01');
    if (!obj) return;
    this.ball = obj;
    const b = obj.buckets[0];
    this.ballCopy = new Float32Array(b.verts);
    for (let i = 0; i < b.vertexCount; i++) {
      this.ballCopy[i * VERTEX_FLOATS + 7] = 0;
      this.ballCopy[i * VERTEX_FLOATS + 8] = 0;
    }
    this.breath = 1.8;
  }

  /** FUN_10001fc0 — eighteen ribbon strips with their per-strip overrides. */
  buildRibbons() {
    this.strips = [];
    for (let s = 0; s < STRIPS; s++) {
      const strip = {
        waveAmp: 600.0, width: 10.0, yBase: -100.0, yAmp: 400.0,
        speedDiv: 60.0, phaseOfs: 0,
      };
      if (s === 0) { strip.yAmp = 400; strip.yBase = -100; strip.speedDiv = 40.0; }
      else if (s === 1) { strip.yAmp = 200.0; strip.yBase = -130.0; strip.speedDiv = 10.0; }
      else if (s <= 16) {
        const i = s - 2;
        strip.waveAmp = 375 - 15 * i;
        strip.speedDiv = 10 + 2 * i;
        strip.yAmp = 20 + i;
        strip.yBase = -480 + 45 * i;
        // The `i & 10` is a bitwise AND with ten, not a typo for a modulus;
        // ported literally because the stagger it produces is the shipped one.
        strip.phaseOfs = 2 * (i + (i & 10) * 40);
      }
      const nv = (STRIP_RINGS + 1) * STRIP_SIDES;
      strip.verts = new Float32Array(nv * VERTEX_FLOATS);
      strip.indices = new Uint16Array(2 * STRIP_RINGS * STRIP_SIDES * 3);
      let o = 0;
      for (let r = 0; r < STRIP_RINGS; r++) {
        for (let c = 0; c < STRIP_SIDES; c++) {
          const c1 = (c + 1) % STRIP_SIDES;
          strip.indices[o++] = r * STRIP_SIDES + c;
          strip.indices[o++] = r * STRIP_SIDES + c1;
          strip.indices[o++] = (r + 1) * STRIP_SIDES + c1;
          strip.indices[o++] = r * STRIP_SIDES + c;
          strip.indices[o++] = (r + 1) * STRIP_SIDES + c1;
          strip.indices[o++] = (r + 1) * STRIP_SIDES + c;
        }
      }
      this.strips.push(strip);
    }
  }

  snapshotTv() {
    this.tvs = ['tv01', 'tv02', 'tv03', 'tv04'].map((n) => this.scene.get(n)).filter(Boolean);
    const first = this.tvs[0];
    if (!first) return;
    const b = first.buckets[0];
    // One snapshot, taken from tv01 and applied to all four — they are
    // identical 8-vertex boxes, and the original reuses the array.
    this.tvSavedU = new Float32Array(b.vertexCount);
    for (let i = 0; i < b.vertexCount; i++) this.tvSavedU[i] = b.verts[i * VERTEX_FLOATS + 7];
  }

  /** bendStem @ 0x10001930. */
  bendStem() {
    if (!this.stem) return;
    const b = this.stem.buckets[0];
    const v = b.verts;
    const amp0 = this.uitslag * 0.5;
    for (let r = 0; r <= RINGS; r++) {
      const y = this.minY + r * this.step;
      const s1 = Math.sin((this.phase * 0.1200005 + r) * 0.1215067);
      const c1 = Math.cos((this.phase * 0.06666667 + r) * 0.2094759);
      const c2 = Math.cos((this.phase * 0.125 + r) * 0.1956063);
      const amp = amp0 + amp0 * c2 + amp0 * s1 * c1;
      const xoff = Math.cos((this.phase * 0.1352594 + r) * 0.2364066) * this.center
                 + Math.cos((this.phase * 0.2299644 + r) * 0.1328021) * this.center;
      const zoff = Math.sin((this.phase * 0.1758489 + r) * 0.1912046) * this.center
                 + Math.sin((this.phase * 0.2911886 + r) * 0.1005025) * this.center;
      const R = amp + this.radius;
      for (let c = 0; c < SIDES; c++) {
        const a = (TWO_PI / SIDES) * c;
        const o = (r * SIDES + c) * VERTEX_FLOATS;
        v[o] = R * Math.sin(a) + xoff;
        v[o + 1] = y;
        v[o + 2] = R * Math.cos(a) + zoff;
      }
    }
    b.calcNormals();
  }

  /** deformSphere @ 0x10001d20 — two metaballs sweeping a wrapped plane. */
  deformSphere() {
    if (!this.ball) return;
    const b = this.ball.buckets[0];
    const live = b.verts, copy = this.ballCopy;
    const breath = Math.sin(this.phase / this.bolturbdiv) * 0.15 + 0.75;
    this.breath = breath;
    for (let i = 0; i < b.vertexCount; i++) {
      const o = i * VERTEX_FLOATS;
      copy[o + 7] = (copy[o] * (1 / 70) + 0.5) * breath;
      copy[o + 8] = (copy[o + 1] * (1 / 70) + 0.5) * breath;
    }
    const t2 = this.phase / this.bolanglediv;
    const A0 = t2 * 50.0, B0 = t2 * -31.8835, C0 = t2 * -23.796, D0 = t2 * 34.4485;
    // The wrap keeps the fraction and takes the low byte of the integer part,
    // two's complement — so a negative sweep wraps rather than clamping.
    const wrap = (x) => { const i = Math.trunc(x); return x - i + (i & 0xff); };
    for (let i = 0; i < b.vertexCount; i++) {
      const o = i * VERTEX_FLOATS;
      const u255 = copy[o + 7] * 255, v255 = copy[o + 8] * 255;
      const xa = wrap(A0 + u255), ya = wrap(B0 + v255);
      const blob1 = Math.max(0, 255 - Math.sqrt((xa - 128) ** 2 + (ya - 128) ** 2) * (1 / 182) * 512);
      const xb = wrap(C0 + u255), yb = wrap(D0 + v255);
      const blob2 = Math.max(0, 255 - Math.sqrt((xb - 128) ** 2 + (yb - 128) ** 2) * (1 / 182) * 512);
      const f = this.bolscale + blob1 * (1 / 255) * 0.5 + blob2 * (1 / 255) * 0.6;
      live[o] = f * copy[o];
      live[o + 1] = f * copy[o + 1];
      live[o + 2] = f * copy[o + 2];
    }
    b.calcNormals();
  }

  /** drawRibbons @ 0x100022b0 — additive, and it restores NO state. */
  drawRibbons() {
    const dev = this.device;
    dev.SetRenderState(D3DRS_CULLMODE, D3DCULL_NONE);
    dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 1);
    dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_ONE);
    dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_ONE);
    dev.SetTexture(0, null);
    dev.SetTexture(1, null);
    const id = new Float64Array(16);
    matIdentity(id);
    dev.SetTransform(D3DTS_WORLD, id);

    for (const s of this.strips) {
      const ph = (s.phaseOfs + this.phase) / s.speedDiv;
      const v = s.verts;
      const u32 = new Uint32Array(v.buffer);
      for (let i = 0; i <= STRIP_RINGS; i++) {
        const taper = (1.0 - i / STRIP_RINGS) * s.width;
        for (let j = 0; j < STRIP_SIDES; j++) {
          const ang = (TWO_PI / STRIP_SIDES) * 4.0 * j;
          const o = (i * STRIP_SIDES + j) * VERTEX_FLOATS;
          v[o] = taper * Math.cos(ang) + Math.sin((Math.PI / STRIP_RINGS) * i - ph) * s.waveAmp;
          v[o + 1] = taper * Math.sin(ang) + Math.sin((TWO_PI / STRIP_RINGS) * i - ph) * s.yAmp + s.yBase;
          v[o + 2] = Math.cos((Math.PI / STRIP_RINGS) * i - ph) * s.waveAmp;
          u32[o + 6] = 0xffffffff;
        }
      }
      dev.DrawIndexedPrimitive(
        D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
        v, (STRIP_RINGS + 1) * STRIP_SIDES, s.indices, s.indices.length, 0,
      );
    }
  }

  /** scrollTvUVs @ 0x10002600 — stepped, and it lands a frame late. */
  scrollTvUVs() {
    if (!this.tvs?.length || !this.tvSavedU) return;
    const off = Math.trunc(this.phase / this.movietime) * 0.0625;
    for (const tv of this.tvs) {
      const b = tv.buckets[0];
      for (let i = 0; i < b.vertexCount && i < this.tvSavedU.length; i++) {
        b.verts[i * VERTEX_FLOATS + 7] = off + this.tvSavedU[i];
      }
    }
  }

  draw() {
    if (!this.scene) return;
    this.beginFrame();
    this.bendStem();
    this.deformSphere();
    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(this.device, this.scene, cam, 640, 480);
    renderScene(this.device, this.demo.materials, this.scene, this.phase);
    this.drawRibbons();
    this.scrollTvUVs();      // after Render, so it takes effect next frame
  }
}
