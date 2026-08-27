// refpath.mjs — where the cached reference frame for time T lives.
//
// ONE RULE, ONE DEFINITION. `demo.mjs` WRITES these files and encodes the
// capture rect into the filename on purpose: the rect is part of the cache KEY,
// so a frame extracted before a geometry change cannot be silently reused. But
// three READERS -- the inspector's <img>, POST /_inspect/score, and addNote's
// reference screenshot -- each rebuilt the name by hand as `ref_<t>.png` and
// none of them knew about the suffix.
//
// The result was a production-shaped hole. On every production WITHOUT a
// captureRect the two forms agree and everything works. On `nowhere`, which has
// one, the files on disk are `ref_1.092_r5-1-2867-2151.png`: the reference pane
// 404s and shows blank, the live score returns 409 "no cached reference frame",
// and notes are filed with the ours-shot only. Nothing errored; the feature
// just quietly did not work on one production.
//
// So the name is derived here, from prod.json, and imported by both the writer
// and every reader. This module deliberately has NO heavy imports -- demo.mjs
// pulls in puppeteer through the harness, which is why the readers could not
// simply import the writer.
//
// DERIVED, NOT GLOBBED. errmap.mjs finds the file by prefix-matching
// `ref_<t>` over the directory, which is robust to the suffix but will also
// happily return a frame extracted under a DIFFERENT rect -- exactly the stale
// reuse the cache key exists to prevent. Deriving the name means a config
// change misses the cache and re-extracts, which is the correct behaviour.
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from '../harness/index.mjs';

/**
 * `captures[0].captureRect`, or null: the sub-rect of the capture's own frame
 * that holds the demo output, in the capture's native pixels.
 */
export function captureRectOf(prodName) {
  const p = fromRepo('productions', prodName, 'prod.json');
  if (!fs.existsSync(p)) return null;
  const r = JSON.parse(fs.readFileSync(p, 'utf8')).captures?.[0]?.captureRect ?? null;
  if (!r) return null;
  for (const k of ['x', 'y', 'w', 'h']) {
    if (!Number.isFinite(r[k])) throw new Error(`${prodName}: captureRect.${k} is not a number`);
  }
  return r;
}

/** The directory the sweep caches reference and rendered frames in. */
export const framesDir = (prodName) =>
  fromRepo('productions', prodName, 'work/verify/inspect/frames');

/** The filename for the reference at time T under `rect` (null = whole frame). */
export const refName = (t, rect) =>
  `ref_${Number(t).toFixed(3)}${rect ? `_r${rect.x}-${rect.y}-${rect.w}-${rect.h}` : ''}.png`;

/**
 * Absolute path of the cached reference frame at time T. Does not extract it --
 * `demo.mjs`'s refFrame() is the only writer -- so callers that merely READ a
 * cache must check existence themselves.
 */
export const refPathFor = (prodName, t) =>
  path.join(framesDir(prodName), refName(t, captureRectOf(prodName)));
