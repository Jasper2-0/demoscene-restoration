// demo.mjs — open a production behind its adapter and render single instants.
//
// The one-instant tools (score1, frame, channels, phase) all need the same four
// things: a page with the adapter installed, the part schedule, a way to render
// one instant, and the matching reference frame. That was written four times in
// productions/lapsus/work/verify/, each with the LAPSUS SCHEDULE COMPILED IN —
// `score1.mjs` carried a literal two-phase part table. So the tools were useful
// to exactly one production and drifted from the sweep independently.
//
// Everything production-specific now comes from `window.__demo` (ADAPTER.md),
// which already publishes `captureStart` per part, so `captureTime` needs no
// per-production offset arithmetic here.
//
// TWO THINGS THIS DELIBERATELY SHARES WITH THE SWEEP, because splitting them is
// how the harnesses drifted before:
//   * the same page query (`?inspect=1` plus caller extras), so a one-instant
//     check and a sweep sample are the same frame;
//   * the same reference-frame extraction and cache directory, so a tool and
//     the sweep never disagree about what the reference at time T is.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { withPage, fromRepo } from '../harness/index.mjs';
import { W, H } from './compare.mjs';

/** prod.json's first capture, with the file existence check every tool needs. */
export function captureOf(prodName) {
  const prod = JSON.parse(
    fs.readFileSync(fromRepo('productions', prodName, 'prod.json'), 'utf8'));
  const cap = prod.captures?.[0];
  if (!cap?.path) throw new Error(`${prodName}: prod.json has no captures[0].path`);
  const file = fromRepo(cap.path);
  if (!fs.existsSync(file)) {
    throw new Error(`no capture at ${file}\n  fetch it: node tools/fetch/capture.mjs ${prodName}`);
  }
  return { ...cap, file };
}

/**
 * `captures[0].captureRect`, or null. The sub-rect of the capture's own frame
 * that holds the demo's output, in the capture's native pixels.
 *
 * A capture's GEOMETRY is no more trustworthy than its clock, and prod.json has
 * carried a time alignment since lapsus. Nowhere's capture is a 2880x2160
 * upload of a 640x480 demo — exactly 4.5x — and still does not present it 1:1:
 * it is shifted about a pixel right and zoomed 1.25% vertically, so by the
 * bottom of the frame the reference is six rows out. On fine detail that is
 * fatal (slierten's halftone dither is a 1-2 pixel pattern) and it reads as a
 * port defect: "the picture is wrong, not just the shading", on a picture that
 * is right.
 *
 * It is measured, not guessed — productions/nowhere/work/verify/capture-
 * geometry.mjs fits the affine band by band — and confirmed WITHOUT this
 * renderer: `backgr` blits its .jpg 1:1 with POINT filtering, so that file's
 * pixels are the demo's output pixels, and correlating the file itself against
 * the capture finds the same offset.
 *
 * ABSENT FIELD MEANS NO CROP, so every production that has not measured its own
 * capture keeps exactly the frames, and the scores, it had before.
 *
 * When the rect implies the capture cropped part of the demo away — it does
 * here, by ~1 column and ~6 rows — those pixels are gone and cannot be
 * recovered. The adapter must then declare a matching frameRect() so the same
 * band is dropped from OUR frame; otherwise the reference is compared against
 * content the capture never contained.
 */
function captureRectOf(prodName) {
  const prod = JSON.parse(
    fs.readFileSync(fromRepo('productions', prodName, 'prod.json'), 'utf8'));
  const r = prod.captures?.[0]?.captureRect ?? null;
  if (!r) return null;
  for (const k of ['x', 'y', 'w', 'h']) {
    if (!Number.isFinite(r[k])) throw new Error(`${prodName}: captureRect.${k} is not a number`);
  }
  return r;
}

/**
 * A part NAME is the id every tool looks a part up by, so two parts may not
 * share one. An adapter that emits duplicates is not making a cosmetic mistake:
 * the sweep walks every entry, but a lookup returns the first match, so every
 * sample of the second entry is RENDERED from the first entry's start and then
 * scored against the second entry's reference. The score is a comparison of two
 * unrelated moments.
 *
 * Nowhere shipped exactly that. `animtext` plays twice (over the sphere scene
 * and again over slierten) and `sbs` twice (the credits backdrop and the
 * outro), and its adapter named both windows after the instance. It cost
 * animtext six samples at negative correlation and held sbs at a 0.623 median.
 *
 * It is invisible from a still — ask for animtext at local 3.541 and the tools
 * render the FIRST window and score 0.991 — so this has to be caught at the
 * contract, not by looking at frames.
 */
