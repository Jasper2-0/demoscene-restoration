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
// THE ALIAS. `?original` and `?quality=original` must select the same path. Frames
// barely tell the two paths apart at most positions (0.74 RMSE at the one sample of
// six where they differ, 2026-12-05), so this reads the page's own declaration,
// html[data-version], which main.js derives from the same AUTHENTIC flag that gates
// every authentic-path branch.
//
// PAIRING AND COVERAGE  page loads: ?inspect=1, ?pos=0x1100, ?inspect=1&original,
//             ?inspect=1&quality=original, the plain URL and ?original. It is the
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

import { withPage } from '../../../../tools/harness/index.mjs';

const SABOTAGE = process.env.LAUNCHER_SABOTAGE ?? '';
let fails = 0;
const ok = (c, msg, extra = '') => {
  console.log((c ? 'PASS' : 'FAIL') + '  ' + msg + (extra ? `   [${extra}]` : ''));
  if (!c) fails++;
};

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
  ok(r.after?.playing === true && r.after?.pe === 'none' && Number(r.after?.opacity) < 0.05,
    'plain: pressing #start hands over (body.playing, card faded and inert)', JSON.stringify(r.after));
}

console.log(`\n${fails === 0 ? 'ALL PASS' : fails + ' FAILED'}`);
process.exit(fails === 0 ? 0 : 1);
