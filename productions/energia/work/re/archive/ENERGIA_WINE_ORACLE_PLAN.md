# Energia: wine-oracle campaign to r ≥ 0.9

> **SUPERSEDED 2026-12-03 — archived, not current.** This campaign measured the port by
> PIXEL CORRELATION (against the YouTube capture, then against frames of the original rendered
> one held instant per container run). Pixels cannot attribute a defect in a demo whose effects
> overlap, every sample cost a full Wine boot, and the campaign reached r ≈ 0.36 with several
> findings later withdrawn as confounds. Energia now follows the CALL-STREAM method
> (`../ORACLE_WORKFLOW.md`, `tools/DRAWSTREAM.md`): the original runs on a stepped clock and its
> draw stream is diffed against the port's, call by call. The findings below that were measured
> from the executable's own draw stream (e.g. the 15.000 s clock offset, the cylinder placement)
> still stand; everything scored by r does not.


> **Status: IN PROGRESS 2026-08-24.** Phase 0 done (drift synced comment-only,
> test 34 rewritten to exclusive-both-ends with disasm citations, `?only=`
> ported and spot-checked, `verify:energia` green after re-rooting its server
> at the production so main.js can reach prod.json). Phase 1 done (offset
> re-verified 3.023 s at 10/100/210 s, r 0.979/0.990/0.958;
> `alignmentOffsetMs: -3023` adopted and verified at the show-56 cut; aligned
> re-baseline medianR 0.3028; ceiling median 0.9642 with three parts' ceilings
> below 0.9 — the wine-instrument decision is confirmed, not just motivated).
> Phase 2 done except acceptance re-runs (winebox fault GONE — the exe runs,
> 4.9M GL calls; bassstub upgraded with BASS_Stop + SUNF_QPC hold, byte-stable
> held frames verified at t=20; peek verified; oracle block + qpc-absolute
> variant wired; probe parameterized with the hold-took check baked in).
> Measured caveats: particle emitters advance per rendered frame at a held
> clock (+12 calls/frame in mode 2); energia needs a 1024x768 desktop; the
> engine issues two glEnd per glBegin (parse-gl-trace now ignores orphan Ends
> the way GL does). Phase 3: `frame-at.sh` and `wine-sweep.mjs` written and
> smoke-tested, and their first use CAUGHT a +14.9 s hold bias (hold H renders
> show H+14.9, slope 1, constant across opening and EXP scene; mechanism
> unresolved — SUNF_PEEK hunt queued). Tools now compensate via prod.json
> `oracle.holdBiasSeconds`; shows ≤ ~15 s are unaddressable by the wine
> instrument until the mechanism is found; pre-calibration draw-stream
> findings are void. The calibration scan doubles as the instrument's
> validation: held llvmpipe frames match the capture at r 0.959/0.987 —
> which effectively banks the "llvmpipe ceiling ≳0.97" measurement too.
> Calibrated smoke: opening_logo r 0.3618 (was -0.04 uncalibrated).
>
> **Phase 3.5 (2026-08-24): the instrument was measuring the PATH, not the
> frame.** The baseline finished — medianR 0.334, 21 parts, all `structure`,
> 5 failures all at show <= 13.267 (the known ≤15s floor, expected). Before
> ranking anything, `repeatability.mjs` was run for the first time on energia
> and failed: **ORDER 22/40, ISOLATION 1/4**. Five separate pieces of state
> leaked from one rendered frame into the next, so more than half the baseline
> was scoring frames that depended on which samples rendered before them.
> Found by tracing the ACTUAL program uniforms and buffer uploads at each draw
> (the shim's own JS fields all agreed — a deferred-upload cache desyncs
> precisely by making the cache and the hardware disagree, so every probe that
> reads the cache is blind to it):
>
>   1. **`uColor` was never uploaded by `_applyCommonUniforms`** — a genuine
>      shim bug, fixed in `shared/sunflower/js/minigl.js`. It uploads every
>      other deferred uniform and its own comment says every uniform is
>      deferred to that point; the shim's internal draw helpers each upload
>      `uColor` themselves, which is why the omission stayed invisible. The two
>      energia effects that apply the uniforms and then issue their own
>      `drawElements` (`hardcoded-cylinder.js:209`, `late-cylinder.js:226`)
>      therefore drew in whatever colour the last shim draw left: measured
>      (0,0,0,0) cold — invisible under `blendFunc(SRC_ALPHA, ONE)` — and
>      (1,1,1,1) after any EXP scene, against the
>      `color4(1,1,1,TRIANGLE_ALPHA)` actually requested. Provably inert for
>      wonder and lapsus (every internal path writes the same `curColor`
>      immediately before or after); both verified byte-identical.
>   2. **`depthFunc`** — `exp-renderer.js:131` / `mode4-metaballs.js:475` set
>      LEQUAL, nothing sets LESS back.
>   3. **`cullFace`** — `late-overlay.js:333`, `mode4-metaballs.js:473` and
>      `exp-renderer.js:195` enable culling without selecting a face, so they
>      inherit BACK or FRONT from whichever setter ran last. These three
>      effects were EXACTLY the six samples still failing after (1).
>   4. **`curUV` / `curNormal`** — immediate mode stamps them into every vertex,
>      so effects that emit geometry without setting them inherit stale values
>      (one traced "normal" was a leftover POSITION, magnitude 2718).
>   5. **texture matrix + sphere-map texgen** on the per-unit records.
>
> 2–5 are fixed by an explicit `beginFrame()` prologue in energia's `main.js`.
> The face is deliberately NOT set at the three sites in (3): within a frame the
> port submits the native layer order, so inheriting from an earlier layer is
> the executable's own behaviour — what was missing is a defined value to START
> from. **The prologue's values are the COLD-PAGE state, not an oracle finding**
> — cached wine frames cannot arbitrate them (median r 0.4989 cold vs 0.4965
> warm over 14 opening instants, a tie inside the noise of a port this far out).
> Settle them with `exe-draw-state.sh` before treating either as fidelity.
>
> Result: **all four repeatability assertions green at 90 samples.** Re-sweep
> `run-wine-pure.json` medianR 0.334 -> 0.3395; ten parts moved, texture_D2_2
> +0.088, texture_D4_4 +0.077, kurwa2_scene +0.047. The clearest evidence the
> old numbers were wrong is not the median: the four opening parts all start at
> 0 and are scored on IDENTICAL full frames, and they read
> 0.4594/0.4860/0.4965/0.4965 before and all read 0.4993 now.
>
> **Phase 4 opened 2026-08-24. The hold bias is 15.000, not 14.9 — measured.**
> The first calibrated probe caught TWO more instrument faults before it caught
> anything about the port:
>
>   * `compare-draws.mjs` picked a STARTUP frame. Its settled-frame rule was
>     "last frame whose op count repeats its predecessor", and energia's emitters
>     advance once per RENDERED frame even at a held clock, so no two content
>     frames ever repeat — while the startup frames all have one op and repeat
>     trivially. It reported the original drawing 4 vertices in 1 group from a
>     30-call frame, against real content frames of ~230,000 calls and 108-110
>     ops. Now a content frame is one within an order of magnitude of the busiest.
>   * `record-minigl-draws.mjs` could not SEE the two cylinder effects. It wraps
>     MiniGL.prototype, and hardcoded-cylinder/late-cylinder apply the shim's
>     uniforms then issue their own `gl.drawElements`, so the recorder logged
>     their translate/rotate/scale but never a primitive — fifteen groups read as
>     "MISSING in port" that the port draws every frame. It now hooks the context
>     for draws no shim method is on the stack for.
>
> With both fixed, the engine's own rotation channel (time*10) reads the instant
> off a single glRotatef: at hold 5.123 the original submits `rot 201.23`, so the
> bias is exactly **15.000**. Six independent quantities agree to the digit at
> show 20.123 and none at 20.023 (groups 1890 / 9870 / 6368, translate x 28.683,
> repeat rotations -23.18 / 10.01), and the two cylinder z values go from wrong
> to exact. Pixels could NOT have settled this — port at T vs T+0.1 moves the
> median only 0.3629 -> 0.3847, winning 25 of 45 — and were not used to.
> `prod.json` updated; the 46 cached frames were RELABELLED +0.100s rather than
> regenerated (see their README), so a sweep can no longer take a cache hit 100 ms
> from what it asked for. A re-sweep will therefore re-record: that is intended.
>
> **First real port defect of the campaign, and it is closed.** The cylinder
> placement height was `phase + 500`; it RIDES THE PHASE DOWN, `500 - 400*phase`.
> Solved from the executable's glTranslatef at two instants and exact at both
> (phase 1 -> y 100; phase 0.29872 -> y 380.512). Every translate in both probes
> now matches the original digit for digit. Worth **+0.0497 mean r** across the 17
> cached frames inside the two cylinder gates, 15 of 17 improved, 130.233 by
> +0.2047. Test 36 now asserts both measured anchors.
>
> **Tessellation lead CLOSED. The draw stream at show 20.123 is now exact:
> 20/20 groups, 88,504 vertices on both sides.** `0x40f070` fills the builder
> struct with its OWN dimensions — `+0x14` 0x43c80000 (400.0 length), `+0x18`
> 0x420c0000 (35.0 radius), `+0x1c` 0x28 (40 length segments), `+0x20` 0x14 (20
> radial). The port had 500 / 80 / 150 / 150, which are `0x40f570`'s numbers
> (`+0x14` 0x43fa0000, `+0x18` 0x42a00000, `+0x1c` = `+0x20` = 0x28): the two
> effects share a builder and this one inherited the wrong sibling's dimensions.
> TIMELINE.md's "150 axial rings, 150 radial" cites a `0x4031f0` call that belongs
> to `FUN_0040d690`, a different effect — that line is now wrong and should be
> corrected when the file is next touched.
>
> Confirmed independently of the disassembly, which is what makes it safe: Wine
> logs `glVertex3fv` by POINTER, so the trace carries the topology. One recorded
> copy touches **840 distinct addresses at a uniform 16-byte stride, stepping +336
> (21 vertices) per row** — 40 rings of 20+1 seam — walking each quad as
> (v, v+21, v+22, v, v+22, v+1) for 39*20*6 = **4,680** vertices, exactly the group
> size the oracle reports. The port's index generator already emitted that walk;
> only the dimensions were wrong. Builder now takes `length`/`radius`;
> `late-cylinder.js` states 500/80 explicitly instead of relying on defaults that
> were never its to rely on.
>
> **Its pixel effect is essentially nil: +0.0042 mean r over the 16 cached frames
> in the two cylinder gates, 10 of 16 improved.** Say so plainly. A draw stream
> that matches the executable group for group cannot be wrong, but it can stop
> masking other error — the cylinder was 28.65x over-tessellated under additive
> `SRC_ALPHA, ONE`, so it was also badly over-bright, and some of that was
> compensating. The ablation says where the pixel error actually lives, and it is
> not here.
>
> **CORRECTION to the previous entry, which was wrong in its headline.** It said
> the EXP scenes are lines in the engine and fills in the port. They are BOTH in
> the engine. Per frame at show 63 the original issues **64 `glDrawElements`**
> (mode 4, count 1188 x10 with texture t20, 240 x52 and 540 x2 with t23 — one per
> live EXP mesh) AND **64 `glBegin(GL_LINES)` blocks**, one per mesh. The port's
> fills are EXACTLY RIGHT: 70 of 137 groups now match to the vertex, and those 70
> are the six main-effect groups plus all 64 indexed draws. **What the port omits
> is the line pass.**
>
> The error was an instrument blind spot, and precisely the one already fixed on
> the other side: `parse-gl-trace.mjs` had no `glDrawElements` case, so the
> original's 64 indexed draws were invisible and only its immediate-mode blocks
> were read. Comparing half of one side against all of the other paired a
> WIREFRAME block against a FILL and reported "port draws 240 where the original
> draws 84". Both parsers now read vertex-array draws. THE LESSON IS THE SAME ONE
> THIS CAMPAIGN KEEPS RELEARNING: a recorder that cannot see a submission path
> reports its absence as a defect in whichever side it can see.
>
> What survives from that entry, and is now on firmer ground:
>
>   * The engine draws **one GL_LINES block per EXP mesh, two vertices per
>     RENDERED vertex** — one segment each. Confirmed by two independent
>     recorders. The rendered count is the UV-SPLIT one: freak.exp has no
>     texcoords and gives 2*42 = 84 (x52) and 2*92 = 184 (x2), while kurwa2_.exp's
>     200 positions split to 210 at UV seams and give 2*210 = **420** (x10).
>   * **The endpoints are recovered** (apitrace, hold 48). The FIRST vertex of each
>     segment is the mesh vertex in object space, exactly as the port stores it —
>     `(72.7015, -26.46119, 0)`, `(0,0,0)`, `(77.36732, 0, 0)` are kurwa2 mesh 0's
>     positions 2, 0 and 1. The SECOND is that vertex under a further transform
>     applied ON THE CPU, not by a matrix: for the dominant family it is a rotation
>     of 172.2 degrees about z, a scale of 5.13 and a z offset of -160.13, taking
>     the r=77.37 ring at z=0 to an r=396.9 ring at z=-160.13. At least three such
>     families appear (z clusters -160.134, -159.707, -160.981).
>   * It is NOT any scene matrix: sweeping all 10 kurwa2 meshes across all 301
>     frames, the best fit for "second endpoint = matrix * objectVertex" has a max
>     error of 1268 units. Both endpoints ride the same MODELVIEW, so the second
>     transform lives in the executable's code — the disassembly of the scene draw
>     path, not GL state, is what identifies it.
>
> **An additive material does not write depth — and the port made it write depth.**
> That was the answer to "why is the port's fill so much more visible": it is not
> that the fill is drawn brighter, it is that it OCCLUDES what follows.
> `exp-renderer.js` set `depthMask` once for the whole frame; the engine sets it
> per material. Read off a real driver with `glretrace -D` on the held frame at
> show 63, for the only two fill materials in it:
>
>     t20  SRC_ALPHA / ONE                 GL_DEPTH_WRITEMASK  GL_FALSE
>     t23  SRC_ALPHA / ONE_MINUS_SRC_ALPHA GL_DEPTH_WRITEMASK  GL_TRUE
>
> `mgl.depthMask(depthWrite && blendMode !== 1)`. Two materials is two data points
> and they are the only fills in that frame; if a third class ever contradicts
> "additive implies no depth write", that line is where it is wrong.
>
> Worth **median r 0.4164 -> 0.4358** over the 45 cached frames, but the median
> badly understates it — the four worst instants in the whole campaign were the
> ones being occluded:
>
>     show 75.667   -0.1583 -> 0.7055   +0.864
>     show 77.667   -0.2469 -> 0.3216   +0.569
>     show 60.533    0.3237 -> 0.8336   +0.510
>     show 63.100   -0.2200 -> 0.0166   +0.237
>     show 115.333  -0.1143 -> 0.0794   +0.194
>
> 19 frames moved, 9 up and 10 down; net mean +0.0447. The regressions are small
> (worst is show 73.033, -0.191) and are the expected shape of a correct change
> that stops masking other error — the same thing the cylinder fix showed.
>
> SHARED CODE, AND THE RISK WAS MEASURED RATHER THAN ARGUED: `exp-renderer.js` is
> vendored by **wonder and energia only** — NOT by lapsus, which takes just
> `minigl.js` and `mathlib.js` from the shared runtime. (ab56f6d's message says
> "wonder and lapsus"; that is wrong, carried over from the `minigl.js` change in
> b3ab1e8 where lapsus WAS in scope and was checked. The blast radius here is
> smaller than claimed, not larger.) A full wonder sweep before and after is
> BYTE-IDENTICAL — median r 0.895, median RMSE 26.09, the same four issues, zero
> of 22 parts changed and every one of the 120 samples equal — so wonder's parts
> use no additive material that was writing depth.
>
> **The line pass is fully specified now, and it is NOT invisible.** The alpha-0
> reading in the previous entry was a trap: `GL_CURRENT_COLOR` is the LAST colour
> the block set, and the engine sets a colour per VERTEX. The raw calls:
>
>     glColor4f(0.9, 0.51, 0.2, alpha = 0.21)
>     glVertex3f(72.7015, -26.46119, 0)          <- the mesh vertex
>     glColor4f(0.9, 0.51, 0.2, alpha = 0)
>     glVertex3f(-351.0796, 185.12, -160.1343)   <- 500 units away
>
> Each segment is an ADDITIVE ORANGE STREAK FADING TO NOTHING. Its state, from the
> calls immediately before `glBegin`: `GL_LINE_SMOOTH` on, blend `SRC_ALPHA/ONE`,
> depth test on, `glDepthMask(GL_FALSE)`, `GL_TEXTURE_2D` and `GL_TEXTURE_1D`
> DISABLED (untextured), `glShadeModel(GL_SMOOTH)`, `glLineWidth(1)`, and its own
> `glLoadMatrixf` rather than the composition the fills use.
>
> **The far endpoint is the vertex plus 500 units along its NORMAL.** Measured, not
> guessed, and it took two wrong hypotheses to get there: it is not a scene matrix
> (best fit over 10 meshes x 301 frames, max error 1268) and it is not any affine
> transform at all (least-squares over 210 segments, max residual 799). What gave
> it away is that EVERY SEGMENT IS EXACTLY 500.000 UNITS LONG — min, median and max
> — so it is a fixed-length ray, and the direction matches the vertex normal for
> 170 of the 192 segments whose vertex could be identified (worst |dot| deviation
> among the matches is under 0.002). The 22 misses are cap-centre and seam
> vertices, where a naive area-weighted smooth normal is not what the engine uses.
> freak.exp's blocks are 500 long too, so the constant is not per-mesh.
>
> **The pass is `FUN_0041b490`, and it is a PARTICLE SYSTEM, not a mesh render
> mode.** Its colour constants decode to exactly what the trace measured, which is
> what identifies it beyond doubt: `0x3f666666` = 0.9, `0x3f028f5c` = 0.51,
> `0x3e4ccccd` = 0.2, `0x3e570a3d` = **0.21** for the near vertex and literal 0 for
> the far one, with `glLineWidth(1.0)` and `glBegin(GL_LINES)` around a loop.
>
> It walks an ARRAY, not a mesh: base at `param_1+0x300`, count at `param_1+0x360`,
> **stride 0x40** — 64 bytes per record, position at `+0x24`. The second endpoint
> is position plus a second vector field of the same record; Ghidra renders both
> reads as `+0x24`, which would make the far end `2 * position` and is contradicted
> by the measurement (that would put the tip 77 units away on a rim vertex, not the
> constant 500 observed), so the real offset has to be read off the disassembly.
>
> This reframes it and makes it tractable. One record per RENDERED vertex — 210 for
> kurwa2, 42 and 92 for freak — each sitting exactly on its mesh vertex with a
> 500-long displacement along the vertex normal. That the positions are EXACTLY the
> object-space vertices means the system is re-seeded per frame rather than
> integrated, so it can be a pure function of the frame, which is what the port
> needs.
>
> **WHERE THE CODE GOES IS NOW SETTLED, and it is not shared code.** `FUN_00414be0`
> walks the scene's node list calling `FUN_0041b490` per node, gated by a plain byte
> at `param_1+0x1d`. Sibling passes sit beside it — `FUN_00414c00` gated at `+0x1e`,
> another gated by `DAT_0055b05c` — so this is a family of optional scene overlay
> passes toggled per scene, NOT a material flag and NOT part of the EXP mesh
> renderer `FUN_00414f40`. So the port's version belongs on the ENERGIA side as an
> extra pass over the scene, and `exp-renderer.js` should not grow a line path at
> all. Wonder is then unaffected by construction rather than by measurement.
>
> Corroborating: energia's material record is a different, larger format from
> wonder's — 270 bytes with `flags` and per-channel TRACKS, against wonder's 177/178
> with scalar ambient/diffuse/specular/opacity — and every energia material reads
> `flags: 3`, so nothing there discriminates one scene from another anyway.
>
> **The pass is now specified EXACTLY, from the disassembly.** The decompilation's
> `far = 2 * position` was a Ghidra artifact collapsing two different fields;
> tracking ESP through the `glColor4f` pushes at `0x0041b533`-`0x0041b5b7` gives:
>
>     record stride 0x40:   +0x18,+0x1c,+0x20  direction
>                           +0x24,+0x28,+0x2c  position
>     near = position                                colour (0.9, 0.51, 0.2, 0.21)
>     far  = position + S * direction                colour (0.9, 0.51, 0.2, 0.0)
>
> and **S is the float at `0x00440a38`, read out of the executable: exactly
> 500.0**. It is referenced from this one site and nowhere else, so it is a fixed
> constant, not an animated channel. Since every measured segment is exactly 500.000
> long, `|direction| == 1` — THE RECORD STORES A UNIT VECTOR, which is why it
> matched the vertex normals in the first place. Around the loop:
> `glLineWidth(1.0)`, `glBegin(GL_LINES)`, `GL_LINE_SMOOTH` on, `SRC_ALPHA/ONE`,
> both texture targets disabled, depth test on, `glDepthMask(GL_FALSE)`.
>
> **CORRECTION: the direction is NOT a vertex normal.** 75f3ede and 44ea0f0 both
> assert it is, on the strength of "170 of 192 match". That used `|dot| > 0.99`,
> which is 8.1 degrees — a threshold loose enough to confirm the hypothesis it was
> testing. Tightened, and against three different averaging rules:
>
>     rule                              within 1 deg   mean error
>     area-weighted                       11/192          8.25 deg
>     unit-weighted (equal per face)      11/192          7.93 deg
>     smoothing-group via faceFlags       11/192          8.59 deg
>     radial from the model axis           0/192         16.53 deg
>
> and the error distribution is not noise: 11 vertices within 1 degree, NOTHING
> between 1 and 2, **144 packed into 2-5 degrees**, nothing between 5 and 10, then
> 15 at 10-20, 18 at 20-45 and 4 beyond. A tight band with clear gaps either side is
> a systematic construction, not an averaging detail. `faceFlags` on this mesh is 36
> faces flagged 1 and 360 flagged 8 — caps and sides of an 18-sided cylinder — and
> honouring those groups makes the fit slightly WORSE, not better.
>
> So the honest state of the direction is: it lies within about 8 degrees of a
> smooth vertex normal for most vertices and equals one for almost none. Everything
> else in the spec stands, because it comes from the disassembly and the PE rather
> than from a fit — record layout, S = 500.0, |direction| = 1, the colours, the
> state, and near = the object-space vertex.
>
> **The direction is STATIC per-vertex mesh data.** All ten `LINES:420` blocks in
> one frame — the ten `kurwa2_.exp` meshes, all v200/i1188 — carry directions that
> agree to **0.000 degrees**, vertex for vertex. So it is not a per-instance
> simulation and not a per-frame quantity: it is one array derived from the mesh
> once, shared by every instance. That is good news for the port, which can compute
> it per mesh at load rather than per frame, and it narrows the hunt to a
> load-time derivation from the `.exp` data.
>
> **The mismatch has structure, and it is a sharp acceptance test for whatever the
> seeding site turns out to do.** Against `buildWonderVertexNormals` — the ENGINE's
> own routine from `FUN_00406e20`, not a hand-rolled one, and it scores the same
> 11/192 as unit-weighted:
>
>     far cap CENTRE   (z = -1475.5, r = 0)        EXACT, all 11
>     every mid ring   (z = -1328 .. -148)         exactly 3.9 deg, every vertex
>     the two END rings (z = -1475.5 rim, z = 0)   24.5 deg and 27.1 deg
>
> A single constant on the entire body of the mesh, zero on the one vertex with no
> ring neighbours, and something else again on the two boundary rings. That is a
> construction, not an averaging tolerance, and it means "close to a normal" was
> the wrong frame: the direction is built by a rule that AGREES with the normal
> where the mesh is degenerate and departs from it by a fixed amount everywhere
> else. Whatever the seeding site computes must reproduce those three numbers.
>
> **The 64-byte record is the engine's runtime VERTEX struct, not a particle
> array.** `FUN_0041a8b0` allocates it: `operator_new(param_1 << 6)` stored at
> `+0x300` with the count at `+0x360` — count times 64, which is the 0x40 stride
> confirmed from a second direction. It allocates a whole family alongside: a vec3
> array at `+0x304` sized by a second count at `+0x364`, and 32-byte, 60-byte and
> 6-byte arrays at `+0x308`, `+0x30c`, `+0x354`, `+0x358` sized by a third at
> `+0x368`. That is a mesh, not an emitter.
>
> **So `+0x18` is a per-vertex unit vector in the engine's own vertex struct, and
> the streak pass just draws it.** The question was never "what is the streak
> direction" — it is **WHAT IS ENERGIA'S VERTEX-NORMAL ROUTINE**. `+0x18` is
> almost certainly the stored normal; `buildWonderVertexNormals` reproduces
> WONDER's `FUN_00406e20`, and energia differs from wonder in the mesh and material
> formats already, so it plausibly differs here too. The 3.9-degree constant is then
> the gap between two normal rules, not evidence that the direction is not a normal.
>
> **`SUNF_SCAN` cannot be used for this as it stands.** It is hard-coded to WONDER's
> vertex struct — 0x74 stride, a `0xff` sentinel at `+0x10`, the facing flag at
> `+0x4c`, the normal at `+0x3c`. Energia's record is 0x40 with none of those, so
> peeking the array means either editing `bassstub.c` and rebuilding the DLL in the
> mingw container, or walking a pointer chain — and `FUN_0041a8b0` has NO direct
> call site, it is reached through the vtable the constructor installs at
> `PTR_FUN_00437994`.
>
> **FOUND: `FUN_0041adc0`, and `+0x18` is NOT built from face normals.** The vtable
> at `PTR_FUN_00437994` is only five entries and construction-only — `[4]` the
> allocator `0x41a8b0`, `[3]` `0x41aa30` whose `+0x18` write is an OBJECT field not
> a record one, `[2]` a 13-instruction stub, `[0]`/`[1]` the same destructor. The
> seeder is reached another way and was found by pattern instead: the only function
> that writes a vec3 to `+0x18`/`+0x1c`/`+0x20` and sits in the same neighbourhood
> as the allocator and the streak drawer.
>
> It reads `[ESI+0x24..0x2c]` and `[ECX+0x24..0x2c]` — two vertex POSITIONS — and
> accumulates their sum into a 12-byte slot, which is the vec3 array allocated at
> `+0x304`, then normalises with `FSQRT` + `FDIVR` at `0x41af0b` and stores the
> result to `+0x18` at `0x41b0f2`. There is also an `FSUB [ESI+0x24]` at `0x41b1a4`,
> so differences of positions are taken as well as sums.
>
> **That is why four normal rules all failed by a constant.** `+0x18` is not a face-
> normal average at all; it is built from neighbouring vertex POSITIONS. Area-
> weighted, unit-weighted, smoothing-group and the engine's own
> `buildWonderVertexNormals` were all the wrong family, which is exactly the shape
> the residual showed — agreeing on the degenerate vertex, off by one fixed amount
> everywhere the mesh is regular.
>
> **CORRECTION to the entry above: `+0x18` IS built from face normals.** That entry
> says it is built from vertex POSITIONS. It conflated two different structs that
> both use `+0x24`. Reading the loops properly:
>
>   * `0x41ae90`-`0x41af3d` computes a CROSS PRODUCT of two edge vectors, sums the
>     squares, `FSQRT`, `FDIVR` by the double at `0x004371b0`, scales the three
>     components and stores them to `[EAX+0x24..0x2c]`. Its stride is
>     **`ADD ECX,0x3c`** — the 60-byte FACE record from `+0x30c`, sized by the face
>     count at `+0x368`. So `+0x24` OF A FACE RECORD IS THE NORMALISED FACE NORMAL.
>   * `0x41b238`-`0x41b257` then accumulates `ptr[EBX] + 0x24` into 12-byte slots of
>     a separate array at `+0x2cc` counted by `+0x2d8`, and `0x41b263` writes an
>     index back through `[EDI + ECX]`. Those `+0x24` reads are FACE records, so
>     this is a per-vertex sum of unit face normals with a dedup/indexing pass.
>
> The 0x40 VERTEX record's `+0x24` is the position; the 0x3c FACE record's `+0x24`
> is the face normal. Both appear in this function and the earlier reading took the
> second for the first.
>
> **So the direction is a face-normal average after all — and the open question is
> back to WHICH FACES ARE AVERAGED TOGETHER.** The dedup/index pass at
> `0x41b238`-`0x41b263` is building that partition, and it is not `faceFlags`
> grouping, which was tested and made the fit worse. Unit-weighted averaging over
> all incident faces is also tested and sits 7.93 deg off. The partition this loop
> computes is the remaining unknown.
>
> **The grouping rule is READ, and it is dedup-by-value with epsilon 1e-4.**
> `0x41b1a2`-`0x41b1ea` linear-searches the accumulator list at `+0x2cc` (count
> `+0x2d8`, stride 12) and compares componentwise: `FLD [EDX]`, `FSUB [ESI+0x24]`,
> `FABS`, `FCOMP` against the double at `0x004379b0` — **0.0001** — for x, then y,
> then z. All three inside tolerance means merge into that entry; otherwise append
> a new one at `0x41b200` and record the corner's group index at `0x41b263`. The
> `FDIVR` numerator at `0x004371b0` is **1.0**, confirming plain normalisation.
>
> So faces are grouped by NORMAL SIMILARITY, not by `faceFlags` — and at 1e-4 only
> genuinely coplanar faces merge, which on a cylinder means the two triangles of
> each quad and nothing else.
>
> **That predicts flat shading, and flat shading does not match either.** Nearest
> incident face normal: 11/192 within 1 degree, mean 10.13 deg. So the tally is now
> six rules, all failing with the same signature:
>
>     unit-weighted average          7.93 deg     144 in the 2-5 band
>     area-weighted average          8.25 deg     144 in the 2-5 band
>     buildWonderVertexNormals       7.93 deg     144 in the 2-5 band
>     smoothing-group via faceFlags  8.59 deg
>     nearest incident face          10.13 deg    144 in the 5-10 band
>     radial from the model axis     16.53 deg
>
> **STOP FITTING.** The same 144 vertices — the mesh body — sit in a tight band
> under every hypothesis, merely shifted. That is not six near-misses; it is one
> unmodelled systematic, and it most likely means the faces the engine averages are
> not the faces the port's index list describes. Candidates worth checking BEFORE
> any more normal arithmetic: whether the engine's face list is the `.exp` face
> list (the port may re-triangulate), whether winding matches, and whether the
> positions the engine builds normals from are the ones the port parses.
>
> **THE FACE RECORD'S `+0x18` IS A POINTER ARRAY, THE VERTEX RECORD'S `+0x18` IS A
> FLOAT.** These structs collide at `+0x18` the same way they collide at `+0x24`,
> and this is now the second reading error the collision has caused. At `0x41b333`:
>
>     LEA EDI,[ESI + 0x18]      ; EBX = 3 — loop over +0x18, +0x1c, +0x20
>     CMP dword ptr [EDI],0x0   ; each is a POINTER, not a float
>     JNZ ...                   ; if null: operator_new(12), copy [ESI+0x24..0x2c]
>     MOV EAX,[EDI]             ; dereference
>     FLD [EAX+8]/[EAX+4]/[EAX] ; then sum-of-squares, FSQRT, FDIVR 1.0 — normalise
>
> So a FACE record carries three per-corner POINTERS to shared 12-byte normal
> vectors, and a corner with no group yet gets a fresh one initialised to the
> face's own normal at `+0x24` — a flat fallback. The final per-corner normal is
> `normalize(sum of the face normals in its group)`, normalised in place here.
> Meanwhile `FUN_0041b490` reads `FMUL float ptr [ESI + 0x18]` directly, no
> dereference, because there ESI walks the 0x40-stride VERTEX array from `+0x300`.
>
> Layout, to stop the collision costing a third reading:
>
>     0x40 VERTEX record   +0x18..+0x20  float direction    +0x24..+0x2c  position
>     0x3c FACE record     +0x18..+0x20  three POINTERS     +0x24..+0x2c  face normal
>
> **This sharpens the recommendation rather than changing it.** Resolving a group to
> `normalize(sum of coplanar face normals)` is still flat shading on a cylinder —
> every face in an angular column shares a normal, so they merge and renormalise to
> the same vector — and flat shading measures 10.13 deg off. The engine's face
> normals must therefore differ from the ones computed off the port's index list,
> which is exactly the check already queued.
>
> **CHECKED, and it is: the port does NOT re-triangulate.** `exp.js:160-168` reads
> `faceCount * 3` vertex indices plus a flags word straight out of the file, in
> file order, into `indices` and `faceFlags`. Positions come from the same reader.
> So the face list, the winding and the vertices the port computes normals from are
> all the engine's own, and cross-product sign is irrelevant because every test used
> `|dot|`.
>
> That eliminates the leading explanation and leaves a genuine contradiction on the
> table: the mesh data is identical, group resolution reduces to flat shading on a
> cylinder, and flat shading is 10.13 deg off while the average of incident faces is
> 7.93 deg off. The measured direction is closer to the average than to any single
> incident face, so it is an average over a set that is not "the faces touching this
> vertex".
>
> **WITHDRAWN: the held-clock oracle CAN measure mode 2 and mode 4. I read a
> confound as an instrument fault.** Two entries claimed their references were
> run-dependent, on the strength of this:
>
>     trace          rendered frames   mode-4 indexed draw
>     show 136.367        11                 1428 x3
>     show 146.600        61                17352 x3
>     show 153.500        60                17220 x3
>
> Those are three DIFFERENT SHOW TIMES — local 4.4, 14.6 and 21.5. The mesh grows
> because the particles disperse over local time, which is the effect working
> correctly. The frame counts differed because the runs differed in length, and I
> read the correlation the wrong way round without ever varying one while holding
> the other.
>
> The control settles it. Re-capturing show 136.367 at the SAME hold with
> `SUNF_HOLD_FRAMES=131` — 401 frames recorded instead of 11, frame pinned instead
> of settled — produces a file **byte-identical** to the cached reference
> (sha256 `d63c2ac949dca1c1...`, both 664,866 bytes). Same instant, twelvefold
> different run length, different selection rule, same image. The population is not
> run-dependent at that instant, so the references are sound and the 27/18 median
> split was meaningless.
>
> Reverted with it: `oracle.unmeasurableWindows` in prod.json, the `wine-sweep.mjs`
> support for it, and `CURRENT.md`'s two medians. The median over all 45 instants is
> **0.4568** and needs no asterisk.
>
> What survives is `SUNF_HOLD_FRAMES` itself, kept because it earned its place by
> DISPROVING the hypothesis it was built to fix — a way to pin which frame is
> snapshotted, so "does this depend on run length" is answerable by experiment rather
> than by argument. The `BASS_STUB_NOTES.md` caveat it was meant to address is still
> real as written (+12 GL calls per frame at hold=60); what was wrong was my leap
> from that to "mode 4's geometry is a function of frame count".
>
> **WITHDRAWN: there is no evidence of a mode-4 camera defect.> **WITHDRAWN: there is no evidence of a mode-4 camera defect. The comparison was
> against the wrong matrix.** Mode 4 dispatches through the jump table at
> `0x4071b8` (`ESI = 3`) to `0x00406fd3`, which passes the key table at
> `0x0043eef0` — 7 keys, 88-byte records — into common code at `0x00407062`. That
> code decodes to:
>
>     glTranslatef(0, 0, ch5)       0x004070c1   args (0, 0, 120)
>     glRotatef(ch3, 1, 0, 0)       0x004070d7
>     glRotatef(ch4, 0, 1, 0)       0x004070ed
>     glTranslatef(ch0, ch1, ch2)   0x00407107
>
> which is `mode4-metaballs.js` term for term. And the key table read out of the PE
> is byte-identical to `ENERGIA_MODE4_CAMERA_KEYS` — same seven times, same six
> channels, the remaining 15 floats per record being zeroed runtime tangent slots.
> **Keys correct, composition correct.**
>
> The error: the engine builds this matrix with `glLoadIdentity` followed by
> translate/rotate calls and **never issues `glLoadMatrixf` for it**, while the port
> uses `mgl.loadMatrix`. My extractor collected only `glLoadMatrixf`, so every
> "engine mode-4 eye" in the entries below — 382.7, 463.1, 461.3, and the
> identically-zero y that looked so structural — belongs to some OTHER effect's
> camera, most likely `main_effect_410f90`'s. The reachable-range bound, the
> three-instant table and the five rejected compositions were all computed against
> it. They are withdrawn.
>
> What survives: the ablation profile itself (+0.3807 at local 4.4 falling to -0.0948
> by 21.5) is measured from pixels and stands, so mode 4 IS wrong early in its
> window — the cause is simply not its camera. The eliminations of the particle ramp
> and the modulo wrap also stand, since neither depended on the matrices.
>
> **A recorder that cannot see a submission path reports its absence as a defect in
> whichever side it CAN see** — the same lesson as the `glDrawElements` blind spot in
> d0264d6, in a new disguise. Before comparing matrices again, confirm the effect
> actually issues the call being collected.
>
> **Five candidate compositions tested against the three instants; ALL REJECTED.**
> Nine numbers is enough to discriminate, and nothing simple fits:
>
>     current Rx,Ry          max eye error 561.4    y:  84.0,  40.7,  59.2
>     roll    Rz,Ry          max eye error 591.6    y:  -0.9, -39.2, -55.0
>     roll    Rz,Ry dist*3   max eye error 831.1
>     roll    Rz,Ry d*3 t*3  max eye error 863.2
>     current       d*3 t*3  max eye error 774.8
>
> So it is NOT a reordering of the port's terms, NOT a roll-instead-of-pitch, and
> NOT the "thirds" scale factor that the key values made tempting — that one is now
> tested and dead rather than merely flagged. The roll variant is the closest to the
> y ~ 0 signature at the first instant (-0.9) and abandons it at the other two, which
> is how a plausible story fails when it meets a third data point.
>
> **STOP FITTING VARIANTS.** This is the same wall the streak-direction hunt hit, and
> the same answer applies: READ the engine's camera code. The dispatcher is at
> `0x406fb1`-`0x406fcc` — `MOV EDX,[EBP+8]`, `LEA ESI,[EDX-1]`, `CMP ESI,3`,
> `JMP dword ptr [ESI*0x4 + 0x4071b8]` — a four-entry jump table on the compositor
> mode, so mode 4 is `ESI = 3`. Read that case's `glRotatef`/`glTranslatef` sequence
> and the composition falls out directly.
>
> **Three instants measured, and the port's mode-4 camera is wrong in every
> component.** Composing the port's own modelview and inverting both sides:
>
>     local    port composed eye              engine eye                  |port| |engine|
>      4.367   [ -97.26,  84.00,  -87.69]     [-109.80,  0.00, -366.63]    155.6  382.7
>     14.600   [  89.58,  40.70,   65.24]     [-171.24,  0.00, -430.23]    118.1  463.1
>     21.500   [ -16.46,  59.16, -228.19]     [ -74.96,  0.00, -455.17]    236.3  461.3
>
> **The engine's eye y is IDENTICALLY 0 at all three instants** while the port's runs
> 40 to 84, and x even takes the wrong sign at local 14.6. A camera pinned to the
> y = 0 plane is a structural fact worth more than the magnitudes: under the port's
> composition, `translate(0,0,d) . rotate(rx) . rotate(ry) . translate(t)` with
> `rx ~ -45deg`, holding y at exactly 0 across three instants is not something the
> port's channel assignment can do by accident. Suspect the `rotation[0]` channel is
> not a pitch — a ROLL about the view axis would leave the eye in its centre's
> y-plane, which is exactly what is observed.
>
> **A convention caveat on the table above, because it is not quite apples to
> apples.** At `0x406f82`-`0x406f8d` the engine issues `glMatrixMode(GL_MODELVIEW)`
> and `glLoadIdentity` AFTER the `glScaled(1,1,-1)` at `0x406f67` — so that scale
> belongs to the PROJECTION, while `mode4-metaballs.js` prepends it to the modelview
> chain. The composite `P . M` is equivalent either way, so this is not itself a bug,
> but the port's recovered eye therefore carries the z-flip and the engine's does
> not. Flipping z on the port column changes none of the conclusions above — the y
> discrepancy and the 2.5-4x magnitude gap survive it — but the comparison should be
> restated in one convention before any fix is fitted to it.
>
> **The bound is rigorous now, and it reproduces the ablation's time signature.**
> `render()` composes the modelview as
> `scale(1,1,-1) . translate(0,0,distance) . rotate(rx) . rotate(ry) . translate(t)`.
> Rotations and a (1,1,-1) scale both preserve length, so `|eye| = |M.translation|`,
> which is bounded by `distance +/- |t|` under ANY ordering of those terms:
>
>     local  4.367   |t|  67.9   distance 120   |eye| reachable [ 52.1, 187.9]
>     local 21.500   |t| 224.8   distance 120   |eye| reachable [-104.8, 344.8]
>     engine at local 4.367                     |eye| = 382.7
>
> Channel 5 — the one the port reads as `distance` — is **120.0 at every one of the
> seven keys** and never varies, while the translations grow across the window (|t|
> from 23.7 at key 0 to about 355 at key 24). So the port's camera is far too close
> to the origin early and converges late, which IS the ablation profile: +0.3807 at
> local 4.4, helping by local 21.5. The defect and the symptom now have the same
> shape, which is the first time that has been true for mode 4.
>
> What it is NOT: the particle ramp (saturates at 50 by local 5), and the modulo wrap
> (period 25 equals the window). Both eliminated by measurement.
>
> A tempting pattern, recorded and NOT acted on: the key values are full of exact
> thirds — `-4.3333330`, `23.3333340`, `53.3333359` — which look like something
> divided by 3, and tripling both the translation and the 120 would put 382.7 inside
> range. That is precisely the shape of coincidence that produced the "direction is a
> vertex normal" and "mode 2 is a defect" errors. **Get the engine's own camera track
> before changing a constant** — the same way the wave camera was settled, by
> recovering eyes at three instants and checking a model against all of them.
>
> **First measurement on mode 4's camera, and it does not fit.** A probe at hold
> 121.367 (show 136.367, its worst instant) recovers ten camera matrices in the
> settled frame: nine at z = -5703.82 differing slightly in x/y, which are
> `scene6.EXP`'s nine meshes, and one distinct camera at
>
>     engine eye = [-109.80, 0.00, -366.63]      |eye| = 382.7
>
> `energiaMode4Camera` returns `{translation, rotation, distance}` — an ORBIT
> camera, not an eye — and at local 4.367 it gives translation (15.19, 0.87, 66.20),
> rotation (-45.01, -75.33), **distance 120.00**. Every one of the seven camera keys
> carries 120 in that channel, so the distance never varies. An orbit at distance 120
> about a centre 68 from the origin cannot put the eye further than about 188 out,
> and the engine's is **382.7** — more than double.
>
> Two things to note before acting. The engine's eye y is **exactly 0.00**, which the
> port's translation y (0.87 here) is not. And 382.7 is suggestively close to three
> times the 120 distance, which is the kind of coincidence that has already misled
> this campaign twice — do not build on it.
>
> NOT YET a defect claim: the port's composed modelview has not been captured and
> compared directly, only its parameters and a bound on what they can produce.
> Capture the port's own matrix (`record-minigl-draws` records `mv=`) at the same
> instant before calling it. Also ruled out already: the particle population, which
> saturates at 50 by local 5 while mode 4 is still badly wrong at local 8.2 and 14.6;
> and the camera's modulo wrap, whose period (25) exactly equals the window so it
> never fires.
>
> **The wave camera is FIXED (1fb435a) and the new top target is
> `compositor_mode_4`.** Median r **0.4358 -> 0.4568**. Re-ablating the new worst
> instants gives mode 4 (live 132-157) a time signature that is the MIRROR of the
> wave field's — wrong at the START of its window, correct later:
>
>     show 136.367  local  4.4   drop it  +0.3807   badly HURTS
>     show 140.167  local  8.2   drop it  +0.1327
>     show 146.600  local 14.6   drop it  +0.1550
>     show 153.500  local 21.5   drop it  -0.0948   HELPS
>
> +0.3807 is the largest single ablation delta currently on the board. At show 153.5
> every layer helps — no single culprit there, the composite is simply wrong.
>
> `mode4-metaballs.js` carries a persistent `Mode4Simulation` seeded at
> `MODE4_START`, so "wrong early, right later" points at seeding or a ramp rather
> than at steady-state behaviour. That is a different shape of bug from the wave
> camera and should not be assumed to be another swapped constant.
>
> SIGN DISCIPLINE, because I got one wrong: a NEGATIVE delta means dropping the
> layer makes the frame WORSE, i.e. the layer HELPS. Read the sign before acting on
> an ablation row.
>
> **THE ABLATION HAS REVERSED, AND THERE IS A NEW TOP TARGET.** Re-run after the
> depth-write fix, the EXP scenes now HELP everywhere — dropping `kurwa_scene`,
> `kurwa2_scene`, `freak_scene` or `scene6_scene` makes every instant WORSE. The
> finding they were "actively worse than not drawing at all" was true of the port
> before ab56f6d and is not true now; that fix did what it claimed.
>
> `transition_wave_dot` (live 82-136) is the new worst, and its signature is
> TIME-DEPENDENT rather than uniform:
>
>     show  88.867  local  6.9   dropping it  -0.8674   it CARRIES the frame
>     show 102.100  local 20.1   dropping it  +0.3515
>     show 115.333  local 33.3   dropping it  +0.2301
>     show 130.333  local 48.3   dropping it  +0.1330
>
> At local 6.9 it is nearly the whole picture and the port scores **0.8978**, its
> best instant anywhere. Twelve seconds later, removing it is worth +0.35. So the
> effect is RIGHT at the start of its window and diverges as its own local time
> advances — which is a much more specific defect than "this layer is wrong", and
> points at phase, camera or an accumulating term rather than at geometry or state.
>
> `renderAt` drives it as `waveField.render(seconds, { cameraStart: 82 })` plus
> `dotField.render(seconds)`. The divergence is not monotonic (+0.35 at local 20,
> +0.13 at local 48), so it is not a simple drift either.
>
> **This supersedes "the EXP scenes are the dominant pixel defect"**, which was
> measured before three port fixes landed and should not be acted on. Ablation is
> cheap; re-run it after anything lands.
>
> **The wave camera is isolated to TWO terms, and the other two are confirmed
> correct.** Inverting the observed matrices (`eye = -R^T t`) at two instants 82
> seconds apart — show 20.123 from the cylinder trace, show 102.1 from a new probe —
> recovers the executable's own eye positions:
>
>     show  20.123   wave [ 290.44, 713.72, -3746.15]   dot [ -9.56, 713.72, -3746.15]
>     show 102.100   wave [ 241.67, 435.51, -3745.45]   dot [-58.33, 435.51, -3745.45]
>
> Fitted against the port's own terms:
>
>     y = sin(t*0.3)*600 + 860        matches to 0.002 at BOTH instants   CORRECT
>     target [0, 1100, 0]             eye-target normalises to the observed
>                                     back vector at both instants        CORRECT
>     x_wave = sin(t*0.4)*50 + ~241.5     (241.390 / 241.635)
>     x_dot  = x_wave - 300               (exactly 300.00 at both)
>     z      ~ -3745.8                    (spread 0.70 over 82 seconds)
>
> So `energiaWaveCamera`'s **`cameraChannel(CAMERA_X, ...)` and
> `cameraChannel(CAMERA_Z, ...) + 1800` terms are the defect**, and they are not
> subtly wrong: the port's x swings across 400 to -6300 while the executable's stays
> near 241, and the port's z is confined to [1270, 2200] while the executable's is
> about -3746. The `+300` is real but belongs to the WAVE pass only — the dot pass
> is the same camera minus 300 in x.
>
> **Do not read "constant" from two points.** The 0.245 spread in the x constant and
> 0.70 in z are consistent with a small slow term, and two instants cannot tell that
> from noise in the matrix inversion. Take a third and fourth instant before
> replacing the channels with literals; the probe is one apitrace run per instant and
> the inversion is free.
>
> Superseded, but kept because it is the measurement that started this: the
> translation comparison below.
>
> **The wave field's CAMERA is wrong, measured against the executable's own
> matrix.** apitrace at hold 87.1 (show 102.1) records four distinct modelview
> translations in the settled frame; two carry the large z of a distant camera, and
> they are the wave and dot fields:
>
>     original wave-field translation      0.00, -1083.16, -3619.84
>     port, as shipped (cameraStart 82)  1091.28,   -43.25, -5435.50   dist 2359.9
>     port, if cameraStart were 0        1092.06,   -48.70, -5838.18   dist 2680.2
>
> So it is not a `cameraStart` mistake — neither value comes close. Two structural
> tells: the original's x translation is **exactly 0** where the port's is ~1091, and
> the magnitudes differ, |eye| about **3778** for the original against **5543** for
> the port. The port's camera is both displaced sideways and too far out.
>
> That is a satisfying match for the ablation's time-dependence: `energiaWaveCamera`
> mixes two clocks — the `CAMERA_X`/`CAMERA_Z` channels are sampled at
> `seconds - cameraStart` while the `sin(seconds * 0.4)` and `sin(seconds * 0.3)`
> terms use ABSOLUTE seconds — so the error is small when the two agree near the
> window start and grows as they separate. Note the channel boundaries
> `[0, 6, 7, 12, 45, 46, 66]` are NOT the problem: local 20.1 sits well inside them,
> so nothing is clamping.
>
> **This is the most actionable defect on the page.** It has a measured target
> (reproduce translation `0, -1083.16, -3619.84` at show 102.1), a cheap oracle
> (one apitrace probe per instant), and it is worth up to +0.35 of r on its own.
> Get a second matrix at another instant before fitting, so the fix is constrained
> by two points rather than one.
>
> **WHERE THE CAMPAIGN ACTUALLY STANDS, scored without spending container time.**
> Re-rendering the port against the 45 cached original frames — which carry the
> corrected +15.000s bias — gives **median r 0.4358** across 45 instants. Written to
> `work/verify/inspect/CURRENT.md`, keyed by INSTANT rather than part, because only
> 6 of 46 instants have a single live layer and a per-part table would attribute
> error the full-frame comparison cannot separate. It is NOT a `wine-sweep` run and
> does not claim to be; the frames were already paid for.
>
>     baseline (2026-08-22, untrustworthy)   medianR 0.334, worst instant -0.36
>     now                                    median r 0.4358, worst instant -0.066
>     best instant                           0.8978 (show 88.867)
>
> The three landed port fixes are what moved it: `uColor` never uploaded for
> shim-bypassing callers (b3ab1e8), the cylinder built with its sibling's dimensions
> (4c48b87), and additive materials writing depth (ab56f6d). The baseline it is
> measured against was itself not trustworthy — 22 of 40 samples were order-
> dependent — so the honest claim is not "+0.10 of r" but "a number that now means
> something, where the old one did not".
>
> A full `wine-sweep` re-record remains outstanding and costs hours of container
> time, because the cache was relabelled to true instants and the sweep's own sample
> grid no longer hits it.
>
> **RESUME HERE.** The unread step is the one that populates the 0x40 VERTEX
> record's float `+0x18` from the resolved per-corner pointers — nothing read so far
> does that, and the vertex array is the UV-SPLIT render array (210 entries for 200
> positions, matching `texcoordCount`). Whatever builds it decides which corner's
> normal a split vertex inherits, and that is the last place the systematic can
> hide. Superseded: verify the port's face list IS the engine's: whether `.exp` face
> indices are used as-is or re-triangulated, and whether winding matches. That is
> local and free, and every normal rule tested so far inherits the answer.
> Superseded: read what happens AFTER the grouping — `0x41b300` onward — to
> see how a VERTEX record's single `+0x18` is chosen from the several groups a
> vertex can have. That choice is unmodelled by every rule above and is where the
> systematic most plausibly lives. Superseded: read FUN_0041adc0 closely
> enough to state the formula: which neighbours are summed, whether the stored
> vector is a normalised sum or a normalised difference, and what the `FSUB` path
> is for. The acceptance test is unchanged and sharp — exact on the far cap centre,
> 3.9 deg from `buildWonderVertexNormals` on every mid ring, 24.5 and 27.1 deg on
> the two end rings. Superseded: find energia's vertex-normal routine — the writer of `+0x18` on
> a 0x40-stride array, reached from the `PTR_FUN_00437994` vtable. Its acceptance
> test is already measured and sharp: exact on the far cap centre, exactly 3.9 deg
> from `buildWonderVertexNormals` on every mid ring, 24.5 and 27.1 deg on the two
> end rings. Generalising `SUNF_SCAN` off wonder's struct is the fallback and would
> pay for itself across future probes.
>
> Superseded: the direction has to be READ, not fitted. It is stored at `+0x18`
> of a 64-byte record, so find the seeding site: writers of the count at `+0x360`
> are `0x004174dc`, `0x00417fde`, `0x00418ef9`, `0x00418f65` and `0x0041a8c3`, and
> `FUN_00418e00` is a constructor that copies the count from a source object at
> `+0x24` rather than computing it, so the producer is upstream of that. Failing
> that, `SUNF_PEEK` can read the array out of the running engine. Then implement
> ENERGIA-SIDE, per `da5b958`.
>
> **The four-mode caveat on ab56f6d is CLOSED.** `FORMATS.md` records that energia's
> `FUN_00414f40` maps blend modes 0 to 3 as `SRC_ALPHA/ONE_MINUS_SRC_ALPHA`,
> `SRC_ALPHA/ONE`, `SRC_COLOR/ONE` and `ONE_MINUS_SRC_ALPHA/ONE`, while the shared
> `exp-renderer.js` implemented two and asserted 2 and 3 were dead — true of WONDER,
> whose format the comment was written against, and never true of the format. All
> four are now implemented, and `depthMask` keys on DESTINATION FACTOR ONE rather
> than on `blendMode !== 1`, since modes 1, 2 and 3 all accumulate and all three must
> leave depth alone.
>
> No material in either production uses 2 or 3 today, so this is verified to change
> nothing rather than measured to improve anything: energia 0 of 45 instants moved,
> wonder's sweep is identical at medianR 0.895 / medianRmse 26.09 with the same four
> issues. It stops the next scene that uses mode 2 or 3 from silently rendering as
> mode 0 with depth writes on.
>
> **The cylinder's deformed positions are VERIFIED, and the dimension change did not
> break the deform.** This stayed open because the `+opengl` recorder logs vertex
> POINTERS; apitrace serialises the values, so a probe at hold 5.123 — show 20.123,
> the instant already used for the draw-stream comparison — settles it. The settled
> frame carries the expected profile (1890, 9870, and fifteen 4680s) and the first
> triangle's three vertices match the port's deformed output EXACTLY:
>
>     v0    [-283.475, 0.000, 50.880]   dist 0.000
>     v21   [-283.228, 0.000, 53.584]   dist 0.000
>     v22   [-332.554, 19.442, 59.836]   dist 0.000
>
> `uniq` is 837 distinct positions against the port's 840 vertices, the difference
> being coincident cap-centre vertices. This mattered because 4c48b87 rebuilt the
> cylinder from 500/80/150/150 to 400/35/40/20 while the height-map amplitudes 223
> and 64 were read against the OLD radius, so the deform could have been silently
> wrong. It is not. Three vertices is a spot check, not a proof over all 840:
> `extract-prims.py` keeps only `first` and a `uniq` count.
>
> **REFINEMENT to the attribution below: the three `LINES:2499` blocks are more
> likely `FUN_004087a0` (mode 2) than `FUN_00408270`.** The two functions have the
> SAME shape — three `GL_LINES` passes at integer widths 1, 4, 12 — so block sizes
> alone cannot tell them apart, and I picked the wrong one. `compositor_mode_2` is
> live at show 63 and `FUN_004087a0` is its renderer, so three passes over one
> 2499-particle list is the straightforward reading. The distinguishing evidence, if
> it is ever needed: `FUN_00408270` sets ONE `glColor4f` for a whole pass, while
> `FUN_004087a0` sets one PER PARTICLE.
>
> Either way the `GL_LINE_WIDTH 12` explanation stands, because both leave width 12
> set after their third pass.
>
> **ANSWERED, and the clipping explanation was right.** Counted before the clipper:
> at show 63.1 the port's mode-2 simulation holds **2400 particles + 2 emitters =
> 2402 points**, against the original's **2499**. So the 537-quad figure was
> post-clipping and says nothing, exactly as suspected — the port is not missing
> half the effect.
>
> What is left is a **3.9% shortfall, 97 points**. Small, real, and not worth
> chasing ahead of anything else on this page; the likely causes are the emission
> phase (`0x407be0` starts from `previous + fmod(previous, interval)`, a documented
> irregularity) or the +12-calls-per-rendered-frame emitter quirk that the winebox
> notes already record for held instants. Recorded as a measured difference, not a
> defect.
>
> **The three `LINES:2499` blocks and the stray `GL_LINE_WIDTH 12`.** The widths are stored as INTEGERS on the stack and converted
> per pass:
>
>     MOV [ESP+0xc],  0x1      width 1
>     MOV [ESP+0x10], 0x4      width 4
>     MOV [ESP+0x14], 0xc      width 12
>     glColor4f(0x3f4ccccd, 0x3f000000, 0x3e4ccccd, 0x3d79db23) = 0.8, 0.5, 0.2, 0.061
>
> Three `glBegin(GL_LINES)` passes over the same linked list — `for (n =
> *(DAT_00556c4c + 0x28); n; n = *(n + 0x30))` — at widths 1, 4 and 12 in one dim
> orange. A thin bright core inside a wide dim halo, which is a glow drawn the way
> 2001 hardware allowed. The last pass leaves `glLineWidth(12)` set, which is why a
> later draw's state dump reports 12 with no width-setting call of its own.
>
> 2499 is odd, so GL discards the final vertex of each block; the list length is
> what it is and the engine does not round it.
>
>
> **WITHDRAWN: `compositor_mode_2` is NOT a defect, and the port was right all
> along.** Two commits claimed the engine draws mode 2 as lines while the port
> draws quads. The engine does draw lines — that part is correct — but the port
> converts them deliberately, and says so in a comment three lines below where I
> stopped reading:
>
>     // GL line widths above one are not portable in WebGL. Recreate the
>     // executable's three paired line passes as clipped screen-space quads.
>     for (const width of [1, 4, 12]) { ... }
>
> The port already had the widths 1, 4 and 12 — the ones I then went and "found" in
> `FUN_004087a0`'s setup block — already had the two colour branches, already had
> `LINE_ALPHA` = 0.161 matching the constant at `0x0043741c`, and already ran three
> passes. `minigl.js`'s `lineWidth()` clamps to `ALIASED_LINE_WIDTH_RANGE`, which is
> [1,1] on essentially every WebGL implementation, so drawing real wide lines is not
> available and the quad expansion is the correct adaptation rather than a
> substitution for one.
>
> What that leaves standing from those commits is only the READING of the engine:
> mode 2 is three additive `GL_LINES` passes at widths 1/4/12, `SRC_ALPHA/ONE`,
> depth test off, ONE `glVertex3fv` per particle so consecutive particles form the
> segments — which is why the block length 2499 is odd and GL discards the last
> vertex. Useful confirmation of the port; not a defect in it.
>
> **So there are TWO lines-vs-fills mismatches, not three**, and the third was me
> not reading the port before reading the binary.
>
> **THE SHOW ENDS BETWEEN 267.5 AND 270, MEASURED.** Four `frame-at.sh` probes,
> brightness of the settled frame:
>
>     show 261.6   mean 25.63   max 255    content
>     show 265.0   mean 38.90   max 255    content, BRIGHTER than 261.6
>     show 267.5   mean 25.93   max 255    content
>     show 270.0   mean  0.00   max   0    black
>     show 280.5   mean  0.00   max   0    black
>
> Max 0, not a dim frame — the output stops rather than fading, and 265 being
> brighter than 261.6 rules out a fade-out entirely. The MP3 is 261.459s, so the
> demo outlives its music by six to eight seconds and then stops.
>
> **The port is wrong for roughly twenty seconds of show.** `show-data.js` gates
> `late_effect_pair_410f90_410470` and `effect_40f570` to 233-290, and that 290 is a
> genuine rodata constant near `0x437608`, so the GATES match the binary. The exe
> nevertheless goes black around 268-270 for some other reason, and until that
> reason is found the port keeps drawing where a viewer would see nothing. The
> instrument shows it as r = 0 at show 280.5, which is a degenerate correlation
> against a constant frame rather than a fidelity score.
>
> Do not read this as "the 290 gate is wrong" — that was checked and it is not. The
> missing thing is a second end condition, and the mechanism is unidentified.
>
> Also standing: the per-part ranking is really a per-INSTANT ranking; the show ends
> near 261.5s while `show-data.js` gates two parts to 290 (a genuine rodata
> constant); the wine-frame cache is 45 frames, not 46.
>
> Successor to the parked
> `ENERGIA_IMPROVEMENT_PLAN.md`: incorporates its Phases 0–7, updates its
> stale findings (drift is one comment-only file; test 34 red again at HEAD;
> disasm settles gate semantics as exclusive-both-ends), and re-centers the
> campaign on the winebox oracle proven on wonder. Reviewed by Jasper; the
> instrument decision (wine-rendered frames carry the 0.9 claim) is his.

