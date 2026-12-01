// schedule.js — the sequence of show-clock values a deterministic run goes through.
//
// The original is a function of its frame times, not of "the current time": effects start
// and stop on crossings between consecutive frames, an effect's local time is measured
// from the frame that crossed its start, and particle and filter state integrates frame by
// frame. A frame can therefore only be reproduced by replaying the same clock values.
//
// The oracle (work/oracle/ptthook, same stepping as wunderbar's wbhook) advances a microsecond counter once per main-loop
// iteration, and both engine timers read it: FF microseconds per frame until START is
// reached (landing on it exactly), then STEP microseconds per frame until HOLD (landing
// on it exactly), then nothing. The first update of the loop runs BEFORE the first
// advance, so it sees 0. clockSequence() yields exactly those values; seconds are
// float32(microseconds / 1e6), which is what the timer class computes
// ((double)ticks / frequency stored to a float — VA 0x6435c0).

// EVIDENCE: push-the-tempo.timeline [PROVEN]
export function* clockMicros({ ffStepUs = 500000, startUs = 0, stepUs = 16667, holdUs = null } = {}) {
  let t = 0;
  yield t;
  for (;;) {
    if (startUs > 0 && t < startUs) { t = Math.min(t + ffStepUs, startUs); yield t; continue; }
    if (holdUs !== null && t >= holdUs) return;
    t = holdUs !== null ? Math.min(t + stepUs, holdUs) : t + stepUs;
    yield t;
  }
}

export const secondsOf = (micros) => Math.fround(micros / 1e6);

// Parse "ff=500000,start=44000000,step=100000,hold=45000000" (the oracle's WB_* values)
export function parseSchedule(text) {
  const o = Object.fromEntries(text.split(',').map((kv) => kv.split('=')));
  return { ffStepUs: Number(o.ff ?? 500000), startUs: Number(o.start ?? 0), stepUs: Number(o.step ?? 16667), holdUs: o.hold !== undefined ? Number(o.hold) : null };
}

// Push the Tempo's show clock is the MUSIC POSITION: ptthook reports BASS_ChannelGetPosition
// as round(showMicros · 44100 / 1e6) · 4 bytes (16-bit stereo), and the player reads
// BASS_ChannelBytes2Seconds of it (0x5e0e70). bytes / 176400, stored as a float.
export const musicSeconds = (micros) => Math.fround((Math.round((micros * 44100) / 1e6) * 4) / 176400);
