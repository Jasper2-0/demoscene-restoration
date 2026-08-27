# Genoaux — reverse-engineering notes

- demozoo: https://demozoo.org/productions/63983/
- pouet: https://www.pouet.net/prod.php?which=8528
- original: https://files.scene.org/get/parties/2003/altparty03/demo/hjb_geno.zip
- party: Alternative Party 2003, Alternative Demo compo, 17th (2003-01-11)

Genoaux is the **smallest complete member of the Haujobb engine family** — six
scenes, nine textures, one geometry file — and it exercises the full 2002 script
grammar. That is why it is being ported first: it is the least show for the most
engine coverage, so it proves the shared runtime before any of the big ones
depend on it.

The cross-production study is **[docs/HAUJOBB_PORT_STUDY.md](../../../../docs/HAUJOBB_PORT_STUDY.md)**;
this file records only what is specific to Genoaux, and what still has to be
established here.

## Triage result

| | |
|---|---|
| exe | `Genoaux.exe`, 425,984 B, MSVC 6 + static MFC, **not packed**, no overlay |
| twin | same 425,984 B and ~76% byte-identical to Channel 5's `morning.exe` |
| GL | 1.1 fixed-function + `ARB_multitexture`; `render2texture` = `glCopyTexSubImage2D` 512×256 |
| audio | BASS, `mouthwash.mp3`, 160.026 s; clock = BASS byte position ÷ 176.4, resynced every 10 s |
| jpeg | `ijl11.dll` (Intel JPEG Library 1.1), baseline; browsers decode these directly |
| data | 6 `.HJB` scenes, `STAR.OB3`, 9 jpg, `Script.txt` — all loose on disk |
| fossils | `STAR.OB3` byte-identical across 5 productions; build tree `C:\Genouax\Data\` (misspelled) |

## Formats

All three formats this production uses are decoded — see the study for the full
layouts, and `docs/haujobb/tools/` for parsers.

- **`.HJB`** — 3ds Max node-tree export. Keys are
  `{ i32 frame; f32 tension, continuity, bias, unused, unused; value }`;
  pos/scale 36 B, rot 40 B (quaternion, **w,x,y,z**), float 28 B, morph
  28 B + nv×12. Kochanek-Bartels tangents at load, cubic Hermite at runtime,
  quaternions by 3-level de-Casteljau slerp.
- **`STAR.OB3`** — `u16 nverts, nfaces; nverts×3×s16; nfaces×10×s16
  {v0,v1,v2,mat,3×(u,v)/256}` with **V flipped**. `4 + 72 + 120 = 196` = the file.
- **`Script.txt`** — the 2002 grammar, recovered from the parser rather than the
  data. `[part]` is 6 lines and its number is an **absolute end-time in ms**
  (last part 160000 ≈ the mp3's 160.026 s).

## The frame, as the original draws it

Measured 2026-08-27 from two Wine `+opengl` recordings — one at `[mp3]` offset 0
(90 s, 831,961 calls) and one at offset 150 (60 s), which crosses the 144.115 s
part boundary. Both parts are therefore observed, not inferred.

```
per frame:
  glMatrixMode(PROJECTION) · glLoadIdentity · glMultMatrixd     <- projection
  glViewport(window)
  glMatrixMode(MODELVIEW) · glLoadIdentity
  glClearColor(0,0,0,1) · glClear(COLOR)                        <- the only colour clear
  for each layer in the part's chain, IN SCRIPT ORDER:
      glViewport(512x256 if rendertexturesize else window)
      glPushMatrix
      glClearColor(0,0,0,1) · glClear(DEPTH)                    <- depth only
        ... the layer body ...
      glPopMatrix
