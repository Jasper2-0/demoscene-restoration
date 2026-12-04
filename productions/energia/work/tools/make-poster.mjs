// make-poster.mjs — render one frame of Energia and write the title card's backdrop.
//
// PURPOSE:    produce productions/energia/web/poster.jpg, the still that sits behind
//             the launcher while the page fetches its assets and the 9 MB soundtrack.
//             Energia cannot render its own backdrop live: the data it would need is
//             the wait the backdrop exists to cover.
// INVOCATION: node productions/energia/work/tools/make-poster.mjs
//             node productions/energia/work/tools/make-poster.mjs --t=128 --width=1920 --quality=0.86
// MODE:       EXTRACT — writes one JPEG and prints its sha256, byte count, pixel
//             size and the show time it came from.
// OBSERVABLE: the drawing buffer of #screen after __energiaRenderAt(t), read back
//             with toDataURL inside the SAME evaluate as the render.
// UNITS:      showSeconds (NOT captureSeconds — the poster is never compared to the
//             reference capture, so captureOffsetMs does not apply), device pixels,
//             bytes.
//
// FALSE FINDING PREVENTED: a backdrop that quietly stops being this port. A
//             hand-cropped screenshot is a picture of a build nobody can name; this
//             one carries its show time in the invocation, so the poster can be
//             re-derived from the tree that shipped it.
//
// WHY IT RENDERS TWICE. The first render after load is a frame that never plays:
//             lazily-created GL objects, a first-use shader compile and the effects'
//             own one-shot setup all land in it. Reading that frame back gives a
//             picture the running demo never shows. The second render is the one
//             that is written.
//
// WHY toDataURL AND NOT shootCanvas. shootCanvas is element.screenshot(), a
//             COMPOSITED grab — it would capture whatever CSS sits over the canvas.
//             toDataURL reads the drawing buffer itself, and must happen in the same
//             task as the render because the context has no preserveDrawingBuffer.
//
// LIMITATIONS: PRESENTATION ONLY. The poster is not evidence and nothing under
//             work/verify/ reads it. It is rendered through the ?remaster path, so
//             it is not the 640x480 artifact every score in the corpus is measured
//             through, and it must never be cited as a reference frame. JPEG output
//             varies between Chrome builds, so the file is committed rather than
//             re-derived in CI, and its bytes are not asserted.
// STATUS:     active.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { withPage, fromRepo, assertClean } from '../../../../tools/harness/index.mjs';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  return hit === undefined ? fallback : hit.slice(name.length + 3);
};

// The default instant. 128 s is the wave-to-dots transition at its brightest —
// the orange burst that is the demo's colour. Not before 56 s: the opening draws the
// demo's OWN Sunflower logo, and a card showing two titles reads as a bug. Not 240 s
// either, where the original's credits are in the frame.
const SHOW_SECONDS = Number(flag('t', 128));
const WIDTH = Number(flag('width', 1920));
const QUALITY = Number(flag('quality', 0.86));
const OUT = fromRepo(flag('out', 'productions/energia/web/poster.jpg'));

if (!Number.isFinite(SHOW_SECONDS) || SHOW_SECONDS < 0) {
  console.error(`--t must be a show time in seconds, got ${flag('t')}`);
  process.exit(2);
}
if (!Number.isFinite(WIDTH) || WIDTH < 640) {
  console.error(`--width must be at least 640, got ${flag('width')}`);
  process.exit(2);
}
if (!Number.isFinite(QUALITY) || QUALITY <= 0 || QUALITY > 1) {
  console.error(`--quality must be in (0, 1], got ${flag('quality')}`);
  process.exit(2);
}

console.log(`make-poster energia  t ${SHOW_SECONDS}s  remaster=${WIDTH}  q ${QUALITY}`);

