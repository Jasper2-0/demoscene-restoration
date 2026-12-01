// tribes — presentation layer.
//
// Adapted from productions/state-of-mind/web/js/present.js, which solves the
// same problem for the same kind of demo (a DOS software rasteriser writing
// RGB565). The mechanism is unchanged and deliberately so: upload the demo's
// buffer VERBATIM as gl.UNSIGNED_SHORT_5_6_5, whose bit layout is already the
// demo's own, and draw it with NEAREST on one oversized triangle. No CPU
// unpacking loop, and at an integer scale each source pixel lands as an exact
// block rather than a blend of its neighbours.
//
// WHAT IS DIFFERENT HERE. state-of-mind is 320x200 and nothing else. Tribes has
// two shapes, per TECH.NFO and confirmed by the oracle:
//
//     320x200  -- non-square pixels, 5:6, shown at 4:3
//     640x480  -- already 4:3, square pixels
//
// so the aspect correction is per mode, not global. 1600x1200 serves both: it
// is 320*5 x 200*6 for the low mode and an exact 2.5x of 640x480 for the high
// one. Only the low mode needs the 5:6 stretch, which is why the backbuffer is
// chosen from the mode rather than fixed.

import { W, H, PIXEL_ASPECT_X, PIXEL_ASPECT_Y } from './screen.js';

export const BASE_W = W, BASE_H = H;
export const LADDER = [
  { w: 1600, h: 1200, mult: 1 },
  { w: 3200, h: 2400, mult: 2 },
];

export function pickBackbuffer(request) {
  const n = Number(request);
  return LADDER.find((l) => l.w === n) ?? LADDER[0];
}

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  // The demo's framebuffer is top-down and GL textures are bottom-up, so the
  // V flip happens here rather than costing UNPACK_FLIP_Y_WEBGL per upload.
  v_uv = vec2((a_pos.x + 1.0) * 0.5, (1.0 - a_pos.y) * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D u_tex;
varying vec2 v_uv;
void main() { gl_FragColor = vec4(texture2D(u_tex, v_uv).rgb, 1.0); }`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(sh)}`);
  return sh;
}

// `capture` keeps the drawing buffer after compositing. OFF for playback (it
// costs a copy per frame and a running show never reads back); ON for headless,
// where the frame is screenshotted long after it was drawn and an unpreserved
// buffer hands back SOLID BLACK with no error. ADAPTER.md records that exact
// failure costing state-of-mind two parts falsely scoring 0.000 -- and a third
// scoring a perfect 1.000, because two black frames correlate at 1.000.
function createGLPresenter(canvas, backbuffer, capture) {
  const attrs = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: capture };
  const gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs);
  if (!gl) return null;

  canvas.width = backbuffer.w;
  canvas.height = backbuffer.h;

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`link: ${gl.getProgramInfoLog(prog)}`);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(prog, 'u_tex'), 0);
  gl.viewport(0, 0, backbuffer.w, backbuffer.h);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);

  let allocW = 0, allocH = 0;
  return {
    kind: gl instanceof WebGL2RenderingContext ? 'webgl2' : 'webgl',
    backbuffer,
    present(frame565, w = BASE_W, h = BASE_H) {
      if (allocW !== w || allocH !== h) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_SHORT_5_6_5, frame565);
        allocW = w; allocH = h;
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGB, gl.UNSIGNED_SHORT_5_6_5, frame565);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() { gl.deleteTexture(tex); gl.deleteBuffer(buf); gl.deleteProgram(prog); },
  };
}

function create2DPresenter(canvas) {
  canvas.width = BASE_W;
  canvas.height = BASE_H;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(BASE_W, BASE_H);
  const image32 = new Uint32Array(image.data.buffer);
  return {
    kind: '2d',
    backbuffer: { w: BASE_W, h: BASE_H, mult: 0 },
    present(frame565, w = BASE_W, h = BASE_H) {
      if (w !== BASE_W || h !== BASE_H) return false;
      for (let i = 0; i < BASE_W * BASE_H; i++) {
        const v = frame565[i];
        const r = (v >> 11) & 0x1f, g = (v >> 5) & 0x3f, b = v & 0x1f;
        // Bit replication, not a shift: it maps 31 -> 255 exactly, where a
        // plain shift would stop at 248 and darken every full-intensity pixel.
        image32[i] = 0xff000000
          | (((b << 3) | (b >> 2)) << 16)
          | (((g << 2) | (g >> 4)) << 8)
          | ((r << 3) | (r >> 2));
      }
      ctx.putImageData(image, 0, 0);
      return true;
    },
    dispose() {},
  };
}

export function createPresenter(canvas, { mode = 'webgl', scale, capture = false } = {}) {
  if (mode !== '2d') {
    try {
      const p = createGLPresenter(canvas, pickBackbuffer(scale), capture);
      if (p) return p;
    } catch {
      // a context that cannot compile the shader is no more useful than none
    }
  }
  return create2DPresenter(canvas);
}
