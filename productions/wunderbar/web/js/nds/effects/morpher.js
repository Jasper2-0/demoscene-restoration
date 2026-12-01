// morpher.js — S404::ParticleMorpher ("Morpher"), effects-a.md §9 and particles.md §7.
// ctor FUN_005302c0(name, maxParticles), set-count FUN_00530e50, set-target FUN_00530ed0,
// frame FUN_00531160. Not a Noir3D::ParticleSystem: its own surface, drawn with "Particle2".
//
// The constructor seeds the ONE CRT random stream (srand(255362), the only srand in the
// image) and draws 6 · maxParticles values from it; every later rand() consumer (the
// Smoke particles) continues from there, so the draw count here is load-bearing.
//
// The credit images. The original reads `.\misc\credits1.png` … `credits5.png` through
// its image loader (FUN_00593240, NOT READ) and set-target reads the pixel bytes
// b0,b1,b2,b3 per pixel, row by row. These files are NOT in the baked asset set
// (web/assets/manifest.json lists no misc/credits*.png). When they are present in
// manifest.files, they are decoded here (8-bit RGBA, non-interlaced PNG only — what the
// five release files are). What is established about the loader's output:
//   - row order top-down: OBSERVED — g45's recorded colour stream equals credits1.png
//     decoded top-down, all 3072 particles (bottom-up: 272 mismatches);
//   - byte order (R,G,B vs B,G,R): UNKNOWN and unobservable in this show — all five images
//     are grey (R = B for every pixel) with one alpha value, so the choice changes nothing.
// When the files are absent the effect still constructs (the random draws happen) but it
// is a PLACEHOLDER: `this.placeholder = true`, and its frame draws nothing.
import { Effect } from '../effect.js';
import { Scene, Camera } from '../../engine/scene.js';
import { Surface } from '../../engine/mesh.js';
import { Material } from '../../engine/material.js';
import { f, PI, TWO_PI, sinf, cosf, clamp } from '../../engine/math.js';
import { srand } from '../../crt.js';
import { randRange } from '../../engine/particles.js';

// OBSERVED declaration of the Morpher draw (g45 frame.json draw #3)
const DECL_MORPH = [
  { stream: 0, offset: 0, type: 1, usage: 5, usageIndex: 0 },    // TEXCOORD0 float2
  { stream: 1, offset: 0, type: 2, usage: 0, usageIndex: 0 },    // POSITION float3
  { stream: 1, offset: 12, type: 4, usage: 10, usageIndex: 0 },  // COLOR0 D3DCOLOR
];
const STRIDE1 = 16;

