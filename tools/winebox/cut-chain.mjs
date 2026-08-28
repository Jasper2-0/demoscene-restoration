#!/usr/bin/env node
// cut-chain.mjs — truncate a production's layer chain so the ORIGINAL can be captured
// one link at a time.
//
//   node cut-chain.mjs <demo-dir> <out-dir> --keep 2 [--part 0] [--scene Black.hjb]
//   node cut-chain.mjs <demo-dir> <out-dir> --all            (writes one dir per prefix)
//
// MODE:       BUILD — writes a runnable copy of the demo; it measures nothing.
// OBSERVABLE: none. Its output is an input to shot.sh.
// UNITS:      `--keep N` keeps chain links 0..N of the chosen part.
//
// WHY THIS EXISTS. A port and an original can be compared frame to frame, but a
// DIFFERENCE tells you nothing about which layer caused it. Rendering the port's layers
// in isolation does not help either: a render-to-texture link's output is only visible
// through the layer that samples it, so an isolated layer is not "the composite minus
// the others". The way to attribute a layer is to truncate BOTH sides to the same
// length — `?upto=N` on the port, and this on the original.
//
// It is what found the blend leak. Appending the tunnel to different prefixes made it
// look as though the effect added +52.4 or +47.5 to the same rectangle while, drawn
// over a black scene, its own light is only +6.4 — which is only possible if the layers
// BEFORE it were drawing differently, which is what a leaked GL_BLEND does.
//
// AND CROP THE WINDOW BEFORE COMPARING. shot.sh grabs the whole 1024x768 root; reading
// that with a 632x453 stride reports a number that looks plausible and is not the
// picture. It is how a +52.4 here was first published as +163.0.
//
// A CUT IS NOT A SUBTRACTION. `full − cut5` is not the last link's contribution: it is
// that link PLUS whatever its state does to the next frame. Read the cumulative rows,
// and get a single layer's own output by giving it a chain of its own (`--scene` swaps
// the part's scene for something inert, so `--keep 0 --scene Black.hjb` plus one effect
// isolates that effect).
//
// Exit: 0 wrote the variants · 2 bad invocation · 77 no script.txt in <demo-dir>
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };
const has = (n) => argv.includes(`--${n}`);
const [demoDir, outDir] = argv.filter((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1]?.startsWith('--') !== true);
if (!demoDir || !outDir) {
  console.error('usage: cut-chain.mjs <demo-dir> <out-dir> --keep N [--part N] [--scene NAME] | --all');
  process.exit(2);
}
const scriptName = readdirSync(demoDir).find((f) => /^script\.txt$/i.test(f));
if (!scriptName) { console.error(`${demoDir}: no script.txt (absent)`); process.exit(77); }

const raw = readFileSync(join(demoDir, scriptName), 'latin1');
const lines = raw.split('\n');
const blocks = [];
let cur = null;
for (const l of lines) {
  if (/^\s*\[[a-z0-9]+\]\s*$/i.test(l.trim())) { if (cur) blocks.push(cur); cur = [l]; }
  else if (cur) cur.push(l); else cur = [l];
}
if (cur) blocks.push(cur);
const tagOf = (b) => (/^\s*\[([a-z0-9]+)\]/i.exec(b[0].trim())?.[1] ?? '').toLowerCase();

const partIdx = blocks.map((b, i) => (tagOf(b) === 'part' ? i : -1)).filter((i) => i >= 0);
const PART = Number(flag('part', '0'));
if (!(PART < partIdx.length)) { console.error(`no part ${PART} (there are ${partIdx.length})`); process.exit(2); }
const from = partIdx[PART];
const to = partIdx[PART + 1] ?? blocks.length;

const chain = [];
for (let i = from; i < to; i++) if (['part', 'addpart', 'addeffect'].includes(tagOf(blocks[i]))) chain.push(i);

function build(keep, sceneSwap) {
  const out = [];
  let link = 0;
  for (let i = 0; i < blocks.length; i++) {
    const t = tagOf(blocks[i]);
    if (i < from || i >= to) { out.push(blocks[i]); continue; }
    // [parameter] is sticky state and is always kept, whatever is cut around it.
    if (t === 'parameter') { out.push(blocks[i]); continue; }
    if (['part', 'addpart', 'addeffect'].includes(t)) {
      if (link <= keep) {
        let b = blocks[i];
        if (t === 'part' && sceneSwap) {
          b = [...b];
          for (let j = 1; j < b.length; j++) if (b[j].trim()) { b[j] = sceneSwap; break; }
        }
        out.push(b);
      }
      link += 1;
      continue;
    }
    out.push(blocks[i]);
  }
  return out.map((b) => b.join('\n')).join('\n');
}

const write = (keep, dir) => {
  if (existsSync(dir)) rmSync(dir, { recursive: true });
  mkdirSync(dir, { recursive: true });
  cpSync(demoDir, dir, { recursive: true });
  writeFileSync(join(dir, scriptName), build(keep, flag('scene')), 'latin1');
  return dir;
};

console.log(`cut-chain: part ${PART} has ${chain.length} link(s); [parameter] blocks are kept in every variant`);
if (has('all')) {
  for (let k = 0; k < chain.length; k++) console.log(`  ${write(k, `${outDir}-cut${k}`)}  links 0..${k}`);
} else {
  const keep = Number(flag('keep', '0'));
  console.log(`  ${write(keep, outDir)}  links 0..${keep}${flag('scene') ? `, part scene swapped for ${flag('scene')}` : ''}`);
}
process.exit(0);
