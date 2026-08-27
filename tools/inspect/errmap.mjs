#!/usr/bin/env node
// errmap.mjs — WHERE a frame is wrong, not just how wrong it is
//
// PURPOSE / INVOCATION
//   node tools/inspect/errmap.mjs <production> [tag] [--worst=3] [--part=name]
// MODE        REPORT — writes error-map PNGs and prints where the error
//             concentrates; it judges nothing.
// OBSERVABLE  per-pixel LOCAL DISSIMILARITY between an already-rendered
//             sweep frame and its cached reference: 1 - SSIM over an 8x8
//             window (means, variances, covariance — the standard constants),
//             rendered as a heat map next to the pair it describes.
// UNITS       SSIM is dimensionless in [0..1]; map pixels are 255*(1-SSIM),
//             so BRIGHT = DIFFERENT. The zone summary is thirds of the frame.
//
// WHY THIS EXISTS. A scalar localizes nothing: kaleido at r 0.403 and a
// merely mis-shaded part at r 0.45 read as neighbours in a ranked list,
// while their error MAPS look nothing alike — an elliptical rim versus a
// uniform haze. The map is what turns "r is low" into "the error is a ring
// around the disc's rim, go look at the aspect term". Pearson r weighs every
// pixel equally; SSIM's local windows also catch a structural displacement
// that global correlation dilutes.
//
// PAIRING AND COVERAGE  frames come from run[-tag].json, pairing exactly as
//             the sweep paired them (same crop, same reference instant);
//             this tool renders nothing, so it can never disagree with the
//             sweep about WHICH comparison it is mapping. Written for the
//             --worst=N samples (default 3) or every sample of --part.
// VALIDATION  fed two identical frames it writes an all-black map (max
//             1-SSIM 0.000); fed a frame against its hue-rotated copy the
//             map stays near-black while channels.mjs shows the cast —
//             luma-SSIM shares the luma path's colour blindness, stated
//             under LIMITATIONS. Both observed 2026-08-24.
// FALSE FINDING PREVENTED  a debugging round spent on the wrong subsystem
//             because a scalar said "part is 30% wrong" without saying that
//             all of the wrongness is in the top third where the sky is.
// LIMITATIONS  luma only — a pure colour cast maps near-black here; the cast
//             is castDelta's job (compare.mjs). Needs the sweep's frames on
//             disk (they are gitignored): exits 77 when the run or its
//             frames are absent.
// STATUS      active
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fromRepo } from '../harness/index.mjs';
import { W, H, N, grayOf } from './compare.mjs';

const argv = process.argv.slice(2);
const flagOf = (n, d) => {
  const hit = argv.find((a) => a.startsWith(`--${n}=`));
  return hit ? hit.slice(n.length + 3) : d;
};
const [prod, tag = ''] = argv.filter((a) => !a.startsWith('--'));
const WORST = Number(flagOf('worst', 3));
const PART = flagOf('part', '');
if (!prod) { console.error('usage: errmap.mjs <production> [tag] [--worst=3] [--part=name]'); process.exit(2); }

const dir = path.join(fromRepo('productions'), prod, 'work', 'verify', 'inspect');
const runPath = path.join(dir, `run${tag ? `-${tag}` : ''}.json`);
if (!fs.existsSync(runPath)) { console.log('skip: no run.json — sweep first'); process.exit(77); }
const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));
const frames = path.join(dir, 'frames');
const refOf = (t) => {
  const hit = fs.existsSync(frames)
    && fs.readdirSync(frames).find((f) => f.startsWith(`ref_${t.toFixed(3)}`));
  return hit ? path.join(frames, hit) : null;
};

const picked = (PART
  ? run.samples.filter((s) => s.part === PART)
  : [...run.samples].sort((a, b) => a.r - b.r).slice(0, WORST));
if (!picked.length) { console.error(`no samples${PART ? ` for part ${PART}` : ''}`); process.exit(2); }

/** 1 - SSIM per pixel over an 8x8 box, standard constants. */
function dissimilarity(a, b) {
  const K = 8, C1 = (0.01 * 255) ** 2, C2 = (0.03 * 255) ** 2;
  const out = Buffer.alloc(N);
  for (let by = 0; by < H; by += K) {
    for (let bx = 0; bx < W; bx += K) {
      let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0, n = 0;
      for (let y = by; y < Math.min(by + K, H); y++) {
        for (let x = bx; x < Math.min(bx + K, W); x++) {
          const i = y * W + x, u = a[i], v = b[i];
          sa += u; sb += v; saa += u * u; sbb += v * v; sab += u * v; n++;
        }
      }
      const ma = sa / n, mb = sb / n;
      const va = saa / n - ma * ma, vb = sbb / n - mb * mb, cab = sab / n - ma * mb;
      const ssim = ((2 * ma * mb + C1) * (2 * cab + C2))
        / ((ma * ma + mb * mb + C1) * (va + vb + C2));
      const px = Math.max(0, Math.min(255, Math.round(255 * (1 - ssim))));
      for (let y = by; y < Math.min(by + K, H); y++) {
        for (let x = bx; x < Math.min(bx + K, W); x++) out[y * W + x] = px;
      }
    }
  }
  return out;
}

let wrote = 0;
for (const s of picked) {
  const ref = refOf(s.captureTime);
  if (!fs.existsSync(s.ours) || !ref) { console.log(`skip ${s.part}@${s.local}: frames not on disk`); continue; }
  // run.frameRect is the crop the sweep scored with. Passing none here while
  // the header promised "the same crop" made this tool map a differently-framed
  // picture on exactly the productions that need a crop — the whole band was
  // offset, so every block read as different and the map was uniformly bright.
  const map = dissimilarity(grayOf(s.ours, run.frameRect ?? null), grayOf(ref));
  // Zone summary: thirds, so the report says WHERE in words.
  const zones = [['top', 0, H / 3], ['middle', H / 3, 2 * H / 3], ['bottom', 2 * H / 3, H]]
    .map(([name, y0, y1]) => {
      let sum = 0, n = 0;
      for (let y = Math.floor(y0); y < Math.floor(y1); y++) for (let x = 0; x < W; x++) { sum += map[y * W + x]; n++; }
      return { name, mean: sum / n / 255 };
    }).sort((a, z) => z.mean - a.mean);
  const out = path.join(dir, `errmap${tag ? `-${tag}` : ''}_${s.part.replace(/[^\w.-]/g, '_')}_${s.local}.png`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray',
    '-s', `${W}x${H}`, '-i', '-', out], { input: map });
  wrote++;
  let peakByte = 0;
  for (const v of map) if (v > peakByte) peakByte = v;
  const peak = peakByte / 255;
  console.log(`${s.part}@${s.local}s  r=${s.r}  peak 1-SSIM ${peak.toFixed(3)}  `
    + `error concentrates: ${zones.map((z) => `${z.name} ${(z.mean * 100).toFixed(0)}%`).join(', ')}`
    + `\n  -> ${path.relative(fromRepo('.'), out)}`);
}
console.log(`\n${wrote}/${picked.length} map(s) written (bright = different)`);
