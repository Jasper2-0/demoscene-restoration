import { Mat4 } from '../shared/mathlib.js';

const EMIT_INTERVAL = Math.fround(0.004000000189989805);
const ATTRACTOR_STRENGTH = -50000;
const LINE_ALPHA = Math.fround(0.16099999845027924);

// DAT_0043e908: seven keys, each followed by the five values consumed by
// 0x406ed0 as T(x,y,z), Rx, Ry and the final camera-Z translation.
export const ENERGIA_MODE2_CAMERA_KEYS = Object.freeze([
  [0, 0, 0, 0, 7.000000953674316, 55, 120],
  [5, -49.72534942626953, 0, 128.64120483398438,
    -52.33333206176758, 82.33332824707031, 120],
  [10, 12.296725273132324, 0, 145.8953857421875,
    62.66667175292969, 17.666662216186523, 120],
  [15, 12.296725273132324, 0, 145.8953857421875,
    40.66667175292969, -88.00000762939453, 120],
  [20, 12.296725273132324, 0, 145.8953857421875,
    -36.999996185302734, -6.333339214324951, 120],
  [25, -1.6963249444961548, 0, 8.894671440124512,
    15.333338737487793, -11.666671752929688, 120],
  [30, -87.41706085205078, 0, -455.7027282714844,
    15.333338737487793, -11.666671752929688, 120],
]);

function prepareCameraKeys() {
  const keys = ENERGIA_MODE2_CAMERA_KEYS.map((key) => ({
    time: key[0],
    values: key.slice(1),
    tangent7: Array(6).fill(0),
    tangent13: Array(6).fill(0),
  }));
  const duration = keys.at(-1).time;
  const setTangents = (previous, current, next) => {
    let previousTime = previous.time;
    let currentTime = current.time;
    let nextTime = next.time;
    if (previousTime <= currentTime) {
      if (nextTime < currentTime) nextTime += duration;
    } else {
      currentTime += duration;
      nextTime += duration;
    }
    const previousWeight = (currentTime - previousTime) / (nextTime - previousTime);
    const nextWeight = (nextTime - currentTime) / (nextTime - previousTime);
    // 0x404060 first writes T/C/B=.25 to every key. 0x403f30 then fills
    // the two six-float tangent blocks at offsets 7 and 13.
    const tension = 0.25;
    const continuity = 0.25;
    const bias = 0.25;
    for (let channel = 0; channel < 6; channel++) {
      const into = current.values[channel] - previous.values[channel];
      const out = next.values[channel] - current.values[channel];
      current.tangent7[channel] = Math.fround((
        into * (1 + bias) * (1 - tension) * (1 - continuity)
        + out * (1 - bias) * (1 - tension) * (1 + continuity)
      ) * previousWeight);
      current.tangent13[channel] = Math.fround((
        into * (1 + continuity) * (1 + bias) * (1 - tension)
        + out * (1 - bias) * (1 - tension) * (1 - continuity)
      ) * nextWeight);
    }
  };
  for (let index = 1; index < keys.length - 1; index++) {
    setTangents(keys[index - 1], keys[index], keys[index + 1]);
  }
  setTangents(keys.at(-2), keys[0], keys[1]);
  setTangents(keys.at(-2), keys.at(-1), keys[1]);
  return keys;
}

const PREPARED_CAMERA_KEYS = prepareCameraKeys();

