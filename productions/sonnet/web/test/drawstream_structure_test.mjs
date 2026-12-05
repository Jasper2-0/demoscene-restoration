#!/usr/bin/env node
// drawstream_structure_test.mjs — the port's D3D8 draw stream vs the ORIGINAL's, per scene.
//
// PURPOSE / INVOCATION
//   For every scene fixture the emulated original recorded (work/re/oracle/fixtures/
//   drawstream/<scene>_<ms>ms, targets/drawstream.py), record the port's stream for the
//   same object at the same music position (tools/record-minid3d8-draws.mjs --obj) and
//   compare STRUCTURE in submission order (tools/compare-drawstream.mjs --json), whole
//   frame and pass by pass. Each scene's agreement is held against
//   work/verify/drawstream-pins.json: it may only improve.
//     node web/test/drawstream_structure_test.mjs            # the gate
//     node web/test/drawstream_structure_test.mjs --bless    # adopt today's numbers as pins
//     node web/test/drawstream_structure_test.mjs --only=scene4_224184ms
//
// MODE: CHECK — exits 1 if any scene's structure regressed against its pin, or a pinned
//   fixture is missing; 0 otherwise (an IMPROVEMENT is reported and asks for --bless,
//   it does not fail); 2 on bad invocation. --bless is RECORD and always exits 0.
//
// OBSERVABLE: per scene — shapeAgree (draws whose prim:vertexCount:stride pair by
//   order), firstDiff (index of the first shape divergence, -1 = none), and per pass
//   (FUN_00406004 call k / the k-th #drawAll) and per WALK within it (FUN_00405f8b call
//   n, routed by node flags +0xa4) the same two. Draws outside any pass (the original's
//   render tail) are counted, never paired into a pass. Not vertex bytes and not
//   state: the port's capture instant is SETTLE_MS later than the oracle's (main.js),
//   so time-evolved values legitimately differ; structure does not.
//
// UNITS: draws (never triangles); positions are music positions (order << 8 | row).
//
// PAIRING AND COVERAGE: one fixture per built scene (0,1,2,3,4,5,7,8; scene 5 twice),
//   the scene object only (--obj). Sky/flare/text draws of OTHER objects are excluded on
//   both sides; draws of the scene object outside a pass are compared in the whole-frame
//   numbers only.
//
// VALIDATION: DRAWSTREAM_SABOTAGE=dropdraw deletes the FIRST draw of the port's stream
//   (data under test, after recording, before comparing). Every pinned scene's firstDiff
//   then falls to 0 or its agreement drops, and the gate must exit 1.
//
// FALSE FINDING PREVENTED: "the port draws what the original draws" asserted from pixel
//   scores. Issue #50 (the beach ground) was the same 171 draws in the wrong order — no
//   pixel metric attributed it; a structural stream compare did. A pin is the ADDRESS of
//   the first divergence, so a change that moves it earlier is caught even when the
//   frame still scores the same.
//
// LIMITATIONS: a recorder whose headless Chrome dies mid-recording is retried ONCE
//   (logged); this is not a measured failure. The pins encode TODAY'S known divergences (open issues, not targets), so
//   this guards against regression, not toward fidelity. Fixtures recorded before
//   2026-12-04 ran on a frozen emulated clock (drawstream.py set_clock) and are not used.
//   All nine scenes take ~26 s (measured 2026-12-04), so the gate is in the fast set.
//
// STATUS: gate, 2026-12-04.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROD = path.resolve(HERE, '../..');
const REPO = path.resolve(PROD, '../..');
const FIXTURES = path.join(PROD, 'work/re/oracle/fixtures/drawstream');
const PINS = path.join(PROD, 'work/verify/drawstream-pins.json');
const SABOTAGE = process.env.DRAWSTREAM_SABOTAGE ?? '';

const args = process.argv.slice(2);
const BLESS = args.includes('--bless');
const ONLY = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7);
for (const a of args) if (!/^--(bless|only=.*)$/.test(a)) {
  console.error('usage: drawstream_structure_test.mjs [--bless] [--only=<fixture>]');
  process.exit(2);
}

// scene -> timeline object (re/oracle/targets/drawstream.py OBJ_FOR_SCENE)
const OBJ_FOR_SCENE = { 0: 3, 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 7: 9, 8: 10 };

const pins = fs.existsSync(PINS) ? JSON.parse(fs.readFileSync(PINS, 'utf8')) : { scenes: {} };
const fixtures = fs.readdirSync(FIXTURES).filter((d) => fs.existsSync(path.join(FIXTURES, d, 'draws.jsonl')))
  .filter((d) => !ONLY || d === ONLY).sort();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sonnet-ds-'));

