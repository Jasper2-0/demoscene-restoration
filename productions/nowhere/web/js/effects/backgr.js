// backgr.js — backgr.srx, the full-screen background image.
//
// Read from re/backgr-srx-decomp.c + disasm:
//   ctor       FUN_10001000     OnCommand  FUN_10001690  ("load")
//   Draw       FUN_10001320
//
// The most-used plugin in the demo: flowerback, flowerback2, sliertenback,
// kaleidoback, sphereback, kubusback, boarderback, smokeback, fireback,
// greetsback and endpic are all instances of it.
//
// WHY IT DRAWS TWO QUADS. The source image is exactly 640x480, and D3D7 cards
// of the period could not be relied on for a 1024-wide texture, so the loader
// splits it at x=512: columns 0..511 go into one texture and 512..639 into a
// second. Both are drawn as pre-transformed quads that tile the screen back
// together. The seam is invisible because addressing is CLAMP and filtering is
// POINT — the image lands 1:1 on the framebuffer, one texel per pixel.
import { Effect, PARAM_FLOAT, PARAM_STRING } from './base.js';
import { Texture, pow2Up } from '../materials.js';
import {
  D3DRS_ZWRITEENABLE, D3DRS_ZFUNC, D3DRS_ALPHABLENDENABLE,
  D3DRS_SRCBLEND, D3DRS_DESTBLEND,
  D3DBLEND_SRCALPHA, D3DBLEND_INVSRCALPHA,
  D3DCMP_LESSEQUAL, D3DCMP_ALWAYS,
  D3DTSS_COLOROP, D3DTSS_ADDRESS, D3DTSS_MAGFILTER, D3DTSS_MINFILTER,
  D3DTOP_DISABLE, D3DTADDRESS_WRAP, D3DTADDRESS_CLAMP,
  D3DTFG_POINT, D3DTFG_LINEAR, D3DTFN_POINT, D3DTFN_LINEAR,
  D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2,
  makeVertexScratch,
} from '../shared/minid3d7.js';

/** The image the plugin insists on: anything else is a fatal AxError. */
const REQUIRED_W = 640;
const REQUIRED_H = 480;
const SPLIT_X = 512;

export class BackgrEffect extends Effect {
  constructor(demo, instanceName) {
    super(demo, instanceName);
    this.speed = 30.0;                       // derived ctor default
    this.filename = '';
    this.alphaname = '';
    this.zposition = 0;

    this.registerParam('filename', PARAM_STRING, () => this.filename, (v) => { this.filename = v; });
    this.registerParam('alphaname', PARAM_STRING, () => this.alphaname, (v) => { this.alphaname = v; });
    this.registerParam('zpos', PARAM_FLOAT, () => this.zposition, (v) => { this.zposition = v; });
    this.registerParam('zposition', PARAM_FLOAT, () => this.zposition, (v) => { this.zposition = v; });
    this.registerCommand('reset');
    this.registerCommand('load');

    this.left = null;     // Texture covering x 0..511
    this.right = null;    // Texture covering x 512..639
    this.hasAlpha = false;
    this.scratch = makeVertexScratch(FVF_XYZRHW_DIFFUSE_TEX2, 4);
  }

  onCommand(name) {
    if (name === 'load') this.loadImage();
  }

  /**
   * OnCommand("load") @ 0x10001690. The image is decoded by the host (the
   * browser decodes JPEG for us, as ijl did for the original); the alpha mask
   * is a PCX whose palette index becomes alpha.
   */
  loadImage() {
    const img = this.demo.loadImage?.(this.filename, this.alphaname);
    if (!img) return;
    if (img.width !== REQUIRED_W || img.height !== REQUIRED_H) {
      // The original calls AxError and dies: "Please specify the picture in
      // di[mensions] 640x480".
      throw new Error(`backgr '${this.instanceName}': ${this.filename} is ${img.width}x${img.height}, the plugin requires ${REQUIRED_W}x${REQUIRED_H}`);
    }
    this.hasAlpha = !!img.hasAlpha;

    const dev = this.device;
    const cut = (x0, w) => {
      const px = new Uint8Array(w * REQUIRED_H * 4);
      for (let y = 0; y < REQUIRED_H; y++) {
        const src = (y * REQUIRED_W + x0) * 4;
        px.set(img.rgba.subarray(src, src + w * 4), y * w * 4);
      }
      // The engine hands DirectDraw a surface whose dimensions the patched
      // Create() rounds up to powers of two; the extra columns are never
      // sampled because addressing is CLAMP and the quad's UVs stop at the
      // real edge.
      const texW = pow2Up(w), texH = pow2Up(REQUIRED_H);
      const padded = texW === w && texH === REQUIRED_H ? px : (() => {
        const out = new Uint8Array(texW * texH * 4);
        for (let y = 0; y < REQUIRED_H; y++) out.set(px.subarray(y * w * 4, (y + 1) * w * 4), y * texW * 4);
        return out;
      })();
      const handle = dev.createTexture(padded, texW, texH, 0);
      const t = new Texture(`${this.instanceName}:${x0}`, {
        stage: 0, hasAlpha: this.hasAlpha, width: w, height: REQUIRED_H, glTexture: handle,
      });
      t.texW = texW; t.texH = texH; t.spanW = w;
      return t;
    };

    this.left = cut(0, SPLIT_X);
    this.right = cut(SPLIT_X, REQUIRED_W - SPLIT_X);
  }

