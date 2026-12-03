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