let failures = 0, improved = 0;
const fail = (m) => { failures++; console.log(`  FAIL  ${m}`); };
const now = {};
try {
  for (const name of fixtures) {
    const oracleFile = path.join(FIXTURES, name, 'draws.jsonl');
    const oracle = JSON.parse(fs.readFileSync(oracleFile, 'utf8').split('\n')[0]);
    const scene = oracle.at?.scene;
    const pos = oracle.at?.position;
    if (!(scene in OBJ_FOR_SCENE) || !pos) { fail(`${name}: fixture has no scene/position (${JSON.stringify(oracle.at)})`); continue; }
    if (oracle.partial) { fail(`${name}: the oracle frame is PARTIAL — not comparable`); continue; }
    const portFile = path.join(tmp, `${name}.jsonl`);
    const record = () => execFileSync('node', ['tools/record-minid3d8-draws.mjs', 'sonnet', '--pos', pos,
      '--obj', String(OBJ_FOR_SCENE[scene]), '--out', portFile], { cwd: REPO, stdio: 'pipe', maxBuffer: 1 << 28 });
    // ONE retry, and only when the BROWSER died (the tab or target vanished
    // mid-recording). That is not a measurement: seen twice on 2026-12-05 under
    // memory pressure, once at scene 8 ("Target closed") and once at scene 5
    // ("frame got detached"), each time on an unchanged tree that recorded fine on
    // the next run. Any other failure, or a second crash, still fails the gate.
    try { record(); } catch (e) {
      const why = String(e.stderr ?? '') + String(e.message ?? '');
      if (!/Target closed|frame got detached|Session closed/.test(why)) throw e;
      console.log(`  retry ${name}: the browser died while recording (${why.match(/Target closed|frame got detached|Session closed/)[0]}) — recording once more`);
      record();
    }
    if (SABOTAGE === 'dropdraw') {
      const r = JSON.parse(fs.readFileSync(portFile, 'utf8').split('\n')[0]);
      r.draws.shift();
      fs.writeFileSync(portFile, JSON.stringify(r) + '\n');
    }
    const out = execFileSync('node', ['tools/compare-drawstream.mjs', oracleFile, portFile, '--json'],
      { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 });
    const c = JSON.parse(out.trim().split('\n').pop());
    now[name] = { pos, obj: OBJ_FOR_SCENE[scene], drawsOriginal: c.drawsA, drawsPort: c.drawsB,
      shapeAgree: c.shapeAgree, firstDiff: c.firstDiff,
      passes: Object.fromEntries(c.passes.map((p) => [p.pass, { agree: p.agree, firstDiff: p.firstDiff, a: p.a, b: p.b,
        walks: Object.fromEntries((p.walks ?? []).map((w) => [w.walk, { agree: w.agree, firstDiff: w.firstDiff, a: w.a, b: w.b,
          mask: w.mask, mode: w.mode }])) }])) };
    const passTxt = c.passes.map((p) => `p${p.pass} ${p.agree}/${Math.max(p.a, p.b)}${p.firstDiff < 0 ? '' : `@${p.firstDiff}`}`).join('  ');
    console.log(`  ${name.padEnd(18)} obj ${OBJ_FOR_SCENE[scene]}  ${pos}  original ${c.drawsA} / port ${c.drawsB}` +
      `  agree ${c.shapeAgree}  first divergence ${c.firstDiff < 0 ? 'none' : c.firstDiff}   ${passTxt}`);
    if (BLESS) continue;
    const pin = pins.scenes[name];
    if (!pin) { fail(`${name}: no pin — run with --bless to adopt it`); continue; }
    // -1 (no divergence) is the best possible firstDiff.
    const rank = (fd, n) => (fd < 0 ? Infinity : fd);
    const worse = [], better = [];
    if (c.shapeAgree < pin.shapeAgree) worse.push(`agreement ${pin.shapeAgree} -> ${c.shapeAgree}`);
    if (c.shapeAgree > pin.shapeAgree) better.push(`agreement ${pin.shapeAgree} -> ${c.shapeAgree}`);
    if (rank(c.firstDiff) < rank(pin.firstDiff)) worse.push(`first divergence ${pin.firstDiff} -> ${c.firstDiff}`);
    if (rank(c.firstDiff) > rank(pin.firstDiff)) better.push(`first divergence ${pin.firstDiff} -> ${c.firstDiff}`);
    for (const [p, pp] of Object.entries(pin.passes ?? {})) {
      const q = now[name].passes[p];
      if (!q) { worse.push(`pass ${p} vanished`); continue; }
      if (q.agree < pp.agree) worse.push(`pass ${p} agreement ${pp.agree} -> ${q.agree}`);
      if (rank(q.firstDiff) < rank(pp.firstDiff)) worse.push(`pass ${p} first divergence ${pp.firstDiff} -> ${q.firstDiff}`);
      if (q.agree > pp.agree || rank(q.firstDiff) > rank(pp.firstDiff)) better.push(`pass ${p}`);
      for (const [w, pw] of Object.entries(pp.walks ?? {})) {
        const qw = q.walks?.[w];
        if (!qw) { worse.push(`pass ${p} walk ${w} vanished`); continue; }
        if (qw.agree < pw.agree) worse.push(`pass ${p} walk ${w} agreement ${pw.agree} -> ${qw.agree}`);
        if (rank(qw.firstDiff) < rank(pw.firstDiff)) worse.push(`pass ${p} walk ${w} first divergence ${pw.firstDiff} -> ${qw.firstDiff}`);
      }
    }
    if (worse.length) fail(`${name}: REGRESSED — ${worse.join('; ')}`);
    else if (better.length) { improved++; console.log(`  note  ${name}: improved (${better.join('; ')}) — re-pin with --bless in the commit that earned it`); }
  }
  if (!BLESS) for (const name of Object.keys(pins.scenes)) {
    if (!ONLY && !fixtures.includes(name)) fail(`${name}: pinned, but its oracle fixture is gone`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

if (BLESS) {
  const merged = { note: 'Structural agreement of the port\'s D3D8 stream with the emulated original\'s, per scene '
    + '(web/test/drawstream_structure_test.mjs). Pins are TODAY\'S state including known divergences — a floor, '
    + 'not a target. Move them only with --bless, in the commit that earned the change.',
    scenes: { ...(ONLY ? pins.scenes : {}), ...now } };
  fs.writeFileSync(PINS, JSON.stringify(merged, null, 2) + '\n');
  console.log(`pinned ${Object.keys(now).length} scene(s) -> ${path.relative(REPO, PINS)}`);
  process.exit(0);
}
console.log(failures ? `\n${failures} failure(s)` : `\nok — ${fixtures.length} scene(s) at or above their pins${improved ? `, ${improved} improved` : ''}`);
process.exit(failures ? 1 : 0);
