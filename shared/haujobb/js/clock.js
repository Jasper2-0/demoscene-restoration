// clock.js — the Haujobb show clock, as FUN_00407190 runs it.
//
// TWO CLOCKS, AND THE SHOW RUNS ON THE WALL ONE. The engine anchors once at startup
//
//     anchor = GetTickCount() − BASS_ChannelGetPosition() / 176.4
//
// and thereafter reports `GetTickCount() − anchor`. The audio position is a
// REFERENCE, not the clock: between anchors the show is driven entirely by wall time,
// so a slow frame does not slow the show down, it skips it forward.
//
// 176.4 is bytes per millisecond of 44.1 kHz 16-bit stereo (44100 × 2 × 2 / 1000).
//
// THE RESYNC IS OPPORTUNISTIC, NOT PERIODIC, and this is the part that surprises.
// The re-anchor sits INSIDE the part-advance branch:
//
//     if (part[i].endMs < showMs) {
//         do { if (GetTickCount() > lastSync + 10000) reanchor(); i++; }
//         while (part[i].endMs < showMs);
//     }
//
// so it fires only when a part actually ends, and then only if ten seconds have
// passed since the last one. Genoaux's first part runs 144 s, so its clock is
// anchored ONCE and free-runs for the whole of it. We Are has 273 parts and would
// re-anchor almost continuously. Drift behaviour is therefore a property of how
// densely a production cuts, not a constant of the engine — a port that re-anchors on
// a 10 s timer would be smoother than the original and wrong in a way no still frame
// would show.
//
// THE LOOP WAITS FOR THE MILLISECOND TO CHANGE. `do { ms = now − anchor } while (ms
// === last)` — two frames never render at the same show time, however fast the
// machine. `advance()` reproduces that.
//
// `now` and `audioMs` are injected. In a browser they are `performance.now()` and
// `audio.currentTime * 1000`; in a test they are whatever the test says, which is how
// the resync rule can be checked without an audio device.

/** Bytes per millisecond of 44.1 kHz 16-bit stereo — the divisor in the engine. */
export const BYTES_PER_MS = 176.4;

/** BASS byte position to milliseconds, the engine's own conversion. */
export const bytesToMs = (bytes) => bytes / BYTES_PER_MS;

/** 3ds Max ticks are 30 fps, and scene tracks are keyed in frames at that rate. */
export const msToFrame = (ms) => (ms * 30) / 1000;

/**
 * @param {object} opts
 * @param {() => number} opts.now       wall clock, milliseconds
 * @param {() => number} opts.audioMs   audio position, milliseconds
 * @param {number} [opts.resyncMs]      minimum gap between re-anchors (engine: 10000)
 */
export function createShowClock({ now, audioMs, resyncMs = 10000 }) {
  let anchor = now() - audioMs();
  let lastSync = now();
  let last = -1;
  let resyncs = 0;

  const showMs = () => now() - anchor;

  return {
    showMs,
    /** The scene-track frame for the current show time. */
    frame: () => msToFrame(showMs()),

    /**
     * Advance to the next distinct millisecond, as the frame loop's spin does, and
     * return the new show time. A caller that never advances renders the same instant
     * forever, which is what an un-anchored recording looks like.
     */
    advance() {
      let ms = showMs();
      if (ms === last) return null;      // caller must let wall time move
      last = ms;
      return ms;
    },

    /**
     * Offer a re-anchor at a part boundary. Returns true if it took. The engine calls
     * this ONLY while advancing past a finished part, never on a timer — see the
     * header. Honouring that is what preserves the original's drift.
     */
    partBoundary() {
      const t = now();
      if (t <= lastSync + resyncMs) return false;
      anchor = t - audioMs();
      lastSync = t;
      resyncs++;
      return true;
    },

    /** For tests and diagnostics; not part of the engine's own state. */
    stats: () => ({ anchor, lastSync, resyncs }),
  };
}

/**
 * Which part is live at `showMs`, given a script's parts.
 *
 * `[part]`'s number is an ABSOLUTE END TIME in milliseconds, not a duration — the
 * last one in Genoaux is 160000 against a 160.026 s mp3. The engine walks forward
 * while `part[i].endMs < showMs`, so a part whose end has passed is skipped entirely
 * and several can be skipped in one frame after a stall.
 *
 * @returns {number} the index of the live part, or parts.length when the show is over
 */
export function partAt(parts, showMs) {
  let i = 0;
  while (i < parts.length && parts[i].endMs < showMs) i++;
  return i;
}
