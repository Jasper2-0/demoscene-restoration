// unpack.mjs — repeatable extraction of motus's three pinned inputs into work/unpacked/.
//
//   node productions/motus/work/unpack.mjs            # extract + write MANIFEST.sha256
//   node productions/motus/work/unpack.mjs --verify   # check an existing extraction
//
// PURPOSE / INVOCATION: as above. Three inputs, all pinned in prod.json originals[]:
//   unpacked/rel/  motus.zip, the party release (MOTUS.TOS, MOTUS.SND, README.TXT,
//                  screen.png). MOTUS.TOS is packed with UPX 3.95, which handles Atari TOS
//                  executables; `upx -d` writes rel/motus.unpacked.tos beside it and the
//                  packed original is kept byte for byte.
//   unpacked/src/  the authors' public source at the pinned commit (GitHub archive zip).
//   unpacked/msa/  motus1mb.msa, the "final version (1mb)" floppy image, copied as is.
// MODE:       EXTRACT (default) / CHECK (--verify).
// OBSERVABLE: the pinned archives; `upx -d` output.
// UNITS:      files, SHA-256.
// It refuses an archive whose SHA-256 is not the one pinned in prod.json.
// Exit: 0 ok · 1 archive or extraction differs from the pinned one · 2 archive absent.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WORK = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(WORK, '..', '..', '..');
const OUT = path.join(WORK, 'unpacked');
const MANIFEST = path.join(WORK, 'MANIFEST.sha256');
const verify = process.argv.includes('--verify');

const sha256 = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  .flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

if (!verify) {
  const prod = JSON.parse(fs.readFileSync(path.join(WORK, '..', 'prod.json'), 'utf8'));
  const pinned = (suffix) => {
    const entry = prod.originals.find((o) => o.path.endsWith(suffix));
    const file = path.join(REPO, entry.path);
    if (!fs.existsSync(file)) { console.error(`missing ${entry.path} — rehydrate: node tools/fetch/originals.mjs motus`); process.exit(2); }
    const got = sha256(file);
    if (got !== entry.sha256) { console.error(`${entry.path}: sha256 ${got} is not the pinned ${entry.sha256}`); process.exit(1); }
    return file;
  };
  const rel = pinned('motus.zip'); const msa = pinned('motus1mb.msa'); const src = pinned('motuspublic-e99f4e2.zip');
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const d of ['rel', 'src', 'msa']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  execFileSync('unzip', ['-q', rel, '-d', path.join(OUT, 'rel')]);
  execFileSync('unzip', ['-q', src, '-d', path.join(OUT, 'src')]);
  fs.copyFileSync(msa, path.join(OUT, 'msa', 'motus1mb.msa'));
  execFileSync('upx', ['-q', '-d', path.join(OUT, 'rel', 'motus', 'MOTUS.TOS'), '-o', path.join(OUT, 'rel', 'motus.unpacked.tos')]);
}

if (!fs.existsSync(OUT)) { console.error('no extraction at work/unpacked — run without --verify first'); process.exit(1); }
const lines = walk(OUT).filter((f) => !f.includes(`${path.sep}build${path.sep}`))
  .map((f) => `${sha256(f)}  ${path.relative(WORK, f).split(path.sep).join('/')}`);
if (verify) {
  const want = fs.readFileSync(MANIFEST, 'utf8').trim().split('\n');
  if (want.length !== lines.length || want.some((l, i) => l !== lines[i])) { console.error('MANIFEST MISMATCH — extraction differs from the recorded one'); process.exit(1); }
  console.log(`verified ${lines.length} files against MANIFEST.sha256`);
} else {
  fs.writeFileSync(MANIFEST, lines.join('\n') + '\n');
  console.log(`extracted ${lines.length} files, wrote MANIFEST.sha256`);
}