const result = await withPage({
  root: 'productions/energia',
  path: '/web/index.html',
  // ?inspect=1 installs the adapter and suppresses audio and the player loop; the
  // remaster pairing is the one remaster-inert's B arm already drives, so this is a
  // proven path rather than a new one.
  query: `?inspect=1&remaster=${WIDTH}`,
  width: 640, height: 480, viewport: { width: 640, height: 480 },
}, async ({ page, server, errors, failedRequests }) => {
  await page.waitForFunction('window.__energiaReady === true', { timeout: 600000 });

  const out = await page.evaluate(async (t, q) => {
    const canvas = document.getElementById('screen');
    // Twice: the first frame after load is not a frame the show ever plays.
    window.__energiaRenderAt(t);
    const info = window.__energiaRenderAt(t);
    // A 64x48 reduction of the same frame, so the launcher's palette can be
    // DERIVED from the picture it sits on rather than chosen. Downscaling in a
    // 2D context averages whole blocks, which is what a palette wants.
    const small = document.createElement('canvas');
    small.width = 64; small.height = 48;
    const ctx = small.getContext('2d');
    ctx.drawImage(canvas, 0, 0, 64, 48);

    return {
      jpeg: canvas.toDataURL('image/jpeg', q),
      width: canvas.width,
      height: canvas.height,
      seconds: info?.seconds ?? null,
      active: info?.active ?? null,
      glError: window.__energiaScene?.gl?.getError?.() ?? null,
      pixels: Array.from(ctx.getImageData(0, 0, 64, 48).data),
    };
  }, SHOW_SECONDS, QUALITY);

  // assertClean already knows to forgive Chrome's unprompted /favicon.ico and to
  // report everything it found rather than the first thing.
  assertClean({ errors, failedRequests }, server);
  return out;
});

const out = result;

if (out.width < WIDTH) {
  // A silent fallback to 640x480 would still produce a usable-looking picture, and
  // the poster would quietly be a quarter of the resolution it claims.
  console.error(`  asked for ${WIDTH} wide, the drawing buffer is ${out.width}x${out.height}`
    + ` — ?remaster did not take effect`);
  process.exit(1);
}

const bytes = Buffer.from(out.jpeg.split(',')[1], 'base64');
fs.writeFileSync(OUT, bytes);

const sha = createHash('sha256').update(bytes).digest('hex');
const rel = OUT.slice(fromRepo('.').length + 1);
console.log(`  rendered  show ${out.seconds}s   active ${out.active}   glError ${out.glError}`);
console.log(`  ${rel}  ${out.width}x${out.height}  ${bytes.length} bytes  q ${QUALITY}`);
console.log(`  sha256 ${sha}`);

// ---- the launcher's palette, derived from the frame above.
// The card sits ON this picture, so its colours come OUT of it. Reported rather
// than written to a file: index.html cites these numbers and this invocation, and
// a re-run after a poster change prints the numbers that should replace them.
const px = out.pixels;
const hex = (r, g, b) => '#' + [r, g, b].map((v) =>
  Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const n = px.length / 4;
let sr = 0, sg = 0, sb = 0;
const cells = [];
for (let i = 0; i < n; i++) {
  const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
  sr += r; sg += g; sb += b;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  cells.push({ r, g, b, sat: mx === 0 ? 0 : (mx - mn) / mx, luma: 0.2126 * r + 0.7152 * g + 0.0722 * b });
}
const ground = [sr / n, sg / n, sb / n];
// The accent is the most-saturated tenth OF THE BRIGHTER HALF. Ranking the whole
// frame by saturation alone returned the dark blue of the rock on wonder's poster
// (#1d2336), which is the most saturated thing in that picture and useless as an
// accent for type on a dark scrim. The card needs the colour of the LIGHT.
const bright = [...cells].sort((a, b) => b.luma - a.luma).slice(0, Math.round(n * 0.5));
const hot = bright.sort((a, b) => b.sat - a.sat).slice(0, Math.max(1, Math.round(bright.length * 0.1)));
const accent = [hot.reduce((s, c) => s + c.r, 0) / hot.length,
                hot.reduce((s, c) => s + c.g, 0) / hot.length,
                hot.reduce((s, c) => s + c.b, 0) / hot.length];
const darkest = [...cells].sort((a, b) => a.luma - b.luma).slice(0, Math.round(n * 0.10));
const ink = [darkest.reduce((s, c) => s + c.r, 0) / darkest.length,
             darkest.reduce((s, c) => s + c.g, 0) / darkest.length,
             darkest.reduce((s, c) => s + c.b, 0) / darkest.length];
console.log(`  palette   ground ${hex(...ground)}   accent ${hex(...accent)}`
  + `   shadow ${hex(...ink)}   mean luma ${(cells.reduce((s, c) => s + c.luma, 0) / n).toFixed(1)}`);
