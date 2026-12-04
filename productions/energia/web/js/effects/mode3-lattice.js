import { Mat4 } from '../shared/mathlib.js';
import { f32, mode3System } from './particle-system.js';

// DAT_0043eb78: ten keys followed by the tangent storage prepared by
// 0x404060. As in modes 2 and 4, the six animated values are T(x,y,z),
// Rx, Ry and the final camera-Z translation.
// [0x43eb78] rows stride 22
export const ENERGIA_MODE3_CAMERA_KEYS = Object.freeze([
  [0, -176.74708557128906, 0, 306.0207214355469,
    7.666667938232422, -108, 120],
  [4, -134.46255493164062, 0, 300.5519714355469,
    -7.999999046325684, -33.33333206176758, 120],
  [9, -55.99953842163086, 0, 188.7382049560547,
    23.000001907348633, -30.333332061767578, 120],
  [14, -55.19029235839844, 0, 209.4061737060547,
    2.666670083999634, 41.333335876464844, 120],
  [18, -10.467637062072754, 0, 118.83209991455078,
    -66.33332824707031, 25.333335876464844, 120],
  [21, -67.6434555053711, 0, 16.953935623168945,
    2.0000081062316895, 43.333335876464844, 120],
  [25, 40.6798095703125, 0, -75.04911041259766,
    -46.99999237060547, 248.3333282470703, 120],
  [27, 179.21572875976562, 0, 98.37882995605469,
    28.666677474975586, 311, 120],
  [31, 179.21572875976562, 0, 98.37882995605469,
    90, 370, 120],
  [36, 419.1304931640625, 0, 179.78480529785156,
    39.333335876464844, 427.6666564941406, 120],
]);

