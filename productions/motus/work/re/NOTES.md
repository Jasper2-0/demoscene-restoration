# MOTUS (SMFX) — reverse-engineering notes

## Where it stands (keep current)

- **Exact, gated — the whole show:** parts 0 TOS init, 1 lifeline, 2a title, 2b SMFX logo,
  3 VHS/diag, 4 be productive, 5a voxel, 5b plasma, 5c rotozoom, 6a checker, 6b deadlines,
  7 envmap, 8 greetings tunnel, 9a tape text, 9b tape lint, 10 lens, 11 tunnel, 12 polygons,
  13 outtro — frames 0..21748 (VBL 251..21999, the end of the oracle capture), every pixel but
  3 listed residuals of 2, 5 and 1 px (frame-residuals.json: diag 2694/2700/2710, UNKNOWN).
  46 gates (work/verify/gates.json). The port of out.tos is complete; what the release changed
  is in "The release is a later build of the same show" (its 804 differing code bytes: below).
- **Past the capture:** the outtro has no end (motus.s loops on the base write, the music
  loops its last 384 MYM frames, replayMymDumpLoop). The page plays the traced span — the
  music's 21,749 frames, i.e. to frame 21748 — and stops ("play again"). Show itself steps on
  without error (checked to frame 23,499), uncompared: UNKNOWN beyond VBL 22000.
- **Oracle data now runs to VBL 22000:** timeline (init_outtro at 16341; trace-timeline.sh
  breaks once on *_mainloop labels now) and the music trace (21749 frames) re-recorded.
- **Bus bits are not stable across Hatari runs.** The unused bits of a palette read differed
  between two traced runs of the same VBL ($eee vs $6ee for $666), so PALETTE_READS (taken from
  one trace run) may not be what the AVI run read. So far every visible outcome matched; where
  a read decides something visible (a cmp, a sub.w bgt at the end of a fade) treat the frame
  gate as the judge and record a residual if they disagree.
 Port precalc_voxel with it: it ran
  in after_flower's main loop (first pass, VBL 3851) and is not ported yet (part 4's frames do
  not show its memory). Per part: video trace (trace-video.sh) -> port -> frames ->
  extract-palette-timing.mjs for the range -> frames again.
- **Sync byte after the MYM dumps:** only envmap.s and vtunnel.s read musicPlayer+$b8 from
  here on. dumpMymFrames runs the tune in the main line (3072 ticks in a few frames), so the
  "tune's last write per frame" model is wrong in those frames: check before porting envmap.
- **Pacing class per part:** 0-2b handler-driven; their main loops' ends are taken from the
  timeline. 3: handler-driven; init_sineflower runs once in the main loop (port: atomically at
  its first pass; its tables are used ~280 VBLs later and match RAM at VBL 2700).
- **Progress page:** https://claude.ai/artifact/Bi7bLf5V66TGBSeMLhEXjK (rows per part).

## Triage

