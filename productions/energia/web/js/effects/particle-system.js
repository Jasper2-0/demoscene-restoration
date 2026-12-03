/**
 * Energia's particle system (0x4071e0 / 0x407490), shared by compositor modes 2 and 4, and the
 * operators they install. Transcribed from the x87 code under the CRT's 53-bit precision
 * control: values in registers are doubles; only what the code stores to a float is rounded.
 * Call-stream windows s57/s60 (mode 2) hold every particle position at print precision.
 *
 *   system: [+0] fixed-step flag (1), [+4] step 0x3d2aaaab = 1/24 s, [+0x20] start clock,
 *     [+0x24] local time, [+0x28] particle list (new particles appended at the tail).
 *   particle: p[0..2], v[3..5], mass[6], force[7..9], life[10], flags[11]
 *     (bit 1: a live emitter source, bit 2: does not age).
 *   operator vtable: +4 start, +8 emit, +0xc kill, +0x10 force — each phase runs every
 *     operator in list order, with (from, to) = the step's old and new local time.
 */
export const f32 = Math.fround;
export const PI32 = f32(Math.PI);   // [0x556c98] / [0x556cf4]: FSTP float of 0x42c570([0x4372d0])
const STEP = new Float32Array(new Uint32Array([0x3d2aaaab]).buffer)[0];   // [0x407248] immediate of MOV [ESI+4] at 0x407245: 1/24 s (not 1/12)
const LIFETIME = 5;   // [0x437410] double

export class ParticleSystem {
  constructor(makeOperators, { beforeStep = null } = {}) {
    this.makeOperators = makeOperators;
    this.beforeStep = beforeStep;   // the mode's +0xc work before 0x407380, (system, clock)
    this.reset();
  }

  reset() {
    this.time = 0;
    this.start = 0;
    this.list = [];
    this.operators = this.makeOperators(this);   // mode 3's factory also builds its lattice
    this.calls = [];
  }

  phase(name, from, to) {
    for (const op of this.operators) op[name]?.(this, from, to);
  }

  clearForces() {
    for (const p of this.list) p.f = [0, 0, 0];
  }

  // vtable +8 (0x408720 / 0x409530) with (t, t): the step it might take never runs
  init(t0) {
    this.reset();
    this.start = t0;
    this.time = 0;
    this.phase('start', 0, 0);
    this.phase('kill', 0, 0);
    this.phase('emit', 0, 0);
    this.clearForces();
    this.phase('force', 0, 0);
  }

  // 0x407490(system, target)
  step(target) {
    do {
      const before = this.time;
      // 0x4074ab: the sum stays in ST0 for the compare and the remainder
      const next = STEP + this.time;
      let dt;
      if (next <= target) { this.time = f32(next); dt = STEP; }
      else { this.time = target; dt = f32(STEP - (next - target)); }
      const elapsed = f32(this.time - before);
      this.list = this.list.filter((p) => {
        if (p.flags & 2) return true;
        if (p.life < 0) { p.flags = 0; return false; }
        p.life = f32(p.life - elapsed);
        return true;
      });
      this.phase('start', before, this.time);
      this.phase('kill', before, this.time);
      for (const p of this.list) {
        const inv = 1 / p.mass;   // FLD 1.0; FDIV mass — kept in ST0
        for (let i = 0; i < 3; i++) p.p[i] = f32(dt * p.v[i] + p.p[i]);
        for (let i = 0; i < 3; i++) p.v[i] = f32(inv * p.f[i] * dt + p.v[i]);
      }
      this.phase('emit', before, this.time);
      this.clearForces();
      this.phase('force', before, this.time);
    } while (this.time < target);
  }

  // vtable +0xc: the mode's own work, then 0x407380 → step to f32(t − start)
  update(t) {
    this.beforeStep?.(this, t);
    this.step(f32(t - this.start));
  }

