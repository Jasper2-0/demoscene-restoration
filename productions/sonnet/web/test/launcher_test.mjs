// launcher_test.mjs — the title card must not exist for a measurement, and must work
//   for a viewer; `?original` must select the authentic path.
//
// PURPOSE / INVOCATION
//   node productions/sonnet/web/test/launcher_test.mjs
//   LAUNCHER_SABOTAGE=cover|canvas|poster|deadstart|alias \
//     node productions/sonnet/web/test/launcher_test.mjs              (must FAIL)
// MODE        CHECK — exit 0 pass / 1 fail.
// OBSERVABLE  the document's own state: `html.headless`, `html[data-version]`,
//             `body.playing`, whether #launch / #poster exist, their computed
//             display / opacity / pointer-events, the poster's naturalWidth, the
//             number of <canvas> elements, the canvas's drawing-buffer size and
//             inline style, and #start's disabled flag and label.
// UNITS       CSS computed values (exact strings; html.headless turns transitions
//             off), device pixels.
//
// WHY THIS EXISTS. Sonnet's page went from a click-anywhere "click to start" to a
// title card over a poster image (energia's pattern). Either can leak onto a
// measured path, and none would raise an error when it did: a card left over the
// canvas is captured by anything that COMPOSITES the page (a screenshot,
// tools/inspect/serve.mjs) rather than reading the drawing buffer. The failure mode
// is a frame that looks plausible and is wrong, with no error anywhere.
//
// `canvasCount === 1` is asserted outright: every readback in the corpus reaches the
// canvas through querySelector('canvas'), and a second <canvas> earlier in the DOM
// would silently redirect all of them.
//
// THE REMASTER DEFAULT (2026-12-05) changes DEFAULTS on the live page only. Both
// directions are asserted: a measured page keeps the original's scales (or every
// baseline in the repo silently changes meaning), and the live page gets the
// remaster's (2x textures and atlas, render scale following the window up to 2x).
//
// THE ALIAS. `?original` and `?quality=original` must select the same path. Frames
// barely tell the two paths apart at most positions (0.74 RMSE at the one sample of
// six where they differ, 2026-12-05), so this reads the page's own declaration,
// html[data-version], which main.js derives from the same AUTHENTIC flag that gates
// every authentic-path branch.
//
// PAIRING AND COVERAGE  page loads: ?inspect=1, ?pos=0x1100, ?inspect=1&original,
//             ?inspect=1&quality=original, the plain URL and ?original (both live). It is the
//             CONTRAST between the measured loads and the plain one that is claimed.
//             The plain URL's start is pressed and only the card's hand-off is
//             asserted (body.playing, the card no longer taking pointer events).
//
// LIMITATIONS NOT asserted: that the show then PLAYS. Sonnet's clock is the audible
//             music position, and a headless Chrome without an audio output stream
//             never advances it (wonder/wunderbar/zilog fail or skip on this host for
//             exactly that). live_test.mjs covers playback where audio exists. The
//             end-of-show card (body.ended, "replay") is not reached here (7:41).
// STATUS      active (work/verify/gates.json `launcher`).
//
// SABOTAGE (work/verify/gates.json), each planted in the PAGE, never in an assertion:
//   cover     — a full-screen #launch-like element re-inserted over the canvas on ?inspect=1
//   canvas    — a second <canvas> inserted before #screen on ?inspect=1
//   poster    — poster.jpg answered with 404
//   deadstart — #start re-disabled after main.js enables it
//   alias     — the `original` parameter stripped before main.js runs
//   leak      — the remaster's scales forced onto every MEASURED load (?texscale=2&
//               fontscale=2&render=2 appended before main.js runs)
//   noremaster — the original's scales forced onto the LIVE page (?texscale=1&
//               fontscale=1&render=1 appended before main.js runs)
//   cap       — the old 2x render ceiling put back on the LIVE page (?render=2
//               appended before main.js runs, on the large-window load)

import { withPage } from '../../../../tools/harness/index.mjs';

