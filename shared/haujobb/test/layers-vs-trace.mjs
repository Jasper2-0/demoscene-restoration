#!/usr/bin/env node
// layers-vs-trace.mjs — check the SCRIPT reader against the RUNNING ORIGINAL.
//
//   node layers-vs-trace.mjs <layers.json> <script.txt>
//
// where layers.json comes from:
//   node tools/winebox/extract-layers.mjs <gl.log> --out layers.json
//
// hjb-vs-oracle.mjs proves two readers agree about scene FILES; geometry-vs-trace.mjs
// proves the mesh reader agrees with the executable. Neither says anything about the
// SHOW: which scenes and effects are drawn, in what order, at what size. That is what
// script.txt claims and what this checks.
//
// WHY A COUNT WOULD NOT DO. The triage validated the script reader on per-production
// counts — parts, [addpart]s, [addeffect]s — and it reproduced all of them while still
// being unable to render a correct frame, because the engine draws ONE chain in FILE
// order and the reader returned two order-free arrays. Counting cannot see an
// [addeffect] that draws before the [addpart]s written under it. The trace can: the
// frame loop emits glViewport + glPushMatrix + glClear(DEPTH) per link, so the layer
// SEQUENCE is observable from outside the program.
//
// AND THE VIEWPORT CARRIES THE [parameter] FLAG. It is positional and sticky in the
// parser — stamped into every record built after it — so a reader that returns a flat
// list of parameter names cannot say which links render at 512x256. Comparing the
// ordered viewport CLASSES (render-texture vs window) tests exactly that, and does it
// without hardcoding this machine's window size: the window size is read from the
// frame head, and only the 512x256 render-texture size is fixed, because
// render2texture's glCopyTexSubImage2D hardcodes it.
//
// Exit: 0 accounted for · 1 mismatch · 77 no trace data (absent)
import { readFileSync, existsSync } from 'node:fs';
import { parseScript } from '../js/script.js';

const [layersPath, scriptPath] = process.argv.slice(2);
if (!layersPath || !scriptPath) {
  console.error('usage: layers-vs-trace.mjs <layers.json> <script.txt>');
  process.exit(2);
}
if (!existsSync(layersPath)) {
  console.error(`no ${layersPath} — run tools/winebox/extract-layers.mjs first (absent)`);
  process.exit(77);
}
if (!existsSync(scriptPath)) {
  console.error(`no ${scriptPath} — rehydrate the original first (absent)`);
  process.exit(77);
}

const RENDER_TEXTURE = '512x256';   // hardcoded in render2texture's glCopyTexSubImage2D

const frames = JSON.parse(readFileSync(layersPath, 'utf8'));
if (!Array.isArray(frames) || !frames.length) {
  console.error(`${layersPath}: no frames — nothing to account for (absent)`);
  process.exit(77);
}
// Names are latin1: these scripts are DOS-era text and decoding as UTF-8 mangles them.
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });

// VALIDATION  LAYERS_TRACE_SABOTAGE=flat ignores the sticky [parameter] flag, so
//             every layer is predicted at window size and Genoaux's two 512x256
//             links go unexplained. =reorder appends the effects after the
//             addparts instead of interleaving them, which is the order-free shape
//             this reader had before 2026-08-27. =dropaddpart drops one [addpart]
//             from the chain. All three exit 1; the clean run exits 0. Measured
//             2026-08-27 against both the offset-0 and the seeked recording.
const SABOTAGE = process.env.LAYERS_TRACE_SABOTAGE ?? '';
if (SABOTAGE) {
  for (const part of script.parts) {
    if (SABOTAGE === 'flat') part.layers = part.layers.map((l) => ({ ...l, renderTexture: false }));
    if (SABOTAGE === 'reorder') {
      part.layers = [part.layers[0],
                     ...part.layers.slice(1).filter((l) => l.kind === 'scene'),
                     ...part.layers.slice(1).filter((l) => l.kind === 'effect')];
    }
    if (SABOTAGE === 'dropaddpart') {
      const i = part.layers.findIndex((l, n) => n > 0 && l.kind === 'scene');
      if (i > 0) part.layers.splice(i, 1);
    }
  }
}