export function energiaMode2Camera(localSeconds) {
  // Interpolation mode 1 at 0x403d80 wraps over lastTime-firstTime+1.
  const firstTime = PREPARED_CAMERA_KEYS[0].time;
  const period = PREPARED_CAMERA_KEYS.at(-1).time - firstTime + 1;
  const seconds = ((Math.max(0, localSeconds) - firstTime) % period + period) % period + firstTime;
  let index = PREPARED_CAMERA_KEYS.length - 2;
  for (let key = 0; key < PREPARED_CAMERA_KEYS.length - 1; key++) {
    if (seconds <= PREPARED_CAMERA_KEYS[key + 1].time) {
      index = key;
      break;
    }
  }
  const left = PREPARED_CAMERA_KEYS[index];
  const right = PREPARED_CAMERA_KEYS[index + 1];
  const amount = Math.max(0, Math.min(1,
    (seconds - left.time) / (right.time - left.time)));
  const amount2 = amount * amount;
  const amount3 = amount2 * amount;
  const h00 = 2 * amount3 - 3 * amount2 + 1;
  const h10 = amount3 - 2 * amount2 + amount;
  const h01 = 3 * amount2 - 2 * amount3;
  const h11 = amount3 - amount2;
  const values = left.values.map((value, channel) => Math.fround(
    h10 * left.tangent13[channel]
    + h00 * value
    + h01 * right.values[channel]
    + h11 * right.tangent7[channel],
  ));
  return {
    translation: values.slice(0, 3),
    rotation: values.slice(3, 5),
    distance: values[5],
  };
}

// ---------------------------------------------------------------------------------------------
// The particle system, transcribed from the executable. Object layouts:
//   system 0x4071e0: [+0] fixed-step flag (1), [+4] step 0x3d2aaaab = 1/24 s, [+0x20] start clock, [+0x24]
//     local time, [+0x28] particle list (head; new particles appended at the tail).
//   particle: p[0..2], v[3..5], mass[6], force[7..9], life[10], flags[11] (bit 1 alive source,
//     bit 2 does not age).
//   operators, in list order (0x408400): bounds 1000 (c84), attractor (c7c: centre 50,50,50,
//     strength −50000), centre pull (c80: 0,0,0 · speed), emitters c90 (mass 1), c94 (mass 2).
// ---------------------------------------------------------------------------------------------
const f32 = Math.fround;
const PI32 = f32(Math.PI);                     // [0x556c98] (0x408350)
const MAX_STEP = new Float32Array(new Uint32Array([0x3d2aaaab]).buffer)[0];   // 1/24 (NOT 1/12)
const BOUND = 1000;                            // 0x447a0000
const LIFETIME = 5;                            // [0x437410]

class Mode2Simulation {
  constructor() { this.reset(); }

  reset() {
    this.time = 0;            // [+0x24]
    this.start = 0;           // [+0x20]
    this.list = [];
    this.center = [50, 50, 50];
    this.emitters = [1, 2].map((mass) => ({
      create: true, recreate: true, source: null, mass,
      position: [10, 10, 10], velocity: [-10, 0, 0], interval: EMIT_INTERVAL,
    }));
    this.calls = [];          // the call clocks already applied
  }

  // vtable +8, 0x408720(t, t)
  init(t0) {
    this.reset();
    this.start = t0;
    for (const e of this.emitters) this.createSource(e);
    this.bounds();
    for (const e of this.emitters) this.emit(e, 0, 0);
    this.forces();
  }

  // emitter +4, 0x407b40
  createSource(e) {
    if (!e.create) return;
    const p = { p: e.position.slice(), v: e.velocity.slice(), mass: e.mass,
      f: [0, 0, 0], life: 0, flags: 2 | 1 };
    this.list.push(p);
    e.source = p;
    e.create = false;
  }

  // bounds +0xc, 0x4076d0
  bounds() {
    this.list = this.list.filter((p) => {
      const keep = !(p.p[0] > BOUND || p.p[1] > BOUND || p.p[2] > BOUND
        || p.p[0] < -BOUND || p.p[1] < -BOUND || p.p[2] < -BOUND);
      if (!keep) p.flags = 0;
      return keep;
    });
  }