## Context

Energia (Sunflower, Assembly 2001, Win32/OpenGL/BASS) is the worst-scoring
production in the repo: its only sweep (2026-08-15, tag `unaligned`) reports
**medianR 0.1419** across 353 samples / 21 parts, all below 0.55. The port is
not the prime suspect — all 21 identified layers have executable-derived
implementations (`work/re/EFFECT_STATUS.md`), no row signed off. The
**instrument** is broken: the only reference is a 30fps YouTube capture with
`alignmentOffsetMs: null` (video alignment failed; the sweep ran unaligned, so
its numbers are not a fidelity claim).

Since `docs/ENERGIA_IMPROVEMENT_PLAN.md` was parked (2026-08-20), the winebox
(`tools/winebox/`) was proven end-to-end on wonder: run the original exe under
Wine/llvmpipe with a clock-stub DLL making show time an addressable input,
record its draw stream / apitrace vertex data / per-draw GL state / engine
memory, and diff against the port.

**User decision (2026-08-22): the r ≥ 0.9 claim is carried by wine-rendered
original frames** (glretrace snapshots — aligned by construction, no codec
loss). The audio-aligned capture is repaired too and reported alongside as the
real-hardware cross-check.

Facts verified during planning (not assumptions):
- Disasm at `0x40eb56–0x40eb74`: phase gates are **exclusive both ends**
  (`FCOMP`+`TEST AH,0x41/JNZ` lower, `TEST AH,0x05/JP` upper). So
  `show-data.js` (`inclusiveStart:false`) matches the binary; **test 34 in
  `shared/sunflower/test/runtime.test.mjs` is the wrong party** (red at HEAD).
