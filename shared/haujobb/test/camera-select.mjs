#!/usr/bin/env node
// camera-select.mjs — a layer is drawn from the camera its [part] NAMES.
//
//   node camera-select.mjs <script.txt> <data-dir>
//
// MODE:       CHECK — exits 1 when the port does not resolve the scripted camera.
// OBSERVABLE: for every scene layer, which node the fourth field of its [part] /
//             [addpart] block selects, and where that node puts the eye.
// UNITS:      node identity, and world units for the eye/target separation.
//
// THE RULE, from `FUN_00412b70` — reached as `FUN_00412b60(scene, &record[+0xc])` in
// the frame loop, its non-null result stored to the scene's `+0x10c`, which is the
// pointer `FUN_00412980` hands to the camera update `FUN_00410e90`:
//
//     the first node, depth-first, whose NAME CONTAINS the script's string
//
// THREE THINGS IN THAT SENTENCE ARE LOAD-BEARING, and each gets its own assertion
// because each fails differently:
//
//   CONTAINS, not equals. `.HJB` is a 3ds Max export and stores the node name with
//   the scene handle baked in — "Camera02 (4C7A290)" — while script.txt writes the
//   bare "Camera02". `FUN_00412b70` calls `std::string::find`, the same helper the
//   frame loop uses to test a scene name against "standard". Under equality NOTHING
//   would ever resolve, so assertion 1 refutes equality on the data rather than
//   citing the decompile at it.
//
//   FIRST, depth-first. The lookup does NOT filter by node kind, and a camera's
//   TARGET carries the byte-identical name — so camera and target are separated only
//   by tree order, and taking the last match silently aims the view from the thing it
//   was supposed to be looking AT. Assertion 1 catches that too, by requiring the
//   node that wins to be a camera.
//
//   PER LAYER. The defect this gate was written for resolved the camera ONCE per
//   scene and drew every part from it: Channel 5's Station.hjb is drawn by thirteen
//   consecutive parts cycling Camera01..05 and back over 79.9-95.5 s, and a viewer
//   reported the result as "at ~80 seconds we keep seeing the 3d scene from the same
//   camera, while in the reference it switches cameras". Assertion 2 is that one —
//   it asks the eye to actually MOVE between two parts that name different cameras,
//   which is the property a viewer can see and node identity alone cannot promise.
//
// WHAT IS NOT TESTED HERE, and the gate prints it rather than passing over it: in the
// original `+0x10c` lives on the shared scene OBJECT and a failed lookup leaves it
// alone, so a `standard` layer INHERITS the previous part's camera. The port resolves
// statelessly to the scene's load-time default (the LAST camera — `FUN_00413ea0`
// assigns every camera it walks past, with no "only if unset" guard). No production on
// hand separates the two: every `standard` layer in Channel 5 names a single-camera
// scene, and Genoaux has no multi-camera scene at all.
//
// GENOAUX CANNOT EXERCISE THIS and exits 77 rather than passing vacuously — none of
// its scenes holds a second camera, so there is no choice to get wrong.
//
// VALIDATION: CAMERA_SELECT_SABOTAGE=first ignores the name and takes the first camera
//             in the scene, which is the shipped defect. =default ignores the name and
//             takes the load-time default. =exact matches the name by equality instead
//             of substring. =last takes the LAST node containing the name, which is the
//             camera's target. All exit 1; a clean run exits 0.
//
// Exit: 0 the scripted camera is used · 1 it is not · 77 inputs absent or no choice
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { evalValue } from '../js/track.js';
import { flattenNodes, findNamedNode, defaultCamera, targetOf } from '../js/scene.js';
import { sceneFrame, partStart, cameraOfLayer } from '../js/show.js';

