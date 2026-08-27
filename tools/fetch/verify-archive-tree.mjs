#!/usr/bin/env node
// verify-archive-tree.mjs — prove a fetched archive IS the tree already on disk.
//
//   node tools/fetch/verify-archive-tree.mjs <archive.zip> <unpacked-dir>
//
// MODE:       CHECK — exits non-zero when the archive and the directory differ.
// OBSERVABLE: the sha256 of every member's bytes, against the sha256 of the file
//             at the same relative path on disk, both directions.
// UNITS:      files, and bytes within a file. Never counts, never sizes alone.
//
// WHY THIS EXISTS. Most of the Haujobb originals reached this machine as unpacked
// directories, and the triage drafts say so in as many words: "UNVERIFIED mapping:
// party archive (Content-Length 7085327); local dir contains ms2001.nfo …". Fetching
// the archive that a prod.json names does not make the mapping true — it makes it
// checkable. This is the check. Genoaux's prod.json already carries the result of
// doing it by hand ("archive VERIFIED byte-identical to the unpacked tree … 24
// files"); this makes that claim reproducible for the other eight.
//
// IT IS A BIJECTION, NOT A SPOT CHECK. Every member must match a file and every file
// must match a member. A one-directional check passes happily when the directory has
// content the archive never carried, which is exactly the failure mode here: several
// of these trees also hold a party-organiser insert or a scene.org banner that no
// group-dir archive contains, and that difference is a FINDING about which upload
// this tree came from, not noise to absorb.
//
// CASE IS COMPARED EXACTLY. The engines open `data\Star.jpg` while the archive holds
// `Data/Star.jpg`; on a case-insensitive volume a mismatch is invisible until the
// site is published on Linux. Members are matched by exact byte-for-byte path.
//
// VALIDATION: VERIFY_ARCHIVE_SABOTAGE=flip inverts one byte of one member before
//             hashing, so a tree that matches reports one MISMATCH and exits 1.
//             =drop hides one member, so the file on disk is reported EXTRA.
//             Both exit 1; a clean run exits 0.
//
// Exit: 0 identical · 1 any difference · 77 archive or directory absent
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const [archive, dir] = process.argv.slice(2);
if (!archive || !dir) {
  console.error('usage: verify-archive-tree.mjs <archive.zip> <unpacked-dir>');
  process.exit(2);
}
if (!existsSync(archive)) { console.error(`no ${archive} (absent)`); process.exit(77); }
if (!existsSync(dir)) { console.error(`no ${dir} (absent)`); process.exit(77); }

const SABOTAGE = process.env.VERIFY_ARCHIVE_SABOTAGE ?? '';
const sha = (buf) => createHash('sha256').update(buf).digest('hex');

// Read the archive through Python's zipfile rather than shelling out to unzip: it
// gives the member list and the member bytes without writing anything to disk, so a
// case-only collision cannot silently overwrite a sibling on a case-insensitive
// volume before the comparison ever runs.
const listing = execFileSync('python3', ['-c', `
import sys, zipfile, hashlib, json
out = {}
with zipfile.ZipFile(sys.argv[1]) as z:
    for i in z.infolist():
        if i.is_dir(): continue
        out[i.filename] = hashlib.sha256(z.read(i)).hexdigest()
json.dump(out, sys.stdout)
`, archive], { maxBuffer: 1 << 28, encoding: 'utf8' });

const members = JSON.parse(listing);
if (SABOTAGE === 'flip') {
  const k = Object.keys(members)[0];
  if (k) members[k] = sha(Buffer.from(members[k] + 'x'));
}
if (SABOTAGE === 'drop') {
  const k = Object.keys(members)[0];
  if (k) delete members[k];
}
if (!Object.keys(members).length) {
  console.error(`${archive}: no members (absent)`);
  process.exit(77);
}

// Every file on disk, relative to the tree root, with archive-style separators.
const onDisk = new Map();
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (e.name === '.DS_Store') continue;      // a macOS artifact, never in the upload
    onDisk.set(relative(dir, p).split(sep).join('/'), p);
  }
})(dir);

// The archives carry a top-level directory; the unpacked tree IS that directory.
// Strip one leading component when every member shares it, rather than assuming.
const tops = new Set(Object.keys(members).map((k) => k.split('/')[0]));
const strip = tops.size === 1 && Object.keys(members).every((k) => k.includes('/'));
const norm = (k) => (strip ? k.slice(k.indexOf('/') + 1) : k);

let match = 0;
const mismatched = [], missing = [], extra = [];
const claimed = new Set();
for (const [name, want] of Object.entries(members)) {
  const rel = norm(name);
  const path = onDisk.get(rel);
  if (!path) { missing.push(rel); continue; }
  claimed.add(rel);
  const got = sha(readFileSync(path));
  if (got === want) match++;
  else mismatched.push(rel);
}
for (const rel of onDisk.keys()) if (!claimed.has(rel)) extra.push(rel);

const total = Object.keys(members).length;
console.log(`verify-archive-tree: ${match}/${total} member(s) byte-identical to ${dir}`);
if (strip) console.log(`  (stripped the archive's single top-level directory "${[...tops][0]}/")`);

const say = (label, list) => {
  if (!list.length) return;
  console.error(`  ${label}: ${list.length}`);
  for (const f of list.slice(0, 12)) console.error(`    ${f}`);
  if (list.length > 12) console.error(`    … and ${list.length - 12} more`);
};
say('MISMATCH (same path, different bytes)', mismatched);
say('MISSING from the tree (in the archive only)', missing);
say('EXTRA in the tree (not in the archive)', extra);

if (mismatched.length || missing.length || extra.length) {
  console.error('the archive does not reproduce this tree — record what it is, do not pin it as identical');
  process.exit(1);
}
console.log('  every member is on disk and every file is in the archive, byte for byte');
process.exit(0);