// EVIDENCE: wunderbar.effects [PROVEN]
export class ParticleMorpher extends Effect {
  static async create(demo, name, maxParticles) {
    const e = new ParticleMorpher(name);
    e.demo = demo;
    e.max = maxParticles;                                        // +0x94
    e.shape = Array.from({ length: maxParticles }, () => [0, 0, 0]);     // +0x54
    e.colour = Array.from({ length: maxParticles }, () => [0, 0, 0, 0]); // +0x64
    e.scatter = Array.from({ length: maxParticles }, () => [0, 0, 0]);   // +0x74
    e.current = -1;                                              // +0x50, never written again (§9)
    e.count = 0;                                                 // +0x98
    const scene = e.scene = new Scene('MorphScene');             // FUN_005aa9f0: created empty
    const cam = scene.root.add(new Camera('Cam'));
    cam.setPosition(0, 0, 200);
    cam.setTarget(0, 0, 0);
    scene.setCamera(cam);
    // surface "ParticleMorph" + name: constant indices and texcoords
    const s = e.surf = new Surface(`ParticleMorph${name}`, DECL_MORPH, 8, 4 * maxParticles, 2 * maxParticles);
    for (let i = 0; i < maxParticles; i++) s.indices.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], 6 * i);
    const uv = new Float32Array(8 * maxParticles);
    for (let i = 0; i < maxParticles; i++) uv.set([0, 0, 1, 0, 1, 1, 0, 1], 8 * i);
    s.vertices = new Uint8Array(uv.buffer);
    e.stream1 = new ArrayBuffer(4 * maxParticles * STRIDE1);
    e.f1 = new Float32Array(e.stream1); e.u1 = new Uint32Array(e.stream1);
    s.drawVertices = 4 * maxParticles; s.drawCount = 2 * maxParticles;
    const mat = new Material('Particle');
    mat.shaderName = 'Particle2';                                // FUN_0053dbd0("Particle2")
    mat.layers[0].textureName = 'particle01.jpg';                // FUN_00565bd0(0, …)
    mat.vars = { particleSize: f(5) };                           // FUN_005456d0("particleSize", 5.0)
    await demo.textures.load('particle01.jpg');
    s.material = mat;

    srand(0x3e582);                                              // 530b8a: srand(255362)
    for (const arr of [e.shape, e.scatter]) {
      for (let i = 0; i < maxParticles; i++) {
        const z = randRange(f(-200), f(200));                    // call order z, y, x (push order)
        const y = randRange(f(-200), f(200));
        const x = randRange(f(-200), f(200));
        arr[i] = [x, y, z];
      }
    }
    e.images = [];
    for (let j = 0; j < 5; j++) e.images.push(await loadImage(demo, `.\\misc\\credits${j + 1}.png`));
    if (e.images.some((im) => !im)) { e.placeholder = true; return e; }
    e.setTarget(0);
    return e;
  }

  // FUN_00530e50
  setCount(n) {
    if (!(n <= this.max)) throw new Error('numParticles<=m_maxParticles');
    this.surf.drawVertices = 4 * n; this.surf.drawCount = 2 * n;
    this.surf.vertexCount = 4 * n; this.surf.triangleCount = 2 * n;
    this.count = n;
  }

  // FUN_00530ed0
  setTarget(k) {
    k %= 5;                                                      // idiv: signed remainder
    if (this.current === k) return;                              // never true (+0x50 stays −1)
    const img = this.images[k];
    const { width: w, height: h, data: px } = img;
    this.setCount(w * h);
    const ox = f(50); const oy = f(12.5);
    const stepX = f(100 / w); const stepY = f(25 / h);           // fild ; fdivr
    let n = 0; let o = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const b0 = px[o]; const b1 = px[o + 1]; const b2 = px[o + 2]; o += 4;   // b3 read and discarded
        this.shape[n] = [f(ox - f(x * stepX)), f(oy - f(y * stepY)), 0];
        this.colour[n] = [b0, b1, b2, 0xff];
        n += 1;
      }
    }
  }

  frame(t) {
    if (this.placeholder) return;
    const a = f(f(t * f(0.547)) * PI);
    const k = clamp(f(f(cosf(a) * f(0.6)) + f(0.4)), 0, 1);
    if (k > f(0.9)) this.setTarget(Math.trunc(f(a / TWO_PI)));
    const F = this.f1; const U = this.u1;
    const t45 = f(t * f(4.5)); const t8 = f(f(2 * t) * 4);
    for (let i = 0; i < this.count; i++) {
      const sh = this.shape[i]; const sc = this.scatter[i];
      const p = [0, 1, 2].map((c) => f(sh[c] + f(k * f(sc[c] - sh[c]))));
      p[0] = f(f(sinf(f(t45 + f(i * f(2.45)))) * f(1.2)) + p[0]);
      p[1] = f(f(f(-cosf(f(t8 + f(i * f(1.5))))) * 1) + p[1]);
      const c = this.colour[i];
      const v = ((0 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]) >>> 0;   // 53c230 with the 4th byte := 0
      for (let q = 4 * i; q < 4 * i + 4; q++) {
        const b = q * (STRIDE1 / 4);
        F[b] = p[0]; F[b + 1] = p[1]; F[b + 2] = p[2]; U[b + 3] = v;
      }
    }
    const s = this.surf;
    s.extraStreams = [[1, new Uint8Array(this.stream1, 0, 4 * this.count * STRIDE1), STRIDE1]];
    s.dirty = true;                                              // 5ae440(0)
    this.scene.update(this.demo.engineTime);
    this.scene.render(this.demo.renderer);
    this.demo.renderer.renderParticles({ surface: s });          // FUN_00589850(surf)
  }
}

// The image loader's result: { width, height, data } with 4 bytes per pixel, top row first.
// null when the file is not in the baked set (see the header).
async function loadImage(demo, p) {
  let bytes;
  try { bytes = await demo.bytes(p); } catch { return null; }
  return decodePNG(bytes);
}

// PNG, 8-bit RGBA, non-interlaced: inflate the IDAT stream, undo the row filters.
async function decodePNG(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let o = 8; let w = 0; let h = 0; const idat = [];
  while (o < buf.length) {
    const len = dv.getUint32(o); const type = String.fromCharCode(...buf.subarray(o + 4, o + 8));
    const d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') {
      w = dv.getUint32(o + 8); h = dv.getUint32(o + 12);
      if (d[8] !== 8 || d[9] !== 6 || d[12] !== 0) throw new Error('decodePNG: only 8-bit RGBA non-interlaced');
    }
    if (type === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  const z = new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'));
  const raw = new Uint8Array(await new Response(z).arrayBuffer());
  const stride = 4 * w; const out = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)]; const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const A = x >= 4 ? out[y * stride + x - 4] : 0; const B = y > 0 ? out[(y - 1) * stride + x] : 0;
      const C = x >= 4 && y > 0 ? out[(y - 1) * stride + x - 4] : 0;
      let v = line[x];
      if (ft === 1) v += A; else if (ft === 2) v += B; else if (ft === 3) v += (A + B) >> 1;
      else if (ft === 4) { const pp = A + B - C; const pa = Math.abs(pp - A); const pb = Math.abs(pp - B); const pc = Math.abs(pp - C); v += pa <= pb && pa <= pc ? A : pb <= pc ? B : C; }
      out[y * stride + x] = v & 255;
    }
  }
  return { width: w, height: h, data: out };
}
