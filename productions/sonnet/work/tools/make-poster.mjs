// make-poster.mjs — render one frame of Sonnet and write the title card's backdrop.
//
// PURPOSE:    produce productions/sonnet/web/poster.jpg, the still behind the title
//             card. Sonnet generates every texture, mesh and sample on the visitor's
//             machine after the click (the precalc its own loading screen watches),
//             so before the click there is nothing to render a live backdrop from.
// INVOCATION: node productions/sonnet/work/tools/make-poster.mjs
//             node productions/sonnet/work/tools/make-poster.mjs --pos=0x1210 --render=3
//             node productions/sonnet/work/tools/make-poster.mjs --pos=0x1210 --out=/tmp/p.jpg
// MODE:       EXTRACT — writes one JPEG and prints its sha256, byte count, pixel size,
//             the music position it came from, and a palette derived from it.
// OBSERVABLE: the drawing buffer of #screen after window.__sonnetRender(pos), read
//             back with toDataURL inside the SAME evaluate as the render.
// UNITS:      music position (order << 8 | row, the demo's own clock; NOT capture
//             seconds — the poster is never compared to the reference capture),
//             render scale (multiples of 640x480), device pixels, bytes.
//
// FALSE FINDING PREVENTED: a backdrop that quietly stops being this port. A hand-
//             cropped screenshot is a picture of a build nobody can name; this one
//             carries its position and scales in the invocation, so the poster can
//             be re-derived from the tree that shipped it. And a silent fallback to
//             640x480 (the render scale not taking) is refused, not written.
//
// WHY IT RENDERS TWICE. The first render after load is a frame that never plays:
//             lazily created GL objects and first-use shader compiles land in it.
//
// WHY toDataURL AND NOT A SCREENSHOT. A page screenshot is COMPOSITED: it would
//             capture whatever CSS sits over the canvas. toDataURL reads the drawing
//             buffer itself, and must run in the same task as the render because the
//             context has no preserveDrawingBuffer.
//
// LIMITATIONS: PRESENTATION ONLY. The poster is not evidence and nothing under
//             work/verify/ reads it. It is rendered through the remaster scales
//             (?texscale, ?fontscale, ?render), not the 640x480 authentic path every
//             score is measured on, and must never be cited as a reference frame.
//             JPEG output varies between Chrome builds, so the file is committed
//             rather than re-derived in CI, and its bytes are not asserted.
// STATUS:     active.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { withPage, fromRepo, assertClean } from '../../../../tools/harness/index.mjs';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  return hit === undefined ? fallback : hit.slice(name.length + 3);
};

// The default instant: chosen by eye from rendered candidates, for a frame with no
// poem text in it (the card carries the title; two titles read as a bug).
const POS = Number(flag('pos', '0x1210'));
const RENDER = Number(flag('render', 3));
const TEXSCALE = Number(flag('texscale', 2));
const FONTSCALE = Number(flag('fontscale', 2));
const QUALITY = Number(flag('quality', 0.86));
const OUT = fromRepo(flag('out', 'productions/sonnet/web/poster.jpg'));

if (!Number.isInteger(POS) || POS < 0 || POS > 0xffff) {
  console.error(`--pos must be a music position (e.g. 0x1210), got ${flag('pos')}`);
  process.exit(2);
}
if (![1, 2, 3, 4, 5, 6].includes(RENDER)) {
  console.error(`--render must be an integer render scale 1-6, got ${flag('render')}`);
  process.exit(2);
}
if (![1, 2, 4].includes(TEXSCALE) || ![1, 2, 4, 8].includes(FONTSCALE)) {
  console.error('--texscale must be 1, 2 or 4 and --fontscale 1, 2, 4 or 8');
  process.exit(2);
}
if (!Number.isFinite(QUALITY) || QUALITY <= 0 || QUALITY > 1) {
  console.error(`--quality must be in (0, 1], got ${flag('quality')}`);
  process.exit(2);
}