(Read every .nfo/.txt first — see METHOD.md §1. Unlike every production before it, the
authors' source is public: the first question is whether it builds to the shipped binary.)

### First pass (2026-11-29)

- **Release** (motus.zip): MOTUS.TOS (437,600 bytes), MOTUS.SND (28,206), screen.png,
  README.TXT. The README: "a demo for atari st/2mb by [S]pkr [M]odmate [5]o5 [X]ia", first
  presented at Sommarhack 2019, released 2019/07/08. Pouët also links a "final version (1mb)"
  floppy image, motus1mb.msa (pinned as the second original).
- **Source** (github spkrsmfx/motuspublic @ e99f4e2): Devpac-style 68000 assembly
  (`section TEXT/DATA/BSS`, include/incbin, `opt o+`), one top-level file motus.s that
  includes every part, packed data (*.crk, unpacked by lib/cranker.s), the music as a YM
  register dump (msx/MOTUS.SND, lib/mymdump.s, msx/MYM_REPL.BIN), and a prebuilt out.tos.
- **The prebuilt binaries are not the release.** out.tos (808,653) and its MOTUS.SND
  (112,518) differ from the release's MOTUS.TOS (437,600) and MOTUS.SND (28,206). So
  whether this source builds the RELEASED binary, and with which settings (motus.s has
  build switches: SHOW_CPU, USE_MYM_DUMP, USE_SNDH, DO_PART_2, the CHECK_VBL_* set), is
  the first question. out.tos is probably a debug or uncompressed build.
- **Show outline** (motus.s's own comment): TOS init, lifeline, MOTUS/SMFX name, VHS/diag
  sineflower, "be productive", three C2P parts (voxel, plasma, rotozoom, 2 VBL each),
  checker, zoomer, SMFX logo, envmap, greetings tunnel, tapetext, tapelint, lens, tunnel,
  polygon, outtro. Each part's length is an `*_EFFECT_FRAMES` constant in VBLs (50 Hz),
  so the timeline is in the source, not in a log.
- **Tooling:** tools/atari-box/Dockerfile (vasm 2.0f, Hatari 2.4.1, EmuTOS 1.4), written,
  not yet built.

## The source builds the published binary, exactly (2026-11-29)

vasm **1.8f** (tag release-v1.8f, 2019-07-04, four days before the release) with
`-Ftos -opt-speed -opt-lsl`, on the untouched source at e99f4e2, assembles motus.s to a file
byte-identical to the out.tos committed beside it: 808,653 bytes, symbol table included.
Gate: work/verify/source-build.mjs (sabotage: drop -opt-lsl). What does NOT match, and why:
- vasm 2.0f, `-devpac`: rejects `jmp 2(pc,d3)` (Devpac mode implies -nodpc). It also fails
  on `dc.w $` (lifeline.s:276, a hex prefix with no digits), which 1.8f reads as 0.
- vasm 2.0f, native: 2 bytes short (move.l #$34,d6 becomes moveq; the authors' build kept
  the long form inside horsplit.s's `opt o-` region). With -no-opt: 1.8 KB too long, and
  -no-opt overrides the source's own `opt` lines.
- vasm 1.8f, native, no -opt-lsl: 4 bytes short (lsl.w #2,d0 instead of the two add.w d0,d0
  the authors' build has, in the MYM dump code, data section).
So the source is the source of out.tos.

## The release is a later build of the same show (2026-11-29)

MOTUS.TOS is packed with UPX 3.95 (work/unpack.mjs unpacks it: rel/motus.unpacked.tos).
Against out.tos: same text size (90,546) with 804 bytes differing, data 687,478 vs 655,320,
same BSS, different relocations, and the music in a separate MOTUS.SND (28,206 bytes)
instead of incbin'd msx/MOTUS.SND (112,518). Run in Hatari (work/oracle/record.sh) the two
show the same parts with the same content (spot checks: flower, voxel, rotozoom, face, the
outro polygons), but the release runs 220–340 frames later and the lag drifts (its loading
and depacking happen at different points), so frames rarely coincide exactly.

**Decision:** port the source (the spec), verify against Hatari running out.tos (exactly
what the source says, deterministic), and treat the release as the same show with its own
load delays.

**What the release changed (2026-11-30, work/tools/release-diff.mjs, REPORT):** addresses and
one inserted block — no code. TEXT: all 804 differing bytes lie in 329 relocated longs into
DATA/BSS (322 moved by 32,158, the DATA growth; 6 by 22, 1 by 2); not one opcode, immediate or
displacement outside a relocation differs. DATA: every label range of out.tos is in the release
unchanged (relocations masked) at shift 0, 22, 30 or 32,158, except 13 chunks of outtro code
whose differences are encodings: PC-relative lea d16(pc) / bsr.w became lea abs.l / jsr abs.l
(2 bytes longer each, hence the 22 and 30), because the release inserted 32,128 bytes between
endHeartPalette and creditsPointer — a 16-colour palette twice, in STE 4-bit form ($c00, $e21, $fff), then
mostly zeros — which pushed those targets out of PC-relative range. No relocated pointer
reaches that block, and no plausible PC-relative operand does: its use is UNKNOWN (unreferenced
as far as the binary shows). So the port of out.tos is the release's show too, but for the
load timing and the music file.

## The oracle (work/oracle/record.sh)

Hatari 2.4.1 in the atari-box image: ST, 2 MiB, EmuTOS 1.4, GEMDOS HD C: with --auto,
borders on, one PNG frame per VBL in an AVI (832x552 = the 416x276 overscan area doubled).
Deterministic. ~75 VBL/s at 2.5 cores, so the whole show (16,000 VBLs) records in 3.5 min.
- **Palette mapping:** every RGB channel in the recording is one of 0, 34, …, 238, i.e.
  Hatari's 8-bit value = 34 × the 3-bit ST value. So recorded frames convert back to ST
  palette values exactly, and the port can be compared exactly in palette space.
- Show frame 0 sits at an offset into the AVI (EmuTOS boot, ~250 VBLs). Find it from the
  frames, not by guessing.

## Show structure (motus.s)

Parts run in order, each for `*_EFFECT_FRAMES` VBLs (effect_vbl_counter). The VBL handler
($70) plays the music (MYM player, then from part 2 a pre-dumped register stream:
lib/mymdump.s) and sets Timer B for mid-screen palette changes (timer_b_open_curtain_stable,
line 188). Heavy parts render one effect frame per 2 or 3 VBLs by design (CHECK_VBL_* guards
them). So the port's clock is the VBL count, and every frame is a function of it.

Next: the port's framework (a VBL-driven sequencer; an ST display model with a planar
screen, a 16-entry 9-bit palette with per-scanline changes, and the 416x276 border area;
the YM2149 and the MYM data), then the parts in show order, each gated against the
oracle's frames in palette space.

## The music (2026-11-29)

MOTUS.SND is an SNDH exported from **maxYMiser** (Gareth Morris), "Motus draft", TC50: a closed
replayer. The port does not re-implement it. work/oracle/trace-music.sh traces every YM2149
register write the original makes (Hatari `psg_write`, with the video cycle of each) and
work/tools/extract-music.mjs turns that into web/assets/music.bin.z: 15,749 show frames,
274,432 timed writes, ~1 MB. Mostly 13 writes at the top of each frame (lines 0..31), plus
~3 writes per frame to volumes 8 and 10 spread down the frame (maxYMiser's timer-driven SID
effect). Frame lengths are recorded (160,256 cycles almost everywhere). web/js/ym2149.js
plays it through a YM2149 model (tone/noise/32-step envelope, the YM DAC levels, linear
mix). Gate music-vs-oracle: loudness envelope vs Hatari's own audio, **0.9387 over the whole
show, best lag 0 ms in every 20 s segment**; weakest segment 0.72 (dense three-voice
passages: the ST mixes non-linearly, Hatari with a measured table; porting that table is
the next step for the sound).

**The sync byte.** maxYMiser writes a "sync code" at SNDH+$b8 ($2d0f0); the parts read it in
their VBL handlers to trigger visual events, and clear it themselves. A per-VBL snapshot
hides a set and clear in the same handler, so the trace logs every CHANGE with its VBL,
cycle and writing PC: 153 writes, 77 by the tune (PC inside the player), 76 by the demo.
The port acts on the tune's; the demo's are kept to check the port's own clears against.

## The display (2026-11-29)

Hatari with borders shows 416x276. The normal screen is x 48..367, y 29..228; hardware line
L is row L - 34; with top and bottom open the bitmap runs rows 0..273 (lines 34..308);
display enable is cycles 57..377 of a 512-cycle line. Palette: 3 bits per channel, Hatari's
RGB = 34 x value (exact), and a write of $fff reads back $777. Timer B colour writes land at
cycle ~500 of the line, past the visible right border, so they take effect from the next
row. The video base written in a VBL handler is used from the next frame.

**The oracle needs --frameskips 0.** With --fast-forward Hatari renders only every 6th VBL
and the AVI repeats each rendered frame six times. With frameskips 0 the AVI's frame index
equals the Hatari VBL exactly (offset 0, found by searching -4..4).

**TOS's cursor.** The screen TOS hands over has its text cursor, an 8x8 block in colour 15,
at the top left (visible from VBL 249, before the demo runs). The first part fades exactly
that block ("the fade for the tos pointer"), so the port's starting screen carries it.

## Part 0, TOS INIT: exact (2026-11-29)

web/js/parts/tos-start.js. Gate frames-tos-start: **frames 0..527 (VBL 251..778), every
pixel identical to the original** (sabotage: one fade colour changed, fails). Things the
port had to get right, each found by a differing frame:
- the music VBL first runs at VBL 254 (the SNDH init takes three frames), so the first beat
  (the tune's sync write at 254) is seen by the part's own handler from 255;
- init_tos_start's main-line wait on .cont installs .wvbl2 right after the fade's last VBL;
- generateRasterList's fill covers entries 2..273 only, and at full height its pre-decrement
  runs one word past the list onto wobbleOff (declared just before it), which then resets to
  2 every frame — the source's own overrun, mirrored.

## Framework (2026-11-30)

- **Facts from the binary.** work/tools/extract-data.mjs cuts every table, palette and packed
  picture a part reads out of out.tos by label (vasm listing; labels in data-labels.json; gate
  data-extract). work/tools/extract-speedcode.mjs decodes long unrolled routines (doLifeLine,
  buzz) into move lists (gate speedcode-extract). The decode found doLifeLine reads 774 bytes
  from a 772-byte buffer: its last word is the first word of the next buffer (top0), which the
  port reproduces because it keeps the original's flat memory (2 MiB, screens at $d0000/$e0000
  as traced, buffers above at their computed offsets).
- **Sequencer.** show.js runs motus.s as a generator (`yield` = wait for a VBL). Each label the
  original reached (timeline-data.js) is asserted when the port reaches it (`reach`), so a
  miscounted loop fails loudly. CPU spans (depacking, clearMem) are waited out to the observed
  VBL. Per VBL: handler, main line, then the picture.
- **Main loops that end by observation.** clearMem (resetVBL) takes ~1.25 frames, so a part
  whose next init is at VBL v (cycle ~55k) exited its loop at v - 2. Getting lifeline's exit one
  frame late passed every lifeline frame (the transition is black) and broke the title: one
  extra screen swap left copyMotus drawing into the displayed screen.

## Mid-line palette writes (2026-11-30)

display.js composes each frame from timestamped palette writes. Hatari's trace stamps a write
with (line, cycle); it shows from capture pixel x = cycle - 32 (CYCLE_TO_X). Measured on the
title (frame 1530, work/tools/frame-diff.mjs --x=K): K = 8..56 gives 1548..109 differing pixels
with zero at 31..34 only; 32 is taken. Later parts with finer mid-line timing may pin it.

## Parts 1, 2a, 2b: exact (2026-11-30)

Gates frames-lifeline (528-1518), frames-title (1519-1704), frames-smfx-logo (1705-1948): every
pixel identical. Notes:
- lifeline: routines disabled by writing rts over themselves are flags; drawTimes2 modifies its
  own immediate (`subq.w #5,.herpmod+2`); divs overflow semantics kept.
- title: init_title's copyMotus ends with motuspal written mid-line (line 220, cycles 284+4i,
  traced); timer_b_top_cinema's 100 lines of mid-line writes use the traced cycles (the code is
  nop-padded after a hardsync, so they are fixed). title_mainloop does not clear $466 before its
  first wait, so the VBL of its entry frame counts.
- smfx: drawM is shared with horsplit (copyM calls it; init_smfx_motus writes a nop back over
  its rts). generateRasterList2's `.waiter` is a dc.l decremented with subq.w: only its high
  word (0) counts.

## Part 3, VHS / DIAG (2026-11-30)

web/js/parts/diagvhs.js. Gate frames-diagvhs (1949..3567): identical but for 3 listed frames.
- **Its tables are the original's, byte for byte** (gate mem-diag-tables, RAM dump at VBL 2700:
  log/exp at $f0000 and $3000..$b000, the 435 KB rotation table, sine copies, block animation,
  raster lists). calcRotMatrix multiplies by sinB (d3) and sinC (d5) it never sets: d3 is what
  copySines' last movem loaded (the long at +4076 of the y table), then vertices_xoff; d5 is
  init_log's last pointer. The dump confirms both.