  // emitter +8, 0x407be0(system, from, to); callback 0x408680(to, emittedAt)
  emit(e, from, to) {
    let at = f32(from + (from % e.interval));   // _CIfmod(from, interval) + from
    if (e.create) return;
    if (!(e.source.flags & 1)) { if (e.recreate) e.create = true; return; }
    // 0x407c26 compares the stored start; 0x407c87 FST-stores the sum but compares the
    // UNROUNDED ST0 (s57 at 67 s: a float-rounded compare emits one particle too many)
    let compare = at;
    while (compare <= to) {
      const angle = PI32 * at * 8;             // 0x4086a8, extended
      const angle32 = f32(angle);              // FST [0x556c9c]
      const sine = f32(Math.sin(angle));       // FSIN of the unrounded ST0
      const cosine = f32(Math.cos(angle32));   // FCOS of the stored float
      this.list.push({
        p: e.source.p.slice(),
        v: [f32(-50 * cosine - 0 * sine), 0, f32(-50 * sine + 0 * cosine)],
        mass: 1, f: [0, 0, 0], life: f32(LIFETIME - (to - at)), flags: 0,
      });
      compare = at + e.interval;
      at = f32(compare);
    }
  }

  // +0x10 after the force clear: attractor 0x4077d0, then centre pull 0x407840. Transcribed
  // from the x87 code: differences and quotients stay in registers (53-bit precision control,
  // so doubles), only what the code FSTs to a float local is rounded (dz, k, speed).
  forces() {
    const c = this.center;
    for (const p of this.list) p.f = [0, 0, 0];
    for (const p of this.list) {
      const dx = p.p[0] - c[0], dy = p.p[1] - c[1], dz = p.p[2] - c[2], dzr = f32(dz);
      const k = ATTRACTOR_STRENGTH / ((dz * dzr + dy * dy) + dx * dx), kr = f32(k);
      p.f[0] = f32(k * dx + p.f[0]);
      p.f[1] = f32(kr * dy + p.f[1]);
      p.f[2] = f32(kr * dzr + p.f[2]);
    }
    for (const p of this.list) {
      let dx = 0 - p.p[0], dy = 0 - p.p[1];
      const dz = 0 - p.p[2];
      let dzr = f32(dz);
      const distance = Math.sqrt((dz * dzr + dy * dy) + dx * dx);
      if (!(distance <= 0.0010000000474974513)) {
        const inv = 1 / distance;
        dx *= inv; dy *= inv; dzr = f32(inv * dzr);
      }
      const v = p.v;
      const speed = f32(Math.sqrt((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2]) * 1);
      p.f[0] = f32(speed * dx + p.f[0]);
      p.f[1] = f32(speed * dy + p.f[1]);
      p.f[2] = f32(speed * dzr + p.f[2]);
    }
  }

  // 0x407490(system, target)
  step(target) {
    do {
      const before = this.time;
      // 0x4074ab: the sum stays in ST0 for the compare and the remainder; only [+0x24] is a float
      const next = MAX_STEP + this.time;
      let dt;
      if (next <= target) { this.time = f32(next); dt = MAX_STEP; }
      else { this.time = target; dt = f32(MAX_STEP - (next - target)); }
      const elapsed = f32(this.time - before);   // FSTP [ESP+0x18]
      this.list = this.list.filter((p) => {
        if (p.flags & 2) return true;
        if (p.life < 0) { p.flags = 0; return false; }
        p.life = f32(p.life - elapsed);
        return true;
      });
      for (const e of this.emitters) this.createSource(e);
      this.bounds();
      for (const p of this.list) {
        const inv = 1 / p.mass;   // FLD 1.0; FDIV mass — kept in ST0
        for (let i = 0; i < 3; i++) p.p[i] = f32(dt * p.v[i] + p.p[i]);
        for (let i = 0; i < 3; i++) p.v[i] = f32(inv * p.f[i] * dt + p.v[i]);
      }
      for (const e of this.emitters) this.emit(e, before, this.time);
      this.forces();
    } while (this.time < target);
  }

