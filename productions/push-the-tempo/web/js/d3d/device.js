// device.js — the slice of IDirect3DDevice9 this production uses, on WebGL2.
//
// This is NOT a general Direct3D 9 layer. It implements the calls the original is
// OBSERVED to make (work/oracle/wbhook records them) with the same names, arguments and
// numeric constants, so that a recorded frame replays through it call for call and the
// ported engine drives it the way the original drives Direct3D. Anything the original
// does not use is absent, and a state this file does not understand is reported through
// `warnings` instead of being ignored — an unhandled render state is a wrong picture
// with no error anywhere.
//
// CONVENTIONS CARRIED OVER (see bytecode.js for the vertex-stage half):
//   * every target is a framebuffer object whose row 0 is the TOP row, as in Direct3D;
//     present() flips once onto the canvas. Texture data is uploaded top row first.
//   * the vertex stage negates y, so a Direct3D clockwise triangle arrives counter-
//     clockwise: D3DCULL_CCW (the default, "cull the counter-clockwise ones") is GL
//     cullFace(BACK) with the default CCW front face; D3DCULL_CW is cullFace(FRONT).
//   * D3DCOLOR vertex elements are BGRA in memory; they are byte-swapped on upload.
//   * pixel centres: uD3D carries (1/width, -1/height) of the current target.
import { parseShader, toGLSL } from './bytecode.js';

export const D3DRS = {
  ZENABLE: 7, FILLMODE: 8, SHADEMODE: 9, ZWRITEENABLE: 14, ALPHATESTENABLE: 15, LASTPIXEL: 16, SRCBLEND: 19,
  DESTBLEND: 20, CULLMODE: 22, ZFUNC: 23, ALPHAREF: 24, ALPHAFUNC: 25, DITHERENABLE: 26,
  ALPHABLENDENABLE: 27, FOGENABLE: 28, SPECULARENABLE: 29, STENCILENABLE: 52, STENCILFAIL: 53,
  STENCILZFAIL: 54, STENCILPASS: 55, STENCILFUNC: 56, STENCILREF: 57, STENCILMASK: 58,
  STENCILWRITEMASK: 59, CLIPPING: 136, LIGHTING: 137, COLORWRITEENABLE: 168, BLENDOP: 171,
  SCISSORTESTENABLE: 174, SLOPESCALEDEPTHBIAS: 175, TWOSIDEDSTENCILMODE: 185, CCW_STENCILFAIL: 186,
  CCW_STENCILZFAIL: 187, CCW_STENCILPASS: 188, CCW_STENCILFUNC: 189, SRGBWRITEENABLE: 194, DEPTHBIAS: 195,
  SEPARATEALPHABLENDENABLE: 206, SRCBLENDALPHA: 207, DESTBLENDALPHA: 208, BLENDOPALPHA: 209,
};
const RS_NAME = Object.fromEntries(Object.entries(D3DRS).map(([k, v]) => [v, k]));
export const D3DSAMP = { ADDRESSU: 1, ADDRESSV: 2, ADDRESSW: 3, BORDERCOLOR: 4, MAGFILTER: 5, MINFILTER: 6, MIPFILTER: 7, MIPMAPLODBIAS: 8, MAXMIPLEVEL: 9, MAXANISOTROPY: 10, SRGBTEXTURE: 11 };
export const D3DFMT = { R8G8B8: 20, A8R8G8B8: 21, X8R8G8B8: 22, A8: 28, L8: 50, A8L8: 51, D24S8: 75, INDEX16: 101, INDEX32: 102 };
export const D3DCLEAR = { TARGET: 1, ZBUFFER: 2, STENCIL: 4 };
export const D3DDECLTYPE = { FLOAT1: 0, FLOAT2: 1, FLOAT3: 2, FLOAT4: 3, D3DCOLOR: 4, UBYTE4: 5, SHORT2: 6, SHORT4: 7, UBYTE4N: 8 };
export const D3DDECLUSAGE = ['POSITION', 'BLENDWEIGHT', 'BLENDINDICES', 'NORMAL', 'PSIZE', 'TEXCOORD', 'TANGENT', 'BINORMAL', 'TESSFACTOR', 'POSITIONT', 'COLOR', 'FOG', 'DEPTH', 'SAMPLE'];