- Vendored drift is down to ONE file, `web/js/shared/mesh-geometry.js`,
  comment-only — but `check:shared-runtime` exits 1, failing `verify:repo`.
- The capture-duration ledger closes exactly: 255.068s capture + 3.023s head
  + 3.368s missing tail = 261.459s MP3 → **fixed offset model, no rate map**.
  The 3.023s audio alignment in `work/reference/README.md` (r 0.985/0.988/
  0.947 at three windows) stands; the "NOT RESOLVED" note in prod.json was a
  *video*-based probe that fails wherever the picture doesn't match.
- Energia's clock is BASS + **QueryPerformanceCounter** (no BASS position
  query in the import list). `bassstub` today lacks a QPC hook AND the
  `BASS_Stop` export energia imports — the exe won't even load against it.
- `oracle-at.sh` is production-generic via prod.json `oracle` blocks (exit 77
  without one); only wonder has one. Energia needs a no-envelope variant:
  straight QPC hold on absolute show seconds.

## Phase 0 — Hygiene gates (small, blocks everything)

1. **Sync `mesh-geometry.js`**: `node tools/sync-shared-runtime.mjs`; confirm
   via `git diff` only comments changed in
   `productions/energia/web/js/shared/mesh-geometry.js`. Strike the TODO.md
   adjudication item (canonical wins, comment-only ⇒ no effect re-signoff
   needed — say so in the close-out).
