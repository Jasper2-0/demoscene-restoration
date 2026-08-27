// plan.mjs — the sample grid, once, for every production.
//
// This was copy-pasted into each adapter's `plan()`. That is a bad place for it,
// because the SAMPLE COUNT IS A CORRECTNESS PROPERTY and a copy can drift
// silently:
//
//   Three samples per part is an anecdote when a part is UNEVEN. Lapsus's silli
//   scored 0.846 off three samples while the five-sample gate measured 0.798
//   with a spread of 0.433 — a 2s step over an 8s part can land entirely in its
//   good half. That gap made the tracker sync propose CLOSING a real, open
//   defect, twice, before the floor was raised.
//
// With one copy per production, two ports can disagree about how worst-part is
// even defined, and nothing detects it. So it lives here, `plan()` becomes an
// optional override for productions with a genuinely irregular timeline, and
// tools/inspect/plan-identity.mjs asserts this reproduces what the hand-written
// copies produced.
//
// A NOTE ON THE OPPOSITE FAILURE, because raising the floor is not free: moving
// the grid moves which defects are visible. Raising Lapsus's floor from 3 to 5
// stepped OVER paleksi's worst instant — its measured worst "improved" from
// r 0.172 to 0.759 with nothing about the port changing. A narrow defect can
// hide between samples at any fixed step. Do not read a grid change as progress.

/**
 * Sample plan for a production, from its `schedule()`.
 *
 * `schedule()` already carries the only two things needed — `dur` and
 * `captureStart` — so this works for a single-clock production and a
 * multi-clock one identically: whatever offset arithmetic a production does to
 * produce `captureStart`, the samples inherit.
 *
 * @param {Array<{name:string, phase?:number, dur:number, captureStart:number}>} schedule
 * @param {number} step  target seconds between samples
 * @param {number} [fps]  capture frame rate; when given, sample times are SNAPPED
 *   to the capture's frame grid.
 *
 * WHY SNAP. The port renders at a continuous instant, but the reference is a
 * discrete frame: `ffmpeg -ss t` hands back whichever frame CONTAINS t, so an
 * unsnapped sample compares a render at t against a frame taken up to a whole
 * frame period away. That error is invisible on slow content and brutal on fast
 * content, which is why it concentrated at clip onsets: at 60fps, three of
 * Wonder's worst onset samples jump from r 0.47/0.57/0.56 to 0.95/0.98/0.81 when
 * shifted by 0.03s — two frames. Snapping makes both sides name the same instant
 * instead of leaving the difference to rounding.
 */
export function defaultPlan(schedule, step = 2, fps = 0) {
  const out = [];
  for (const p of schedule) {
    // A PART WITH NO DURATION IS NOT A PART. The floor below silently turned a
    // negative duration into five samples, and since each sample's time is
    // `start + local`, a negative `local` renders somewhere else entirely in
    // the show. state-of-mind's `end` row measured itself against the exit
    // sentinel, came out -219.2 s, and produced five samples scattered
    // backwards across the whole show -- one of them landing inside `city`,
    // where a defect was then recorded against the part name `end`. Refuse it
    // and name the part, rather than producing samples that look ordinary.
    if (!(p.dur > 0)) {
      throw new Error(`part "${p.name}" has dur ${p.dur} — a schedule row must have a `
        + 'positive duration (tools/inspect/ADAPTER.md). A terminal marker phase '
        + 'should not be published in schedule().');
    }
    // At least five, however short the part is.
    const n = Math.max(5, Math.floor((p.dur - 0.5) / step));
    // THE INSET MUST FIT INSIDE THE PART. A flat 0.3 s makes `dur - 0.3`
    // NEGATIVE for anything shorter than that, which inverts the mapping and
    // walks samples off the FRONT of the part: state-of-mind's `tunnel` is
    // 50 ms, and its last sample came out at local -0.075 -- rendering the
    // previous part while carrying the name `tunnel`. Scaling the inset leaves
    // every part of 0.6 s or longer byte-identical to before and only affects
    // the short ones, which were the broken case.
    const inset = Math.min(0.3, p.dur * 0.5);
    for (let i = 0; i < n; i++) {
      // Inset from both ends by a quarter of a slot so a sample is never taken
      // exactly on a part boundary, where a one-frame timing difference decides
      // which part is on screen at all.
      let local = +((i + 0.5) / n * (p.dur - inset) + inset / 2).toFixed(3);
      let captureTime = +(p.captureStart + local).toFixed(3);
      if (fps > 0) {
        // Snap the CAPTURE time (that is the side with frames), then carry the
        // adjustment back into local so the port renders the same instant.
        // MID-frame, not the boundary. Measured against the capture: `-ss 60.000`
        // returns the frame at 59.983, because the frame's span is inclusive at
        // its top edge. Snapping to exactly k/fps therefore lands on a boundary
        // and fetches the PREVIOUS frame — the first version of this snapped to
        // k/fps and scored slightly worse for that reason alone.
        const snapped = (Math.round(captureTime * fps) + 0.5) / fps;
        local = +(local + (snapped - captureTime)).toFixed(6);
        captureTime = +snapped.toFixed(6);
      }
      out.push({ part: p.name, phase: p.phase ?? 1, local, captureTime });
    }
  }
  // FIVE COPIES OF ONE MEASUREMENT ARE NOT FIVE SAMPLES. The floor of five
  // applies however short the part is, but a part shorter than the sample
  // spacing has fewer distinct instants than that -- state-of-mind's `die-in`
  // is 300 ms and all five of its samples snapped to the same capture frame.
  // Scoring the identical pair five times does not measure anything more; it
  // just weights that part's median by the number of copies and reports a
  // sample count the part cannot support.
  //
  // Deduped on (part, captureTime) because that is what decides the reference
  // frame: two samples naming the same instant of the same part ARE the same
  // comparison. Measured across every production with a sweep on disk, this
  // removes 8 of state-of-mind's 368 samples and none at all from nowhere or
  // lost-vegas, so no existing baseline moves.
  const seen = new Set();
  return out.filter((s) => {
    const k = `${s.part}\x00${s.captureTime}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * A part name safe to put in a FILENAME.
 *
 * Part names are human-facing and a production may use whatever reads best:
 * sonnet's are prose ("title / poem only", "scene 2 — trees/butterflies"). The
 * sweep writes one PNG per sample named after the part, so a slash silently
 * became a directory separator and the write failed with ENOENT several hundred
 * renders in. lapsus and wonder never exposed it because their names are
 * identifier-like (flu2, effect_40c760) — a third adopter with readable names
 * was needed to find it.
 *
 * Collapses anything outside [A-Za-z0-9._-] so two different names cannot
 * collide on the same file.
 */
export const safePart = (name) => String(name)
  .replace(/[^\w.-]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .slice(0, 80) || 'part';
