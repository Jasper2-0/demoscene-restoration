#!/usr/bin/env node
// timeline-vs-log.mjs — does the ported scheduler start and stop the same effects, in the
// same order, as the original did on its author's machine?
//
//   node productions/wunderbar/work/verify/timeline-vs-log.mjs
//
// MODE:       CHECK — exits 1 if the sequences differ.
// OBSERVABLE: the "Starting effect: X in layer: Y" / "Stopping effect: …" lines of the
//             log.txt SHIPPED IN THE RELEASE (the author's own complete run, 2005), against
//             the lines web/js/nds/timeline.js emits when stepped over the same demo.xml.
// UNITS:      log lines, compared as strings in order. Step size in seconds of show time.
//
// PAIRING AND COVERAGE: all 96 lines (48 starts, 48 stops); the count is asserted so an
//             empty log cannot pass. Stepped at 1/200 and 1/1000 s the port must reproduce
//             the log line for line. Stepped at 1/30 and 1/60 s it must reproduce it PER
//             LAYER — see the note below for why the global order is rate-dependent.
//
// THE LOG DATES ITS OWN FRAME RATE. Two events 9 ms apart sit in different layers:
//             "Verlieren" starts at 147.024 s in the fifth layer and "Nicht" stops at
//             147.033 s in the fourth. Layers are updated in file order within a frame,
//             so if one frame spans both times the fourth layer's line is logged first;
//             the shipped log has them in TIME order, so the author's machine rendered
//             those frames less than 9 ms apart (above ~111 frames per second). The first
//             version of this check demanded identity at 1/30 and 1/60 s too and failed
//             on exactly that pair — which is the scheduler being right, not wrong.
//
// VALIDATION: TIMELINE_SABOTAGE=layerorder updates the layers in reverse file order;
//             TIMELINE_SABOTAGE=dropevent removes one event. Each must exit 1.
//
// WHAT THIS LOG CANNOT TELL APART — tried, and recorded because the first two sabotage
//             modes written for this check both PASSED: (a) scanning a layer's events in
//             file order versus sorted by start time, and (b) a stop clearing whatever
//             effect is current versus clearing only its own. demo.xml never puts two
//             events of one layer in a position where those differ. Both properties are
//             in the port because the disassembly of 0x6946f0 says so; this gate is not
//             evidence for either.
//
// FALSE FINDING PREVENTED: a wrong layer order or a dropped/misparsed event, which at
//             the times where several layers change in the same frame (38.593 s, 57.889 s,
//             77.186 s …) reorders or removes log lines.
//
// LIMITATIONS: start/stop ORDER only. The log carries no times, so this cannot see an
//             effect starting a frame late, and it says nothing about interpolations or
//             spectrum bindings. The author's run ended at the 'Finish' exception, so the
//             log is complete for the show but was produced at an unknown frame rate.
// STATUS:     gate, first run 2026-11-28.
//
// Exit: 0 pass · 1 fail · 77 extraction absent.
// EVIDENCE-TEST: wunderbar.timeline [PROVEN]
// test: timeline-vs-log — evidence for wunderbar.timeline
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(WORK, 'unpacked', 'wunderbar');
const SABOTAGE = process.env.TIMELINE_SABOTAGE ?? '';
if (!fs.existsSync(path.join(SRC, 'demo.xml'))) { console.error('SKIP  extraction absent — run work/unpack.mjs'); process.exit(77); }
const { EffectManager } = await import(pathToFileURL(path.join(WORK, '..', 'web', 'js', 'nds', 'timeline.js')));

const want = fs.readFileSync(path.join(SRC, 'log.txt'), 'latin1').split(/\r?\n/)
  .filter((l) => /^\[CORE\] (Starting|Stopping) effect: /.test(l)).map((l) => l.slice(7).trim());
const xml = fs.readFileSync(path.join(SRC, 'demo.xml'), 'latin1');

function run(step) {
  const got = [];
  const effects = new Map();
  const names = new Set([...xml.matchAll(/Effect="([^"]+)"/g)].map((m) => m[1]));
  for (const n of names) effects.set(n, { name: n, setParam() {} });
  const mgr = new EffectManager(xml, effects, (l) => got.push(l));
  if (SABOTAGE === 'layerorder') mgr.layers.reverse();
  if (SABOTAGE === 'dropevent') mgr.layers[1].events.splice(2, 1);
  // the original ends the show when time exceeds its duration; 153 s is past the last stop
  for (let i = 1; i * step < 153; i++) mgr.update(Math.fround(i * step), 0);
  return got;
}

let failed = 0;
if (want.length !== 96) { console.log(`FAIL  the shipped log has ${want.length} start/stop lines, expected 96`); failed++; }
const layerOf = (l) => l.slice(l.lastIndexOf(' in layer: '));
const perLayer = (lines) => { const m = new Map(); for (const l of lines) m.set(layerOf(l), [...(m.get(layerOf(l)) ?? []), l]); return m; };
for (const [step, exact] of [[1 / 30, false], [1 / 60, false], [1 / 200, true], [1 / 1000, true]]) {
  const got = run(step);
  const label = `step 1/${Math.round(1 / step)} s`;
  if (exact) {
    let first = -1;
    for (let i = 0; i < Math.max(got.length, want.length); i++) if (got[i] !== want[i]) { first = i; break; }
    if (first < 0) console.log(`ok    ${label}: ${got.length} lines, identical to the shipped log`);
    else { failed++; console.log(`FAIL  ${label}: line ${first + 1} differs\n      port: ${got[first] ?? '(nothing)'}\n      log:  ${want[first] ?? '(nothing)'}`); }
  } else {
    const a = perLayer(got); const b = perLayer(want);
    const bad = [...new Set([...a.keys(), ...b.keys()])].filter((k) => JSON.stringify(a.get(k)) !== JSON.stringify(b.get(k)));
    if (!bad.length && got.length === want.length) console.log(`ok    ${label}: ${got.length} lines, identical to the shipped log within each of ${b.size} layer names`);
    else { failed++; console.log(`FAIL  ${label}: differs within layer(s)${bad.join(',')}`); }
  }
}
console.log(failed ? `FAIL  ${failed} problem(s)` : 'PASS  the ported scheduler reproduces the original run\'s start/stop order');
process.exit(failed ? 1 : 0);