  /** Bring the system to the end of `calls` ([{t}]); reuse the state when they extend it. */
  replay(calls) {
    const done = this.calls;
    const prefix = done.length > 0 && done.length <= calls.length
      && done.every((c, i) => c === calls[i].t);
    if (!prefix) this.init(calls[0].t);
    for (let i = this.calls.length; i < calls.length; i++) {
      this.update(calls[i].t);
      this.calls.push(calls[i].t);
    }
    return this;
  }
}

// ---- operators ---------------------------------------------------------------------------

/** 0x4076d0 (+0xc): kill particles with any |coordinate| > bound (1000). */
export const boundsOperator = (bound = 1000) => ({
  kill(sys) {
    sys.list = sys.list.filter((p) => {
      const out = p.p[0] > bound || p.p[1] > bound || p.p[2] > bound
        || p.p[0] < -bound || p.p[1] < -bound || p.p[2] < -bound;
      if (out) p.flags = 0;
      return !out;
    });
  },
});

/**
 * Emission loop shared by 0x407be0 (mode 2) and 0x407cb0 (mode 4): start at
 * from + _CIfmod(from, interval), stored as a float; the loop FST-stores each sum but compares
 * the UNROUNDED ST0 (s57 at 67 s: a float compare emits one particle too many).
 */
export function emitLoop(from, to, interval, spawn) {
  let at = f32(from + (from % interval));
  let compare = at;
  while (compare <= to) {
    spawn(at);
    compare = at + interval;
    at = f32(compare);
  }
}

/**
 * The emission velocity of 0x408680 / 0x409480: angle = π·at·8 (extended); FSIN of the
 * unrounded angle, FCOS of the stored float; (−50·cos − 0·sin, 0, −50·sin + 0·cos).
 */
export function emissionVelocity(at) {
  const angle = PI32 * at * 8;
  const sine = f32(Math.sin(angle));
  const cosine = f32(Math.cos(f32(angle)));
  return [f32(-50 * cosine - 0 * sine), 0, f32(-50 * sine + 0 * cosine)];
}

export const lifeAtEmission = (to, at) => f32(LIFETIME - (to - at));

// ---- mode 4 (0x409240): bounds 1000 (cd8), gravity (cd0), bounce box (cec), emitter (cf0) ---

/** 0x407ed0 (+0x10): f.y −= g·mass. */
export const gravityOperator = (g) => ({
  force(sys) {
    for (const p of sys.list) p.f[1] = f32(p.f[1] - g * p.mass);
  },
});

// the kick table, read at index 1..10 (index 0 is the 0.001 that precedes it)
// [0x43f180] table
const KICK_TABLE = new Float32Array(
  new Uint32Array([0x3a83126f, 0x404eb852, 0x4083d8f5, 0x4069d639, 0x401d63d7,
    0x40cc1893, 0x40bda1cb, 0x409689a0, 0x410be69b, 0x40898568, 0x3fc98b2f]).buffer);

/**
 * 0x407d50 (+0x10): reflect velocity components at the ±box faces (strict compares), ×0.7.
 * A floor bounce more than 0.25 s ([0x556c48], advanced by every call's to − from) after the
 * last kick adds 120 to v.y and 3·table[++i] to v.x and v.z ([0x556c44], wraps after 9).
 */
export function bounceOperator(box) {
  return {
    clock: 0, index: 0,
    force(sys, from, to) {
      this.clock = f32(to - from + this.clock);
      const neg = f32(-box);
      for (const p of sys.list) {
        const v = p.v;
        if (p.p[1] < neg && v[1] < 0) {
          const bounced = -v[1] * 0.7;
          v[1] = f32(bounced);
          if (this.clock > 0.25) {
            v[1] = f32(bounced + 120);
            this.index++;
            this.clock = 0;
            const kick = KICK_TABLE[this.index] * 3;
            v[2] = f32(v[2] + kick);
            v[0] = f32(v[0] + kick);
            if (this.index > 9) this.index = 0;
          }
        }
        if (p.p[0] < neg && v[0] < 0) v[0] = f32(-v[0] * 0.7);
        if (box < p.p[0] && v[0] > 0) v[0] = f32(-v[0] * 0.7);
        if (p.p[2] < neg && v[2] < 0) v[2] = f32(-v[2] * 0.7);
        if (box < p.p[2] && v[2] > 0) v[2] = f32(-v[2] * 0.7);
      }
    },
  };
}

