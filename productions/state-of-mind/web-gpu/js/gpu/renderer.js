// state-of-mind — WebGL2 render path for the full-screen effect chain.
//
// The CPU engine stays the source of truth: it runs the show logic, the RNG,
// the splines and the geometry, and it keeps producing the 320x200 RGB565
// framebuffer that every gate compares against the oracle. What moves here is
// the per-pixel work — the mixers, blends and composites — which is the part
// that costs 30x at 1600x1200 and makes native resolution unaffordable on the
// CPU (work/re/RESOLUTION.md §1).
//
// EVERYTHING IS INTEGER. The engine's buffers are RGB565 (u16) and 8-bit
// palette indices, and its mixers work in packed 777 space before a table
// lookup back to 565. So the textures are R16UI/R8UI/R32UI and the shaders
// use uint math — a float pipeline would be a different effect, not a faster
// one. WebGL2 makes R16UI colour-renderable, which is what lets a pass write
// its result straight back into an engine-shaped buffer.
//
// Sources carry their own resolution. A layer the CPU rendered at 320x200 (a
// mask, the film scratch) is block-replicated in the shader by dividing the
// destination coordinate; a layer already at native resolution is read
// directly. That replication is free here, where on the CPU it was a full
// extra pass over 1.92M pixels.
//
// Shaders are never hand-written: gpu/effects.js emits them from the same
// expression the numeric backend runs, and `gpu-effect-parity` proves that
// backend matches the oracle-verified CPU mixers exactly. See gpu/ops.js.

import { W, H, NW, NH } from '../../../web/js/screen.js';
import { makeGLSL } from './ops.js';
import { emitFragment } from './effects.js';

const VERT = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// Stride of a captured geometry vertex, in floats. Must match
// geometry.js FLOATS_PER_VERTEX: x, y, invZ, u, v, uvOff, mipMask, uvBias.
const GEO_STRIDE_F = 8;

const GEO_VERT = `#version 300 es
in vec2 a_pos;        // screen pixels in the ENGINE's 320x200 space, y down
in float a_invZ;
in vec2 a_uv;
in vec3 a_page;       // uvOff, mipMask, uvBias
uniform vec2 u_dst;   // destination size in pixels
uniform vec2 u_srcSize;
out vec2 v_uv;
flat out vec3 v_page;
void main() {
  // The CPU rasterises at 320x200; the GPU fills at the native size, so the
  // vertex is scaled here rather than the engine being asked to project
  // twice.
  vec2 q = a_pos / u_srcSize;
  float ndcX = q.x * 2.0 - 1.0;
  float ndcY = 1.0 - q.y * 2.0;          // engine y is down, clip space is up

  // w = z makes the hardware interpolate the varyings perspective-correctly,
  // which is what replaces the CPU's affine-per-span approximation.
  float z = 1.0 / max(a_invZ, 1e-9);

  // z = 0 in clip space: there is no depth test, because draws are issued in
  // the CPU's painter's order.
  gl_Position = vec4(ndcX * z, ndcY * z, 0.0, z);
  v_uv = a_uv;
  v_page = a_page;
}
`;

