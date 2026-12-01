#!/usr/bin/env node
// page-boot.mjs — does the deployable page load, show its title, start, and run the port?
//
//   node productions/contour/work/verify/page-boot.mjs [seconds] [--root=dist/contour-webgl] [--shots=dir]
//
// MODE:       CHECK — exits 1 if the page throws, a request fails, it never becomes ready, the
//             loading bar does not end full, or after pressing play the show clock does not advance.
// OBSERVABLE: web/index.html served case-exact (tools/harness), headless Chrome: page errors, failed
//             requests, window.__contourReady, #bar's fill, window.__contour.show.playUs over time.
//             Headless Chrome has no audio device, so the page's wall-clock fallback drives it.
// UNITS:      seconds of wall time; playUs (show clock).
// PAIRING AND COVERAGE: boot path only (assets load, title frame draws, show steps). What the
//             frames contain is plan-vs-oracle.mjs's (calls) and frames-vs-oracle's (pixels) job.
// VALIDATION: CONTOUR_BOOT_SABOTAGE=nopack blocks filedat.pack; the page must then fail to start.
// FALSE FINDING PREVENTED: green node gates over a page that no longer boots.
// LIMITATIONS: needs Chrome (tools/harness finds it); exits 77 without. --shots writes title.png and
//             playing.png for a human to look at; nothing judges them.
// STATUS:     2026-11-30.
import fs from 'node:fs';
import { withPage, assertClean } from '../../../../tools/harness/index.mjs';
const args = process.argv.slice(2);
const SECS = Number(args.find((a) => !a.startsWith('--')) ?? 3);
const ROOT = (args.find((a) => a.startsWith('--root=')) ?? '--root=productions/contour/web').slice(7);
const SHOTS = args.find((a) => a.startsWith('--shots='))?.slice(8);
let result;
try {
  result = await withPage({ root: ROOT, path: '/index.html', width: 1024, height: 768 },
    async ({ page, errors, failedRequests, server }) => {
      if (process.env.CONTOUR_BOOT_SABOTAGE === 'nopack') {
        await page.setRequestInterception(true);
        page.on('request', (r) => (r.url().endsWith('filedat.pack') ? r.abort() : r.continue()));
        await page.reload();
      }
      const ready = await page.waitForFunction('window.__contourReady === true', { timeout: 60000 }).then(() => true, () => false);
      if (!ready) return { ok: false, why: `never ready (${errors.slice(0, 2).join(' | ') || 'no error'})` };
      const bar = await page.evaluate("document.querySelector('#bar > i').style.width");
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await new Promise((r) => setTimeout(r, 800)); await page.screenshot({ path: `${SHOTS}/title.png` }); }
      await page.click('#start');
      await new Promise((r) => setTimeout(r, 1000));
      const t0 = await page.evaluate('window.__contour.show.playUs');
      await new Promise((r) => setTimeout(r, SECS * 1000));
      const t1 = await page.evaluate('window.__contour.show.playUs');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/playing.png` });
      try { assertClean({ errors, failedRequests }, server); } catch (e) { return { ok: false, why: e.message }; }
      const rate = (t1 - t0) / 1e6 / SECS;
      return { ok: parseFloat(bar) === 100 && rate > 0.8 && rate < 1.2, why: `bar ${bar}; show clock ${((t1 - t0) / 1e6).toFixed(2)} s in ${SECS} s wall` };
    });
} catch (e) {
  if (/Chrome|browser/i.test(e.message)) { console.error(`SKIP  ${e.message}`); process.exit(77); }
  throw e;
}
console.log(`${result.ok ? 'PASS' : 'FAIL'}  page boot: ${result.why}`);
process.exit(result.ok ? 0 : 1);