- **Reads past tables.** _sintable512 is read 128 words past its end (cos of the last steps);
  rainColors 30 words past, into moveUp's code — which by then starts with the rts moveUp wrote
  over itself, and holds an absolute address TOS relocated. extract-data.mjs now applies the
  relocation table (load base $e81c), and the port writes the rts into its copy.
- **CPU time on screen (palette-timing.js).** A VBL handler's palette writes land "before the
  frame" only if it gets there first: with poetry being drawn, cycleDotColors' writes landed at
  line 88. Timer B writes come a few pixels late when the interrupted instruction is long. Both
  are OBSERVED: work/tools/extract-palette-timing.mjs aligns every palette write the port makes
  with the trace's (478,082 in this part, per register in order; count or value mismatches
  fail) and keeps the 888 whose visible place differs. Reading a palette register returns the
  bus's bits in the unused positions ($119 for $111); diag_vbl's `cmp.w #$111,$ffff8244` depends
  on them, so the reads are data too (289).
- **CYCLE_TO_X is 35** (not 32): the title allowed 31..35, the timer jitter in this part needs 35.
- **Hatari trace:** a write early in a line is stamped `nHBL` = the previous line; the line
  written is `video_hbl_w`.
- **Residuals (UNKNOWN):** frames 2694, 2700, 2710 — cycleDotColors' movem writes show 6..12 px
  earlier than the mapping puts them, in 3 of ~250 frames with such writes.