const GEO_FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform highp usampler2D u_page;
uniform int u_flat;
in vec2 v_uv;
flat in vec3 v_page;
out uvec4 o_col;
void main() {
  if (u_flat == 1) { o_col = uvec4(uint(v_page.x), 0u, 0u, 0u); return; }
  uint mask = uint(v_page.y);
  // The mip width is encoded in the mask: 0x0f0f means 16 texels across, so
  // width = (mask & 0xff) + 1. The CPU scales UV by (width - 2) and adds a
  // half-texel bias, which arrives per-triangle because it is 1.5 rather
  // than 0.5 for a block's own "down" polygon.
  float scale = float((mask & 255u) + 1u) - 2.0;
  vec2 t = v_uv * scale + v_page.z;
  uint ui = uint(int(floor(t.x))) & 255u;
  uint vi = uint(int(floor(t.y))) & 255u;
  // Packed addressing, exactly as the span loop does it: the low byte is the
  // column and the high byte the row of a 256-wide page.
  uint off = (ui | (vi << 8u)) & mask;
  uint idx = uint(v_page.x) + off;
  o_col = uvec4(texelFetch(u_page, ivec2(int(idx & 255u), int(idx >> 8u)), 0).r, 0u, 0u, 0u);
}
`;

// Sprite quads: one instance per sprite, four corners from a unit quad.
// Flares and particles both blend by SATURATING ADD in 777 space, and adds
// commute, so every sprite in a frame accumulates into one additively
// blended RGBA8 buffer and folds into the screen with a single composite.
// The alternative — ping-ponging the render target once per sprite — is 900
// passes in the galaxy alone.
const SPR_VERT = `#version 300 es
in vec2 a_corner;      // unit quad 0..1
in vec4 a_rect;        // x0,y0,x1,y1 in the engine's 320x200 space
in vec4 a_uv;          // u0,v0,u1,v1 in sheet pixels
uniform vec2 u_srcSize;
out vec2 v_uv;
void main() {
  vec2 p = mix(a_rect.xy, a_rect.zw, a_corner);
  vec2 q = p / u_srcSize;
  gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0);
  v_uv = mix(a_uv.xy, a_uv.zw, a_corner);
}
`;

const SPR_FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform highp usampler2D u_sheet;
uniform highp usampler2D u_cmap;    // index -> 777 (palette mode only)
uniform int u_raw;                  // 1: sheet holds 777 values directly
in vec2 v_uv;
out vec4 o_col;
void main() {
  ivec2 t = ivec2(floor(v_uv));
  uint idx = texelFetch(u_sheet, t, 0).r;
  // Zero is transparent in both forms. The lens flares store palette indices
  // (flare.bits + flare.convert); the galaxy sprites store 777 values
  // outright, because Pre_Cmp_Ptcl converts sp.jpg once at load.
  if (idx == 0u) discard;
  uint c = u_raw == 1 ? idx : texelFetch(u_cmap, ivec2(int(idx), 0), 0).r;
  // Split the packed 777 into channels so hardware additive blending
  // accumulates each independently, exactly as sat777 does.
  o_col = vec4(float((c >> 16) & 127u), float((c >> 8) & 127u),
               float(c & 127u), 0.0) / 255.0;
}
`;