  // vtable +0xc, 0x408740(t): rotate the attractor, then step to t − start
  update(t) {
    const angle = PI32 * 10 * 0.005555555555555556;
    const sine = f32(Math.sin(angle)), cosine = Math.cos(angle);
    const x = this.center[0];
    this.center[0] = f32(cosine * x - sine * this.center[2]);
    this.center[2] = f32(sine * x + cosine * this.center[2]);
    this.step(f32(t - this.start));
  }

  /** Bring the system to the end of `calls` (each {t}); reuse the state when it is a prefix. */
  replay(calls) {
    const done = this.calls;
    const prefix = done.length <= calls.length && done.length > 0
      && done.every((c, i) => c === calls[i].t);
    if (!prefix) { this.init(calls[0].t); this.calls = []; }
    for (let i = this.calls.length; i < calls.length; i++) {
      this.update(calls[i].t);
      this.calls.push(calls[i].t);
    }
  }
}

/** State after the given call sequence (tests, tooling). */
export function energiaMode2State(calls) {
  const simulation = new Mode2Simulation();
  simulation.replay(calls);
  const last = calls.at(-1);
  return {
    start: simulation.start,
    localSeconds: simulation.time,
    camera: energiaMode2Camera(f32(last.previous - simulation.start)),
    center: simulation.center.slice(),
    particles: simulation.list,
  };
}
function transformClip(matrix, position) {
  const m = matrix.m;
  const [x, y, z] = position;
  return [
    x * m[0] + y * m[4] + z * m[8] + m[12],
    x * m[1] + y * m[5] + z * m[9] + m[13],
    x * m[2] + y * m[6] + z * m[10] + m[14],
    x * m[3] + y * m[7] + z * m[11] + m[15],
  ];
}

function lerpArray(left, right, amount) {
  return left.map((value, index) => value + (right[index] - value) * amount);
}

function clipHomogeneousLine(left, right) {
  // The fixed-function line would be clipped against all six clip planes
  // after projection. Clipping here prevents a line that crosses the camera
  // or screen boundary from producing an enormous fallback quad.
  const planeValues = (point) => [
    point[3] + point[0], point[3] - point[0],
    point[3] + point[1], point[3] - point[1],
    point[3] + point[2], point[3] - point[2],
  ];
  const leftPlanes = planeValues(left.clip);
  const rightPlanes = planeValues(right.clip);
  let start = 0;
  let end = 1;
  for (let plane = 0; plane < leftPlanes.length; plane++) {
    const a = leftPlanes[plane];
    const b = rightPlanes[plane];
    if (a < 0 && b < 0) return null;
    if (a < 0 || b < 0) {
      const amount = a / (a - b);
      if (a < 0) start = Math.max(start, amount);
      else end = Math.min(end, amount);
    }
  }
  if (start > end) return null;
  return [
    start === 0 ? left : {
      clip: lerpArray(left.clip, right.clip, start),
      color: lerpArray(left.color, right.color, start),
    },
    end === 1 ? right : {
      clip: lerpArray(left.clip, right.clip, end),
      color: lerpArray(left.color, right.color, end),
    },
  ];
}

/**
 * Expand native GL_LINES into pixel-width quads. WebGL implementations are
 * allowed to expose only width 1, while Energia asks for widths 1, 4 and 12.
 */