const [scriptPath, dataDir] = process.argv.slice(2);
if (!scriptPath || !dataDir) { console.error('usage: camera-select.mjs <script.txt> <data-dir>'); process.exit(2); }
for (const p of [scriptPath, dataDir]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.CAMERA_SELECT_SABOTAGE ?? '';
const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const files = readdirSync(dataDir);
const find = (n) => files.find((f) => f.toLowerCase() === String(n).toLowerCase());

const scenes = new Map();
for (const name of script.scenes) {
  const f = find(name);
  if (!f) { console.error(`${name} not in ${dataDir} (absent)`); process.exit(77); }
  scenes.set(name.toLowerCase(), parseHjb(new Uint8Array(readFileSync(`${dataDir}/${f}`)), { source: name }));
}
const sceneOf = (n) => scenes.get(String(n).toLowerCase()) ?? null;
// cameraOfLayer takes the show.js resource shape, `{ scene }`.
const sceneOfEntry = (n) => { const sc = sceneOf(n); return sc ? { scene: sc } : null; };

// The port's rule, plus the four ways of getting it wrong.
/** The node the layer's own NAME resolves to, or null when it resolves to nothing. */
function named(scene, wanted) {
  const nodes = flattenNodes(scene);
  const name = String(wanted ?? '').trim();
  switch (SABOTAGE) {
    case 'first':   return null;                     // ignores the name entirely
    case 'default': return null;                     // ditto
    case 'exact':   return nodes.find((n) => String(n.name) === name) ?? null;
    case 'last': {
      const hits = nodes.filter((n) => name && String(n.name).includes(name));
      return hits.length ? hits[hits.length - 1] : null;
    }
    default:        return findNamedNode(scene, name);
  }
}
/** What the port draws the layer from, history included. */
function resolve(scene, wanted, at) {
  const nodes = flattenNodes(scene);
  const cams = nodes.filter((n) => n.kind === 'camera');
  if (SABOTAGE === 'first') return cams[0] ?? null;
  const hit = named(scene, wanted);
  if (hit) return hit;
  if (SABOTAGE === 'default' || SABOTAGE === 'exact' || SABOTAGE === 'last' || !at) {
    return defaultCamera(scene);
  }
  return cameraOfLayer(script.parts, at.part, at.layer, sceneOfEntry);
}

// The precondition: a production with no scene drawn from two different camera names
// has no choice to make, and a gate that passes there is saying nothing.
const namedCams = new Map();   // scene -> set of distinct non-"standard" camera names
for (const p of script.parts) {
  for (const l of p.layers ?? []) {
    if (l.kind !== 'scene' || !sceneOf(l.scene)) continue;
    const n = String(l.camera ?? '').trim();
    if (!n || n.toLowerCase() === 'standard') continue;
    const k = String(l.scene).toLowerCase();
    (namedCams.get(k) ?? namedCams.set(k, new Set()).get(k)).add(n);
  }
}
const choosing = [...namedCams.values()].filter((s) => s.size > 1).length;
if (!choosing) {
  console.error('no scene in this production is drawn from two different named cameras, so there is no choice to get wrong (absent)');
  process.exit(77);
}

const fail = [];
const unresolved = [];
let layers = 0, explicit = 0, fellBack = 0, sticky = 0;

// --- 1. every scripted camera name resolves, and resolves to a CAMERA.
// Under equality nothing resolves; under last-match the target wins. Both land here.
for (const [i, p] of script.parts.entries()) {
  for (const l of p.layers ?? []) {
    if (l.kind !== 'scene') continue;
    const scene = sceneOf(l.scene);
    if (!scene) continue;
    layers++;
    const wanted = String(l.camera ?? '').trim();
    const named_ = wanted && wanted.toLowerCase() !== 'standard';
    const cam = resolve(scene, wanted, { part: i, layer: (p.layers ?? []).indexOf(l) });
    if (!named_) {
      fellBack++;
      if (flattenNodes(scene).filter((n) => n.kind === 'camera').length > 1) sticky++;
      continue;
    }
    explicit++;
    if (!cam) { fail.push(`part ${i} ${l.scene}: camera "${wanted}" resolves to nothing`); continue; }
    if (cam.kind !== 'camera') {
      fail.push(`part ${i} ${l.scene}: camera "${wanted}" resolves to a ${cam.kind} node (${cam.name}), not a camera`);
      continue;
    }
    // A NAME THAT MATCHES NOTHING IS NOT A DEFECT, it is the engine's own fallback,
    // and demanding containment here reported two of Liquid's layers as broken when
    // the port was reproducing the original exactly. `std::string::find` is
    // case-sensitive: SCRIPT.TXT asks part 13 for `camera01` while mountainr.hjb holds
    // `Camera01 (6520DA0)`, so the engine finds nothing and keeps what it had. What IS
    // checked is that the port agrees with the rule — resolved names must resolve to
    // the named node, and unresolvable ones are counted and reported, not hidden.
    if (!named(scene, wanted)) { unresolved.push(`part ${i} ${l.scene} "${wanted}"`); continue; }
    if (!String(cam.name).includes(wanted)) {
      fail.push(`part ${i} ${l.scene}: resolved ${cam.name}, whose name does not contain "${wanted}"`);
    }
  }
}

// The refutation of equality: if any stored name were already bare, equality would
// work too and assertion 1 could not separate the rules.
{
  const bare = [];
  for (const [k, set] of namedCams) {
    for (const n of set) {
      if (flattenNodes(sceneOf(k)).some((x) => String(x.name) === n)) bare.push(`${k}:${n}`);
    }
  }
  if (bare.length) {
    console.error(`no separation: ${bare.length} scripted camera name(s) match a node name EXACTLY, so substring matching is untestable here (absent)`);
    process.exit(77);
  }
}

// --- 2. the eye MOVES between two parts that name different cameras of one scene.
// This is the viewer-visible property; node identity alone would not promise it.
let compared = 0, moved = 0;
const eyeOf = (scene, cam, frame) => {
  const eye = evalValue(cam.pos, frame);
  const tgt = targetOf(scene, cam);
  const ctr = tgt ? evalValue(tgt.pos, frame) : [0, 0, 0];
  return [...eye, ...ctr];
};
for (const [k, set] of namedCams) {
  if (set.size < 2) continue;
  const scene = sceneOf(k);
  const uses = [];
  for (const [i, p] of script.parts.entries()) {
    for (const l of p.layers ?? []) {
      if (l.kind !== 'scene' || String(l.scene).toLowerCase() !== k) continue;
      const n = String(l.camera ?? '').trim();
      if (!n || n.toLowerCase() === 'standard') continue;
      uses.push({ i, l, n });
    }
  }
  for (let a = 0; a < uses.length; a++) {
    for (let b = a + 1; b < uses.length; b++) {
      if (uses[a].n === uses[b].n) continue;
      // BOTH NAMES MUST ACTUALLY RESOLVE, or this is not a test of camera selection.
      // Liquid's Twist.hjb is asked for `Camera02` and holds only `Camera01`, so both
      // that part and a `Camera01` part fall back to the same node — correctly, and
      // the pair was reported as "the shot does not change" until this line existed.
      //
      // ASKED OF THE DATA, NOT OF THE RESOLVER UNDER TEST. Using the sabotaged
      // resolver here made `first` and `default` — which ignore the name — skip every
      // pair, so `compared` fell to zero and the gate exited 77 INSTEAD OF FAILING.
      // A precondition computed from the thing being tested is a way to go blind.
      if (!findNamedNode(scene, uses[a].n) || !findNamedNode(scene, uses[b].n)) continue;
      const ca = resolve(scene, uses[a].n), cb = resolve(scene, uses[b].n);
      if (!ca || !cb) continue;
      compared++;
      // ONE COMMON FRAME, deliberately. Evaluating each at its own part's frame would
      // let a camera whose POSITION is animated look like a camera change, and the
      // shipped defect would then score 84 of these 284 pairs as "moved" while drawing
      // one shot throughout. Sampling both candidates at the same instant leaves the
      // choice of node as the only thing that can differ.
      const f = sceneFrame(script.parts, uses[a].i, uses[a].l, partStart(script.parts, uses[a].i) + 100);
      const va = eyeOf(scene, ca, f);
      const vb = eyeOf(scene, cb, f);
      const d = Math.max(...va.map((x, j) => Math.abs(x - vb[j])));
      if (d > 1e-3) moved++;
    }
  }
}
if (!compared) {
  console.error('no two parts of one scene name different cameras (absent)');
  process.exit(77);
}
if (moved !== compared) {
  fail.push(`${compared - moved}/${compared} pair(s) of parts naming DIFFERENT cameras of the same scene resolve to the same view — the shot does not change`);
}

console.log(`camera-select: ${layers} scene layer(s), ${explicit} naming a camera, ${fellBack} falling back to the scene default`);
console.log(`  scenes offering a choice        ${choosing}`);
console.log(`  differing-camera part pairs     ${moved}/${compared} give a different eye/target`);
if (unresolved.length) {
  console.log(`  names matching NOTHING in their scene  ${unresolved.length}  (the engine keeps what it had)`);
  for (const u of unresolved) console.log('      ' + u);
}
if (sticky) {
  console.log(`  fallback layers on a multi-camera scene ${sticky} — these are where the engine's STICKY +0x10c is observable, and cameraOfLayer reconstructs it`);
} else {
  console.log('  NOTE: no fallback layer lands on a multi-camera scene, so the original\'s sticky +0x10c is unobservable in this production');
}

if (fail.length) {
  console.error(`\nFAIL: ${fail.length} problem(s)`);
  for (const m of fail.slice(0, 8)) console.error('  ' + m);
  if (fail.length > 8) console.error(`  … and ${fail.length - 8} more`);
  process.exit(1);
}
console.log('  every layer is drawn from the camera its [part] names');
process.exit(0);
