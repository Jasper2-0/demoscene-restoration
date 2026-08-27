#!/usr/bin/env node
// extract-overlay.mjs — pull the fullscreen overlay's draws out of a +opengl recording.
//
//   node extract-overlay.mjs <gl.log> --out overlay.json [--groups N]
//
// MODE:       EXTRACT — reads a recording, writes an oracle artifact. Not a check.
// OBSERVABLE: the ortho box, and per tile the bound texture plus four
//             (x, y, z, s, t) vertices, in submission order.
// UNITS:      window pixels for x and y, texture fractions for s and t, and the
//             recording's own device units for the ortho box.
//
// WHAT AN OVERLAY GROUP LOOKS LIKE. glMatrixMode(GL_PROJECTION=5889), glPushMatrix,
// glLoadIdentity, glOrtho — then state, then four glBegin(GL_QUADS=7) blocks each
// preceded by its own glBindTexture. That bracket is what this keys on; the engine
// emits no other glOrtho, so the ortho IS the marker.
//
// POSITIONS ARE KEPT IN PIXELS, NOT NORMALISED. The recording's window is 632x453 —
// the Xvfb client area under Wine, not an aspect the engine chose — so normalising
// here would bake this recording's window into the artifact. The gate divides by the
// ortho box it also reads, which keeps the window out of the comparison.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args[0];
const out = args[args.indexOf('--out') + 1];
const maxGroups = args.includes('--groups') ? Number(args[args.indexOf('--groups') + 1]) : Infinity;
if (!logPath || !args.includes('--out')) {
  console.error('usage: extract-overlay.mjs <gl.log> --out <overlay.json> [--groups N]');
  process.exit(2);
}

const num = (line, key) => {
  const m = line.match(new RegExp(`${key} (-?[0-9.]+)`));
  return m ? Number(m[1]) : null;
};

const lines = readFileSync(logPath, 'utf8').split('\n');
const groups = [];
let g = null, quad = null, boundTex = null, pendingUV = null;

for (const raw of lines) {
  const i = raw.indexOf(':opengl:');
  if (i < 0) continue;
  const line = raw.slice(i + 8);

  if (line.startsWith('glOrtho')) {
    if (groups.length >= maxGroups) break;
    g = {
      ortho: {
        left: num(line, 'left'), right: num(line, 'right'),
        bottom: num(line, 'bottom'), top: num(line, 'top'),
        near: num(line, 'zNear'), far: num(line, 'zFar'),
      },
      state: [], tiles: [],
    };
    continue;
  }
  if (!g) continue;

  if (line.startsWith('glBindTexture')) { boundTex = num(line, 'texture'); continue; }
  if (line.startsWith('glBegin')) {
    if (num(line, 'mode') === 7) quad = { texture: boundTex, verts: [] };
    continue;
  }
  if (line.startsWith('glTexCoord2f')) { pendingUV = [num(line, 's'), num(line, 't')]; continue; }
  if (line.startsWith('glVertex3f')) {
    if (quad) quad.verts.push({ x: num(line, 'x'), y: num(line, 'y'), z: num(line, 'z'), s: pendingUV?.[0], t: pendingUV?.[1] });
    continue;
  }
  if (line.startsWith('glEnd')) {
    if (quad) g.tiles.push(quad);
    quad = null;
    // Four tiles close the group. Anything after belongs to the next thing the
    // engine does — the display list it compiles right after, for one.
    if (g.tiles.length === 4) { groups.push(g); g = null; }
    continue;
  }
  // State between the ortho and the first quad, kept verbatim so the gate can say
  // what the original enabled without this file deciding what matters.
  if (g.tiles.length === 0 && /^gl(Enable|Disable|DepthMask|Color4f|ShadeModel|ActiveTextureARB)\b/.test(line)) {
    g.state.push(line.trim());
  }
}

if (!groups.length) { console.error(`${logPath}: no overlay group found`); process.exit(1); }

// Every group in a recording is the same four quads; keep the first verbatim and
// assert the rest agree, so the artifact stays small without hiding variation.
const key = (x) => JSON.stringify(x.tiles.map((t) => t.verts));
const first = key(groups[0]);
const varying = groups.filter((x) => key(x) !== first).length;

writeFileSync(out, JSON.stringify({
  source: logPath.split('/').slice(-2).join('/'),
  groups: groups.length,
  groupsDifferingFromFirst: varying,
  ortho: groups[0].ortho,
  state: groups[0].state,
  tiles: groups[0].tiles,
}, null, 2) + '\n');

console.log(`extract-overlay: ${groups.length} overlay group(s), ${varying} differing from the first`);
console.log(`  ortho ${JSON.stringify(groups[0].ortho)}`);
console.log(`  textures in submission order: ${groups[0].tiles.map((t) => t.texture).join(', ')}`);
console.log(`  wrote ${out}`);