2. **Settle 0x40eb50 semantics everywhere**: `show-data.js` and
   `work/tools/verify-browser.mjs` are already correct. Fix
   `shared/sunflower/test/runtime.test.mjs` test 34 to assert exclusive
   starts (`active(0)===[]`, openers at 0+ε, scene clips inclusive via the
   0x4031a0 manager), citing the disasm addresses; correct
   `work/re/TIMELINE.md`'s `44 <= t < 82` notation to `start < t < end`.
   Gates: `npm run test:shared` 63/63; `npm run verify:energia` 0.
3. **Port `?only=` isolation from wonder**: `productions/wonder/web/js/main.js:56-65`
   (parse), `:261-263` (filter), `:497-509` (`render({part,local,only})` with
   finally-restore) → `productions/energia/web/js/main.js` (`renderAt` filter
   ~:286, adapter `render` ~:304). Required by `record-minigl-draws.mjs
   --only` and per-part pixel work. Spot-check `?only=opening_logo_412750`.

## Phase 1 — Repair the cheap instrument (capture alignment + ceiling)

1. **Re-verify 3.023s from audio, don't re-derive**: ffmpeg both sides to
   mono 8kHz PCM (scratchpad), cross-correlate ~10s windows at capture 10/
   100/210s. Accept if argmax = 3.023 ± 0.02s at all three (also re-confirms
   fixed offset).