export function buildEnergiaMode2LineQuads(
  values, modelView, projection, lineWidth, viewportWidth, viewportHeight,
) {
  if (!(lineWidth > 0) || !(viewportWidth > 0) || !(viewportHeight > 0)) return [];
  const transform = projection.clone().mult(modelView);
  const vertices = [];
  for (let index = 0; index + 1 < values.length; index += 2) {
    const clipped = clipHomogeneousLine(
      { clip: transformClip(transform, values[index].position), color: values[index].color },
      { clip: transformClip(transform, values[index + 1].position), color: values[index + 1].color },
    );
    if (!clipped) continue;
    const endpoints = clipped.map(({ clip, color }) => ({
      position: [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]],
      color,
    }));
    const dxPixels = (endpoints[1].position[0] - endpoints[0].position[0]) * viewportWidth * 0.5;
    const dyPixels = (endpoints[1].position[1] - endpoints[0].position[1]) * viewportHeight * 0.5;
    const lengthPixels = Math.hypot(dxPixels, dyPixels);
    if (!(lengthPixels > 1e-7)) continue;
    const offsetX = -dyPixels / lengthPixels * lineWidth / viewportWidth;
    const offsetY = dxPixels / lengthPixels * lineWidth / viewportHeight;
    const vertex = (endpoint, side) => ({
      position: [
        endpoint.position[0] + offsetX * side,
        endpoint.position[1] + offsetY * side,
        endpoint.position[2],
      ],
      color: endpoint.color,
    });
    vertices.push(
      vertex(endpoints[0], 1), vertex(endpoints[0], -1),
      vertex(endpoints[1], -1), vertex(endpoints[1], 1),
    );
  }
  return vertices;
}

/** Energia compositor mode 2 (0x406dc0 / 0x406ed0 / vtable 0x4372ec: 0x408400–0x4087a0). */
export class EnergiaMode2ParticleEffect {
  constructor(mgl) {
    this.mgl = mgl;
    this.simulation = new Mode2Simulation();
  }

  /** `calls`: this mode's call sequence so far, [{t, previous}] (integrating-clock.js). */
  render(calls) {
    if (!calls?.length) return;
    this.simulation.replay(calls);
    const { t: _t, previous } = calls.at(-1);
    // 0x406ed0: camera at [0x556c20] − [0x556c04], the PREVIOUS call's clock
    const camera = energiaMode2Camera(f32(previous - this.simulation.start));
    const { mgl } = this;
    const aspect = mgl.gl.drawingBufferWidth / mgl.gl.drawingBufferHeight;
    // 0x406f61 glFrustum, 0x406f7c glScaled(1, 1, −1) on the PROJECTION
    const projection = new Mat4().frustum(-aspect, aspect, -1, 1, 1, 2000).scale(1, 1, -1);
    const modelView = new Mat4()
      .translate(0, 0, camera.distance)
      .rotate(camera.rotation[0], 1, 0, 0)
      .rotate(camera.rotation[1], 0, 1, 0)
      .translate(...camera.translation);
    mgl.matrixMode(mgl.PROJECTION);
    mgl.loadMatrix(projection);
    mgl.matrixMode(mgl.MODELVIEW);
    mgl.loadMatrix(modelView);

    mgl.activeTexture(1);
    mgl.enableTexture(false);
    mgl.activeTexture(0);
    mgl.enableTexture(false);
    mgl.enableLighting(false);
    mgl.enableFog(false);
    mgl.enableDepthTest(false);
    mgl.enableCullFace(false);
    mgl.enableBlend(true);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    // 0x4087a0: three GL_LINES passes at widths 1, 4, 12 over the list, consecutive particles
    // paired. Life ≥ 1 → (0.8, 0.8, 0.8, 0.161); else (0.8, 0.28, 0.18, life · 0.161).
    const previousWide = mgl.emulateWideLines;
    mgl.emulateWideLines = true;
    for (const width of [1, 4, 12]) {
      mgl.lineWidth(width);
      mgl.begin(mgl.LINES);
      for (const p of this.simulation.list) {
        if (p.life >= 1) mgl.color4(0.8, 0.8, 0.8, LINE_ALPHA);
        else mgl.color4(0.8, 0.28, 0.18, f32(p.life * LINE_ALPHA));
        mgl.vertex3(p.p[0], p.p[1], p.p[2]);
      }
      mgl.end();
    }
    mgl.lineWidth(1);
    mgl.emulateWideLines = previousWide;
  }
}
