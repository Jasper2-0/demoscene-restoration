# Zilog AudioWorklet migration proof obligation

Behavior:
Move XM sample generation off the browser main thread without changing the
production-derived clock values consumed by Sections 01 and 02. Visual state
must follow elapsed playback time, not the end of an audio buffer rendered in
advance.

Required facts:
  [x] producing function/site identified
      `FMUSIC_GetTime` is sampled at `0x004010cb`; `waveOutGetPosition` is the
      sole live underlying clock (`work/oracle/clock-sites.json`).
  [x] actual inputs extracted
      The visual inputs are order, row, tick-derived MiniFMOD milliseconds,
      and the executable's `18.551218804410908` rows/second multiplier. The
      browser mixer and visual tracker consume the same extracted `ana.xm`.
  [x] constants/tables extracted mechanically
      `18.551218804410908` is read from the executable by
      `extract-clock-sites.mjs`; the 17 ms MiniFMOD tick at BPM 139 was measured
      by the deterministic runtime oracle and recorded in `work/re/NOTES.md`.
  [x] arithmetic and operand order established
      `moduleSeconds = FMUSIC_GetTime(ms) * 0.001`, followed by
      `showRows = moduleSeconds * 18.551218804410908 - sectionBase`.
  [x] rounding, truncation and overflow established
      MiniFMOD advances its reported milliseconds by `trunc(2500 / bpm)` per
      tracker tick. `zilogFmodMs` retains that operation unchanged.
  [x] state and boundary behavior established
      `XmPlayer.skip()` and `XmPlayer.render()` share `advanceTick()` and
      `nextTickLength()`. A separate timing-only player can therefore advance
      to elapsed `AudioContext` frames without observing the worklet's
      render-ahead buffer. Suspended `AudioContext.currentTime` does not
      advance, so pause/resume preserves the same frame cursor.
Evidence record(s):
  `productions/zilog/work/oracle/clock-sites.json`
  `productions/zilog/work/re/NOTES.md` (MiniFMOD tick runtime measurements)
STOP reason, if any:
  None. The browser transport is engineering infrastructure; it does not add
  an authentic formula. The production-derived clock functions remain the
  already measured implementation and require state-oracle regression tests.
