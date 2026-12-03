/** Compiled Energia EXP-manager entries recovered from Energia_FIXED.exe. */
export const ENERGIA_SCENE_CLIPS = Object.freeze([
  // speed: the instance's [+0xc], stored by its constructor (0x40db55, 0x40dc84, 0x40ddb7,
  // 0x40dee2). scene6's vtable entry 0x40d650 does not read it.
  { id: 'kurwa2_scene', start: 56, end: 82, layer: 10,
    data: { scene: 'kurwa2_.exp', vtable: '0x43765c', speed: Math.fround(0.86) } },
  { id: 'kurwa_scene', start: 82, end: 122, layer: 10,
    data: { scene: 'kurwa.exp', vtable: '0x43765c', speed: Math.fround(0.56) } },
  { id: 'scene6_scene', start: 136, end: 157, layer: 10,
    data: { scene: 'scene6.EXP', vtable: '0x437658', speed: Math.fround(0.956) } },
  { id: 'freak_scene', start: 56, end: 82, layer: 11,
    data: { scene: 'freak.exp', vtable: '0x43765c', speed: Math.fround(2.2) } },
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
  { id: 'early_renderer_411e10_410470', start: 0, end: 56, layer: 0 },
  { id: 'main_effect_410f90', start: 56, end: 157, layer: 1 },
  { id: 'late_effect_pair_410f90_410470', start: 233, end: 290, layer: 1 },

  { id: 'texture_D2_3', start: 12, end: 19, layer: 2,
    data: { texture: 'D2_3.jpg' } },
  { id: 'texture_D4_4', start: 19, end: 31.5, layer: 2,
    data: { texture: 'D4_4.jpg' } },
  { id: 'texture_D2_2', start: 31.5, end: 44, layer: 2,
    data: { texture: 'D2_2.jpg' } },
  { id: 'texture_D4_1', start: 44, end: 56, layer: 2,
    data: { texture: 'D4_1.jpg' } },

  // Master frame: 56 < t < 82 ([0x437640] / [0x437620]); [0x437624] = 44 only picks the D4_1 cut.
  { id: 'compositor_mode_2', start: 56, end: 82, layer: 20,
    data: { mode: 2 } },
  { id: 'effect_40f070_opening', start: 0, end: 56, layer: 21,
    data: { effect: '0x40f070', effectTexture: 'kalju3512.jpg', phaseStart: 4 } },
  { id: 'transition_wave_dot', start: 82, end: 136, layer: 20,
    data: { effects: ['0x411e10', '0x410470'] } },
  { id: 'effect_40f070', start: 122, end: 132, layer: 21,
    data: { effect: '0x40f070', effectTexture: 'sc2.jpg', phaseStart: 122 } },
  { id: 'opening_dots_40c6f0', start: 0, end: 56, layer: 22,
    data: { effect: '0x40c6f0', assets: ['dot.jpg'], timeOffset: -6 } },
  { id: 'opening_logo_412750', start: 0, end: 56, layer: 23,
    data: { effect: '0x412750', assets: ['s.raw', 'sb.raw'] } },
  { id: 'compositor_mode_4', start: 132, end: 157, layer: 20,
    data: { mode: 4 } },
  { id: 'overlay_413050', start: 156, end: 182, layer: 30 },
  { id: 'main_effect_mode_3_overlay', start: 182, end: 233, layer: 30,
    data: { effect: '0x410f90', mode: 3 } },
  { id: 'effect_40f570', start: 233, end: 290, layer: 30 },
].map((clip) => Object.freeze({
  ...clip,
  // Every paired x87 comparison in master frame 0x40eb50 rejects equality.
  inclusiveStart: false,
  inclusiveEnd: false,
})));

export const ENERGIA_SHOW_END = 290;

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
    ? Math.fround(local * 0.033 + 8.4)
    : Math.fround(clip.data.speed * local * 0.3);
  return Math.fround(time * 30);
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
  return Math.fround(Math.fround(localSeconds) * 0.2);
}
