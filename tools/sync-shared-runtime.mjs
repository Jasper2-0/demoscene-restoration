#!/usr/bin/env node
// sync-shared-runtime.mjs — vendor shared runtime packages into production web
// trees, and (--check) fail on drift.
//
//   node tools/sync-shared-runtime.mjs           # copy canonical -> vendored
//   node tools/sync-shared-runtime.mjs --check   # report drifted/missing, exit 1
//
// Shipped sites stay self-contained: no page imports across production
// boundaries, so shared code travels by CHECKED VENDORING. Each package below
// has one canonical source under shared/ and a list of vendor sites; the
// build scripts run --check as a hard gate, so a stale vendored copy cannot
// ship. Growing the table is the whole upgrade path: when a runtime library
// (minigl, minid3d7, minid3d8, the XM replayer) is unified from its
// per-production copies into shared/<package>/, it gets an entry here and
// every consumer inherits the drift gate.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// package -> { source, files, targets[] }. Paths are repo-relative.
const PACKAGES = {
  // x87 semantics for SHIPPED code, not only for tools: energia's 0x411ba0 / 0x410470 store with
  // FISTP under the default control word — round to nearest, ties to EVEN — where Math.round
  // rounds ties up. The call-stream oracle caught it (window s8, 2026-12-03): at 8.0 s the wave
  // grid samples round(512 + 8.5), the executable reads 520, the port read 521.
  fp: {
    source: 'shared/fp',
    files: ['x87.mjs'],
    targets: [
      'productions/energia/web/js/shared',
    ],
  },
  sunflower: {
    source: 'shared/sunflower/js',
    files: [
      'asset-catalog.js', 'audio-clock.js', 'envelope.js', 'exp.js',
      'exp-renderer.js', 'mathlib.js', 'mesh-geometry.js', 'minigl.js',
      'scene.js', 'textures.js', 'timeline.js', 'xm.js',
    ],
    targets: [
      'productions/wonder/web/js/shared',
      'productions/energia/web/js/shared',
    ],
  },
  // Tribes takes the AUDIO half of the sunflower runtime and none of the scene
  // half. It is a 1997 software rasteriser -- it calls no 3D API at all -- so
  // minigl, exp.js and exp-renderer.js would be emulating an interface the demo
  // never used. What it does share is the thing those productions also needed:
  // a complete FT2 replayer whose POSITION is the show clock.
  //
  // That is not a convenience here, it is the sync model. Tribes' cue
  // dispatcher (FUN_00011368) compares each cue against two counters living in
  // the sound system's own data, so the script is sequenced by module position
  // and never by elapsed time. xm.js exposes `position`/`row`/`tick` as plain
  // fields, which is exactly the observable the script speaks in.
  //
  // asset-catalog.js earns its place for a different reason: 178 container
  // entries carry DOS 8.3 names and the scripts refer to them in mixed case,
  // which is the case-folding-plus-basename problem it already solves.
  tribes: {
    source: 'shared/sunflower/js',
    files: ['xm.js', 'audio-clock.js', 'timeline.js', 'asset-catalog.js'],
    targets: [
      'productions/tribes/web/js/shared',
    ],
  },
  // Lapsus renders its meshes through minigl but has no use for the rest of
  // the sunflower scene layer, so it takes the shim and the maths it imports
  // and nothing else. Vendored rather than cross-imported for the same reason
  // as wonder and energia: a shipped page must stand on its own tree, and the
  // verify harness serves productions/lapsus as its root.
  minigl: {
    source: 'shared/sunflower/js',
    files: ['minigl.js', 'mathlib.js'],
    targets: [
      'productions/lapsus/web/js/shared',
      'productions/genoaux/web/js/shared',
      'productions/channel-5-sequence/web/js/shared',
      'productions/liquid-wen/web/js/shared',
    ],
  },
  // The D3D7 immediate-mode shim, written for `lost vegas` and now also the
  // substrate for `nowhere` — the second consumer is what promoted it out of
  // one production's tree (METHOD.md: "Production-local becomes shared only
  // when the same observable has been required by a SECOND production").
  //
  // Note the first target: lost-vegas is vendored at web/js/ rather than
  // web/js/shared/, which is where its files already live. That keeps every
  // `import './minid3d7.js'` in the shipped site exactly as it was — the
  // promotion changes who OWNS the file, not a single line of the page that
  // consumes it — while putting lost-vegas under the same drift gate as
  // everyone else. Nowhere takes the conventional vendored subdirectory.
  // The ?remaster backbuffer pick. Three productions, identical arithmetic --
  // all three are 640x480 at 4:3 -- and a divergence between them would show up
  // as one demo picking a different native size than another on the same screen.
  //
  // The three consumers sit on three different substrates -- lapsus owns its GL
  // directly, nowhere draws through MiniD3D7, wonder through MiniGL -- and the
  // pick is the same for all of them precisely because it is arithmetic about
  // the DISPLAY and knows nothing about the renderer. What each production had
  // to work out for itself stays in its own present.js.
  present: {
    source: 'shared/present/js',
    files: ['backbuffer.js'],
    targets: [
      'productions/energia/web/js/shared',
      'productions/lapsus/web/js/shared',
      'productions/nowhere/web/js/shared',
      'productions/wonder/web/js/shared',
    ],
  },
  // The Haujobb engine runtime, across two productions — which is what earns it the
  // name under METHOD.md's promotion rule: "Promotion to shared requires a second
  // production passing through the interface unmodified."
  //
  // Genoaux and Channel 5 exercise nearly disjoint halves of it, which is why Channel
  // 5 was the right second consumer rather than the easiest one. Genoaux is 2 parts,
  // 7 layers, two effects, one overlay, and a clock that anchors ONCE and free-runs
  // for 144 s. Channel 5 is 92 parts, 94 layers, ZERO effects, nineteen overlays, and
  // a clock that reaches the part-boundary re-anchor the way the engine's drift rule
  // actually intends. Between them the scene path, the overlay path, the clock and
  // the script reader are each driven by a production that leans on them.
  haujobb: {
    source: 'shared/haujobb/js',
    files: ['hjb.js', 'ob3.js', 'script.js', 'track.js', 'mesh.js', 'scene.js', 'clock.js', 'effects.js', 'textures.js', 'show.js', 'assets.js', 'launcher.js'],
    targets: [
      'productions/genoaux/web/js/shared',
      'productions/channel-5-sequence/web/js/shared',
      'productions/liquid-wen/web/js/shared',
    ],
  },
  // The XM replayer, for Liquid...Wen? alone among the Haujobb sites. Liquid ships
  // TWO shows in one container — an mp3 one of 355 s (SCRIPT.TXT) and an XM one of
  // 238 s (SCRIPT2.TXT) — and the engine loads both soundtracks at startup, which its
  // own BASS calls show: StreamCreateFile(data\\vicdemo2.mp3) then
  // MusicLoad(data\\joo.xm). A separate entry rather than adding the site to the
  // `tribes` package, which would also vendor three modules this page never imports.
  //
  // sonnet's xm.js (web/js/, in place) was already byte-identical to this canonical copy
  // and is now under the same drift gate.
  haujobbXm: {
    source: 'shared/sunflower/js',
    files: ['xm.js'],
    targets: [
      'productions/liquid-wen/web/js/shared',
      'productions/zilog/web/js/shared',
      'productions/sonnet/web/js',
    ],
  },
  // The Direct3D 9 slice for Noir3D productions: compiled vs_1_1 / ps_2_0 bytecode
  // translated instruction for instruction to GLSL, and the device calls the engine makes,
  // on WebGL2. Written for wunderbar (Noir 3D, Aug 2005) and lifted out of its tree for
  // push-the-tempo (Noir 3D 1.0, Jul 2004), at the owner's request, BEFORE the second
  // production has passed through it — so under METHOD.md's promotion rule it is shared
  // in location and still single-consumer in evidence until push-the-tempo vendors it.
  // wunderbar is vendored IN PLACE (web/js/d3d/, where the files already lived), as
  // lost-vegas is for minid3d7: the promotion changes who owns the files, not a line of
  // the published page.
  d3d9: {
    source: 'shared/d3d9/js',
    files: ['bytecode.js', 'device.js'],
    targets: [
      'productions/wunderbar/web/js/d3d',
      'productions/push-the-tempo/web/js/d3d',
    ],
  },
  minid3d7: {
    source: 'shared/threestate/js',
    files: ['minid3d7.js', 'mathlib.js', 'MINID3D7_API.md'],
    targets: [
      'productions/lost-vegas/web/js',
      'productions/nowhere/web/js/shared',
      // contour (TBL, 1999) is Direct3D 6: web/js/engine/backend-gl.js translates its D3D6 states
      // and TEX1 vertices onto this D3D7 shim rather than changing the shim.
      'productions/contour/web/js/shared',
    ],
  },
  // The D3D8 fixed-function shim, written for `sonnet` (threestate, Assembly 2001) and
  // promoted for `synergy` (Nosferatu, Mekka & Symposium 2001) and `synergy-remix` (Solar,
  // Woest 2002): Direct3D 8, GeForce 256-era, fixed pipeline. Moved at the owner's request
  // BEFORE synergy has passed through it, so under METHOD.md's promotion rule it is shared
  // in location and single-consumer in evidence until synergy vendors it. sonnet is
  // vendored IN PLACE (web/js/, where the files already lived), as lost-vegas is for
  // minid3d7: the promotion changes who owns the file, not a line of the published page.
  // Its test stays at productions/sonnet/web/test/minid3d8_test.html (npm run test:shims).
  minid3d8: {
    source: 'shared/threestate/js',
    files: ['minid3d8.js', 'MINID3D8_API.md'],
    targets: [
      'productions/sonnet/web/js',
    ],
  },
  // Planned (unification happens one library at a time, each behind the
  // production's own verify gates — see the monorepo plan):
  //   minigl:   OpenGL 1.x FF over WebGL2   (ptct, wonder, energia)
  //   xm:       XM replayer                 (lost-vegas; sonnet joined haujobbXm above)
  //   (haujobb landed above once genoaux/web/js/shared/ existed to vendor into.)
};

