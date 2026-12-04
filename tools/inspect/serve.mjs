// serve.mjs — open the inspector on a production.
//
//   node tools/inspect/serve.mjs lapsus
//   node tools/inspect/serve.mjs lapsus --tag=after-fix
//
// Serves the REPO ROOT, because the inspector page needs three things that
// live in different trees: itself (tools/inspect/web/), the production's demo
// (productions/<p>/web/), and the sweep's results and cached reference frames
// (productions/<p>/work/verify/inspect/). One root keeps it to one origin, so
// the inspector can reach into the iframe for the adapter.
//
// It also answers three small API routes, which is why this is a server rather
// than "open the file". The page needs to WRITE (notes) and to read things a
// browser cannot (the GitHub tracker, via `gh`).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { serve, fromRepo } from '../harness/index.mjs';
import { addNote, listNotes, outDir } from './notes.mjs';
import { scorePair, grayOf, scoreRegion } from './compare.mjs';
import { refPathFor } from './refpath.mjs';
import { listRegions, addRegion, removeRegion, validateRect } from './regions.mjs';

const argv = process.argv.slice(2);
const prod = argv.find((a) => !a.startsWith('--'));
const tag = (argv.find((a) => a.startsWith('--tag=')) ?? '').slice(6);
if (!prod) {
  const names = fs.readdirSync(fromRepo('productions'), { withFileTypes: true })
    .filter((d) => d.isDirectory()).map((d) => d.name).sort();
  console.error(`usage: node tools/inspect/serve.mjs <production> [--tag=x]\n` +
                `       productions: ${names.join(', ')}`);
  process.exit(2);
}
if (!fs.existsSync(fromRepo('productions', prod, 'web', 'index.html'))) {
  console.error(`${prod} has no web/index.html`); process.exit(2);
}
const runFile = path.join(outDir(prod), `run${tag ? `-${tag}` : ''}.json`);
if (!fs.existsSync(runFile)) {
  console.warn(`  note: no sweep results yet (${path.basename(runFile)}).\n` +
               `  the inspector still scrubs, just without scores:\n` +
               `    node tools/inspect/sweep.mjs ${prod}\n`);
}

const json = (res, code, obj) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(obj));
};

const KEY_RE = /<!--\s*sweep-key:\s*([^\s]+)\s*-->/;
const NOTE_RE = /inspector note ([\w.-]+)/;

/**
 * The tracker, placed in TIME.
 *
 * An issue is only useful on a timeline if it knows where it belongs, and the
 * two kinds know it differently: a sweep issue names a part (so it spans that
 * part's window), while a note names an instant (so it pins there). Resolving
 * that here rather than in the page keeps `gh` — and the guesswork — on one
 * side of the wire.
 */
function trackerInTime() {
  let issues = [];
  try {
    issues = JSON.parse(execFileSync('gh',
      ['issue', 'list', '--state', 'all', '--limit', '300',
       '--json', 'number,title,state,body,labels,url'],
      { encoding: 'utf8', cwd: fromRepo('.'), maxBuffer: 1 << 24 }));
  } catch (e) {
    return { error: String(e.message ?? e).split('\n')[0], issues: [] };
  }
  const run = fs.existsSync(runFile) ? JSON.parse(fs.readFileSync(runFile, 'utf8')) : null;
  const notes = listNotes(prod);
  const partSpan = new Map();
  if (run) {
    for (const s of run.samples) {
      const cur = partSpan.get(s.part) ?? { from: Infinity, to: -Infinity, worst: null };
      cur.from = Math.min(cur.from, s.captureTime);
      cur.to = Math.max(cur.to, s.captureTime);
      if (!cur.worst || s.r < cur.worst.r) cur.worst = s;
      partSpan.set(s.part, cur);
    }
  }

  const out = [];
  for (const it of issues) {
    const labels = (it.labels ?? []).map((l) => l.name);
    if (!labels.includes(`prod:${prod}`)) continue;
    const sev = labels.find((l) => l.startsWith('sev:'))?.slice(4) ?? null;

    const nm = NOTE_RE.exec(it.body ?? '');
    if (nm) {
      const n = notes.find((x) => x.id === nm[1]);
      if (n?.captureTime != null) {
        out.push({ ...pick(it), sev, kind: 'note', part: n.part, at: n.captureTime });
        continue;
      }
    }
    const km = KEY_RE.exec(it.body ?? '');
    if (km) {
      const part = km[1].split('/')[1];
      const sp = partSpan.get(part);
      out.push({ ...pick(it), sev, kind: 'sweep', part,
        from: sp?.from ?? null, to: sp?.to ?? null, at: sp?.worst?.captureTime ?? null });
      continue;
    }
    out.push({ ...pick(it), sev, kind: 'other', part: null });
  }
  return { issues: out };
}
const pick = (it) => ({ number: it.number, title: it.title, state: it.state, url: it.url });