// fonts.c Print_Letter, all three modes. Index 0 is transparent in every font
// sheet, so it discards -- which is also what makes overlapping glyph rects
// harmless for the two overwrite modes.
//
// MODE 2 (`or16`) reads the destination's PRIOR contents from u_prev, a copy
// taken before this pass. That is why or16 batches must not overlap: two
// glyphs in one pass would both read the pre-pass value.
const GLY_FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform highp usampler2D u_sheet;
uniform highp usampler2D u_cmap;
uniform highp usampler2D u_prev;
uniform int u_mode;     // 0 set8, 1 map16, 2 or16, 3 solid (any width)
uniform uint u_solid;   // mode 3: the colour, no sheet involved
uniform ivec2 u_dst;
in vec2 v_uv;
out uvec4 o_col;
void main() {
  // Solid fills have no sheet: the whole quad is one value and NOTHING is
  // discarded. Two users -- the UFO's targeting reticle, and VBuffer_Clear,
  // which has to write zeros over last frame's glyphs or they persist.
  if (u_mode == 3) { o_col = uvec4(u_solid, 0u, 0u, 0u); return; }
  uint c = texelFetch(u_sheet, ivec2(floor(v_uv)), 0).r;
  if (c == 0u) discard;
  if (u_mode == 0) { o_col = uvec4(c, 0u, 0u, 0u); return; }
  uint v = texelFetch(u_cmap, ivec2(int(c), 0), 0).r;
  if (u_mode == 2) {
    // u_prev is a rendered target, so engine row 0 is its TOP texel row and
    // gl_FragCoord's y already counts from the bottom -- read it directly.
    v |= texelFetch(u_prev, ivec2(int(gl_FragCoord.x), int(gl_FragCoord.y)), 0).r;
  }
  o_col = uvec4(v, 0u, 0u, 0u);
}
`;

// Formats, keyed by what the engine stores.
const FMT = {
  u16: { internal: 'R16UI', format: 'RED_INTEGER', type: 'UNSIGNED_SHORT', Arr: Uint16Array },
  u8: { internal: 'R8UI', format: 'RED_INTEGER', type: 'UNSIGNED_BYTE', Arr: Uint8Array },
  u32: { internal: 'R32UI', format: 'RED_INTEGER', type: 'UNSIGNED_INT', Arr: Uint32Array },
  // The sprite accumulator. Not an integer format: additive blending is what
  // makes 900 sprites one pass, and WebGL2 cannot blend into an integer
  // buffer. RGBA8's per-channel clamp at 255 is above the engine's 127, which
  // is harmless -- see EFFECTS.spriteOver.
  rgba8: { internal: 'RGBA8', format: 'RGBA', type: 'UNSIGNED_BYTE', Arr: Uint8Array },
};

// Engine space -> texel space, as a string. Pure and exported so the gate can
// check it without a GL context, because getting this wrong is invisible to
// every other check: the chain replay runs on CPU arrays, which have no
// notion of texture orientation at all.
//
// Two independent corrections:
//
//   MAPPING. A layer smaller than the target is block-replicated by dividing
//   the destination coordinate. The divisor is the layer's SCREEN footprint
//   (mapW/mapH), not its texture size: the film-scratch plates are 320x201
//   but represent a 320x200 window, and dividing by 201 compresses the whole
//   overlay by half a percent.
//
//   ORIENTATION. An uploaded CPU buffer stores engine row 0 in texel row 0.
//   A target written by a pass stores engine row 0 in its TOP texel row,
//   because gl_FragCoord's origin is bottom-left while the demo's frame-
//   buffer is top-down. Reading both the same way puts the show upside down.
export function texCoordExpr({ texW, texH, mapW, mapH, flipped }) {
  const x = `(p.x * ${mapW} / DST_W)`;
  const y = `(p.y * ${mapH} / DST_H)`;
  return `ivec2(${x}, ${flipped ? `(${mapH} - 1 - ${y})` : y})`;
}

export function createGPURenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false,
    preserveDrawingBuffer: false, premultipliedAlpha: false,
  });
  if (!gl) return null;

  // A full-screen triangle: no shared edge, one fewer vertex, excess clipped.
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const programs = new Map();   // cache key -> {prog, locs}
  const geoBuf = gl.createBuffer();
  const sprBuf = gl.createBuffer();
  const unitQuad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, unitQuad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);

  const textures = new Map();   // name -> {tex, w, h, kind}
  const targets = new Map();    // name -> {tex, fbo, w, h}

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      // Numbered source makes a driver's "ERROR: 0:37" actually actionable.
      const numbered = src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n');
      throw new Error(`${gl.getShaderInfoLog(sh)}\n${numbered}`);
    }
    return sh;
  }

  function program(key, fragSrc, vertSrc = VERT) {
    let p = programs.get(key);
    if (p) return p;
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
    if (vertSrc === VERT) gl.bindAttribLocation(prog, 0, 'a_pos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`link: ${gl.getProgramInfoLog(prog)}`);
    }
    p = { prog, uniforms: new Map() };
    programs.set(key, p);
    return p;
  }

  function uniformLoc(p, name) {
    if (!p.uniforms.has(name)) p.uniforms.set(name, gl.getUniformLocation(p.prog, name));
    return p.uniforms.get(name);
  }

  // ---- resources ---------------------------------------------------------

  function upload(name, data, w, h, kind) {
    const f = FMT[kind];
    let t = textures.get(name);
    if (!t || t.w !== w || t.h !== h || t.kind !== kind) {
      if (t) gl.deleteTexture(t.tex);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl[f.internal], w, h);
      t = { tex, w, h, kind };
      textures.set(name, t);
    }
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl[f.format], gl[f.type], data);
    return t;
  }

  // A render target is an R16UI texture plus its framebuffer: the same shape
  // as an engine 565 buffer, so a pass can write one and the next can read it.
  function target(name, w, h, kind = 'u16') {
    let t = targets.get(name);
    if (t && t.w === w && t.h === h && t.kind === kind) return t;
    if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl[FMT[kind].internal], w, h);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (st !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error(`${FMT[kind].internal} target incomplete `
        + `(0x${st.toString(16)}) — this driver will not render to it`);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    t = { tex, fbo, w, h, kind };
    targets.set(name, t);
    return t;
  }

  // A texture shaped like a target but with no framebuffer: somewhere for
  // copyTexSubImage2D to park the region an `or16` glyph needs to read. One
  // per (size, format), reused for the life of the renderer.
  // A 1x1 integer texture to bind wherever a draw has no real one: flat and
  // gouraud polygons carry no texture page, and a solid glyph quad has no
  // sheet. Binding null there UNBINDS, leaving the usampler2D pointing at the
  // incomplete default texture, and the draw fails with GL_INVALID_OPERATION
  // -- which is exactly what the first headless run reported at t=30s (the
  // tunnel's flat polys) and t=119s (the UFO's reticle).
  let dummyTex = null;
  function dummyInt() {
    if (!dummyTex) {
      dummyTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, dummyTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16UI, 1, 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1,
        gl.RED_INTEGER, gl.UNSIGNED_SHORT, new Uint16Array(1));
    }
    return dummyTex;
  }

  function scratchLike(t) {
    const key = `scratch_${t.w}x${t.h}_${t.kind}`;
    let sc = textures.get(key);
    if (!sc) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl[FMT[t.kind ?? 'u16'].internal], t.w, t.h);
      sc = { tex, w: t.w, h: t.h, kind: t.kind };
      textures.set(key, sc);
    }
    return sc;
  }

  // part14.c Paste_256 -- the scroller bands. Its arithmetic is Mix_Sat16_8
  // exactly (`to16(lo0[p&255] + hi0[p>>8] + cmap[s])`), so it reuses that
  // effect and differs only in HOW the 8-bit source is addressed: a 256-wide
  // window that wraps horizontally, starting at row `srcRow` of the strip and
  // at column `u1`, with the band's top row at `bandY0` on screen.
  // The band's position, source row and scroll offset are UNIFORMS, not
  // constants folded into the source. Baking them in was a real bug: the
  // program cache is keyed by effect, source shapes and destination size --
  // none of which change as the scroller moves -- so the first frame's shader
  // was reused for every later one and the scroll froze. Anything that varies
  // per frame has to be a uniform or it has to be in the key.
  function scrollDesc(sampler, texW, cmap) {
    const sx = '((int(u_scrU1) + (p.x * ' + W + ' / DST_W)) & 255)';
    const sy = 'clamp(int(u_scrRow) + ((p.y - int(u_scrY0)) * ' + H
      + ' / DST_H), 0, ' + (256 - 1) + ')';
    const fetch = `texelFetch(${sampler}, ivec2(${sx}, ${sy}), 0).r`;
    return {
      sampler, srcW: texW, srcH: 256, cmap, mapW: W, mapH: H,
      at: () => ({ glsl: fetch }),
      atXY: () => ({ glsl: fetch }),
      // Paste_256 has no linear offset of its own; the scroll IS the offset.
      atOff: () => ({ glsl: fetch }),
    };
  }

  // ---- source descriptors -------------------------------------------------
  // What the shader emitter needs from a layer: how to read it at the
  // destination pixel, and how to read it at a linear byte offset (the film
  // scratch walks a window through a wider plate).
  //
  // `srcW/srcH` are the layer's own dimensions. When they are smaller than
  // the target the coordinate is divided, which IS the block replication --
  // free here, a whole extra 1.92M-pixel pass on the CPU.
  function sourceDesc(sampler, texW, texH, cmap, flipped = false, mapW, mapH) {
    const mw = mapW ?? texW, mh = mapH ?? texH;
    const scaled = texCoordExpr({ texW, texH, mapW: mw, mapH: mh, flipped: false });
    const coord = texCoordExpr({ texW, texH, mapW: mw, mapH: mh, flipped });
    return {
      sampler, srcW: texW, srcH: texH, mapW: mw, mapH: mh, cmap, flipped,
      at: () => ({ glsl: `texelFetch(${sampler}, ${coord}, 0).r` }),
      // Read at a coordinate in ENGINE space (320x200), scaled into this
      // texture. The displacement effects work in engine space by necessity:
      // their saturation tables are built with W+512 and H+512 entries, so a
      // destination column at 1600 wide indexes off the end of the table and
      // the whole part renders garbage. Found by the headless run, at 12.93%
      // agreement on the one part whose chain is a displacement pair.
      atEngineXY: (_op, xE, yE) => {
        const x = `((int(${xE.glsl ?? xE}) * ${texW}) / ${W})`;
        const yRaw = `((int(${yE.glsl ?? yE}) * ${texH}) / ${H})`;
        const y = flipped ? `(${texH} - 1 - ${yRaw})` : yRaw;
        return { glsl: `texelFetch(${sampler}, ivec2(${x}, ${y}), 0).r` };
      },
      // Read at an explicit coordinate already in THIS texture's own pixel
      // space (Destroy_Screen_III computes a destination column deliberately,
      // so that its stretch resolves at native resolution).
      atXY: (_op, xE, yE) => {
        const x = `int(${xE.glsl ?? xE})`;
        const yRaw = `int(${yE.glsl ?? yE})`;
        const y = flipped ? `(${texH} - 1 - ${yRaw})` : yRaw;
        return { glsl: `texelFetch(${sampler}, ivec2(${x}, ${y}), 0).r` };
      },
      atOff: (_op, key) => ({
        // Linear offset in ENGINE space (the film scratch walks a window
        // through a taller plate), then converted to texel space. Only
        // uploaded buffers are read this way, so the unflipped coordinate is
        // the right starting point.
        glsl: `texelFetch(${sampler}, srcOff(${scaled}, int(u_${key}), ${texW}, ${texH}), 0).r`,
      }),
    };
  }

  // The sprite accumulator is the one non-integer source in the chain, so it
  // needs its own descriptor: an RGBA8 texture whose channels are unpacked
  // back into a 777 word. It is written by a render pass, so it carries the
  // same bottom-left origin every other target does.
  function accumDesc(sampler) {
    return {
      sampler, samplerType: 'sampler2D', srcW: dstW, srcH: dstH, cmap: null,
      at: () => ({ glsl: `unpackAccum(texelFetch(${sampler}, ivec2(p.x, DST_H - 1 - p.y), 0))` }),
      atXY: () => { throw new Error('accumDesc: positional reads are not defined'); },
      atOff: () => { throw new Error('accumDesc: offset reads are not defined'); },
    };
  }

  const PRELUDE = `
