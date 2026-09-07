/* winmmstub.c — zilog's oracle stub, injected as WINMM.DLL beside the exe.
 *
 * WINMM is statically imported, so this DLL's DllMain runs at process init —
 * before main(), whose FIRST act is DialogBoxParamA and which exits outright if
 * that returns zero. It is also the audio library, and zilog's show clock IS the
 * MiniFMOD millisecond count derived from waveOutGetPosition, so this one module
 * carries both the injection vector and the clock.
 *
 * REQUIRES WINEDLLOVERRIDES=winmm=n. Wine finds an app-directory winmm.dll, logs
 * its exact path, and loads its own implementation anyway, with no error either
 * way — see injection-check.sh, which asserts the classification rather than
 * trusting it.
 *
 * Prototypes come from mmsystem.h deliberately: the demo was compiled against
 * them, so the ABI matches by construction. The DirectDraw side does not get
 * that luxury and takes its widths from ddraw-callsites.json, which measures
 * them at each call site.
 *
 * EVERYTHING IS OPT-IN, because a forced clock is an override and not a default
 * (BASS_STUB_NOTES.md): with no variables set this DLL only satisfies the import.
 *
 *   ZILOG_MARK=1          drop MARK-*.txt per entry point (injection-check.sh)
 *   ZILOG_SKIP_DIALOG=1   force DialogBoxParamA to 1, taking the .data defaults
 *   ZILOG_DDRAW=1         intercept LoadLibraryA/GetProcAddress and serve a
 *                         SYNTHETIC DirectDraw instead of Wine's
 *   ZILOG_DUMP=<dir>      write one raw 320x200 BGRA frame per Unlock
 *   ZILOG_FRAMES=<n>      stop the process after n presented frames
 *   ZILOG_DUMP_GRID=1     also dump the 41x26x3 warp grid each frame, so a
 *                         STAGE can be compared instead of a finished frame
 *   ZILOG_DUMP_S04_FIELD=1
 *                         on the first presented frame of orders 19..22, dump
 *                         the 41x26 warp grid, the 256x256 texture page at
 *                         scratch+0x40000, the 0x20000 word table that steers
 *                         the scroll, and the section-local clock T that
 *                         produced them. Section 04's field stage, as state.
 *   ZILOG_S04_T_MIN=<t>   with ZILOG_DUMP_S04_FIELD, hold the dump back until
 *                         the section-local clock T (the double at 0x0041f190,
 *                         in ROWS) has reached <t>. UNSET IS THE OLD
 *                         BEHAVIOUR — the gate is applied only when the
 *                         variable is present, so an existing recording
 *                         reproduces byte for byte. It exists because the
 *                         scroll phase's two candidate readings COINCIDE at
 *                         the first order-20 frame (T = 61.16) and differ by
 *                         exactly 1 wherever cos(0.074T) and sin(0.061T) have
 *                         opposite signs; without a way to choose the instant
 *                         the dump cannot tell the two apart.
 *   ZILOG_DUMP_SECTION03_MESH=1
 *                         capture FUN_0040cc9c's five allocations by exact
 *                         caller return address and dump its immutable points,
 *                         edges, and stable object-layout facts once complete
 *   ZILOG_DUMP_MODE1=1    patch the two CALL rel32s that bracket the mesh
 *                         dispatcher's mode-1 body and dump, for ONE frame of
 *                         section 05, the mesh arrays that body reads and every
 *                         vertex record it hands the rasteriser
 *   ZILOG_DUMP_RECT=1     patch the two CALL rel32s that reach FUN_004114b4
 *                         (0x00402a1a, 0x00402e62), log every (x1,y1,x2,y2)
 *                         tuple with its order/row/cue, and dump the 0x2400
 *                         generated colour table plus one whole-framebuffer
 *                         before/after pair around a single intercepted call
 *   ZILOG_DUMP_S06_ACCUM=1
 *                         patch the CALL rel32s at 0x00403030 and 0x00403051 --
 *                         Section 06's deformer and its mode-0 transform -- and
 *                         snapshot [record+0x8] before the deformer, after it,
 *                         and after the transform, for four frames.
 *   ZILOG_S06_FROM_ROW=n  with the above, capture only at or past effect row n,
 *                         so the window can be aimed at the end of the section
 *                         where the centerY ramp's gate is open.
 *   ZILOG_S06_POISON=1    with the above, overwrite [record+0x8] with a fixed
 *                         pattern BEFORE the deformer each captured frame. A
 *                         poisoned run whose transformed output matches the
 *                         control run's byte for byte is a refutation of the
 *                         accumulation reading; nothing else is.
 *   ZILOG_DUMP_MODE4=1    rewrite the rel32 of the four internal calls inside
 *                         the mode-4 dispatcher body at 0x0040b7e9 and record,
 *                         for the first mode-4 frame, the mesh arrays either
 *                         side of the cull and every rasterizer call it makes.
 *                         This is the ONE code patch in this file; see the
 *                         MODE 4 PROBE block for why an interface hook cannot
 *                         reach the fact, and how the patch verifies itself.
 *   ZILOG_DUMP_FPUCW=1    read the x87 control and status words (FNSTCW /
 *                         FNSTSW) at DllMain, at the first waveOutOpen, at
 *                         scheduled waveOutGetPosition calls, and at scheduled
 *                         presentations -- the last of these being the main
 *                         loop's own thread downstream of the raster code --
 *                         each row stamped with GetCurrentThreadId, into
 *                         <ZILOG_DUMP>/fpu-cw.txt. Reads only; it restores the
 *                         word it observed.
 *   ZILOG_NO_MMX=1        force [0x0041e014]=0, selecting the rep-movsd copy
 *                         instead of the MMX one at FUN_00406270
 *   ZILOG_STEP_NUM/DEN    virtual milliseconds per PRESENTED FRAME, as a
 *                         rational. Enables the virtual clock: the module
 *                         position becomes a pure function of the frame
 *                         counter, so a run is reproducible and addressable.
 *                         Rational because useful rates are not whole ms --
 *                         60Hz is 50/3, not 16 (state-of-mind's lesson).
 *   ZILOG_FROM_MS/TO_MS   write frames only inside this module-ms window; the
 *                         clock still ramps from 0, because the mixer fills
 *                         its time record only for blocks it actually mixes.
 *   ZILOG_BARRIER_MS      how long to wait for the mixer thread to catch up
 *                         before giving up. Exceeded is a FAILURE, not a
 *                         slower run: see the boundary-frame note below.
 */
/* _WINMM_ makes mmsystem.h declare these as EXPORTS rather than dllimports,
   which is what we are: without it every definition below warns that it
   redeclares an imported symbol. */
#define _WINMM_
#include <windows.h>
#include <mmsystem.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int g_mark = 0;

static void mark(const char *name) {
  FILE *f;
  if (!g_mark) return;
  f = fopen(name, "a");
  if (f) { fputc('x', f); fclose(f); }
}

/* Patch one IAT slot of the main module, BY ADDRESS.
 *
 * tools/winebox/BASS_STUB_NOTES.md patches by NAME, reasoning that "a thunk's
 * position is a build detail while its name is the contract". That premise does
 * not hold here and the by-name version was written first and observed to fail
 * silently: zilog ships UPX-packed, and the unpacked image has a REBUILT import
 * table whose OriginalFirstThunk is 0 for all four DLLs. With no original-thunk
 * array the loader overwrites FirstThunk in place with resolved addresses, so by
 * DllMain time there is no name array left to walk.
 *
 * Patching by address is safe here for a reason iat-slots.json pins: the image
 * is IMAGE_FILE_RELOCS_STRIPPED with no .reloc, so it is always mapped at
 * 0x400000 and a slot VA is a constant of the artifact. Every address below is
 * derived TWICE in that file -- from the PE import descriptors and from the
 * disassembly's CALL operands -- and the extractor fails if they disagree.
 *
 * Returns the previous target, or NULL if the slot did not contain what we
 * expected. The caller must treat NULL as failure: a hook that silently did not
 * install is the whole reason injection-check.sh exists. */
static void *patch_slot(UINT_PTR slot_va, void *replacement) {
  void **slot = (void **)slot_va;
  DWORD old;
  void *prev;
  if (!replacement) return NULL;
  if (!VirtualProtect(slot, sizeof(void *), PAGE_EXECUTE_READWRITE, &old)) return NULL;
  prev = *slot;
  *slot = replacement;
  VirtualProtect(slot, sizeof(void *), old, &old);
  /* A slot that was already ours, or empty, is not a successful patch. */
  return (prev == replacement) ? NULL : prev;
}

/* Patch one CALL rel32 of the main module, BY SITE, AND VERIFY ITS TARGET.
 *
 * Every other hook in this file is an IAT slot, which is an interface. This one
 * is not: nothing crosses a module boundary between FUN_0040b44b and its
 * rasteriser, so the only way to see the argument tuple the dispatcher builds is
 * to stand between them. The safety is that the patch REFUSES unless the site
 * already holds 0xE8 and its displacement resolves to the target the caller
 * names -- so a shifted address is a NULL return and a missing MARK file, never
 * a silently redirected call. The image is IMAGE_FILE_RELOCS_STRIPPED and always
 * mapped at 0x400000 (see patch_slot), so a site VA is a constant of the
 * artifact exactly as a slot VA is.
 *
 * Returns the ORIGINAL target, so the trampoline calls the real function rather
 * than restoring bytes and racing itself. */
static void *patch_call(UINT_PTR site, UINT_PTR expect, void *repl) {
  unsigned char *p = (unsigned char *)site;
  DWORD old;
  int rel;
  if (!repl || p[0] != 0xE8) return NULL;
  memcpy(&rel, p + 1, sizeof(rel));
  if ((UINT_PTR)((INT_PTR)site + 5 + rel) != expect) return NULL;
  if (!VirtualProtect(p, 5, PAGE_EXECUTE_READWRITE, &old)) return NULL;
  rel = (int)((INT_PTR)repl - ((INT_PTR)site + 5));
  memcpy(p + 1, &rel, sizeof(rel));
  VirtualProtect(p, 5, old, &old);
  FlushInstructionCache(GetCurrentProcess(), p, 5);
  return (void *)expect;
}

/* Slot addresses: productions/zilog/work/oracle/iat-slots.json. */
#define SLOT_DialogBoxParamA  0x0041d0b8u
#define SLOT_LoadLibraryA     0x0041d014u
#define SLOT_GetProcAddress   0x0041d018u
#define SLOT_FreeLibrary      0x0041d00cu
/* operator new(unsigned). FUN_00407030 is a jump thunk straight to this slot,
   and it is what allocates the warp grid. */
#define SLOT_OperatorNew      0x0041d040u
#define ZGRID_BYTES (41 * 26 * 3 * 4)      /* 0x31f8, and PUSH 0x31f8 occurs
                                              exactly ONCE in the image, so the
                                              allocation is unique by size */
#define ZS3_POINT_COUNT 130
#define ZS3_EDGE_COUNT 130
#define ZS3_POINTS_BYTES (ZS3_POINT_COUNT * 3 * 4)
#define ZS3_EDGES_BYTES (ZS3_EDGE_COUNT * 2 * 4)

/* Return addresses after the five operator-new calls in FUN_0040cc9c. The
   thunk at 0x00407030 tail-jumps through SLOT_OperatorNew, so the native hook
   sees these constructor call sites directly rather than a thunk frame. */
#define ZS3_RET_POINTS      0x0040ccbau
#define ZS3_RET_EDGES       0x0040ccc8u
#define ZS3_RET_OBJECT      0x0040cda4u
#define ZS3_RET_TRANSFORMED 0x0040cdb4u
#define ZS3_RET_PROJECTED   0x0040cdcbu

/* MODE 1 MICRO-ORACLE. Addresses from mode1-evidence.json, which derives them
   from the disassembly and the PE: the section-05 dispatch call, the mode-0/1
   body's rasteriser call, and the two functions they must resolve to. */
