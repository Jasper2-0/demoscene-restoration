#!/usr/bin/env node
// mips-vs-oracle.mjs — does the port's mip chain equal the one the original built?
//
//   node productions/wunderbar/work/verify/mips-vs-oracle.mjs [recordingDir ...]
//
// MODE:       CHECK — exits 1 if any byte of any level differs.
// OBSERVABLE: every level of every non-render-target 2D texture in the given oracle
//             recordings (default: all under work/oracle/out with a frame.json), as read
//             back from Direct3D, against web/js/engine/texture-data.js mipChain() applied
//             to the recording's own level 0.
// UNITS:      bytes; a texture counts once per distinct (name, size, level-0 hash).
//
// PAIRING AND COVERAGE: levels are paired by index, and the level COUNT must agree too.
//             The number of textures and levels checked is printed and must be non-zero.
// VALIDATION: MIPS_SABOTAGE=round uses (sum + 2) >> 2. Must exit 1.
// FALSE FINDING PREVENTED: "mipmaps are whatever the GPU generates". gl.generateMipmap
//             is implementation-defined; a port using it differs from the original on
//             every minified surface by a level or two per channel, everywhere, which a
//             frame comparison reports as a faint overall mismatch with no location.
// LIMITATIONS: includes the 1x1 and generated textures only trivially (one level). Says
//             nothing about level 0 itself, which is the decoder's or generator's output.
// STATUS:     gate, first run 2026-11-28.
// Exit: 0 pass · 1 fail · 77 no recordings present.
// EVIDENCE-TEST: wunderbar.engine-generators [PROVEN]
// test: mips-vs-oracle — evidence for wunderbar.engine-generators
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { mipChain } = await import(pathToFileURL(path.join(WORK, '..', 'web', 'js', 'engine', 'texture-data.js')));
const SABOTAGE = process.env.MIPS_SABOTAGE ?? '';
const base = path.join(WORK, 'oracle', 'out');
const dirs = process.argv.slice(2).length ? process.argv.slice(2)
  : (fs.existsSync(base) ? fs.readdirSync(base).map((d) => path.join(base, d)).filter((d) => fs.existsSync(path.join(d, 'frame.json'))) : []);
if (!dirs.length) { console.error('SKIP  no oracle recordings with a frame.json'); process.exit(77); }

const seen = new Set();
let textures = 0; let levels = 0; let failed = 0; let skippedLevels = 0;
for (const dir of dirs.sort()) {
  const frame = JSON.parse(fs.readFileSync(path.join(dir, 'frame.json'), 'utf8'));
  for (const [ptr, t] of Object.entries(frame.textures)) {
    if (t.renderTarget || t.kind !== '2d' || t.bytesPerPixel !== 4) continue;
    const read = (lv) => fs.readFileSync(path.join(dir, 'textures', `wbtex_${ptr}_0_${lv}.bin`));
    const l0 = read(0);
    const key = `${t.name}|${t.width}x${t.height}|${crypto.createHash('sha256').update(l0).digest('hex')}`;
    if (seen.has(key)) continue;
    seen.add(key); textures++;
    const chain = mipChain(new Uint8Array(l0), t.width, t.height);
    if (t.levels !== 1 && chain.length !== t.levels) { failed++; console.log(`FAIL  ${t.name}: original has ${t.levels} levels, port builds ${chain.length}`); continue; }
    for (let lv = 1; lv < t.levels; lv++) {
      // A level where one dimension of the full chain has already reached 0 (e.g. 640x480:
      // 480 >> 9 == 0) is NOT written by the engine: in texall the 1x1 level of five such
      // textures reads back as unrelated bytes (alpha 118 on opaque images). Uninitialised
      // memory is not reproducible and such a level is never sampled at 800x600; skipped,
      // and counted, rather than compared.
      if ((t.width >> lv) === 0 || (t.height >> lv) === 0) { skippedLevels++; continue; }
      const want = read(lv); let got = chain[lv].data;
      if (SABOTAGE === 'round') { const p = chain[lv - 1]; got = new Uint8Array(got.length); const w = chain[lv].width; const h = chain[lv].height;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) { const i = (xx, yy) => p.data[(Math.min(yy, p.height - 1) * p.width + Math.min(xx, p.width - 1)) * 4 + k]; got[(y * w + x) * 4 + k] = (i(2 * x, 2 * y) + i(2 * x + 1, 2 * y) + i(2 * x, 2 * y + 1) + i(2 * x + 1, 2 * y + 1) + 2) >> 2; } }
      levels++;
      let bad = want.length !== got.length ? -1 : 0;
      if (!bad) for (let i = 0; i < want.length; i++) if (want[i] !== got[i]) bad++;
      if (bad) { failed++; console.log(`FAIL  ${t.name} ${t.width}x${t.height} level ${lv}: ${bad < 0 ? 'size differs' : `${bad} of ${want.length} bytes differ`}`); break; }
    }
  }
}
if (!textures || !levels) { console.log(`FAIL  checked ${textures} textures and ${levels} levels — nothing was compared`); failed++; }
console.log(failed ? `FAIL  ${failed} problem(s)` : `PASS  ${levels} mip levels of ${textures} distinct textures from ${dirs.length} recording(s) are byte-identical (${skippedLevels} unwritten degenerate level(s) skipped)`);
process.exit(failed ? 1 : 0);
