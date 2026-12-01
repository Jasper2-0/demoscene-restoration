#!/usr/bin/env node
// replay-frame.mjs — replay a recorded Direct3D 9 frame in WebGL2 and compare the result
// with the screenshot the original produced for the same frame.
//
//   node productions/wunderbar/work/verify/replay-frame.mjs <recordingDir> [--shot=shot-160.png] [--stop=N]
//
// MODE:       REPORT — prints the difference and writes replay.png / diff.png into the
//             recording directory. It exits 1 only when the replay itself fails (page
//             error, GL error, missing input); it does not judge the numbers.
// OBSERVABLE: the WebGL canvas after replaying <recordingDir>/frame.json, against the
//             800x600 window area of the original's Xvfb screenshot (offset 4,23).
// UNITS:      per-channel absolute difference in 8-bit levels: mean over all channels,
//             and the share of pixels whose largest channel difference exceeds 8.
//
// LIMITATIONS: the original's pixels come from Wine's Direct3D-to-OpenGL translation
//             rasterised by llvmpipe; this side is Chrome's WebGL2. Two rasterisers and
//             two texture filters never agree bit for bit, so a small non-zero difference
//             is expected and its SHAPE (edges only, or whole surfaces) is the finding.
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from 'canvas';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) ?? '');
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=')[1];
if (!fs.existsSync(path.join(dir, 'frame.json'))) { console.error('no frame.json — run work/tools/d3dframe.mjs on the recording first'); process.exit(2); }
const root = fromRepo('productions/wunderbar');
const rel = '/' + path.relative(root, path.join(dir, 'frame.json')).split(path.sep).join('/');
const stop = opt('stop', '');
const show = opt('show', '');

const result = await withPage({ root: 'productions/wunderbar', path: `/work/verify/replay/index.html?frame=${encodeURIComponent(rel)}${stop ? `&stop=${stop}` : ''}${show ? `&show=${show}` : ''}${process.env.REPLAY_SABOTAGE ? `&sabotage=${process.env.REPLAY_SABOTAGE}` : ''}` },
  async ({ page, errors }) => {
    await page.waitForFunction('window.__replay !== undefined', { timeout: 120000 });
    const r = await page.evaluate('window.__replay');
    const png = await page.evaluate('document.getElementById("c").toDataURL("image/png")');
    return { r, png, errors };
  });
if (result.r.error) { console.error(`FAIL  replay threw:\n${result.r.error}`); process.exit(1); }
fs.writeFileSync(path.join(dir, 'replay.png'), Buffer.from(result.png.split(',')[1], 'base64'));
console.log(`replayed ${result.r.draws} draws, GL error ${result.r.glError}, ${result.r.warnings.length} warning(s)`);
for (const w of result.r.warnings) console.log(`  warning: ${w}`);
for (const e of result.errors ?? []) console.log(`  page error: ${e}`);

const shotName = opt('shot', fs.readdirSync(dir).filter((f) => /^shot-\d+\.png$/.test(f)).sort((a, b) => parseInt(b.slice(5), 10) - parseInt(a.slice(5), 10))[0]);
const [a, b] = await Promise.all([loadImage(path.join(dir, 'replay.png')), loadImage(path.join(dir, shotName))]);
const cv = createCanvas(800, 600); const cx = cv.getContext('2d');
cx.drawImage(a, 0, 0); const pa = cx.getImageData(0, 0, 800, 600).data;
cx.drawImage(b, -4, -23); const pb = cx.getImageData(0, 0, 800, 600).data;
const out = cx.createImageData(800, 600);
let sum = 0; let over = 0; let max = 0;
for (let i = 0; i < 800 * 600; i++) {
  let m = 0;
  for (let c = 0; c < 3; c++) { const d = Math.abs(pa[4 * i + c] - pb[4 * i + c]); sum += d; if (d > m) m = d; out.data[4 * i + c] = Math.min(255, d * 4); }
  out.data[4 * i + 3] = 255; if (m > 8) over++; if (m > max) max = m;
}
cx.putImageData(out, 0, 0); fs.writeFileSync(path.join(dir, 'diff.png'), cv.toBuffer('image/png'));
console.log(`vs ${shotName}: mean |diff| ${(sum / (800 * 600 * 3)).toFixed(3)} levels, ${(100 * over / (800 * 600)).toFixed(2)}% of pixels differ by more than 8, max ${max}`);
process.exit(result.r.glError ? 1 : 0);