// Clamp at 127 as the accumulator is unpacked. Saturation itself can be
// deferred -- min(127,.) is monotone and to16 saturates anyway -- but keeping
// each channel inside its 8-bit field cannot: the RGBA8 accumulator clamps at
// 255, and 255 plus a 127 base would carry into the channel above.
uint unpackAccum(vec4 a) {
  vec3 c = min(a.rgb * 255.0, 127.0);
  return (uint(c.r) << 16) | (uint(c.g) << 8) | uint(c.b);
}
ivec2 srcOff(ivec2 c, int off, int w, int h) {
  int i = c.y * w + c.x + off;
  int n = w * h;
  i = i % n; if (i < 0) i += n;
  return ivec2(i % w, i / w);
}
`;

  // ---- passes ------------------------------------------------------------

  let dstW = NW, dstH = NH;

  function runPass({ effect, sources, tables, uniforms = {}, out, scissor }) {
    // Cache key must capture everything that changes the emitted source.
    const key = effect + '|' + Object.entries(sources)
      .map(([k, s]) => `${k}:${s.sampler}:${s.srcW}x${s.srcH}`
        + `:${s.cmap?.sampler ?? '-'}:${s.flipped ? 'f' : 'u'}`)
      .sort().join(',') + '|' + Object.keys(uniforms).sort().join(',') + `|${dstW}x${dstH}`;

    let p = programs.get(key);
    if (!p) {
      const glslOp = makeGLSL();
      const u = {};
      for (const name of Object.keys(uniforms)) u[name] = { glsl: `u_${name}` };
      let src = emitFragment(effect, glslOp, tables, sources, u);
      // splice in the prelude + destination size, and declare scalar uniforms
      const scalarDecls = Object.keys(uniforms)
        .map((n) => `uniform highp uint u_${n};`).join('\n');
      src = src.replace('in vec2 v_uv;',
        `${scalarDecls}\nconst int DST_W = ${dstW};\nconst int DST_H = ${dstH};${PRELUDE}`);
      p = program(key, src);
      p.src = src;
    }

    gl.useProgram(p.prog);
    let unit = 0;
    const bind = (samplerName, tex) => {
      const loc = uniformLoc(p, samplerName);
      if (loc === null) return;              // optimised out
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc, unit);
      unit++;
    };
    for (const s of Object.values(sources)) {
      bind(s.sampler, s.tex);
      if (s.cmap) bind(s.cmap.sampler, s.cmap.tex);
    }
    for (const [name, t] of Object.entries(tables)) {
      if (t && t.sampler && t.tex) bind(t.sampler, t.tex);
    }
    for (const [name, val] of Object.entries(uniforms)) {
      const loc = uniformLoc(p, `u_${name}`);
      if (loc !== null) gl.uniform1ui(loc, val >>> 0);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
    gl.viewport(0, 0, out ? out.w : dstW, out ? out.h : dstH);
    // A banded pass (the scroller) computes the effect for a few rows and
    // must leave the rest of the target alone. Scissoring is what makes that
    // possible without a second full-screen copy: the pass is still a
    // full-screen triangle, but only the band is written.
    if (scissor) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(scissor[0], scissor[1], scissor[2], scissor[3]);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (scissor) gl.disable(gl.SCISSOR_TEST);
  }

  return {
    gl,
    get size() { return { w: dstW, h: dstH }; },
    setSize(w, h) { dstW = w; dstH = h; },
    upload, target, sourceDesc, accumDesc, scrollDesc, runPass,

    // ---- sprites --------------------------------------------------------
    // Every sprite in a range accumulates into one RGBA8 buffer with ONE/ONE
    // blending, then folds into the screen once. Order does not matter
    // because the engine's own blend is a saturating add, which commutes.
    drawSprites(groups, accum, sheetTex, cmapTex) {
      if (!groups.length) return 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, accum.fbo);
      gl.viewport(0, 0, accum.w, accum.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const p = program('sprite', SPR_FRAG, SPR_VERT);
      gl.useProgram(p.prog);
      gl.uniform2f(uniformLoc(p, 'u_srcSize'), W, H);
      let calls = 0;
      for (const g of groups) {
        if (!g.count) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, unitQuad);
        const cLoc = gl.getAttribLocation(p.prog, 'a_corner');
        gl.enableVertexAttribArray(cLoc);
        gl.vertexAttribPointer(cLoc, 2, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(cLoc, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf);
        gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STREAM_DRAW);
        const inst = (name, size, off) => {
          const loc = gl.getAttribLocation(p.prog, name);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 8 * 4, off * 4);
          gl.vertexAttribDivisor(loc, 1);
        };
        inst('a_rect', 4, 0); inst('a_uv', 4, 4);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sheetTex(g.sheet) ?? dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_sheet'), 0);
        // The galaxy sprites hold 777 values outright (Pre_Cmp_Ptcl converts
        // sp.jpg once at load); the lens flares hold palette indices. Only
        // the latter has a palette to bind.
        const pal = cmapTex(g.sheet);
        gl.uniform1i(uniformLoc(p, 'u_raw'), pal ? 0 : 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, pal ?? sheetTex(g.sheet) ?? dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_cmap'), 1);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, g.count);
        calls++;
      }
      gl.disable(gl.BLEND);
      // Instanced divisors are program state that leaks into later draws.
      for (const n of ['a_rect', 'a_uv']) {
        const loc = gl.getAttribLocation(p.prog, n);
        if (loc >= 0) gl.vertexAttribDivisor(loc, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return calls;
    },

    // ---- glyphs ---------------------------------------------------------
    // One draw per batch, in submission order, into `out`. `prev` is a target
    // holding the destination's contents before this call, bound for the
    // `or16` mode; it must not be the same texture as `out`.
    //
    // No blending and no depth: a later fragment overwrites an earlier one,
    // which is exactly what the CPU's inner loop does.
    // `or16` reads the destination's prior contents. Rather than ping-pong the
    // whole 1600x1200 target once per batch -- which is what a rect-based
    // batcher forces, because kerned glyph rects always touch their
    // neighbour, so all 1042 or16 glyphs in the show end up alone in a batch
    // -- copy only the batch's BOUNDING RECT into a scratch texture with
    // copyTexSubImage2D and read that. A glyph rect is a few thousand pixels
    // against the target's 1.92 million.
    drawGlyphs(batches, out, _prev, sheetTex, palTex) {
      if (!batches.length) return 0;
      const needsPrev = batches.some((b) => b.readsPrev);
      const scratch = needsPrev ? scratchLike(out) : null;
      const p = program('glyph', GLY_FRAG, SPR_VERT);
      gl.useProgram(p.prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo);
      gl.viewport(0, 0, out.w, out.h);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform2f(uniformLoc(p, 'u_srcSize'), W, H);
      gl.uniform2i(uniformLoc(p, 'u_dst'), out.w, out.h);
      const MODE = { set8: 0, map16: 1, or16: 2, solid: 3 };
      let calls = 0;
      for (const b of batches) {
        if (!b.count) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, unitQuad);
        const cLoc = gl.getAttribLocation(p.prog, 'a_corner');
        gl.enableVertexAttribArray(cLoc);
        gl.vertexAttribPointer(cLoc, 2, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(cLoc, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, sprBuf);
        gl.bufferData(gl.ARRAY_BUFFER, b.data, gl.STREAM_DRAW);
        const inst = (name, size, off) => {
          const loc = gl.getAttribLocation(p.prog, name);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 8 * 4, off * 4);
          gl.vertexAttribDivisor(loc, 1);
        };
        inst('a_rect', 4, 0); inst('a_uv', 4, 4);
        if (b.readsPrev) {
          // Snapshot just this batch's footprint. Engine space is top-down
          // and the framebuffer's origin is bottom-left, so the row range
          // inverts; both the copy source and the texture destination use
          // the framebuffer convention, which makes the offsets identical.
          const sx = out.w / W, sy = out.h / H;
          let x0 = Math.floor(b.x0 * sx) - 1, x1 = Math.ceil(b.x1 * sx) + 1;
          let y0 = out.h - Math.ceil(b.y1 * sy) - 1, y1 = out.h - Math.floor(b.y0 * sy) + 1;
          x0 = Math.max(0, x0); y0 = Math.max(0, y0);
          x1 = Math.min(out.w, x1); y1 = Math.min(out.h, y1);
          if (x1 > x0 && y1 > y0) {
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.fbo);
            gl.bindTexture(gl.TEXTURE_2D, scratch.tex);
            gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x0, y0, x1 - x0, y1 - y0);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo);
          }
        }
        gl.uniform1i(uniformLoc(p, 'u_mode'), MODE[b.mode] ?? 1);
        gl.uniform1ui(uniformLoc(p, 'u_solid'), (b.sheet?.solid ?? 0) >>> 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sheetTex(b.sheet) ?? dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_sheet'), 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, palTex(b.sheet) ?? sheetTex(b.sheet) ?? dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_cmap'), 1);
        gl.activeTexture(gl.TEXTURE2);
        // NEVER `out.tex` as a fallback. u_prev is sampled while `out` is the
        // attached colour buffer, so binding it forms a feedback loop and the
        // draw fails with GL_INVALID_OPERATION -- which is what the headless
        // run caught at t=30s and t=119s, on frames whose glyph batches were
        // all overwrite modes and therefore had no scratch at all.
        gl.bindTexture(gl.TEXTURE_2D, scratch ? scratch.tex : dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_prev'), 2);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b.count);
        calls++;
      }
      for (const n of ['a_rect', 'a_uv']) {
        const loc = gl.getAttribLocation(p.prog, n);
        if (loc >= 0) gl.vertexAttribDivisor(loc, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return calls;
    },

    // ---- 3D geometry ----------------------------------------------------
    // Draw runs in SUBMISSION order, which preserves the CPU's painter's
    // sort exactly. No depth buffer: measured at 116 runs per frame on
    // average and 276 at worst -- about 7000 draw calls a second at 60 Hz,
    // which any GPU handles without noticing.
    //
    // An earlier version bucketed by texture page and used a depth test
    // instead, on the strength of a measurement that turned out to be
    // inflated thirty-fold (it summed across the frames advanceTo walks
    // between samples rather than counting one frame). Order-preserving
    // draws are affordable, so the sort is kept and one deviation from the
    // original disappears.
    drawGeometry(runList, out, pageTex) {
      if (!runList.length) return 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo);
      gl.viewport(0, 0, out.w, out.h);
      gl.disable(gl.DEPTH_TEST);

      const p = program('geo3d', GEO_FRAG, GEO_VERT);
      gl.useProgram(p.prog);
      gl.uniform2f(uniformLoc(p, 'u_dst'), out.w, out.h);
      gl.uniform2f(uniformLoc(p, 'u_srcSize'), W, H);

      let calls = 0;
      for (const b of runList) {
        const verts = b.count * 3;
        if (!verts) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, geoBuf);
        gl.bufferData(gl.ARRAY_BUFFER,
          b.data.subarray(0, verts * GEO_STRIDE_F), gl.STREAM_DRAW);
        const S = GEO_STRIDE_F * 4;
        const at = (name, size, off) => {
          const loc = gl.getAttribLocation(p.prog, name);
          if (loc < 0) return;
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, S, off * 4);
        };
        at('a_pos', 2, 0); at('a_invZ', 1, 2); at('a_uv', 2, 3);
        at('a_page', 3, 5);
        gl.activeTexture(gl.TEXTURE0);
        // Flat and gouraud polygons have no texture page; the shader ignores
        // the sampler for them but it must still be COMPLETE or the draw
        // fails with GL_INVALID_OPERATION.
        gl.bindTexture(gl.TEXTURE_2D, pageTex(b.page) ?? dummyInt());
        gl.uniform1i(uniformLoc(p, 'u_page'), 0);
        gl.uniform1i(uniformLoc(p, 'u_flat'), b.page ? 0 : 1);
        gl.drawArrays(gl.TRIANGLES, 0, verts);
        calls++;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return calls;
    },
    textureNamed(name) { return textures.get(name)?.tex ?? null; },
    // A pass wrote its result into an R16UI target; this puts that on screen.
    // Kept separate from present.js: that one uploads a CPU buffer, this one
    // already has the pixels in a texture and never touches the CPU.
    blitToScreen(src) {
      const key = 'blit';
      let p = programs.get(key);
      if (!p) {
        p = program(key, `#version 300 es
