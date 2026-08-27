#!/usr/bin/env node
// unpack.mjs — build work/unpacked/hjb_ch5/ for Channel 5 Sequence.
//
//   node productions/channel-5-sequence/work/unpack.mjs
//
// TWO SOURCES, AND ONLY ONE OF THEM IS A ZIP. Channel 5 ships its textures and
// `script.txt` LOOSE beside the executable, and its scenes inside `data.rar`. That is
// not a local unpacking artefact: the party upload itself carries 43 `Data/` members
// alongside `data.rar` (verified byte-identical in both directions by
// tools/fetch/verify-archive-tree.mjs — see prod.json). So the loose half is copied
// and the RAR half is extracted.
//
// THE RAR STEP NEEDS DOCKER and is therefore NOT hermetic. tools/rarbox/ runs two
// independent decoders and cross-checks them; on this corpus 24 of 25 members agreed
// byte-for-byte and `Poem.HJB` was produced by unrar alone, with unar declining it.
// That file is single-sourced and the manifest is the record of it. Because this step
// cannot run on a clean clone, the extracted tree is COMMITTED — the gates and the
// site read tracked files only, and this script exists to reproduce and check them
// rather than to be a build dependency.
//
// ONLY WHAT THE SHOW LOADS is kept: the 17 scenes, 37 textures and the soundtrack
// `script.txt` names. Eight further scenes and several images sit in the sources
// unused. The mp3 is written into the tree — a checkout without it plays silence and
// gives the show clock nothing to anchor to — but gitignored, the way every other
// production's soundtrack is.
//
// Writes work/MANIFEST.sha256 over the result.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const workDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(workDir, '..', '..', '..');
const tree = join(repoRoot, 'originals', 'haujobb', 'channel', 'Satellite');
const outputDir = join(workDir, 'unpacked', 'hjb_ch5');
const dataOut = join(outputDir, 'Data');

if (!existsSync(tree)) {
  console.error(`no original tree at originals/haujobb/channel/ — run: node tools/fetch/originals.mjs channel-5-sequence`);
  process.exit(1);
}

// The scenes, out of data.rar, through the cross-checking extractor.
const rarTmp = join(workDir, '.rar-tmp');
rmSync(rarTmp, { recursive: true, force: true });
mkdirSync(rarTmp, { recursive: true });
try {
  execFileSync(join(repoRoot, 'tools', 'rarbox', 'rarbox.sh'),
    ['extract', join(tree, 'data.rar'), rarTmp], { stdio: 'inherit' });
} catch {
  console.error('rarbox failed — it needs Docker. The extracted tree is committed, so this is only needed to REBUILD it.');
  process.exit(1);
}

// What the show actually loads, read out of the script rather than guessed.
const script = readFileSync(join(tree, 'script.txt'), 'latin1');
const { parseScript } = await import(join(repoRoot, 'shared', 'haujobb', 'js', 'script.js'));
const s = parseScript(script, { source: 'script.txt' });
const key = (p) => String(p).split(/[\\/]/).pop().replace(/\.[^.]*$/, '').toLowerCase();

const pool = new Map();                       // lowercase name -> absolute source path
for (const [dir, names] of [[join(tree, 'Data'), readdirSync(join(tree, 'Data'))], [rarTmp, readdirSync(rarTmp)]]) {
  for (const n of names) {
    if (statSync(join(dir, n)).isDirectory()) continue;
    const prev = pool.get(n.toLowerCase());
    if (prev && readFileSync(prev).compare(readFileSync(join(dir, n))) !== 0) {
      throw new Error(`${n} differs between the loose tree and data.rar — which one shipped is a question, not a default`);
    }
    pool.set(n.toLowerCase(), join(dir, n));
  }
}

const wanted = new Set();
for (const n of s.scenes) wanted.add(n.toLowerCase());
// The soundtrack too. It is gitignored like every other production's, so it does not
// enter git — but it has to be IN the tree, or a local checkout plays silence and the
// show clock has nothing to anchor to.
if (s.music?.file) {
  const hit = [...pool.keys()].find((f) => f === s.music.file.toLowerCase());
  if (!hit) throw new Error(`${s.music.file} is named by the script and is in neither source`);
  wanted.add(hit);
}
for (const t of s.textures) {
  const hit = [...pool.keys()].find((f) => key(f) === key(t.name));
  if (!hit) throw new Error(`${t.name} is named by the script and is in neither source`);
  wanted.add(hit);
}

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(dataOut, { recursive: true });
const manifest = [];
const add = (rel, buf) => {
  writeFileSync(join(outputDir, rel), buf);
  manifest.push(`${createHash('sha256').update(buf).digest('hex')}  unpacked/hjb_ch5/${rel}`);
};
add('script.txt', readFileSync(join(tree, 'script.txt')));
for (const lower of [...wanted].sort()) {
  const src = pool.get(lower);
  if (!src) throw new Error(`${lower} is named by the script and is in neither source`);
  // Names are written in the source's own casing: the engine opens `data\Star.jpg`,
  // the archive holds `Data/Star.jpg`, and the script uses a third casing again.
  add(join('Data', src.split('/').pop()), readFileSync(src));
}
rmSync(rarTmp, { recursive: true, force: true });

// The real filenames, verbatim, for the page to resolve against. script.txt asks for
// `loading.jpg` and `station.hjb` while the archives hold `Loading.jpg` and
// `Station.HJB`; Windows did not care and HTTP does. See shared/haujobb/js/assets.js.
const shipped = readdirSync(dataOut).sort();
const lower = new Set();
for (const n of shipped) {
  const k = n.toLowerCase();
  if (lower.has(k)) throw new Error(`${n} collides with another entry differing only by case — resolution would depend on directory order`);
  lower.add(k);
}
writeFileSync(join(outputDir, 'index.json'), JSON.stringify({ data: shipped }, null, 1) + '\n');

writeFileSync(join(workDir, 'MANIFEST.sha256'), manifest.sort((a, b) => a.slice(66) < b.slice(66) ? -1 : 1).join('\n') + '\n');
console.log(`unpack: ${manifest.length} file(s) into unpacked/hjb_ch5/, manifest written`);