2. **Adopt with sign check**: main.js semantics are capture = show +
   offset/1000, so set `"alignmentOffsetMs": -3023` in prod.json (same sign
   convention serves `oracle-at.sh`). Verify empirically at a hard cut (show
   56.5 ↔ capture ~53.5) with `tools/inspect/frame.mjs` BEFORE sweeping.
   Update the prod.json capture note (audio alignment adopted; video-probe
   failure explained; duration ledger) and un-park
   `docs/ENERGIA_IMPROVEMENT_PLAN.md`.
3. **Coverage guard**: exclude samples past show 258.0 (capture ends 255.068
   + 3.023) from any claim; note the two double-counted interval pairs
   (`late_effect_pair_410f90_410470`/`effect_40f570`,
   `opening_dots_40c6f0`/`opening_logo_412750`).
4. **Re-baseline + ceiling**: `node tools/inspect/sweep.mjs energia --step=2
   --tag=aligned`, then `node tools/inspect/ceiling.mjs energia aligned`.
   Ceiling < 0.9 (expected) formally moves the 0.9 claim to the wine
   instrument — record the decision in the improvement-plan doc.

## Phase 2 — Winebox bring-up for energia

1. **Re-test the known fault first** (`illegal instruction at 7BC5C165` —
   plausibly stale; wonder worked after it): (a) `wine notepad` in
   `haujobb-winebox:latest`; (b) run `Energia_FIXED.exe` with `/demo` =
   `productions/energia/work/src` (**original distribution**: exe +
   `bass.dll` + `demo.dat` + MP3 — never `work/unpacked`), real bass.dll,
   `WINEDEBUG=+opengl`. Timebox ½ day.
