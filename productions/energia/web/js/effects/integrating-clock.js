/**
 * The call sequence of Energia's integrating compositor modes (2, 3, 4), from DISPLAYED frames.
 *
 * 0x406dc0(mode) activates a mode at its FIRST CALL: the show clock [0x55a1ac] goes to
 * [0x556c04] and the mode's system is started with (t, t) (vtable +8). Every call then runs
 * 0x406ed0, which evaluates the camera at [0x556c20] − [0x556c04] — [0x556c20] being the clock of
 * the PREVIOUS 0x406ed0 call, whichever mode made it (one global, written after use, 0 at load) —
 * then updates the system at the current clock (+0xc) and draws it (+0x10).
 *
 * So a mode's state is a function of the displayed instants, not of show time. `displayed` is
 * the list of earlier displayed instants (absolute show seconds) plus the current one last.
 * `isActive(mode, t32)` says whether the master calls that mode at float clock t32.
 */
export function integratingCalls(mode, displayed, isActive) {
  const calls = [];
  let previous = 0;   // [0x556c20] at load
  for (const instant of displayed) {
    const t = Math.fround(instant);
    let any = false;
    for (const m of [2, 4, 3]) {
      if (!isActive(m, t)) continue;
      any = true;
      if (m === mode) calls.push({ t, previous });
    }
    if (any) previous = t;
  }
  return calls;
}

/**
 * Without a history, render() must still be a pure function of its arguments: assume the
 * reference cadence, one displayed frame every 1/30 s back from `seconds`.
 */
export function assumedDisplayed(seconds, from = 0) {
  const out = [];
  for (let k = Math.floor((seconds - from) * 30); k >= 1; k--) out.push(seconds - k / 30);
  out.push(seconds);
  return out;
}

/**
 * integratingCalls, incrementally. The same calls, in the same order, with the same `t` and
 * `previous` values — integratingCalls above stays the statement of the rule.
 *
 * WHY (bench-remaster.mjs, 2026-12-04): every frame re-walked the whole displayed history for
 * each integrating mode, asking the timeline about modes 2, 4 and 3 at every instant — 3 × ~12 000
 * timeline filters per frame at 200 s, growing through the show, in the authentic path as much as
 * the remaster. The result for a history PREFIX never changes, so this keeps a per-instant record
 * of the integration state and only processes what is new. The cache is keyed on CONTENT, not on
 * the array: the longest common prefix with the last history is reused (a backward seek, or the
 * inspector's arbitrary histories, just shorten it — down to nothing).
 *
 * `activeModes(t)` returns the set of integrating modes active at float time t — one timeline
 * lookup per instant for all three modes, where integratingCalls asks isActive three times.
 */
export function createIntegrator(activeModes) {
  const instants = [];                          // the displayed instants processed, as given
  const previousAfter = [];                     // [0x556c20] after instant i
  const countAfter = { 2: [], 3: [], 4: [] };   // calls[mode].length after instant i
  const calls = { 2: [], 3: [], 4: [] };
  return (mode, displayed) => {
    // longest common prefix with what is cached
    let m = 0;
    const lim = Math.min(instants.length, displayed.length);
    while (m < lim && instants[m] === displayed[m]) m++;
    if (m < instants.length) {   // roll back to the end of the common prefix
      instants.length = m; previousAfter.length = m;
      for (const k of [2, 3, 4]) { countAfter[k].length = m; calls[k].length = m ? countAfter[k][m - 1] : 0; }
    }
    let previous = m ? previousAfter[m - 1] : 0;   // [0x556c20] at load
    for (let i = m; i < displayed.length; i++) {
      const instant = displayed[i];
      const t = Math.fround(instant);
      const active = activeModes(t);
      let any = false;
      for (const k of [2, 4, 3]) {
        if (!active.has(k)) continue;
        any = true;
        calls[k].push({ t, previous });
      }
      if (any) previous = t;
      instants.push(instant); previousAfter.push(previous);
      for (const k of [2, 3, 4]) countAfter[k].push(calls[k].length);
    }
    return calls[mode].slice(0, displayed.length ? countAfter[mode][displayed.length - 1] : 0);
  };
}
