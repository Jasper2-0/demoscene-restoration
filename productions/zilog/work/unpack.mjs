#!/usr/bin/env node

// Zilog — repeatable release and data.dat extraction.
//
// Rehydrate first with `node tools/fetch/originals.mjs zilog`. The Win32 port
// is the primary executable oracle because it preserves the software renderer
// in a compact, conventional PE and moves the release payload to data.dat.

import {
  existsSync, mkdirSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createZilogPack } from '../web/js/pack.js';

const workDir = dirname(fileURLToPath(import.meta.url));
const originalsDir = join(workDir, '..', '..', '..', 'originals', 'sunflower');
const sourceDir = join(workDir, 'src');
const unpackedDir = join(workDir, 'unpacked');

const archives = [
  { archive: 'zilog_win32.zip', destination: join(sourceDir, 'win32') },
  { archive: 'zilogf.zip', destination: join(sourceDir, 'final') },
  { archive: 'zilogff.zip', destination: join(sourceDir, 'final-fixed') },
];

for (const { archive, destination } of archives) {
  const archivePath = join(originalsDir, archive);
  if (!existsSync(archivePath)) {
    throw new Error(`${archivePath} missing — run: node tools/fetch/originals.mjs zilog`);
  }
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(destination, { recursive: true });
  const result = spawnSync('/usr/bin/unzip', ['-qo', archivePath, '-d', destination], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `unzip exited ${result.status}`);
  }
  console.log(`${archive} -> ${destination}`);
}

rmSync(unpackedDir, { recursive: true, force: true });
mkdirSync(unpackedDir, { recursive: true });

const dataPath = join(sourceDir, 'win32', 'data.dat');
const data = readFileSync(dataPath);
const pack = await createZilogPack(data, {
  inflate: (bytes) => new Uint8Array(inflateSync(bytes)),
});

const index = [];
for (const name of pack.names) {
  const outputPath = join(unpackedDir, 'data', ...name.split('/'));
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, await pack.get(name));
  index.push(pack.metadata(name));
}
writeFileSync(join(unpackedDir, 'record-index.json'), `${JSON.stringify({
  format: 'mfj', version: pack.version, records: index,
}, null, 2)}\n`);
console.log(`data.dat: ${pack.names.length} records -> ${join(unpackedDir, 'data')}`);

// UPX is an investigation convenience, not a build dependency. Keep the
// released executable byte-exact in work/src and write the expanded PE beside
// the data extraction only when the tool is available.
const packedExe = join(sourceDir, 'win32', 'zilog_win32.exe');
const expandedExe = join(unpackedDir, 'win32', 'zilog_win32.unpacked.exe');
mkdirSync(dirname(expandedExe), { recursive: true });
const upx = spawnSync('upx', ['-d', '-q', '-o', expandedExe, packedExe], { encoding: 'utf8' });
if (upx.error?.code === 'ENOENT') {
  console.log('upx: not installed; skipped executable expansion');
} else if (upx.status !== 0) {
  throw new Error(upx.stderr || upx.stdout || `upx exited ${upx.status}`);
} else {
  console.log(`UPX-expanded Win32 oracle -> ${expandedExe}`);
}

