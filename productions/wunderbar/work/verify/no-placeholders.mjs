#!/usr/bin/env node
// no-placeholders.mjs — is every effect the show constructs a ported effect?
//
//   node productions/wunderbar/work/verify/no-placeholders.mjs
//
// MODE:       CHECK — exits 1 if any of the 26 effects in web/js/nds/effects/index.js is a
//             PLACEHOLDER, or if engine/particles.js still says it is one.
// OBSERVABLE: the effects the page actually constructs (boots web/index.html?inspect=1 in
//             headless Chrome and reads window.__demo.state().placeholders), and the
//             status line of engine/particles.js.
// UNITS:      effect names.
//
// VALIDATION: on the tree where it was written, 25 of 26 effects were placeholders and it
//             exited 1 naming them.
// FALSE FINDING PREVENTED: "the port is complete" while an effect silently draws nothing.
//             A placeholder renders black and raises no error, so a frame comparison of a
//             time where the effect is small or dark can pass without it.
// LIMITATIONS: says nothing about whether a ported effect is RIGHT — that is
//             port-vs-oracle.mjs. Only presence.
// STATUS:     build guard, 2026-11-28.
// EVIDENCE-TEST: wunderbar.effects [PROVEN]
// test: no-placeholders — evidence for wunderbar.effects
import fs from 'node:fs';
import { withPage, fromRepo } from '../../../../tools/harness/index.mjs';

// VALIDATION (sabotage): NO_PLACEHOLDERS_SABOTAGE=hide makes the page construct UglyObject as
// a placeholder (main.js honours ?sabotage=placeholder in inspect mode); must exit 1.
const sab = process.env.NO_PLACEHOLDERS_SABOTAGE === 'hide' ? '&sabotage=placeholder' : '';
const r = await withPage({ root: 'productions/wunderbar/web', path: `/index.html?inspect=1${sab}` }, async ({ page }) => {
  await page.waitForFunction('window.__demoReady === true || document.getElementById("status").textContent.startsWith("failed")', { timeout: 300000 });
  return page.evaluate('window.__demo ? window.__demo.state() : { error: document.getElementById("status").textContent }');
});
if (r.error) { console.log(`FAIL  the page did not start: ${r.error}`); process.exit(1); }
const src = fs.readFileSync(fromRepo('productions/wunderbar/web/js/engine/particles.js'), 'utf8');
const particlePlaceholder = /Status: PLACEHOLDER/.test(src);
if (r.placeholders.length || particlePlaceholder) {
  console.log(`FAIL  placeholders: ${[...r.placeholders, ...(particlePlaceholder ? ['engine/particles.js'] : [])].join(', ')}`);
  process.exit(1);
}
console.log('PASS  all 26 effects are ported');
