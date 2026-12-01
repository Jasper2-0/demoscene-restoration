// unpack.mjs — repeatable extraction of push_the_tempo_by_solar.zip into unpacked/push-the-tempo.
//
//   node productions/push-the-tempo/work/unpack.mjs            # extract + write MANIFEST.sha256
//   node productions/push-the-tempo/work/unpack.mjs --verify   # check an existing extraction
//
// The release is the authors' data directory zipped as it stood (loose XML / HLSL / PNG /
// OGG beside the exe), so extraction is one unzip — plus one step wunderbar did not need:
// "Push the tempo.exe" is packed with UPX 1.07, and the code can only be read unpacked.
// `upx -d` writes the unpacked image BESIDE the packed one as ptt.unpacked.exe; the packed
// original is kept byte for byte (it is what runs under Wine, and what the archive hash
// covers). Both are in MANIFEST.sha256, so an unpacker that changes its output is caught.
// It refuses an archive whose SHA-256 is not the one pinned in prod.json.
//
// MODE:       EXTRACT (default) / CHECK (--verify).
// OBSERVABLE: the pinned archive; `upx -d` output.
// UNITS:      files, SHA-256.
// Exit: 0 ok · 1 archive or extraction differs from the pinned one · 2 archive absent.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(WORK, '..', '..', '..');
const OUT = path.join(WORK, 'unpacked', 'push-the-tempo');
const MANIFEST = path.join(WORK, 'MANIFEST.sha256');
const verify = process.argv.includes('--verify');

const sha256 = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

if (!verify) {
  const prod = JSON.parse(fs.readFileSync(path.join(WORK, '..', 'prod.json'), 'utf8'));
  const entry = prod.originals[0];
  const zip = path.join(REPO, entry.path);
  if (!fs.existsSync(zip)) {
    console.error(`missing ${entry.path} — rehydrate: node tools/fetch/originals.mjs push-the-tempo`);
    process.exit(2);
  }
  const got = sha256(zip);
  if (got !== entry.sha256) {
    console.error(`${entry.path}: sha256 ${got} is not the pinned ${entry.sha256}`);
    process.exit(1);
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  execFileSync('unzip', ['-q', zip, '-d', OUT]);
  const exe = path.join(OUT, 'Push_the_tempo_by_Solar', 'Push the tempo.exe');
  execFileSync('upx', ['-q', '-d', exe, '-o', path.join(OUT, 'Push_the_tempo_by_Solar', 'ptt.unpacked.exe')]);
}

if (!fs.existsSync(OUT)) {
  console.error('no extraction at work/unpacked/push-the-tempo — run without --verify first');
  process.exit(1);
}
const lines = walk(OUT).map((f) => `${sha256(f)}  ${path.relative(WORK, f).split(path.sep).join('/')}`);

if (verify) {
  const want = fs.readFileSync(MANIFEST, 'utf8').trim().split('\n');
  if (want.length !== lines.length || want.some((l, i) => l !== lines[i])) {
    console.error('MANIFEST MISMATCH — extraction differs from the recorded one');
    process.exit(1);
  }
  console.log(`verified ${lines.length} files against MANIFEST.sha256`);
} else {
  fs.writeFileSync(MANIFEST, lines.join('\n') + '\n');
  console.log(`extracted ${lines.length} files, wrote MANIFEST.sha256`);
}