#define ZM1_SITE_DISPATCH   0x00402ccbu
#define ZM1_TARGET_DISPATCH 0x0040b44bu
#define ZM1_SITE_RASTER     0x0040bcc6u
#define ZM1_TARGET_RASTER   0x0040d5dcu
#define ZM1_RECORD_STRIDE   20            /* [arg+0x14] and [arg+0x28] in the callee */
#define ZM1_RECORD_USED     16            /* +0x10 is the callee's outcode, not an input */
#define ZM1_MAX_TRIS        8192

#define ZFB_W 320
#define ZFB_H 200
#define ZFB_PITCH (ZFB_W * 4)
#define ZFB_BYTES (ZFB_PITCH * ZFB_H)

/* SECTION 04 FIELD PROBE  (ZILOG_DUMP_S04_FIELD=1)
 *
 * Section 04's first step is three routines run back to back at 0x004026dc,
 * 0x004026e9 and 0x004026f6 (s04-field-evidence.json derives every argument).
 * Two of the three have outputs a port can be held to bit-exactly, and neither
 * is a frame:
 *
 *   FUN_004116b0 writes the 256x256 32-bit texture page at scratch+0x40000,
 *   FUN_00415f2d writes the 41x26 warp grid, from the clock ALONE.
 *
 * Both are read straight afterwards by FUN_004120bc and by nothing else in the
 * section, so the state at presentation IS the state those two produced. The
 * scratch base is a global (0x0041f1a4, written at 0x00401308), so the texture
 * needs no hook at all. The 0x20000 word table that steers FUN_004116b0's
 * scroll is an INPUT this probe cannot compute — FUN_00404e00 fills it and is
 * not recovered — so it is dumped too: without it the texture is unreproducible
 * and the dump would only look like evidence.
 *
 * Gated on the tracker ORDER rather than a millisecond window, because section
 * 04 is defined by orders 19..22 and a window in the wrong unit has already
 * selected the wrong span in this file once.
 *
 * THE GATE STARTS AT 20, NOT 19, AND THAT IS NOT SLACK. The root tests the
 * order AFTER presenting: section 03's loop presents at 0x00402598 and only
 * then compares at 0x004025a5, so the frame on which the order first reads 19
 * is still a SECTION 03 frame at Unlock. Dumping it hands back section 03's
 * state wearing section 04's order — measured, not feared: the first attempt
 * at this probe returned max_t2.gfx byte-for-byte as the "texture page",
 * because that is what Section 03 leaves at scratch+0x40000. Orders 20..22
 * are unambiguous. */
#define ZS4_SCRATCH_BASE  (*(unsigned char **)0x0041f1a4u)
#define ZS4_TEX_OFFSET    0x40000u   /* LEA EBP,[EAX + 0x40000] at 0x0040131f */
#define ZS4_TEX_BYTES     0x40000u   /* 256 * 256 * 4 */
#define ZS4_TABLE_BYTES   0x20000u   /* PUSH 0x20000 occurs exactly ONCE in the
                                        image (0x004012fe), so the allocation is
                                        unique by size, as the grid's is */
#define ZS4_ORDER_LO 20
#define ZS4_ORDER_HI 22

/* CHOOSING THE INSTANT (ZILOG_S04_T_MIN, in ROWS of the section-local clock).
 * The order window alone selects the FIRST presented frame inside it, which at
 * the standard 700 ms step is T = 61.163368398142893 — an instant at which
 * cos(0.074T) and sin(0.061T) are both negative, so the two candidate readings
 * of the phase's second _ftol (truncate the SUM, or truncate the x term and add
 * an already-integral y term) return the same 16-bit value. A dump taken there
 * cannot discriminate, which is exactly the hole this variable closes: with it
 * set the probe waits until T has passed the given value and dumps the first
 * qualifying frame after that. Unset, nothing changes. */
static double g_s04_t_min = 0.0;
static int    g_s04_t_min_set = 0;

/* ------------------------------------------------------------------------
 * FRAME DUMP
 *
 * Raw 320x200x4 little-endian 0x00RRGGBB (B,G,R,pad), 256,000 bytes, one file
 * per presented frame. Raw and not PNG for the same reason tribes writes P6 and
 * state-of-mind writes .r565: no library inside the container, byte-comparable
 * without a decoder, and convertible with anything afterwards.
 * --------------------------------------------------------------------- */
static unsigned g_frames = 0;
static void *g_grid = NULL;          /* the warp grid, caught at allocation */
static int   g_dump_grid = 0;
static void *g_s04_table = NULL;     /* the 0x20000 word table, likewise */
static int   g_dump_s04_field = 0;
static int   g_s04_done = 0;
static void *g_s3_points = NULL;
static void *g_s3_edges = NULL;
static void *g_s3_object = NULL;
static void *g_s3_transformed = NULL;
static void *g_s3_projected = NULL;
static int   g_dump_s3_mesh = 0;
static int   g_dump_mode1 = 0;
static int   g_m1_done = 0;
static int   g_m1_capture = 0;
static int   g_m1_overflow = 0;
static int   g_m1_one_texture = 1;
static unsigned g_m1_tris = 0;
static void *g_m1_texture = NULL;
static float g_m1_records[ZM1_MAX_TRIS * 3 * 4];
static int   g_s3_mesh_dumped = 0;
static char g_dump_dir[MAX_PATH];
static void zabort(const char *what);
static int  g_dump = 0;
static unsigned g_frame_limit = 0;

/* TinyPTC state globals, so the stub can report what the demo itself believes
   rather than what we assume. Legitimate absolute reads: the image is
   RELOCS_STRIPPED (iat-slots.json). */
#define ZTP_CONVERTER  (*(void **)0x0041f238u)
#define ZTP_WIDTH      (*(int *)0x0041f23cu)
#define ZTP_HEIGHT     (*(int *)0x0041f240u)
#define ZTP_TARGET     (*(void **)0x0041f274u)
/* The converter selector at 0x00405e30 reads this: nonzero takes the MMX block
   copy at FUN_00406270, zero takes rep movsd. Both are the SAME memcpy -- the
   selector swaps its arguments so each receives (dst, src) in its own order --
   so forcing the scalar path changes no pixel, only which instructions run. */
#define ZTP_USE_MMX    (*(int *)0x0041e014u)

/* MiniFMOD's own time record, from clock-sites.json: a ring of 7-byte entries
   at *(void**)0x004289f4, indexed by readIdx at 0x0041f2ec, with order at +0,
   row at +1 and the millisecond count at +2. Reading the demo's OWN latched
   values is the closed loop the oracle needs: no sample-rate arithmetic of ours
   to argue about, and a frame that claims an instant can be checked against
   what the module actually reached. */
#define ZFM_TIMEINFO   (*(BYTE **)0x004289f4u)
#define ZFM_READIDX    (*(int *)0x0041f2ecu)
#define ZFM_WRITEIDX   (*(int *)0x0041f2e8u)
#define ZFM_RINGTOTAL  (*(unsigned *)0x004272e8u)
#define ZFM_BLOCKSAMP  ((*(unsigned *)0x004272e4u) & 0x3fffffffu)
#define ZFM_MIXRATE    (*(unsigned *)0x004272ecu)

/* The three time bases FUN_004010a0 computes, read straight out of the demo.
   moduleSeconds is absolute; showRows is SECTION-LOCAL (it ends
   `FSUB [0x0041f1f8]`); sectionBase is the value subtracted, rewritten at each
   of the nine section transitions. Recording all three turns the rebase from a
   disassembly reading into a measured quantity. */
#define ZTB_MODULESECONDS (*(double *)0x0041f1e8u)
#define ZTB_SHOWROWS      (*(double *)0x0041f190u)
#define ZTB_SECTIONBASE   (*(double *)0x0041f1f8u)

/* The block the mixer will stop at for a given module-millisecond position.
   This is the demo's OWN expression (FUN_0040778b): samples = cb >> 2, then
   playBlock = (samples % total) / blockSamples. Barrier on the condition its
   catch-up loop exits on -- `writeIdx == playBlock` -- and not on the latched
   millisecond count. The module clock advances in ~17.986 ms ticks, so waiting
   for `ms >= target` deadlocks for every target that is not a tick boundary:
   at 40 ms the position implies block 2, the module reaches 36 ms, and 36 is
   never >= 40. That deadlock is what this comment is paid for. */
static int zfm_play_block(unsigned ms) {
  unsigned total = ZFM_RINGTOTAL, blk = ZFM_BLOCKSAMP;
  unsigned samples = (unsigned)(((unsigned long long)ms * 44100ull) / 1000ull);
  if (!total || !blk) return -1;
  return (int)((samples % total) / blk);
}
static void zfm_now(int *order, int *row, unsigned *ms) {
  BYTE *t = ZFM_TIMEINFO;
  *order = *row = -1; *ms = 0;
  if (!t) return;
  t += (size_t)ZFM_READIDX * 7;
  *order = t[0]; *row = t[1];
  *ms = (unsigned)(t[2] | (t[3] << 8) | (t[4] << 16) | ((unsigned)t[5] << 24));
}

/* ------------------------------------------------------------------------
 * THE VIRTUAL CLOCK
 *
 * waveOutGetPosition is the whole address bus: clock-sites.json proves it is
 * the only live clock (GetTickCount's single call site stores to a global that
 * is never read). Replacing it with a function of the PRESENTED FRAME COUNTER
 * rather than of wall time makes a run reproducible and addressable in one
 * move -- sdlhook.c's ORACLE_VCLOCK, and state-of-mind's rational timestep,
 * applied here.
 *
 * IT MUST RAMP, NOT JUMP. FUN_004075e6 fills the module's time record only for
 * blocks it actually mixes, and FUN_0040778b mixes strictly one block per
 * iteration of its catch-up loop. Skipping the position straight to a target
 * would leave every intervening block unmixed and the record stale. So the
 * position walks from zero at the requested rate and ZILOG_FROM_MS only gates
 * which frames are WRITTEN.
 *
 * THE BARRIER IS THE POINT. The mixer runs on its own thread (CreateThread at
 * 0x0041d004) and the main loop reads its index unsynchronised, so without a
 * barrier the frame a render sees depends on thread scheduling -- the exact
 * thing determinism requires us to remove. After advancing the counter, Unlock
 * spins until the module's OWN latched millisecond count reaches the new
 * target. That is a closed loop on the demo's value, not on arithmetic of ours.
 *
 * A BARRIER THAT GIVES UP QUIETLY IS THE BOUNDARY-FRAME BUG. tools/winebox
 * records it twice: a clock that never leaves block 0 reproduces one plausible
 * picture for every instant requested. So a timeout aborts loudly with the last
 * position seen, rather than returning a frame that claims an instant it never
 * reached.
 * --------------------------------------------------------------------- */
static int      g_vclock = 0;
static unsigned g_step_num = 0, g_step_den = 1;
static unsigned g_from_ms = 0, g_to_ms = 0xffffffffu;
static unsigned g_barrier_ms = 10000;
static FILE    *g_index = NULL;

static unsigned zv_target_ms(unsigned frame) {
  return (unsigned)(((unsigned long long)frame * g_step_num) / g_step_den);
}

