// fire.js — fire.srx, 914 cubes swept along a spiral.
//
// Read from re/plugins/fire.md: ctor FUN_10001000, OnCommand @ 0x10001390,
// setup FUN_10001430, Draw FUN_100012d0, RenderFire FUN_10001b30, DrawCube
// FUN_10001560. Constants resolved from fire.srx's .rdata.
//
// The scene's Box01 is hidden from the normal render and reused as a stamp:
// every iteration rewrites its 26 vertices in place to an axis-aligned cube at
// the next point of the curve and issues its own DrawIndexedPrimitive. 914
// draw calls a frame, all sharing one 26-vertex mesh.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { renderScene, setCameraAsCurrent } from '../scene.js';
import { VERTEX_FLOATS, FLAG_HIDDEN } from '../zeu.js';
import { D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2, D3DTS_WORLD } from '../shared/minid3d7.js';

/**
 * Which corner of the cube each of Box01's 26 vertices becomes, decoded from
 * the writes in DrawCube (offsets 0x00..0x44c at stride 0x2c). +1 is
 * coord + size, -1 is coord - size. The duplication is the .zeu's own: a Max
 * box exported with per-face vertices.
 */
const CORNERS = [
  [+1, +1, +1], [-1, +1, +1], [-1, -1, +1], [+1, -1, +1], [+1, +1, -1],
  [+1, -1, -1], [-1, -1, -1], [-1, +1, -1], [+1, -1, -1], [+1, -1, +1],
  [-1, -1, +1], [-1, -1, +1], [-1, -1, -1], [+1, -1, -1], [+1, +1, +1],
  [+1, -1, -1], [-1, +1, -1], [-1, +1, +1], [+1, +1, +1], [+1, +1, +1],
  [+1, +1, -1], [-1, +1, -1], [-1, -1, -1], [-1, +1, +1], [-1, +1, +1],
  [-1, -1, -1],
];

export class FireEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;
    this.filename = '';
    this.objectsize = 10;
    this.stevieparm = 30;      // script sets 24
    this.stevieadd = 4;        // script sets 5
    this.scene = null;
    this.box = null;

    const f = (n, get, set) => this.registerParam(n, PARAM_FLOAT, get, set);
    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    f('objectsize', () => this.objectsize, (v) => { this.objectsize = v; });
    f('stevieparm', () => this.stevieparm, (v) => { this.stevieparm = v; });
    f('stevieadd', () => this.stevieadd, (v) => { this.stevieadd = v; });
    this.registerCommand('reset');     // registered, unhandled
    this.registerCommand('load');
  }

  onCommand(name) {
    if (name !== 'load') return;
    this.scene = this.demo.loadScene?.(this.filename) ?? null;
    if (!this.scene) return;
    const box = this.scene.get('box01');
    if (!box) throw new Error("fire: the scene has no object named Box01 ('Please name the minimal object Box01')");
    this.box = box;
    // Hidden from cScene::Render — the plugin draws it itself, many times.
    box.flags |= FLAG_HIDDEN;
    // The original also allocates a 27000+900 byte cellular-automaton buffer
    // here and seeds it with 900 rand() calls. Nothing ever reads it: it is a
    // leftover from an abandoned fire implementation, and the only use of
    // rand() in the plugin. Not reproduced — it cannot affect a pixel.
  }

  draw() {
    if (!this.scene || !this.box) return;
    this.beginFrame();
    const dev = this.device;

    const cam = this.scene.get('camera01');
    if (cam) setCameraAsCurrent(dev, this.scene, cam, 640, 480);
    renderScene(dev, this.demo.materials, this.scene, this.phase);

    // --- RenderFire -------------------------------------------------------
    const bucket = this.box.buckets[0];
    dev.SetTransform(D3DTS_WORLD, this.box.world);
    if (bucket.materialId === -1) bucket.materialId = this.demo.materials.getMaterial(bucket.material);
    this.demo.materials.setMaterial(bucket.materialId);

    const size = Math.trunc(this.objectsize);      // __ftol
    const tp = this.phase * (1 / 30);              // 0x3d088889
    const v = bucket.verts;
    const u32 = new Uint32Array(v.buffer, v.byteOffset);

    for (let t = 0; t < 1.371; t += 0.0015) {
      const a = t + tp;
      const s1 = Math.sin(Math.sin(a) + 2 * Math.cos(a)) + 1.5;
      const R = s1 * Math.sqrt(1.87 - t * t);
      const cos100t = Math.cos(100 * t);
      const x = 75 * R * Math.sin(100 * t);
      const y = 150 * R * cos100t;
      const z = 150 * t;

      const grey = Math.min(Math.max(Math.trunc(255 - (2 * R * cos100t + this.stevieadd) * this.stevieparm), 0), 255) & 0xff;
      const color = (grey * 0x01010101) >>> 0;

      for (let i = 0; i < CORNERS.length; i++) {
        const o = i * VERTEX_FLOATS;
        const c = CORNERS[i];
        v[o] = x + c[0] * size;
        v[o + 1] = y + c[1] * size;
        v[o + 2] = z + c[2] * size;
        u32[o + 6] = color;
      }
      dev.DrawIndexedPrimitive(
        D3DPT_TRIANGLELIST, FVF_XYZ_NORMAL_DIFFUSE_TEX2,
        v, bucket.vertexCount, bucket.indices, bucket.faceCount * 3, 0,
      );
    }
  }
}
