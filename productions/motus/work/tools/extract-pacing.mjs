#!/usr/bin/env node
// extract-pacing.mjs — how long each main-loop render of a part took, in frames, as data.
//
//   node productions/motus/work/tools/extract-pacing.mjs           # write web/js/pacing-data.js
//   node productions/motus/work/tools/extract-pacing.mjs --check   # exit 1 if it would change
//
// PURPOSE / INVOCATION: parts that render in the main loop (plasma, rotozoom …) start an
//             iteration when $466 reaches 2 and write the video base when they finish. When
//             they finish is CPU time: the base write lands in the frame the render started, or
//             1 or 2 frames later, and the new screen shows from the frame after that. This turns
//             breakpoint traces of the iteration's start and of its base write into one digit per
//             iteration: how many VBLs later the write came.
// MODE:       EXTRACT (default) / CHECK (--check).
// OBSERVABLE: work/oracle/out/pc-<trace>/hits.txt (trace-pc.sh), `VBL cycle label` per hit, for
//             the two addresses each part declares below (the instruction after its wait loop,
//             and its `move.l screenpointer2,$ffff8200`), and optional marks: routines whose
//             effect races the beam (rotozoom's drawPictureRoto writes the displayed screen);
//             per iteration [VBLs after its start, cycle] of their entry, or 0 if not called;
//             with firstOnly, the first hit (a mark that is also a wait loop's head). With
//             `starts`, each iteration's start VBL and cycle as well.
// UNITS:      Hatari VBLs; the digits are VBL differences; cycles since the VBL (512 per line).
// VALIDATION: every iteration must have exactly one start and one write, in order, the write
//             no earlier than the start (else exit 1). PACING_SABOTAGE=flip changes one digit;
//             --check must fail (and the part's frame gate with it).
// FALSE FINDING PREVENTED: a render model that assumes every iteration takes the same time,
//             which shows a frame of the new screen early or late wherever the original's CPU
//             ran long (430 plasma iterations: 36 short, 391 one frame, 3 two frames).
// STATUS:     2026-11-30.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const OUT = path.join(ROOT, 'web', 'js', 'pacing-data.js');
const check = process.argv.includes('--check');
// part -> the trace and the labels of its iteration start and base write
const PARTS = {
  plasma: { trace: 'plasmait', start: '$22976', write: '$229a8' },
  rotozoom: { trace: 'rotomark', start: 'init_rotozoom .ok', write: 'init_rotozoom .skipRoto', marks: { draw: 'drawPictureRoto', bars: 'moveRotoBars' } },
  // envmap: .kk is also the head of the wait loop (.tt), so its first hit is the render's end
  // tapetext: clearCanvas_text starts a pass (its call in init_tapetext, before the loop, is
  // skipped by `from`); $898d4 is tapetext_mainloop's `move.l screenpointer2,$ffff8200` (the
  // pass's end, copyLines, takes ~38,000 cycles: its entry alone puts some writes a frame early)
  tapetext: { trace: 'tapewr', start: 'clearCanvas_text', write: '$898d4', from: 11226, starts: true },
  // tunnel: the base write is the pass's first instruction after its wait, tunnelSequence's entry
  // right after it; .kk follows the render (27 of 441 passes start 4 VBLs after the last, not 3)
  tunnel: { trace: 'tunnelit', start: 'tunnelSequence', write: 'tunnel_mainloop .kk', starts: true },
  // polygons: $4f470 the instruction after polygons_mainloop's wait, $4f4b4 its base write
  polygons: { trace: 'polyit', start: '$4f470', write: '$4f4b4', starts: true },
  envmap: { trace: 'envmapit', start: 'envmap_mainloop .mainloop', write: 'envmap_mainloop .nn', marks: { done: 'envmap_mainloop .kk' }, firstOnly: true },
};

const out = {};
for (const [part, p] of Object.entries(PARTS)) {
  const file = path.join(ROOT, 'work', 'oracle', 'out', `pc-${p.trace}`, 'hits.txt');
  if (!fs.existsSync(file)) { console.error(`SKIP  no trace ${file} (trace-pc.sh)`); process.exit(77); }
  const hits = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => l.split(' ')).map(([v, c, ...n]) => ({ vbl: Number(v), cyc: Number(c), label: n.join(' ') }));
  const starts = []; const startCycles = []; let digits = ''; let open = null; const writeCycles = [];
  const marks = Object.fromEntries(Object.keys(p.marks ?? {}).map((k) => [k, []])); let seen = {};
  for (const h of hits) {
    if (p.from && h.vbl < p.from) continue;
    if (h.label === p.start) { if (open) { console.error(`FAIL  ${part}: two starts without a write (VBL ${open.vbl}, ${h.vbl})`); process.exit(1); } open = h; seen = {}; continue; }
    const mk = Object.entries(p.marks ?? {}).find(([, l]) => l === h.label);
    if (mk) {
      if (!open) { console.error(`FAIL  ${part}: ${h.label} outside an iteration (VBL ${h.vbl})`); process.exit(1); }
      if (seen[mk[0]] && !p.firstOnly) { console.error(`FAIL  ${part}: ${h.label} twice in one iteration (VBL ${h.vbl})`); process.exit(1); }
      seen[mk[0]] ??= [h.vbl - open.vbl, h.cyc]; continue;
    }
    if (h.label !== p.write) continue;
    if (!open) { console.error(`FAIL  ${part}: a base write with no start (VBL ${h.vbl})`); process.exit(1); }
    const d = h.vbl - open.vbl;
    if (d < 0 || d > 9) { console.error(`FAIL  ${part}: write ${d} VBLs after its start`); process.exit(1); }
    starts.push(open.vbl); startCycles.push(open.cyc); digits += String(d); writeCycles.push(h.cyc); open = null;
    for (const k of Object.keys(marks)) marks[k].push(seen[k] ?? 0);
  }
  if (process.env.PACING_SABOTAGE === 'flip') digits = (digits[0] === '1' ? '0' : '1') + digits.slice(1);
  out[part] = { firstStartVbl: starts[0], iterations: digits.length, delays: digits, writeCycles };
  if (p.marks) out[part].marks = marks;
  if (p.starts) { out[part].startVbls = starts; out[part].startCycles = startCycles; }
}
const text = `// pacing-data.js — GENERATED by work/tools/extract-pacing.mjs. Do not edit.
// Per main-loop part: the VBL its first iteration started in, and per iteration how many VBLs
// after its start the original's base write landed (OBSERVED: trace-pc.sh).
export const PACING = ${JSON.stringify(out, null, 1)};
`;
const summary = Object.entries(out).map(([k, v]) => `${k}: ${v.iterations} iterations from VBL ${v.firstStartVbl}`).join('; ');
if (check) {
  const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (have !== text) { console.log(`FAIL  pacing-data.js is not what the traces say (${summary})`); process.exit(1); }
  console.log(`PASS  pacing-data.js = the traces: ${summary}`); process.exit(0);
}
fs.writeFileSync(OUT, text);
console.log(`wrote web/js/pacing-data.js: ${summary}`);