/**
 * Emitter 0x437490 (+8 0x407cb0): while fewer than 80 particles live (tested ONCE, before the
 * loop), emit every 0.1 s at (0, −50, 0) — 0x409480: mass 10, flags 2 (never ages).
 */
export const ballEmitterOperator = () => ({
  emit(sys, from, to) {
    if (sys.list.length >= 0x50) return;
    emitLoop(from, to, f32(0.1), (at) => sys.list.push({
      p: [0, -50, 0], v: emissionVelocity(at), mass: 10, f: [0, 0, 0],
      life: lifeAtEmission(to, at), flags: 2,
    }));
  },
});

export function mode4System() {
  return new ParticleSystem(() => [
    boundsOperator(1000),
    gravityOperator(150),
    bounceOperator(80),
    ballEmitterOperator(),
  ]);
}

// ---- mode 3 (0x4089f0): bounds 500 (cb8), lattice spring (cb4), fields cac and ca8 ----------
// The lattice particles come from 0x408ca0, run once at load: 13³ pool records, flags 2 (never
// age), mass 1, v 0, appended to the list in build order and also kept, in the same order, in
// the pointer array [0x556ca4] that the spring and the renderer walk. _DAT_00556cb0 (vtable
// 0x4373bc) is constructed but never added to the system.

const LATTICE_SIZE = 13;
const LATTICE_EXTENT = 300;                        // [0x43f230]
const LATTICE_RECIPROCAL = 0.07692307692307693;    // [0x437420] (double 1/13)

/**
 * The lattice coordinates in build order (z outer, y, x inner), as 0x408ca0 and 0x408880 both
 * accumulate them: step = (300 + 300)·(1/13) and the x/y/z sums stay in registers (doubles);
 * only 0x408ca0's stores round. Index = z·169 + y·13 + x.
 */
export function latticeRest() {
  const step = (LATTICE_EXTENT + LATTICE_EXTENT) * LATTICE_RECIPROCAL;
  const rest = [];
  let z = -LATTICE_EXTENT;
  for (let zi = 0; zi < LATTICE_SIZE; zi++, z += step) {
    let y = LATTICE_EXTENT;
    for (let yi = 0; yi < LATTICE_SIZE; yi++, y -= step) {
      let x = -LATTICE_EXTENT;
      for (let xi = 0; xi < LATTICE_SIZE; xi++, x += step) rest.push([x, y, z]);
    }
  }
  return rest;
}
const LATTICE_REST = Object.freeze(latticeRest());

/** 0x408ca0: build the lattice into `sys.list`; `sys.grid` is the pointer array [0x556ca4]. */
function buildLattice(sys) {
  sys.grid = LATTICE_REST.map(([x, y, z]) => {
    const p = { p: [f32(x), f32(y), f32(z)], v: [0, 0, 0], mass: 1, f: [0, 0, 0], life: 0, flags: 2 };
    sys.list.push(p);
    return p;
  });
}

/**
 * 0x408880 (+0x10, vtable 0x43743c): over the POINTER ARRAY (not the list), against the rest
 * coordinates recomputed as 0x408ca0 built them: d = rest − p (dx, dy in registers, dz stored
 * as a float), f = f32((d·100 − v·20) + f) — [0x437240] 100, [0x437220] 20.
 */
export const latticeSpringOperator = () => ({
  force(sys) {
    sys.grid.forEach((p, i) => {
      const [rx, ry, rz] = LATTICE_REST[i];
      const dx = rx - p.p[0], dy = ry - p.p[1], dz = f32(rz - p.p[2]);
      p.f[0] = f32((dx * 100 - p.v[0] * 20) + p.f[0]);
      p.f[1] = f32((dy * 100 - p.v[1] * 20) + p.f[1]);
      p.f[2] = f32((dz * 100 - p.v[2] * 20) + p.f[2]);
    });
  },
});