/* ------------------------------------------------------------------------
 * THE x87 CONTROL WORD PROBE  (ZILOG_DUMP_FPUCW=1)
 *
 * Several zilog claims assert that the raster arithmetic runs in x87 EXTENDED
 * precision (PC = 64-bit significand). The image cannot settle that. There is
 * not one FLDCW, FNINIT, FLDENV or FRSTOR anywhere in work/re/disasm.asm, so
 * the precision-control field is not a property of the bytes at all: it is
 * PROCESS STATE, inherited from whatever ran before the demo's own code. The
 * Win32 default is 0x027f (PC = 53-bit double); a Watcom C startup may install
 * 0x037f (PC = 64-bit extended). External documentation cannot choose between
 * them -- authority order, AGENTS.md -- so this probe measures the word inside
 * the running process instead.
 *
 * FIVE SITES, BECAUSE THE CRT RUNS BETWEEN THEM. (a) DllMain is process init,
 * before the executable's own C runtime has started; (b) the first waveOutOpen
 * is after it, inside main; (c) the first waveOutGetPosition and (d) later
 * scheduled ones run while the show does; (e) presentation, in zdump_frame, is
 * mid-show AND downstream of the frame's raster code. A reading taken only at
 * (a) would describe a state the demo's arithmetic never sees, which is exactly
 * the false finding this schedule exists to prevent.
 *
 * THREAD IDENTITY IS PART OF THE READING, AND IT IS WHY (e) EXISTS. The x87
 * state is per thread and zilog's mixer runs on a second one (CreateThread at
 * 0x0041d004), so a control word without its thread is not a fact about the
 * raster code. Every row carries GetCurrentThreadId -- and the first run of this
 * probe showed every waveOutGetPosition arriving on the MIXER thread, not the
 * main loop's, which is precisely the reading that would have been mistaken for
 * an answer. (a), (b) and (e) are the main-thread rows; (c) and (d) are the
 * mixer's, kept because a divergence between the two threads is itself a fact.
 *
 * IT SAMPLES AND IT WATCHES. The scheduled calls are always recorded; besides
 * those, every waveOutGetPosition compares the word against the last one seen
 * ON THE SAME THREAD and records a row when it differs. A change that falls
 * between two scheduled samples is therefore still in the file.
 *
 * THE PROBE RESTORES WHAT IT READ. Writing a row goes through the C library and
 * some CRT paths install a control word of their own, so every reading ends
 * with an FLDCW of the value observed on entry: the probe cannot become the
 * thing that changed the state it is measuring. Nothing here formats a float,
 * for the same reason. FNSTCW and FNSTSW are non-destructive -- no stack slot
 * is consumed and no exception is raised -- so a run with the flag off and a
 * run with it on execute the same demo arithmetic.
 * --------------------------------------------------------------------- */

#define ZCW_MAX_ROWS    64
#define ZCW_MAX_THREADS 8

typedef struct zcwrow {
  const char *site;
  const char *why;
  unsigned seq;
  unsigned tid;
  unsigned frames;
  int order, row;
  unsigned short cw, sw;
} zcwrow;

static int      g_cw = 0;
static unsigned g_cw_calls = 0;        /* waveOutGetPosition calls seen */
static unsigned g_cw_rows = 0;
static unsigned g_cw_dropped = 0;
static int      g_cw_open_logged = 0;
static zcwrow   g_cw_log[ZCW_MAX_ROWS];
static unsigned g_cw_tid[ZCW_MAX_THREADS];
static unsigned short g_cw_prev[ZCW_MAX_THREADS];
static unsigned g_cw_nthreads = 0;

/* Sparse and then geometric: the first calls, the 200th the obligation names,
   and enough later ones that a word which changes only deep into the show
   cannot hide between samples. */
static int zcw_scheduled(unsigned seq) {
  return seq == 1 || seq == 2 || seq == 3 || seq == 4 || seq == 8
      || seq == 16 || seq == 32 || seq == 64 || seq == 100 || seq == 200
      || seq == 400 || seq == 800 || seq == 1600 || seq == 3200
      || seq == 6400 || seq == 12800;
}

static void zcw_write(void) {
  char path[MAX_PATH + 64];
  FILE *f;
  unsigned i;
  if (!g_dump) return;   /* buffered until ZILOG_DUMP has been parsed */
  sprintf(path, "%s/fpu-cw.txt", g_dump_dir);
  f = fopen(path, "w");
  if (!f) return;
  fprintf(f,
    "# x87 control and status words, MEASURED inside the running process.\n"
    "# columns: site why seq threadId frames order row cw sw\n"
    "# cw is FNSTCW, sw is FNSTSW, both 16-bit, hex.\n"
    "# cw bits 0..5 = IM DM ZM OM UM PM exception masks (1 = masked).\n"
    "# cw bits 8..9  = PC: 0 = 24-bit single, 2 = 53-bit double, 3 = 64-bit extended.\n"
    "# cw bits 10..11 = RC: 0 = nearest, 1 = down, 2 = up, 3 = truncate.\n"
    "# why: sampled = a scheduled site; changed = this thread's word differs\n"
    "#      from its previous reading; new-thread = first reading on this thread.\n"
    "# threadId is GetCurrentThreadId. The dllmain row is the thread process\n"
    "# init ran on, which is the main loop's thread.\n"
    "# order/row are MiniFMOD's latched position, -1 before the mixer has run.\n");
  for (i = 0; i < g_cw_rows; i += 1) {
    const zcwrow *r = &g_cw_log[i];
    fprintf(f, "%s %s %u %u %u %d %d 0x%04x 0x%04x\n",
            r->site, r->why, r->seq, r->tid, r->frames, r->order, r->row,
            (unsigned)r->cw, (unsigned)r->sw);
  }
  fprintf(f, "# rows %u dropped %u waveOutGetPosition %u threads %u\n",
          g_cw_rows, g_cw_dropped, g_cw_calls, g_cw_nthreads);
  fclose(f);
}

static void zcw_note(const char *site, unsigned seq, int force) {
  unsigned short cw = 0, sw = 0;
  unsigned tid, i;
  int changed = 0, first = 0;
  if (!g_cw) return;
  __asm__ __volatile__("fnstcw %0" : "=m"(cw));
  __asm__ __volatile__("fnstsw %0" : "=m"(sw));
  tid = (unsigned)GetCurrentThreadId();
  for (i = 0; i < g_cw_nthreads; i += 1) if (g_cw_tid[i] == tid) break;
  if (i == g_cw_nthreads) {
    first = 1;
    if (g_cw_nthreads < ZCW_MAX_THREADS) {
      g_cw_tid[i] = tid;
      g_cw_prev[i] = cw;
      g_cw_nthreads += 1;
    }
  } else if (g_cw_prev[i] != cw) {
    changed = 1;
    g_cw_prev[i] = cw;
  }
  if (force || first || changed) {
    if (g_cw_rows >= ZCW_MAX_ROWS) {
      g_cw_dropped += 1;
    } else {
      zcwrow *r = &g_cw_log[g_cw_rows];
      int order = -1, row = -1;
      unsigned ms = 0;
      zfm_now(&order, &row, &ms);
      r->site = site;
      r->why = changed ? "changed" : (force ? "sampled" : "new-thread");
      r->seq = seq;
      r->tid = tid;
      r->frames = g_frames;
      r->order = order;
      r->row = row;
      r->cw = cw;
      r->sw = sw;
      g_cw_rows += 1;
      zcw_write();
    }
  }
  /* Leave the FPU exactly as it was found. */
  __asm__ __volatile__("fldcw %0" : : "m"(cw));
}


static void zdump_section03_mesh(void) {
  char path[MAX_PATH + 64];
  FILE *f;
  unsigned *object;
  unsigned layout[9];
  if (!g_dump_s3_mesh || g_s3_mesh_dumped || !g_dump ||
      !g_s3_points || !g_s3_edges || !g_s3_object ||
      !g_s3_transformed || !g_s3_projected) return;
  object = (unsigned *)g_s3_object;
  layout[0] = object[0];
  layout[1] = object[15];
  layout[2] = object[1] == (unsigned)(UINT_PTR)g_s3_points;
  layout[3] = object[2] == (unsigned)(UINT_PTR)g_s3_transformed;
  layout[4] = object[16] == (unsigned)(UINT_PTR)g_s3_edges;
  layout[5] = object[17] == (unsigned)(UINT_PTR)g_s3_projected;
  layout[6] = object[3];
  layout[7] = object[18];
  /* +0x50 is zeroed by the constructor at 0x0040cdd6, then populated by the
     projection pass before our first safe presentation hook. Record only that
     observed transition, never the process-specific heap address. */
  layout[8] = object[20] != 0;

  sprintf(path, "%s/section03-mesh-points.f32", g_dump_dir);
  f = fopen(path, "wb");
  if (!f) return;
  fwrite(g_s3_points, 1, ZS3_POINTS_BYTES, f);
  fclose(f);
  sprintf(path, "%s/section03-mesh-edges.u32", g_dump_dir);
  f = fopen(path, "wb");
  if (!f) return;
  fwrite(g_s3_edges, 1, ZS3_EDGES_BYTES, f);
  fclose(f);
  sprintf(path, "%s/section03-mesh-layout.u32", g_dump_dir);
  f = fopen(path, "wb");
  if (!f) return;
  fwrite(layout, sizeof(layout), 1, f);
  fclose(f);
  g_s3_mesh_dumped = 1;
  mark("MARK-section03-mesh-dumped.txt");
}

/* ------------------------------------------------------------------------
 * MODE 1 MICRO-ORACLE
 *
 * mode1-evidence.json derives, from the bytes alone, that body 0x0040bbd9
 * builds three 20-byte vertex records per sorted visible face -- projected x
 * and y copied bit-for-bit from [mesh+0x44], then (n + 1.0) * 127.0 of the
 * ROTATED normal at [mesh+0x14], each rounded to f32 by one FSTP -- filled in
 * face order i0, i2, i1, and hands their base plus [descriptor+0x14] to
 * FUN_0040d5dc. A derivation is not a measurement. This dumps, for ONE frame of
 * section 05, both sides of that claim: the arrays the body READ and every
 * record it PRODUCED, so the closed form can be re-evaluated against the
 * executable's own bits rather than believed.
 *
 * ONE FRAME, NOT A STREAM. The first mode-1 dispatch under the virtual clock is
 * a fixed point of the run, and a stream of frames would only re-measure the
 * same formula against a moving camera.
 *
 * +0x10 IS NOT CAPTURED. It is uninitialised stack at the call -- FUN_0040d591
 * fills it inside the callee -- so 16 of each record's 20 bytes are dumped and
 * a dump of all 20 would be a file whose hash changes with the stack.
 * --------------------------------------------------------------------- */
static void (__cdecl *real_dispatch)(void *) = NULL;
static void (__cdecl *real_raster)(void *, void *) = NULL;

static int zwrite(const char *name, const void *p, size_t n) {
  char path[MAX_PATH + 64];
  FILE *f;
  sprintf(path, "%s/%s", g_dump_dir, name);
  f = fopen(path, "wb");
  if (!f) return 0;
  if (n && fwrite(p, 1, n, f) != n) { fclose(f); return 0; }
  fclose(f);
  return 1;
}

static void __cdecl zz_m1_raster(void *record, void *texture) {
  if (g_m1_capture) {
    if (g_m1_tris >= ZM1_MAX_TRIS) g_m1_overflow = 1;
    else {
      const unsigned char *r = (const unsigned char *)record;
      unsigned char *o = (unsigned char *)(g_m1_records + g_m1_tris * 12);
      int v;
      for (v = 0; v < 3; v += 1)
        memcpy(o + v * ZM1_RECORD_USED, r + v * ZM1_RECORD_STRIDE, ZM1_RECORD_USED);
      if (g_m1_tris == 0) g_m1_texture = texture;
      else if (g_m1_texture != texture) g_m1_one_texture = 0;
      g_m1_tris += 1;
    }
  }
  real_raster(record, texture);
}

static void zdump_mode1(void *descriptor) {
  unsigned *d = (unsigned *)descriptor;
  unsigned *m;
  unsigned layout[14];
  int order, row;
  unsigned ms;
  if (!g_dump || !d) return;
  m = (unsigned *)d[0];                       /* [descriptor+0x00] */
  if (!m || !m[17] || !m[5] || !m[4] || !m[7] || !m[10]) return;
  zfm_now(&order, &row, &ms);
  layout[0]  = m[0];                          /* [mesh+0x00] vertex count      */
  layout[1]  = m[6];                          /* [mesh+0x18] face count        */
  layout[2]  = m[11];                         /* [mesh+0x2c] visible count     */
  layout[3]  = g_m1_tris;                     /* rasteriser calls this frame   */
  layout[4]  = d[7];                          /* [descriptor+0x1c] mode        */
  layout[5]  = d[8];                          /* [descriptor+0x20] submode     */
  layout[6]  = (d[5] != 0);                   /* [descriptor+0x14] non-null    */
  layout[7]  = (unsigned)order;
  layout[8]  = (unsigned)row;
  layout[9]  = ms;
  layout[10] = g_frames;
  layout[11] = ZM1_RECORD_STRIDE;
  layout[12] = (unsigned)g_m1_one_texture;
  layout[13] = (unsigned)g_m1_overflow;
  if (!zwrite("mode1-projected.f32",   (void *)m[17], m[0] * 8))  return;  /* +0x44 */
  if (!zwrite("mode1-normals-rot.f32", (void *)m[5],  m[0] * 12)) return;  /* +0x14 */
  if (!zwrite("mode1-normals-obj.f32", (void *)m[4],  m[0] * 12)) return;  /* +0x10 */
  if (!zwrite("mode1-faces.u32",       (void *)m[7],  m[6] * 12)) return;  /* +0x1c */
  if (!zwrite("mode1-visible.u32",     (void *)m[10], m[11] * 4)) return;  /* +0x28 */
  if (!zwrite("mode1-records.f32", g_m1_records, (size_t)g_m1_tris * 48)) return;
  /* LAST, because the harness polls for it: every other file is complete by the
     time this one exists. */
  if (!zwrite("mode1-layout.u32", layout, sizeof(layout))) return;
  g_m1_done = 1;
  mark("MARK-mode1-dumped.txt");
}

