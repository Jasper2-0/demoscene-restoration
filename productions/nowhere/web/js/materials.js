// materials.js — Axiom's texture and material managers (Nowhere, 2000).
//
// Ported from Axiom.dll (image base 0x10000000):
//   cAxTextureManager::SetTexture   @ 0x10009ac0
//   cAxMaterialManager::SetMaterial @ 0x10004ad0
//   cAxMaterialManager::GetMaterial @ 0x10004a00
//   ?Set@@YAXEE@Z (the render-state mini-DSL) @ 0x10001450
//   cAxTexture::Create              @ 0x10008d50
//   the PCX-to-ARGB path            @ 0x10005190
//
// The material and texture DECLARATIONS come from the per-effect `.txt` files
// in the pack (`texture <name> primary|secondary <path>` and
// `material { name X / texture A / texture B / calcenv | envmodulate }`);
// this module owns what those turn into at draw time.
import {
  D3DRS_ZWRITEENABLE, D3DRS_SRCBLEND, D3DRS_DESTBLEND, D3DRS_CULLMODE,
  D3DRS_ALPHABLENDENABLE,
  D3DBLEND_ONE, D3DBLEND_SRCALPHA, D3DBLEND_INVSRCALPHA,
  D3DTSS_COLOROP, D3DTSS_ADDRESS,
  D3DTOP_DISABLE, D3DTOP_MODULATE, D3DTOP_ADD,
  D3DTADDRESS_WRAP, D3DTADDRESS_CLAMP,
  D3DCULL_NONE, D3DCULL_CW, D3DCULL_CCW,
} from './shared/minid3d7.js';

/**
 * Env mode of a material, the `+0x14` field SetMaterial and Zeus both read.
 * Zeus generates sphere-map UVs only when it is > 0, and writes them into
 * TEX1 for mode 1 and TEX2 otherwise (c3dObject::CalcEnv @ 0x10003c60).
 */
export const ENV_NONE = 0;
export const ENV_UV1 = 1;
export const ENV_UV2 = 2;

/**
 * One texture. `stage` comes from the declaration keyword — `primary` binds
 * to stage 0, `secondary` to stage 1 — and is a property of the TEXTURE, not
 * of the material that uses it (cAxTexture carries it at +0xc and
 * SetTexture binds to it).
 */
export class Texture {
  constructor(name, { stage = 0, hasAlpha = false, width = 0, height = 0, glTexture = null } = {}) {
    this.name = name;
    this.stage = stage;
    this.hasAlpha = hasAlpha;   // +8 bit1
    this.width = width;
    this.height = height;
    this.glTexture = glTexture;
  }
}

export class Material {
  constructor(name, { primary = -1, secondary = -1, modulate = false, additive = false, cull = D3DCULL_CCW, env = ENV_NONE } = {}) {
    this.name = name;
    this.primary = primary;      // +8  texture id, -1 = none
    this.secondary = secondary;  // +0xc
    this.modulate = modulate;    // +0x19 — `envmodulate` in the script
    this.additive = additive;    // +0x18
    this.cull = cull;            // +0x1c, a raw D3DCULL value
    this.env = env;              // +0x14, see ENV_* above
  }
}

export class TextureManager {
  constructor(device) { this.device = device; this.textures = []; this.byName = new Map(); }

  add(texture) {
    const id = this.textures.length;
    this.textures.push(texture);
    this.byName.set(texture.name.toLowerCase(), id);
    return id;
  }

  get(name) { return this.byName.get(String(name).toLowerCase()) ?? -1; }

  /**
   * cAxTextureManager::SetTexture @ 0x10009ac0.
   *
   * Binding an alpha texture ENABLES BLENDING as a side effect — the manager
   * sets ALPHABLENDENABLE and the SRCALPHA/INVSRCALPHA pair itself. Effects
   * therefore inherit blend state from whatever textures were bound before
   * them, which is why several plugins look like they forget to set it.
   */
  setTexture(id) {
    const t = this.textures[id];
    if (!t) return;
    const dev = this.device;
    if (t.hasAlpha) {
      dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 1);
      dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_SRCALPHA);
      dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_INVSRCALPHA);
    }
    dev.SetTexture(t.stage, t.glTexture);
  }
}

export class MaterialManager {
  constructor(device, textureManager) {
    this.device = device;
    this.textures = textureManager;
    this.materials = [];
    this.byName = new Map();
  }

  add(material) {
    const id = this.materials.length;
    this.materials.push(material);
    this.byName.set(material.name.toLowerCase(), id);
    return id;
  }

  /** cAxMaterialManager::GetMaterial @ 0x10004a00 — by name, case-insensitive. */
  getMaterial(name) { return this.byName.get(String(name).toLowerCase()) ?? -1; }

  materialAt(id) { return this.materials[id] ?? null; }

