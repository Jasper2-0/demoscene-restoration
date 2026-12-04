// ---- EXECUTABLE-HELD CONSTANTS. Every value below carries the VA it was read from; the
// exe-constants gate (work/verify/exe-constants.mjs) holds each against Energia_FIXED.exe's bytes.
//
// Scene-manager entries: each scene constructor stores its own [start, end] as
// MOV [esp+18h], imm32 / MOV [esp+1Ch], imm32 (the VA is the immediate's), and its speed as
// MOV [esi+0Ch], imm32 (0x40db55, 0x40dc84, 0x40ddb7, 0x40dee2 — the VA here is the imm32).
const KURWA2_START = 56;     // [0x40db30]
const KURWA2_END = 82;       // [0x40db3c]
const KURWA2_SPEED = 0.86;   // [0x40db58]
const KURWA_START = 82;      // [0x40dc5f]
const KURWA_END = 122;       // [0x40dc6b]
const KURWA_SPEED = 0.56;    // [0x40dc87]
const SCENE6_START = 136;    // [0x40dd92]
const SCENE6_END = 157;      // [0x40dd9e]
const SCENE6_SPEED = 0.956;  // [0x40ddba]
const FREAK_START = 56;      // [0x40debd]
const FREAK_END = 82;        // [0x40dec9]
const FREAK_SPEED = 2.2;     // [0x40dee5]

// Master frame 0x40eb50: every phase switch is an FCOMP (or, for a local origin, an FSUB)
// against one of these globals — all 31 operands of the function were listed by VA on
// 2026-12-04 and every one lands here or on 0 / 12 below.
const T0 = 0;          // [0x4371b8]
const T6 = 6;          // [0x43761c]   FSUB: the opening dots' local origin
const T12 = 12;        // [0x4375d0]
const T19 = 19;        // [0x437630]
const T31_5 = 31.5;    // [0x437628] double
const T44 = 44;        // [0x437624]
const T56 = 56;        // [0x437640]
const T82 = 82;        // [0x437620]
const T122 = 122;      // [0x437614]
const T132 = 132;      // [0x437610]
const T136 = 136;      // [0x437618]
const T156 = 156;      // [0x43760c]   also FSUB: the overlay's local origin
const T157 = 157;      // [0x43763c]
const T182 = 182;      // [0x437608]   also FSUB: mode 3's local origin
const T233 = 233;      // [0x437638]
const T290 = 290;      // [0x437634]
// 0x40f070's phase origin is an ARGUMENT: the master frame pushes it as an immediate per call
// (PUSH imm32; the VA is the imm32's), distinct from the T122 global for the second call.
const OPENING_CYLINDER_PHASE = 4;  // [0x40ed1e]
const SC2_CYLINDER_PHASE = 122;    // [0x40edd5]
/** The late section's start (0x40f570 and the D5_2 cut), for main.js. */
export const ENERGIA_LATE_START = T233;

// Scene frame (energiaSceneFrame below).
const SCENE_FPS = 30;          // [0x437278]
const SCENE_SPEED_SCALE = 0.3; // [0x437238] double
const SCENE6_RATE = 0.033;     // [0x4375f8] double
const SCENE6_BASE = 8.4;       // [0x4375f0] double
const MATERIAL_SCROLL = 0.2;   // [0x4375e8] double

/** Compiled Energia EXP-manager entries recovered from Energia_FIXED.exe. */
export const ENERGIA_SCENE_CLIPS = Object.freeze([
  // speed: the instance's [+0xc], stored by its constructor (0x40db55, 0x40dc84, 0x40ddb7,
  // 0x40dee2). scene6's vtable entry 0x40d650 does not read it.
  { id: 'kurwa2_scene', start: KURWA2_START, end: KURWA2_END, layer: 10,
    data: { scene: 'kurwa2_.exp', vtable: '0x43765c', speed: Math.fround(KURWA2_SPEED) } },
  { id: 'kurwa_scene', start: KURWA_START, end: KURWA_END, layer: 10,
    data: { scene: 'kurwa.exp', vtable: '0x43765c', speed: Math.fround(KURWA_SPEED) } },
  { id: 'scene6_scene', start: SCENE6_START, end: SCENE6_END, layer: 10,
    data: { scene: 'scene6.EXP', vtable: '0x437658', speed: Math.fround(SCENE6_SPEED) } },
  { id: 'freak_scene', start: FREAK_START, end: FREAK_END, layer: 11,
    data: { scene: 'freak.exp', vtable: '0x43765c', speed: Math.fround(FREAK_SPEED) } },
].map((clip) => Object.freeze({
  ...clip,
  // Manager 0x4031a0 accepts start <= t <= end.
  inclusiveStart: true,
  inclusiveEnd: true,
})));

/**
 * Independently overlapping frame-function gates. These are intentionally not
 * flattened into cuts: the executable runs several of them in the same frame.
 */