static void __cdecl zz_m1_dispatch(void *descriptor) {
  if (!g_dump_mode1 || g_m1_done) { real_dispatch(descriptor); return; }
  g_m1_tris = 0;
  g_m1_overflow = 0;
  g_m1_one_texture = 1;
  g_m1_capture = 1;
  real_dispatch(descriptor);
  g_m1_capture = 0;
  mark("MARK-mode1-caught.txt");
  zdump_mode1(descriptor);
}

/* ------------------------------------------------------------------------
 * SECTION 06 ACCUMULATION PROBE  (ZILOG_DUMP_S06_ACCUM=1)
 *
 * PIPELINE.md's Section 06 entry says the mode-0 transform makes source ==
 * destination, "so rotations ACCUMULATE" frame over frame. s06-accumulate-
 * evidence.json refutes that statically: FUN_0040a6e5, called one instruction
 * earlier at 0x00403030 with the same record, rewrites every component of
 * [record+0x8] and reads no destination address. This probe is the runtime
 * half of that refutation, and it is a COUNTERFACTUAL, not a description.
 *
 * THE POISON IS THE MEASUREMENT. Reading the arrays back can only ever show
 * what they hold; it cannot show that the previous frame's contents did not
 * matter. So with ZILOG_S06_POISON=1 the destination array is overwritten with
 * a fixed bit pattern immediately BEFORE the deformer runs. If the transformed
 * geometry accumulates, the poisoned run's post-transform array differs from
 * the control run's. If it does not, the two runs are byte-identical and the
 * accumulation reading is dead. Two runs, one diff, no interpretation.
 *
 * Three snapshots per captured frame: `before` is what [record+0x8] held on
 * entry, `deformed` is after FUN_0040a6e5, `transformed` is after
 * FUN_0040ab71. The four captured frames are the first four in which the record
 * bound, NOT provably the section's first -- which the poison result makes moot.
 * The source array is dumped once so the record can be identified against
 * 3d/cones3.mob rather than assumed to be it.
 * --------------------------------------------------------------------- */
#define ZS6_SITE_REGEN     0x00403030u
#define ZS6_FUN_REGEN      0x0040a6e5u
#define ZS6_SITE_XFORM     0x00403051u
#define ZS6_FUN_XFORM      0x0040ab71u
#define ZS6_MAX_POINTS     4096
#define ZS6_EVENTS         4
#define ZS6_POISON_WORD    0x7f7f7f7fu   /* not a plausible model coordinate */

static void (__cdecl *real_s6_regen)(void *) = NULL;
static void (__cdecl *real_s6_xform)(void *, float, float, float) = NULL;
static int      g_s6 = 0;
static int      g_s6_poison = 0;
static int      g_s6_done = 0;
static unsigned g_s6_events = 0;
static unsigned g_s6_count = 0;
static void    *g_s6_record = NULL;
static void    *g_s6_source = NULL;
static void    *g_s6_dest = NULL;
static void    *g_s6_mask = NULL;
static float    g_s6_before[ZS6_EVENTS * ZS6_MAX_POINTS * 3];
static float    g_s6_deformed[ZS6_EVENTS * ZS6_MAX_POINTS * 3];
static float    g_s6_transformed[ZS6_EVENTS * ZS6_MAX_POINTS * 3];
static float    g_s6_calls[ZS6_EVENTS * 8];
static int      g_s6_pending = 0;
static unsigned g_s6_poisoned = 0;   /* events whose poison was read back */
static unsigned g_s6_from_row = 0;   /* capture only at or past this effect row */

/* Both hooks refuse to touch anything they cannot size. A record whose count
   exceeds the snapshot capacity disables the probe rather than truncating: a
   short dump that still hashes is worse than no dump. */
static int zs6_bind(void *record) {
  unsigned *r = (unsigned *)record;
  if (!r) return 0;
  if (g_s6_record && g_s6_record != record) return 0;
  if (!r[0] || r[0] > ZS6_MAX_POINTS || !r[1] || !r[2]) return 0;
  g_s6_record = record;
  g_s6_count  = r[0];
  g_s6_source = (void *)r[1];
  g_s6_dest   = (void *)r[2];
  g_s6_mask   = (void *)r[3];
  return 1;
}

static void __cdecl zz_s6_regen(void *record) {
  size_t bytes;
  if (!g_s6 || g_s6_done || g_s6_events >= ZS6_EVENTS
      || (unsigned)*(int *)0x0041f1d0u < g_s6_from_row || !zs6_bind(record)) {
    real_s6_regen(record);
    return;
  }
  bytes = (size_t)g_s6_count * 12;
  memcpy(g_s6_before + (size_t)g_s6_events * ZS6_MAX_POINTS * 3, g_s6_dest, bytes);
  if (g_s6_poison) {
    unsigned *p = (unsigned *)g_s6_dest;
    size_t i;
    for (i = 0; i < (size_t)g_s6_count * 3; i += 1) p[i] = ZS6_POISON_WORD;
    /* A counterfactual whose intervention silently did not happen is the same
       file twice. Read the pattern back before handing control to the demo. */
    if (p[0] == ZS6_POISON_WORD && p[(size_t)g_s6_count * 3 - 1] == ZS6_POISON_WORD)
      g_s6_poisoned += 1;
  }
  real_s6_regen(record);
  memcpy(g_s6_deformed + (size_t)g_s6_events * ZS6_MAX_POINTS * 3, g_s6_dest, bytes);
  g_s6_pending = 1;
  mark("MARK-s06-accum-caught.txt");
}

static void zs6_dump(void);

static void __cdecl zz_s6_xform(void *mesh, float a, float b, float c) {
  unsigned *m = (unsigned *)mesh;
  int order, row; unsigned ms;
  real_s6_xform(mesh, a, b, c);
  if (!g_s6 || g_s6_done || !g_s6_pending || g_s6_events >= ZS6_EVENTS) return;
  g_s6_pending = 0;
  if (!m || (void *)m[0] != g_s6_record) return;
  memcpy(g_s6_transformed + (size_t)g_s6_events * ZS6_MAX_POINTS * 3, g_s6_dest,
         (size_t)g_s6_count * 12);
  zfm_now(&order, &row, &ms);
  {
    float *slot = g_s6_calls + (size_t)g_s6_events * 8;
    slot[0] = (float)(int)m[7];                 /* mesh+0x1c, the mode         */
    slot[1] = *(float *)&m[2];                  /* mesh+0x08, centerY          */
    slot[2] = a;                                /* argument 2                  */
    slot[3] = b;                                /* argument 3                  */
    slot[4] = c;                                /* argument 4                  */
    slot[5] = (float)*(int *)0x0041f1d0u;       /* effect row                  */
    slot[6] = (float)order;
    slot[7] = (float)row;
  }
  g_s6_events += 1;
  if (g_s6_events >= ZS6_EVENTS) zs6_dump();
}

static void zs6_dump(void) {
  unsigned layout[9];
  size_t span = (size_t)g_s6_count * 12;
  size_t stride = (size_t)ZS6_MAX_POINTS * 3;
  unsigned e;
  static float packed[ZS6_EVENTS * ZS6_MAX_POINTS * 3];
  if (!g_dump || g_s6_done) return;
  layout[0] = g_s6_count;
  layout[1] = g_s6_events;
  layout[2] = (unsigned)(g_s6_mask != NULL);
  layout[3] = (unsigned)g_s6_poison;
  layout[4] = ZS6_POISON_WORD;
  layout[5] = (unsigned)(g_s6_source != g_s6_dest);
  layout[6] = 12;                                  /* bytes per point          */
  layout[7] = ZS6_EVENTS;
  layout[8] = g_s6_poisoned;
  if (!zwrite("s06-accum-source.f32", g_s6_source, span)) return;
  for (e = 0; e < g_s6_events; e += 1)
    memcpy((char *)packed + e * span, g_s6_before + (size_t)e * stride, span);
  if (!zwrite("s06-accum-before.f32", packed, (size_t)g_s6_events * span)) return;
  for (e = 0; e < g_s6_events; e += 1)
    memcpy((char *)packed + e * span, g_s6_deformed + (size_t)e * stride, span);
  if (!zwrite("s06-accum-deformed.f32", packed, (size_t)g_s6_events * span)) return;
  for (e = 0; e < g_s6_events; e += 1)
    memcpy((char *)packed + e * span, g_s6_transformed + (size_t)e * stride, span);
  if (!zwrite("s06-accum-transformed.f32", packed, (size_t)g_s6_events * span)) return;
  if (!zwrite("s06-accum-calls.f32", g_s6_calls, (size_t)g_s6_events * 8 * 4)) return;
  /* LAST, because the harness polls for it. */
  if (!zwrite("s06-accum-layout.u32", layout, sizeof(layout))) return;
  g_s6_done = 1;
  mark("MARK-s06-accum-dumped.txt");
}

/* Section 06's last frame is effect row 1983 (order 30, row 63). A window that
   opens near the end can hold fewer than ZS6_EVENTS frames, and a probe that
   only writes on a full buffer would then write nothing at all -- so the frame
   hook flushes whatever was captured once the section is over. */
static void zs6_flush(void) {
  if (!g_s6 || g_s6_done || !g_s6_events) return;
  if (*(int *)0x0041f1d0u <= 1983) return;
  zs6_dump();
}

static void zs6_install(void) {
  real_s6_regen = (void (__cdecl *)(void *))
    patch_call(ZS6_SITE_REGEN, ZS6_FUN_REGEN, (void *)zz_s6_regen);
  real_s6_xform = (void (__cdecl *)(void *, float, float, float))
    patch_call(ZS6_SITE_XFORM, ZS6_FUN_XFORM, (void *)zz_s6_xform);
  /* Both or neither: one hook alone would pair a snapshot with the wrong call. */
  if (real_s6_regen && real_s6_xform) mark("MARK-s06-accum-patched.txt");
}

