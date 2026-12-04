// exp.mjs — what is in a production's .exp scenes: meshes, their shape, topology and smoothing.
//
// PURPOSE / INVOCATION:
//   node tools/inspect/exp.mjs <production>                  every .exp the production ships
//   node tools/inspect/exp.mjs <production> freak.exp        one scene, every mesh
//   node tools/inspect/exp.mjs <production> freak.exp --mesh='Sphere0*'
//   node tools/inspect/exp.mjs path/to/file.exp [--json]
//   Interactive view of the same numbers: node tools/inspect/serve.mjs <production>, then
//   /tools/inspect/web/exp.html?prod=<production>.
//
// MODE:       REPORT — always exits 0 on a readable file; it describes, it does not judge.
// OBSERVABLE: the parsed mesh records (shared/sunflower/js/exp.js), analysed by
//             tools/inspect/web/exp-analysis.js. No rendering, no executable.
// UNITS:      model units for lengths; degrees for angles; sphere/ellipsoid error RELATIVE to the
//             fitted radius (0.027 = 2.7%).
//
// FALSE FINDING PREVENTED: choosing a refinement from a mesh's name — the shape column comes from
// the vertices (least-squares sphere centre, so an exact sphere with unevenly spread vertices
// still reads as one: freak.exp's Sphere01 read 14% out of round under a centroid fit).
//
// LIMITATIONS: model space only (tracks are counted, not evaluated); the variant is the first of
// energia / wonder that parses the file — each shipped .exp parses under exactly one (checked
// 2026-12-04 across all 26).
//
// STATUS: new 2026-12-04, asked for before refining freak.exp's spheres in the remaster.
import fs from 'node:fs';
import path from 'node:path';
import { fromRepo } from '../harness/index.mjs';
import { parseExp } from '../../shared/sunflower/js/exp.js';
import { analyzeScene, parseAnyVariant } from './web/exp-analysis.js';

const argv = process.argv.slice(2);
const pos = argv.filter((a) => !a.startsWith('--'));
const flag = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const asJson = argv.includes('--json');
const meshGlob = flag('mesh');
const meshRe = meshGlob ? new RegExp(`^${meshGlob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, 'i') : null;

if (!pos.length) {
  console.error('usage: node tools/inspect/exp.mjs <production> [scene.exp] [--mesh=glob] [--json]\n'
    + '       node tools/inspect/exp.mjs path/to/file.exp [--json]');
  process.exit(2);
}

/** The .exp files a production ships: every *.exp under its web/ tree. */
export function expFilesOf(production) {
  const root = fromRepo('productions', production, 'web');
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'shared') walk(p); } else if (/\.exp$/i.test(e.name)) out.push(p);
    }
  };
  walk(root);
  return out.sort();
}

let files;
if (fs.existsSync(pos[0]) && fs.statSync(pos[0]).isFile()) files = [pos[0]];
else if (fs.existsSync(fromRepo('productions', pos[0], 'web'))) {
  files = expFilesOf(pos[0]);
  if (pos[1]) files = files.filter((f) => path.basename(f).toLowerCase() === pos[1].toLowerCase());
  if (!files.length) { console.error(`${pos[0]}: no .exp${pos[1] ? ` named ${pos[1]}` : ''}`); process.exit(2); }
} else { console.error(`${pos[0]}: neither a file nor a production`); process.exit(2); }

const fx = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const pct = (v) => (Number.isFinite(v) ? (v === 0 ? '0' : v < 1e-4 ? '<0.01%' : `${(v * 100).toFixed(2)}%`) : '—');
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);

const results = [];
for (const file of files) {
  const name = path.basename(file);
  let scene;
  try { scene = parseAnyVariant(parseExp, new Uint8Array(fs.readFileSync(file)), name); } catch (e) {
    console.error(e.message); process.exit(1);
  }
  const a = analyzeScene(scene);
  if (meshRe) a.meshes = a.meshes.filter((m) => meshRe.test(m.name));
  results.push({ file: path.relative(fromRepo('.'), file), ...a });
}

// --json returns instead of process.exit(): exit() after a large write to a PIPE drops the
// unflushed tail (the first --json run over all of energia was cut off mid-object).
if (asJson) process.stdout.write(JSON.stringify(results, null, 1) + '\n');
else printText();

function printText() {

  for (const r of results) {
    console.log(`\n${r.file}  (${r.magic}, ${r.variant} variant, ${r.byteLength} bytes, frameEnd ${r.frameEnd})`);
    console.log(`  ${r.meshes.length} meshes${meshRe ? ` matching ${meshGlob}` : ''}, ${r.cameras.length} cameras, `
      + `${r.lights.length} lights, ${r.materials.length} materials`);
    if (!r.meshes.length) continue;
    const W = Math.max(6, ...r.meshes.map((m) => m.name.length)) + 1;
    console.log(`  ${pad('mesh', W)}${lpad('V', 6)}${lpad('F', 6)}${lpad('UV', 5)} mat  ${pad('shape', 28)}`
      + `${lpad('r-spread', 9)}${lpad('ell', 8)} closed${lpad('χ', 3)}${lpad('dup', 5)}${lpad('edge', 8)}`
      + `${lpad('turn°max', 9)}${lpad('hard', 6)}  smoothing flags        keys T/R/S`);
    for (const m of r.meshes) {
      const flags = Object.entries(m.smoothing.flags).map(([k, v]) => `${k === '0' ? 'flat' : `0x${Number(k).toString(16)}`}×${v}`).join(' ');
      console.log(`  ${pad(m.name, W)}${lpad(m.vertices, 6)}${lpad(m.faces, 6)}${lpad(m.texcoords, 5)} ${lpad(m.materialIndex, 3)}  `
        + `${pad(m.shape, 28)}${lpad(pct(m.sphereErr), 9)}${lpad(pct(m.ellipsoidErr), 8)} ${pad(m.closed ? 'yes' : `no(${m.boundaryEdges})`, 6)}`
        + `${lpad(m.euler, 3)}${lpad(m.duplicatePositions, 5)}${lpad(fx(m.edgeLength.mean), 8)}${lpad(fx(m.turn.max), 9)}`
        + `${lpad(m.smoothing.hardEdges, 6)}  ${pad(flags, 22)} ${m.keys.translation}/${m.keys.rotation}/${m.keys.scale}`);
    }
    const shared = r.groups.filter((g) => g.names.length > 1);
    if (shared.length && !meshRe) {
      console.log('  shared topology:');
      for (const g of shared) {
        const list = g.names.length > 6 ? `${g.names.slice(0, 3).join(', ')} … ${g.names.at(-1)}` : g.names.join(', ');
        console.log(`    ${g.names.length} × ${g.vertices}V/${g.faces}F, ${g.identicalShape ? 'identical positions' : `${g.shapes} distinct shapes`}: ${list}`);
      }
    }
    if (r.materials.length && !meshRe) {
      console.log('  materials: ' + r.materials.map((m) => `${m.index} ${m.name}${m.maps.length ? ` [${m.maps.join(', ')}]` : ''}`
        + `${m.doubleSided ? ' 2-sided' : ''}${m.blendMode ? ` blend ${m.blendMode}` : ''}`).join(' · '));
    }
  }
  console.log('\n  r-spread = (rmax−rmin)/rmax about the least-squares sphere centre; ell = worst |q−1| against the least-squares\n  axis-aligned ellipsoid;'
    + '\n  χ = V−E+F (2 for a closed sphere-like mesh); dup = vertices sharing a position; hard = edges whose'
    + '\n  faces share no smoothing bit (or are flat); turn = angle between adjacent face normals.');
}