export const ENERGIA_PHASE_CLIPS = Object.freeze([
  { id: 'early_renderer_411e10_410470', start: T0, end: T56, layer: 0 },
  { id: 'main_effect_410f90', start: T56, end: T157, layer: 1 },
  { id: 'late_effect_pair_410f90_410470', start: T233, end: T290, layer: 1 },

  { id: 'texture_D2_3', start: T12, end: T19, layer: 2,
    data: { texture: 'D2_3.jpg' } },
  { id: 'texture_D4_4', start: T19, end: T31_5, layer: 2,
    data: { texture: 'D4_4.jpg' } },
  { id: 'texture_D2_2', start: T31_5, end: T44, layer: 2,
    data: { texture: 'D2_2.jpg' } },
  { id: 'texture_D4_1', start: T44, end: T56, layer: 2,
    data: { texture: 'D4_1.jpg' } },

  // Master frame: 56 < t < 82 ([0x437640] / [0x437620]); [0x437624] = 44 only picks the D4_1 cut.
  { id: 'compositor_mode_2', start: T56, end: T82, layer: 20,
    data: { mode: 2 } },
  { id: 'effect_40f070_opening', start: T0, end: T56, layer: 21,
    data: { effect: '0x40f070', effectTexture: 'kalju3512.jpg', phaseStart: OPENING_CYLINDER_PHASE } },
  { id: 'transition_wave_dot', start: T82, end: T136, layer: 20,
    data: { effects: ['0x411e10', '0x410470'] } },
  { id: 'effect_40f070', start: T122, end: T132, layer: 21,
    data: { effect: '0x40f070', effectTexture: 'sc2.jpg', phaseStart: SC2_CYLINDER_PHASE } },
  { id: 'opening_dots_40c6f0', start: T0, end: T56, layer: 22,
    data: { effect: '0x40c6f0', assets: ['dot.jpg'], timeOffset: -T6 } },
  { id: 'opening_logo_412750', start: T0, end: T56, layer: 23,
    data: { effect: '0x412750', assets: ['s.raw', 'sb.raw'] } },
  { id: 'compositor_mode_4', start: T132, end: T157, layer: 20,
    data: { mode: 4 } },
  { id: 'overlay_413050', start: T156, end: T182, layer: 30 },
  { id: 'main_effect_mode_3_overlay', start: T182, end: T233, layer: 30,
    data: { effect: '0x410f90', mode: 3 } },
  { id: 'effect_40f570', start: T233, end: T290, layer: 30 },
].map((clip) => Object.freeze({
  ...clip,
  // Every paired x87 comparison in master frame 0x40eb50 rejects equality.
  inclusiveStart: false,
  inclusiveEnd: false,
})));

export const ENERGIA_SHOW_END = T290;

/**
 * The EXP frame a managed scene shows `localSeconds` after its start. Manager 0x4031a0 calls
 * vtable[0](t − start) (a float argument); the entry computes a scene time and 0x4130e0 →
 * 0x414ae0 samples the tracks at time · 30 ([0x437278]) · scene[+0x20] (1.0):
 *   0x43765c → 0x40d600: speed · local · 0.3 ([0x437238], double)
 *   0x437658 → 0x40d650: local · 0.033 ([0x4375f8]) + 8.4 ([0x4375f0])
 * Unclamped: the tracks hold their end keys. Checked in call-stream window s90 (kurwa at 90 s
 * samples frame 40.32; the port used to stretch the file over the clip, frame 60).
 */
export function energiaSceneFrame(clip, localSeconds) {
  const local = Math.fround(localSeconds);
  const time = clip.data.vtable === '0x437658'
    ? Math.fround(local * SCENE6_RATE + SCENE6_BASE)
    : Math.fround(clip.data.speed * local * SCENE_SPEED_SCALE);
  return Math.fround(time * SCENE_FPS);
}

// 0x413150 sets scene byte [+0x1d] right after constructing kurwa2 (0x40db73), kurwa (0x40dca2)
// and freak (0x40df02) — not scene6 — so those three draw 0x41b490's vertex-normal lines:
// length [0x440a38] = 500, colour (0.9, 0.51, 0.2), alpha 0.21 → 0 along each line.
const NORMAL_LINES = Object.freeze({
  length: 500, color: [Math.fround(0.9), Math.fround(0.51), Math.fround(0.2)], alpha: Math.fround(0.21),
});
export function sceneNormalLines(clip) {
  return clip.data.vtable === '0x43765c' ? NORMAL_LINES : null;
}

/** Material "Material #1"'s [+0xa4], written by both entries at 0x413130: local · 0.2 ([0x4375e8]). */
export function energiaSceneMaterialPhase(localSeconds) {
  return Math.fround(Math.fround(localSeconds) * MATERIAL_SCROLL);
}