static void zdump_frame(const BYTE *bits) {
  char path[MAX_PATH + 64];
  FILE *f;
  int order, row; unsigned ms;
  unsigned idx = g_frames - 1;

  /* THE ONE READING THAT IS ABOUT THE RASTER CODE. Every waveOutGetPosition in
     the first run of this probe arrived on the MIXER thread, so those rows
     measure the wrong x87 state. Presentation is the main loop's own thread and
     this point is downstream of every triangle the frame drew, so the word read
     here is the word the raster code just ran under. Guarded: with
     ZILOG_DUMP_FPUCW unset zcw_note returns before touching anything. */
  if (g_cw && zcw_scheduled(g_frames)) zcw_note("present", g_frames, 1);

  zfm_now(&order, &row, &ms);
  zdump_section03_mesh();
  zs6_flush();
  /* THE WINDOW IS IN REAL MILLISECONDS, the quantity the caller addresses by,
     and NOT in MiniFMOD's counter. They differ by 5.3% (fmodMs is ticks *
     trunc(2500/bpm)), so a window given in one and tested in the other silently
     selects a different span — asking for 34300..35200 real selected nothing at
     all, because that range in fmod units lies past the end of the run. */
  const unsigned realMs = zv_target_ms(idx);
  if (g_dump && bits && realMs >= g_from_ms && realMs <= g_to_ms) {
    sprintf(path, "%s/f%06u.bgra", g_dump_dir, idx);
    f = fopen(path, "wb");
    if (f) { fwrite(bits, 1, ZFB_BYTES, f); fclose(f); }
    /* The index carries what the module ACTUALLY reached, never what we asked
       for. A frame that claims an instant it did not reach is the failure this
       whole design is built to make impossible. */
    if (g_index) {
      fprintf(g_index, "%u %u %u %d %d %d %d %.6f %.6f %.6f %u %u %u\n",
              idx, zv_target_ms(idx), ms, order, row,
              order * 64 + row, order * 100 + row,
              ZTB_MODULESECONDS, ZTB_SHOWROWS, ZTB_SECTIONBASE,
              ZFM_MIXRATE, ZFM_BLOCKSAMP, ZFM_RINGTOTAL);
      fflush(g_index);
    }
  }
  if (g_dump_grid && g_grid && realMs >= g_from_ms && realMs <= g_to_ms) {
    char gp[MAX_PATH + 64];
    FILE *gf;
    sprintf(gp, "%s/g%06u.grid", g_dump_dir, idx);
    gf = fopen(gp, "wb");
    if (gf) { fwrite(g_grid, 1, ZGRID_BYTES, gf); fclose(gf); }
  }
  if (g_dump_s04_field && !g_s04_done && g_grid && g_s04_table &&
      ZS4_SCRATCH_BASE && order >= ZS4_ORDER_LO && order <= ZS4_ORDER_HI &&
      (!g_s04_t_min_set || ZTB_SHOWROWS >= g_s04_t_min)) {
    char p4[MAX_PATH + 64];
    FILE *o;
    int wrote = 1;
    sprintf(p4, "%s/s04-field-grid.i32", g_dump_dir);
    o = fopen(p4, "wb");
    if (o) { wrote &= (fwrite(g_grid, 1, ZGRID_BYTES, o) == ZGRID_BYTES); fclose(o); } else wrote = 0;
    sprintf(p4, "%s/s04-field-warp.u16", g_dump_dir);
    o = fopen(p4, "wb");
    if (o) { wrote &= (fwrite(g_s04_table, 1, ZS4_TABLE_BYTES, o) == ZS4_TABLE_BYTES); fclose(o); } else wrote = 0;
    sprintf(p4, "%s/s04-field-texture.bgra", g_dump_dir);
    o = fopen(p4, "wb");
    if (o) {
      wrote &= (fwrite(ZS4_SCRATCH_BASE + ZS4_TEX_OFFSET, 1, ZS4_TEX_BYTES, o) == ZS4_TEX_BYTES);
      fclose(o);
    } else wrote = 0;
    /* T IS THE SECTION-LOCAL CLOCK IN ROWS (clock-T-evidence.json), which is
       the sole input of FUN_00415f2d. Recorded as raw IEEE-754 bits as well as
       text, because a port that reproduces the grid to the last bit has to
       start from the same double. */
    sprintf(p4, "%s/s04-field-clock.txt", g_dump_dir);
    o = fopen(p4, "w");
    if (o) {
      double t = ZTB_SHOWROWS;
      unsigned bits[2];
      memcpy(bits, &t, sizeof bits);
      { unsigned lo = bits[0], hi = bits[1];
      fprintf(o, "# frame order row effectRow T_bits_hi T_bits_lo T sectionBase moduleSeconds\n"
                 "%u %d %d %d %08x %08x %.17g %.17g %.17g\n",
              idx, order, row, order * 64 + row, hi, lo,
              t, ZTB_SECTIONBASE, ZTB_MODULESECONDS); }
      fclose(o);
    } else wrote = 0;
    if (wrote) { g_s04_done = 1; mark("MARK-s04-field-dumped.txt"); }
  }
  if (g_frame_limit && g_frames >= g_frame_limit) {
    if (g_index) fclose(g_index);
    ExitProcess(0);
  }
  if (g_vclock) {
    /* Advance to the next instant, then wait for the mixer to settle there. */
    unsigned target = zv_target_ms(g_frames);
    int want = zfm_play_block(target);
    DWORD deadline = GetTickCount() + g_barrier_ms;
    if (want >= 0) {
      for (;;) {
        if (ZFM_WRITEIDX == want) break;
        if (GetTickCount() > deadline) {
          int o2, r2; unsigned now;
          zfm_now(&o2, &r2, &now);
          {
            FILE *e = fopen("MARK-BARRIER-TIMEOUT.txt", "a");
            if (e) {
              fprintf(e, "frame=%u target_ms=%u want_block=%d writeIdx=%d "
                         "readIdx=%d last_ms=%u order=%d row=%d total=%u blk=%u\n",
                      g_frames, target, want, ZFM_WRITEIDX, ZFM_READIDX,
                      now, o2, r2, ZFM_RINGTOTAL, ZFM_BLOCKSAMP);
              fclose(e);
            }
          }
          zabort("barrier timeout: the mixer never settled at the requested block");
        }
        Sleep(1);   /* Sleep(0) does not reliably yield to the mixer thread here */
      }
    }
  }
}

/* ------------------------------------------------------------------------
 * SYNTHETIC DIRECTDRAW
 *
 * The demo reaches DirectDraw through LoadLibraryA("ddraw.dll") /
 * GetProcAddress("DirectDrawCreate") -- there is no static ddraw import. So we
 * do not ship a file called ddraw.dll and we do not forward: we patch those two
 * IAT slots and hand back an implementation of our own. That removes Wine's DLL
 * search order, the builtin/native negotiation and the COM-forwarding problem
 * (a proxy cannot forward through an export -- after DirectDrawCreate every
 * call is a vtable dispatch on an object the proxy never sees) all at once.
 *
 * It also buys the two things the oracle actually needs:
 *   - GetPixelFormat reports 32bpp 0xFF0000/0xFF00/0xFF, which steers the
 *     converter selector at FUN_00406120 to its memcpy branch, so the bytes
 *     handed to Unlock are the demo's own framebuffer verbatim;
 *   - Lock reports lPitch 1280 on a 320x200 surface, so the buffer is a
 *     contiguous 256,000 bytes -- exactly the 0x3e800 allocation PIPELINE.md
 *     records for framebuffers A and B.
 *
 * SLOT LAYOUT COMES FROM ddraw-callsites.json, which measures every dispatched
 * offset and its argument width at the call site. Nothing here is transcribed
 * from a DirectDraw header. Slots the demo never dispatches are filled with an
 * aborting thunk: it never returns, so its stack width cannot be wrong, and an
 * unexpected call becomes a loud crash naming the slot instead of silent
 * corruption.
 *
 * The DDSURFACEDESC field offsets are confirmed by the demo's OWN reads in
 * ptc_update: it takes the pitch from ddsd+0x10 and the surface pointer from
 * ddsd+0x24 (0x00405ceb..0x00405d33).
 * --------------------------------------------------------------------- */

#define DD_OK 0
#define DDERR_GENERIC 0x80004005

/* DDSURFACEDESC offsets, confirmed at 0x00405ceb..0x00405d33. */
#define DDSD_SIZE          0x6c
#define DDSD_OFF_PITCH     0x10
#define DDSD_OFF_SURFACE   0x24
#define DDSD_OFF_PIXFMT    0x48

typedef struct zsurface {
  void **vtbl;
  BYTE *bits;
  int is_primary;
} zsurface;

typedef struct { void **vtbl; } zobject;

static zsurface g_primary, g_back, g_offscreen;
static zobject  g_ddraw, g_clipper;
static void *g_dd_vtbl[32];
static void *g_surf_vtbl[40];
static void *g_clip_vtbl[16];

static void zabort(const char *what) {
  FILE *f = fopen("MARK-ABORT.txt", "a");
  if (f) { fprintf(f, "%s\n", what); fclose(f); }
  abort();
}
/* One aborting thunk per unimplemented slot would need 40 symbols; one shared
   thunk is enough because it never returns. */
static HRESULT WINAPI zz_unimplemented(void) { zabort("unimplemented ddraw slot"); return DDERR_GENERIC; }

static ULONG   WINAPI zz_AddRef(void *self) { (void)self; return 1; }
static ULONG   WINAPI zz_Release(void *self) { (void)self; return 0; }
static HRESULT WINAPI zz_QueryInterface(void *self, const void *iid, void **out) {
  (void)iid; if (out) *out = self; return DD_OK;
}
static HRESULT WINAPI zz_SetCooperativeLevel(void *self, HWND w, DWORD f) {
  (void)self; (void)w; (void)f; return DD_OK;
}
static HRESULT WINAPI zz_SetDisplayMode(void *self, DWORD w, DWORD h, DWORD bpp) {
  (void)self; (void)w; (void)h; (void)bpp; return DD_OK;
}
static HRESULT WINAPI zz_RestoreDisplayMode(void *self) { (void)self; return DD_OK; }
static HRESULT WINAPI zz_Restore(void *self) { (void)self; return DD_OK; }
static HRESULT WINAPI zz_SetClipper(void *self, void *c) { (void)self; (void)c; return DD_OK; }
static HRESULT WINAPI zz_SetHWnd(void *self, DWORD f, HWND w) { (void)self; (void)f; (void)w; return DD_OK; }
static HRESULT WINAPI zz_CreateClipper(void *self, DWORD f, void **out, void *outer) {
  (void)self; (void)f; (void)outer;
  if (out) *out = &g_clipper;
  return DD_OK;
}
/* Every CreateSurface hands back a real 320x200x4 buffer. Which one matters:
   the demo asks for a primary first and then either a back buffer (via
   GetAttachedSurface) or an offscreen one, and ptc_update locks whichever
   landed in 0x0041f274. Giving each its own memory keeps a Blt from aliasing. */
static HRESULT WINAPI zz_CreateSurface(void *self, void *desc, void **out, void *outer) {
  (void)self; (void)desc; (void)outer;
  if (!out) return DDERR_GENERIC;
  if (!g_primary.bits) { *out = &g_primary; }
  else if (!g_offscreen.bits) { *out = &g_offscreen; }
  else { *out = &g_offscreen; }
  {
    zsurface *s = (zsurface *)*out;
    if (!s->bits) {
      s->vtbl = g_surf_vtbl;
      s->bits = (BYTE *)calloc(1, ZFB_BYTES);
      if (!s->bits) return DDERR_GENERIC;
    }
  }
  return DD_OK;
}
static HRESULT WINAPI zz_GetAttachedSurface(void *self, void *caps, void **out) {
  (void)self; (void)caps;
  if (!g_back.bits) {
    g_back.vtbl = g_surf_vtbl;
    g_back.bits = (BYTE *)calloc(1, ZFB_BYTES);
    if (!g_back.bits) return DDERR_GENERIC;
  }
  if (out) *out = &g_back;
  return DD_OK;
}
/* 32bpp RGB, which is what steers FUN_00406120 to the memcpy converter. */
static HRESULT WINAPI zz_GetPixelFormat(void *self, void *pf) {
  DWORD *p = (DWORD *)pf;
  (void)self;
  if (!p) return DDERR_GENERIC;
  p[0] = 32;          /* dwSize */
  p[1] = 0x40;        /* dwFlags = DDPF_RGB, tested at 0x0040588d */
  p[2] = 0;           /* dwFourCC */
  p[3] = 32;          /* dwRGBBitCount */
  p[4] = 0x00ff0000;  /* R */
  p[5] = 0x0000ff00;  /* G */
  p[6] = 0x000000ff;  /* B */
  p[7] = 0;           /* alpha */
  return DD_OK;
}
static HRESULT WINAPI zz_Lock(void *self, void *rect, void *desc, DWORD flags, HANDLE ev) {
  zsurface *s = (zsurface *)self;
  BYTE *d = (BYTE *)desc;
  (void)flags; (void)ev;
  /* lpDestRect is NULL at the only Lock site (0x00405cd8): always full-surface,
     so one Lock/Unlock pair is exactly one frame. Anything else is a surprise. */
  if (rect) zabort("Lock with a non-NULL rect");
  if (!d || !s || !s->bits) return DDERR_GENERIC;
  *(DWORD *)(d + DDSD_OFF_PITCH) = ZFB_PITCH;
  *(void **)(d + DDSD_OFF_SURFACE) = s->bits;
  return DD_OK;
}
static HRESULT WINAPI zz_Unlock(void *self, void *p) {
  zsurface *s = (zsurface *)self;
  (void)p;
  g_frames += 1;
  if (g_mark && (g_frames <= 3 || g_frames % 20 == 0)) {
    FILE *f = fopen("MARK-unlock.txt", "a");
    if (f) {
      int order, row; unsigned ms;
      zfm_now(&order, &row, &ms);
      fprintf(f, "frame=%u self=%p bits=%p w=%d h=%d conv=%p "
                 "order=%d row=%d ms=%u readIdx=%d timeinfo=%p\n",
              g_frames, self, (void *)(s ? s->bits : NULL),
              ZTP_WIDTH, ZTP_HEIGHT, ZTP_CONVERTER,
              order, row, ms, ZFM_READIDX, (void *)ZFM_TIMEINFO);
      fclose(f);
    }
  }
  zdump_frame(s ? s->bits : NULL);
  return DD_OK;
}
static HRESULT WINAPI zz_Blt(void *self, void *dr, void *src, void *sr, DWORD f, void *fx) {
  (void)self; (void)dr; (void)src; (void)sr; (void)f; (void)fx; return DD_OK;
}
static HRESULT WINAPI zz_Flip(void *self, void *target, DWORD flags) {
  (void)self; (void)target; (void)flags; return DD_OK;
}