  /** One pre-transformed quad, drawn as a fan (Draw @ 0x10001320). */
  drawQuad(tex, x0, x1) {
    const s = this.scratch;
    const f = s.f32, u32 = s.u32, stride = s.strideF;
    const z = this.zposition;
    const uMax = tex.spanW / tex.texW;
    const vMax = REQUIRED_H / tex.texH;
    const corners = [
      [x0, 0, 0, 0],
      [x1, 0, uMax, 0],
      [x1, REQUIRED_H, uMax, vMax],
      [x0, REQUIRED_H, 0, vMax],
    ];
    for (let i = 0; i < 4; i++) {
      const b = i * stride;
      const [x, y, u, v] = corners[i];
      f[b] = x; f[b + 1] = y; f[b + 2] = z; f[b + 3] = 1;   // xyzrhw
      u32[s.colorIndex(i)] = 0xffffffff;
      f[b + 5] = u; f[b + 6] = v;                            // uv1
      f[b + 7] = u; f[b + 8] = v;                            // uv2 (unused)
    }
    this.device.SetTexture(0, tex.glTexture);
    this.device.DrawPrimitive(D3DPT_TRIANGLEFAN, FVF_XYZRHW_DIFFUSE_TEX2, s.bytes, 4, 0x18);
  }

  draw() {
    if (!this.left) return;
    this.beginFrame();
    const dev = this.device;

    dev.SetRenderState(D3DRS_ZWRITEENABLE, 0);
    dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 0);
    dev.SetTextureStageState(0, D3DTSS_ADDRESS, D3DTADDRESS_CLAMP);
    dev.SetTextureStageState(1, D3DTSS_ADDRESS, D3DTADDRESS_CLAMP);
    dev.SetTextureStageState(0, D3DTSS_MAGFILTER, D3DTFG_POINT);
    dev.SetTextureStageState(0, D3DTSS_MINFILTER, D3DTFN_POINT);
    dev.SetRenderState(D3DRS_ZFUNC, D3DCMP_ALWAYS);

    if (this.hasAlpha) {
      dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 1);
      dev.SetRenderState(D3DRS_SRCBLEND, D3DBLEND_SRCALPHA);
      dev.SetRenderState(D3DRS_DESTBLEND, D3DBLEND_INVSRCALPHA);
    }

    dev.SetTextureStageState(1, D3DTSS_COLOROP, D3DTOP_DISABLE);
    dev.SetTexture(1, null);

    this.drawQuad(this.left, 0, SPLIT_X);
    this.drawQuad(this.right, SPLIT_X, REQUIRED_W);

    // Restore, so the next effect on the layer inherits what the original
    // would have left it.
    dev.SetRenderState(D3DRS_ALPHABLENDENABLE, 0);
    dev.SetRenderState(D3DRS_ZWRITEENABLE, 1);
    dev.SetTextureStageState(0, D3DTSS_ADDRESS, D3DTADDRESS_WRAP);
    dev.SetTextureStageState(1, D3DTSS_ADDRESS, D3DTADDRESS_WRAP);
    dev.SetTextureStageState(0, D3DTSS_MAGFILTER, D3DTFG_LINEAR);
    dev.SetTextureStageState(0, D3DTSS_MINFILTER, D3DTFN_LINEAR);
    dev.SetRenderState(D3DRS_ZFUNC, D3DCMP_LESSEQUAL);
  }
}
