// particles.js — Noir3D::ParticleSystem (work/re/specs/particles.md).
//
// Layout and setters: §1.2–1.3. Construction (geometry, constant index and texcoord
// streams, material "Particle"): §2. Per-frame update FUN_005b5f40: §3.2–3.3. Emission
// FUN_005b5b90 and its eight rand() draws: §4. Vertex build: §5.1; vertex format: §5.2
// (OBSERVED declaration of the recorded draw).
//
// Arithmetic is float32 per operation, in the listing's order (PORT_GUIDE "Arithmetic").
// `pow` is the CRT's double pow; Math.pow is used and rounded to float32 — not proven
// bit-identical (§9 item 1).
//
// NOT PORTED (no recording exercises them and nothing in the port creates them): magnets
// (§3.4), collision planes (§3.5), cull planes (§3.6). The lists exist only in the
// original's scene-file loader path; this port never fills them, so their loops are
// empty here. If a scene ever defines one, port §3.4–3.6 first.
import { Node } from './scene.js';
import { v3, TWO_PI } from './math.js';
import { Surface } from './mesh.js';
import { Material } from './material.js';
import { rand } from '../crt.js';

const f = Math.fround;
const minf = (a, b) => (a < b ? a : b);          // FUN_00547190: returns a iff a < b

const MAX_DRAWN = 15000;                          // 0x3a98 (§5.1, the cap; §2 step 4)
const STRIDE0 = 8;                                // stream 0: TEXCOORD0 float2
const STRIDE1 = 24;                               // stream 1: POSITION, COLOR0, BLENDWEIGHT0, BLENDINDICES0

// the recorded declaration of the particle draw (§5.2, OBSERVED in f5/f25/f33/g5)
export const DECL_PARTICLE = [
  { stream: 0, offset: 0, type: 1, usage: 5, usageIndex: 0 },    // TEXCOORD0 float2 (corner uv)
  { stream: 1, offset: 0, type: 2, usage: 0, usageIndex: 0 },    // POSITION float3
  { stream: 1, offset: 12, type: 4, usage: 10, usageIndex: 0 },  // COLOR0 D3DCOLOR
  { stream: 1, offset: 16, type: 0, usage: 1, usageIndex: 0 },   // BLENDWEIGHT0 float1 = size
  { stream: 1, offset: 20, type: 0, usage: 2, usageIndex: 0 },   // BLENDINDICES0 float1 = angle
];

// FUN_0053c050 — ((b − a) · (rand() / 32767.0)) + a, every op rounded to float32
export const randRange = (a, b) => { const q = f(rand() / 32767); return f(f(f(b - a) * q) + a); };

class Particle {                                  // 0x28 bytes, default ctor FUN_005b6ad0
  constructor() {
    this.position = [0, 0, 0];                    // +0x00
    this.velocity = [0, 0, 0];                    // +0x0c
    this.energy = 0;                              // +0x18
    this.size = 0;                                // +0x1c
    this.angle = 0;                               // +0x20
    this.angularSpeed = 0;                        // +0x24 (not initialised by the original's ctor; always set by emit)
  }
}