static void zz_build_vtables(void) {
  size_t i;
  for (i = 0; i < sizeof(g_dd_vtbl) / sizeof(g_dd_vtbl[0]); i++) g_dd_vtbl[i] = (void *)zz_unimplemented;
  for (i = 0; i < sizeof(g_surf_vtbl) / sizeof(g_surf_vtbl[0]); i++) g_surf_vtbl[i] = (void *)zz_unimplemented;
  for (i = 0; i < sizeof(g_clip_vtbl) / sizeof(g_clip_vtbl[0]); i++) g_clip_vtbl[i] = (void *)zz_unimplemented;
  /* offsets from ddraw-callsites.json; index = offset/4 */
  g_dd_vtbl[0x00 / 4] = (void *)zz_QueryInterface;
  g_dd_vtbl[0x04 / 4] = (void *)zz_AddRef;
  g_dd_vtbl[0x08 / 4] = (void *)zz_Release;
  g_dd_vtbl[0x10 / 4] = (void *)zz_CreateClipper;
  g_dd_vtbl[0x18 / 4] = (void *)zz_CreateSurface;
  g_dd_vtbl[0x4c / 4] = (void *)zz_RestoreDisplayMode;
  g_dd_vtbl[0x50 / 4] = (void *)zz_SetCooperativeLevel;
  g_dd_vtbl[0x54 / 4] = (void *)zz_SetDisplayMode;

  g_surf_vtbl[0x00 / 4] = (void *)zz_QueryInterface;
  g_surf_vtbl[0x04 / 4] = (void *)zz_AddRef;
  g_surf_vtbl[0x08 / 4] = (void *)zz_Release;
  g_surf_vtbl[0x14 / 4] = (void *)zz_Blt;
  g_surf_vtbl[0x2c / 4] = (void *)zz_Flip;
  g_surf_vtbl[0x30 / 4] = (void *)zz_GetAttachedSurface;
  g_surf_vtbl[0x54 / 4] = (void *)zz_GetPixelFormat;
  g_surf_vtbl[0x64 / 4] = (void *)zz_Lock;
  g_surf_vtbl[0x6c / 4] = (void *)zz_Restore;
  g_surf_vtbl[0x70 / 4] = (void *)zz_SetClipper;
  g_surf_vtbl[0x80 / 4] = (void *)zz_Unlock;

  g_clip_vtbl[0x00 / 4] = (void *)zz_QueryInterface;
  g_clip_vtbl[0x04 / 4] = (void *)zz_AddRef;
  g_clip_vtbl[0x08 / 4] = (void *)zz_Release;
  g_clip_vtbl[0x20 / 4] = (void *)zz_SetHWnd;

  g_ddraw.vtbl = g_dd_vtbl;
  g_clipper.vtbl = g_clip_vtbl;
  g_primary.vtbl = g_surf_vtbl; g_primary.is_primary = 1;
  g_back.vtbl = g_surf_vtbl;
  g_offscreen.vtbl = g_surf_vtbl;
}

static HRESULT WINAPI zz_DirectDrawCreate(void *guid, void **out, void *outer) {
  (void)guid; (void)outer;
  mark("MARK-DirectDrawCreate.txt");
  zz_build_vtables();
  if (!g_primary.bits) g_primary.bits = (BYTE *)calloc(1, ZFB_BYTES);
  if (out) *out = &g_ddraw;
  return DD_OK;
}

/* LoadLibraryA/GetProcAddress interception. The sentinel is never dereferenced
   as a module: GetProcAddress compares against it and FreeLibrary swallows it. */
#define ZDD_SENTINEL ((HMODULE)(UINT_PTR)0x5A11D000u)
static HMODULE (WINAPI *real_LoadLibraryA)(LPCSTR);
static FARPROC (WINAPI *real_GetProcAddress)(HMODULE, LPCSTR);
static BOOL    (WINAPI *real_FreeLibrary)(HMODULE);

static HMODULE WINAPI zz_LoadLibraryA(LPCSTR name) {
  if (name && _stricmp(name, "ddraw.dll") == 0) {
    mark("MARK-ddraw-intercepted.txt");
    return ZDD_SENTINEL;
  }
  return real_LoadLibraryA ? real_LoadLibraryA(name) : NULL;
}
static FARPROC WINAPI zz_GetProcAddress(HMODULE m, LPCSTR fn) {
  if (m == ZDD_SENTINEL) {
    if (fn && _stricmp(fn, "DirectDrawCreate") == 0) return (FARPROC)zz_DirectDrawCreate;
    return NULL;
  }
  return real_GetProcAddress ? real_GetProcAddress(m, fn) : NULL;
}
static BOOL WINAPI zz_FreeLibrary(HMODULE m) {
  if (m == ZDD_SENTINEL) return TRUE;
  return real_FreeLibrary ? real_FreeLibrary(m) : FALSE;
}

/* THE WARP GRID, caught by its allocation rather than by chasing a pointer.
 *
 * Both grid generators write into one 0x31f8 buffer, and its pointer lives in a
 * STACK LOCAL of main ([ESP+0x80] at 0x00402001) — not a global, so it cannot be
 * read the way the clock is. But the buffer is allocated once, through
 * `operator new`, which IS an import, and `PUSH 0x31f8` occurs exactly once in
 * the image. So hooking the allocation identifies it unambiguously without
 * patching any code: an interface hook, not a coincidence.
 *
 * Dumping the GRID rather than the frame is the point. Whole-frame diffing says
 * a stage is wrong and never which one; this is the stage. */
static void *(__cdecl *real_operator_new)(unsigned) = NULL;
static void *__cdecl zz_operator_new(unsigned size) {
  UINT_PTR caller = (UINT_PTR)__builtin_return_address(0);
  void *p = real_operator_new ? real_operator_new(size) : NULL;
  if (p && size == ZGRID_BYTES && !g_grid) {
    g_grid = p;
    mark("MARK-grid-caught.txt");
  }
  if (p && g_dump_s04_field && size == ZS4_TABLE_BYTES && !g_s04_table) {
    g_s04_table = p;
    mark("MARK-s04-table-caught.txt");
  }
  if (p && g_dump_s3_mesh) {
    if (caller == ZS3_RET_POINTS && size == ZS3_POINTS_BYTES) g_s3_points = p;
    else if (caller == ZS3_RET_EDGES && size == ZS3_EDGES_BYTES) g_s3_edges = p;
    else if (caller == ZS3_RET_OBJECT && size == 0x54) g_s3_object = p;
    else if (caller == ZS3_RET_TRANSFORMED && size == ZS3_POINTS_BYTES)
      g_s3_transformed = p;
    else if (caller == ZS3_RET_PROJECTED && size == ZS3_EDGES_BYTES)
      g_s3_projected = p;
    if (g_s3_points && g_s3_edges && g_s3_object &&
        g_s3_transformed && g_s3_projected)
      mark("MARK-section03-mesh-caught.txt");
  }
  return p;
}

/* main()'s first act is DialogBoxParamA (0x0041d0b8, one call site) and a zero
 * return exits immediately. Forcing 1 without running the dialog leaves the
 * .data defaults standing, which is DETERMINISTIC — no xdotool, no wall-clock
 * race, no dependence on which control is the default pushbutton. */
static INT_PTR WINAPI fake_DialogBoxParamA(HINSTANCE inst, LPCSTR tmpl,
                                           HWND owner, DLGPROC proc,
                                           LPARAM param) {
  (void)inst; (void)tmpl; (void)owner; (void)proc; (void)param;
  mark("MARK-DialogBoxParamA.txt");
  return 1;
}

/* ------------------------------------------------------------------------
 * MODE 4 PROBE  (ZILOG_DUMP_MODE4=1)
 *
 * WHY THIS ONE PATCHES CODE. Every other hook in this file is an INTERFACE
 * hook: the thing it wants to see crosses an import. Mode 4's dispatcher body
 * at 0x0040b7e9 crosses nothing — FUN_0040b23b, FUN_0040b364 and the three
 * rasterizers are all internal, and the fact under test (WHICH rasterizer the
 * submode at state+0x20 actually selects when section 11 dispatches mode 4) is
 * decided by a stack slot no earlier section is observed to write. So this
 * probe rewrites the rel32 displacement of FOUR call instructions, and only
 * those four. They are all inside the mode-4 body, so no other dispatch mode,
 * and no other caller of the same callees, is affected.
 *
 * The rewrite is checked, not assumed: zm4_patch_call refuses unless the site
 * already holds E8 with a displacement that resolves to the expected target.
 * A refusal drops MARK-mode4-patch-failed.txt and the run is a failure, never
 * a silently unhooked pass — the same rule patch_slot() follows for the IAT.
 *
 * WHAT IT RECORDS. On the first mode-4 dispatch: the mesh's own arrays before
 * the cull (projected xy, texture uv, face triples, per-face signed areas) and
 * the visible list and depth keys after it, then every rasterizer call of that
 * frame with its 48 written argument bytes. Record +0x10 of each 20-byte vertex
 * is deliberately NOT dumped: the dispatcher never writes it, so it is
 * uninitialised stack and would make the artifact irreproducible.
 *
 * No heap address is ever written to a file. arg2 is recorded only as "same
 * pointer as the first call", which is the property the port must reproduce.
 * --------------------------------------------------------------------- */
#define ZM4_SITE_B364   0x0040b7f2u
#define ZM4_SITE_D86F   0x0040b89du
#define ZM4_SITE_DFA4   0x0040b8b6u
#define ZM4_SITE_D5DC   0x0040b8c7u
#define ZM4_FUN_B364    0x0040b364u
#define ZM4_FUN_D86F    0x0040d86fu
#define ZM4_FUN_DFA4    0x0040dfa4u
#define ZM4_FUN_D5DC    0x0040d5dcu
#define ZM4_MAX_CALLS   16384u
#define ZM4_MAX_COUNT   65536u
#define ZM4_REC_BYTES   60u          /* callee, arg2Stable, arg3, 48 arg bytes */

static int      g_m4 = 0;            /* the probe is enabled */
static int      g_m4_state = 0;      /* 0 = waiting, 1 = recording, 2 = written */
static unsigned g_m4_verts = 0, g_m4_faces = 0, g_m4_visible = 0;
static void    *g_m4_arg2_first = NULL;
static unsigned g_m4_calls = 0;
static unsigned char *g_m4_rec = NULL;
static unsigned *g_m4_projxy = NULL, *g_m4_uv = NULL, *g_m4_face = NULL;
static unsigned *g_m4_area = NULL, *g_m4_vis = NULL, *g_m4_key = NULL;

static void (__cdecl *real_b364)(void *) = NULL;
static void (__cdecl *real_d86f)(void *, void *) = NULL;
static void (__cdecl *real_dfa4)(void *, void *, int) = NULL;
static void (__cdecl *real_d5dc)(void *, void *) = NULL;

