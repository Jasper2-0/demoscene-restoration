// scenes.js — the two scene effects: Environment and Squidy.
// Source: work/re/specs/effects-a.md §7 (ctor FUN_00531450, frame FUN_00531a20) and §8
// (ctor FUN_00531bb0, frame FUN_005322b0); shadow volumes in engine/shadows.js
// (renderer.md §6).
import { Effect } from '../effect.js';
import { Camera, PointLight, Model } from '../../engine/scene.js';
import { TriangleList } from '../../engine/mesh.js';
import { f, PI, sinf, cosf } from '../../engine/math.js';
import { installShadows, prepareShadowEdges } from '../../engine/shadows.js';

// §7 Environment
// EVIDENCE: wunderbar.effects [PROVEN]
export class Environment extends Effect {
  static async create(demo) {
    const e = new Environment('Environment');
    e.addFloat('Punch', 0, 300, 0);
    e.addVector('Camera Target', [0, 0, 0]);
    e.addVector('Camera Pos', [0, 0, 200]);
    e.addFloat('Camera Roll', f(-PI), PI, 0);
    const scene = e.scene = await demo.loadScene('.\\scenes\\environment.xml');
    const cam = e.cam = scene.root.add(new Camera('EnvCam'));
    cam.setTarget(0, 0, 0);
    cam.setRoll(0);
    const l1 = e.light1 = scene.root.add(new PointLight('Light1'));
    l1.setPosition(0, 0, 0);
    l1.setAmbient(1, 1, 1, 1);                                 // FUN_005b2160, colour at light+0x14c
    l1.setRange(1000);
    e.hedra = scene.find('Hedra03');
    // 0x5318f9: hedra.surface->vtbl[+0x18]() = TriangleList FUN_005520d0, compute normals
    // (vtable 0x7b2968): the file's normals are replaced by the engine's.
    e.hedra.surface.computeNormals();
    e.hedra.surface.dirty = true;
    const mat = await demo.loadMaterial('.\\materials\\environment.xml');
    mat.texMatrix.bumpS = [4, 0, 0, 0];                       // FUN_00566350(&(1,0,0,0)·4, &(0,1,0,0)·4)
    mat.texMatrix.bumpT = [0, 4, 0, 0];
    e.hedra.surface.material = mat;
    scene.setCamera(cam);
    e.demo = demo;
    return e;
  }

  frame(t) {
    const a2 = f(cosf(f(t * f(0.3754))) * PI);                 // arg 2, computed first
    const a1 = f(sinf(f(t * f(0.7))) * PI);                    // arg 1
    this.hedra.setRotation(a1, a2, t);
    this.cam.setRoll(this.param('Camera Roll'));
    const p = this.param('Camera Pos').slice();
    p[2] = f(this.param('Punch') + p[2]);
    this.cam.setPosition(p[0], p[1], p[2]);                    // FUN_005a3950
    const tg = this.param('Camera Target');
    this.cam.setTarget(tg[0], tg[1], tg[2]);                   // FUN_005a1f60
    const c = this.cam.position;                               // FUN_005a3970: the position member
    this.light1.setPosition(c[0], c[1], c[2]);
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
  }
}

// SurfaceMgr FUN_00581f00(name, xsegs, ysegs, width, height, uv) — the grid behind
// FUN_005a4330 / FUN_0059b530, then the surface's prepare (vtbl+0x2c). PROVEN, listing
// 0x581fc5–0x5822c7: x = i·w/xs + (−w·0.5), y = h·0.5 − j·h/ys, z = 0;
// u = i·1.0/xs, v = j·1.0/ys; per cell (j,i) indices k, k+X, k+X+1, k, k+X+1, k+1
// with X = xs+1, k = j·X + i.
function makeGrid(name, xs, ys, w, h) {
  const X = xs + 1; const Y = ys + 1;
  const m = new TriangleList(name, X * Y, xs * ys * 2);
  m.positions = new Float32Array(3 * X * Y);
  m.uvs = new Float32Array(2 * X * Y);
  const x0 = f(f(-w) * f(0.5)); const y0 = f(h * f(0.5));
  let n = 0;
  for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, n++) {
    m.positions[3 * n] = f(f(f(i * w) / xs) + x0);
    m.positions[3 * n + 1] = f(y0 - f(f(j * h) / ys));      // fsubr
    m.positions[3 * n + 2] = 0;
  }
  n = 0;
  for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, n++) { m.uvs[2 * n] = f(f(i * 1) / xs); m.uvs[2 * n + 1] = f(f(j * 1) / ys); }
  m.indices = new Uint16Array(6 * xs * ys);
  let k = 0;
  for (let j = 0; j < ys; j++) for (let i = 0; i < xs; i++) {
    const b = j * X + i;
    m.indices.set([b, b + X, b + X + 1, b, b + X + 1, b + 1], k); k += 6;
  }
  m.prepare();
  return m;
}

// §8 Squidy
export class Squidy extends Effect {
  static async create(demo) {
    const e = new Squidy('Squidy');
    e.addFloat('Punch', 0, 500, 0);
    const scene = e.scene = await demo.loadScene('.\\scenes\\squidy2.xml');
    const cam = e.cam = scene.root.add(new Camera('SquidCam'));
    cam.setTarget(0, 0, 0);
    cam.setRoll(0);
    const l1 = e.light1 = scene.root.add(new PointLight('Light1'));
    l1.setRange(4000);
    // light1.vtbl[+0x1c]() at 0x531e79 = FUN_005b1c70: the shadow casters are fixed NOW —
    // before the ShadowPlane exists (0x5320bf), so it is never one, whatever its flag
    l1.findInteractions(scene);
    e.hedra = scene.find('Hedra02');
    prepareShadowEdges(e.hedra.surface);                       // FUN_00552d20, FUN_00552ae0
    e.hedra.surface.material = await demo.loadMaterial('.\\materials\\squid.xml');
    const plane = e.plane = scene.root.add(new Model('ShadowPlane', makeGrid('ShadowPlane', 10, 10, f(2200), f(2200))));
    plane.castShadow = false;                                  // FUN_005ae910(0): model[+0x125] = 0
    plane.setPosition(0, 0, -500);
    const mat2 = await demo.loadMaterial('.\\materials\\plane.xml');
    mat2.texMatrix.bumpS = [2, 0, 0, 0];
    mat2.texMatrix.bumpT = [0, 2, 0, 0];
    plane.surface.material = mat2;
    scene.setCamera(cam);
    installShadows(demo.renderer);
    e.demo = demo;
    return e;
  }

  frame(t) {
    const r = this.demo.renderer;
    r.shadowsEnabled = true;                                   // FUN_00588820(1): Renderer+0x11a
    r.shadowGeometry = true;                                   // FUN_00588860(1): +0x11b, use NOT READ; never reset
    const a2 = f(cosf(f(t * f(0.754))) * PI);
    const a1 = f(sinf(f(t * f(0.6))) * PI);
    this.hedra.setRotation(a1, a2, t);
    this.light1.setPosition(0, f(cosf(t) * 100), 500);
    this.cam.setPosition(0, 0, f(this.param('Punch') + 700));
    this.scene.setCamera(this.cam);
    this.scene.update(this.demo.engineTime);
    this.scene.render(r);
    r.shadowsEnabled = false;                                  // FUN_00588820(0)
  }
}
