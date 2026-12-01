// scene.js — Noir3D 1.0 scene graph as Push the Tempo uses it: Node, Camera, PointLight,
// Model, Overlay, Scene.
//
// Sources (ptt.unpacked.exe; work/re/effects-a.md §1, effects-b.md §0.2, mesh.md):
//   Node::SetPosition 0x57acf0 / SetRotation 0x57ae60 — plain stores; the local matrix
//     T·R·S (Node vtable +0x18, 0x57bbd0) is rebuilt by Scene::Update (0x5670e0), which
//     walks every node (vtable +0x1c) and then the ACTIVE camera's UpdateMatrices
//     (vtable +0x28 = 0x5770e0 view, 0x5773b0 projection).
//   Camera ctor 0x576030: FOV π/4, aspect 1, near 1, far 5000, type (+0x114) 1;
//     SetRoll 0x576530: a wrapped into [0, 2π) by repeated subtraction (no lower wrap); for
//     type 1 up = (sin(-a), cos(-a), 0).
//   Scene files: flat <NODE>s under <SCENE> (no hierarchy in any shipped scene), drawn in
//     document order (g8: NGon05, GeoSphere0, GeoSphere1, NGon02, NGon04, NGon050, NGon03).
//   Lights are created by the effects (no shipped scene has one) and kept in AddLight order.
import { f, v3, identity, localMatrix, lookAt, perspective, sinf, cosf, PI } from './math.js';
import { parseXML, child, childrenNamed } from './xml.js';
import { Material } from './material.js';
import { parseSurf } from './surf.js';
import { buildSurface, surfaceAttrsFromXml, DECL_MESH, DECL_MESH_BLEND } from './mesh.js';
import { shadowVolumeOf } from './shadows.js';

// EVIDENCE: push-the-tempo.engine [PROVEN]
export class Node {
  constructor(name = '', type = 'dummy') {
    this.name = name; this.type = type;
    this.position = v3(); this.rotation = v3(); this.scale = v3(1, 1, 1);
    this.world = identity();
  }
  setPosition(x, y, z) { this.position = v3(x, y, z); }
  setRotation(x, y, z) { this.rotation = v3(x, y, z); }
  update() { this.world = localMatrix(this.position, this.rotation, this.scale); }
}

export class Camera extends Node {
  constructor(name = 'camera') {
    super(name, 'camera');
    this.target = v3(); this.up = v3(0, 1, 0);
    this.fov = f(f(PI) * 0.25); this.aspect = 1; this.near = 1; this.far = 5000;
    this.roll = 0;
    this.view = identity(); this.proj = identity();
  }
  setTarget(x, y, z) { this.target = v3(x, y, z); }
  setUp(x, y, z) { this.up = v3(x, y, z); }
  setFieldOfView(a) { this.fov = f(a); }
  getFieldOfView() { return this.fov; }
  setFarPlane(x) { this.far = f(x); }
  setRoll(a) {
    a = f(a);
    const twoPi = f(2 * f(PI));
    while (a >= twoPi) a = f(a - twoPi);
    this.up = [sinf(f(-a)), cosf(f(-a)), 0];
    this.roll = a;
  }
  updateMatrices() {
    this.view = lookAt(this.position, this.target, this.up);
    this.proj = perspective(this.fov, this.aspect, this.near, this.far);
  }
}

export class PointLight extends Node {
  constructor(name = 'light') {
    super(name, 'pointLight');
    this.ambient = [0, 0, 0, 0]; this.diffuse = [1, 1, 1, 1]; this.specular = [1, 1, 1, 1];
    this.squaredAttenuation = 0; this.castShadows = true;
  }
  setAmbient(r, g, b, a) { this.ambient = [r, g, b, a].map(f); }
  setDiffuse(r, g, b, a) { this.diffuse = [r, g, b, a].map(f); }
  setSpecular(r, g, b, a) { this.specular = [r, g, b, a].map(f); }
  setSquaredAttenuation(x) { this.squaredAttenuation = f(x); }
  setCastShadows(on) { this.castShadows = !!on; }
}

export class Model extends Node {
  constructor(name, surface) { super(name, 'model'); this.surface = surface; this.castShadow = true; }
}

// Overlay::Create(halfWidth, h, flag) 0x562fc0: the quad (-w,1) (w,1) (-w,-1) (w,-1),
// texcoords (0,0) (1,0) (0,1) (1,1), indices 3 1 0 2 3 0 (g8 draws #0, #1, #18)
export class Overlay {
  constructor(halfWidth = 1, material = null) { this.halfWidth = f(halfWidth); this.material = material; }
  getMaterial() { return this.material; }
  setMaterial(m) { this.material = m; }
}