const fail = [];

// The predicted chain of a part, as classes rather than pixel sizes. A layer is
// marked * when it is the one that copies the frame buffer, which is render2texture
// and nothing else — that is what pins the chain's alignment rather than its length.
const predict = (part) => part.layers
  .map((l) => (l.renderTexture ? 'rt' : 'win') + (l.kind === 'effect' && l.name.toLowerCase() === 'render2texture' ? '*' : ''))
  .join(' ');

const observe = (f) => f.layers
  .map((l) => (l.viewport === RENDER_TEXTURE ? 'rt' : l.viewport === f.viewport ? 'win' : `?${l.viewport}`) + (l.copyTex ? '*' : ''))
  .join(' ');

const predicted = new Map();   // chain -> [part index, ...]
for (const [i, part] of script.parts.entries()) {
  const c = predict(part);
  predicted.set(c, [...(predicted.get(c) ?? []), i]);
}

const seen = new Map();        // observed chain -> frame count
for (const f of frames) {
  const c = observe(f);
  seen.set(c, (seen.get(c) ?? 0) + 1);
}

console.log(`layers-vs-trace: ${frames.length} frames, ${seen.size} distinct layer chain(s)`);
console.log(`  script declares ${script.parts.length} part(s), ${predicted.size} distinct chain(s)`);

const matchedParts = new Set();
for (const [chain, n] of [...seen].sort((a, b) => b[1] - a[1])) {
  const owners = predicted.get(chain);
  if (!owners) {
    fail.push(`observed chain not predicted by any [part]: "${chain}" (${n} frames)`);
    console.log(`  ${String(n).padStart(5)} x  ${chain}   <- UNPREDICTED`);
    continue;
  }
  owners.forEach((i) => matchedParts.add(i));
  const who = owners.map((i) => script.parts[i].scene).join(' | ');
  console.log(`  ${String(n).padStart(5)} x  ${chain}   <- part ${owners.join(',')} ${who}` +
              (owners.length > 1 ? '  (ambiguous: parts share a chain shape)' : ''));
}

// Every layer the trace shows must be one the script named, and vice versa, per frame.
for (const [i, f] of frames.entries()) {
  const part = [...matchedParts].map((p) => script.parts[p]).find((p) => predict(p) === observe(f));
  if (!part) continue;                                   // already reported as unpredicted
  if (part.layers.length !== f.layers.length) {
    fail.push(`frame ${i}: ${f.layers.length} layers drawn, script declares ${part.layers.length}`);
  }
  const copies = f.layers.filter((l) => l.copyTex).length;
  const declared = part.layers.filter((l) => l.kind === 'effect' && l.name.toLowerCase() === 'render2texture').length;
  if (copies !== declared) {
    fail.push(`frame ${i}: ${copies} layer(s) copied the frame buffer, script declares ${declared} render2texture`);
  }
}

const unseen = script.parts.map((p, i) => i).filter((i) => !matchedParts.has(i));
if (unseen.length) {
  // Not a failure: a short recording need not reach every part. Say so out loud
  // rather than letting an unexercised part read as a checked one.
  console.log(`  parts not reached by this recording: ${unseen.map((i) => script.parts[i].scene).join(', ')}`);
}
if (matchedParts.size === 0) {
  console.error('no observed chain matches any declared part — the reader and the engine disagree entirely');
  process.exit(1);
}

if (fail.length) {
  for (const f of fail.slice(0, 20)) console.error(`FAIL: ${f}`);
  if (fail.length > 20) console.error(`... and ${fail.length - 20} more`);
  // Print what the reader DID predict. Without this a failure says only that the
  // engine drew something unexpected, and the whole point of the check is to say
  // which of order, count or [parameter] the reader got wrong.
  console.error('the reader predicted:');
  for (const [chain, owners] of predicted) {
    console.error(`  part ${owners.join(',')} ${owners.map((i) => script.parts[i].scene).join(' | ')}: ${chain}`);
  }
  process.exit(1);
}
console.log(`  every drawn layer chain is the one its [part] declares, in order`);
process.exit(0);
