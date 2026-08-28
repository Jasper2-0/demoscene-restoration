#!/usr/bin/env node
// extract-blend-leak.mjs — what the engine does NOT do between frames.
//
//   node extract-blend-leak.mjs <gl.log> --out oracle-blend-leak.json
//
// MODE:       EXTRACT — turns a recording into an artifact; it does not judge one.
// OBSERVABLE: every state call between the tunnel layer's LAST star and the FIRST
//             draw of the next frame, and whether any of them disables GL_BLEND.
// UNITS:      GL enum values and call names.
//
// WHY AN ABSENCE IS THE OBSERVABLE. The engine's display lists tidy up after
// themselves — an opaque material's list enables texture and cull, draws, and disables
// them again, and a blended material's list does the same for GL_BLEND. The `tunnel`
// effect is IMMEDIATE MODE and does not tidy up, and it is the last link in Genoaux's
// chain. Its glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA) therefore survives the frame
// boundary, and the first thing the next frame draws is Silhuets, whose opaque lists
// contain no blend call at all and simply inherit it.
//
// With alpha 1 that is `src + dst`, so an "opaque" BLACK mesh adds nothing and stops
// OCCLUDING. Silhuets' black silhouettes vanish, its white sphere saturates, and the
// render-to-texture capture that Tunnel_Plane resamples is a far brighter image. It is
// most of the difference between the port and the original, it exists only from FRAME
// TWO, and a port that defensively resets blend never sees it.
//
// Exit: 0 wrote the artifact · 2 bad invocation · 77 no tunnel layer in the recording
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args.find((a) => !a.startsWith('--'));
const outArg = args.find((a) => a.startsWith('--out'));
const outPath = outArg?.includes('=') ? outArg.split('=')[1] : args[args.indexOf(outArg) + 1];
if (!logPath || !outPath) {
  console.error('usage: extract-blend-leak.mjs <gl.log> --out <oracle-blend-leak.json>');
  process.exit(2);
}

const lines = readFileSync(logPath, 'utf8').split('\n').map((l) => l.split(':opengl:').pop().trim());
const tunnelAt = lines.findIndex((l) => /glBlendFunc sfactor 770, dfactor 770/.test(l));
if (tunnelAt < 0) { console.error(`${logPath}: no tunnel layer (absent)`); process.exit(77); }

const bf = /glBlendFunc sfactor (\d+), dfactor (\d+)/.exec(lines[tunnelAt]);
// the last star of that layer, then forward to the next frame's first glCallList
let lastStar = tunnelAt;
for (let i = tunnelAt; i < lines.length; i++) {
  if (/glCallList list 2\b/.test(lines[i])) lastStar = i;
  const m = /glClear mask (\d+)/.exec(lines[i]);
  if (m && (Number(m[1]) & 16384) && lastStar > tunnelAt) break;
}
const between = [];
let firstDraw = -1;
for (let i = lastStar + 1; i < lines.length; i++) {
  const l = lines[i];
  if (/^gl(Enable|Disable|DepthMask|BlendFunc|Clear|ClearColor|Viewport|MatrixMode|LoadIdentity|MultMatrix|CallList|ShadeModel)/.test(l)) between.push(l);
  if (/glCallList list \d+/.test(l)) { firstDraw = Number(/list (\d+)/.exec(l)[1]); break; }
}
const disables = between.filter((l) => /gl(Enable|Disable) cap 3042/.test(l));

// and whether the list that is drawn first touches GL_BLEND at all
let inList = null, listTouchesBlend = false, found = false;
for (const l of lines) {
  const m = /glNewList list (\d+)/.exec(l);
  if (m) { inList = Number(m[1]); continue; }
  if (/glEndList/.test(l)) { if (inList === firstDraw) found = true; inList = null; continue; }
  if (inList === firstDraw && /cap 3042|glBlendFunc/.test(l)) listTouchesBlend = true;
}

const out = {
  source: logPath.split('/').slice(-2).join('/'),
  tunnelBlend: { sfactor: Number(bf[1]), dfactor: Number(bf[2]) },
  // The whole point: this array is EMPTY. It is recorded so the claim is falsifiable.
  blendCallsBetweenFramesv: disables,
  blendDisabledBeforeNextDraw: disables.some((l) => /glDisable cap 3042/.test(l)),
  callsBetween: between,
  firstDrawOfNextFrame: firstDraw,
  firstDrawListFound: found,
  firstDrawListTouchesBlend: listTouchesBlend,
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`extract-blend-leak: tunnel blends ${out.tunnelBlend.sfactor}/${out.tunnelBlend.dfactor}`);
console.log(`  ${between.length} state call(s) between its last star and the next frame's first draw (list ${firstDraw})`);
console.log(`  GL_BLEND disabled in that gap: ${out.blendDisabledBeforeNextDraw}`);
console.log(`  that list touches GL_BLEND at all: ${out.firstDrawListTouchesBlend} (list body found: ${out.firstDrawListFound})`);
for (const l of between) console.log(`    ${l.slice(0, 72)}`);
process.exit(0);
