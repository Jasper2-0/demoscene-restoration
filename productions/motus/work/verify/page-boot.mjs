#!/usr/bin/env node
// page-boot.mjs — does the deployable page load, start, and run the port?
//
//   node productions/motus/work/verify/page-boot.mjs [seconds] [--root=dist/motus-webgl]
//
//   --root: the tree to serve (default productions/motus/web); the build boots its assembled copy.
//
// MODE:       CHECK — exits 1 if the page throws, a request fails, it never becomes ready, or
//             after pressing play the show's frame counter does not advance with the clock.
// OBSERVABLE: web/index.html served case-exact (tools/harness), headless Chrome: page errors,
//             failed requests, window.__motusReady, window.__motus.show().frameNo over time.
//             Headless Chrome has no audio device, so the page's wall-clock fallback drives it.
// UNITS:      seconds of wall time; show frames (50 per second).
// PAIRING AND COVERAGE: boot path only (assets load, Show constructs, frames step). What the
//             frames contain is frames-vs-oracle.mjs's job.
// VALIDATION: MOTUS_BOOT_SABOTAGE=nodata blocks data.bin.z; the page must then fail to start.
// FALSE FINDING PREVENTED: green Node gates over a page that no longer boots (it did not: the
//             Show signature changed and main.js still called the old one).
// LIMITATIONS: needs Chrome (tools/harness finds it); exits 77 without.
// STATUS:     2026-11-30.
import { withPage, assertClean } from '../../../../tools/harness/index.mjs';
const args = process.argv.slice(2);
const SECS = Number(args.find((a) => !a.startsWith('--')) ?? 3);
const ROOT = (args.find((a) => a.startsWith('--root=')) ?? '--root=productions/motus/web').slice(7);
let result;
try {
  result = await withPage({ root: ROOT, path: '/index.html', width: 832, height: 552 },
    async ({ page, errors, failedRequests, server }) => {
      if (process.env.MOTUS_BOOT_SABOTAGE === 'nodata') {
        await page.setRequestInterception(true);
        page.on('request', (r) => (r.url().endsWith('data.bin.z') ? r.abort() : r.continue()));
        await page.reload();
      }
      const ready = await page.waitForFunction('window.__motusReady === true', { timeout: 30000 }).then(() => true, () => false);
      if (!ready) return { ok: false, why: `never ready (${errors.slice(0, 2).join(' | ') || 'no error'})` };
      await page.click('#start');
      await new Promise((r) => setTimeout(r, 1000));
      const f0 = await page.evaluate('window.__motus.show().frameNo');
      await new Promise((r) => setTimeout(r, SECS * 1000));
      const f1 = await page.evaluate('window.__motus.show().frameNo');
      try { assertClean({ errors, failedRequests }, server); } catch (e) { return { ok: false, why: e.message }; }
      const rate = (f1 - f0) / SECS;
      return { ok: rate > 40 && rate < 60, why: `${f1 - f0} frames in ${SECS} s (${rate.toFixed(1)}/s)` };
    });
} catch (e) {
  if (/Chrome|browser/i.test(e.message)) { console.error(`SKIP  ${e.message}`); process.exit(77); }
  throw e;
}
console.log(`${result.ok ? 'PASS' : 'FAIL'}  page boot: ${result.why}`);
process.exit(result.ok ? 0 : 1);