```

So the five scenes of part 1 are **not a scene graph**. They are five independent
renders composited into one colour buffer, each with a fresh depth range, in the
order the script lists them. Getting that wrong yields a plausible picture with
the wrong occlusion — which a screenshot comparison would pass and a draw-stream
diff does not.

The accounting closes exactly, which is why the reading is not a guess:

| observed | = | predicted |
|---|---|---|
| 246 colour clears | = | 123 frames x 2 (head + `render2texture`) |
| 861 depth clears | = | 123 frames x 7 layers |
| 246 viewports at 512x256 | = | 123 x 2 (`Silhuets` + `render2texture`) |
| 741 viewports at 632x453 | = | 123 x 6 (head + 5 layers) + 3 at startup |

`npm run test:haujobb-layers` asserts this against `Script.txt`; the per-layer
profile at part 1, frame 60 is:

| layer | viewport | source | lists | prims | texture |
|---|---|---|---|---|---|
| 0 | 512x256 | `Silhuets.hjb` | 4 | 0 | — |
| 1 | 512x256 | `render2texture` | 0 | 0 | 8 (+`glCopyTexSubImage2D` 512x256, `glClear(COLOR)`) |
| 2 | 632x453 | `Tunnel_Plane.hjb` | 4 | 0 | — |
| 3 | 632x453 | `Circles_Plane.hjb` | 1 | 0 | — |
| 4 | 632x453 | `Twist.hjb` | 1 | 0 | — |
| 5 | 632x453 | `Layers.hjb` | 3 | 0 | — |
| 6 | 632x453 | `tunnel` | **484** | 0 | 16 |

Part 2 is one layer: `Black.hjb`, 1 list and 4 immediate-mode quads — the
`End_Titles.jpg` fullscreen overlay drawn through the `glOrtho` path at the tail
of `FUN_00406df0`.

**`tunnel` is an instanced starfield.** 484 `glCallList` per frame with one
texture bound and no immediate-mode geometry of its own, under
`[addeffect] tunnel / Star.jpg / 0 / 90 / 85`. It replays `STAR.OB3` — the
196-byte quad that is byte-identical across five productions — several hundred
times. That is a far cheaper drawer than the name suggests. What *places* the
484 instances (`FUN_00404650`, shared with `droid1`/`droid2` via a mode flag) is
still unread, and is the next thing to decompile.

## Gates

`npm run verify:genoaux` = `run-gates.mjs genoaux && inspect/claim.mjs genoaux`.

| gate | asserts | sabotage modes (all seen to exit 1) |
|---|---|---|
| `geometry-vs-trace` | the `.HJB` reader's 14 meshes account for all 28 display lists the original compiled, at one constant 2:1 ratio | `dropface`, `extralist` |
| `layers-vs-trace` | the script reader's ordered layer chain, and its positional `[parameter]` flag, match the original's own frame loop | `flat`, `reorder`, `dropaddpart` |

Both read only tracked files, so they run on a fresh clone with no Docker and no
`originals/`. The evidence they read — `work/verify/oracle-lists.json` and
`oracle-layers.json` — is recorded output of `Genoaux.exe` under Wine, committed as
blessed evidence. Refresh it with `tools/winebox/record-gl.sh`, then
`extract-lists.mjs --accounting-out` and `extract-layers.mjs --out`.

The 252-file corpus check (`npm run test:haujobb`) is **not** a gate here: it needs
`originals/haujobb/`, and a 77 under `--sabotage` counts as blindness.

## The renderer, read from the binary (2026-08-27)

Decompiles in [`docs/haujobb/re/`](../../../../docs/haujobb/re/): `drawers.c`,
`camera.c`, `eval.c`. All from `Genoaux.exe`.

### The projection is four scalars, not sixteen opaque doubles

**Every projection in this program comes from `gluPerspective`** — ten call sites,
and no `glFrustum` anywhere. The scene camera (`FUN_00410e90`) does:

```c
glMatrixMode(GL_PROJECTION); glLoadIdentity();
gluPerspective(fov, aspect, near, far);      // fov sampled from the camera's fov TRACK
gluLookAt(eye, target, up);                  // up rotated by the roll TRACK
glMatrixMode(GL_MODELVIEW); glLoadIdentity();
```

Two things follow, and both are load-bearing for the port:

1. **`gluLookAt` goes onto GL_PROJECTION, not GL_MODELVIEW**, and MODELVIEW is left
   identity at the start of every layer. The view transform lives in the projection
   matrix. A port that puts the camera in the modelview will look right until
   something reads the modelview — lighting, or a sphere-map texgen, both of which
   this family uses.
2. The `glMultMatrixd` that `WINEDEBUG=+opengl` logs as a bare pointer **is
   `gluPerspective`'s output**. So the matrix the cheap oracle cannot see is fully
   determined by `(fov, aspect, near, far)`. Confirmed by count: 865
   `glMatrixMode(GL_PROJECTION)` against 864 `glMultMatrixd`, one per layer.

**This weakens the case for the apitrace run in Phase 2 of the plan.** The camera can
be checked analytically against four scalars rather than diffed as an opaque matrix.
apitrace is still the only way to see vertex data.

### The draw model

`FUN_00412e20` (opaque) and `FUN_00412eb0` (blended), per node, recursively:

```
glPushMatrix()
glMultMatrixf(node + 0x54)     <- the node's PRECOMPUTED 4x4
if (visible() && node[0x2e] == 0) draw()
recurse into children
glPopMatrix()
```

`node[0x2e]` splits the two passes; `FUN_00412980` runs opaque, then `glDepthMask(0)`,
then blended, then `glDepthMask(1)`. Measured in the trace: 1259 `glDepthMask(1)` and
753 `glDepthMask(0)`.

### `tunnel` (FUN_00404650), and it shares a body with droid1/droid2

Confirmed against the trace, which is the point — the decompile says what the code
does, the trace says it ran:

| state | decompiled | in the trace |
|---|---|---|
| `glDrawBuffer(GL_BACK)` | yes | **123 calls = once per frame** |
| `glBlendFunc(GL_SRC_ALPHA, GL_SRC_ALPHA)` | yes | **123 calls = once per frame** |
| `glDepthMask(0)`, `glDisable(GL_CULL_FACE)`, `glDisable(GL_LIGHTING)` | yes | present |
| its own `gluPerspective` | yes | one of the 864 |

`(GL_SRC_ALPHA, GL_SRC_ALPHA)` is an unusual blend and it is what the engine asks
for. Preserve it; do not "fix" it to `ONE_MINUS_SRC_ALPHA`.

The body is two nested loops: an outer ring step (`glTranslatef(0,0,-600*i)`) and an
inner placement loop using `sin`/`cos` of a phase to position each instance, with a
per-instance `glRotatef`. That is the 484 `STAR.OB3` display-list replays counted from
the outside. The mode argument (0 for droid1/droid2, 1 for tunnel) gates an extra
block of three `glRotatef`s and a `glTranslatef` driven by `FUN_004045e0(i, k)` for
k = 2033, 3193, 4693, 1545, 1845.5 — a hash-like per-instance jitter.

**Caveat, stated plainly:** Ghidra models this function's arguments badly — it shows
`unaff_BP` and `unaff_ESI`, i.e. values arriving in registers it did not track, and it
renders the mode flag as the float `1.4013e-45` (the bit pattern of integer 1). The
control flow and the GL calls are trustworthy; the exact parameter plumbing is not,
and the placement constants must be confirmed against a draw-stream diff before the
port claims them.

### The grid family is one shape

`FUN_00403fe0` is called by **every** grid case (7-15 and 20); the cases differ only
in which deform function runs first. So the family is one emit step plus a
per-effect deformation, exactly as the plan's probe was meant to test — and the
switch itself is the evidence, no decompile of a dead drawer required. `gridplane`
(`FUN_00403880`) was decompiled anyway as the probe and is consistent with that.

## Effects this production uses

`Script.txt` invokes `render2texture` and `tunnel`. The engine's full registry is
16 effects (`droid1-3`, `tunnel`, `oscope`, `render2texture`, `gridplane`,
`gridtunnel`, `gridtunnel2`, `gridinterf`, `griddistord1-5`, `gridvemputus1`) —
a Genoaux port needs only its two, but the shared runtime will grow the rest as
its siblings land.

## Open — must be settled here

1. ~~Two `.HJB` parsers disagree.~~ **RESOLVED 2026-08-20** — see the study.
   `hjb_exact.py` is the reader (251/252 byte-exact over the full corpus);
   `parse_hjb_v2.py` had a loop-termination bug and is superseded. Genoaux's own
   six scenes parse exact under both. Regressions are caught by
   `python3 docs/haujobb/tools/hjb_corpus_check.py <corpus dirs...>`.
2. **Effect drawer internals.** PARTLY CLOSED 2026-08-27. `render2texture` is
   fully read — `glBindTexture` · `glCopyTexSubImage2D(512x256)` · `glClear(COLOR)`,
   confirmed in the trace at layer 1. `tunnel` is measured from the outside (484
   `STAR.OB3` display-list replays a frame, one texture) but its placement maths
   are not read. `FUN_00404650` is the drawer, shared with `droid1`/`droid2`
   through a mode argument, so decompiling it serves four effects at once.
3. ~~`[parameter]` is a file-level setting.~~ **RESOLVED 2026-08-27** — it is
   positional and sticky, and drives the per-layer viewport. See the frame
   section above and `shared/haujobb/README.md`.
4. **`[addeffect]` p3** is stored and its use is unverified.
5. Track `flag` and file `word0` have no observed non-zero value and no located
   consumer — likely dead, unproven. Do not silently drop them.
6. **Reference capture unconfirmed.** `captures[0]` is a candidate from pouet,
   not fetched and not verified to be this production. The soundtrack is
   160.026 s, so anything far off ~2:40 is a different prod.

## Method reminders that bit this family already

- The engine skips 1-key tracks with an `n == 1` early-out, and those tracks
  hold **exporter garbage in their TCB slots**. Trusting those bytes corrupts
  exactly the tracks that look simplest.
- Every TCB float in every multi-key track across all 213 files is `0.0`. The
  TCB path is real code that the shipped data never exercises — implement it,
  but do not expect it to be visible, and do not "verify" it against data that
  cannot exercise it.
