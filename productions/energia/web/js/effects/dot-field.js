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

export function energiaDotSources(seconds) {
  const t = seconds;
  const phase7 = t + 7;
  const phase17 = t + 17;
  return [
    {
      x: Math.sin(t * 0.41) * 40,
      y: Math.cos(t * 0.61) * 40,
      z: Math.sin(t * 0.21) * 50,
      radius: 40,
      strength: Math.sin(t * 2.21) * 36 + 48,
    },
    {
      x: Math.sin(phase7 * 0.051) * 40,
      y: Math.cos(phase7 * 0.021) * 40,
      z: Math.sin(phase7 * 0.321) * 40,
      radius: 40,
      strength: Math.sin((t - 123) * 0.61) * 17 + 38,
    },
    {
      x: Math.sin(phase17 * 0.2151) * 30,
      y: Math.cos(phase17 * 0.321) * 30,
      z: Math.sin(phase17 * 0.0521) * 30,
      radius: 40,
      strength: 38,
    },
    {
      x: Math.sin((t + 117) * 1.0151) * 50,
      y: Math.cos(phase17 * 1.0221) * 50,
      z: Math.cos(phase7 * 1.4321) * 50,
      radius: 30,
      strength: 48,
    },
  ];
}

function fieldAt(x, y, z, sources) {
  let field = -2;
  for (const source of sources) {
    const distance = Math.hypot(x - source.x, y - source.y, z - source.z);
    if (distance >= source.radius) continue;
    const falloff = 1 - distance / source.radius;
    field += falloff * falloff * source.strength;
  }
  return field;
}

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
          const field = fieldAt(x, y, z, sources);
          // MSVC/x87 fistp rounds to nearest. The executable compares the
          // resulting integer with .21, so values below .5 do not emit.
          if (fist32(field * 0.1) <= 0) continue;
          const halfSize = field * 0.1;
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