## Part 4, BE PRODUCTIVE (2026-11-30)

web/js/parts/after-flower.js. Gate frames-after-flower (3568..3973): every pixel identical.
- init_after_flower's doMymStuff takes 27 frames (sineflower_vbl keeps running); the handler is
  installed in frame 3846 (trace-pc.sh flowerinit).
- The triangles: the sub-pixel line drawer is generated code entered at the first pixel with an
  rts over the block after the last; the port runs those per-pixel steps (toggle, slope add,
  fraction carry) over the same range. divu overflow semantics kept.
- copyProductiveScroll1plan fades colour 1 with `sub.w #$111,$ffff8242` — a read-modify-write
  whose read carries the bus's bits ($fff for $777) — and reads it back into haxLoc, a row of
  the colour table used next. Both reads are in the palette-timing data.
- BE_PRODUCTIVE_FADE_SPEED: the demo build takes motus.s's (8); after_flower.s's own (1) is
  for its standalone build. The palette-timing alignment caught this (write counts differed).
- The colours written when allColsOn is set are decimal in the source (223, 445, 667).

## Part 5a, C2P VOXEL (2026-11-30)

web/js/parts/voxel.js. Gate frames-voxel (3974..4789): every pixel identical.
- precalc_voxel runs in after_flower's main loop at VBL 3851 (42 frames), dumpMymFrames until
  4148, then scrumbMem (the underline image below row 200) — after part 4's bars, which reach
  row 201 (trace-pc.sh scrumb). init_after_flower sets the screen pointers at 3819; part 3's
  handler keeps swapping them until 3846.
