// scene.js — Noir3D's scene graph: Node, Camera, PointLight, Model, Scene.
//
// Source: work/re/specs/math-scene.md §3–§7 (layouts, local/world matrices, camera,
// lights, Scene update/render, XML) and renderer.md §1.3 (traversals). Conventions that
// look wrong and are the original's: rotation[0] turns about Z and rotation[2] about X;
// local = S × T × R; world = parentWorld × local; no dirty flags (every update recomputes
// every matrix); the camera's view is built from its POSITION MEMBER, not its world matrix.
import { f, v3, identity, mul, localMatrix, perspective, lookAt, QUARTER_PI } from './math.js';
import { parseXML, child, childrenNamed } from './xml.js';
import { Material } from './material.js';
import { TriangleList } from './mesh.js';

// EVIDENCE: wunderbar.engine [PROVEN]
export class Node {
  constructor(name = '', type = 'dummy') {
    this.name = name;
    this.type = type;
    this.enabled = true;            // +0x24: gates the RENDER traversals only
    this.position = v3();           // +0x25
    this.rotation = v3();           // +0x31, radians
    this.scale = v3(1, 1, 1);       // +0x3d
    this.local = identity();        // +0x49
    this.world = identity();        // +0x89
    this.children = [];
    this.parent = null;
  }

  add(child) { child.parent = this; this.children.push(child); return child; }

  // FUN_005a3920 / 005a39e0 / 005a3aa0 / 005a3ad0 — no matrix is touched until the next update
  setPosition(x, y, z) { this.position = v3(x, y, z); }
  setRotation(a1, a2, a3) { this.rotation = v3(a1, a2, a3); }
  setScale(s) { this.scale = v3(s, s, s); }
  setScale3(x, y, z) { this.scale = v3(x, y, z); }

  // FUN_005a5060 — pre-order: own local and world, then children
  updateWorld(parentWorld) {
    this.local = localMatrix(this.position, this.rotation, this.scale);
    this.world = mul(this.local, parentWorld);       // parentWorld × local
    for (const c of this.children) c.updateWorld(this.world);
  }

  // FUN_005a5860 — if enabled: children first, then the node itself
  forEachPostOrder(fn) {
    if (!this.enabled) return;
    for (const c of this.children) c.forEachPostOrder(fn);
    fn(this);
  }
}

export class Camera extends Node {
  constructor(name = 'Camera') {
    super(name, 'camera');
    this.target = v3();             // +0x128
    this.up = v3(0, 1, 0);          // +0x134
    this.fov = QUARTER_PI;          // +0x14c, radians
    this.aspect = 1;                // +0x150 — multiplies the field of view (math-scene §4.2)
    this.near = 1;                  // +0x154
    this.far = 5000;                // +0x158
    this.view = identity();
    this.proj = identity();
  }

  setTarget(x, y, z) { this.target = v3(x, y, z); this.updateView(); }        // FUN_005a1f30
  // FUN_005a20c0 — roll: up = (sin(-a), cos(-a), 0) in look-at mode; angle wrapped to [0, 2π]
  setRoll(a) { const r = f(a); this.up = [f(Math.sin(f(-r))), f(Math.cos(f(-r))), 0]; this.roll = r; this.updateView(); }
  setFieldOfView(a) { this.fov = f(a); this.updateProjection(); }              // FUN_005a22c0
  setAspectRatio(r) { this.aspect = f(r); this.updateProjection(); }           // FUN_005a2310
  setNear(n) { this.near = f(n); this.updateProjection(); }
  setFar(x) { this.far = f(x); this.updateProjection(); }

  updateView() { this.view = lookAt(this.position, this.target, this.up); }                          // FUN_005a2c50
  updateProjection() { this.proj = perspective(this.fov, f(this.aspect * this.fov), this.near, this.far); } // FUN_005a2df0
  updateMatrices() { this.updateView(); this.updateProjection(); }                                   // vtable +0x38
}

export class PointLight extends Node {
  constructor(name = 'Light') {
    super(name, 'pointLight');
    this.ambient = [f(0.5), f(0.5), f(0.5), f(0.5)];   // +0x14c
    this.diffuse = [1, 1, 1, 1];                       // +0x15c
    this.specular = [1, 1, 1, 1];                      // +0x16c
    this.range = 1000;                                 // +0x180
    this.linearAttenuation = 1; this.squaredAttenuation = 0; this.exponentialAttenuation = 0;
  }

  setAmbient(r, g, b, a) { this.ambient = [r, g, b, a].map(f); }      // FUN_005b2160
  setDiffuse(r, g, b, a) { this.diffuse = [r, g, b, a].map(f); }      // FUN_005b21e0
  setSpecular(r, g, b, a) { this.specular = [r, g, b, a].map(f); }    // FUN_005b2260
  setRange(r) { this.range = f(r); }                                   // FUN_005b28f0

  // vtable +0x1c = FUN_005b1c70 "Finding interactions for light": a SNAPSHOT of the
  // scene's nodes of type model (FUN_005a36f0) whose cast-shadow byte is set
  // (FUN_005aea10) at the moment it is called; the shadow pass (FUN_0058de70) draws these
  // and only these. The guard light+0x17c is never written by anything in the image (its
  // setter 0x5b22e0 has no caller), so it holds the debug heap's non-zero fill and the
  // build always runs.
  findInteractions(scene) {
    this.interactions = [];
    const walk = (n) => { if (n instanceof Model && n.castShadow) this.interactions.push(n); for (const c of n.children) walk(c); };
    walk(scene.root);
    return this.interactions;
  }
}

