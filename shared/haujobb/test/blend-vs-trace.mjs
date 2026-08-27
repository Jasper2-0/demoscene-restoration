#!/usr/bin/env node
// blend-vs-trace.mjs — the map `amount` decides blending, and the original agrees.
//
//   node blend-vs-trace.mjs <oracle-blend.json> <data-dir> <script.txt>
//
// MODE:       CHECK — exits 1 when the rule this port draws by is not the rule the
//             original compiled.
// OBSERVABLE: per mesh, in scene load order: whether its display list sets a blend
//             function, which one, and the alpha of its glColor4f.
// UNITS:      GL enums for the factors; the alpha is a fraction, compared to 1e-4.
//
// THE RULE. A material whose slot-1 map has `amount < 1` is compiled into a display
// list that sets glBlendFunc(GL_SRC_ALPHA, GL_ONE) — additive — turns depth writes
// off, and calls glColor4f(1, 1, 1, amount). At `amount == 1` it gets none of that.
//
// THIS IS AN ORDERING CHECK, NOT A COUNT, and it has to be. The alphas are mostly
// 0.99, so pairing meshes to lists by their alpha would be pairing on a non-unique
// value — forbidden by METHOD.md for exactly the reason that it would succeed whether
// or not the mapping were right. Instead the meshes are enumerated in SCENE LOAD
// ORDER (the script's scene order, then the node walk) and matched to lists
// positionally: two lists per mesh, starting after the effect quads. The two unique
// fingerprints, 0.34 and 0.11, then land on the mesh that owns them or the check
// fails.
//
// WHY IT WAS WORTH FINDING. `Black.HJB` is a box textured with a BLACK image. Drawn
// additively it contributes nothing and is invisible — that is its purpose. Drawn
// opaque it is a black slab, and what it covers is the end titles. The same box sits
// over Channel 5's title cards, which is where a viewer reported it.
//
// AND THE TRAP UNDERNEATH. An earlier measurement counted glBlendFunc PER FRAME,
// found 7 additive calls in a 123-frame recording, and concluded scene links do not
// blend. In a display-list engine the blend state is compiled INSIDE the lists at
// load and replayed by glCallList, so a per-frame count sees none of it and reads as
// a confident negative. The withdrawal of that earlier diagnosis was itself wrong.
//
// VALIDATION: BLEND_TRACE_SABOTAGE=opaque ignores `amount` and calls everything
//             opaque, the shipped defect. =alwaysblend blends every mesh. =modulate
//             expects GL_ONE_MINUS_SRC_ALPHA instead of GL_ONE. =alpha1 uses 1.0
//             instead of the map amount, which keeps the blending and loses the
//             0.34 and 0.11. All exit 1; a clean run exits 0.
//
// Exit: 0 the rule matches · 1 it does not · 77 inputs absent
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parseHjb } from '../js/hjb.js';
import { parseScript } from '../js/script.js';
import { flattenNodes, isBlended, BLEND_SRC_ALPHA, BLEND_ONE } from '../js/scene.js';

const [oraclePath, dataDir, scriptPath] = process.argv.slice(2);
if (!oraclePath || !dataDir || !scriptPath) {
  console.error('usage: blend-vs-trace.mjs <oracle-blend.json> <data-dir> <script.txt>');
  process.exit(2);
}
for (const p of [oraclePath, dataDir, scriptPath]) {
  if (!existsSync(p)) { console.error(`no ${p} (absent)`); process.exit(77); }
}

const SABOTAGE = process.env.BLEND_TRACE_SABOTAGE ?? '';
const TOL = 1e-4;
const o = JSON.parse(readFileSync(oraclePath, 'utf8'));
if (!o?.entries?.length) { console.error(`${oraclePath}: no lists (absent)`); process.exit(77); }

const script = parseScript(readFileSync(scriptPath, 'latin1'), { source: scriptPath });
const files = readdirSync(dataDir);
const find = (n) => files.find((f) => f.toLowerCase() === String(n).toLowerCase());