const SABOTAGE = process.env.LAUNCHER_SABOTAGE ?? '';
let fails = 0;
const ok = (c, msg, extra = '') => {
  console.log((c ? 'PASS' : 'FAIL') + '  ' + msg + (extra ? `   [${extra}]` : ''));
  if (!c) fails++;
};

// Rewrite the page's own URL before main.js reads it (the sabotage planting).
async function addParams(page, add) {
  await page.evaluateOnNewDocument((extra) => {
    const u = new URL(location.href);
    for (const [k, v] of Object.entries(extra)) u.searchParams.set(k, v);
    history.replaceState(null, '', u.pathname + u.search);
  }, add);
}
const MEASURED_LEAK = { texscale: '2', fontscale: '2', render: '2' };
const LIVE_NOREMASTER = { texscale: '1', fontscale: '1', render: '1' };

async function load(query, { waitFor, plant } = {}) {
  return withPage({
    root: 'productions/sonnet', path: '/web/index.html', query,
    width: 1024, height: 768, viewport: { width: 1024, height: 768 },
    beforeGoto: async (page) => {
      if (SABOTAGE === 'poster') {
        await page.setRequestInterception(true);
        page.on('request', (r) => (r.url().endsWith('/poster.jpg')
          ? r.respond({ status: 404, body: 'sabotage' }) : r.continue()));
      }
      if (SABOTAGE === 'leak') await addParams(page, MEASURED_LEAK);
      if (SABOTAGE === 'alias') {
        await page.evaluateOnNewDocument(() => {
          const u = new URL(location.href);
          if (u.searchParams.has('original')) {
            u.searchParams.delete('original');
            history.replaceState(null, '', u.pathname + u.search);
          }
        });
      }
    },
  }, async ({ page, errors }) => {
    await page.waitForFunction(waitFor, { timeout: 600000 });
    if (plant) await page.evaluate(plant);
    const state = await page.evaluate(() => {
      const css = (el) => {
        if (!el) return null;
        const c = getComputedStyle(el);
        return { display: c.display, opacity: c.opacity, pointerEvents: c.pointerEvents };
      };
      const canvas = document.querySelector('canvas');
      const start = document.getElementById('start');
      const poster = document.getElementById('poster');
      return {
        headless: document.documentElement.classList.contains('headless'),
        version: document.documentElement.dataset.version ?? null,
        playing: document.body.classList.contains('playing'),
        launch: css(document.getElementById('launch')),
        poster: poster ? { ...css(poster), naturalWidth: poster.naturalWidth, complete: poster.complete } : null,
        canvasCount: document.querySelectorAll('canvas').length,
        canvas: canvas ? { id: canvas.id, w: canvas.width, h: canvas.height, style: canvas.getAttribute('style') ?? '' } : null,
        start: start ? { disabled: start.disabled, text: start.textContent.trim() } : null,
        scales: window.__sonnetScales ?? null,
      };
    });
    return { state, errors: [...errors], page };
  });
}

// ---- measured paths: no card, no poster, one canvas, the authentic frame size
const plantCover = SABOTAGE === 'cover' ? () => {
  const d = document.createElement('div');
  d.id = 'launch';
  d.style.cssText = 'position:fixed;inset:0;z-index:2;background:rgba(238,238,250,.9)';
  document.body.appendChild(d);
} : SABOTAGE === 'canvas' ? () => {
  document.body.insertBefore(document.createElement('canvas'), document.getElementById('screen'));
} : null;

for (const q of ['?inspect=1', '?pos=0x1100']) {
  const { state: s } = await load(q, { waitFor: 'window.__sonnetReady === true', plant: plantCover });
  console.log(`${q}`);
  ok(s.headless, `${q}: html.headless is set`);
  ok(s.launch === null, `${q}: #launch does not exist`, JSON.stringify(s.launch));
  ok(s.poster === null, `${q}: #poster does not exist`, JSON.stringify(s.poster));
  ok(s.canvasCount === 1 && s.canvas?.id === 'screen', `${q}: exactly one <canvas>, and it is #screen`,
    `${s.canvasCount} canvas, first #${s.canvas?.id}`);
  ok(s.canvas?.w === 640 && s.canvas?.h === 480, `${q}: drawing buffer is 640x480`, `${s.canvas?.w}x${s.canvas?.h}`);
  ok(s.scales?.tex === 1 && s.scales?.atlas === 1 && s.scales?.remasterDefault === false,
    `${q}: a measured page keeps the original's scales (tex 1, atlas 1, no remaster default)`,
    JSON.stringify(s.scales));
}

