#!/usr/bin/env node
// run-html-test.mjs — headless runner for the browser test pages nothing ran
//
// PURPOSE / INVOCATION
//   node tools/run-html-test.mjs <repo-relative page path> [--timeout=30000]
//   node tools/run-html-test.mjs shared/sunflower/test/minigl.html
// MODE        CHECK — exits 1 when any assertion on the page fails, when the
//             page reports ZERO assertions, when the page never finishes
//             inside the timeout, or when a page error / failed request
//             occurs (the server is case-exact, so a case-typo asset 404s).
// OBSERVABLE  the result object a test page publishes on window: either
//             `window.__miniglTest = { pass, results }` (minigl.html's shape,
//             results keyed by name with {pixel, expected}) or
//             `window.__done/__results` (minid3d7_test.html's and
//             minid3d8_test.html's shape, results as [{name, pass, detail}]).
// UNITS       assertions as the page counts them; pixels are compared by the
//             page itself, not re-derived here.
//
// WHY THIS EXISTS. shared/sunflower/test/minigl.html holds 17 pixel
// expectations against the fixed-function shim three shipped productions
// render through, and productions/lost-vegas/web/test/minid3d7_test.html
// holds 35 assertions against the substrate nowhere ships on — and neither
// had a runner in any npm script. The lapsus migration showed what that
// costs: two ordinary fixed-function bugs sat invisible for three productions
// because nothing executed the page that would have caught them. A test page
// without a runner is documentation.
//
// PAIRING AND COVERAGE  the whole repo is served (case-exact) and one page is
//             loaded per invocation; every result the page publishes is
//             printed, pass and fail alike, and the count is asserted > 0 so
//             a page that silently breaks before its first assertion cannot
//             pass by publishing nothing.
//
// VALIDATION  HTML_TEST_SABOTAGE=blank swaps the loaded page for about:blank
//             after navigation — the harvest finds no result object and this
//             exits 1 with "the page published no results". Verified
//             2026-08-24 on both wired pages.
//
// FALSE FINDING PREVENTED  "the shim is verified — it has a test page" when
//             the page has not actually been executed since the change; the
//             claim and the execution are different facts.
//
// LIMITATIONS  trusts the page's own pass/fail judgement, including its pixel
//             tolerance; this runner adds process exit semantics and page
//             hygiene (errors, 404s), not new assertions. Pages must publish
//             one of the two known result shapes.
// STATUS      active
import { withPage, assertClean } from './harness/index.mjs';

const SABOTAGE = process.env.HTML_TEST_SABOTAGE ?? '';
const argv = process.argv.slice(2);
const pagePath = argv.find((a) => !a.startsWith('--'));
const timeout = Number(argv.find((a) => a.startsWith('--timeout='))?.split('=')[1] ?? 30_000);
if (!pagePath) { console.error('usage: run-html-test.mjs <repo-relative page path>'); process.exit(2); }

const exit = await withPage({ root: '.', path: '/' + pagePath.replace(/^\/+/, '') },
  async ({ page, errors, failedRequests, server }) => {
    if (SABOTAGE === 'blank') await page.goto('about:blank');

    try {
      await page.waitForFunction(
        'window.__done === true || window.__miniglTest !== undefined',
        { timeout: SABOTAGE === 'blank' ? 2_000 : timeout });
    } catch {
      console.error(`FAIL  the page never finished within ${timeout} ms`);
    }

    // Normalize both known result shapes to [{name, pass, detail}].
    const results = await page.evaluate(() => {
      if (window.__miniglTest) {
        const { pass, results } = window.__miniglTest;
        const rows = Object.entries(results).map(([name, r]) => ({
          name,
          pass: undefined,           // the page judged only the aggregate
          detail: `[${Array.from(r.pixel ?? []).join(',')}] expected [${r.expected.join(',')}]`,
        }));
        return { aggregate: pass, rows };
      }
      if (Array.isArray(window.__results)) {
        return {
          aggregate: window.__results.every((r) => r.pass),
          rows: window.__results.map((r) => ({ name: r.name, pass: !!r.pass, detail: r.detail ?? '' })),
        };
      }
      return null;
    });

    if (!results || !results.rows.length) {
      console.error('FAIL  the page published no results — zero assertions is not a pass');
      return 1;
    }
    for (const r of results.rows) {
      const mark = r.pass === undefined ? (results.aggregate ? 'ok  ' : '??  ') : (r.pass ? 'ok  ' : 'FAIL');
      console.log(`  ${mark}  ${r.name}  ${r.detail}`);
    }
    console.log(`${results.rows.length} assertion(s), aggregate ${results.aggregate ? 'PASS' : 'FAIL'}`);

    let bad = results.aggregate ? 0 : 1;
    try { assertClean({ errors, failedRequests }, server); }
    catch (e) { console.error(`FAIL  ${e.message}`); bad++; }
    return bad ? 1 : 0;
  });

process.exit(exit);
