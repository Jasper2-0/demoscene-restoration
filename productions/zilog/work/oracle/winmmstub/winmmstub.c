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
 *   ZILOG_DUMP_SECTION03_MESH=1
 *                         capture FUN_0040cc9c's five allocations by exact
 *                         caller return address and dump its immutable points,
 *                         edges, and stable object-layout facts once complete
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

#define ZFB_W 320
#define ZFB_H 200
#define ZFB_PITCH (ZFB_W * 4)
#define ZFB_BYTES (ZFB_PITCH * ZFB_H)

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
static void *g_s3_points = NULL;
static void *g_s3_edges = NULL;
static void *g_s3_object = NULL;
static void *g_s3_transformed = NULL;
static void *g_s3_projected = NULL;
static int   g_dump_s3_mesh = 0;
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

static void zdump_frame(const BYTE *bits) {
  char path[MAX_PATH + 64];
  FILE *f;
  int order, row; unsigned ms;
  unsigned idx = g_frames - 1;

  zfm_now(&order, &row, &ms);
  zdump_section03_mesh();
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

BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID r) {
  (void)h; (void)r;
  if (reason != DLL_PROCESS_ATTACH) return TRUE;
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
  g_dump_s3_mesh = getenv("ZILOG_DUMP_SECTION03_MESH") != NULL;
  if (g_dump_grid || g_dump_s3_mesh) {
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