export class Scene {
  constructor(name = 'scene') {
    this.name = name;
    this.nodes = [];            // models in document / AddObject order
    this.cameras = [];
    this.lights = [];
    this.activeCamera = null;
    this.materials = new Map();
  }
  createCamera(name) { return new Camera(name); }
  addCamera(c) { this.cameras.push(c); }
  findCamera(name) { return this.cameras.find((c) => c.name === name) ?? null; }
  setActiveCamera(c) { this.activeCamera = c; }
  createPointLight(name) { return new PointLight(name); }
  // Scene::AddLight -> Light::findInteractions 0x583d60 (casting lights only): a volume is
  // made for every CASTSHADOW model, but the list head is overwritten per scene object
  // (0x583e7e / 0x583f46), so the light keeps only the LAST caster added before it
  // (work/re/mesh.md §8; f57: Sphere02 of five)
  addLight(l) {
    this.lights.push(l);
    if (l.castShadows) {
      const casters = this.nodes.filter((n) => n.type === 'model' && n.castShadow && n.surface?.shadow);
      l.interaction = casters.length ? { model: casters.at(-1), count: 0, indices: null } : null;
    }
  }
  addObject(m) { this.nodes.push(m); }
  findModel(name) { return this.nodes.find((n) => n.type === 'model' && n.name === name) ?? null; }

  // Scene::Update 0x5670e0 — first Engine vtbl +0x10 (EngineD3D 0x5b9db0), which TICKS the
  // engine's QPC timer (onUpdate, set by demo.js), then every node, then the active camera
  update() {
    this.onUpdate?.();
    for (const n of this.nodes) n.update();
    for (const l of this.lights) l.update();
    this.activeCamera?.updateMatrices();
  }

  // Factory::LoadScene 0x554340: path like "./scenes/bloem2/bloem.xml"; the meshes are
  // <dir>/<NODE NAME>.surf. opts.blend: the node names whose surface carries the
  // FUN_00507140 blend weights (set by the effect that calls it at Load).
  static async load(assets, path, opts = {}) {
    const text = await assets.text(path);
    const root = parseXML(text);
    const scene = new Scene(root.attrs.NAME);
    for (const m of childrenNamed(root, 'MATERIAL')) scene.materials.set(m.attrs.NAME, Material.fromElement(m));
    const dir = path.replace(/[^\\/]*$/, '');
    const vec = (el, tag, cur) => { const c = child(el, tag); return c ? ['X', 'Y', 'Z'].map((k) => f(Number(c.attrs[k]))) : cur; };
    for (const el of childrenNamed(root, 'NODE')) {
      const type = el.attrs.TYPE;
      let node;
      if (type === 'camera') {
        node = new Camera(el.attrs.NAME);
        node.target = vec(el, 'TARGET', node.target);
        for (const [k, a] of [['fov', 'FIELDOFVIEW'], ['aspect', 'ASPECTRATIO'], ['near', 'NEARPLANE'], ['far', 'FARPLANE']]) if (el.attrs[a] !== undefined) node[k] = f(Number(el.attrs[a]));
        scene.cameras.push(node);
      } else if (type === 'model') {
        const s = child(el, 'SURFACE');
        const surf = opts.cache?.has(`${path}|${el.attrs.NAME}|${(opts.blend ?? []).includes(el.attrs.NAME)}`.toLowerCase()) ? null : parseSurf(await assets.bytes(`${dir}${el.attrs.NAME}.surf`));
        const blend = (opts.blend ?? []).includes(el.attrs.NAME);
        // a fresh show (demo.reset) reloads every scene: the built geometry is the same, so it
        // is built once and shared (the per-load parts — material — are set on a copy)
        const ckey = `${path}|${el.attrs.NAME}|${blend}`.toLowerCase();
        const proto = opts.cache?.get(ckey) ?? buildSurface(surf, surfaceAttrsFromXml(text, el.attrs.NAME), { blendWeights: blend });
        // every static surface gets its shadow-volume geometry at upload (shadows.js)
        if (!proto.shadow) proto.shadow = shadowVolumeOf(surf, proto);
        opts.cache?.set(ckey, proto);
        const built = { ...proto };
        // the floats the original read past the end of its UV array: their recorded values
        // (OBSERVED, bake-assets.mjs "HEAP READS"); without them the stand-ins stay and the
        // surface is flagged
        const key = `${dir.replace(/^\.?\/?scenes\//i, '').replace(/\/$/, '')}/${el.attrs.NAME}${blend ? '#blend' : ''}`.toLowerCase();
        const reads = assets.manifest.heapReads?.[key];
        if (reads && !proto.heapReadsApplied) { proto.heapReadsApplied = reads.length; const bits = new Uint32Array(built.vertices.buffer, built.vertices.byteOffset, built.vertices.length); for (const [i, v] of reads) bits[i] = v; built.heapReadsApplied = reads.length; }
        else if (reads) built.heapReadsApplied = proto.heapReadsApplied;
        else if (built.unknown.some((x) => x)) built.heapReadsMissing = true;
        built.material = scene.materials.get(s?.attrs.MATERIAL) ?? new Material('default');
        built.name = el.attrs.NAME;
        built.decl = built.strideFloats === 13 ? DECL_MESH_BLEND : DECL_MESH;
        node = new Model(el.attrs.NAME, built);
        node.castShadow = el.attrs.CASTSHADOW === 'true';        // model +0x115
        scene.nodes.push(node);
      } else continue;
      node.position = vec(el, 'POSITION', node.position);
      node.rotation = vec(el, 'ROTATION', node.rotation);
      node.scale = vec(el, 'SCALE', node.scale);
    }
    return scene;
  }
}