- Main-loop pacing as above (voxelpace/voxelbase). The handler interrupts doVoxel itself, so
  doVertStripes2 (vertWaiter) runs after it; with it before, the panel lamels started a frame
  early.
- Generated code: left0/4/8/12, drawSky and the vertical static code as op lists with byte
  sizes; `jmp 2(pc,dN)` skips must land on an op (checked); adjustOffsets' rts into the
  vertical code is a byte offset (344 apart: always on an op boundary).
- planarToChunky does not clear d4 between pixels: each height byte keeps 2 bits of the pixel
  before; d4 enters as genVerticalStaticCode left it (86*320). divTable is at absolute $2000.
- Main-line palette writes (the fade's sub.w during init_voxel) are now placed like every other
  write: applied at once for the main line's own reads, drawn after the frame unless the
  palette-timing data places them.

## Part 5b, C2P PLASMA (2026-11-30)

web/js/parts/plasma.js. Gate frames-plasma (4790..5686): identical but for frames 5127, 5129.
- init_plasma runs 35 frames (the voxel handler keeps running); plasma_vbl first at 5077.
- Pacing is per iteration (pacing-data.js, extract-pacing.mjs): every iteration starts on an
  even VBL; the base write lands 0 (first 36), 1 (391) or 2 (3) VBLs later. The handler
  interrupts the c2p routine itself: the port runs the c2p, the handler(s), then the rest — for
  the bars, the bars' movement (which arms the flash) is the rest.
- The voxel's still iterations fit in one frame (moveStillBuffer and init_plasma both in 5041).
- Residuals 5127/5129: a 2-frame iteration's successor draws into the screen still on display;
  the race with the beam is CPU time per row (next: trace-pc on the generated rows).

## Part 5c, C2P ROTOZOOM (2026-11-30)

web/js/parts/rotozoom.js. Gate frames-rotozoom (5687..6633): identical.
- c2protoz.s as the demo assembles it: STANDALONE = 1 (plasma's saved bars at screen1+32000 as
  the source, flash3pal, the stable curtain of motus.s); motus.s's ROTO_* constants (effect 899,
  panel in 60, out 755, underline 670).
- The c2p is self-modifying: do0/4/8/12 and the generated rotosmc write a texel row's offsets
  into a c2p loop's displacements and fixRotoSMC plants a jmp; the port keeps the offsets as an
  array and runs the loop each variant assembles to (pre-parts of 4/8/12/16 px, masks).
- Pacing per iteration (pacing-data.js; 68 bars iterations, 382 full) plus marks: the cycle
  moveRotoBars ran (the bars' timers read moveBarsPalOff mid-frame, and its rotozpal read sees
  the registers as the timers left them by that line — palette reads are now checked on their
  colour bits, only the bus's bits are data), and drawPictureRoto's entry (it writes the
  displayed screen while the beam is on it; per-byte times from 68000 timings, HYPOTHESIS on
  divs/wait states, gated by the frames).
- Beam races (show.js raceBegin/raceEnd): a byte the main line writes into the displayed screen
  after the oracle converted that line shows old. Hatari converts line y at about cycle
  63*512 + 544 + 512y (every cut-off 528..560 fits all frames 4790..6633; 520/600 leave pixels).
  The c2p row starts come from trace-pc (race-data.js, extract-race.mjs): this fixed plasma 5127
  /5129 and rotozoom 5877, which had been 13,000..26,000-px UNKNOWN residuals. Plasma rows take
  24 x 108 + 24 cycles, but a raster interrupt adds ~1168 between rows 5 and 6 — interpolating
  over a 32-row call was wrong by ~700 cycles.

## Part 6a, CHECKER (2026-11-30)

web/js/parts/checker.js (+ deadlines.js for the zoom). Gates frames-checker (6634..7986, from the
rotozoom's hand-off), palette-timing-checker, mem-checker (VBL 6950: tables, depacked code,
drawListPointers, both screens — 287,082 bytes as the original).
- Everything is drawn in checker_vbl into the screen it just made the next one; all on memory as
  the original: run lists in the structs at $2000 + 64*mask, drawListPointers, the unique lines
  built by the depacked draw code's jump table (parsed from its bytes: `lea $50(An),An` per
  inverted source — a5 too, which the source under IFNE PACKEDSTUFF never shows), column fills.
