#!/usr/bin/env node
// unpack.mjs — build work/unpacked/hjb_liqu/ for Liquid... Wen?
//
//   node productions/liquid-wen/work/unpack.mjs
//
// TWO SOURCES, AND THE SPLIT IS THE OPPOSITE WAY ROUND FROM CHANNEL 5. Channel 5
// ships its textures and `script.txt` loose and its scenes in `data.rar`; Liquid ships
// its IMAGES loose in `data/` and puts the scenes AND BOTH SCRIPTS inside `liquid.wen`
// — a plain RAR 2.0 despite the extension. The executable's strings ask for
// `data\script.txt` and `data\script2.txt`, and neither is on disk; the engine opens
// the container for them at runtime.
//
// TWO SHOWS, ONE ASSET DECLARATION. `SCRIPT.TXT` is an mp3 show of 355 s over 46
// parts; `SCRIPT2.TXT` is an XM show of 238 s over 47. `SCRIPT2.TXT`'s `[scenes]` and
// `[textures]` sections are genuinely EMPTY — it draws 37 scenes and every one of them
// is declared by `SCRIPT.TXT`. That is ASSERTED below rather than assumed, because if
// it ever failed the second show would silently lose layers. Both soundtracks are
// kept, so either show can be driven from the same tree.
//
// THE RAR STEP NEEDS DOCKER and is therefore NOT hermetic. tools/rarbox/ runs two
// independent decoders and cross-checks them; on this container 75 of 87 members
// agreed byte-for-byte and TWELVE were produced by unrar alone with unar declining
// them — `Binary`, `Fog2`, `HERE`, `Kopuli`, `NOW`, `Rep`, `Small2`, `Target`,
// `Text12`, `Text15`, `Waves` and one more. Those are SINGLE-SOURCED and the manifest
// is the record of it. Because this step cannot run on a clean clone the extracted
// tree is COMMITTED; this script exists to reproduce and check it, not as a build
// dependency.
//
// `STAR.OB3` IS KEPT THOUGH NO SCRIPT NAMES IT. The engine loads it unconditionally
// as the geometry the droid/tunnel family replays, so it is a dependency of the
// effects rather than of the script. Channel 5 drops it because it has no effects at
// all; Liquid has fourteen effect layers across the two shows.
//
// Writes work/MANIFEST.sha256 over the result.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const workDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(workDir, '..', '..', '..');
const tree = join(repoRoot, 'originals', 'haujobb', 'hjb_liqu');
const outputDir = join(workDir, 'unpacked', 'hjb_liqu');
const dataOut = join(outputDir, 'Data');

if (!existsSync(tree)) {
  console.error('no original tree at originals/haujobb/hjb_liqu/ — run: node tools/fetch/originals.mjs liquid-wen');
  process.exit(1);
}

// The scenes and both scripts, out of liquid.wen, through the cross-checking extractor.
const rarTmp = join(workDir, '.rar-tmp');
rmSync(rarTmp, { recursive: true, force: true });
mkdirSync(rarTmp, { recursive: true });
try {
  execFileSync(join(repoRoot, 'tools', 'rarbox', 'rarbox.sh'),
    ['extract', join(tree, 'liquid.wen'), rarTmp], { stdio: 'inherit' });
} catch {
  console.error('rarbox failed — it needs Docker. The extracted tree is committed, so this is only needed to REBUILD it.');
  process.exit(1);
}

const pool = new Map();                       // lowercase name -> absolute source path
for (const dir of [join(tree, 'data'), rarTmp]) {
  for (const n of readdirSync(dir)) {
    if (statSync(join(dir, n)).isDirectory()) continue;
    const prev = pool.get(n.toLowerCase());
    if (prev && readFileSync(prev).compare(readFileSync(join(dir, n))) !== 0) {
      throw new Error(`${n} differs between data/ and liquid.wen — which one shipped is a question, not a default`);
    }
    pool.set(n.toLowerCase(), join(dir, n));
  }
}
const find = (n) => pool.get(String(n).toLowerCase()) ?? null;
const key = (p) => String(p).split(/[\\/]/).pop().replace(/\.[^.]*$/, '').toLowerCase();