// ---- the alias: both spellings declare the authentic path; the default does not
for (const [q, want] of [['?inspect=1', 'remaster'], ['?inspect=1&original', 'original'],
  ['?inspect=1&quality=original', 'original']]) {
  const { state: s } = await load(q, { waitFor: 'window.__sonnetReady === true' });
  ok(s.version === want, `${q}: html[data-version] is "${want}"`, String(s.version));
}

// ---- the viewer's page: card up, poster loaded, start live; pressing it hands over
{
  const deadstart = SABOTAGE === 'deadstart' ? () => {
    const b = document.getElementById('start'); b.disabled = true; b.textContent = 'loading…';
  } : null;
  const r = await withPage({
    root: 'productions/sonnet', path: '/web/index.html', query: '',
    width: 1024, height: 768, viewport: { width: 1024, height: 768 },
    beforeGoto: async (page) => {
      if (SABOTAGE === 'noremaster') await addParams(page, LIVE_NOREMASTER);
      if (SABOTAGE === 'poster') {
        await page.setRequestInterception(true);
        page.on('request', (rq) => (rq.url().endsWith('/poster.jpg')
          ? rq.respond({ status: 404, body: 'sabotage' }) : rq.continue()));
      }
    },
  }, async ({ page }) => {
    // #start is enabled at the end of main.js's module body; under `deadstart` it is
    // disabled again right after, so wait for the module, not for the button.
    await page.waitForFunction(() => document.getElementById('start')?.textContent.trim() === 'start'
      || document.getElementById('start')?.disabled === false, { timeout: 600000 });
    await page.waitForFunction(() => document.getElementById('poster')?.complete === true, { timeout: 60000 });
    if (deadstart) await page.evaluate(deadstart);
    const before = await page.evaluate(() => {
      const c = (el) => { const s = getComputedStyle(el); return { display: s.display, opacity: s.opacity, pe: s.pointerEvents }; };
      const p = document.getElementById('poster'), st = document.getElementById('start');
      return {
        headless: document.documentElement.classList.contains('headless'),
        version: document.documentElement.dataset.version,
        launch: c(document.getElementById('launch')),
        posterW: p.naturalWidth, posterH: p.naturalHeight,
        start: { disabled: st.disabled, text: st.textContent.trim() },
        canvasCount: document.querySelectorAll('canvas').length,
        scales: window.__sonnetScales ?? null,
        offers: [...document.querySelectorAll('.version > span')]
          .filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.querySelector('a')?.getAttribute('href')),
      };
    });
    let after = null;
    if (!before.start.disabled) {
      await page.click('#start');
      await new Promise((res) => setTimeout(res, 800));      // past the .6 s fade
      after = await page.evaluate(() => ({
        playing: document.body.classList.contains('playing'),
        pe: getComputedStyle(document.getElementById('launch')).pointerEvents,
        opacity: getComputedStyle(document.getElementById('launch')).opacity,
      }));
      // fit() sizes the drawing buffer inside boot, after the precalc starts. Wait
      // for the boot to have sized it (or 120 s), then read it.
      await page.waitForFunction(() => document.getElementById('screen').width !== 640,
        { timeout: 120000 }).catch(() => {});
      after.canvas = await page.evaluate(() => {
        const c = document.getElementById('screen'); return [c.width, c.height];
      });
    }
    return { before, after };
  });
  const b = r.before;
  console.log('plain URL');
  ok(!b.headless, 'plain: html.headless is NOT set');
  ok(b.version === 'remaster', 'plain: html[data-version] is "remaster"', b.version);
  ok(b.launch.display !== 'none' && Number(b.launch.opacity) === 1 && b.launch.pe !== 'none',
    'plain: the card is shown and takes input', JSON.stringify(b.launch));
  ok(b.posterW === 1920 && b.posterH === 1440, 'plain: poster.jpg arrived (1920x1440)', `${b.posterW}x${b.posterH}`);
  ok(!b.start.disabled && b.start.text === 'start', 'plain: #start is enabled and says "start"', JSON.stringify(b.start));
  ok(b.canvasCount === 1, 'plain: exactly one <canvas>', String(b.canvasCount));
  ok(b.offers.length === 1 && b.offers[0] === '?original', 'plain: the card offers the original (?original)',
    JSON.stringify(b.offers));
  ok(b.scales?.tex === 2 && b.scales?.atlas === 2 && b.scales?.remasterDefault === true,
    'plain: the live page gets the remaster (tex 2, atlas 2)', JSON.stringify(b.scales));
  // 1024x768 at dpr 1: s = min(1024/640, 768/480) = 1.6, quantised to eighths = 1.625.
  ok(r.after?.canvas?.[0] === 1040 && r.after?.canvas?.[1] === 780,
    'plain: after start the drawing buffer follows the window (1040x780 = 1.625x at 1024x768)',
    JSON.stringify(r.after?.canvas));
  ok(r.after?.playing === true && r.after?.pe === 'none' && Number(r.after?.opacity) < 0.05,
    'plain: pressing #start hands over (body.playing, card faded and inert)', JSON.stringify(r.after));
}