function prepareCameraKeys(source) {
  const keys = source.map((key) => ({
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
    for (let channel = 0; channel < 6; channel++) {
      const into = current.values[channel] - previous.values[channel];
      const out = next.values[channel] - current.values[channel];
      // Every native camera key is prepared with T=C=B=.25.
      current.tangent7[channel] = Math.fround((
        into * 1.25 * 0.75 * 0.75 + out * 0.75 * 0.75 * 1.25
      ) * previousWeight);
      current.tangent13[channel] = Math.fround((
        into * 1.25 * 1.25 * 0.75 + out * 0.75 * 0.75 * 0.75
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

const PREPARED_CAMERA_KEYS = prepareCameraKeys(ENERGIA_MODE3_CAMERA_KEYS);

export function energiaMode3Camera(localSeconds) {
  const firstTime = PREPARED_CAMERA_KEYS[0].time;
  // Interpolation mode 1 at 0x403d80 wraps over last-first+1.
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
    h10 * left.tangent13[channel] + h00 * value
      + h01 * right.values[channel] + h11 * right.tangent7[channel],
  ));
  return {
    translation: values.slice(0, 3),
    rotation: values.slice(3, 5),
    distance: values[5],
  };
}

const GRID_SIZE = 13;
const HOLE_THRESHOLD = 0.04;   // [0x437488], a DOUBLE compared with the float life (0x408e0a)
const ORANGE = [1, f32(0.3), f32(0.12)];

/** State after the given call sequence ([{t, previous}], integrating-clock.js). */
export function energiaMode3State(calls) {
  const simulation = mode3System().replay(calls);
  const last = calls.at(-1);
  return {
    start: simulation.start,
    localSeconds: simulation.time,
    camera: energiaMode3Camera(f32(last.previous - simulation.start)),
    fields: simulation.operators.slice(2).map(({ center, strength }) => ({ center: center.slice(), strength })),
    grid: simulation.grid,
  };
}

/**
 * The strips 0x408da0 and 0x408f60 submit, over the pointer array [0x556ca4] (`grid`, build
 * order z·169 + y·13 + x), each vertex with the colour or normal current when it is issued.
 *
 * 0x408da0: colour (1, .3, .12, .2), then GL_QUAD_STRIP over each (z, y) row of 13 x — the
 * whole lattice; then colour (1, .3, .12, .25) and GL_TRIANGLE_STRIP over each (z, x) column of
 * 13 y. Before each vertex: life < 0.04 (double) switches to (0, 0, 0, 0) once; life ≥ 0.04 after
 * that switches back to (1, .3, .12, .5). The switch flag runs across strips and is reset only
 * between the two passes.
 *
 * 0x408f60: eleven GL_TRIANGLE_STRIPs over the z = 0 slice, rows y = 1..11: grid[i], grid[i+13],
 * then for x = 1..11 a glNormal3f and grid[i+x], grid[i+x+13]. The first two vertices of each
 * strip carry whatever normal is current. The normal reads the pool record 0x34 bytes BELOW the
 * vertex — 0x4071e0 hands records out from the top of the pool down, so that is the NEXT
 * particle built, grid[j+1] — and grid[j+12]: a = p − grid[j+1] (a.y, a.z stored as floats),
 * b = p − grid[j+12]; n = (a.z·b.y − a.y·b.z, a.x·b.z − a.z·b.x, a.y·b.x − a.x·b.y).
 */
export function energiaMode3Strips(grid) {
  const lattice = [];
  let black = false;
  const vertex = (particle, current) => {
    if (!(particle.life < HOLE_THRESHOLD)) {
      if (black) { current = [...ORANGE, 0.5]; black = false; }
    } else if (!black) { current = [0, 0, 0, 0]; black = true; }
    return current;
  };
  for (const [mode, alpha, index] of [
    ['QUAD_STRIP', f32(0.2), (a, b, k) => a * 169 + b * 13 + k],
    ['TRIANGLE_STRIP', 0.25, (a, b, k) => a * 169 + k * 13 + b],
  ]) {
    let color = [...ORANGE, alpha];
    black = false;
    for (let a = 0; a < GRID_SIZE; a++) {
      for (let b = 0; b < GRID_SIZE; b++) {
        const vertices = [];
        for (let k = 0; k < GRID_SIZE; k++) {
          const particle = grid[index(a, b, k)];
          color = vertex(particle, color);
          vertices.push({ position: particle.p, color });
        }
        lattice.push({ mode, vertices });
      }
    }
  }

  const surface = [];
  for (let y = 1; y <= 11; y++) {
    const row = y * GRID_SIZE;
    const vertices = [{ position: grid[row].p }, { position: grid[row + GRID_SIZE].p }];
    for (let x = 1; x <= 11; x++) {
      const j = row + x;
      const p = grid[j].p, next = grid[j + 1].p, below = grid[j + 12].p;
      const bx = p[0] - below[0], by = p[1] - below[1], bz = p[2] - below[2];
      const ax = p[0] - next[0], ay = f32(p[1] - next[1]), az = f32(p[2] - next[2]);
      const normal = [f32(az * by - ay * bz), f32(ax * bz - az * bx), f32(ay * bx - ax * by)];
      vertices.push({ position: p, normal }, { position: grid[j + GRID_SIZE].p });
    }
    surface.push({ mode: 'TRIANGLE_STRIP', vertices });
  }
  return { lattice, surface };
}

/** Energia compositor mode 3 (0x406dc0 / 0x406ed0 / vtable 0x437300: 0x408bd0–0x4090a0). */
export class EnergiaMode3LatticeEffect {
  constructor(mgl, skymap) {
    this.mgl = mgl;
    this.skymap = skymap;
    this.simulation = mode3System();
  }

  /** `calls`: this mode's call sequence so far, [{t, previous}] (integrating-clock.js). */
  render(calls) {
    if (!calls?.length) return;
    // The first strip's first two vertices carry the normal current on entry (0x408f60 issues
    // none before them). Nothing between one call's 0x408f60 and the next frame's sets a normal,
    // so in a run of consecutive calls it is the previous call's last surface normal, (y 11, x 11):
    // call stream s200 200.2 s / 200.3 s and s183 carry 200.1 s's / 200.2 s's. On the first call
    // of a run the entering effect's leftover is not modelled: beginFrame's (0, 0, 1) stands.
    //
    // The entry normal is CACHED by the call sequence it comes from (its length and last time).
    // Live, the show clock (the <audio> element's currentTime) often reads the same value on two
    // display frames; main.js then hands this the same calls again, and replaying calls.slice(0,
    // −1) — one SHORTER than what the simulation holds — made replay() start over from the mode's
    // first call: 35 ms at 185 s growing to 220 ms by 230 s, every few frames (fps-live.mjs,
    // 2026-12-04). Same value either way; only the re-simulation is gone.
    let entryNormal = null;
    if (calls.length > 1) {
      // keyed on the WHOLE sequence (every t), so two different histories can never share it
      const prior = this.entryCalls, n = calls.length - 1;
      let same = prior !== undefined && prior.length === n;
      for (let i = 0; same && i < n; i++) same = prior[i] === calls[i].t;
      if (!same) {
        this.simulation.replay(calls.slice(0, -1));
        this.entryNormal = energiaMode3Strips(this.simulation.grid).surface.at(-1).vertices.at(-2).normal;
        this.entryCalls = calls.slice(0, -1).map((c) => c.t);
      }
      entryNormal = this.entryNormal;
    }
    this.simulation.replay(calls);
    const { previous } = calls.at(-1);
    // 0x406ed0: camera at [0x556c20] − [0x556c04], the PREVIOUS call's clock
    const camera = energiaMode3Camera(f32(previous - this.simulation.start));
    const { mgl } = this;
    const aspect = mgl.gl.drawingBufferWidth / mgl.gl.drawingBufferHeight;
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
    mgl.depthFunc(mgl.LEQUAL);
    // Mode 3's path does not touch texturing before 0x4090a0; unit 0 is entered disabled
    // (0x410f90 disabled it earlier in the frame, call-stream s200 line 42560) — stated here so
    // the port does not depend on what the previous effect left.
    mgl.activeTexture(0);
    mgl.enableTexture(false);

    // 0x4090a0
    mgl.texGenSphereMap(true);
    mgl.enableCullFace(true);
    mgl.cullFace(mgl.BACK);   // not set by mode 3; GL_BACK is in force (s200 trace)
    mgl.clear({ color: false, depth: true });   // glClear(DEPTH); the depth mask is TRUE here (s200)
    mgl.enableBlend(true);
    mgl.enableDepthTest(false);
    mgl.blendFunc(mgl.SRC_ALPHA, mgl.ONE);
    mgl.lineWidth(1);
    mgl.enableLighting(false);
    mgl.enableFog(false);

    const { lattice, surface } = energiaMode3Strips(this.simulation.grid);
    // 0x408da0's caller sets glShadeModel(GL_FLAT) and nothing resets it until the next frame's
    // 0x410f90 (call stream s200 call 48008): the lattice, the skymap and the boxes are flat.
    mgl.shadeModel(mgl.FLAT);
    for (const strip of lattice) {
      mgl.begin(mgl[strip.mode]);
      for (const v of strip.vertices) { mgl.color4(...v.color); mgl.vertex3(...v.position); }
      mgl.end();
    }

    // 0x408f60
    mgl.color4(1, 1, 1, f32(0.9));
    mgl.enableNormalize(true);
    mgl.enableTexture(true);
    mgl.bindTexture(this.skymap);
    mgl.texEnv({ mode: 'modulate' });
    if (entryNormal) mgl.normal3(...entryNormal);
    for (const strip of surface) {
      mgl.begin(mgl.TRIANGLE_STRIP);
      for (const v of strip.vertices) {
        if (v.normal) mgl.normal3(...v.normal);
        mgl.vertex3(...v.position);
      }
      mgl.end();
    }
    mgl.enableTexture(false);
    mgl.enableNormalize(false);
    mgl.texGenSphereMap(false);
  }
}
