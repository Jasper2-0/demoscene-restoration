#!/usr/bin/env node
// no-placeholders.mjs — is every effect, filter and texture the show uses ported?
//
//   node productions/push-the-tempo/work/verify/no-placeholders.mjs
//
// MODE:       CHECK — exits 1 if any of the eight effects (web/js/nds/effects/index.js), any
//             post-processing filter or any texture the effects load is a PLACEHOLDER.
// OBSERVABLE: the effects the page actually constructs (boots web/index.html?inspect=1 in
//             headless Chrome and reads window.__demo.state().placeholders), and the
//             PLACEHOLDER_FILTERS list of engine/postfx.js and the textures not baked.
// UNITS:      effect names.
//
// VALIDATION: on the tree where it was written, two filters and one texture were
//             placeholders and it exited 1 naming them.
// FALSE FINDING PREVENTED: "the port is complete" while an effect silently draws nothing.
//             A placeholder renders black and raises no error, so a frame comparison of a
//             time where the effect is small or dark can pass without it.
// LIMITATIONS: says nothing about whether a ported effect is RIGHT — that is
//             port-vs-oracle.mjs. Only presence.
// STATUS:     build guard, 2026-11-29 (from wunderbar's).


// EVIDENCE-TEST: push-the-tempo.effects [PROVEN]
// test: no-placeholders — evidence for push-the-tempo.effects
import { withPage } from '../../../../tools/harness/index.mjs';

// VALIDATION (sabotage): NO_PLACEHOLDERS_SABOTAGE=hide makes the page report Bloem as
// a placeholder (main.js honours ?sabotage=placeholder in inspect mode); must exit 1.
const sab = process.env.NO_PLACEHOLDERS_SABOTAGE === 'hide' ? '&sabotage=placeholder' : '';
const r = await withPage({ root: 'productions/push-the-tempo/web', path: `/index.html?inspect=1${sab}` }, async ({ page }) => {
  await page.waitForFunction('window.__demoReady === true || document.getElementById("status").textContent.startsWith("failed")', { timeout: 300000 });
  return page.evaluate('window.__demo ? window.__demo.state() : { error: document.getElementById("status").textContent }');
});
if (r.error) { console.log(`FAIL  the page did not start: ${r.error}`); process.exit(1); }
if (r.placeholders.length) { console.log(`FAIL  placeholders: ${r.placeholders.join(', ')}`); process.exit(1); }
console.log('PASS  all eight effects, every filter and every texture are ported');