const { parseScript } = await import(join(repoRoot, 'shared', 'haujobb', 'js', 'script.js'));
const scripts = new Map();
for (const name of ['SCRIPT.TXT', 'SCRIPT2.TXT']) {
  const src = find(name);
  if (!src) throw new Error(`${name} is not in liquid.wen`);
  scripts.set(name, { src, parsed: parseScript(readFileSync(src, 'latin1'), { source: name }) });
}

const declared = scripts.get('SCRIPT.TXT').parsed;
const second = scripts.get('SCRIPT2.TXT').parsed;

// THE ASSERTION THE SECOND SHOW RESTS ON. SCRIPT2 declares nothing and draws 37
// scenes; if any of them were outside SCRIPT.TXT's declaration the engine would never
// have loaded it, and a port reading SCRIPT2 alone would come up short without saying so.
{
  const have = new Set(declared.scenes.map((n) => n.toLowerCase()));
  const drawn = new Set();
  for (const p of second.parts) for (const l of p.layers) if (l.kind === 'scene') drawn.add(String(l.scene).toLowerCase());
  const missing = [...drawn].filter((n) => !have.has(n));
  if (missing.length) {
    throw new Error(`SCRIPT2.TXT draws ${missing.length} scene(s) SCRIPT.TXT does not declare: ${missing.join(', ')}`);
  }
  console.log(`unpack: SCRIPT2.TXT draws ${drawn.size} scene(s), all declared by SCRIPT.TXT`);
}

const wanted = new Set();
for (const n of declared.scenes) {
  if (!find(n)) throw new Error(`${n} is declared by SCRIPT.TXT and is in neither source`);
  wanted.add(n.toLowerCase());
}
for (const t of declared.textures) {
  const hit = [...pool.keys()].find((f) => key(f) === key(t.name));
  if (!hit) throw new Error(`${t.name} is declared by SCRIPT.TXT and is in neither source`);
  wanted.add(hit);
}
// Both soundtracks, and the effect geometry no script names. The audio is gitignored
// like every other production's, but has to be IN the tree or a local checkout plays
// silence and the show clock has nothing to anchor to.
for (const { parsed } of scripts.values()) {
  if (!parsed.music?.file) continue;
  const hit = find(parsed.music.file);
  if (!hit) throw new Error(`${parsed.music.file} is named by a script and is in neither source`);
  wanted.add(parsed.music.file.toLowerCase());
}
if (!find('STAR.OB3')) throw new Error('STAR.OB3 is not in data/ — the effect drawers replay it');
wanted.add('star.ob3');

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(dataOut, { recursive: true });
const manifest = [];
const add = (rel, buf) => {
  writeFileSync(join(outputDir, rel), buf);
  manifest.push(`${createHash('sha256').update(buf).digest('hex')}  unpacked/hjb_liqu/${rel}`);
};
for (const [name, { src }] of scripts) add(name.toLowerCase(), readFileSync(src));
for (const lower of [...wanted].sort()) {
  const src = pool.get(lower);
  // Names are written in the SOURCE's own casing: a script asks for `black.hjb`, the
  // container holds `Black.HJB`, and the same file appears in a third casing again.
  add(join('Data', src.split('/').pop()), readFileSync(src));
}
rmSync(rarTmp, { recursive: true, force: true });

// The real filenames, verbatim, for the page to resolve against. Windows did not care
// about case and HTTP does. See shared/haujobb/js/assets.js.
const shipped = readdirSync(dataOut).sort();
const lower = new Set();
for (const n of shipped) {
  const k = n.toLowerCase();
  if (lower.has(k)) throw new Error(`${n} collides with another entry differing only by case — resolution would depend on directory order`);
  lower.add(k);
}
writeFileSync(join(outputDir, 'index.json'), JSON.stringify({ data: shipped }, null, 1) + '\n');

writeFileSync(join(workDir, 'MANIFEST.sha256'), manifest.sort((a, b) => (a.slice(66) < b.slice(66) ? -1 : 1)).join('\n') + '\n');
console.log(`unpack: ${manifest.length} file(s) into unpacked/hjb_liqu/, manifest written`);
