#!/usr/bin/env node

// make-manifest.mjs — build the web asset manifest from BOTH containers.
//
//   node work/tools/make-manifest.mjs [--out web/assets.json]
//
// The page resolves names through shared/asset-catalog.js, which folds case and
// indexes bare basenames. That matters here: the director scripts refer to
// assets in mixed case and DOS 8.3 form (`scene1.exp`, `SCENE1.EXP`), while the
// container's own directory is upper case. Rather than normalise at every call
// site, the manifest records the container's spelling and lets the catalog fold.
//
// BOTH builds are listed. The port targets the final release, but the party
// build is the one that won the compo and is kept loadable; three assets were
// genuinely re-exported between them (DOFTXT1.RAW, TRIBES.PIC, SCENE1.EXP —
// their compressed streams differ, not just their packing), so a manifest that
// silently merged the two would hide a real difference.
//
// The manifest carries the container's own metadata rather than re-deriving it:
// `codec` is the container's codec tag, which OUTRANKS the file extension (five
// entries named *.PNG hold JPEG streams and one named *.UNR holds a PNG), so a
// loader that dispatches on the extension would hand the wrong decoder the
// wrong bytes.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const work = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const outArg = args.indexOf('--out');
const out = outArg >= 0 ? args[outArg + 1] : join(work, '..', 'web', 'assets.json');

const BUILDS = [
  { build: 'final', dir: 'unpacked/tribes_tp7', container: 'TRIBES.TP7' },
  { build: 'party', dir: 'unpacked/engine_arc', container: 'ENGINE.ARC' },
];

// codec tag -> the decoder the page must use. Named for what the bytes ARE,
// not for what the entry is called.
const DECODER = { j: 'jpeg', p: 'png', 0: 'raw', 2: 'raw', 3: 'raw' };

const assets = [];
const seen = new Map();
for (const { build, dir, container } of BUILDS) {
  const indexPath = join(work, dir, 'index.json');
  if (!existsSync(indexPath)) {
    throw new Error(`${indexPath} missing — run: node productions/tribes/work/unpack.mjs`);
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  for (const e of index.entries) {
    assets.push({
      build,
      container,
      name: e.name,
      path: `${dir}/${e.file}`,
      decoder: DECODER[e.codec] ?? 'raw',
      codec: e.codec,
      bytes: e.sizeUncompressed,
    });
    const key = `${build}:${e.name.toLowerCase()}`;
    if (seen.has(key)) throw new Error(`duplicate asset ${key}`);
    seen.set(key, true);
  }
}

const manifest = { production: 'tribes', builds: BUILDS.map((b) => b.build), assets };
writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`);

const per = {};
for (const a of assets) per[a.build] = (per[a.build] ?? 0) + 1;
console.log(`wrote ${out}: ${assets.length} assets (${Object.entries(per).map(([k, v]) => `${k} ${v}`).join(', ')})`);
