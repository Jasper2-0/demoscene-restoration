// material.js — Noir3D 1.0 Material: maps, the pass ("shader") name, colours, named parameters.
//
// Source: effects-a.md §1 / effects-b.md §0.2 (the setters), the scene/material XML.
//   SetMap(slot, texture) 0x54fd30 — slot 0 = ambientMap, slot 1 = diffuseMap (g8: overlay
//     materials bind map 0 on stage 0 and map 1 on stage 1). The scene XML names its maps
//     (AMBIENTMAP, DIFFUSEMAP, SPECULARMAP, NORMALMAP, REFLECTIONMAP); shaders bind them by
//     sampler name, so they are kept by name here.
//   SetShader(pass) 0x506f20 — the material's pass: "Overlay", "Overlay3", "Overlay2", or a
//     scene material's default; "Blend" selects the blend_* vertex shaders.
//   SetParameter(name, Color4 | Matrix4) 0x5239c0 / 0x524b50 — named shader parameters.
//   SetShininess 0x54fc10 (+0x7c), SetAmbientColor 0x54fa90 (+0x4c; first argument in .w).
import { child, childrenNamed, parseXML } from './xml.js';

const f = Math.fround;
export const IDENTITY_MAPS = { ambientMap: 'AmbientMap_Identity', diffuseMap: 'DiffuseMap_Identity', specularMap: 'SpecularMap_Identity', normalMap: 'NormalMap_Identity', reflectionMap: 'ReflectionMap_Identity' };
const SLOT = ['ambientMap', 'diffuseMap'];
const XML_MAP = { AMBIENTMAP: 'ambientMap', DIFFUSEMAP: 'diffuseMap', SPECULARMAP: 'specularMap', NORMALMAP: 'normalMap', REFLECTIONMAP: 'reflectionMap' };

// EVIDENCE: push-the-tempo.engine [PROVEN]
export class Material {
  constructor(name = '') {
    this.name = name;
    this.pass = null;                       // null = the scene passes (ambient / light)
    this.maps = { ...IDENTITY_MAPS };
    this.ambient = [f(0.2), f(0.2), f(0.2), f(0.2)];
    this.shininess = new Float32Array(new Uint32Array([0xcdcdcdcd]).buffer)[0];   // g8 pc2 before a material's own value
    this.params = new Map();
  }

  setMap(slot, textureName) { this.maps[SLOT[slot]] = textureName; }
  setShader(pass) { this.pass = pass; }
  setShininess(s) { this.shininess = f(s); }
  setAmbientColor(a, b, c, d) { this.ambient = [f(b), f(c), f(d), f(a)]; }
  setParameter(name, value) { this.params.set(name, value); }

  // <MATERIAL> in scenes/*.xml and materials/*.xml
  static fromElement(el) {
    const m = new Material(el.attrs.NAME ?? '');
    const col = (n) => { const c = child(el, n); return c ? ['R', 'G', 'B', 'A'].map((k) => f(Number(c.attrs[k]))) : null; };
    m.ambient = col('AMBIENTCOLOR') ?? m.ambient;
    const sh = child(el, 'SHININESS'); if (sh) m.shininess = f(Number(sh.text));
    for (const [tag, key] of Object.entries(XML_MAP)) {
      const me = child(el, tag); const tex = me && child(me, 'TEXTURE');
      if (tex) m.maps[key] = tex.attrs.NAME;
    }
    return m;
  }

  static fromXML(text) { return Material.fromElement(parseXML(text)); }
  textureNames() { return Object.values(this.maps); }
}

export const materialElements = (sceneRoot) => childrenNamed(sceneRoot, 'MATERIAL');
