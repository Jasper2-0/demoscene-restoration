#!/usr/bin/env node
// write-evidence-records.mjs — the wunderbar evidence records (work/evidence/claims/*.json),
// their in-source EVIDENCE / EVIDENCE-TEST markers, and their SHA-256 pins, from one table.
//
//   node productions/wunderbar/work/tools/write-evidence-records.mjs
//
// MODE:       EXTRACT — writes the records; tools/evidence-check.mjs --production wunderbar
//             (gate `evidence`) is what CHECKS them.
// OBSERVABLE: the claim table below and the files it names.
// UNITS:      records, symbols, file digests.
// WHY: re-pinning by hand after a reviewed edit to a cited file invites pinning without
//             reviewing. Running this IS the review step: change the table's claim text if the
//             edit changed what is claimed, then re-run, then re-run the gate.
// LIMITATIONS: it pins whatever is on disk; it does not decide a record is still true.
//             The claims are true only as far as the gates the records cite pass.
// STATUS:     2026-11-28.

import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../../../', import.meta.url)));
const P = 'productions/wunderbar';
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const W = `${P}/web/js`;
const RECORDS = [
 { id: 'wunderbar.engine-generators', status: 'PROVEN',
   summary: 'The engine\'s generated data, byte for byte: the .surf mesh format; TriangleList normals (FUN_005520d0), cylindrical UVs (FUN_00552990) and tangents (FUN_005522d0); the AttenuationMap1/2 generator (FUN_00574740) and the identity textures (FUN_00573050); the mip chain (2x2 box, sum truncated).',
   details: 'Equal to the original\'s own readbacks: Hedra01/02/03 vertex buffers (Hedra03 with recomputed normals), 262144 bytes of each attenuation map, the seven identity textures, and 387 mip levels of 87 textures (five degenerate 1x1 levels of 640x480 textures are not written by the engine and read back as uninitialised memory; skipped and counted).',
   impl: [['engine/surf.js', ['parseSurf']], ['engine/mesh.js', ['TriangleList']], ['engine/textures.js', ['attenuationMapPixels']], ['engine/texture-data.js', ['nextMipLevel', 'mipChain']]],
   tests: [['work/verify/engine-vs-oracle.mjs', 'engine-vs-oracle', 'micro-oracle'], ['work/verify/mips-vs-oracle.mjs', 'mips-vs-oracle', 'micro-oracle'], ['work/tools/check-surf.mjs', 'check-surf', 'unit']] },
 { id: 'wunderbar.timeline', status: 'PROVEN',
   summary: 'The demo system\'s scheduler (NDS_EffectManager / NDS_EffectLayer): edge-triggered crossings crossed(x,last,now) = x >= last && now > x (0x698c60), one current effect per layer, events in file order, a stop clears whatever is current, one current interpolation per sub-layer, linear float32 interpolation (0x691de0/0x6921e0), spectrum bindings min + (max-min)*level.',
   details: 'Reproduces the 96 start/stop lines of the author\'s own run (shipped log.txt) at 1/200 and 1/1000 s steps and per layer at 1/30 and 1/60 s; the "stop clears whatever is current" rule, which that log cannot discriminate, is exercised by the oracle at 77 s and 150 s (a 0.5 s step crosses a later-in-file stop after a start), where the port draws exactly what the original draws.',
   impl: [['nds/timeline.js', ['crossed', 'Interpolation', 'SubLayer', 'Layer', 'EffectManager']]],
   tests: [['work/verify/timeline-vs-log.mjs', 'timeline-vs-log', 'state-oracle'], ['work/verify/port-all.mjs', 'port-all', 'differential']] },
 { id: 'wunderbar.engine', status: 'PROVEN',
   summary: 'The Noir3D engine as the show uses it: Matrix4f/Vector3 arithmetic in float32 per operation (mul(a,b) = b x a; local = S x T x R; world = parentWorld x local), the scene graph, camera (look-at from the position member, aspect multiplying the field of view, 0.75 from the view each frame), point lights, materials, the renderer\'s passes, setMaterial and shader variables by constant-table name, particles (MSVC rand stream, trunc(500 dt rate) emission), stencil shadow volumes, post-processing filters, the audio spectrum (512-point float32 FFT of the original\'s own PCM), and the program\'s update/render loop.',
   details: 'Specified in work/re/specs/*.md (addresses and quoted listings there). Verified as a whole by port-vs-oracle at every oracle recording: the port, run through exactly the recording\'s clock schedule, submits the same draws as the original — shader bytecode, every named shader constant within a few float32 ulps, texture names and sampler state, render state, every vertex attribute, the index lists — and its picture is within 1.76 levels mean of the original\'s. The recordings step the clock at 0.1 s, and two (h5 UglyObject with its particles, h45 the Glow/Frame4 overlay) at 1/60 s, where per-frame integration and emission counts differ; both pass. NOT CLAIMED: the hi-res remaster (render scale != 1, the page default; demo.js, postfx.js MosaicFilter.scaleFactor, main.js renderScale). It is not the original; what is claimed is that at scale 1 it changes nothing, by gate remaster-scale1 (back-buffer digests at 8 recordings equal to those blessed before the remaster existed). The spectrum level is exact at 25, 33 and 136 s only with the PCM dumped from the original\'s DirectSound buffer (a browser or current libvorbis decode is off by up to 1.5e-6).',
   impl: [['engine/math.js', ['mul', 'localMatrix', 'perspective', 'lookAt']], ['engine/scene.js', ['Node', 'Camera', 'PointLight', 'Model', 'Scene']], ['engine/material.js', ['Material']], ['engine/renderer.js', ['PASSES', 'Renderer']], ['engine/particles.js', ['ParticleSystem']], ['engine/shadows.js', ['installShadows']], ['engine/postfx.js', ['PostFX']], ['engine/spectrum.js', ['spectrumLevel']], ['engine/geometry.js', ['makeGrid']], ['crt.js', ['rand']], ['nds/effect.js', ['Effect']], ['demo.js', ['Demo']]],
   tests: [['work/verify/port-all.mjs', 'port-all', 'differential'], ['work/verify/playback-smoke.mjs', 'playback-smoke', 'unit'], ['work/verify/remaster-scale1.mjs', 'remaster-scale1', 'differential']] },
 { id: 'wunderbar.effects', status: 'PROVEN',
   summary: 'All 26 demo effects the show constructs (Noir3D::S404::*): HierarchyTest, UglyObject, Lyrics x5, Wunderbar, Flash, Overlay Frame..Frame4, Greets, Environment, Squidy, ParticleMorpher, StaticTunnel, Harmonics, Plasma, BlobTunnel (marching cubes, tables extracted from the exe), RadialBlur, Blur, Glow, Brightness, Mosaic — constructors and per-frame functions in the original\'s operation order.',
   details: 'Specified in work/re/specs/effects-a.md and effects-b.md (per-effect pseudocode with constants by address). Every effect is on screen in at least one oracle recording and port-vs-oracle passes at all of them: the release timeline at 2, 5, 25, 33, 45, 65, 72, 77, 85, 95, 97, 99, 100, 104, 108, 109, 118, 128, 136, 144, 150 s; and, for the four the release constructs but never schedules (HierarchyTest, ctor FUN_00538540 / frame FUN_00538be0 / toroid FUN_00582320; Frame, Frame2, Frame3), the original run with work/oracle/timelines/unscheduled.xml at 3, 6, 9 s (recordings x3, x6, x9).',
   impl: [['nds/effects/uglyobject.js', ['UglyObject']], ['nds/effects/overlays.js', ['Lyrics', 'Flash', 'Wunderbar', 'Overlay', 'Greets']], ['nds/effects/scenes.js', ['Environment', 'Squidy']], ['nds/effects/morpher.js', ['ParticleMorpher']], ['nds/effects/procedural.js', ['StaticTunnel', 'Harmonics', 'Plasma', 'BlobTunnel', 'HierarchyTest']], ['nds/effects/filters.js', ['RadialBlur', 'Blur', 'Brightness', 'Glow', 'Mosaic']]],
   tests: [['work/verify/port-all.mjs', 'port-all', 'differential'], ['work/verify/no-placeholders.mjs', 'no-placeholders', 'unit']],
   extra: [{ kind: 'extractor-output', path: `${P}/web/js/engine/mc-tables.js`, anchors: ['EDGE_TABLE at 0x7ac030', 'TRI_TABLE at 0x7ac430', 'cross-checked: every triTable row names exactly the edges its edgeTable bits name'], producer: { path: `${P}/work/tools/extract-mc-tables.mjs`, command: ['node', `${P}/work/tools/extract-mc-tables.mjs`, '--check'] } }] },
];
const MARK = (id, st) => `// EVIDENCE: ${id} [${st}]`;
// 1. markers before the first declared symbol of each record in each file
for (const r of RECORDS) for (const [file, syms] of r.impl) {
  const p = file.startsWith('/') ? file.slice(1) : `${W}/${file}`; let s = fs.readFileSync(p, 'utf8');
  const mark = MARK(r.id, r.status);
  if (s.includes(mark)) continue;
  const lines = s.split('\n');
  const re = new RegExp(`^export (?:const|function\\*?|class|async function) ${syms[0]}\\b`);
  const at = lines.findIndex((l) => re.test(l));
  if (at < 0) throw new Error(`${p}: no export of ${syms[0]}`);
  lines.splice(at, 0, mark);
  fs.writeFileSync(p, lines.join('\n'));
}
// 2. test markers right after the header comment
for (const r of RECORDS) for (const [file, name] of r.tests) {
  const p = `${P}/${file}`; let s = fs.readFileSync(p, 'utf8');
  const mark = `// EVIDENCE-TEST: ${r.id} [${r.status}]`;
  if (s.includes(mark)) continue;
  const lines = s.split('\n');
  const at = lines.findIndex((l) => /^import /.test(l));
  lines.splice(at, 0, mark, `// test: ${name} — evidence for ${r.id}`);
  fs.writeFileSync(p, lines.join('\n'));
}
// 3. records, hashed after the markers are in
const exe = `${P}/work/unpacked/wunderbar/BH04 wunderbar.exe`;
const ev = { kind: 'micro-oracle', path: `${P}/work/evidence/oracle-frames.json`, anchors: ['recordings[*].draws — what the original drew at each recorded instant', 'recordings[*].effectLog', 'pcm.sha256 — the original\'s decoded track', 'releaseLog.effectLines'], producer: { path: `${P}/work/tools/extract-oracle-evidence.mjs`, command: ['node', `${P}/work/tools/extract-oracle-evidence.mjs`, '--check'] } };
const specs = { kind: 'analysis', path: `${P}/work/re/NOTES.md`, anchors: ['The timeline evaluator', 'The clock', 'The port (2026-11-28)'] };
fs.mkdirSync(`${P}/work/evidence/claims`, { recursive: true });
for (const r of RECORDS) {
  const fin = (e) => ({ ...e, sha256: sha(e.path), ...(e.producer ? { producer: { ...e.producer, sha256: sha(e.producer.path) } } : {}) });
  const rec = {
    $schema: '../../../../../work/evidence/schema.json', schemaVersion: 1, id: r.id, production: 'wunderbar', status: r.status,
    claim: { summary: r.summary, ...(r.details ? { details: r.details } : {}) },
    artifact: { path: exe, sha256: sha(exe), availability: 'optional' },
    evidence: [fin(ev), ...(r.extra ?? []).map(fin), fin(specs)],
    dependsOn: [],
    implementation: r.impl.flatMap(([file, syms]) => { const p = file.startsWith('/') ? file.slice(1) : `${W}/${file}`; return syms.map((symbol) => ({ path: p, symbol, mode: r.status === 'PROVEN' ? 'authentic' : 'placeholder', sha256: sha(p) })); }),
    tests: r.tests.map(([file, name, kind]) => ({ path: `${P}/${file}`, name, kind, sha256: sha(`${P}/${file}`) })),
    ...(r.reason ? { reason: r.reason } : {}),
  };
  fs.writeFileSync(`${P}/work/evidence/claims/${r.id.slice('wunderbar.'.length)}.json`, `${JSON.stringify(rec, null, 2)}\n`);
}
console.log('records written:', RECORDS.length);
