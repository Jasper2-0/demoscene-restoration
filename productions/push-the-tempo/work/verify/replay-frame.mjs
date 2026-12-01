#!/usr/bin/env node
// replay-frame.mjs — replay a recorded Direct3D 9 frame in WebGL2 and compare the result
// with the screenshot the original produced for the same frame.
//
//   node productions/push-the-tempo/work/verify/replay-frame.mjs <recordingDir> [--shot=shot-160.png] [--stop=N]
//
// MODE:       REPORT — prints the difference and writes replay.png / diff.png into the
//             recording directory. It exits 1 only when the replay itself fails (page
//             error, GL error, missing input); it does not judge the numbers.
// OBSERVABLE: the WebGL canvas after replaying <recordingDir>/frame.json, against the
//             640x480 window area of the original's Xvfb screenshot, at the window's own
//             position as windows.txt records it (xdotool X,Y).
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
// served from the REPO root: the page imports shared/d3d9/js directly (no web tree yet)
const root = fromRepo('.');
const rel = '/' + path.relative(root, path.join(dir, 'frame.json')).split(path.sep).join('/');
const stop = opt('stop', '');
const show = opt('show', '');

const result = await withPage({ root: '.', path: `/productions/push-the-tempo/work/verify/replay/index.html?frame=${encodeURIComponent(rel)}${stop ? `&stop=${stop}` : ''}${show ? `&show=${show}` : ''}${process.env.REPLAY_SABOTAGE ? `&sabotage=${process.env.REPLAY_SABOTAGE}` : ''}` },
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

// THE ORACLE PICTURE: wbframe.bin (the recorded frame's back buffer, read back by ptthook
// before Present: B,G,R,X rows) when the recording has it — the frame itself, no window
// offset, no X server. Otherwise the latest Xvfb screenshot at the window position, which in
// this demo may be a LATER frame (animation integrates per frame at a held clock).
const W = 640, H = 480;
let pb; let shotName;
const fb = path.join(dir, 'wbframe.bin');
if (fs.existsSync(fb) && !args.some((x) => x.startsWith('--shot='))) {
  const raw = fs.readFileSync(fb);
  if (raw.length !== W * H * 4) { console.error(`wbframe.bin is ${raw.length} bytes, expected ${W * H * 4}`); process.exit(2); }
  pb = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { pb[4 * i] = raw[4 * i + 2]; pb[4 * i + 1] = raw[4 * i + 1]; pb[4 * i + 2] = raw[4 * i]; pb[4 * i + 3] = 255; }
  shotName = 'wbframe.bin';
} else {
  shotName = opt('shot', fs.readdirSync(dir).filter((f) => /^shot-\d+\.png$/.test(f)).sort((x, y) => parseInt(y.slice(5), 10) - parseInt(x.slice(5), 10))[0]);
  const geo = fs.readFileSync(path.join(dir, 'windows.txt'), 'utf8').match(/X=(\d+) Y=(\d+) WIDTH=640 HEIGHT=480/);
  if (!geo) { console.error('windows.txt has no 640x480 window'); process.exit(2); }
  const img = await loadImage(path.join(dir, shotName));
  const c2 = createCanvas(W, H).getContext('2d'); c2.drawImage(img, -Number(geo[1]), -Number(geo[2]));
  pb = c2.getImageData(0, 0, W, H).data;
}
const a = await loadImage(path.join(dir, 'replay.png'));
const cv = createCanvas(W, H); const cx = cv.getContext('2d');
cx.drawImage(a, 0, 0); const pa = cx.getImageData(0, 0, W, H).data;
const out = cx.createImageData(W, H);
let sum = 0; let over = 0; let max = 0;
for (let i = 0; i < W * H; i++) {
  let m = 0;
  for (let c = 0; c < 3; c++) { const d = Math.abs(pa[4 * i + c] - pb[4 * i + c]); sum += d; if (d > m) m = d; }
  if (m > 8) over++; if (m > max) max = m;
  out.data[4 * i] = out.data[4 * i + 1] = out.data[4 * i + 2] = Math.min(255, m * 4); out.data[4 * i + 3] = 255;
}
cx.putImageData(out, 0, 0); fs.writeFileSync(path.join(dir, 'diff.png'), cv.toBuffer('image/png'));
console.log(`vs ${shotName}: mean |diff| ${(sum / (W * H * 3)).toFixed(3)} levels, ${(100 * over / (W * H)).toFixed(2)}% of pixels differ by more than 8, max ${max}`);