// ---- the visitor's ?original: authentic scales, the card offers the remaster back
{
  const o = await withPage({
    root: 'productions/sonnet', path: '/web/index.html', query: '?original',
    width: 1024, height: 768, viewport: { width: 1024, height: 768 },
  }, async ({ page }) => {
    await page.waitForFunction(() => document.getElementById('start')?.disabled === false, { timeout: 600000 });
    return page.evaluate(() => ({
      version: document.documentElement.dataset.version,
      scales: window.__sonnetScales ?? null,
      canvas: [document.getElementById('screen').width, document.getElementById('screen').height],
      offers: [...document.querySelectorAll('.version > span')]
        .filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.querySelector('a')?.getAttribute('href')),
    }));
  });
  console.log('?original');
  ok(o.version === 'original', '?original: html[data-version] is "original"', o.version);
  ok(o.scales?.tex === 1 && o.scales?.atlas === 1 && o.scales?.remasterDefault === false,
    "?original: the original's scales (tex 1, atlas 1)", JSON.stringify(o.scales));
  ok(o.canvas[0] === 640 && o.canvas[1] === 480, '?original: drawing buffer is 640x480', o.canvas.join('x'));
  ok(o.offers.length === 1 && o.offers[0] === './', '?original: the card offers the remaster (./)', JSON.stringify(o.offers));
}

// ---- a large window: the remaster follows it PAST 2x. The 2x ceiling (1280x960) was
// lifted on 2026-12-06 after the black-screen report it guarded did not reproduce
// (REMASTER.md amendment). 1600x1200 at dpr 1 is scale 2.5, exactly an eighth, so
// the drawing buffer is the window: 1600x1200. Below the 8.3 Mpx budget, which stays.
{
  const big = await withPage({
    root: 'productions/sonnet', path: '/web/index.html', query: '',
    width: 1600, height: 1200, viewport: { width: 1600, height: 1200 },
    beforeGoto: async (page) => { if (SABOTAGE === 'cap') await addParams(page, { render: '2' }); },
  }, async ({ page }) => {
    await page.waitForFunction(() => document.getElementById('start')?.disabled === false, { timeout: 600000 });
    await page.click('#start');
    await page.waitForFunction(() => document.getElementById('screen').width !== 640,
      { timeout: 120000 }).catch(() => {});
    return page.evaluate(() => [document.getElementById('screen').width, document.getElementById('screen').height]);
  });
  console.log('plain, 1600x1200');
  ok(big[0] === 1600 && big[1] === 1200,
    'plain: a 1600x1200 window renders at 1600x1200 (2.5x: no 2x ceiling)', big.join('x'));
}

console.log(`\n${fails === 0 ? 'ALL PASS' : fails + ' FAILED'}`);
process.exit(fails === 0 ? 0 : 1);
