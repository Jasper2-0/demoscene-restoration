/**
 * Energia's 0x410470 dot-volume renderer.
 *
 * Constants and state below are transcribed from Energia_FIXED.exe. The
 * original evaluates four radial fields on a 25^3 lattice, then emits a
 * textured quad wherever round(field * .1) is positive.
 *
 * The quads are BILLBOARDS (call-stream oracle, 2026-12-03; s20 window): the
 * executable builds translate(0,0,-100) · rotX · rotY · rotZ (glRotatef at
 * 0x4104f5 x, 0x410514 y, 0x410533 z), reads it back with
 * glGetFloatv(GL_MODELVIEW_MATRIX) (0x410936 PUSH 0xba6), loads identity, and
 * emits each lattice point transformed to eye space with a screen-aligned square
 * of half-size field·.1 around it, corners (−,−) (−,+) (+,+) (+,−) carrying
 * texcoords (0,0) (0,1) (1,1) (1,0). The trace's quads back-project exactly onto
 * the lattice through the read-back matrix. The port previously rotated z,y,x and
 * drew model-space quads with the corners transposed.
 */

// 0x410470's one FISTP runs under the default control word: ties to even (shared/fp/x87.mjs).
import { fist32 } from '../shared/x87.mjs';

const GRID_SIZE = 25;
const GRID_EXTENT = 100;
const GRID_ORIGIN = -50;

// 0x4105b5–0x410750: the four sources, every parameter FSTP'd to a float. x87 runs at 53-bit
// precision (MSVC default control word), so a JS double reproduces each unstored intermediate;
// the multipliers are FLOATS except where marked double (FMUL float/double ptr in the disasm).
const f32 = Math.fround;
const K0 = 0.41;    // [0x43775c]
const K1 = 0.61;    // [0x437758]
const K2 = 0.21;    // [0x437754]
const K3 = 2.21;    // [0x43774c]
const A40 = 40;     // [0x437230]
const A50 = 50;     // [0x437750]
const A36 = 36;     // [0x4375e0]
const S48 = 48;     // [0x4375b4]
const P7 = 7;       // [0x437748]
const T123 = 123;   // [0x437730]
const P17 = 17;     // [0x43772c]
const S38 = 38;     // [0x437728]
const A30 = 30;     // [0x437278]
const P117 = 117;   // [0x437710]
const D051 = 0.051;   // [0x4376c0] double
const D021 = 0.021;   // [0x437740] double
const D321 = 0.321;   // [0x437738] double
const D2151 = 0.2151; // [0x437720] double
const D0521 = 0.0521; // [0x437718] double
const D10151 = 1.0151; // [0x437708] double
const D10221 = 1.0221; // [0x437700] double
const D14321 = 1.4321; // [0x4376f8] double
const ONE = 1;      // [0x4371e0]
const BIAS = 2;     // [0x437298]
const TENTH = 0.1;  // [0x4376f0]
const EMIT = 0.21;  // [0x4376e8] double
const fK = (k) => f32(k);

export function energiaDotSources(seconds) {
  const t = f32(seconds);                 // [0x55a1ac], a float
  const p7 = t + fK(P7);                  // FADD float, kept on the stack (0x410633)
  const p17 = t + fK(P17);                // 0x4106a7
  return [
    {
      x: f32(Math.sin(t * fK(K0)) * fK(A40)),
      y: f32(Math.cos(t * fK(K1)) * fK(A40)),
      z: f32(Math.sin(t * fK(K2)) * fK(A50)),
      radius: 40,                         // [0x55a28c]
      strength: f32(Math.sin(t * fK(K3)) * fK(A36) + fK(S48)),
    },
    {
      x: f32(Math.sin(D051 * p7) * fK(A40)),
      y: f32(Math.cos(D021 * p7) * fK(A40)),
      z: f32(Math.sin(D321 * p7) * fK(A40)),
      radius: 40,                         // [0x55a2a0]
      strength: f32(Math.sin((t - fK(T123)) * fK(K1)) * fK(P17) + fK(S38)),
    },
    {
      x: f32(Math.sin(D2151 * p17) * fK(A30)),
      y: f32(Math.cos(D321 * p17) * fK(A30)),
      z: f32(Math.sin(D0521 * p17) * fK(A30)),
      radius: 40,                         // [0x55a2b4]
      strength: fK(S38),                  // the loop multiplies by [0x437728] directly
    },
    {
      x: f32(Math.sin((t + fK(P117)) * D10151) * fK(A50)),
      y: f32(Math.cos(p17 * D10221) * fK(A50)),
      z: f32(Math.cos(p7 * D14321) * fK(A50)),
      radius: 30,                         // [0x55a2c8]
      strength: fK(S48),                  // [0x4375b4]
    },
  ];
}

