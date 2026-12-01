// tribes — the director script: parser and cue cursor.
//
// SCRIPT.UNR and SCRIPT2.UNR are plain text and ship uncompressed in the final
// container, comments and all. Each line is:
//
//     <bar> <tick> <Verb> [args...]        ';' begins a comment
//
// The engine reads them with per-verb sscanf calls -- `%d %d %s` (0x9039c),
// `%d %d %s %s` (0x90370), `%d %d %s %f` (0x903a8) and siblings -- one small
// registration function per verb, each planting a different handler into a
// shared cue table. Because the format is per-verb, this parser does not try to
// match a fixed arity: it takes the verb and then coerces whatever tokens
// follow, which accepts every line the engine accepts.
//
// THE FIRING RULE IS NOT A TIME LOOKUP. Transcribed from the frame function
// FUN_00011368 (0x11368), the loop body `main` runs as
// `do { c = FUN_00011368(); } while (c == 0)`:
//
//     if (bar[next] < currentBar)                      -> advance
//     else if (bar[next] == currentBar
//              && tick[next] <= currentTick)           -> advance
//
// so a cue fires when the music has reached OR PASSED it, cues are consumed
// strictly in order through a single cursor, and at most one advance happens
// per frame. A cue whose position is never reached simply stalls the cursor --
// which is why this is a cursor and not a binary search over a time axis.
//
// `currentBar` and `currentTick` are read from 0x72a46 / 0x72a4a, addresses
// inside the Useless Sound System's own data region -- i.e. the show clock IS
// the module player's position, not a wall clock. See xm-clock.js.
//
// Each 20-byte cue record carries THREE handler slots, which is the shape the
// show layer reproduces:
//
//     +0x08  enter   fired once, when the cue becomes current
//     +0x0c  update  fired every frame while it is current
//     +0x10  exit    fired on the PREVIOUS cue as the cursor leaves it

/** Parse one script. Comments and blank lines are dropped; malformed lines are
 *  reported rather than silently skipped, because a cue that quietly vanishes
 *  moves every later cue's timing. */
export function parseScript(text, source = '<script>') {
  const cues = [];
  const rejected = [];
  const lines = String(text).replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const comment = raw.includes(';') ? raw.slice(raw.indexOf(';') + 1).trim() : '';
    const body = (raw.includes(';') ? raw.slice(0, raw.indexOf(';')) : raw).trim();
    if (!body) continue;
    const parts = body.split(/\s+/);
    if (parts.length < 3 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) {
      rejected.push({ line: i + 1, text: body });
      continue;
    }
    cues.push({
      bar: Number(parts[0]),
      tick: Number(parts[1]),
      // The engine folds case (its command table at 0x90444 is entirely lower
      // case) while the scripts mix `SetCam` and `Setcam`.
      verb: parts[2].toLowerCase(),
      args: parts.slice(3).map((a) => (/^-?\d+(\.\d+)?$/.test(a) ? Number(a) : a)),
      line: i + 1,
      comment,
    });
  }
  return { source, cues, rejected };
}

/** Has the music reached this cue? The rule above, in one place. */
export function reached(cue, bar, tick) {
  return cue.bar < bar || (cue.bar === bar && cue.tick <= tick);
}

/**
 * The cue cursor. Advances at most one cue per call, exactly as the frame
 * function does, and reports the transitions so the show layer can run
 * enter/exit handlers in the right order.
 */
export class CueCursor {
  constructor(cues) {
    this.cues = cues;
    this.index = -1;          // nothing entered yet
  }

  /** Reset to the top. Seeking backwards has to rebuild state from the start,
   *  since the cursor carries no history of its own. */
  reset() { this.index = -1; }

  /** Advance to wherever (bar, tick) puts us, returning the cues newly entered
   *  in order. Multiple cues can share a position, so this drains rather than
   *  stepping once -- the engine gets the same effect over consecutive frames
   *  because its music position does not move in between. */
  advance(bar, tick) {
    const entered = [];
    while (this.index + 1 < this.cues.length && reached(this.cues[this.index + 1], bar, tick)) {
      this.index++;
      entered.push(this.cues[this.index]);
    }
    return entered;
  }

  get current() { return this.index >= 0 ? this.cues[this.index] : null; }
  get previous() { return this.index > 0 ? this.cues[this.index - 1] : null; }
}

/** Group cues into parts for the inspector's schedule(): a new part starts at
 *  every `init`, which is what loads a scene, and ends at the next one. */
export function partsFromCues(cues) {
  const parts = [];
  for (const cue of cues) {
    if (cue.verb !== 'init') continue;
    const name = typeof cue.args[0] === 'string' ? cue.args[0].replace(/\.exp$/i, '') : `part${parts.length}`;
    parts.push({ name, bar: cue.bar, tick: cue.tick, cue });
  }
  return parts;
}