static int zm4_patch_call(UINT_PTR site, UINT_PTR expect, void *replacement) {
  unsigned char *p = (unsigned char *)site;
  DWORD old;
  int rel;
  if (p[0] != 0xE8) return 0;
  memcpy(&rel, p + 1, 4);
  if ((UINT_PTR)(site + 5 + (INT_PTR)rel) != expect) return 0;
  if (!VirtualProtect(p, 5, PAGE_EXECUTE_READWRITE, &old)) return 0;
  rel = (int)((INT_PTR)(UINT_PTR)replacement - (INT_PTR)(site + 5));
  memcpy(p + 1, &rel, 4);
  VirtualProtect(p, 5, old, &old);
  FlushInstructionCache(GetCurrentProcess(), p, 5);
  return 1;
}

static unsigned *zm4_copy(const void *src, unsigned dwords) {
  unsigned *out;
  if (!src || !dwords) return NULL;
  out = (unsigned *)malloc(dwords * 4u);
  if (out) memcpy(out, src, dwords * 4u);
  return out;
}

static void zm4_write(const char *name, const void *data, unsigned bytes) {
  char path[MAX_PATH + 64];
  FILE *f;
  if (!data || !bytes) return;
  sprintf(path, "%s/%s", g_dump_dir, name);
  f = fopen(path, "wb");
  if (!f) return;
  fwrite(data, 1, bytes, f);
  fclose(f);
}

static void zm4_flush(void) {
  unsigned layout[10];
  unsigned i, callee = 0, mixed = 0, arg3 = 0xffffffffu, stable = 1;
  for (i = 0; i < g_m4_calls; i += 1) {
    unsigned c, a2, a3;
    memcpy(&c, g_m4_rec + i * ZM4_REC_BYTES, 4);
    memcpy(&a2, g_m4_rec + i * ZM4_REC_BYTES + 4, 4);
    memcpy(&a3, g_m4_rec + i * ZM4_REC_BYTES + 8, 4);
    if (!i) { callee = c; arg3 = a3; }
    else { if (c != callee) mixed = 1; if (a3 != arg3) arg3 = 0xfffffffeu; }
    if (!a2) stable = 0;
  }
  layout[0] = g_m4_verts;
  layout[1] = g_m4_faces;
  layout[2] = g_m4_visible;
  layout[3] = g_m4_calls;
  layout[4] = mixed ? 0u : callee;
  layout[5] = stable;
  layout[6] = arg3;
  layout[7] = g_m4_projxy != NULL;
  layout[8] = g_m4_uv != NULL;
  layout[9] = g_m4_face != NULL && g_m4_area != NULL && g_m4_vis != NULL && g_m4_key != NULL;
  zm4_write("mode4-projxy.f32", g_m4_projxy, g_m4_verts * 8u);
  zm4_write("mode4-uv.f32", g_m4_uv, g_m4_verts * 8u);
  zm4_write("mode4-faces.u32", g_m4_face, g_m4_faces * 12u);
  zm4_write("mode4-areas.i32", g_m4_area, g_m4_faces * 4u);
  zm4_write("mode4-visible.u32", g_m4_vis, g_m4_visible * 4u);
  zm4_write("mode4-keys.i32", g_m4_key, g_m4_visible * 4u);
  zm4_write("mode4-calls.bin", g_m4_rec, g_m4_calls * ZM4_REC_BYTES);
  zm4_write("mode4-layout.u32", layout, sizeof(layout));
  mark("MARK-mode4-dumped.txt");
}

static void zm4_record(unsigned callee, void *verts, void *arg2, unsigned arg3) {
  unsigned char *r;
  unsigned stable;
  if (g_m4_state != 1 || !g_m4_rec || g_m4_calls >= ZM4_MAX_CALLS) return;
  if (!g_m4_calls) g_m4_arg2_first = arg2;
  stable = (arg2 == g_m4_arg2_first);
  r = g_m4_rec + g_m4_calls * ZM4_REC_BYTES;
  memcpy(r, &callee, 4);
  memcpy(r + 4, &stable, 4);
  memcpy(r + 8, &arg3, 4);
  /* three 20-byte records, four written dwords each; +0x10 is the callee's. */
  memcpy(r + 12, (unsigned char *)verts + 0x00, 16);
  memcpy(r + 28, (unsigned char *)verts + 0x14, 16);
  memcpy(r + 44, (unsigned char *)verts + 0x28, 16);
  g_m4_calls += 1;
}

static void __cdecl zm4_b364(void *mesh) {
  unsigned *m = (unsigned *)mesh;
  if (g_m4_state == 1) { zm4_flush(); g_m4_state = 2; }
  if (g_m4_state == 0 && m) {
    g_m4_verts = m[0];                    /* mesh+0x00 */
    g_m4_faces = m[6];                    /* mesh+0x18 */
    if (g_m4_verts && g_m4_verts < ZM4_MAX_COUNT
        && g_m4_faces && g_m4_faces < ZM4_MAX_COUNT) {
      g_m4_projxy = zm4_copy((void *)(UINT_PTR)m[17], g_m4_verts * 2u);   /* +0x44 */
      g_m4_uv     = zm4_copy((void *)(UINT_PTR)m[18], g_m4_verts * 2u);   /* +0x48 */
      g_m4_face   = zm4_copy((void *)(UINT_PTR)m[7],  g_m4_faces * 3u);   /* +0x1c */
      g_m4_area   = zm4_copy((void *)(UINT_PTR)m[19], g_m4_faces);        /* +0x4c */
      g_m4_rec    = (unsigned char *)malloc(ZM4_MAX_CALLS * ZM4_REC_BYTES);
      mark("MARK-mode4-caught.txt");
    }
  }
  if (real_b364) real_b364(mesh);
  if (g_m4_state == 0 && m && g_m4_rec) {
    g_m4_visible = m[11];                                                 /* +0x2c */
    if (g_m4_visible <= g_m4_faces) {
      g_m4_vis = zm4_copy((void *)(UINT_PTR)m[10], g_m4_visible);         /* +0x28 */
      g_m4_key = zm4_copy((void *)(UINT_PTR)m[9],  g_m4_visible);         /* +0x24 */
    }
    g_m4_state = 1;
  }
}
static void __cdecl zm4_d86f(void *v, void *t) {
  zm4_record(ZM4_FUN_D86F, v, t, 0xffffffffu);
  if (real_d86f) real_d86f(v, t);
}
static void __cdecl zm4_dfa4(void *v, void *t, int pitch) {
  zm4_record(ZM4_FUN_DFA4, v, t, (unsigned)pitch);
  if (real_dfa4) real_dfa4(v, t, pitch);
}
static void __cdecl zm4_d5dc(void *v, void *t) {
  zm4_record(ZM4_FUN_D5DC, v, t, 0xffffffffu);
  if (real_d5dc) real_d5dc(v, t);
}

static void zm4_install(void) {
  int ok = 1;
  real_b364 = (void (__cdecl *)(void *))(UINT_PTR)ZM4_FUN_B364;
  real_d86f = (void (__cdecl *)(void *, void *))(UINT_PTR)ZM4_FUN_D86F;
  real_dfa4 = (void (__cdecl *)(void *, void *, int))(UINT_PTR)ZM4_FUN_DFA4;
  real_d5dc = (void (__cdecl *)(void *, void *))(UINT_PTR)ZM4_FUN_D5DC;
  ok &= zm4_patch_call(ZM4_SITE_B364, ZM4_FUN_B364, (void *)zm4_b364);
  ok &= zm4_patch_call(ZM4_SITE_D86F, ZM4_FUN_D86F, (void *)zm4_d86f);
  ok &= zm4_patch_call(ZM4_SITE_DFA4, ZM4_FUN_DFA4, (void *)zm4_dfa4);
  ok &= zm4_patch_call(ZM4_SITE_D5DC, ZM4_FUN_D5DC, (void *)zm4_d5dc);
  mark(ok ? "MARK-mode4-patched.txt" : "MARK-mode4-patch-failed.txt");
}

/* ------------------------------------------------------------------------
 * RECT MICRO-ORACLE  (ZILOG_DUMP_RECT=1)
 *
 * FUN_004114b4 is called from exactly two sites — 0x00402a1a (Section 04) and
 * 0x00402e62 (Section 05) — each guarded by cue bit 0x10. Its sixth argument is
 * a 0x2400-byte table of nine 256-entry int32 columns that FUN_00404d20
 * GENERATES at startup out of nine doubles through MSVCRT `_ftol`. That table is
 * generated data, so it is dumped rather than recomputed and asserted: it is the
 * only thing in this unit that can disagree with a JS re-derivation, because it
 * is where `_ftol`'s truncation, the x87 precision-control setting and the
 * 32-bit wrap of products above 2^31 all land.
 *
 * NOTHING IS CAUGHT AT ALLOCATION. The table pointer lives in a stack slot of
 * the root (frame slot 52, `[ESP+0x58]` at both call sites, written at
 * 0x004013d4) that Section 06 later reuses at 0x0040316e, so chasing the slot
 * would be wrong for half the show. The pointer the CALL actually passes is the
 * pointer the routine actually reads, so the trampoline dumps through THAT.
 *
 * ONE BEFORE/AFTER PAIR, WHOLE FRAMES. The per-pixel body is a pure function of
 * the destination pixel and the table, so one intercepted call is a complete
 * micro-oracle for it — and dumping the WHOLE 320x200 framebuffer either side,
 * rather than the rectangle, is what makes "no pixel outside the rectangle
 * changed" checkable. That is the half of the claim the argument log cannot
 * carry: the clamps at 0x004114d8/0x004114ef are asymmetric (y1 is clamped
 * against 0x13f, the X maximum) and the loops are do-while, so the bounds are
 * exactly where a plausible port goes wrong.
 *
 * The argument log runs on, over both sites, so the two callers' coordinate
 * formulas are measured across many frames and not at one lucky row.
 * --------------------------------------------------------------------- */
#define ZRECT_SITE_S04    0x00402a1au
#define ZRECT_SITE_S05    0x00402e62u
#define ZRECT_TARGET      0x004114b4u
#define ZRECT_TABLE_BYTES 0x2400u
#define ZRECT_MAX_CALLS   4096u
#define ZRECT_FIELDS      12u
#define ZRECT_S05_WANTED  8u
/* The cue byte the two call sites test with TEST AL,0x10, and the primary
   framebuffer pointer they pass as argument 1. Absolute reads, legitimate for
   the same reason as ZTP_CONVERTER: the image is RELOCS_STRIPPED. */
#define ZRECT_CUE     (*(unsigned *)0x0041f1a0u)
#define ZRECT_PRIMARY (*(void **)0x0041f1c4u)

static int      g_dump_rect = 0;
static void (__cdecl *real_rect)(void *, int, int, int, int, void *) = NULL;
static unsigned g_rect_calls = 0;
static unsigned g_rect_logged = 0;
static unsigned g_rect_overflow = 0;
static unsigned g_rect_s04 = 0, g_rect_s05 = 0;
static int      g_rect_pair = 0;
static int      g_rect_done = 0;
static unsigned g_rect_log[ZRECT_MAX_CALLS * ZRECT_FIELDS];
static unsigned char g_rect_before[ZFB_BYTES];

static void zdump_rect(void) {
  unsigned layout[12];
  if (g_rect_done || !g_dump) return;
  layout[0]  = g_rect_logged;
  layout[1]  = g_rect_calls;
  layout[2]  = ZRECT_FIELDS;
  layout[3]  = g_rect_overflow;
  layout[4]  = g_rect_s04;
  layout[5]  = g_rect_s05;
  layout[6]  = ZRECT_TABLE_BYTES;
  layout[7]  = ZFB_W;
  layout[8]  = ZFB_H;
  layout[9]  = g_frames;
  layout[10] = (unsigned)g_rect_pair;
  layout[11] = ZRECT_TARGET;
  if (!zwrite("rect-calls.u32", g_rect_log,
              (size_t)g_rect_logged * ZRECT_FIELDS * 4)) return;
  /* LAST, because the harness polls for it. */
  if (!zwrite("rect-layout.u32", layout, sizeof(layout))) return;
  g_rect_done = 1;
  mark("MARK-rect-dumped.txt");
}