// 0x410783–0x4108ea, per lattice record (x, y, z, field: floats): field = 0, then per source
// d = sqrt((dz² + dy²) + dx²) (that summation order, 0x4107a4–0x4107b4); if d < r,
// field = (float)((1 − d/r)² · strength + field); finally field = (float)(field − 2).
export function energiaDotField(x, y, z, sources) {
  let field = 0;
  for (const source of sources) {
    const dx = x - source.x, dy = y - source.y, dz = z - source.z;
    const distance = Math.sqrt((dz * dz + dy * dy) + dx * dx);
    if (!(distance < source.radius)) continue;
    const k = fK(ONE) - distance / source.radius;
    field = f32(k * k * source.strength + field);
  }
  return f32(field - fK(BIAS));
}

// 0x410997: FLD field; FMUL float 0.1; FISTP qword (ties to even); FILD; FCOMP double 0.21
export const energiaDotEmits = (field) => fist32(field * fK(TENTH)) > EMIT;

export class EnergiaDotFieldEffect {
  constructor(mgl, texture) {
    this.mgl = mgl;
    this.texture = texture;
  }

  render(seconds) {
    const { mgl } = this;
    const sources = energiaDotSources(seconds);

    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadIdentity();
    mgl.frustum(-0.5, 0.5, -0.375, 0.375, 1, 5000);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadIdentity();
    mgl.translate(0, 0, -100);
    mgl.rotate(seconds * 10, 1, 0, 0);
    mgl.rotate(seconds * 10, 0, 1, 0);
    mgl.rotate(seconds * 10, 0, 0, 1);
    // glGetFloatv(GL_MODELVIEW_MATRIX) then glLoadIdentity: the vertices go out in eye space
    const m = Float32Array.from(mgl.matrices[mgl.MODELVIEW].m);
    mgl.loadIdentity();

    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(true);
    mgl.texGenSphereMap(false);
    mgl.bindTexture(this.texture);
    mgl.texEnv({ mode: 'modulate' });
    // no GL_TEXTURE write: the original never selects it here, so the matrix left in force
    // (identity, or mode 4's from the previous frame — main.js) applies.
    mgl.enableLighting(false);
    mgl.enableDepthTest(false);
    mgl.depthMask(false);
    mgl.enableCullFace(false);
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    mgl.color4(1, 0.91, 0.892, 0.074);

    mgl.shadeModel(mgl.SMOOTH);   // 0x410470 sets GL_SMOOTH (call streams s0–s125)
    mgl.begin(mgl.QUADS);
    for (let iz = 0; iz < GRID_SIZE; iz++) {
      const z = iz / GRID_SIZE * GRID_EXTENT + GRID_ORIGIN;
      for (let iy = 0; iy < GRID_SIZE; iy++) {
        const y = iy / GRID_SIZE * GRID_EXTENT + GRID_ORIGIN;
        for (let ix = 0; ix < GRID_SIZE; ix++) {
          const x = ix / GRID_SIZE * GRID_EXTENT + GRID_ORIGIN;
          const field = energiaDotField(x, y, z, sources);
          if (!energiaDotEmits(field)) continue;
          const halfSize = field * fK(TENTH);
          const ex = m[0] * x + m[4] * y + m[8] * z + m[12];
          const ey = m[1] * x + m[5] * y + m[9] * z + m[13];
          const ez = m[2] * x + m[6] * y + m[10] * z + m[14];
          mgl.texCoord2(0, 0); mgl.vertex3(ex - halfSize, ey - halfSize, ez);
          mgl.texCoord2(0, 1); mgl.vertex3(ex - halfSize, ey + halfSize, ez);
          mgl.texCoord2(1, 1); mgl.vertex3(ex + halfSize, ey + halfSize, ez);
          mgl.texCoord2(1, 0); mgl.vertex3(ex + halfSize, ey - halfSize, ez);
        }
      }
    }
    mgl.end();
    mgl.depthMask(true);
  }
}
