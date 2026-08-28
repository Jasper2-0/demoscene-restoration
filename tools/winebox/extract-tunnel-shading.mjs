#!/usr/bin/env node
// extract-tunnel-shading.mjs — the tunnel's per-instance colour and scale.
//
//   node extract-tunnel-shading.mjs <gl.log> --out oracle-tunnel-shading.json
//
// MODE:       EXTRACT — turns a recording into an artifact; it does not judge one.
// OBSERVABLE: the glColor3f and glScalef issued between the tunnel's glBlendFunc and
//             the clear that ends its layer, plus the blend factors themselves.
// UNITS:      colour components in 0..1, scale a multiplier.
//
// WHY THE COLOUR IS THE POINT. `glColor3f` sets alpha to 1 BY DEFINITION, and the
// tunnel draws with glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA) — so the original's tunnel
// is PURELY ADDITIVE. The port set no colour at all and inherited whatever MiniGL last
// held, which is the previous layer's additive material alpha: 0.99, 0.34 or 0.11. At
// 0.11 the star field scaled the DESTINATION by 0.11 and ate the frame.
//
// The tunnel is found in the log by its blend pair, which is UNIQUE: across the whole
// recording glBlendFunc appears as (770, 1) seven times and (770, 770) exactly twice,
// and both of the latter are followed by glTranslatef z = 36000, which is
// TUNNEL.baseDepth. Nothing else in the show blends that way.
//
// Exit: 0 wrote the artifact · 2 bad invocation · 77 no tunnel in the recording
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const logPath = args.find((a) => !a.startsWith('--'));
const outArg = args.find((a) => a.startsWith('--out'));
const outPath = outArg?.includes('=') ? outArg.split('=')[1] : args[args.indexOf(outArg) + 1];
if (!logPath || !outPath) {
  console.error('usage: extract-tunnel-shading.mjs <gl.log> --out <oracle-tunnel-shading.json>');
  process.exit(2);
}

const lines = readFileSync(logPath, 'utf8').split('\n');
const BLEND = /glBlendFunc sfactor (\d+), dfactor (\d+)/;
const COL3 = /glColor3f red ([\d.]+), green ([\d.]+), blue ([\d.]+)/;
const COL4 = /glColor4f red ([\d.]+), green ([\d.]+), blue ([\d.]+), alpha ([\d.]+)/;
const SCALE = /glScalef x ([-\d.]+), y ([-\d.]+), z ([-\d.]+)/;

const groups = [];
for (let i = 0; i < lines.length; i++) {
  const b = BLEND.exec(lines[i]);
  if (!b || b[1] !== '770' || b[2] !== '770') continue;
  const colours = [], scales = [];
  let col4 = 0, base = null;
  for (let j = i + 1; j < lines.length; j++) {
    if (/glClear /.test(lines[j]) && colours.length) break;
    if (base === null) {
      const t = /glTranslatef x [\d.-]+, y [\d.-]+, z ([\d.-]+)/.exec(lines[j]);
      if (t) base = Number(t[1]);
    }
    const c = COL3.exec(lines[j]);
    if (c) { colours.push([Number(c[1]), Number(c[2]), Number(c[3])]); continue; }
    if (COL4.test(lines[j])) col4 += 1;
    const s = SCALE.exec(lines[j]);
    if (s) scales.push(Number(s[1]));
  }
  groups.push({ line: i + 1, baseTranslateZ: base, colours, scales, col4 });
}

if (!groups.length) { console.error(`${logPath}: no tunnel layer (absent)`); process.exit(77); }

const stat = (v) => ({
  count: v.length,
  min: Math.min(...v), max: Math.max(...v),
  mean: v.reduce((a, b) => a + b, 0) / v.length,
  distinct: new Set(v).size,
});

const g = groups[0];
const out = {
  source: logPath.split('/').slice(-2).join('/'),
  groups: groups.length,
  identical: groups.every((x) => x.colours.length === g.colours.length && x.scales.length === g.scales.length),
  blend: { sfactor: 770, dfactor: 770 },
  baseTranslateZ: g.baseTranslateZ,
  // The alpha the blend actually sees. glColor3f leaves it at 1; the count of
  // glColor4f inside the layer is kept so a future recording that DOES set one
  // cannot be read as if it did not.
  colourCall: 'glColor3f',
  alpha: g.col4 === 0 ? 1 : null,
  colour4fInLayer: g.col4,
  instances: g.colours.length,
  // THE PER-INSTANCE SEQUENCES, not just their statistics. Both are DETERMINISTIC: the
  // two tunnel layers in the recording agree on all 480 scales and all 480 colours to
  // the last digit, so this is a fixed function of the instance index and not, as an
  // earlier reading of it had it, something frame-driven.
  scales: g.scales,
  colours: g.colours,
  red: stat(g.colours.map((c) => c[0])),
  green: stat(g.colours.map((c) => c[1])),
  blue: stat(g.colours.map((c) => c[2])),
  scale: stat(g.scales),
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
console.log(`extract-tunnel-shading: ${out.groups} tunnel layer(s), ${out.instances} instance(s) each`);
console.log(`  blend      ${out.blend.sfactor}/${out.blend.dfactor} via ${out.colourCall}, so alpha = ${out.alpha} (${out.colour4fInLayer} glColor4f inside the layer)`);
for (const k of ['red', 'green', 'blue', 'scale']) {
  const v = out[k];
  console.log(`  ${k.padEnd(6)}     ${v.min.toFixed(6)} .. ${v.max.toFixed(6)}   mean ${v.mean.toFixed(6)}  midpoint ${((v.min + v.max) / 2).toFixed(7)}  ${v.distinct} distinct`);
}
process.exit(0);
