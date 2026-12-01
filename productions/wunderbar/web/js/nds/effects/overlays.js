// overlays.js — the 2D overlay effects: Lyrics, Flash, Wunderbar, Overlay ("Frame".."Frame4"),
// Greets. Source: work/re/specs/effects-a.md §1–§5 (constructors and frame functions,
// PROVEN from listings) and renderer.md §1.6–§1.7 (an overlay is drawn by
// Renderer.FUN_005898f0 with the pass its material's SHADER NAME selects).
//
// Each overlay is the engine quad FUN_00581970 (engine/mesh.js makeQuad) carrying a
// freshly constructed Material (FUN_00565010 defaults) whose shader name is set with
// FUN_0053dbd0 and whose slot-0 (ambientMap) texture is set with FUN_00565bd0.
import { Effect } from '../effect.js';
import { makeQuad } from '../../engine/mesh.js';
import { Material } from '../../engine/material.js';
import { f, PI, sinf, cosf, identity } from '../../engine/math.js';

// new Material(name) + setShader(shaderName) + optional slot-0 texture
async function overlayMaterial(demo, name, shaderName, texturePath = null) {
  const m = new Material(name);
  m.shaderName = shaderName;                                  // FUN_0053dbd0
  if (texturePath) m.layers[0].textureName = (await demo.textures.load(texturePath)).label;   // FUN_00565bd0(0, tex)
  return demo.renderer.loadMaterial(m);
}
const setColor = (m, v) => { m.ambient = [f(v), f(v), f(v), f(v)]; };   // FUN_00565960(v, v, v, v)

// Matrix4f identity with FUN_00592770 (diagonal sx, sy, sz) and FUN_005926d0 (m[3][0..2])
function scaleTranslate(sx, sy, sz, tx = null, ty = 0, tz = 0) {
  const M = identity();
  M[0] = f(sx); M[5] = f(sy); M[10] = f(sz);
  if (tx !== null) { M[12] = f(tx); M[13] = f(ty); M[14] = f(tz); }
  return M;
}

// §1 Lyrics — ctor FUN_0052f470(this, name, texName), frame FUN_0052f890
// EVIDENCE: wunderbar.effects [PROVEN]
export class Lyrics extends Effect {
  static async create(demo, name, texName) {
    const e = new Lyrics(name);
    e.addFloat('Hop', 0, 1, 0);
    e.renderer = demo.renderer;
    // tex.FUN_0056b3f0() (texture+0x44 = 0): meaning UNKNOWN, not reproduced
    e.quad = makeQuad('LyricsQuad', 1.0, f(0.2));
    e.quad.material = await overlayMaterial(demo, 'Lyrics', 'Overlay', `.\\misc\\${texName}.png`);
    setColor(e.quad.material, 1);
    return e;
  }

  frame(t) {
    const sy = f(f(sinf(f(t * f(1.8))) * f(0.2)) + f(0.8));      // arg 2, computed first
    const sx = f(f(sinf(f(t * f(2.3))) * f(0.2)) + f(0.8));      // arg 1
    const M = scaleTranslate(sx, sy, 1, 0, this.param('Hop'), 0);
    this.quad.matrix = M;                                       // FUN_005508c0
    this.renderer.setWorld(M);                                  // FUN_00588c60
    this.renderer.renderOverlay(this.quad);                     // FUN_005898f0
  }
}

// §2 Flash — ctor FUN_0052f140, frame FUN_0052f3c0 (t unused). Strength is spectrum-bound.
export class Flash extends Effect {
  static async create(demo) {
    const e = new Flash('Flash');
    e.addFloat('Strength', 0, 1, 1);
    e.renderer = demo.renderer;
    e.quad = makeQuad('LyricsQuad', 1.0, 1.0);                  // the name really is "LyricsQuad"
    e.quad.material = await overlayMaterial(demo, 'Flash', 'Overlay');   // no texture assigned
    return e;
  }

  frame() {
    setColor(this.quad.material, this.param('Strength'));
    this.renderer.renderOverlay(this.quad);                     // no world or surface matrix set
  }
}

// §3 Wunderbar — ctor FUN_0052ec50, frame FUN_0052ef60
export class Wunderbar extends Effect {
  static async create(demo) {
    const e = new Wunderbar('Wunderbar');
    e.addFloat('Intensity', 0, 1, 1);
    e.renderer = demo.renderer;
    e.quad = makeQuad('Nein', f(0.7), f(0.7));
    // tex.FUN_0056b3f0() and tex.vtbl[+0x1c]() — meaning NOT READ, not reproduced
    e.quad.material = await overlayMaterial(demo, 'Wonder', 'Overlay', '.\\misc\\wunderbar.png');
    return e;
  }

  frame(t) {
    const sy = f(f(sinf(f(t * f(2.256))) * f(0.3)) + 1);         // arg 2, computed first
    const sx = f(f(f(-cosf(f(3 * t))) * f(0.3)) + 1);            // arg 1 (fchs before the fmul)
    const M = scaleTranslate(sx, sy, 1);
    this.quad.matrix = M;
    this.renderer.setWorld(M);
    setColor(this.quad.material, this.param('Intensity'));
    // quad.material.FUN_005423d0("worldTransform", M): a material custom variable
    // (renderer.md §7 item 19, NOT READ). It carries the same M the surface matrix gives
    // the worldTransform uniform, so it is recorded here and not applied separately.
    this.quad.material.customVars = { worldTransform: M };
    this.renderer.renderOverlay(this.quad);
  }
}

// §4 Overlay ("Frame" … "Frame4") — ctor FUN_0052f960(this, name), frame FUN_0052fd20
export class Overlay extends Effect {
  static async create(demo, name) {
    const e = new Overlay(name);
    e.renderer = demo.renderer;
    e.quad = makeQuad('GreetQuad', 1.0, 1.0);
    e.quad.material = await overlayMaterial(demo, 'Overlay', 'MulOverlay', `.\\misc\\${name}.png`);
    setColor(e.quad.material, 1);
    return e;
  }

  frame() { this.renderer.renderOverlay(this.quad); }
}

// §5 Greets — ctor FUN_0052fd50, frame FUN_00530140
export class Greets extends Effect {
  static async create(demo) {
    const e = new Greets('Greets');
    e.addFloat('Brightness', 0, 1, 1);
    e.renderer = demo.renderer;
    e.textures = [];
    for (let i = 0; i < 13; i++) e.textures.push((await demo.textures.load(`.\\misc\\greet${i + 1}.png`)).label);
    e.quad = makeQuad('GreetQuad', f(0.8), f(0.3));
    e.quad.material = await overlayMaterial(demo, 'Greet', 'Overlay');
    return e;
  }

  frame(t) {
    const x = f(f(t / 120) * 199);                              // fst [ebp-0x14]
    const n = Math.trunc(x);                                    // _ftol2: truncation (t >= 0 here)
    const idx = n % 13;                                         // idiv: signed remainder
    const frac = f(x - Math.trunc(x));                          // FUN_0053bfa0: fsubr
    const s = f(sinf(f(frac * PI)));
    const b = f(this.param('Brightness') * s);
    this.quad.material.layers[0].textureName = this.textures[idx];
    setColor(this.quad.material, b);
    this.renderer.renderOverlay(this.quad);
  }
}
