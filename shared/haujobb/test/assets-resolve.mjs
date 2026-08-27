#!/usr/bin/env node
// assets-resolve.mjs — every name the script asks for must reach a file over HTTP.
//
//   node assets-resolve.mjs <script.txt> <data-dir> <index.json>
//
// MODE:       CHECK — exits 1 when a scripted name would 404 on a case-sensitive host.
// OBSERVABLE: for every texture, scene and soundtrack the script names, the filename
//             the resolver produces and whether that file exists with that exact casing.
// UNITS:      none; this is an existence-and-spelling check.
//
// WHY THIS IS A GATE. The engine ran on a case-insensitive filesystem. `script.txt`
// asks for `loading.jpg`, `Black.hjb` and `station.hjb`; the archives hold
// `Loading.jpg`, `Black.HJB` and `Station.HJB`. On Windows all of them open. Over HTTP
// all of them are 404, and the first one kills the page before it draws a pixel —
// which is exactly how this was found, by someone opening the page in a browser.
//
// 25 of the names across the two ported productions did not match a real filename.
//
// AND EVERY LOCAL CHECK PASSED, which is the part that makes it a gate rather than a
// fixed bug. macOS APFS is case-insensitive, so `fs.readFile` answers a request for
// `loading.jpg` with `Loading.jpg`, and a test server built on it inherits that.
// Genoaux had been green for a whole session while being broken for anyone serving
// from Linux or GitHub Pages. `tools/boot-check.mjs` is now case-sensitive on purpose
// and reports miscased requests separately; this gate is the hermetic half, so a
// fresh clone catches it with no browser at all.
//
// THE CHECK IS EXACT-CASED ON PURPOSE. It does not ask "does some file with this name
// ignoring case exist" — that is the question the broken version already answered yes
// to. It asks whether the string the page will put in a URL equals a real directory
// entry, byte for byte.
//
// VALIDATION: ASSETS_RESOLVE_SABOTAGE=nofold resolves names verbatim, the defect this
//             gate exists for. =stale drops the last entry from the index, so one name
//             silently falls through to its own basename. =lowercase writes the index
//             in lowercase, which resolves and then 404s. All exit 1; clean exits 0.
//
// Exit: 0 every name lands · 1 one does not · 77 inputs absent
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseScript } from '../js/script.js';
import { createAssetResolver, scriptAssetNames } from '../js/assets.js';

const [scriptPath, dataDir, indexPath] = process.argv.slice(2);
if (!scriptPath || !dataDir || !indexPath) {
  console.error('usage: assets-resolve.mjs <script.txt> <data-dir> <index.json>');
  process.exit(2);
}
for (const p of [scriptPath, dataDir, indexPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.ASSETS_RESOLVE_SABOTAGE ?? '';
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const index = JSON.parse(readFileSync(indexPath, 'utf8'));

// The directory is the authority. The index is a claim ABOUT the directory, and the
// first thing checked is that the claim is true — a stale index is its own defect and
// would otherwise be indistinguishable from a resolver bug.
const real = readdirSync(dataDir).sort();
let entries = [...(index.data ?? [])];
if (SABOTAGE === 'stale') entries = entries.slice(0, -1);
if (SABOTAGE === 'lowercase') entries = entries.map((n) => n.toLowerCase());

const fail = [];
const realSet = new Set(real);

// Soundtracks are gitignored in every production, so the tree a fresh clone builds
// has the index entry but not the file. That is expected and is not this gate's
// business; spelling still is.
const isMusic = (n) => /\.(mp3|wav|xm|mod)$/i.test(n);

{
  const claimed = new Set(index.data ?? []);
  for (const n of real) {
    if (!claimed.has(n) && !isMusic(n)) fail.push(`index.json omits ${n}, which is in the directory`);
  }
  for (const n of claimed) {
    if (!realSet.has(n) && !isMusic(n)) fail.push(`index.json claims ${n}, which is not in the directory`);
  }
}

const resolve = SABOTAGE === 'nofold'
  ? (n) => String(n).replace(/\\/g, '/').split('/').pop()
  : createAssetResolver(entries);

const names = scriptAssetNames(script);
let exact = 0;
for (const want of names) {
  const got = resolve(want);
  if (!realSet.has(got)) {
    if (isMusic(want) && entries.some((e) => e.toLowerCase() === String(want).toLowerCase())) continue;
    const near = real.find((r) => r.toLowerCase() === String(got).toLowerCase());
    fail.push(`script asks for "${want}" -> resolver gives "${got}" -> ${near ? `the file is named "${near}"` : 'no such file'}`);
    continue;
  }
  if (got === want) exact++;
}

console.log(`assets-resolve: ${names.length} scripted name(s), ${real.length} file(s) on disk`);
console.log(`  matched the script's own spelling  ${exact}`);
console.log(`  needed case folding                ${names.length - exact - fail.length}`);

if (!names.length) { console.error('FAIL precondition: the script names nothing'); process.exit(1); }
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} name(s) would 404 on a case-sensitive host`);
  for (const m of fail.slice(0, 12)) console.error('  ' + m);
  if (fail.length > 12) console.error(`  … and ${fail.length - 12} more`);
  process.exit(1);
}
console.log('  every scripted name resolves to a file with that exact spelling');
process.exit(0);