precision highp float;
precision highp int;
uniform highp usampler2D u_src;
out vec4 o_col;
void main() {
  uint v = texelFetch(u_src, ivec2(gl_FragCoord.xy), 0).r;
  // 565 -> float, by bit replication so 31 maps to 1.0 exactly rather than
  // 248/255 (the same expansion present.js does on the CPU fallback).
  uint r = (v >> 11) & 31u, g = (v >> 5) & 63u, b = v & 31u;
  o_col = vec4(float((r << 3) | (r >> 2)) / 255.0,
               float((g << 2) | (g >> 4)) / 255.0,
               float((b << 3) | (b >> 2)) / 255.0, 1.0);
}
`);
      }
      gl.useProgram(p.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(uniformLoc(p, 'u_src'), 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    // Read a target back for verification. Slow (a full pipeline stall) and
    // only ever used by the in-browser self-check, never in the render loop.
    readback(t) {
      const out = new Uint16Array(t.w * t.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.readPixels(0, 0, t.w, t.h, gl.RED_INTEGER, gl.UNSIGNED_SHORT, out);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return out;
    },
    shaderSource(key) { return programs.get(key)?.src ?? null; },
    programCount() { return programs.size; },
    dispose() {
      for (const t of textures.values()) gl.deleteTexture(t.tex);
      for (const t of targets.values()) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
      for (const p of programs.values()) gl.deleteProgram(p.prog);
      textures.clear(); targets.clear(); programs.clear();
    },
  };
}

export { W, H, NW, NH };