const hex4 = '0x' + POS.toString(16).padStart(4, '0');
console.log(`make-poster sonnet  pos ${hex4}  render ${RENDER}  texscale ${TEXSCALE}`
  + `  fontscale ${FONTSCALE}  q ${QUALITY}`);

const out = await withPage({
  root: 'productions/sonnet',
  path: '/web/index.html',
  // ?inspect=1: the adapter path, no audio, no gesture, the frame on the canvas when
  // asked. The scales are the remaster's own query parameters. ?warm=0 boots COLD,
  // as the blessed baseline sweep does: the warm store is a local dev cache, and a
  // stale one (its manifest re-hashes every module and 404s on paths that moved)
  // must not be what a published picture depends on.
  query: `?inspect=1&warm=0&render=${RENDER}&texscale=${TEXSCALE}&fontscale=${FONTSCALE}`,
  width: 640, height: 480, viewport: { width: 640, height: 480 },
}, async ({ page, server, errors, failedRequests }) => {
  await page.waitForFunction('window.__sonnetReady === true', { timeout: 600000 });
  const r = await page.evaluate((pos, q) => {
    const canvas = document.getElementById('screen');
    window.__sonnetRender(pos);
    const info = window.__sonnetRender(pos);
    const small = document.createElement('canvas');
    small.width = 64; small.height = 48;
    const ctx = small.getContext('2d');
    ctx.drawImage(canvas, 0, 0, 64, 48);
    return {
      jpeg: canvas.toDataURL('image/jpeg', q),
      width: canvas.width, height: canvas.height,
      pos: info?.pos ?? null,
      pixels: Array.from(ctx.getImageData(0, 0, 64, 48).data),
    };
  }, POS, QUALITY);
  assertClean({ errors, failedRequests }, server);
  return r;
});

if (out.width !== 640 * RENDER) {
  console.error(`  asked for render ${RENDER} (${640 * RENDER} wide), the drawing buffer is`
    + ` ${out.width}x${out.height} — the render scale did not take effect`);
  process.exit(1);
}

const bytes = Buffer.from(out.jpeg.split(',')[1], 'base64');
fs.writeFileSync(OUT, bytes);
const sha = createHash('sha256').update(bytes).digest('hex');
const rel = OUT.startsWith(fromRepo('.')) ? OUT.slice(fromRepo('.').length + 1) : OUT;
console.log(`  rendered  pos 0x${(out.pos ?? POS).toString(16).padStart(4, '0')}`);
console.log(`  ${rel}  ${out.width}x${out.height}  ${bytes.length} bytes  q ${QUALITY}`);
console.log(`  sha256 ${sha}`);

// ---- the card's palette, derived from the frame above (same method as energia's
// make-poster: mean = ground, most-saturated tenth of the BRIGHTER half = accent,
// darkest tenth = shadow). Printed, not written: index.html cites these numbers.
const px = out.pixels;
const hex = (r, g, b) => '#' + [r, g, b].map((v) =>
  Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const n = px.length / 4;
const cells = [];
let sr = 0, sg = 0, sb = 0;
for (let i = 0; i < n; i++) {
  const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
  sr += r; sg += g; sb += b;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  cells.push({ r, g, b, sat: mx === 0 ? 0 : (mx - mn) / mx, luma: 0.2126 * r + 0.7152 * g + 0.0722 * b });
}
const avg = (xs) => [xs.reduce((s, c) => s + c.r, 0) / xs.length,
                     xs.reduce((s, c) => s + c.g, 0) / xs.length,
                     xs.reduce((s, c) => s + c.b, 0) / xs.length];
const bright = [...cells].sort((a, b) => b.luma - a.luma).slice(0, Math.round(n * 0.5));
const hot = bright.sort((a, b) => b.sat - a.sat).slice(0, Math.max(1, Math.round(bright.length * 0.1)));
const darkest = [...cells].sort((a, b) => a.luma - b.luma).slice(0, Math.round(n * 0.10));
console.log(`  palette   ground ${hex(sr / n, sg / n, sb / n)}   accent ${hex(...avg(hot))}`
  + `   shadow ${hex(...avg(darkest))}`);