- The tree code at $3000 is implemented as what it computes (merge the six layers' stripe edges,
  ties flip together, the lowest register marks); the RAM dump and every frame agree.
- PACKEDSTUFF = 0: the code that runs is depacked from treecode.crk / drawcode.crk; the draw code
  starts with `movea.l ppiss,a0; jsr (a0)` (preparePointers a second time — it toggles
  checkerMask back). dump-mem.sh DISASM= gives the running code.
- The hand-off (VBL 6885..6902): precalcChecker in the rotozoom's main line, its steps at their
  traced VBLs (genXposList and generateColors write screen1/2 + $8000, which the rotozoom's open
  bottom border shows — raced); clearMem racing the beam in 6900; effect_vbl_counter is set
  before init_checker and counted once more by rotozoom_vbl.
- Data API: Data.words(name) starts at the label; a `pre` range is reached with a negative
  `from` (colors2 read 512 bytes back: the first try indexed it as if the array began there).
- Deadlines' zoom precalc (precalcAnim in checker_mainloop) is a self-modifying scaler whose 288
  displacement words persist between calls; the port keeps them.

## Part 6b, DEADLINES (2026-11-30)

web/js/parts/deadlines.js. Gates frames-deadlines (7987..8257), palette-timing-deadlines:
identical on the first run.
- Three handlers, each installing the next (trace-pc deadlinesin): deadlines_vbl from 8239 (the
  zoom's last frames, myFadeStuff's fade to white, which also patches two curtain colours),
  smfx_crushes_deadlines_vbl from 8300 (crunch squeezes DEADLINES, doSMFX slides the SMFX halves
  in along deadlinespath; raster chain with start/end lines it recomputes), omg_deadlines_vbl from
  8391 (doOMG grows the OMG picture out of the middle; copySMFX2 pushes the halves apart).
- omg_deadlines_vbl busy-waits for its first timer (tbdone): its drawing starts after line ~1,
  into the screen it has just made the next one — no race.
- envmap_go is -1 as assembled: precalc_envmap starts in the first pass of the deadlines' main
  loop, not at the crush; the OMG picture it depacks (screen1 + $8000) is what doOMG copies.

## Part 7, ENVMAP (2026-11-30)