export function assertUniqueParts(prodName, schedule) {
  const byName = new Map();
  for (const p of schedule) {
    const k = String(p.name).toLowerCase();
    byName.set(k, (byName.get(k) ?? 0) + 1);
  }
  const dupes = [...byName].filter(([, n]) => n > 1).map(([k, n]) => `${k} (x${n})`);
  if (dupes.length) {
    throw new Error(
      `${prodName}: schedule() returns duplicate part names: ${dupes.join(', ')}\n` +
      '  A part name is an id. Every sample of the second window would be rendered\n' +
      "  from the first window's start and scored against the second window's\n" +
      '  reference. Give each run-window a distinct name (see ADAPTER.md).');
  }
}

/** Reference frame at capture time T, cached beside the sweep's own frames. */
export function refFrame(prodName, captureFile, t) {
  const dir = fromRepo('productions', prodName, 'work/verify/inspect/frames');
  fs.mkdirSync(dir, { recursive: true });
  const rect = captureRectOf(prodName);
  // The rect is part of the cache KEY, not just the filter: a cached frame from
  // before a geometry change is a different picture, and silently reusing it
  // would make a re-measurement agree with the measurement it replaced.
  const tag = rect ? `_r${rect.x}-${rect.y}-${rect.w}-${rect.h}` : '';
  const f = path.join(dir, `ref_${t.toFixed(3)}${tag}.png`);
  if (!fs.existsSync(f)) {
    const vf = (rect ? `crop=${rect.w}:${rect.h}:${rect.x}:${rect.y},` : '') + `scale=${W}:${H}`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', captureFile,
      '-frames:v', '1', '-vf', vf, f]);
  }
  return f;
}

/**
 * Open <production> with its adapter and hand the caller a small API.
 *
 * @param {string} prodName
 * @param {string[]} extra   raw `k=v` renderer params, appended to ?inspect=1
 * @param {(api) => Promise<any>} fn
 *
 * api.schedule                  the adapter's schedule()
 * api.partOf(name)              schedule entry, or throws with the valid names
 * api.captureTime(name, local)  captureStart + local
 * api.render(name, local)       -> { pngPath, info }
 * api.page                      escape hatch for tool-specific evaluates
 */
export async function withDemo(prodName, extra, fn) {
  const query = `?inspect=1${extra?.length ? `&${extra.join('&')}` : ''}`;
  const tmp = path.join(process.env.TMPDIR ?? '/tmp', `inspect-${prodName}`);
  fs.mkdirSync(tmp, { recursive: true });

  return withPage({ root: `productions/${prodName}`, path: '/web/index.html', query,
    width: W, height: H, viewport: { width: W, height: H } }, async ({ page, errors }) => {
    await page.waitForFunction('window.__demoReady === true || !!window.__demo',
      { timeout: 600000 });
    const ok = await page.evaluate(() => typeof window.__demo === 'object' && !!window.__demo);
    if (!ok) throw new Error(
      `${prodName} does not expose window.__demo — see tools/inspect/ADAPTER.md`);

    const schedule = await page.evaluate(() => window.__demo.schedule());
    assertUniqueParts(prodName, schedule);
    const partOf = (name) => {
      const p = schedule.find((x) => x.name.toLowerCase() === String(name).toLowerCase());
      if (!p) throw new Error(`${prodName} has no part "${name}"\n  parts: ` +
        schedule.map((x) => x.name).join(', '));
      return p;
    };

    // The sub-rect the page actually draws into, if it declares one. Shared
    // with the sweep so a spot check and a sweep sample crop identically.
    const frameRect = await page.evaluate(() => window.__demo.frameRect?.() ?? null);

    let n = 0;
    const api = {
      page, errors, schedule, partOf, query, frameRect,
      captureTime: (name, local) => partOf(name).captureStart + local,
      async render(name, local) {
        const p = partOf(name);
        // RENDER AND READ BACK IN ONE EVALUATE. Screenshotting in a later call
        // races compositing and can hand back a black or stale frame with NO
        // error — sonnet once measured RMSE 136 where the truth was 26 from
        // exactly this, and it is why sweep.mjs does it this way.
        //
        // Doing it the other way here was not hypothetical: rendering then
        // calling shootCanvas separately scored lapsus flu2 @5.59s at r 0.9551
        // against the sweep's 0.9559 — close enough to look like rounding and
        // wrong enough to make this tool disagree with the gate.
        const out = await page.evaluate(async (a) => {
          const info = await window.__demo.render(a);
          return { png: document.querySelector('canvas').toDataURL('image/png'), info };
        }, { part: p.name, local });
        const png = path.join(tmp, `ours_${n++}.png`);
        fs.writeFileSync(png, Buffer.from(out.png.split(',')[1], 'base64'));
        return { pngPath: png, info: out.info };
      },
    };
    return fn(api);
  });
}