  /**
   * cAxMaterialManager::SetMaterial @ 0x10004ad0.
   *
   * Note the asymmetry in the second stage: when a material HAS a secondary
   * texture the stage-1 colour op is ADD by default and MODULATE only when
   * the material's modulate flag is set (`envmodulate` in the script). ADD is
   * the unusual choice and it is the one the engine defaults to.
   */
  setMaterial(id) {
    if (id === -1) return;
    const m = this.materials[id];
    if (!m) return;
    const dev = this.device;

    // The original re-asserts this before looking at either texture.
    dev.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_DISABLE);

    if (m.primary === -1) dev.SetTexture(0, null);
    else this.textures.setTexture(m.primary);

    if (m.secondary === -1) {
      dev.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_DISABLE);
      dev.SetTexture(1, null);
    } else {
      this.textures.setTexture(m.secondary);
      dev.SetTextureStageState(1, D3DTSS_COLOROP, m.modulate ? D3DTOP_MODULATE : D3DTOP_ADD);
    }

    dev.SetRenderState(D3DRS_CULLMODE, m.cull);

    if (m.additive) {
      dev.SetRenderState(D3DRS_ZWRITEENABLE, 0);
      dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 1);
      dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_ONE);
      dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_ONE);
    } else {
      dev.SetRenderState(D3DRS_ZWRITEENABLE, 1);
      dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 0);
    }
  }
}

/**
 * `?Set@@YAXEE@Z` @ 0x10001450 — a two-byte render-state DSL the plugins call
 * instead of touching the device directly. Ported verbatim, including the
 * fact that unknown (cmd, value) pairs do nothing at all.
 */
export function Set(device, cmd, value) {
  switch (cmd) {
    case 1:  // stage 1 colour op
      if (value === 0) device.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_DISABLE);
      else if (value === 1) device.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_ADD);
      else if (value === 2) device.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_MODULATE);
      return;
    case 2: {  // texture addressing, both stages
      const mode = value === 0 ? D3DTADDRESS_CLAMP : D3DTADDRESS_WRAP;
      device.SetTextureStageState(0, D3DTSS_ADDRESS, mode);
      device.SetTextureStageState(1, D3DTSS_ADDRESS, mode);
      return;
    }
    case 3:  // cull mode
      if (value === 0) device.SetRenderState(D3DRS_CULLMODE, D3DCULL_NONE);
      else if (value === 1) device.SetRenderState(D3DRS_CULLMODE, D3DCULL_CCW);
      else if (value === 2) device.SetRenderState(D3DRS_CULLMODE, D3DCULL_CW);
      return;
    case 5:  // alpha blending on/off
      device.SetRenderState(D3DRS_ALPHABLENDENABLE, value !== 0 ? 1 : 0);
      return;
    default:
      return;
  }
}

/**
 * Decode an 8-bit PCX into RGBA, the way cAxPicture does at 0x10005190.
 *
 * THE PALETTE IS READ AND DISCARDED. Every texel comes out white and the
 * palette INDEX becomes inverted alpha:
 *   pixel = (0xff - index) << 24 | 0x00ffffff
 * So every .pcx in the pack is a pure alpha mask, tinted at draw time by the
 * vertex diffuse colour — index 0 is opaque, index 255 transparent. Verified
 * directly against the binary; it is the reason the anim sprites are shapes
 * rather than pictures.
 */
export function decodePcxAsAlpha(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes[0] !== 0x0a) throw new Error('pcx: bad magic');
  const bpp = bytes[3];
  const xmin = dv.getUint16(4, true), ymin = dv.getUint16(6, true);
  const xmax = dv.getUint16(8, true), ymax = dv.getUint16(10, true);
  const planes = bytes[65];
  const bytesPerLine = dv.getUint16(66, true);
  if (bpp !== 8 || planes !== 1) throw new Error(`pcx: expected 8bpp/1 plane, got ${bpp}bpp/${planes}`);
  const width = xmax - xmin + 1, height = ymax - ymin + 1;

  const indices = new Uint8Array(width * height);
  let p = 128;
  for (let y = 0; y < height; y++) {
    let x = 0;
    const row = y * width;
    while (x < bytesPerLine) {
      const b = bytes[p++];
      let run = 1, val = b;
      if ((b & 0xc0) === 0xc0) { run = b & 0x3f; val = bytes[p++]; }
      for (let i = 0; i < run; i++, x++) if (x < width) indices[row + x] = val;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < indices.length; i++) {
    const o = i * 4;
    rgba[o] = 255; rgba[o + 1] = 255; rgba[o + 2] = 255;
    rgba[o + 3] = 255 - indices[i];
  }
  return { width, height, rgba };
}

/**
 * The power-of-two rounding cAxTexture::Create applies. The 2014 patch NOPs
 * the capability check that guarded this, so the blessed behaviour is
 * "always round up" — which is also what WebGL wants for wrapping textures.
 */
export function pow2Up(n) {
  let v = 1;
  while (v < n) v *= 2;
  return v;
}
