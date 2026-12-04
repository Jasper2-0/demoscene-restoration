// Headless runner for test/minid3d8_test.html.
// Serves web/ over http, loads the page in headless Chrome (ANGLE/Metal
// like the real target), waits for window.__done and prints every result.
//
//   node web/test/run_minid3d8_test.mjs
//   (the --experimental-default-type=module this once needed is gone from Node 26, and with it
//   run_all.mjs's whole tier 1: every file here is .mjs, so no flag is wanted)
//
// SABOTAGE (work/verify/gates.json): MINID3D8_SABOTAGE rewrites minid3d8.js AS SERVED, so the
// page tests a defective shim and the source tree is never touched:
//   winding — gl.frontFace(gl.CCW): D3D's clockwise front face lost
//   blend   — D3DBLEND_INVSRCALPHA mapped to gl.ONE
//   (puppeteer-core resolves via ../../../ptct/work/js — hoisted to the repo root)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.join(here, '..');
const require = createRequire(path.join(here, '..', '..', '..', 'ptct', 'work', 'js', 'noop.js'));
const puppeteer = require('puppeteer-core');

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.css': 'text/css',
};
const SABOTAGE = process.env.MINID3D8_SABOTAGE ?? '';
const PLANTS = {
  winding: ['gl.frontFace(gl.CW);', 'gl.frontFace(gl.CCW);'],
  blend: ['case D3DBLEND_INVSRCALPHA: return gl.ONE_MINUS_SRC_ALPHA;', 'case D3DBLEND_INVSRCALPHA: return gl.ONE;'],
};
if (SABOTAGE && !PLANTS[SABOTAGE]) { console.error(`unknown MINID3D8_SABOTAGE=${SABOTAGE}`); process.exit(2); }
// A plant whose target text is gone would serve the real shim and read as a pass: refuse instead.
const sabotaged = (src) => {
  const [from, to] = PLANTS[SABOTAGE];
  if (!src.includes(from)) throw new Error(`sabotage ${SABOTAGE}: '${from}' not in minid3d8.js`);
  return src.replace(from, to);
};
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  const p = path.join(webRoot, rel);
  try {
    let data = fs.readFileSync(p);
    if (SABOTAGE && rel === 'js/minid3d8.js') data = Buffer.from(sabotaged(data.toString('utf8')));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--use-angle=metal', '--hide-scrollbars', '--window-size=900,800'],
});
const page = await browser.newPage();
await page.setViewport({ width: 900, height: 800 });
page.on('console', (m) => console.log(`[page:${m.type()}]`, m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

await page.goto(`http://127.0.0.1:${port}/test/minid3d8_test.html`, { waitUntil: 'load' });
try {
  await page.waitForFunction('window.__done === true', { timeout: 30000 });
} catch {
  console.log('TIMEOUT: the page never finished.');
}
const results = await page.evaluate(() => window.__results || []);
let pass = 0;
for (const r of results) {
  if (r.pass) pass++;
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '   [' + r.detail + ']' : ''}`);
}
console.log(`\n${pass}/${results.length} passed`);

await browser.close();
server.close();
process.exit(pass === results.length && results.length > 0 ? 0 : 1);
