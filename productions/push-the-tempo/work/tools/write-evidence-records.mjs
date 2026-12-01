#!/usr/bin/env node
// write-evidence-records.mjs — the push-the-tempo evidence records (work/evidence/claims/*.json),
// their in-source EVIDENCE / EVIDENCE-TEST markers, and their SHA-256 pins, from one table.
//
//   node productions/push-the-tempo/work/tools/write-evidence-records.mjs
//
// MODE:       EXTRACT — writes the records; tools/evidence-check.mjs --production push-the-tempo
//             (gate `evidence`) is what CHECKS them.
// OBSERVABLE: the claim table below and the files it names.
// UNITS:      records, symbols, file digests.
// WHY: re-pinning by hand after a reviewed edit invites pinning without reviewing. Running
//             this IS the review step: change a claim's text if an edit changed what is
//             claimed, then re-run, then re-run the gate.
// LIMITATIONS: it pins whatever is on disk; it does not decide a record is still true. The
//             claims are true only as far as the gates they cite pass.
// STATUS:     2026-11-29 (from wunderbar's).
import fs from 'node:fs'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../../../', import.meta.url)));
const P = 'productions/push-the-tempo';
const W = `${P}/web/js`;
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const RECORDS = [
  { id: 'push-the-tempo.timeline', status: 'PROVEN',
    summary: 'The compiled-in timeline and the player that runs it: four layers, 331 sync cues added to every layer before the eight effects (extracted from the code bytes of FUN_00513260 and main 0x507b7e..0x507d08), and NDS_EffectLayer::Update 0x5e4000 consuming at most one event per layer per frame (first in vector order with last <= t <= now, erased; `last` advanced only when none fired), starts at the frame clock, stops ignored, syncs to the current effect at its local time.',
    details: 'The one-event-per-frame rule is visible in the oracle: under a 0.5 s fast-forward the cues back up and the later effects never start (g47 … g82 still show Bloem), and the port, running the same queue, draws exactly what the original drew there; under a 0.2 s fast-forward every part starts (f-recordings). The show clock model (BASS byte position round(us·44100/1e6)·4, /176400 as float32) equals the original\'s clock at every recorded frame (clock-vs-oracle).',
    impl: [['nds/timeline-data.js', ['LAYERS', 'SYNC_LAYERS', 'EFFECTS', 'SYNCS']], ['nds/timeline.js', ['EffectLayer', 'Player']], ['schedule.js', ['clockMicros', 'musicSeconds']]],
    tests: [['work/verify/clock-vs-oracle.mjs', 'clock-vs-oracle', 'state-oracle'], ['work/verify/port-all.mjs', 'port-all', 'differential']],
    extra: [{ kind: 'extractor-output', path: `${W}/nds/timeline-data.js`, anchors: ['SYNCS (331 cues, FUN_00513260)', 'EFFECTS (main 0x507c41..0x507d03)', 'LAYERS / SYNC_LAYERS'], producer: { path: `${P}/work/tools/extract-timeline.mjs`, command: ['node', `${P}/work/tools/extract-timeline.mjs`, '--check'] } }] },
  { id: 'push-the-tempo.engine-generators', status: 'PROVEN',
    summary: 'The engine\'s generated geometry, bit for bit: the .surf reader (v3 and v5; normals and texcoords in the files are never read), the TriangleList prepare (unweighted face normals, planar-u / atan2-v texcoords, tangents), the v5 unweld at upload, the FUN_00507140 blend weights, the grid (FUN_00563360) and the stencil shadow-volume vertex and index buffers.',
    details: 'Every mesh draw in every oracle recording is bit-identical to the original\'s dumped vertex and index buffers (mesh-vs-oracle). The floats the original reads past the end of its own UV array are not computed: the bake takes them from the recordings, where they are identical in every run (bake-assets.mjs HEAP READS).',
    impl: [['engine/surf.js', ['parseSurf']], ['engine/mesh.js', ['buildSurface']], ['engine/grid.js', ['buildGrid']], ['engine/shadows.js', ['buildShadowVolume']]],
    tests: [['work/verify/mesh-vs-oracle.mjs', 'mesh-vs-oracle', 'micro-oracle']] },
  { id: 'push-the-tempo.engine', status: 'PROVEN',
    summary: 'Noir 3D 1.0 as the show uses it: Matrix4/Matrix3 arithmetic in float32 per operation (standard axis rotations — 0x508ce0 is cos, 0x50ab30 sin; matrices reach the shaders transposed; object space by the transposed world matrix; normalise by reciprocal), the scene graph (T·R·S), camera (left-handed look-at normalising all three axes, roll), point lights, materials, the renderer\'s passes and scene render (ambient over all lights, per light shadow volumes then the lit pass), overlays, the post-processing graph (Start → Blur / Glow / Radial / Mosaic → Final), the engine timer, and main\'s startup order, warm-ups and loop.',
    details: 'Verified as a whole by port-vs-oracle at every oracle recording: run through exactly the recording\'s clock schedule, the port submits the same draws as the original — shader bytecode, every named constant within a few float32 ulps, texture names and sampler state, render state, every vertex attribute and index list — and its picture is within the replay floor of the original\'s own back buffer (replay-all measures that floor: two rasterisers). NOT CLAIMED: the hi-res remaster (render scale != 1) — only that it changes nothing at scale 1 (remaster-scale1).',
    impl: [['engine/math.js', ['mul', 'rotationMatrix', 'lookAt', 'perspective']], ['engine/scene.js', ['Node', 'Camera', 'PointLight', 'Model', 'Overlay', 'Scene']], ['engine/material.js', ['Material']], ['engine/textures.js', ['TextureManager']], ['engine/renderer.js', ['PASSES', 'Renderer']], ['engine/postfx.js', ['StartOperator', 'BlurFilter', 'GlowFilter', 'RadialBlurFilter', 'MosaicFilter', 'FinalOperator']], ['demo.js', ['Demo']]],
    tests: [['work/verify/port-all.mjs', 'port-all', 'differential'], ['work/verify/playback-smoke.mjs', 'playback-smoke', 'unit'], ['work/verify/remaster-scale1.mjs', 'remaster-scale1', 'differential']] },
  { id: 'push-the-tempo.effects', status: 'PROVEN',
    summary: 'All eight effects on the timeline and the Solar logo embedded in the Outtro — PercussionFlits, Smerlap, Bloem, EnormBot, IetsMinderBot, Spikes, Greeble, Outtro (+ Solar) — constructors, Load, Render and Sync in the original\'s operation order (specs work/re/effects-a.md, effects-b.md).',
    details: 'Every effect is on screen in at least one oracle recording and port-vs-oracle passes at all of them (Bloem g1 … g82; EnormBot g27.5 … g40 and f31 … f52; Greeble f57 … f78; IetsMinderBot f86 … f104; Spikes f111 … f132; Outtro f136.5 … f141.5; the PercussionFlits / Smerlap overlays wherever their cues fall); the loading screen (FUN_00506ae0, before any effect) against the recording `loading` (device creation .. first Present).',
    impl: [['nds/effect.js', ['Effect']], ['nds/effects/flash.js', ['PercussionFlits', 'Smerlap']], ['nds/effects/bloem.js', ['Bloem']], ['nds/effects/bots.js', ['EnormBot', 'IetsMinderBot', 'Spikes', 'Greeble']], ['nds/effects/outtro.js', ['Solar', 'Outtro']], ['nds/loading.js', ['loadingScreen']]],
    tests: [['work/verify/port-all.mjs', 'port-all', 'differential'], ['work/verify/no-placeholders.mjs', 'no-placeholders', 'unit']] },
];
const MARK = (id, st) => `// EVIDENCE: ${id} [${st}]`;
for (const r of RECORDS) for (const [file, syms] of r.impl) {
  const p = `${W}/${file}`; const s = fs.readFileSync(p, 'utf8');
  const mark = MARK(r.id, r.status);
  if (s.includes(mark)) continue;
  const lines = s.split('\n');
  const re = new RegExp(`^export (?:const|function\\*?|class|async function) ${syms[0]}\\b`);
  const at = lines.findIndex((l) => re.test(l));
  if (at < 0) throw new Error(`${p}: no export of ${syms[0]}`);
  lines.splice(at, 0, mark);
  fs.writeFileSync(p, lines.join('\n'));
}
for (const r of RECORDS) for (const [file, name] of r.tests) {
  const p = `${P}/${file}`; const s = fs.readFileSync(p, 'utf8');
  const mark = `// EVIDENCE-TEST: ${r.id} [${r.status}]`;
  if (s.includes(mark)) continue;
  const lines = s.split('\n');
  const at = lines.findIndex((l) => /^import /.test(l));
  lines.splice(at, 0, mark, `// test: ${name} — evidence for ${r.id}`);
  fs.writeFileSync(p, lines.join('\n'));
}
const exe = `${P}/work/unpacked/push-the-tempo/Push_the_tempo_by_Solar/ptt.unpacked.exe`;
const ev = { kind: 'micro-oracle', path: `${P}/work/evidence/oracle-frames.json`, anchors: ['recordings[*].draws — what the original drew at each recorded instant', 'recordings[*].clockBits — the clock it read every frame', 'recordings[*].backBuffer'], producer: { path: `${P}/work/tools/extract-oracle-evidence.mjs`, command: ['node', `${P}/work/tools/extract-oracle-evidence.mjs`, '--check'] } };
const notes = { kind: 'analysis', path: `${P}/work/re/NOTES.md`, anchors: ['The timeline', 'Effects and engine', 'The port (2026-11-29)'] };
fs.mkdirSync(`${P}/work/evidence/claims`, { recursive: true });
for (const r of RECORDS) {
  const fin = (e) => ({ ...e, sha256: sha(e.path), ...(e.producer ? { producer: { ...e.producer, sha256: sha(e.producer.path) } } : {}) });
  const rec = {
    $schema: '../../../../../work/evidence/schema.json', schemaVersion: 1, id: r.id, production: 'push-the-tempo', status: r.status,
    claim: { summary: r.summary, ...(r.details ? { details: r.details } : {}) },
    artifact: { path: exe, sha256: sha(exe), availability: 'optional' },
    evidence: [fin(ev), ...(r.extra ?? []).map(fin), fin(notes)],
    dependsOn: r.id === 'push-the-tempo.engine' ? ['repository.d3d9-layer', 'push-the-tempo.engine-generators'] : r.id === 'push-the-tempo.effects' ? ['push-the-tempo.engine', 'push-the-tempo.timeline'] : [],
    implementation: r.impl.flatMap(([file, syms]) => syms.map((symbol) => ({ path: `${W}/${file}`, symbol, mode: 'authentic', sha256: sha(`${W}/${file}`) }))),
    tests: r.tests.map(([file, name, kind]) => ({ path: `${P}/${file}`, name, kind, sha256: sha(`${P}/${file}`) })),
  };
  fs.writeFileSync(`${P}/work/evidence/claims/${r.id.slice('push-the-tempo.'.length)}.json`, `${JSON.stringify(rec, null, 2)}\n`);
}
console.log('records written:', RECORDS.length);