web/js/parts/envmap.js. Precalc (in the deadlines' main loop) matches the original byte for
byte at VBL 8450 (dump envmap8450): the generated c2p, the four 1px tables, the div table (with
genMaskLeftRight's masks over its negative half), the pivot table, the 256 x 256 texture.
- initDivTable_em divides by zero (column 0): no vector is set, so EmuTOS's handler returns and
  the destination is left as it was — the port does the same and the table matches.
- planarToChunky_text_envmap's second pass (rows 0..55) jumps back to `.height`, past the
  `add.w #16,a0`: those rows come from x 0. Its first clear is 4096/4/4/4/4 = 16 x 64 longs.
- The object, textMap's displacements and the projected points live in memory at their run-time
  addresses (DATA_ADDR). A dump taken while the 2-frame render is in progress (envmap8530) is not
  comparable — the port renders a pass at once; dump at a VBL where the main line waits
  (envmap8513 matches: object, canvas, both screens).
- Gates frames-envmap (8258..9719, all identical), palette-timing-envmap, mem-envmap-precalc.
- Pacing (extract-pacing.mjs, envmap): the base write 2 VBLs after the pass began, twice 3; the
  render's end (.kk, which is also the wait loop's head: first hit) 1..2 VBLs after. The pass's
  c2p goes into the screen still on display in the frame the pass began; it ends the render, a
  frame or more later, so the port runs it after that frame — before this, 499 frames showed the
  next pass's object a frame early (2..88 px each).
- The rotation speed takes the tune's sync byte (+54 per sync, decaying to 15); envmap_out_vbl
  starts each band's fade on the next sync, in outPalList's order.

## Part 8, GREETINGS TUNNEL (2026-11-30)

web/js/parts/greetings.js. Gates frames-greetings (9720..10930), palette-timing-greetings:
identical on the first run.
- 13 pre-rendered frames (vtunnelnew4.crk, depacked 9971..10023 while the intro shows screen1)
  shown one per VBL through the base register at 256-byte granularity (lsr.w #8 / move.l).
- The colour bars are lists of pointers into colour tables (highTonesList, stepPalList, the
  offThings table) — the whole block greetings_vbl..greetingsPointer is copied to memory at its
  run-time address and the routines work on it there. The tune's sync byte drives them: $ff the
  drum fade, $dd/$de a high tone into the next free slot (an unmatched colour takes the next
  slot: `.next6: jmp .next`), $f0 the arpeggio fade and the greetings.
- The timer chain per frame (timer_b_list, 13 entries; frames 1-6 and 10-13 share code since
  T_DBUG = 1 leaves their labels empty) reads vt_color1..4_new as each timer fires; frame 8's
  first timer also moves barsColorListOff.
- The greetings blocks are drawn by depacked code (blockCode2.crk): it uses nine instruction
  forms; greetings.js runs exactly those off the bytes and refuses anything else.
- The greetings are depacked over vtunnelcrk itself (greetingsPointer), once the tunnel is out.

## Part 9a, TAPE TEXT (2026-11-30)

web/js/parts/tapetext.js; the mapper is shared with envmap (mapper.js: tapetext's SMC loop is
entered two iterations earlier, so its myTable2 gets |width|+2 displacements; no yTop/yBot).
Gates frames-tapetext (10931..11094: the greetings' end, the white resetVBL, the tape),
palette-timing-tape.
- resetVBL is now the macro's whole handler (show.js): the stable curtain, doBlack's black or
  white palette (white: colour 0 black, the curtain $777); resetVBLYM leaves the base to main.
- Its precalcLocal runs in the greetings' main loop (10031..10084). Its c2p reads canvas words
  as addresses into tables at $606 in low memory (generateOptimizedTabs).
- 80 passes in 120 VBLs; each pass's start and base write are traced (pacing-data.js tapetext,
  the write at its instruction, $898d4: copyLines alone is ~38,000 cycles, so its entry put some
  writes a frame early). Like the envmap's, a pass's c2p/copyLines land after the frame it began.

## Part 9b, TAPE LINT (2026-11-30)

web/js/parts/tapelint.js. Gate frames-tapelint (11095..11843: the lint, the tape moving out, the
resetVBLYM into the lens with clearMem racing the beam).
- The Bellman line drawer's unrolled step lists are run as what each step does (DDA with a
  16-bit accumulator, slope from lineDivTable — in memory with the two pointers after it, since
  a line longer than 7 indexes past the 8 x 8 table).
- The first pass of the main loop draws two frames of lines, a call per frame (11388..11391),
  into screens while they are on display; each pixel write's time is interpolated over the
  call by its order (HYPOTHESIS: constant cost per pixel) — every frame identical.
- copyTape, in the init, writes the base and both screens from the main line (raced, 68000
  timings). preshiftTape (tapetext.s's) runs in the main line at 11847 after the music's dump;
  the move-out uses its 16 shifted copies — without it every move-out frame differed.
- tapeline2_vbl decides the lower-border opening after its own .holdit update.

## Part 10, LENS (2026-11-30)

web/js/parts/lens.js. Gates frames-lens (11844..12573), palette-timing-lens.
- The generated unrolled c2p (genUnrolledCode1/2) runs as row tables (8 short + 46 + 7 short
  rows; code 1 or 2 by chunkyMapOffset > 16); the flare's 16 depacked compiled sprites run
  through a decoder of their instruction forms (and.l / or.w / movem / move (a2)+ / lea / rts).
- generateChunkyFromPic_new's first pixel inherits makeTab33's d4 ($0202); shift15's roxr carry
  runs through planes, rows and copies; initEyeGenRight's 11-row copy reads into maskRight.
- The lens starts at 12264, not when the scroll-in ends: the precalc runs that long. The lens
  handler's last `move.w #0,$ffff8240` comes after the curtain timer (the render runs past line
  64): a timed write. lensFadeActive is set in 12760, before the loop's wait_for_vbl.
- scrubMem (herp equ 1500) clears 600,000 bytes from screen1 + 800 over ~11 frames, over rows
  clearMem had already zeroed: nothing to show.

## Part 11, TUNNEL (2026-11-30)

web/js/parts/tunnel.js. Gates frames-tunnel (12574..13928), palette-timing-tunnel.
- Its precalc runs in the lens' out-stage (init_tunnel_pointers + precalc_tunnel1 at 12699,
  precalc_tunnel2 after the wait in 12761). genc2pCode's 240,000 bytes of generated code run as
  the offset-map layout it was built from (4 texture longs ORed, movep'd, per 2 pixels).
- Pacing: a pass when $466 reaches 3 — but 27 of 441 passes start 4 VBLs after the last
  (OBSERVED, pacing-data.js tunnel.startVbls/startCycles from trace-pc tunnelit).
- doClearScreen clears all three screens, the displayed one included, over ~1.5 frames: raced in
  both frames (OBSERVED: trace-pc tunnelcl/tunnelcl2: 300 cycles an iteration, the stalls of
  timer B at line ~60, the curtain close at 262 and the VBL).
- The colour bars: 5 palettes 40 lines apart (timer B count 38 + the handler's stop/sync line),
  from line 63; bar 5's four `or.l` push it to line 224 cycle 20.

## Part 12, POLYGONS (2026-11-30)

web/js/parts/polygons.js. Gates frames-polygons (13929..16089), palette-timing-polygons,
lowmem-data.
- The precalc runs under diagTrans (VBL 14185..14377), five colour-0 bars 40 lines apart from
  line 63 stepping through open1..5List (fd macro; checkForstuff moves the limit 16 -> 32);
  the fd steps run before timer B's first bar, so the frame shows them. polygon_vbl from 14378.
- 843 passes at their traced starts (pacing-data.js polygons, trace-pc polyit: 2..4 VBLs each,
  CPU-bound). Drawing at the start; the c2p where the original's ran, just before the base
  write — screenpointer2 is on display until the previous write's next VBL.
- The objects (gfx/textmap/*.s) are copied, with their pointers relocated, from their blocks
  placed at their load addresses, so init_Cubewrap's patches of destFaces_Cube (taking effect
  at the next init_Cube) run on the same bytes. The quicksort runs on the list in memory.
- drawTriangleEnvmap is mapper.js's triangle with its SMC loop entered 4 early; drawTrianglePoly
  (SEP_UV = 0) takes u, v from the face's uv array (swapped in memory as the points sort,
  restored by doConcave) and runs the OPT_SMC loop. The envmapped objects read "u" at 4(a1),
  which in polygon.s's 10-byte points is z: the code as written.
- **Low memory.** A canvas byte of 0 (a texel from outside the texture) makes c2p words like
  $0006 whose longs are at $0002 or in the exception vectors: the ROM's reset header and TOS's
  vectors, $70 the VBL handler (lowmem-data.js, extract-lowmem.mjs). Without them 10 frames
  differed by 12..70 px with canvas and tables byte-identical (RAM dumps polyc2p*, polylow).

## Part 13, OUTTRO (2026-11-30)

web/js/parts/outtro.js. Gates frames-outtro (16090..21748), palette-timing-outtro.
- motus.s's constants win (STANDALONE): OUTTRO_HEART_SPEED $ad00, not outtro.s's $9600 (at
  $9600 the heart is not gone when the original clears, VBL 16602).
- heartFade_vbl from 16343, heartMove_vbl from 16390, clearMem at 16602 cycle 37,944 raced
  over two frames (trace-pc outtrocl: 972 cycles a line, +608 at line 99, the second frame
  from line 126 after heartMove's draw), outtro_vbl from 16604, the font in 16606, the main
  line's base-write loop from 16614 (trace-pc outtroin, outtrox): from then the base each frame
  is screenpointer2 after the handler's swap.
- `move.l scroller_ypositionOff,..Off2` moves two words: the second lands in the y table's
  first entry. The unstable curtain (outtro.s's timer_b_open_curtain) jitters with the main
  line's instructions: palette-timing.js places those writes from the trace.

## Timeline (in progress)

When each part's init and main loop actually started is CPU time, not source:
work/oracle/trace-timeline.sh breaks on every init_*/*_mainloop the sequencer in motus.s
calls. (A first version that broke on every init_* label stalled: helpers like init_dots
are called per frame.)

## The page

web/index.html + js/main.js: the port on a canvas, the music in an AudioWorklet, the show
clock from the audio clock. If the audio clock does not move for 300 ms (no output device,
e.g. a headless browser) the wall clock takes over. Frames past the ported range are black
and the page says so.