// EVIDENCE: repository.d3d9-layer [PROVEN]
export class Device {
  // width x height: the original's 800x600, or larger for the remaster (demo.js). Point
  // sizes would be in target pixels, but the show draws no point sprites (its particles are
  // CPU-built triangle lists, primType 4 in every recording), so nothing here scales them.
  constructor(canvas, width = 800, height = 600) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL2 is required');
    this.gl = gl;
    this.width = width;
    this.height = height;
    const maxSize = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    if (width > maxSize || height > maxSize) throw new Error(`render size ${width}x${height} exceeds this GPU's ${maxSize}`);
    this.warnings = new Set();
    this.rs = new Map();
    this.samp = Array.from({ length: 16 }, () => new Map());
    this.tex = new Array(16).fill(null);
    this.vc = new Float32Array(96 * 4);
    this.pc = new Float32Array(32 * 4);
    this.streams = [];
    this.vs = null; this.ps = null; this.decl = null; this.indices = null;
    this.programs = new Map();
    this.samplers = Array.from({ length: 16 }, () => gl.createSampler());
    this.fbo = gl.createFramebuffer();
    this.depthStencil = this.createDepthStencil(width, height);
    this.backBuffer = this.createTexture(width, height, 1, D3DFMT.X8R8G8B8, true);
    this.target = this.backBuffer;
    this.depthTarget = this.depthStencil;
    this.viewport = { x: 0, y: 0, w: width, h: height, minZ: 0, maxZ: 1 };
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.disable(gl.DITHER);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.stats = { draws: 0, triangles: 0 };
  }

  warn(msg) { this.warnings.add(msg); }

  // ---- resources ---------------------------------------------------------------------
  createTexture(width, height, levels, format, renderTarget = false) {
    const gl = this.gl;
    const t = { kind: '2d', gl: gl.createTexture(), width, height, levels: levels || 1 + Math.floor(Math.log2(Math.max(width, height))), format, renderTarget, label: null };
    gl.bindTexture(gl.TEXTURE_2D, t.gl);
    gl.texStorage2D(gl.TEXTURE_2D, t.levels, gl.RGBA8, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, t.levels - 1);
    return t;
  }

  // rows: bytes exactly as Direct3D holds them (top row first, B G R A for 32-bit formats)
  setTextureLevel(t, level, rows, face = 0) {
    const gl = this.gl;
    const w = Math.max(1, t.width >> level);
    const h = Math.max(1, t.height >> level);
    const px = new Uint8Array(w * h * 4);
    const n = w * h;
    switch (t.format) {
      case D3DFMT.A8R8G8B8: case D3DFMT.X8R8G8B8:
        for (let i = 0; i < n; i++) { px[4 * i] = rows[4 * i + 2]; px[4 * i + 1] = rows[4 * i + 1]; px[4 * i + 2] = rows[4 * i]; px[4 * i + 3] = t.format === D3DFMT.X8R8G8B8 ? 255 : rows[4 * i + 3]; }
        break;
      case D3DFMT.R8G8B8:
        for (let i = 0; i < n; i++) { px[4 * i] = rows[3 * i + 2]; px[4 * i + 1] = rows[3 * i + 1]; px[4 * i + 2] = rows[3 * i]; px[4 * i + 3] = 255; }
        break;
      case D3DFMT.L8: for (let i = 0; i < n; i++) { px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = rows[i]; px[4 * i + 3] = 255; } break;
      case D3DFMT.A8: for (let i = 0; i < n; i++) { px[4 * i + 3] = rows[i]; } break;
      case D3DFMT.A8L8: for (let i = 0; i < n; i++) { px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = rows[2 * i]; px[4 * i + 3] = rows[2 * i + 1]; } break;
      default: throw new Error(`texture format ${t.format} is not implemented`);
    }
    if (t.kind === 'cube') {
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t.gl);
      gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, level, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, t.gl);
      gl.texSubImage2D(gl.TEXTURE_2D, level, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    }
  }

  createCubeTexture(edge, levels, format) {
    const gl = this.gl;
    const t = { kind: 'cube', gl: gl.createTexture(), width: edge, height: edge, levels: levels || 1 + Math.floor(Math.log2(edge)), format };
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t.gl);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, t.levels, gl.RGBA8, edge, edge);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAX_LEVEL, t.levels - 1);
    return t;
  }

  createDepthStencil(width, height) {
    const gl = this.gl;
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, width, height);
    return { gl: rb, width, height };
  }

  createBuffer(bytes, index = false, dynamic = false) {
    const gl = this.gl;
    const b = { gl: gl.createBuffer(), index, bytes: bytes.byteLength ?? bytes };
    // when a capture is requested the bytes are kept, so a draw can report what it submitted
    if (this.capture && bytes.buffer) b.cpu = new Uint8Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    const target = index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
    gl.bindVertexArray(index ? this.vao : null);
    gl.bindBuffer(target, b.gl);
    gl.bufferData(target, bytes, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.bindVertexArray(this.vao);
    return b;
  }

  destroyBuffer(b) { this.gl.deleteBuffer(b.gl); }

  // elements: [{stream, offset, type, usage, usageIndex}] — usage as the D3DDECLUSAGE number
  createVertexDeclaration(elements) { return { elements }; }

  // bytecode: Uint8Array of a compiled vs_1_1 / ps_2_0 token stream.
  // label: "File.vsh [MACRO=1 …]" — carried only so captured draws can name their shaders
  createShader(bytecode, label = null) {
    const parsed = parseShader(bytecode);
    return { ...toGLSL(parsed), ctab: parsed.ctab, label };
  }

  // ---- state ---------------------------------------------------------------------------
  setRenderState(state, value) { this.rs.set(state, value >>> 0); }
  setSamplerState(sampler, type, value) { this.samp[sampler].set(type, value >>> 0); }
  setTexture(stage, t) { this.tex[stage] = t; }
  setVertexShader(s) { this.vs = s; }
  setPixelShader(s) { this.ps = s; }
  setVertexDeclaration(d) { this.decl = d; }
  setStreamSource(stream, buffer, offset, stride) { this.streams[stream] = buffer ? { buffer, offset, stride } : null; }
  setIndices(buffer, bytesPerIndex = 2) { this.indices = buffer ? { buffer, bytesPerIndex } : null; }
  setVertexShaderConstantF(reg, values) { this.vc.set(values, reg * 4); }
  setPixelShaderConstantF(reg, values) { this.pc.set(values, reg * 4); }
  setViewport(x, y, w, h, minZ = 0, maxZ = 1) { this.viewport = { x, y, w, h, minZ, maxZ }; }
  // texture null = the back buffer. Direct3D resets the viewport to the whole target.
  setRenderTarget(texture) {
    this.target = texture ?? this.backBuffer;
    this.viewport = { x: 0, y: 0, w: this.target.width, h: this.target.height, minZ: 0, maxZ: 1 };
    this.scissor = null;                 // Direct3D resets the scissor rectangle with the target
  }
  setDepthStencilSurface(ds) { this.depthTarget = ds; }
  setScissorRect(left, top, right, bottom) { this.scissor = [left, top, right, bottom]; }

  bindTarget() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.target.gl, 0);
    const ds = this.depthTarget;
    const fits = ds && ds.width >= this.target.width && ds.height >= this.target.height;
    if (ds && !fits) this.warn(`depth-stencil ${ds.width}x${ds.height} is smaller than target ${this.target.width}x${this.target.height}`);
    // WebGL requires equal attachment sizes where Direct3D only requires "at least as big"
    const same = ds && ds.width === this.target.width && ds.height === this.target.height;
    if (ds && !same) this.warn(`depth-stencil ${ds.width}x${ds.height} used with a ${this.target.width}x${this.target.height} target`);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, same ? ds.gl : null);
    this.hasDepth = !!same;
    const v = this.viewport;
    gl.viewport(v.x, v.y, v.w, v.h);
    gl.depthRange(v.minZ, v.maxZ);
  }

  clear(flags, color = 0, z = 1, stencil = 0) {
    const gl = this.gl;
    this.bindTarget();
    let mask = 0;
    gl.disable(gl.SCISSOR_TEST);
    if (flags & D3DCLEAR.TARGET) { gl.colorMask(true, true, true, true); gl.clearColor(((color >>> 16) & 255) / 255, ((color >>> 8) & 255) / 255, (color & 255) / 255, (color >>> 24) / 255); mask |= gl.COLOR_BUFFER_BIT; }
    if (this.hasDepth && (flags & D3DCLEAR.ZBUFFER)) { gl.depthMask(true); gl.clearDepth(z); mask |= gl.DEPTH_BUFFER_BIT; }
    if (this.hasDepth && (flags & D3DCLEAR.STENCIL)) { gl.stencilMask(0xff); gl.clearStencil(stencil); mask |= gl.STENCIL_BUFFER_BIT; }
    // Direct3D clears the VIEWPORT rectangle, not the whole target
    const v = this.viewport;
    if (v.x || v.y || v.w !== this.target.width || v.h !== this.target.height) { gl.enable(gl.SCISSOR_TEST); gl.scissor(v.x, v.y, v.w, v.h); }
    gl.clear(mask);
    gl.disable(gl.SCISSOR_TEST);
  }

  // ---- draw ----------------------------------------------------------------------------
  program() {
    const key = this.vs.glsl + '\u0000' + this.ps.glsl;
    let p = this.programs.get(key);
    if (p) return p;
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`shader compile failed: ${gl.getShaderInfoLog(s)}\n${src}`);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, this.vs.glsl));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, this.ps.glsl));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`program link failed: ${gl.getProgramInfoLog(prog)}`);
    gl.useProgram(prog);
    p = { prog, uVC: gl.getUniformLocation(prog, 'uVC'), uPC: gl.getUniformLocation(prog, 'uPC'), uD3D: gl.getUniformLocation(prog, 'uD3D'), uAlphaTest: gl.getUniformLocation(prog, 'uAlphaTest') };
    for (const s of this.ps.samplers) gl.uniform1i(gl.getUniformLocation(prog, `s${s.register}`), s.register);
    this.programs.set(key, p);
    return p;
  }

  applyState() {
    const gl = this.gl;
    const rs = (k, d) => (this.rs.has(k) ? this.rs.get(k) : d);
    const BLEND = { 1: gl.ZERO, 2: gl.ONE, 3: gl.SRC_COLOR, 4: gl.ONE_MINUS_SRC_COLOR, 5: gl.SRC_ALPHA, 6: gl.ONE_MINUS_SRC_ALPHA, 7: gl.DST_ALPHA, 8: gl.ONE_MINUS_DST_ALPHA, 9: gl.DST_COLOR, 10: gl.ONE_MINUS_DST_COLOR, 11: gl.SRC_ALPHA_SATURATE };
    const CMP = { 1: gl.NEVER, 2: gl.LESS, 3: gl.EQUAL, 4: gl.LEQUAL, 5: gl.GREATER, 6: gl.NOTEQUAL, 7: gl.GEQUAL, 8: gl.ALWAYS };
    const SOP = { 1: gl.KEEP, 2: gl.ZERO, 3: gl.REPLACE, 4: gl.INCR, 5: gl.DECR, 6: gl.INVERT, 7: gl.INCR_WRAP, 8: gl.DECR_WRAP };
    const BOP = { 1: gl.FUNC_ADD, 2: gl.FUNC_SUBTRACT, 3: gl.FUNC_REVERSE_SUBTRACT, 4: gl.MIN, 5: gl.MAX };
    const need = (table, v, what) => { if (!(v in table)) throw new Error(`${what} ${v} is not implemented`); return table[v]; };

    if (rs(D3DRS.ZENABLE, 1) && this.hasDepth) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(need(CMP, rs(D3DRS.ZFUNC, 4), 'ZFUNC')); } else gl.disable(gl.DEPTH_TEST);
    gl.depthMask(!!rs(D3DRS.ZWRITEENABLE, 1) && !!rs(D3DRS.ZENABLE, 1));
    if (rs(D3DRS.ALPHABLENDENABLE, 0)) {
      gl.enable(gl.BLEND);
      const s = need(BLEND, rs(D3DRS.SRCBLEND, 2), 'SRCBLEND');
      const d = need(BLEND, rs(D3DRS.DESTBLEND, 1), 'DESTBLEND');
      const op = need(BOP, rs(D3DRS.BLENDOP, 1), 'BLENDOP');
      if (rs(D3DRS.SEPARATEALPHABLENDENABLE, 0)) {
        gl.blendFuncSeparate(s, d, need(BLEND, rs(D3DRS.SRCBLENDALPHA, 2), 'SRCBLENDALPHA'), need(BLEND, rs(D3DRS.DESTBLENDALPHA, 1), 'DESTBLENDALPHA'));
        gl.blendEquationSeparate(op, need(BOP, rs(D3DRS.BLENDOPALPHA, 1), 'BLENDOPALPHA'));
      } else { gl.blendFunc(s, d); gl.blendEquation(op); }
    } else gl.disable(gl.BLEND);
    const cull = rs(D3DRS.CULLMODE, 3);
    if (cull === 1) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.cullFace(cull === 3 ? gl.BACK : gl.FRONT); }
    const cw = rs(D3DRS.COLORWRITEENABLE, 0xf);
    gl.colorMask(!!(cw & 1), !!(cw & 2), !!(cw & 4), !!(cw & 8));
    if (rs(D3DRS.STENCILENABLE, 0) && this.hasDepth) {
      gl.enable(gl.STENCIL_TEST);
      const ref = rs(D3DRS.STENCILREF, 0);
      const mask = rs(D3DRS.STENCILMASK, 0xffffffff) & 0xff;
      gl.stencilMask(rs(D3DRS.STENCILWRITEMASK, 0xffffffff) & 0xff);
      // "clockwise" faces in Direct3D are GL FRONT here (see the header)
      const front = [rs(D3DRS.STENCILFUNC, 8), rs(D3DRS.STENCILFAIL, 1), rs(D3DRS.STENCILZFAIL, 1), rs(D3DRS.STENCILPASS, 1)];
      const back = rs(D3DRS.TWOSIDEDSTENCILMODE, 0)
        ? [rs(D3DRS.CCW_STENCILFUNC, 8), rs(D3DRS.CCW_STENCILFAIL, 1), rs(D3DRS.CCW_STENCILZFAIL, 1), rs(D3DRS.CCW_STENCILPASS, 1)] : front;
      for (const [face, s] of [[gl.FRONT, front], [gl.BACK, back]]) {
        gl.stencilFuncSeparate(face, need(CMP, s[0], 'STENCILFUNC'), ref, mask);
        gl.stencilOpSeparate(face, need(SOP, s[1], 'STENCILFAIL'), need(SOP, s[2], 'STENCILZFAIL'), need(SOP, s[3], 'STENCILPASS'));
      }
    } else gl.disable(gl.STENCIL_TEST);
    if (rs(D3DRS.SCISSORTESTENABLE, 0)) {
      // without a recorded rectangle Direct3D's default applies: the whole target
      const r = this.scissor ?? [0, 0, this.target.width, this.target.height];
      gl.enable(gl.SCISSOR_TEST); gl.scissor(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    } else gl.disable(gl.SCISSOR_TEST);
    if (rs(D3DRS.FILLMODE, 3) !== 3) this.warn(`FILLMODE ${rs(D3DRS.FILLMODE, 3)} is not implemented`);
    if (rs(D3DRS.SRGBWRITEENABLE, 0)) this.warn('SRGBWRITEENABLE is set and not implemented');
    if (rs(D3DRS.DEPTHBIAS, 0) || rs(D3DRS.SLOPESCALEDEPTHBIAS, 0)) this.warn('depth bias is set and not implemented');
  }

  applySamplers() {
    const gl = this.gl;
    const ADDR = { 1: gl.REPEAT, 2: gl.MIRRORED_REPEAT, 3: gl.CLAMP_TO_EDGE };
    for (const { register: i, type } of this.ps.samplers) {
      const t = this.tex[i];
      gl.activeTexture(gl.TEXTURE0 + i);
      if (!t) { this.warn(`sampler s${i} is read with no texture bound`); gl.bindTexture(type === 'cube' ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, null); continue; }
      if ((t.kind === 'cube') !== (type === 'cube')) this.warn(`sampler s${i} is declared ${type} and a ${t.kind} texture is bound`);
      if (t === this.target) this.warn(`sampler s${i} reads the current render target`);
      gl.bindTexture(t.kind === 'cube' ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, t.gl);
      const st = this.samp[i];
      const g = (k, d) => (st.has(k) ? st.get(k) : d);
      const s = this.samplers[i];
      const addr = (k) => { const v = g(k, 1); if (!(v in ADDR)) { this.warn(`address mode ${v} on s${i} is not implemented`); return gl.CLAMP_TO_EDGE; } return ADDR[v]; };
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, addr(D3DSAMP.ADDRESSU));
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, addr(D3DSAMP.ADDRESSV));
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_R, addr(D3DSAMP.ADDRESSW));
      const mag = g(D3DSAMP.MAGFILTER, 1);
      const min = g(D3DSAMP.MINFILTER, 1);
      const mip = t.levels > 1 ? g(D3DSAMP.MIPFILTER, 0) : 0;
      if (mag > 2 || min > 2) this.warn(`anisotropic/other filter on s${i} treated as linear`);
      const lin = min >= 2;
      gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, mag >= 2 ? gl.LINEAR : gl.NEAREST);
      gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, mip === 0 ? (lin ? gl.LINEAR : gl.NEAREST)
        : mip === 1 ? (lin ? gl.LINEAR_MIPMAP_NEAREST : gl.NEAREST_MIPMAP_NEAREST) : (lin ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST_MIPMAP_LINEAR));
      if (g(D3DSAMP.MIPMAPLODBIAS, 0) || g(D3DSAMP.MAXMIPLEVEL, 0)) this.warn(`LOD bias / max mip level on s${i} is not implemented`);
      if (g(D3DSAMP.SRGBTEXTURE, 0)) this.warn(`SRGBTEXTURE on s${i} is not implemented`);
      gl.bindSampler(i, s);
    }
  }

  applyStreams(baseVertex) {
    const gl = this.gl;
    const TYPES = { 0: [1, gl.FLOAT, false, 4], 1: [2, gl.FLOAT, false, 8], 2: [3, gl.FLOAT, false, 12], 3: [4, gl.FLOAT, false, 16], 4: [4, gl.UNSIGNED_BYTE, true, 4], 5: [4, gl.UNSIGNED_BYTE, false, 4], 6: [2, gl.SHORT, false, 4], 7: [4, gl.SHORT, false, 8], 8: [4, gl.UNSIGNED_BYTE, true, 4] };
    for (let i = 0; i < 16; i++) gl.disableVertexAttribArray(i);
    for (const input of this.vs.inputs) {
      const usage = D3DDECLUSAGE.indexOf(input.usage);
      const el = this.decl.elements.find((e) => e.usage === usage && e.usageIndex === input.usageIndex);
      // an input the declaration does not supply reads (0, 0, 0, 1), as in Direct3D
      if (!el) { gl.vertexAttrib4f(input.register, 0, 0, 0, 1); continue; }
      const st = this.streams[el.stream];
      if (!st) { this.warn(`declaration names stream ${el.stream}, which is not bound`); gl.vertexAttrib4f(input.register, 0, 0, 0, 1); continue; }
      const ty = TYPES[el.type];
      if (!ty) throw new Error(`vertex element type ${el.type} is not implemented`);
      if (el.type === D3DDECLTYPE.D3DCOLOR && !st.buffer.bgraSwapped?.has(`${el.offset}/${st.stride}`)) this.warn('a D3DCOLOR element is read from a buffer that was not byte-swapped (use swapColorElement)');
      gl.bindBuffer(gl.ARRAY_BUFFER, st.buffer.gl);
      gl.enableVertexAttribArray(input.register);
      gl.vertexAttribPointer(input.register, ty[0], ty[1], ty[2], st.stride, st.offset + baseVertex * st.stride + el.offset);
    }
  }

  // D3DCOLOR is B G R A in memory and reaches the shader as (r, g, b, a). WebGL has no
  // BGRA attribute format, so the bytes are swapped in a COPY before upload.
  static swapColorElement(bytes, stride, offset, start = 0) {
    for (let p = start + offset; p + 3 < bytes.length; p += stride) { const b = bytes[p]; bytes[p] = bytes[p + 2]; bytes[p + 2] = b; }
    return bytes;
  }

  prepareDraw(baseVertex) {
    const gl = this.gl;
    this.bindTarget();
    const p = this.program();
    gl.useProgram(p.prog);
    if (p.uVC) gl.uniform4fv(p.uVC, this.vc);
    if (p.uPC) gl.uniform4fv(p.uPC, this.pc);
    gl.uniform2f(p.uD3D, 1 / this.viewport.w, -1 / this.viewport.h);
    const at = this.rs.get(D3DRS.ALPHATESTENABLE) ? (this.rs.get(D3DRS.ALPHAFUNC) ?? 8) : 0;
    gl.uniform2f(p.uAlphaTest, at, ((this.rs.get(D3DRS.ALPHAREF) ?? 0) & 0xff) / 255);
    this.applyState();
    this.applySamplers();
    this.applyStreams(baseVertex);
  }

  // ---- capture -------------------------------------------------------------------------
  // Set `device.capture = []` BEFORE creating resources; every draw then appends what it
  // was submitted with, in the vocabulary work/tools/drawstate.mjs uses for a recording of
  // the original, so the two can be compared field by field.
  captureDraw(op, type, prims, firstVertex, numVertices, startIndex) {
    if (!this.capture) return;
    const named = (sh, arr) => Object.fromEntries((sh.ctab?.constants ?? []).filter((c) => c.set === 'float4').sort((a, b) => a.index - b.index)
      .map((c) => [`${c.name}@c${c.index}`, Array.from({ length: c.count }, (_, k) => Array.from(arr.subarray((c.index + k) * 4, (c.index + k) * 4 + 4)))]));
    const SAMP = { 1: 'ADDRESSU', 2: 'ADDRESSV', 5: 'MAGFILTER', 6: 'MINFILTER', 7: 'MIPFILTER' };
    const [, count] = Device.primitive(this.gl, type, prims);
    const streams = [];
    for (const el of this.decl.elements) {
      const st = this.streams[el.stream];
      if (!st?.buffer.cpu || streams.some((x) => x.stream === el.stream)) continue;
      const from = st.offset + firstVertex * st.stride;
      streams.push({ stream: el.stream, stride: st.stride, bytes: st.buffer.cpu.slice(from, from + numVertices * st.stride), bgraSwapped: [...(st.buffer.bgraSwapped ?? [])] });
    }
    let indices = null;
    if (op === 'drawIndexed' && this.indices.buffer.cpu) {
      const sz = this.indices.bytesPerIndex; const b = this.indices.buffer.cpu;
      indices = Array.from(sz === 4 ? new Uint32Array(b.buffer, startIndex * 4, count) : new Uint16Array(b.buffer, startIndex * 2, count));
    }
    this.capture.push({
      n: this.capture.length, op, primType: type, prims, numVertices,
      target: this.target === this.backBuffer ? 'backbuffer' : `texture ${this.target.label ?? '?'}`,
      vs: this.vs.label, ps: this.ps.label,
      vsConstants: named(this.vs, this.vc), psConstants: named(this.ps, this.pc),
      samplers: Object.fromEntries((this.ps.ctab?.constants ?? []).filter((c) => c.set === 'sampler').sort((a, b) => a.index - b.index).map((c) => {
        const t = this.tex[c.index];
        const st = Object.fromEntries([...this.samp[c.index]].filter(([k]) => SAMP[k]).map(([k, v]) => [SAMP[k], v]));
        return [`${c.name}@s${c.index}`, { texture: t ? (t.label ?? null) : null, size: t ? [t.width, t.height] : null, ...st }];
      })),
      state: Object.fromEntries([...this.rs].sort((a, b) => a[0] - b[0]).map(([k, v]) => [RS_NAME[k] ?? String(k), v])),
      decl: this.decl.elements, streams, indices,
    });
  }

  static primitive(gl, type, count) {
    switch (type) {
      case 1: return [gl.POINTS, count];
      case 2: return [gl.LINES, count * 2];
      case 3: return [gl.LINE_STRIP, count + 1];
      case 4: return [gl.TRIANGLES, count * 3];
      case 5: return [gl.TRIANGLE_STRIP, count + 2];
      case 6: return [gl.TRIANGLE_FAN, count + 2];
      default: throw new Error(`primitive type ${type}`);
    }
  }

  drawIndexedPrimitive(type, baseVertex, minIndex, numVertices, startIndex, primCount) {
    const gl = this.gl;
    this.prepareDraw(baseVertex);
    this.captureDraw('drawIndexed', type, primCount, baseVertex + minIndex, numVertices, startIndex);
    const [mode, n] = Device.primitive(gl, type, primCount);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices.buffer.gl);
    const size = this.indices.bytesPerIndex;
    gl.drawElements(mode, n, size === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, startIndex * size);
    this.stats.draws++; this.stats.triangles += type >= 4 ? primCount : 0;
  }

  drawPrimitive(type, startVertex, primCount) {
    const gl = this.gl;
    this.prepareDraw(0);
    const [mode, n] = Device.primitive(gl, type, primCount);
    this.captureDraw('draw', type, primCount, startVertex, n, 0);
    gl.drawArrays(mode, startVertex, n);
    this.stats.draws++; this.stats.triangles += type >= 4 ? primCount : 0;
  }

  // the back buffer onto the canvas, flipped once (targets are stored top row first)
  present() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.backBuffer.gl, 0);
    gl.framebufferRenderbuffer(gl.READ_FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, null);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.disable(gl.SCISSOR_TEST);
    gl.colorMask(true, true, true, true);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, gl.drawingBufferHeight, gl.drawingBufferWidth, 0, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
  }

  // RGBA bytes of a target, top row first (for comparison against a screenshot)
  readTarget(t = this.backBuffer) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.gl, 0);
    const px = new Uint8Array(t.width * t.height * 4);
    gl.readPixels(0, 0, t.width, t.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  }
}
export { RS_NAME };
