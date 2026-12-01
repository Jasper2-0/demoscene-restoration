// tribes — the show clock, which is the module's position and nothing else.
//
// The cue dispatcher in FUN_00011368 compares each cue against two counters at
// 0x72a46 and 0x72a4a. Those addresses are inside the Useless Sound System's
// own data region (USS occupies roughly 0x74000-0x7a500, its tables just below),
// so the show is sequenced by the replayer's position -- NOT by elapsed time.
// A wall clock would drift against the music and every cut in the show would
// slide; there is no seconds value anywhere in the firing rule.
//
// MAPPING. `bar` is the song position (index into the order table) and `tick`
// is the row within the pattern. SCRIPT.UNR fits this exactly: bars 0..34
// against BEGIN.XM's songLength of 35, with every pattern 64 rows.
//
// UNRESOLVED, AND DELIBERATELY LOUD. SCRIPT2.UNR reaches bar 128 while
// ALEX.XM's songLength is 30 and its patterns vary from 24 to 112 rows, so the
// same mapping cannot hold for it. Rather than invent a second scale, this
// module reports cues that can never be reached (`unreachableCues`) so the
// discrepancy shows up as a diagnostic instead of a silent stall -- the
// dispatcher stalls on an unreachable cue, which would look like a hang.
//
// `XmPlayer` (shared/xm.js) exposes `position`, `row`, `tick`, `speed` and
// `bpm` as plain fields maintained by its own advance, so position tracks
// audible audio without any bookkeeping here.

import { reached } from './script.js';

/** Where the music is, in the terms the script speaks. */
export function musicPosition(player) {
  return { bar: player.position, tick: player.row, subtick: player.tick };
}

/** Cues the module can never reach, given its order table and pattern lengths.
 *  An empty array is the expectation; a non-empty one is a finding. */
export function unreachableCues(cues, player) {
  const lastBar = player.songLength - 1;
  const rowsFor = (order) => {
    const pattern = player.patterns?.[player.order?.[order]];
    return pattern?.rows ?? 64;
  };
  return cues.filter((c) => c.bar > lastBar || (c.bar === lastBar && c.tick > rowsFor(c.bar)));
}

/**
 * Drives a CueCursor from a player's position. Deliberately does no timing of
 * its own: it is called once per frame with whatever the replayer's position
 * currently is, which is exactly what the frame function does.
 */
export class ScriptClock {
  constructor(player, cursor) {
    this.player = player;
    this.cursor = cursor;
    this.lastBar = -1;
    this.lastTick = -1;
  }

  /** Advance the cursor to the music's position. Returns the cues newly
   *  entered this frame, in order. */
  tick() {
    const { bar, tick } = musicPosition(this.player);
    this.lastBar = bar;
    this.lastTick = tick;
    return this.cursor.advance(bar, tick);
  }

  /** True once the cursor has consumed every cue it can. */
  get stalled() {
    const next = this.cursor.cues[this.cursor.index + 1];
    return Boolean(next) && !reached(next, this.lastBar, this.lastTick);
  }

  state() {
    return {
      bar: this.lastBar, tick: this.lastTick,
      cue: this.cursor.index, cues: this.cursor.cues.length,
      verb: this.cursor.current?.verb ?? null,
    };
  }
}