// The meshes, in the order the engine compiles them.
const meshes = [];
for (const name of script.scenes) {
  const f = find(name);
  if (!f) { console.error(`${name} is named by the script and not in ${dataDir} (absent)`); process.exit(77); }
  const scene = parseHjb(new Uint8Array(readFileSync(`${dataDir}/${f}`)), { source: name });
  for (const node of flattenNodes(scene)) {
    if (node.kind !== 'mesh') continue;
    // A MESH WITH A MORPH TRACK IS NOT COMPILED INTO A DISPLAY LIST, because a list is
    // static geometry and a morph mesh's vertices change every frame — the engine has
    // to submit it directly. Channel 5's Molecule.hjb is the case: two meshes of
    // identical 4142v/8280f, of which only Molecule03 carries a morph track, and the
    // recording holds 132 lists for 66 meshes — 65 pairs, one short, and the missing
    // one is exactly that mesh. (Its material also names Guy.bmp, which the script
    // never lists and the engine therefore never uploads; the compiled list binds
    // Cartoon_E, Molecule01's texture.) Skipping morph meshes here is what makes the
    // positional pairing line up, and it took a texture-identity search over every
    // single-deletion alignment to establish which mesh was missing.
    const morphKeys = node.morph?.keys?.length ?? (Array.isArray(node.morph) ? node.morph.length : 0);
    if (morphKeys > 0) continue;
    const mat = scene.materials[node.groups?.[0]?.mat] ?? scene.materials[0];
    const amount = mat?.maps?.[0]?.amount ?? 1;
    let want = { blend: isBlended(scene, node), alpha: amount, sfactor: BLEND_SRC_ALPHA, dfactor: BLEND_ONE };
    if (SABOTAGE === 'opaque') want = { ...want, blend: false };
    if (SABOTAGE === 'alwaysblend') want = { ...want, blend: true };
    if (SABOTAGE === 'modulate') want = { ...want, dfactor: 771 };
    if (SABOTAGE === 'alpha1') want = { ...want, alpha: 1 };
    meshes.push({ scene: name, node: node.name, ...want });
  }
}

// Two lists per mesh, after the effect quads. The offset is derived, not assumed:
// the pairs must exactly consume the tail of the list table.
const byId = new Map(o.entries.map((e) => [e.id, e]));
const first = o.lists - meshes.length * 2 + 1;

const fail = [];
if (first < 1) fail.push(`${o.lists} list(s) cannot hold ${meshes.length} mesh pairs`);

let blendedSeen = 0;
for (const [i, m] of meshes.entries()) {
  const id = first + 2 * i;
  const e = byId.get(id);
  if (!e) { fail.push(`no display list ${id} for ${m.scene} ${m.node}`); continue; }
  const sets = e.sfactor !== null;
  if (sets) blendedSeen++;
  if (sets !== m.blend) {
    fail.push(`${m.scene} ${m.node} (list ${id}): the recording ${sets ? 'sets' : 'sets no'} blend function, the rule says ${m.blend ? 'it should' : 'it should not'} (amount ${m.alpha})`);
    continue;
  }
  if (!m.blend) continue;
  if (e.sfactor !== m.sfactor || e.dfactor !== m.dfactor) {
    fail.push(`${m.scene} ${m.node} (list ${id}): recorded blend ${e.sfactor}/${e.dfactor}, expected ${m.sfactor}/${m.dfactor}`);
  }
  if (e.alpha === null || Math.abs(e.alpha - m.alpha) > TOL) {
    fail.push(`${m.scene} ${m.node} (list ${id}): recorded alpha ${e.alpha}, the map amount is ${m.alpha}`);
  }
}

// The fingerprints. Two alphas appear exactly once in the files and must appear
// exactly once in the recording; without them the check would pass on 0.99 alone,
// which every blended material shares.
for (const a of [0.34, 0.11]) {
  const inFiles = meshes.filter((m) => m.blend && Math.abs(m.alpha - a) < 0.005).length;
  const inTrace = o.entries.filter((e) => e.alpha !== null && Math.abs(e.alpha - a) < 0.005).length;
  if (inFiles !== inTrace) fail.push(`alpha ${a}: ${inFiles} material(s) in the files, ${inTrace} list(s) in the recording`);
}

console.log(`blend-vs-trace: ${meshes.length} mesh(es) in load order, ${o.lists} display list(s)`);
console.log(`  lists that set a blend function   ${blendedSeen}`);
console.log(`  distinct alphas in the recording  ${[...new Set(o.entries.map((e) => e.alpha).filter((a) => a !== null))].join(', ')}`);

if (meshes.length < 8) { console.error(`FAIL precondition: ${meshes.length} mesh(es), too few to be a check`); process.exit(1); }
if (fail.length) {
  console.error(`\nFAIL: ${fail.length} mismatch(es)`);
  for (const m of fail.slice(0, 12)) console.error('  ' + m);
  if (fail.length > 12) console.error(`  … and ${fail.length - 12} more`);
  process.exit(1);
}
console.log("  every mesh's blend state and alpha are the map amount the file declares");
process.exit(0);