/**
 * 0x407a80 (+0x10, vtable 0x437428): this = {+4 centre, +0x10 amplitude, +0x1c strength}.
 * d = c − p (dz also stored as a float); dist = √((dz·f32(dz) + dy²) + dx²). Above 0.001f
 * ([0x437378]) the direction is normalised (dx, dy in registers, dz stored); a dist above 800
 * ([0x437370]) becomes 800f. field = dist·0.00125 is stored into the particle's life slot
 * (+0x28, what 0x408da0 tests); m = (1 − field)·strength with the UNROUNDED field;
 * f.x −= m·dx with the unrounded m, f.y and f.z with m stored as a float.
 */
export const radialFieldOperator = (center, amplitude, strength) => ({
  center: center.map(f32), amplitude: amplitude.map(f32), strength: f32(strength),
  force(sys) {
    const [cx, cy, cz] = this.center;
    for (const p of sys.list) {
      let dx = cx - p.p[0], dy = cy - p.p[1];
      const dzRegister = cz - p.p[2];
      let dz = f32(dzRegister);   // FST [esp+8]; FMUL [esp+8]: register × stored
      let distance = Math.sqrt((dzRegister * dz + dy * dy) + dx * dx);
      if (distance > 0.0010000000474974513) {
        const inv = 1 / distance;
        dx *= inv; dy *= inv; dz = f32(inv * dz);
      }
      if (distance > 800) distance = 800;
      const field = distance * 0.00125;
      p.life = f32(field);
      const m = (1 - field) * this.strength, mr = f32(m);
      p.f[0] = f32(p.f[0] - m * dx);
      p.f[1] = f32(p.f[1] - mr * dy);
      p.f[2] = f32(p.f[2] - mr * dz);
    }
  },
});

/**
 * 0x408bf0 (+0xc) before 0x407380: both fields move with the absolute float clock t (each
 * product with a double constant, FSIN/FCOS, × the float amplitude, stored as a float):
 * cac strength = sin(t·1.11)·6000 + 18400; cac centre = (sin(t·1.234), cos(t·0.32456),
 * sin(t·0.874))·amplitude; ca8 centre = (sin(t·1.7), cos(t·0.7), sin(t·0.34))·amplitude.
 */
function moveFields(sys, t) {
  const cac = sys.operators[2], ca8 = sys.operators[3];
  cac.strength = f32(Math.sin(t * 1.11) * 6000 + 18400);
  cac.center = [
    f32(Math.sin(t * 1.234) * cac.amplitude[0]),
    f32(Math.cos(t * 0.32456) * cac.amplitude[1]),
    f32(Math.sin(t * 0.874) * cac.amplitude[2]),
  ];
  ca8.center = [
    f32(Math.sin(t * 1.7) * ca8.amplitude[0]),
    f32(Math.cos(t * 0.7) * ca8.amplitude[1]),
    f32(Math.sin(t * 0.34) * ca8.amplitude[2]),
  ];
}

/** Mode 3's system: 0x4071e0(5000) + 0x408ca0, operators in 0x4089f0's 0x4073a0 order. */
export function mode3System() {
  return new ParticleSystem((sys) => {
    buildLattice(sys);
    return [
      boundsOperator(500),                                        // cb8, 0x4373e4: 0x43fa0000
      latticeSpringOperator(),                                    // cb4, 0x43743c
      radialFieldOperator([200, 200, 200], [200, 200, 200], 18400),   // cac: 0x43480000, 0x468fc000
      radialFieldOperator([-40, -75, 69], [-40, -75, 69], -8400),     // ca8: c2200000 c2960000 428a0000, c6034000
    ];
  }, { beforeStep: moveFields });
}