static void zrect_hit(unsigned site, void *fb, int x1, int y1, int x2, int y2,
                      void *table) {
  int order, row;
  unsigned ms;
  int capture = (!g_rect_pair && g_dump && fb && table);
  zfm_now(&order, &row, &ms);
  if (g_rect_logged < ZRECT_MAX_CALLS) {
    unsigned *r = g_rect_log + g_rect_logged * ZRECT_FIELDS;
    r[0]  = site;
    r[1]  = (unsigned)x1;
    r[2]  = (unsigned)y1;
    r[3]  = (unsigned)x2;
    r[4]  = (unsigned)y2;
    r[5]  = (unsigned)order;
    r[6]  = (unsigned)row;
    r[7]  = ZRECT_CUE;
    r[8]  = (unsigned)(fb == ZRECT_PRIMARY);
    r[9]  = (unsigned)((UINT_PTR)table != 0);
    r[10] = g_frames;
    r[11] = ms;
    g_rect_logged += 1;
  } else {
    g_rect_overflow = 1;
  }
  g_rect_calls += 1;
  if (site == 0) g_rect_s04 += 1; else g_rect_s05 += 1;
  if (capture) memcpy(g_rect_before, fb, ZFB_BYTES);
  real_rect(fb, x1, y1, x2, y2, table);
  if (capture) {
    if (zwrite("rect-before.bgra", g_rect_before, ZFB_BYTES)
        && zwrite("rect-after.bgra", fb, ZFB_BYTES)
        && zwrite("rect-table.u32", table, ZRECT_TABLE_BYTES)) {
      g_rect_pair = 1 + (int)site;
      mark("MARK-rect-caught.txt");
    }
  }
  if (g_rect_pair && g_rect_s05 >= ZRECT_S05_WANTED) zdump_rect();
}

static void __cdecl zz_rect_s04(void *fb, int x1, int y1, int x2, int y2, void *t) {
  zrect_hit(0, fb, x1, y1, x2, y2, t);
}
static void __cdecl zz_rect_s05(void *fb, int x1, int y1, int x2, int y2, void *t) {
  zrect_hit(1, fb, x1, y1, x2, y2, t);
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID r) {
  (void)h; (void)r;
  if (reason != DLL_PROCESS_ATTACH) return TRUE;
  /* EARLIEST reading, before this DLL has done anything at all. The row is
     buffered: ZILOG_DUMP has not been parsed yet, so it reaches the file on the
     next reading. */
  g_cw = getenv("ZILOG_DUMP_FPUCW") != NULL;
  zcw_note("dllmain", 0, 1);
  g_mark = getenv("ZILOG_MARK") != NULL;
  mark("MARK-winmm-dllmain.txt");
  /* WHICH module are we in? `wine explorer /desktop=...` may host the demo in
     its own process, and GetModuleHandleA(NULL) then resolves EXPLORER, whose
     imports contain no DialogBoxParamA. Record the answer rather than reason
     about it. */
  if (g_mark) {
    char path[MAX_PATH]; FILE *f;
    if (GetModuleFileNameA(NULL, path, sizeof(path))
        && (f = fopen("MARK-mainmodule.txt", "a"))) {
      fprintf(f, "%s\n", path); fclose(f);
    }
  }
  if (getenv("ZILOG_SKIP_DIALOG")) {
    mark("MARK-skipdialog-requested.txt");
    if (patch_slot(SLOT_DialogBoxParamA, (void *)fake_DialogBoxParamA))
      mark("MARK-dialog-patched.txt");
    /* No marker means the patch did not install. Deliberately not fatal here —
       DllMain is the wrong place to die, and injection-check.sh is where an
       absence becomes an exit code. */
  }
  if (getenv("ZILOG_DDRAW")) {
    zz_build_vtables();
    real_LoadLibraryA   = (HMODULE (WINAPI *)(LPCSTR))
      patch_slot(SLOT_LoadLibraryA,   (void *)zz_LoadLibraryA);
    real_GetProcAddress = (FARPROC (WINAPI *)(HMODULE, LPCSTR))
      patch_slot(SLOT_GetProcAddress, (void *)zz_GetProcAddress);
    real_FreeLibrary    = (BOOL (WINAPI *)(HMODULE))
      patch_slot(SLOT_FreeLibrary,    (void *)zz_FreeLibrary);
    if (real_LoadLibraryA && real_GetProcAddress) mark("MARK-ddraw-patched.txt");
  }
  g_dump_grid = getenv("ZILOG_DUMP_GRID") != NULL;
  g_dump_s04_field = getenv("ZILOG_DUMP_S04_FIELD") != NULL;
  {
    /* By PRESENCE, deliberately: T = 0 is a legal instant, so "unset" and
       "zero" have to be different states or the default would quietly become a
       gate that is always open by accident rather than by decision. */
    const char *tmin = getenv("ZILOG_S04_T_MIN");
    if (tmin && tmin[0]) { g_s04_t_min = atof(tmin); g_s04_t_min_set = 1; }
  }
  g_dump_s3_mesh = getenv("ZILOG_DUMP_SECTION03_MESH") != NULL;
  g_dump_mode1 = getenv("ZILOG_DUMP_MODE1") != NULL;
  if (g_dump_mode1) {
    real_dispatch = (void (__cdecl *)(void *))
      patch_call(ZM1_SITE_DISPATCH, ZM1_TARGET_DISPATCH, (void *)zz_m1_dispatch);
    real_raster = (void (__cdecl *)(void *, void *))
      patch_call(ZM1_SITE_RASTER, ZM1_TARGET_RASTER, (void *)zz_m1_raster);
    /* Both or neither: a half-installed pair would dump records with no inputs
       or inputs with no records, and either one reads like a finding. */
    if (real_dispatch && real_raster) mark("MARK-mode1-patched.txt");
  }
  g_m4 = getenv("ZILOG_DUMP_MODE4") != NULL;
  if (g_m4) zm4_install();
  g_s6 = getenv("ZILOG_DUMP_S06_ACCUM") != NULL;
  {
    /* By VALUE, not by presence: the two arms differ only in this flag, and a
       control arm that also poisons makes the diff vacuously empty. */
    const char *poison = getenv("ZILOG_S06_POISON");
    const char *from = getenv("ZILOG_S06_FROM_ROW");
    g_s6_poison = poison && poison[0] && poison[0] != '0';
    if (from) g_s6_from_row = (unsigned)atoi(from);
  }
  if (g_s6) zs6_install();
  g_dump_rect = getenv("ZILOG_DUMP_RECT") != NULL;
  if (g_dump_rect) {
    /* One trampoline per site, so the site index in the log is the CALL that
       arrived and not an inference from the arguments. Both or neither: a
       half-installed pair would log Section 04 only and read like a finding
       about Section 05. */
    void *a = patch_call(ZRECT_SITE_S04, ZRECT_TARGET, (void *)zz_rect_s04);
    void *b = patch_call(ZRECT_SITE_S05, ZRECT_TARGET, (void *)zz_rect_s05);
    real_rect = (void (__cdecl *)(void *, int, int, int, int, void *))a;
    if (a && b && a == b) mark("MARK-rect-patched.txt");
  }
  if (g_dump_grid || g_dump_s3_mesh || g_dump_s04_field) {
    real_operator_new = (void *(__cdecl *)(unsigned))
      patch_slot(SLOT_OperatorNew, (void *)zz_operator_new);
    if (real_operator_new) mark("MARK-new-patched.txt");
  }
  if (getenv("ZILOG_NO_MMX")) {
    DWORD old;
    if (VirtualProtect((void *)0x0041e014u, sizeof(int), PAGE_READWRITE, &old)) {
      ZTP_USE_MMX = 0;
      VirtualProtect((void *)0x0041e014u, sizeof(int), old, &old);
      mark("MARK-nommx.txt");
    }
  }
  {
    const char *d = getenv("ZILOG_DUMP");
    const char *n = getenv("ZILOG_FRAMES");
    const char *sn = getenv("ZILOG_STEP_NUM"), *sd = getenv("ZILOG_STEP_DEN");
    const char *fm = getenv("ZILOG_FROM_MS"), *tm = getenv("ZILOG_TO_MS");
    const char *bm = getenv("ZILOG_BARRIER_MS");
    if (d) { strncpy(g_dump_dir, d, sizeof(g_dump_dir) - 1); g_dump = 1; }
    if (n) g_frame_limit = (unsigned)atoi(n);
    if (sn) { g_step_num = (unsigned)atoi(sn); g_step_den = sd ? (unsigned)atoi(sd) : 1; }
    if (g_step_num && g_step_den) { g_vclock = 1; mark("MARK-vclock.txt"); }
    if (fm) g_from_ms = (unsigned)atoi(fm);
    if (tm) g_to_ms = (unsigned)atoi(tm);
    if (bm) g_barrier_ms = (unsigned)atoi(bm);
    if (g_dump) {
      char ip[MAX_PATH + 32];
      sprintf(ip, "%s/frames.idx", g_dump_dir);
      g_index = fopen(ip, "w");
      if (g_index) fprintf(g_index,
        "# frame realMs fmodMs order row effectRow syncIndex moduleSeconds "
        "showRows sectionBase mixrate blockSamples ringTotal\n"
        "# realMs  = WALL TIME, the instant this frame was commanded at\n"
        "# fmodMs  = MiniFMOD's OWN counter, ticks * trunc(2500/bpm) = 5.3%% SLOW\n"
        "# THESE ARE DIFFERENT UNITS. Three successive wrong findings came from\n"
        "# reading one as the other; moduleSeconds and showRows derive from fmodMs.\n");
    }
  }
  return TRUE;
}

MMRESULT WINAPI waveOutOpen(LPHWAVEOUT o, UINT id, LPCWAVEFORMATEX f,
                            DWORD_PTR cb, DWORD_PTR inst, DWORD flags) {
  (void)id; (void)f; (void)cb; (void)inst; (void)flags;
  if (g_cw && !g_cw_open_logged) {
    g_cw_open_logged = 1;
    zcw_note("waveOutOpen", 1, 1);
  }
  mark("MARK-waveOutOpen.txt");
  if (o) *o = (HWAVEOUT)0x1234;
  return MMSYSERR_NOERROR;
}
MMRESULT WINAPI waveOutClose(HWAVEOUT h) { (void)h; mark("MARK-waveOutClose.txt"); return 0; }
MMRESULT WINAPI waveOutReset(HWAVEOUT h) { (void)h; mark("MARK-waveOutReset.txt"); return 0; }
MMRESULT WINAPI waveOutWrite(HWAVEOUT h, LPWAVEHDR w, UINT n) {
  (void)h; (void)w; (void)n; mark("MARK-waveOutWrite.txt"); return 0;
}
MMRESULT WINAPI waveOutPrepareHeader(HWAVEOUT h, LPWAVEHDR w, UINT n) {
  (void)h; (void)w; (void)n; mark("MARK-waveOutPrepareHeader.txt"); return 0;
}
MMRESULT WINAPI waveOutUnprepareHeader(HWAVEOUT h, LPWAVEHDR w, UINT n) {
  (void)h; (void)w; (void)n; return 0;
}
/* TIME_BYTES. Advance monotonically so the mixer thread makes progress; the
   probe only needs to see the call arrive. */
MMRESULT WINAPI waveOutGetPosition(HWAVEOUT h, LPMMTIME mmt, UINT n) {
  static DWORD pos = 0;
  (void)h; (void)n;
  if (g_cw) {
    g_cw_calls += 1;
    zcw_note("waveOutGetPosition", g_cw_calls, zcw_scheduled(g_cw_calls));
  }
  mark("MARK-waveOutGetPosition.txt");
  if (!mmt) return MMSYSERR_NOERROR;
  mmt->wType = TIME_BYTES;
  if (g_vclock) {
    /* 16-bit stereo at 44100: 176.4 bytes per millisecond. Computed in 64-bit
       and from the FRAME COUNTER, so the value is a pure function of how many
       frames have been presented and not of when this thread happened to ask. */
    unsigned long long ms = zv_target_ms(g_frames);
    mmt->u.cb = (DWORD)((ms * 44100ull * 4ull) / 1000ull);
  } else {
    mmt->u.cb = (pos += 44100 * 4 / 60);
  }
  return MMSYSERR_NOERROR;
}
