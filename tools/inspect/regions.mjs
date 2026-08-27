// regions.mjs — the rectangles a human marked, and the rules for scoring them.
//
// WHY A REGION IS NOT A NOTE. A note (notes.mjs) is a dated observation: "this
// looked wrong on 26 Aug". A region is a standing DECLARATION -- "measure this
// box on every run from now on" -- and the sweep re-scores it whether or not
// anyone is looking. So they live in separate files and have different
// lifetimes, and one gesture in the inspector may create both.
//
// WHY THEY EXIST AT ALL. A whole-frame score cannot tell "a small thing is
// badly wrong" from "everything is slightly off". State of Mind's `city` part
// scores a healthy median r 0.9153 while ten of its objects are visibly
// destroyed by a bad weld -- the broken objects are simply a small share of a
// busy frame, and the number that should have screamed does not even flinch.
// Marking the box makes the defect its own measurement, with its own
// regression history.
//
// COORDINATE SPACE: 640x480, the comparison space (compare.mjs:27). Not canvas
// pixels. The canvas is 640x480 on some productions and 960x960 on ptct, so a
// canvas-space rect would mean different things in different productions and
// would not survive a change of capture geometry. Comparison space is the one
// space every tool here already agrees on, and errmap.mjs and channels.mjs
// already index pixels in it.
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from '../harness/index.mjs';
import { safePart } from './plan.mjs';
import { W, H } from './compare.mjs';

/** Where a production's inspector artefacts live (same dir as notes.json). */
export const regionsFile = (prod) =>
  fromRepo('productions', prod, 'work/verify/inspect/regions.json');

export const SCOPES = ['sample', 'part', 'show'];

// A REGION SMALL ENOUGH TO BE NOISE IS NOT A MEASUREMENT. The reference is
// lossy video: a 20x20 box is a handful of macroblocks, and its r will swing
// between runs for reasons that have nothing to do with the port. 32x32 is
// ~0.3% of the frame and comfortably larger than the compression's own
// structure. This is the same class of trap as the flat-frame guard in
// compare.mjs -- a number that looks like a measurement and is not.
export const MIN_SIDE = 32;

/**
 * Check a rect in comparison space. Returns a normalised {x,y,w,h} or throws
 * with a message meant for the person who drew it.
 */
export function validateRect(rect) {
  if (!rect || typeof rect !== 'object') throw new Error('region needs a rect');
  const v = {};
  for (const k of ['x', 'y', 'w', 'h']) {
    if (!Number.isFinite(rect[k])) throw new Error(`rect.${k} is not a number`);
    v[k] = Math.round(rect[k]);
  }
  if (v.w < MIN_SIDE || v.h < MIN_SIDE) {
    throw new Error(`region is ${v.w}x${v.h}; the minimum is ${MIN_SIDE}x${MIN_SIDE} in `
      + `${W}x${H} comparison space. Below that the score is capture compression noise, `
      + 'not a measurement of the port.');
  }
  if (v.x < 0 || v.y < 0 || v.x + v.w > W || v.y + v.h > H) {
    throw new Error(`region ${v.w}x${v.h} at ${v.x},${v.y} falls outside the ${W}x${H} frame`);
  }
  return v;
}

/** Every region declared for a production, oldest first. Absent file = none. */
export function listRegions(prod) {
  const f = regionsFile(prod);
  if (!fs.existsSync(f)) return [];
  const doc = JSON.parse(fs.readFileSync(f, 'utf8'));
  return Array.isArray(doc) ? doc : (doc.regions ?? []);
}

function writeRegions(prod, regions) {
  const f = regionsFile(prod);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ version: 1, regions }, null, 2));
}

/**
 * Declare a region. Requires `scope`, `label` and `rect`; `part` for the
 * sample and part scopes, and `local` for the sample scope.
 */
export function addRegion(prod, region) {
  const { scope, label, part = null, local = null } = region ?? {};
  if (!SCOPES.includes(scope)) throw new Error(`scope must be one of ${SCOPES.join(', ')}`);
  if (!label?.trim()) throw new Error('region needs a label — it is how it reads in issues.md');
  if (scope !== 'show' && !part) throw new Error(`scope "${scope}" needs a part`);
  if (scope === 'sample' && !Number.isFinite(local)) {
    throw new Error('scope "sample" needs the sample\'s local time');
  }
  const rect = validateRect(region.rect);

  const stamp = `${safePart(part ?? 'show')}-`
    + `${scope === 'sample' ? String(local).replace('.', 'p') : scope}`;
  const stored = {
    id: `${stamp}-${Date.now().toString(36)}`,
    when: new Date().toISOString(), status: 'open',
    production: prod, scope, label: label.trim(),
    part: scope === 'show' ? null : part,
    local: scope === 'sample' ? local : null,
    rect, note: region.note?.trim() || null,
  };
  const all = listRegions(prod);
  // Same box, same scope, same target is the same declaration. Drawing it
  // twice should not double-count it in issues.md.
  const dup = all.find((x) => x.scope === stored.scope && x.part === stored.part
    && x.local === stored.local && x.rect.x === rect.x && x.rect.y === rect.y
    && x.rect.w === rect.w && x.rect.h === rect.h);
  if (dup) return dup;
  all.push(stored);
  writeRegions(prod, all);
  return stored;
}

/** Drop a region by id. Returns whether one was removed. */
export function removeRegion(prod, id) {
  const all = listRegions(prod);
  const keep = all.filter((r) => r.id !== id);
  if (keep.length === all.length) return false;
  writeRegions(prod, keep);
  return true;
}

/**
 * The regions that apply to one sample.
 *
 * The `sample` scope matches on the part AND the instant. A sample's `local`
 * comes from plan.mjs and is stable for a given --step, so exact equality is
 * right -- but it also means changing the step can leave a sample-scoped
 * region matching nothing. That is why the sweep REPORTS regions that scored
 * zero samples instead of quietly omitting them: a region that stopped being
 * measured must not look like a region that is fine.
 */
export const regionsFor = (regions, sample) => regions.filter((g) => {
  if (g.status && g.status !== 'open') return false;
  if (g.scope === 'show') return true;
  if (g.part !== sample.part) return false;
  return g.scope === 'part' || Math.abs(g.local - sample.local) < 1e-9;
});
