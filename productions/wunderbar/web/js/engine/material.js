// material.js — Noir3D::Material: what a surface is drawn with.
//
// Source: work/re/specs/renderer.md §3 (layout, XML, enums, identity maps) and §1.6 (how
// the renderer applies it). Fields keep the engine's enum values; the renderer translates.
import { child, childrenNamed, parseXML } from './xml.js';
import { f } from './math.js';
import { IDENTITY_BY_MAP } from './textures.js';

// XML element -> map number (renderer.md §3.1); 3 is DisplacementMap (HYPOTHESIS, unused)
export const MAP_INDEX = { AmbientMap: 0, DiffuseMap: 1, SpecularMap: 2, DisplacementMap: 3, OpacityMap: 4, NormalMap: 5, ReflectionMap: 6, RefractionMap: 7 };
const FILTER = { none: 0, point: 1, linear: 2, anisotropic: 3 };          // D3DTEXF_*
const ADDRESS = { wrap: 1, mirror: 2, clamp: 3, border: 4 };             // D3DTADDRESS_*
// The shininess of a material nobody set (renderer.md §2.6): the constructor never writes
// +0x300, and the scene's default material is uploaded with 0xCCCCCCCC. It never reaches a
// draw (every surface's own material overwrites it first); kept so the uploaded value is
// the original's.
const UNSET_SHININESS = new Float32Array(new Uint32Array([0xcccccccc]).buffer)[0];

const layer = (textureName) => ({ textureName, magFilter: 2, minFilter: 2, mipFilter: 2, addressU: 1, addressV: 1, addressW: 1 });

// EVIDENCE: wunderbar.engine [PROVEN]
export class Material {
  constructor(name = '') {
    // FUN_00565010 defaults
    this.name = name;
    this.shaderName = 'blinn';
    this.ambient = [f(0.2), f(0.2), f(0.2), f(0.2)];
    this.diffuse = [1, 1, 1, 1];
    this.specular = [1, 1, 1, 1];
    this.shininess = UNSET_SHININESS;
    this.texMatrix = { ambientS: [1, 0, 0, 0], ambientT: [0, 1, 0, 0], diffuseS: [1, 0, 0, 0], diffuseT: [0, 1, 0, 0], specularS: [1, 0, 0, 0], specularT: [0, 1, 0, 0], bumpS: [1, 0, 0, 0], bumpT: [0, 1, 0, 0] };
    this.transparent = 0;
    this.depthBufferMode = 0;   // "On"
    this.blendMode = 0;         // "Replace"
    this.cullMode = 1;          // "CW"
    // the five layers the constructor creates; their texture is the map's identity texture
    this.layers = new Array(8).fill(null);
    for (const n of [0, 1, 2, 6, 5]) this.layers[n] = layer(IDENTITY_BY_MAP[n]);
  }

  // FUN_00567270 — a <Material> element (materials/*.xml, or inside a scene file)
  static fromElement(el) {
    const m = new Material(el.attrs.Name ?? '');
    const a = el.attrs;
    if (a.Shader) m.shaderName = a.Shader;
    const col = (n) => { const c = child(el, n); return c ? ['R', 'G', 'B', 'A'].map((k) => f(Number(c.attrs[k]))) : null; };
    m.ambient = col('AmbientColor') ?? m.ambient;
    m.diffuse = col('DiffuseColor') ?? m.diffuse;
    m.specular = col('SpecularColor') ?? m.specular;
    const sh = child(el, 'Shininess'); if (sh) m.shininess = f(Number(sh.text));
    for (const [tag, n] of Object.entries(MAP_INDEX)) {
      const me = child(el, tag);
      if (!me) continue;
      const tex = child(me, 'Texture');
      const l = layer(tex ? tex.attrs.Name : IDENTITY_BY_MAP[n]);
      const txt = (k) => child(me, k)?.text?.trim().toLowerCase();
      if (txt('MagFilter') in FILTER) l.magFilter = FILTER[txt('MagFilter')];
      if (txt('MinFilter') in FILTER) l.minFilter = FILTER[txt('MinFilter')];
      if (txt('MipmapFilter') in FILTER) l.mipFilter = FILTER[txt('MipmapFilter')];
      for (const ax of ['U', 'V', 'W']) if (txt(`AddressMode_${ax}`) in ADDRESS) l[`address${ax}`] = ADDRESS[txt(`AddressMode_${ax}`)];
      m.layers[n] = l;
    }
    const row = (n) => { const c = child(el, n); return c ? ['X', 'Y', 'Z', 'W'].map((k) => f(Number(c.attrs[k]))) : null; };
    for (const [k, tag] of [['bumpS', 'BumpTexMatrixS'], ['bumpT', 'BumpTexMatrixT'], ['ambientS', 'AmbientTexMatrixS'], ['ambientT', 'AmbientTexMatrixT'],
      ['diffuseS', 'DiffuseTexMatrixS'], ['diffuseT', 'DiffuseTexMatrixT'], ['specularS', 'SpecularTexMatrixS'], ['specularT', 'SpecularTexMatrixT']]) {
      const r = row(tag); if (r) m.texMatrix[k] = r;
    }
    if (a.Transparent !== undefined) m.transparent = a.Transparent === 'true' ? 1 : 0;
    if (a.DepthBufferMode !== undefined) m.depthBufferMode = { Off: 2, ReadOnly: 1, On: 0 }[a.DepthBufferMode] ?? 0;
    if (a.BlendMode !== undefined) m.blendMode = { Replace: 0, Add: 1, Mul: 2 }[a.BlendMode] ?? 0;
    if (a.CullMode !== undefined) m.cullMode = { ACW: 0, CW: 1, None: 2 }[a.CullMode] ?? 1;
    return m;
  }

  static fromXML(text) {
    const root = parseXML(text);
    if (root.name.toLowerCase() !== 'material') throw new Error(`root element <${root.name}> is not a material`);
    return Material.fromElement(root);
  }

  // every texture name this material refers to
  textureNames() { return this.layers.filter(Boolean).map((l) => l.textureName); }

  // FUN_00566600 — the engine also uploads two blend matrices; no shipped shader declares them
  clone() { const m = Object.assign(new Material(this.name), structuredClone(this)); return m; }
}

export const materialElements = (sceneRoot) => childrenNamed(sceneRoot, 'Material');
