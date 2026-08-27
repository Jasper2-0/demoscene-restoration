import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = process.argv[2];
const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png', '.mp3':'audio/mpeg',
  '.txt':'text/plain', '.hjb':'application/octet-stream', '.ob3':'application/octet-stream' };
const missing = [];
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html';
  const file = path.join(ROOT, rel);
  fs.readFile(file, (err, buf) => {
    if (err) { missing.push(rel); res.writeHead(404); res.end('no'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream' });
    res.end(buf);
  });
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new', args: ['--use-angle=metal', '--hide-scrollbars', '--window-size=900,760'],
  protocolTimeout: 300000,
});
const page = await browser.newPage();
const errors = [], logs = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
await page.goto(`http://127.0.0.1:${port}/index.html?${process.argv[4] ?? 't=4&keep=1'}`, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction('window.__demoReady === true', { timeout: 60000 }).catch(() => {});

const info = await page.evaluate(() => ({
  ready: !!window.__demoReady,
  state: window.__demo ? window.__demo.state() : null,
  status: document.getElementById('status')?.textContent ?? '',
  glError: (() => { const c = document.getElementById('screen').getContext('webgl2'); return c ? c.getError() : 'no ctx'; })(),
  nonBlank: (() => {
    const c = document.getElementById('screen');
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
    const x = t.getContext('2d'); x.drawImage(c, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i+1] + d[i+2] > 24) lit++;
    return { litPixels: lit, total: d.length / 4 };
  })(),
}));
console.log(JSON.stringify(info, null, 1));
if (errors.length) { console.log('PAGE ERRORS:'); for (const e of errors.slice(0,5)) console.log('  ' + e); }
if (missing.length) { console.log('404s:', [...new Set(missing)].slice(0,8)); }
const interesting = logs.filter(l => !/^log: $/.test(l)).slice(0,6);
if (interesting.length) { console.log('CONSOLE:'); for (const l of interesting) console.log('  ' + l); }
await page.screenshot({ path: process.argv[3] });
await browser.close(); server.close();
