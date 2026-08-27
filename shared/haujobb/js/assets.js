// assets.js — resolving the name a script asks for to the file that actually shipped.
//
// THE ENGINE RAN ON A CASE-INSENSITIVE FILESYSTEM AND THE WEB DOES NOT. That single
// sentence is the whole reason this file exists. `script.txt` asks for `loading.jpg`,
// `Black.hjb` and `station.hjb`; the archives hold `Loading.jpg`, `Black.HJB` and
// `Station.HJB`. On Windows every one of those opens. Over HTTP every one of those is
// a 404, and the first of them kills the page before it draws anything.
//
// It is not a rare edge. Across the two ported productions, 25 of the names their
// scripts ask for do not match a real filename exactly — including every `.hjb`,
// which the archives all spell `.HJB`.
//
// AND IT PASSED EVERY LOCAL CHECK, which is the part worth remembering. macOS APFS is
// case-insensitive by default, so `fs.readFile` returns `Loading.jpg` for a request
// for `loading.jpg` and a test server built on it is case-insensitive too. Genoaux
// had been "verified" for a whole session while being broken for anybody serving it
// from Linux or GitHub Pages. `tools/boot-check.mjs` now compares each path component
// against the real directory entry and reports miscased requests separately from
// missing ones, so the harness can see what the host would.
//
// WHY AN INDEX RATHER THAN GUESSING. A resolver could try `name`, then `NAME`, then a
// capitalised variant, and mostly work. Mostly is not a restoration standard, and it
// costs a round trip per guess. The unpack scripts write `index.json` — the real
// filenames, verbatim — beside the extracted tree, and the page resolves against it
// exactly once. Filenames on disk keep the archive's own casing, which is evidence
// and is not ours to normalise.

/**
 * Build a resolver over the real filenames that shipped.
 *
 * @param {string[]} names  real filenames, in whatever casing the archive used
 * @returns {(wanted: string) => string} the real filename, or the basename unchanged
 *          when nothing matches — so a genuinely missing file still 404s as itself
 *          rather than being silently swapped for something else.
 */
export function createAssetResolver(names) {
  const byLower = new Map();
  for (const n of names) {
    const k = n.toLowerCase();
    // A tree holding both `Black.HJB` and `black.hjb` would be ambiguous, and the
    // engine's own behaviour there is unknown. The unpack scripts already refuse to
    // build such a tree; if one ever appears, first wins and the caller can tell,
    // rather than resolution depending on directory order.
    if (!byLower.has(k)) byLower.set(k, n);
  }
  return (wanted) => {
    const base = String(wanted).replace(/\\/g, '/').split('/').pop() ?? '';
    return byLower.get(base.toLowerCase()) ?? base;
  };
}

/**
 * Every name a parsed script asks for, as it asks for it — textures, scenes and the
 * soundtrack. Used by the resolver's gate to check that all of them land.
 */
export function scriptAssetNames(script) {
  const names = [];
  for (const t of script.textures ?? []) names.push(t.name);
  for (const s of script.scenes ?? []) names.push(s);
  if (script.music?.file) names.push(script.music.file);
  return names;
}