const server = await serve(fromRepo('.'), {
  routes: {
    'POST /_inspect/note': async (req, res, body) => {
      const stored = addNote({ ...body, prod });
      console.log(`  note ${stored.id}  ${stored.part} @ ${stored.local}s` +
        (stored.issue ? `  -> ${stored.issue.url ?? '#' + stored.issue.number}` : '') +
        (stored.issueError ? `  (github: ${stored.issueError})` : ''));
      json(res, 200, stored);
    },
    // Score an arbitrary rendered frame against the cached reference for an instant.
    //
    // The browser must NOT compute r itself. compare.mjs scores through ffmpeg
    // (crop -> scale -> gray) and the sweep uses that exact path; a hand-rolled
    // canvas correlation would drift from the gate, which is the divergence
    // compare.mjs exists to prevent. So the page renders (it already does, on every
    // navigation) and the server scores, reusing scorePair unchanged.
    //
    // Body: { png: dataURL, captureTime: number, frameRect: {x,y,w,h}|null,
    //         region: {x,y,w,h}|null }
    //
    // `frameRect` and `region` are DIFFERENT RECTANGLES and both may be
    // present. frameRect is the geometry correction ffmpeg applies to ours
    // before the scale; region is a measurement restriction applied to both
    // sides afterwards, in 640x480 space. See compare.mjs's clampBox.
    'POST /_inspect/score': async (req, res, body) => {
      const { png, captureTime, frameRect = null, region = null } = body ?? {};
      if (typeof png !== 'string' || !png.startsWith('data:image/png;base64,')) {
        return json(res, 400, { error: 'expected a PNG data URL' });
      }
      if (!Number.isFinite(captureTime)) {
        return json(res, 400, { error: 'captureTime must be a finite number' });
      }
      // The SAME cached file the sweep wrote. Not re-extracted here: a second ffmpeg
      // seek could land on a different frame and score against a different picture.
      // refPathFor, not a hand-built name: the capture rect is part of the
      // filename, and building it here meant this route 409'd on every
      // production that has one.
      const ref = refPathFor(prod, captureTime);
      if (!fs.existsSync(ref)) {
        return json(res, 409, { error: `no cached reference frame for ${captureTime.toFixed(3)}s`
          + ` — run the sweep first so ${path.basename(ref)} exists` });
      }
      const tmp = path.join(os.tmpdir(), `inspect-score-${process.pid}.png`);
      try {
        fs.writeFileSync(tmp, Buffer.from(png.split(',')[1], 'base64'));
        const out = scorePair(tmp, ref, frameRect);
        if (region) {
          // Decoded once more rather than threaded out of scorePair, because a
          // live score is one frame on a keystroke and clarity is worth more
          // here than the second ffmpeg call. The sweep, which does this
          // hundreds of times, reuses the buffers it already has.
          try {
            const rect = validateRect(region);
            out.region = { rect, ...scoreRegion(grayOf(tmp, frameRect), grayOf(ref), rect) };
          } catch (e) {
            out.regionError = String(e?.message ?? e);
          }
        }
        json(res, 200, out);
      } catch (e) {
        json(res, 500, { error: String(e?.message ?? e) });
      } finally {
        try { fs.unlinkSync(tmp); } catch { /* already gone */ }
      }
    },
    // Which sweeps exist. The page fetches run[-TAG].json directly, so a mistyped
    // ?tag= 404s and the inspector degrades to "no sweep yet" — indistinguishable
    // from never having swept. This lets it say which tag was asked for and what is
    // actually on disk instead.
    'GET /_inspect/runs': async (req, res) => {
      let tags = [];
      try {
        tags = fs.readdirSync(outDir(prod))
          .map((f) => /^run(?:-(.+))?\.json$/.exec(f))
          .filter(Boolean)
          .map((m) => m[1] ?? '')
          .sort();
      } catch { /* no output dir yet */ }
      json(res, 200, { tags });
    },
    'GET /_inspect/notes': async (req, res) => json(res, 200, listNotes(prod)),
    // Marked regions. Declaring one is what turns "this looked wrong" into a
    // number the sweep re-measures on its own every run.
    'GET /_inspect/regions': async (req, res) => json(res, 200, { regions: listRegions(prod) }),
    'POST /_inspect/region': async (req, res, body) => {
      try {
        const stored = addRegion(prod, body ?? {});
        console.log(`  region ${stored.id}  "${stored.label}"  ${stored.scope}`
          + `${stored.part ? ` ${stored.part}` : ''}  `
          + `${stored.rect.w}x${stored.rect.h} at ${stored.rect.x},${stored.rect.y}`);
        json(res, 200, stored);
      } catch (e) {
        // 400, not 500: a too-small rect is the user being told why, not a bug.
        json(res, 400, { error: String(e?.message ?? e) });
      }
    },
    'POST /_inspect/region/delete': async (req, res, body) => {
      const ok = removeRegion(prod, body?.id);
      json(res, ok ? 200 : 404, ok ? { ok } : { error: `no region ${body?.id}` });
    },
    'GET /_inspect/issues': async (req, res) => json(res, 200, trackerInTime()),
    // The production's .exp scenes, for the EXP inspector (exp.html). Repo-relative URLs: the
    // page fetches the bytes itself and parses them with the shared parser.
    'GET /_inspect/exp-list': async (req, res) => {
      const root = fromRepo('productions', prod, 'web'), found = [];
      const walk = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const f = path.join(dir, e.name);
          if (e.isDirectory()) { if (e.name !== 'shared') walk(f); } else if (/\.exp$/i.test(e.name)) found.push(f);
        }
      };
      walk(root);
      json(res, 200, { prod, scenes: found.sort().map((f) => ({
        name: path.basename(f), url: '/' + path.relative(fromRepo('.'), f).split(path.sep).join('/') })) });
    },
    // The reference frame for one instant. The page cannot build this path
    // itself: the capture rect is encoded in the filename and the browser has
    // no prod.json. It used to try, and on a production WITH a rect the
    // reference pane silently showed nothing at all.
    'GET /_inspect/ref': async (req, res) => {
      const t = Number(new URL(req.url, 'http://x').searchParams.get('t'));
      if (!Number.isFinite(t)) return json(res, 400, { error: 't must be a finite number' });
      const f = refPathFor(prod, t);
      if (!fs.existsSync(f)) {
        return json(res, 404, { error: `no cached reference for ${t.toFixed(3)}s`
          + ` — run the sweep so ${path.basename(f)} exists` });
      }
      res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-cache' });
      res.end(fs.readFileSync(f));
    },
  },
});

const url = `${server.url}/tools/inspect/web/index.html?prod=${prod}${tag ? `&tag=${tag}` : ''}`;
console.log(`\n  inspector  ->  ${url}`);
console.log(`  exp scenes ->  ${server.url}/tools/inspect/web/exp.html?prod=${prod}\n`);
console.log('  notes go to work/verify/inspect/notes.json; tick "file" to also send to GitHub');
console.log('  ctrl-c to stop\n');
