#!/usr/bin/env node
// PURPOSE / INVOCATION
//   node productions/zilog/work/verify/make-section-sweep-sheets.mjs
// MODE        REPORT: assemble labelled comparisons from the section audit.
// OBSERVABLE  the PNGs pinned by all-sections-sweep.mjs; no new effect pixels.
// UNITS       native 320x200 pixels, with labels outside each image.
// LIMITATIONS no renderer is represented by a labelled panel, never fake pixels.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const dir = path.resolve(here, '../re/runtime/section-sweep-20260920');
const reportPath = path.join(dir, 'report.json');
const report = JSON.parse(fs.readFileSync(reportPath));
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pin = p => ({ path: path.relative(root, p), sha256: hash(p) });
const ffmpeg = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
const checkedImage = ref => {
  const file = path.join(root, ref.path);
  if (hash(file) !== ref.sha256) throw new Error(`image identity changed: ${ref.path}`);
  return file;
};
const label = (text, x, y, size = 14) => `drawtext=text='${text}':expansion=none:x=${x}:y=${y}:fontsize=${size}:fontcolor=white`;
const overview = [], section03 = [], pairs = [];
for (const section of report.sections) {
  for (const shot of section.images) {
    const native = checkedImage(shot.native);
    const args = ['-i', native];
    if (shot.port) args.push('-i', checkedImage(shot.port));
    else args.push('-f', 'lavfi', '-i', 'color=c=0x17202e:s=320x200:r=1');
    const score = shot.port ? `${(shot.identical * 100).toFixed(2)}% identical` : 'UNIMPLEMENTED';
    const title = `${section.id}   ${section.startSeconds.toFixed(1)}-${section.endSeconds.toFixed(1)}s   ${score}`;
    const filters = ['[0:v][1:v]hstack=inputs=2,pad=640:248:0:48:color=0x17202e',
      label(title, 8, 6), label(`Original - order ${shot.order} row ${shot.row}`, 8, 28, 12),
      label('Browser port', 328, 28, 12)];
    if (!shot.port) filters.push(label('NO RENDERER', 378, 130, 20),
      label('Absent from standard sweep', 352, 160, 14));
    const target = path.join(dir, `${section.id}-f${shot.frame}-pair.png`);
    ffmpeg([...args, '-filter_complex', filters.join(','), '-frames:v', '1', target]);
    pairs.push(pin(target));
    if (section.images[0] === shot) overview.push(target);
    if (section.id === 'section-03') section03.push(target);
  }
}
const stack = (files, name, columns) => {
  const out = path.join(dir, name);
  const layout = files.map((_, i) => `${(i % columns) * 640}_${Math.floor(i / columns) * 248}`).join('|');
  ffmpeg([...files.flatMap(f => ['-i', f]), '-filter_complex',
    `${files.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=0x17202e`,
    '-frames:v', '1', out]);
  return pin(out);
};
const manifest = {
  status: 'OBSERVED', producer: pin(fileURLToPath(import.meta.url)),
  input: pin(reportPath), pairs,
  overview: stack(overview, 'all-sections.png', 2),
  section03: stack(section03, 'section-03-comparison.png', 1),
};
fs.writeFileSync(path.join(dir, 'sheets.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ overview: manifest.overview.path, section03: manifest.section03.path }));