// EVIDENCE: wunderbar.engine [PROVEN]
export class ParticleSystem extends Node {
  constructor(name) {
    super(name, 'particleSystem');
    this.emitter = v3();                          // +0x194 emitter "Position" (node-local)
    this.windVelocity = v3();                     // +0x1a0
    this.color = [1, 1, 0, 1];                    // +0x1ac
    this.fadeColor = [0, 0, 0, 1];                // +0x1bc
    this.speed = 100; this.speedVariance = 20;    // +0x1cc, +0x1d0
    this.angularVariance = 0.25;                  // +0x1d4
    this.emissionRate = 1;                        // +0x1d8
    this.size = f(0.2); this.sizeVariance = f(0.1);
    this.energy = 1; this.energyVariance = 0.5;
    this.weightVariance = 0.25;
    this.friction = f(0.7);
    this.lastUpdate = 0;                          // +0x1f4: −1.0 then 0.0 at the end of the ctor (§2 step 8)
    this.angularSpeed = 0; this.angularSpeedVariance = 2;
    this.gravity = f(10.8);
    this.live = [];                               // +0x144, emission order
    this.dead = [];                               // +0x154 (object reuse only; order not observable)
    this.allocate(5000);                          // FUN_005b4470(5000), "Allocating 5000 particles"

    // geometry "ParticleSystem_<name>" (§2 steps 2–6): constant indices and texcoords,
    // the per-frame stream rebuilt by update()
    const s = this.surface = new Surface(`ParticleSystem_${name}`, DECL_PARTICLE, STRIDE0, 4 * MAX_DRAWN, 2 * MAX_DRAWN);
    for (let i = 0; i < MAX_DRAWN; i++) s.indices.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], 6 * i);
    this.uv = new Float32Array(8 * MAX_DRAWN);
    for (let i = 0; i < MAX_DRAWN; i++) this.uv.set([0, 0, 1, 0, 1, 1, 0, 1], 8 * i);
    this.stream1 = new ArrayBuffer(4 * MAX_DRAWN * STRIDE1);
    this.f1 = new Float32Array(this.stream1);
    this.u1 = new Uint32Array(this.stream1);
    s.drawCount = 0; s.drawVertices = 0;
    // material from shader program "Particle", stage 0 = particle01.jpg (§2 step 7)
    const m = this.material = new Material(`ParticleSystem_${name}`);
    m.shaderName = 'Particle';
    m.layers[0].textureName = 'particle01.jpg';
    s.material = m;
  }

  allocate(n) { for (let i = 0; i < n; i++) this.dead.push(new Particle()); }

  setEmitterPosition(v) { this.emitter = v.map(f); }           // 5b4810
  setWindVelocity(v) { this.windVelocity = v.map(f); }         // 5b4b10
  setColor(c) { this.color = c.map(f); }                       // 5b4c20
  setFadeColor(c) { this.fadeColor = c.map(f); }               // 5b4c70
  setSpeed(x) { this.speed = f(x); }                           // 5b4860
  setSpeedVariance(x) { this.speedVariance = f(x); }           // 5b4880
  setAngularVariance(x) { this.angularVariance = f(x); }       // 5b4960
  setEmissionRate(x) { this.emissionRate = f(x); }             // 5b4b60
  setSize(x) { this.size = f(x); this.sizeVariance = minf(this.size, this.sizeVariance); }   // 5b49e0
  setSizeVariance(x) { this.sizeVariance = minf(this.size, f(x)); }                         // 5b4a20
  setEnergy(x) { this.energy = f(x); }                         // 5b4a90
  setEnergyVariance(x) { this.energyVariance = f(x); }         // 5b4ab0
  setWeightVariance(x) { this.weightVariance = f(x); }         // 5b49a0
  setFriction(x) { this.friction = f(x); }                     // 5b4be0
  setAngularSpeed(x) { this.angularSpeed = f(x); }             // 5b48e0
  setAngularSpeedVariance(x) { this.angularSpeedVariance = f(x); }   // 5b4920
  setGravity(x) { this.gravity = f(x); }                       // 5b4ba0
  setTexture(name) { this.material.layers[0].textureName = name; }   // 5b4650 (stage 0)

  // FUN_005b5b90 — one particle; exactly 8 rand() draws in this order (§4.2)
  emit() {
    if (this.dead.length === 0) this.allocate(1000);           // 5b5bb7
    const p = this.dead.shift();
    // dir = ((0,0,1)·0.2)·r1 + ((1,0,0)·0.2)·r2 + (0,r3,0)·0.2 — each term per component
    const c02 = f(0.2);
    const r1 = randRange(f(-this.weightVariance), this.weightVariance);
    let x = f(f(0 * c02) * r1); let y = f(f(0 * c02) * r1); let z = f(f(1 * c02) * r1);
    const r2 = randRange(f(-this.angularVariance), this.angularVariance);
    x = f(x + f(f(1 * c02) * r2)); y = f(y + f(f(0 * c02) * r2)); z = f(z + f(f(0 * c02) * r2));
    const r3 = randRange(f(-this.angularVariance), this.angularVariance);
    x = f(x + f(0 * c02)); y = f(y + f(r3 * c02)); z = f(z + f(0 * c02));
    // FUN_0053d030 normalize: len = sqrt((x·x + y·y) + z·z); if len > 0: k = 1/len; c = k·c
    const len = f(Math.sqrt(f(f(f(x * x) + f(y * y)) + f(z * z))));
    if (len > 0) { const k = f(1 / len); x = f(k * x); y = f(k * y); z = f(k * z); }
    const r4 = randRange(this.speed, this.speedVariance);      // (sic) a = Speed, b = SpeedVariance
    p.velocity = [f(x * r4), f(y * r4), f(z * r4)];
    // position = xyz of (Position, 1) · nodeMatrix (§4.3): dot4 of each COLUMN with v
    const M = this.world; const e = this.emitter;
    const col = (j) => f(f(f(f(M[j] * e[0]) + f(M[4 + j] * e[1])) + f(M[8 + j] * e[2])) + f(M[12 + j] * 1));
    p.position = [col(0), col(1), col(2)];
    p.size = randRange(f(this.size - this.sizeVariance), f(this.size + this.sizeVariance));
    p.energy = randRange(f(this.energy - this.energyVariance), f(this.energyVariance + this.energyVariance));   // (sic)
    p.angle = randRange(0, TWO_PI);
    p.angularSpeed = randRange(f(this.angularSpeed - this.angularSpeedVariance), f(this.angularSpeed + this.angularSpeedVariance));
    this.live.push(p);
  }

  // FUN_005b5f40(now) — `now` is the engine timer's float32 seconds (§3.1)
  update(now) {
    now = f(now);
    if (!(this.lastUpdate >= 0)) return;                       // 5b5f55: runs iff lastTime >= 0
    const dt = f(now - this.lastUpdate);
    this.lastUpdate = now;
    const damp = f(Math.pow(f(1 - this.friction), dt));        // 53c890 -> _pow(double, double)
    const newParticles = Math.trunc(f(f(500 * dt) * this.emissionRate));   // _ftol2; no accumulator
    for (let i = 0; i < newParticles; i++) this.emit();

    const wind = this.windVelocity; const g = this.gravity;
    const keep = [];
    for (const p of this.live) {
      // accel = (0,0,0): no magnets in this port (see header)
      if (!(f(p.energy - dt) > 0)) { this.dead.push(p); continue; }   // erase from live, push_back on dead
      keep.push(p);
      p.energy = f(p.energy - dt);
      p.angle = f(f(p.angularSpeed * dt) + p.angle);
      const v = p.velocity; const P = p.position;
      for (let c = 0; c < 3; c++) {
        const t = f(dt * f(0 + wind[c]));                       // dt · (accel + wind)
        v[c] = f(damp * f(v[c] + t));                           // (v + …) · damp
      }
      for (let c = 0; c < 3; c++) v[c] = f(v[c] - f(g * f((c === 1 ? 1 : 0) * dt)));   // v − ((0,1,0)·dt)·Gravity
      for (let c = 0; c < 3; c++) P[c] = f(P[c] + f(dt * v[c]));                         // p + v·dt (new v)
    }
    this.live = keep;
    this.buildVertices();
  }

  // second half of FUN_005b5f40 (§5.1)
  buildVertices() {
    const F = this.f1; const U = this.u1;
    const C = this.color; const D = this.fadeColor;
    let n = 0;
    for (const p of this.live) {
      const t = minf(p.energy, 1);
      const u = f(1 - t);
      const b = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        let c = f(f(C[k] * t) + f(D[k] * u));
        if (c > 1) c = 1;                                        // 58f260
        b[k] = Math.trunc(f(255 * c));                           // 583e70: · 255.0, _ftol2
      }
      const argb = ((b[3] << 24) | (b[0] << 16) | (b[1] << 8) | b[2]) >>> 0;   // 53c230
      for (let v = 4 * n; v < 4 * n + 4; v++) {
        const o = v * (STRIDE1 / 4);
        F[o] = p.position[0]; F[o + 1] = p.position[1]; F[o + 2] = p.position[2];
        U[o + 3] = argb;
        F[o + 4] = p.size; F[o + 5] = p.angle;
      }
      n += 1;
      if (n === MAX_DRAWN) break;
    }
    const s = this.surface;
    s.vertexCount = 4 * n; s.triangleCount = 2 * n;              // 54ea40, 553070
    s.drawVertices = 4 * n; s.drawCount = 2 * n;
    s.vertices = new Uint8Array(this.uv.buffer, 0, 4 * n * STRIDE0);
    s.extraStreams = [[1, new Uint8Array(this.stream1, 0, 4 * n * STRIDE1), STRIDE1]];
    s.dirty = true;                                              // 5ae440(0)
  }
}