2. **Upgrade `tools/winebox/bassstub/bassstub.c`** (only stub change):
   add `BASS_Stop` export; lift the QPC hold from
   `tools/winebox/fsoundstub/fsoundstub.c` — QueryPerformanceCounter/
   Frequency IAT patches with the **SUNF_QPC_HOLD two-phase latch** (keep env
   names identical so scripts don't fork per stub) — plus the
   SUNF_PEEK/SUNF_SCAN memory block. Confirm energia's import table once
   (winedump/objdump). Rebuild in the amd64 mingw container (DLL stays
   gitignored); update `BASS_STUB_NOTES.md`.
   **Mandatory hold-took check baked into the probe script**: frames 5+ must
   be stable AND differ from frame 0 (frame 0 is always the boundary frame).
3. **Oracle block + `oracle-at.sh` variant**: add to energia prod.json
   `"oracle": {"clock": "qpc-absolute", ...}`; in `oracle-at.sh`'s conversion
   block, `clock === 'qpc-absolute'` → HOLD = show seconds, no order. Keep
   contract: no block → 77, unknown production → 2, wonder path untouched.
   Parameterize `sunf-probe.sh` (STUB=BASS.DLL, ORDER optional) rather than
   duplicating it. Port side needs nothing beyond Phase 0.3.
   Acceptance: `oracle-at.sh energia <cap>` prints per-mesh comparisons at
   two probe times (one phase layer, one EXP scene); `oracle-at.sh wonder`
   still works.

## Phase 3 — glretrace pixel reference (the 0.9 instrument)

Sibling scored report, NOT a new sweep.mjs reference mode (keeps one time
base and one tag namespace per tool; no risk to the trusted capture pipeline).

New files (both REPORT-class, MODE/OBSERVABLE/UNITS headers, exit 0/1/2/77,
must pass `npm run lint:tools`):
- **`tools/winebox/frame-at.sh <production> <showSeconds> <out.png>`** —
  apitrace + QPC hold at showSeconds, `glretrace -s` snapshot of the
  **settled** held frame (reuse `exe-draw-state.sh`'s settled-frame
  selection; never frame 0). UNITS: show seconds, stated loudly.
- **`tools/inspect/wine-sweep.mjs <production> --tag=<x> [--parts=]
  [--samples-per-part=N]`** — per part, N sample times strictly inside
  (start, end) (exclusive starts!); original PNG via `frame-at.sh`, cached
  under `work/verify/inspect/wine-frames/` (each frame ≈ a container run —
  caching is not optional); port screenshot at same show time; score with
  `compare.mjs` corr/classify. Forces a `wine-` tag prefix, writes
  `run-wine-<tag>.json` with a `"reference": {"instrument":
  "glretrace-llvmpipe", ...}` field, refuses tags colliding with
  capture-based runs.
- Measure the llvmpipe-vs-WebGL rasterization ceiling once on a signed-off
  frame pair (expected ≳0.97) and record it in run notes.

Budget: 21 parts × 3 samples ≈ 63 container runs (batch/overnight); re-sweeps
after port fixes cost only the port side thanks to the cache.

## Phase 4 — Fidelity loop (worst part first)

Per part, ordered by `run-aligned.json` r ascending (skip ceiling-saturated):
1. **See it**: `?only=<part>` + `frame.mjs` at 2-3 times; log via `notes.mjs`.
2. **Name it from the draw stream, never from pixel r across overlapping
   clips**: `oracle-at.sh` counts/transforms (`compare-draws.mjs`) →
   apitrace positions (`extract-prims.py`) → per-draw state
   (`exe-draw-state.sh`: blend, color, texenv, matrices) → SUNF_PEEK/SCAN
   memory only if state dead-ends.
3. **Before declaring any residual "binary-exhausted", audit the minigl shim
   side** (standing rule): submission path, wrap state, matrix order,
   texture-env/combine fallthrough, mipmaps, effective UVs — the wonder #40
   audit checklist.
4. **Fix in port** → `verify:energia` + `test:shared` → `wine-sweep
   --parts=<part>` → full capture sweep with a fresh tag per milestone.

Expected bug classes: 4 EXP scenes = camera/material (state diff); level
deficit both signs (17 darker, 4 brighter) = blend/texenv/per-layer color —
both signs must be explained, not tuned; compositor modes 2/4 = draw-count/
point-size first; timing doubts → `phase.mjs` before touching renderers.

## Verification (end-state gates)

1. `npm run test:shared` → 63/63.
2. `npm run check:shared-runtime` → 0 (⇒ `verify:repo` green).
3. `npm run verify:energia` → 0.
4. `npm run lint:tools` → 0 (incl. the two new tools).
5. Wonder unaffected: `scripts/build-wonder.sh` → 0; `oracle-at.sh wonder`
   still works; a fresh wonder sweep tag reproduces medianR 0.7741 within
   `repeatability.mjs` noise.
6. Capture instrument: `run-aligned` baseline + milestone tags; ceiling
   recorded; final capture medianR reported against ceiling.
7. Wine instrument: `run-wine-final.json` with **medianR ≥ 0.9 and every
   part ≥ 0.9** (double-counted pairs noted).
8. The claim written down (improvement-plan doc + run notes): which
   instrument carries 0.9 and why, capture result + ceiling alongside.

## Risks / timeboxes

- **Winebox fault persists**: 1 day total. Ladder: notepad split → correct
  /demo mount → party-version exe → `WINEDEBUG=+seh` → wine point-release
  rebuild. If dead: campaign proceeds capture-only, 0.9 target re-scoped
  "ceiling permitting" — reported, not fudged.
- **Audio re-verify disagrees / shows drift**: only then build the linear
  map (new prod.json field + main.js:289-293 + oracle-at.sh). Not expected.
- **llvmpipe ceiling binds below 0.9 on correct parts**: report per-part
  scores against that measured ceiling, ceiling.mjs-style.
- **Show tail 258–290s**: wine instrument covers it; if the exe stops near
  261.5s that's a show-data end-time finding, not a port bug.

## Non-goals

Publishing (`status.web` stays engineering), `build-energia.sh`, energia.mp3
licensing, any change to sweep.mjs's capture pipeline or wonder tooling
beyond the additive oracle-at.sh variant.

## The mode-4 window: one confirmed defect, three dead hypotheses, and a bigger one underneath

Ablation is now a tool rather than a scratch script: `tools/inspect/ablate.mjs`
withholds one live layer at a time and re-scores against the cached original. It
reproduces the ad-hoc numbers exactly (+0.3807 / +0.1327 / +0.1550 / -0.0948), which
is the point of promoting it. It refuses to mint a missing original frame, because a
diagnostic that costs container minutes is one nobody re-runs.

`compositor_mode_4` is confirmed as the dominant layer at three of its four worst
instants. At show 136.367 the port scores **-0.0169 with it and 0.3638 without**: it
is not inaccurate, it is actively destroying the frame.

**The mesh is 15x too large at the start of the window and about right later.**
Counting the executable's own draws against the port's:

    show      local   original   port      note
    136.367     4.4      1,428   22,020    15x too much geometry
    146.600    14.6     17,352   14,748    port ~15% low
    153.500    21.5     17,220   16,440    port ~5% low

READ THE DRAW LIST CAREFULLY. Each frame issues 12 vertex-array draws, and I first
totalled all twelve. Nine of them are 1,188 vertices at EVERY instant — a fixed-size
object that is not the metaballs. The surface is the remaining three (three passes:
textured surface, black wireframe, 2.1x black shell), and its count is the number
above. Totalling all twelve inverts the finding into "the port draws 4x too little".

The pictures agree with the counts: at local 4.4 the original is ONE merged blob and
the port is a scattered ring of ~44; by local 7.7 the original has dispersed too.
The arithmetic closes it — N COINCIDENT particles put the isosurface at
d^2 = 1024(1 - 0.5/N), i.e. radius 31.8 whatever N is, which is ~462 triangles
against the 476 measured. So at local 4.4 the original's particles are all still in
essentially one place, and the port's have already flown apart.

**Three hypotheses, all killed by measurement rather than argument:**

  * *The simulation is seeded at 136, not at the 132 gate* (136 is where
    `scene6_scene` starts and `transition_wave_dot` ends, so it is a real boundary,
    and shifting to it lifts the mode-4 median from -0.0122 to +0.0329). REFUTED by
    capturing the original at show 134.000, inside the 132-136 gap where no frame
    had been cached: it is already drawing a metaball. The gain was coincidence and
    was not landed.
  * *`FIELD_RADIUS_SQUARED` is too small.* REFUTED: scanning 1024..6400 never brings
    local 4.4 below 14,964 against a target of 1,428, and the values that fit local
    14.6 (~2048) make local 21.5 worse.
  * *Particles are emitted with too much speed* (`newParticle` gives 50 units/s
    horizontally). REFUTED: speed 0 gives 5,820 at local 4.4, not 1,428, because
    particles born at different times fall to different heights and form a column
    rather than a point — and it collapses the steady state to 3,288 against 17,352.

**What is actually the biggest defect here is not mode 4 at all.** Mean luma at show
136.367:

    original                    23.9
    port, all layers             4.9
    port, mode_4 withheld        0.6      <- the background is effectively absent
      main_effect_410f90 alone   0.57     (r 0.31 — right structure, ~1/40 the light)
      scene6_scene alone         0.08

Both background layers draw the correct STRUCTURE and almost none of the light. That
is why ablation reads mode 4 as catastrophic: against a nearly black frame, adding
bright blobs in the wrong places anti-correlates. Correlation is invariant to an
affine level change, so the luma deficit costs little r directly and is invisible to
a median-r ranking — it has to be read off `meanOurs` vs `meanRef`. Fix the light
before spending more on the particle simulation.

**An open question that does NOT resurrect the withdrawn claim.** The control proved
the held-clock reference at 136.367 is REPEATABLE — frame 131 of a 401-frame run is
byte-identical to the settled frame of an 11-frame run. Repeatable is not the same as
CORRECT. A simulation that integrates per frame is frozen by a frozen clock, and a
frozen state is perfectly repeatable while not being the state that instant would
have during real playback. Nothing measured so far distinguishes those, and no single
simulation parameter reconciles 1,428 at local 4.4 with 17,352 at local 14.6. The
withdrawn claim was that the references are FRAME-COUNT dependent; that remains
refuted and this is a different question. Settling it needs original mesh counts at
more instants (each one container run), not more argument.

## The luma deficit is global, and one scored instant is past the end of the show

Scoring all 45 cached instants for `meanOurs / meanRef` as well as r — a column the
sweep already records and nothing ever ranked on — the port is too dark almost
everywhere, median ratio about **0.47**, and it is NOT a uniform gain error:

    show 136.367   0.205    show  33.783   0.319    show  88.867   0.763
    show 115.333   0.230    show 130.333   0.341    show  60.533   1.598
    show  41.917   0.223    show 127.000   0.363    show  69.100   1.907
                                                    show  77.667   3.476

The `compositor_mode_2` window (60-78) runs too BRIGHT while most of the rest runs
too dark, so this is at least two faults, not one global gain. **Pearson r is
invariant to an affine level change, so none of this is visible in a median-r
ranking** — it has to be read off the means, which is why it survived this long.

**The demo's picture ends between show 267.5 and 269.0, and the sweep scores an
instant past it.** Mean luma of the original:

    show 261.600   25.6
    show 265.000   38.9
    show 267.500   76.0   <- the finale: the SUNFLOWER logo over a fiery bloom
    show 269.000    0.0
    show 270.000    0.0
    show 280.500    0.0   <- scored, r 0.0000, IN the 45-instant median

It brightens into the ending and then stops; there is no fade. This is the executable
QUITTING, not an instrument failure, and the distinction was tested rather than
assumed: at hold 254 the runs at 269.0 and 270.0 have IDENTICAL fingerprints (frame 6
of 9, swap call 15487), and `SUNF_HOLD_FRAMES=60` fails with "only 9 frame(s)
recorded". Black frames cost ~1,700 GL calls each against ~120,000 for the finale, so
if the exe were still running it would have produced hundreds, not nine. Show 134
produces 115 frames under the same settings.

The binary's gate is not wrong: `effect_40f570` and `late_effect_pair_410f90_410470`
really are 233-290, the show just ends before the gate closes. `ENERGIA_SHOW_END = 290`
is referenced only by an assertion in `runtime.test.mjs` — nothing in the runtime uses
it, and the port renders mean luma **106.7 at show 270 and still rising**, so it has no
ending at all. The video capture cannot arbitrate: it is 255.068s long and stops at
show ~258.1, ten seconds before the finale.

`wine-sweep.mjs` now REPORTS a flat reference per sample and in `flatReferences`,
rather than folding a hard 0 into the median unannounced. It does not drop the sample.
Dropping would be the same mistake as the withdrawn `unmeasurableWindows`: a sweep that
quietly discards its own worst samples cannot be trusted, and the right call — whether
a part's window should extend past the end of the show — belongs to whoever quotes the
number. No threshold has been encoded, because the boundary is still only bracketed to
(267.5, 269.0].

Five container runs bought the frames 134.000, 265.000, 267.500, 269.000 and 270.000;
they are cached in `wine-frames/` so nobody pays for them twice.

## FOUND AND FIXED: the main layer never rotated between its six passes

**Median r 0.4568 -> 0.4827 over the same 45 instants**, median luma ratio 0.515 ->
0.576, better on 21 of 45 and every previously-negative instant now positive:

    show 130.333   0.0614 ->  0.3980        show 139.700  -0.0013 ->  0.2160
    show 115.333   0.0608 ->  0.3435        show 146.600  -0.0384 ->  0.1324
    show 136.367  -0.0169 ->  0.2438        show 224.500   0.3953 ->  0.5398

Four modest regressions (190.700 -0.039, 261.600 -0.027, 127.000 -0.019, 207.600
-0.003) against gains up to +0.34.

The hunt is worth recording because every cheap hypothesis was wrong. Recording the
port's draw stream against the executable's showed the two AGREE on everything the
usual suspects cover: 6 x `TRIANGLES` 900 then 9 x `elems` 1188, identical counts;
identical colours (orange 0.7411765/0.3137255/0.1137255 alpha 1, then five blacks at
alpha 0.51, then nine whites at alpha 0.37); identical blend modes; and
`glClear(GL_COLOR|GL_DEPTH)` with a black clear colour every frame, which kills the
accumulation-buffer theory outright.

The difference was a matrix op. The original rotates the whole fan BETWEEN passes:

      translate 0,-100,0 ; rotate 490.9212 (1,0,0)
      DRAW orange
      rotate 29.34416 (1,0,1)      <- once after every pass
      DRAW black 0.51              ... five times

The port issued no matrix change inside the loop, so all six passes landed on the
same pixels and the five blacks at alpha 0.51 multiplied the frame down to
0.49^5 = **2.8%** of its light. That is the whole "missing light": mean luma 0.57
against 23.9. The rotation is also the layer's SHAPE — six coincident copies instead
of a fan of ghosts — so the missing brightness and the missing form were one omission.

`FUN_00410f90` gives it exactly, and the constants were READ, not fitted:

    fVar5 = fsin((float10)(int)uVar9 * _DAT_00437238 + fVar10);
    glRotatef(fVar5 * _DAT_004374e0 + _DAT_00437770, 1.0, 0, 1.0);

`uVar9` is the triangle count the emit loop just walked (300). The three constants are
doubles in .rdata — **0.3** at 0x437238, **13.0** at 0x4374e0, **35.0** at 0x437770 —
so the angle lives in [22, 48], and all four measured angles do. `fVar10` is the same
`time * 0.12` phase the port's camera already computed: 0x437278 holds the float
**30.0** and the first rotation is `30 * phase`, which is the port's existing
`phase * 30`. So the fix introduced no new constant at all.

Verified against the executable's own `glRotatef` at four instants rather than fitted
to pixels: 23.009 / 29.344 / 44.123 / 47.992 at shows 130.333 / 136.367 / 146.600 /
153.500, reproduced to four decimals, and the re-recorded port stream now emits
`rot 29.344 1,0,1` between passes where the original emits 29.34416.

Dumping colours and matrices did NOT need a new container run: `apitrace dump` was run
against the traces already sitting in the scratchpad. Re-recording would have cost
five minutes each and changed nothing.

## Next lead: mode 2's brightness TRIPLES across its window and the original's does not

After the rotation fix the worst cluster is `compositor_mode_2` (56-82). Diffing the
draw streams there — the original's settled frame 38 of the cached `prims63` trace
against `record-minigl-draws` — the port emits a STRICT SUBSET and gets every shared
draw exactly right: 52 x ARRAY 240 white alpha 1, 10 x ARRAY 1188 white alpha 0.48
additive, 5 + 1 x TRIANGLES 900, 2 x ARRAY 540. Counts, colours and blends all match.

What the port never emits is LINES: the original draws 52 x 84, 10 x 420, 3 x 2499 and
2 x 184 of them. Those ARE the known streak pass, confirmed at a second instant rather
than assumed — consecutive vertex pairs are **exactly 500.00 apart**:

    (72.7015, -26.46119, 0)  ->  (-351.0796, 185.12, -160.1343)     |d| = 500.00
    (0, 0, 0)                ->  (-133.5203, -454.6054, -159.7067)  |d| = 500.00
    (77.36732, 0, 0)         ->  (-395.7239, -16.42537, -160.9812)  |d| = 500.00

which is `FUN_0041b490`'s near = position, far = position + 500 * unitDir. But their
colour at this instant is (0.9, 0.51, 0.2, **alpha 0**) under SRC_ALPHA/ONE, so they
contribute NOTHING here: implementing the streaks would not move show 63.100 at all,
and the instants where mode 2 is worst are ones where the port is too BRIGHT, not too
dark. **The streak pass is not the fix for this window.** Worth knowing before spending
more on the still-blocked `+0x18` direction problem.

The actual signature is this. The port's draw stream is structurally IDENTICAL at
63.100, 69.100 and 77.667 — same counts, same colours, same alphas, nothing varies —
while the two sides' brightness diverge:

    show      port mean   original mean   ratio
    63.100        33.2           32.8      1.01
    69.100        67.3           35.3      1.91
    77.667       104.8           30.1      3.48

The original holds roughly flat across its own window; the port TRIPLES. Since no draw
appears, disappears or changes colour, the growth is geometric — something the port
scales or advances over local time that the executable does not. That is a much more
specific question than "mode 2 is wrong", and it is answerable from a single new trace
in the window (there is none cached past 63.1; `prims63` is the only one).

## Critical files

- `productions/energia/web/js/main.js` — `?only=`, `render({only})`
- `productions/energia/prod.json` — `alignmentOffsetMs: -3023`, `oracle` block
- `tools/winebox/bassstub/bassstub.c` — BASS_Stop, QPC hold, peek block
- `tools/winebox/oracle-at.sh` — qpc-absolute variant
- `tools/winebox/frame-at.sh`, `tools/inspect/wine-sweep.mjs` — new
- `shared/sunflower/test/runtime.test.mjs` — test 34 rewrite
- `work/re/TIMELINE.md`, `TODO.md`, `docs/ENERGIA_IMPROVEMENT_PLAN.md` — docs
