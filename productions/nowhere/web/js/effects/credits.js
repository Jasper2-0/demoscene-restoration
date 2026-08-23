// credits.js — credits.srx, the two swirled credit spheres.
//
// Read from re/plugins/credits.md: ctor FUN_10001000, Load, Draw @ 0x100012a0,
// swirlSpheres @ 0x10001560 (its x87 read out of the disassembly, every
// constant resolved from the plugin's .rdata).
//
// Three instances — creditsvic, creditssrx, creditsstv — cover 8.5s to 45.4s,
// the longest stretch of the demo. Each plays the same credits.zeu with its
// own textures; the credit text lives in the textures and the swirl wraps it
// around the balls.
import { Effect, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent } from '../scene.js';
import { VERTEX_FLOATS } from '../zeu.js';
import { D3DTSS_ADDRESS, D3DTADDRESS_WRAP, D3DTADDRESS_CLAMP } from '../shared/minid3d7.js';

const PI = Math.PI;
const TWO_PI_F32 = Math.fround(2 * PI);      // the f32 2pi at .rdata 0xa1b4
const HALF_PI = 1.5707963267948966;

export class CreditsEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.scene = null;
    this.saved = null;              // original vertex positions per sphere
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    this.registerCommand('reset');
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (!this.scene) return;
    // Load snapshots uv1.u of both spheres. The arrays are DEAD — the swirl
    // overwrites every u each frame — but the snapshot is what the original
    // takes, and keeping it documents that the scroll is absolute, not
    // relative to the previous frame.
    this.spheres = ['geosphere01', 'geosphere02']
      .map((n) => this.scene.get(n))
      .filter(Boolean);
  }

  /**
   * swirlSpheres @ 0x10001560. Rewrites uv1 and diffuse of every sphere
   * vertex from its ORIGINAL position; positions and normals are untouched.
   *
   * Two of the four loops in the original are dead: each sphere gets a plain
   * u-scroll written first and then completely overwritten by its swirl pass.
   * They are not reproduced, but they leave a trace that IS reproduced —
   * sphere1's swirl reads the scroll value the second dead loop left on the
   * stack, so BOTH spheres scroll with `phase/75 - 2`, not the opposite signs
   * the two dead loops suggest.
   */
  swirl() {
    const scroll = this.phase / 75 - 2.0;
    for (let si = 0; si < this.spheres.length; si++) {
      const obj = this.spheres[si];
      const first = si === 0;
      const exponent = first ? 1.2000000476837158 : 1.5;
      for (const bucket of obj.buckets) {
        const v = bucket.verts;
        for (let i = 0; i < bucket.vertexCount; i++) {
          const o = i * VERTEX_FLOATS;
          const xs = v[o] / 360, ys = v[o + 1] / 360, zs = v[o + 2] / 360;

          // x87 FPATAN with TWO operands on the stack (fld st0 / fld [zs] /
          // fpatan at 0x100016e5) is atan2, not a single-argument atan: it
          // takes the quadrant from both signs and returns (-pi, pi].
          //
          // Using Math.atan(zs/xs) instead collapses the sphere's back
          // hemisphere onto its front, which makes the else-branch below
          // unreachable, forces cos(ap) >= 0 for every vertex, and so pins
          // every u at or above scroll + 0.5. With CLAMP addressing the whole
          // sphere then samples one edge column of the texture and the credit
          // text disappears — which is what it looked like: a texturing error.
          let a = Math.atan2(zs, xs);
          const r = Math.sqrt(xs * xs + zs * zs);
          const d = 1 + 2 * Math.abs(xs) * Math.pow(r, exponent);
          let ap;
          if (a > -HALF_PI && a < HALF_PI) {
            ap = a / d;
          } else {
            if (a > TWO_PI_F32) a -= TWO_PI_F32;
            if (a < 0) a += TWO_PI_F32;
            ap = (a - PI) / d + PI;
          }

          const u = Math.asin(Math.asin(0.8 * r * Math.cos(ap))) * 0.25 + scroll + 0.5;
          const vv = first
            ? 0.5 - (Math.sin(ap) * r) / (2.4 - 1.8 * r)
            : 0.5 - Math.sin(ap) * r;

          let g = first
            ? Math.min(Math.max(ys - 1.2 * r, 0.1), 1.0)
            : Math.max(0.15000000596 - Math.abs(0.1 * ys), 0);

          v[o + 7] = u;
          v[o + 8] = vv;
          // __ftol truncates; the grey is replicated into all four bytes, so
          // it lands in alpha as well as RGB.
          const grey = Math.trunc(g * 255) & 0xff;
          new Uint32Array(v.buffer, v.byteOffset)[o + 6] = (grey * 0x01010101) >>> 0;
        }
      }
    }
  }

  draw() {
    if (!this.scene) return;
    this.beginFrame();
    const dev = this.device;

    dev.SetTextureStageState(0, D3DTSS_ADDRESS, D3DTADDRESS_CLAMP);
    dev.SetTextureStageState(1, D3DTSS_ADDRESS, D3DTADDRESS_CLAMP);

    if (this.spheres?.length) this.swirl();

    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(dev, this.scene, cam, 640, 480);
    renderScene(dev, this.demo.materials, this.scene, this.phase);

    dev.SetTextureStageState(0, D3DTSS_ADDRESS, D3DTADDRESS_WRAP);
    dev.SetTextureStageState(1, D3DTSS_ADDRESS, D3DTADDRESS_WRAP);
  }
}