const check = process.argv.includes('--check');
const unknown = process.argv.slice(2).filter((arg) => arg !== '--check');
if (unknown.length) {
  console.error('usage: node tools/sync-shared-runtime.mjs [--check]');
  process.exit(2);
}

let failures = 0;
let nFiles = 0, nSites = 0;
for (const [name, pkg] of Object.entries(PACKAGES)) {
  const source = path.join(repo, pkg.source);
  for (const targetRel of pkg.targets) {
    const target = path.join(repo, targetRel);
    nSites++;
    if (!check) await fs.mkdir(target, { recursive: true });
    for (const file of pkg.files) {
      nFiles++;
      const canonical = await fs.readFile(path.join(source, file));
      const to = path.join(target, file);
      if (check) {
        let vendored;
        try {
          vendored = await fs.readFile(to);
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
          console.error(`missing: ${path.relative(repo, to)}`);
          failures++;
          continue;
        }
        if (!canonical.equals(vendored)) {
          console.error(`drifted: ${path.relative(repo, to)}`);
          failures++;
        }
      } else {
        await fs.writeFile(to, canonical);
        console.log(`synced ${path.relative(repo, to)}`);
      }
    }
  }
}

if (failures) process.exit(1);
if (check) console.log(`shared runtime verified (${nFiles} vendored files across ${nSites} sites)`);
