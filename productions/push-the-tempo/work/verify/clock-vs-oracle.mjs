#!/usr/bin/env node
// clock-vs-oracle.mjs — does the port's clock model give the ORIGINAL's show clock, frame for frame?
//
//   node productions/push-the-tempo/work/verify/clock-vs-oracle.mjs
//
// MODE:       CHECK — exits 1 when any recorded frame's clock differs from the model.
// OBSERVABLE: (original) the CLOCK lines ptthook writes: per main-loop frame, the byte
//             position it handed BASS and the float32 BASS_ChannelBytes2Seconds returned —
//             the clock the player (0x5e0e70) reads; (port) web/js/schedule.js:
//             clockMicros(run.json schedule) → musicSeconds, with the pre-loop frame at 0
//             and the held frames repeated, exactly as work/verify/port/port.js runs it.
// UNITS:      seconds as float32 bit patterns; positions in bytes.
// PAIRING AND COVERAGE: frame n of the trace against element n of the modelled sequence;
//             every recording with run.json, frame.json and CLOCK lines; the model's last
//             frame must be the recorded one (frame.json meta.frame).
// VALIDATION: CLOCK_SABOTAGE=rate models 48000 Hz instead of 44100; CLOCK_SABOTAGE=hold
//             drops one held repeat. Each must exit 1.
// FALSE FINDING PREVENTED: a port that replays a recording's schedule with an off-by-one
//             frame or a rounding of the music position different from BASS's — every
//             effect would then be compared at a time the original never rendered.
// LIMITATIONS: the recorder's clock only; live playback reads BASS's real position.
// STATUS:     gate, 2026-11-29.
// EVIDENCE-TEST: push-the-tempo.timeline [PROVEN]
// test: clock-vs-oracle — evidence for push-the-tempo.timeline
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clockMicros, parseSchedule, musicSeconds } from '../../web/js/schedule.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'oracle', 'out');
const SAB = process.env.CLOCK_SABOTAGE ?? '';
const bits = (x) => Buffer.from(new Float32Array([x]).buffer).readUInt32LE(0);
const model = (us) => (SAB === 'rate' ? Math.fround((Math.round((us * 48000) / 1e6) * 4) / 192000 * 1.0001) : musicSeconds(us));
const recs = (fs.existsSync(OUT) ? fs.readdirSync(OUT) : []).filter((d) => ['run.json', 'wbtrace.log', 'frame.json'].every((x) => fs.existsSync(path.join(OUT, d, x)))).sort();
if (!recs.length) { console.error('SKIP  no recordings'); process.exit(77); }
let failed = 0; let frames = 0;
for (const r of recs) {
  const run = JSON.parse(fs.readFileSync(path.join(OUT, r, 'run.json'), 'utf8'));
  // the recording `loading` is device creation .. first Present: before the music, no clock read
  if (run.schedule === 'loading') { console.log(`skip  ${r}: the loading screen reads no clock`); continue; }
  const lines = fs.readFileSync(path.join(OUT, r, 'wbtrace.log'), 'latin1').split('\n').filter((l) => l.startsWith('CLOCK '));
  const recorded = Number(JSON.parse(fs.readFileSync(path.join(OUT, r, 'frame.json'), 'utf8')).meta.frame);
  const rec = lines.map((l) => { const m = l.match(/frame=(\d+) position=(\d+) seconds=(?:0x)?([0-9a-f]+)/); return { frame: +m[1], pos: +m[2], bits: parseInt(m[3], 16) }; });
  const micros = [...clockMicros(parseSchedule(run.schedule))];
  for (let i = 0; i < (SAB === 'hold' ? 3 : 4); i++) micros.push(micros.at(-1));
  const want = micros.map(model);
  const bad = [];
  // the trace runs on past the recorded frame; the model must END at it
  if (want.length !== recorded + 1) bad.push(`recorded frame ${recorded}, model ends at ${want.length - 1}`);
  rec.length = Math.min(rec.length, recorded + 1);
  for (let i = 0; i < Math.min(rec.length, want.length); i++) {
    if (rec[i].frame !== i) bad.push(`line ${i} is frame ${rec[i].frame}`);
    if (rec[i].bits !== bits(want[i])) bad.push(`frame ${i}: original ${rec[i].bits.toString(16)}, model ${bits(want[i]).toString(16)}`);
  }
  frames += rec.length;
  if (bad.length) { failed++; console.log(`FAIL  ${r}: ${bad.slice(0, 3).join('; ')}${bad.length > 3 ? ` (+${bad.length - 3})` : ''}`); }
  else console.log(`ok    ${r}: ${rec.length} frames`);
}
console.log(failed ? `FAIL  ${failed} of ${recs.length} recordings` : `PASS  ${frames} recorded frame clocks equal the model in ${recs.length} recordings`);
process.exit(failed ? 1 : 0);