export class Model extends Node {
  constructor(name, surface = null) {
    super(name, 'model');
    this.surface = surface;        // +0x174
    this.visible = true;           // +0x124 byte: drawn by the geometry traversal when set
    this.castShadow = true;        // +0x125 byte: the Model constructor writes 1 (0x5ae507); set-cast-shadow 0x5ae910
  }
}

export class Scene {
  constructor(name = 'Scene') {
    this.name = name;
    this.root = new Node('Root', 'dummy');
    this.camera = null;                     // +0x18
    this.defaultMaterial = new Material('Default');
    this.materials = new Map();             // name -> Material (the file's <Material> blocks)
    this.particleSystems = [];              // the scene's particle manager (+0x50)
    this.background = null;                 // +0x58: an overlay surface drawn first, if set
  }

  setCamera(cam) { this.camera = cam; }    // FUN_0059baf0

  find(name) {
    let hit = null;
    const walk = (n) => { if (!hit && n.name === name) hit = n; for (const c of n.children) walk(c); };
    walk(this.root);
    return hit;
  }

  // FUN_0059c660 — particles (with the engine timer), every world matrix, the camera
  update(engineSeconds) {
    for (const ps of this.particleSystems) ps.update(engineSeconds);
    this.root.updateWorld(identity());
    if (this.camera) this.camera.updateMatrices();
  }

  // The view the release renders through (Game::SceneView FUN_005dd550 — the hidden
  // editor's viewport) sets the active camera's aspect from its size every frame:
  // f(height / width) = 0.75 at 800x600 (math-scene.md §4.2). OBSERVED value in every
  // recorded projTransform; which scene's camera it addresses was not read, and every
  // recorded camera shows it.
  applyViewAspect(width, height) { if (this.camera) this.camera.setAspectRatio(f(height / width)); }

  // FUN_0059c6d0
  render(renderer) {
    this.applyViewAspect(renderer.device.width, renderer.device.height);
    if (this.background) renderer.renderOverlay(this.background);
    renderer.setDefaultMaterial(this.defaultMaterial);
    renderer.setCamera(this.camera);
    const lights = [];                                        // FUN_005a5980: post-order over enabled nodes
    this.root.forEachPostOrder((n) => { if (n instanceof PointLight) lights.push(n); });
    renderer.renderScene(this, lights);
    renderer.setCamera(null);
  }

  // scenes/*.xml (math-scene §7). Model surfaces are read from scenes/<node name>.surf.
  static async load(text, loadSurf) {
    const root = parseXML(text);
    const scene = new Scene(root.attrs.Name);
    for (const m of childrenNamed(root, 'Material')) scene.materials.set(m.attrs.Name, Material.fromElement(m));
    const vec = (el, tag, cur) => { const c = child(el, tag); return c ? ['X', 'Y', 'Z'].map((k, i) => (c.attrs[k] !== undefined ? f(Number(c.attrs[k])) : cur[i])) : cur; };
    const build = async (el) => {
      const type = el.attrs.Type;
      let node;
      if (type === 'camera') {
        node = new Camera(el.attrs.Name);
        node.target = vec(el, 'Target', node.target);
        for (const [k, a] of [['fov', 'FieldOfView'], ['aspect', 'AspectRatio'], ['near', 'NearPlane'], ['far', 'FarPlane']]) if (el.attrs[a] !== undefined) node[k] = f(Number(el.attrs[a]));
      } else if (type === 'pointLight') {
        node = new PointLight(el.attrs.Name);
        const col = (tag, cur) => { const c = child(el, tag); return c ? ['R', 'G', 'B', 'A'].map((k) => f(Number(c.attrs[k]))) : cur; };
        node.ambient = col('AmbientColor', node.ambient); node.diffuse = col('DiffuseColor', node.diffuse); node.specular = col('SpecularColor', node.specular);
        for (const [k, a] of [['range', 'Range'], ['linearAttenuation', 'LinearAttenuation'], ['squaredAttenuation', 'SquaredAttenuation'], ['exponentialAttenuation', 'ExponentialAttenuation']]) if (el.attrs[a] !== undefined) node[k] = f(Number(el.attrs[a]));
      } else if (type === 'model') {
        const s = child(el, 'Surface');
        const surface = TriangleList.fromSurf(el.attrs.Name, await loadSurf(el.attrs.Name));
        if (s && (surface.vertexCount !== Number(s.attrs.NumVertices) || surface.indices.length !== Number(s.attrs.NumIndices))) throw new Error(`${el.attrs.Name}.surf does not match its <Surface>`);
        surface.material = s?.attrs.Material ? scene.materials.get(s.attrs.Material) ?? null : null;
        surface.prepare();
        node = new Model(el.attrs.Name, surface);
        if (el.attrs.CastShadow !== undefined) node.castShadow = el.attrs.CastShadow === 'true';    // model+0x125, attribute read at 0x5af297
      } else node = new Node(el.attrs.Name, type);
      node.position = vec(el, 'Position', node.position);
      node.rotation = vec(el, 'Rotation', node.rotation);
      node.scale = vec(el, 'Scale', node.scale);
      for (const c of childrenNamed(el, 'Node')) node.add(await build(c));
      return node;
    };
    const r = child(root, 'Root');
    if (r) scene.root = await build(r);
    return scene;
  }
}
