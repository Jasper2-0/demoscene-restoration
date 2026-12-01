/* ctwinmm.c — a stand-in WINMM.dll for contour.exe that makes its show clock an input.
 *
 * PURPOSE / INVOCATION: built by this directory's Makefile into WINMM.dll, placed beside the exe
 *             and loaded native-first (WINEDLLOVERRIDES=winmm=n) by work/oracle/run.sh. contour.exe
 *             (sha256 390d2158…) is NOT modified: this is the WINMM it imports by name.
 * MODE:       RECORD — it replaces the original's audio device with a model and logs what it did.
 * OBSERVABLE: the 11 WINMM imports of contour.exe (objdump -p): waveOutGetNumDevs,
 *             waveOutGetDevCapsA, waveOutOpen, waveOutPrepareHeader, waveOutWrite,
 *             waveOutGetPosition, waveOutReset, waveOutUnprepareHeader, waveOutClose, timeSetEvent,
 *             timeKillEvent. Nothing else of WINMM is imported, so this DLL is the whole of it.
 *
 * WHY THE CLOCK IS THE DEVICE (disassembly of contour.exe, 2026-11-30):
 *   - The show clock is 0x402e00: (waveOutGetPosition(TIME_SAMPLES) * nBlockAlign + [0x44b120])
 *     / nBlockAlign / 44100, as an x87 double. [0x44b120] is set only by timeline event type 5
 *     (0x403da7: n * 176400, n seconds of 44.1 kHz 16-bit stereo) — the exe's own state.
 *     Its readers: the timeline at 0x403d01 (inside the frame function 0x403ce0) and the
 *     stopwatch object at 0x40e030 / 0x40e050. No wait-on-clock loop.
 *   - The audio is one 256 KiB WAVEHDR (0x44b148) written once with WHDR_BEGINLOOP|ENDLOOP and
 *     dwLoops = 0xffffffff (0x403354..0x4033ab), opened with CALLBACK_NULL. An MP3 decoder,
 *     0x403030 -> 0x403160 -> 0x4045f0, refills that ring up to 256 KiB ahead of the play
 *     position; it runs from timeSetEvent(50 ms, TIME_PERIODIC) (0x403111 -> 0x403410).
 *   - WinMain's loop (0x402d31): PeekMessageA (slot 0x43219c, read once into edi at 0x402d27,
 *     call 0x402d3a, return 0x402d3c), then the TIMELINE pass 0x403ce0, then Sleep(10). It draws
 *     nothing: every BeginScene and Flip of the show is on a second, render thread (run "threads":
 *     0104 drew 767 frames, WinMain's 0024 none), which reads the clock itself. Flip is called
 *     from 0x417a1b, holding one of the exe's own locks (lock class vtable 0x432388).
 *
 * THE MODEL:
 *   frame    — the render thread's Flip count: frame N is the picture presented by the Nth Flip.
 *   playUs   — microseconds since the first waveOutWrite (what real hardware calls the play
 *              position; waveOutReset zeroes it). Advanced one step right after each Flip (before
 *              the first Flip, there being no render thread, at each WinMain pass instead).
 *   samples  — round(playUs * nSamplesPerSec / 1e6), what waveOutGetPosition reports.
 *   barrier  — after advancing, the render thread waits until WinMain has begun and finished a
 *              timeline pass on the new time, so frame N+1 draws the effect the timeline chose for
 *              its time whatever the threads' speeds. It waits at its first release of the exe's
 *              locks after the Flip (waiting with the lock held deadlocked: run flip1).
 *   timer    — fired SYNCHRONOUSLY in WinMain's pass (the thread that sets and kills it), once for
 *              every period boundary playUs crossed: model time, not wall time. On Windows it
 *              runs on a timer thread; here the decoder is never ahead of or behind the clock.
 *   GUARDED patches (the slot must hold exactly the expected function, else NOT PATCHED is
 *   logged): the exe's import slots USER32!PeekMessageA and DDRAW!DirectDrawCreate, and the exe's
 *   lock class vtable [0] lock / [1] unlock. UNGUARDED, by vtable index into Wine's
 *   per-interface vtables: IDirectDraw::QueryInterface [0] -> IDirectDraw4::CreateSurface [6] ->
 *   IDirectDrawSurface4::Flip [11]; each logs PATCHED with the old pointer, and a TICK line per
 *   Flip is the evidence the Flip patch took.
 *   CHOICE, not a fact: playUs starts at 0 at the first waveOutWrite. Real hardware would be some
 *   time t>0 into playback by the next frame (the prefill decode and the timer setup lie
 *   between). That offset is UNKNOWN. Before the music opens, the timeline reads the clock
 *   through a closed handle; this DLL answers INVALHANDLE and leaves the MMTIME untouched, so
 *   0x4037c0 multiplies its uninitialised stack value. CHOICE: what a real driver or Wine's winmm
 *   writes there is not observed; the count is logged at the next waveOutOpen.
 *
 * UNITS / ENVIRONMENT:
 *   CT_STEP_US       playUs per frame (default 20000).
 *   CT_START_SECONDS fast-forward: before this playSeconds, advance by CT_FF_STEP_US instead
 *                    (default 250000), landing on it exactly.
 *   CT_HOLD_SECONDS  stop advancing at this playSeconds (the screen then shows a frozen show time).
 *   CT_TRACE         1 (default): one TICK line per frame on stderr — written by the render thread,
 *                    in order with its own +ddraw lines, so a trace can be cut by frame; 0: events.
 *   CT_D3D_FRAMES    a,b,c: those frames' Direct3D calls with values (d3dtrace.c).
 *   CT_GRAB_EVERY, CT_GRAB_FROM, CT_GRAB_TO, CT_GRAB_DIR: frame's front buffer to
 *                    <dir>\frame-NNNNN.raw (rows packed; 640x480 RGB565 in every run so far).
 * VALIDATION: unsupported requests (callbacks other than CALLBACK_NULL, timer flags other than
 *   TIME_PERIODIC/ONESHOT with a function callback, a second open device) are logged UNSUPPORTED
 *   and refused with an error code, never silently accepted. A barrier that waits 20 wall s logs
 *   BARRIER TIMEOUT; every TICK line carries the completed-barrier count. CT_NO_BARRIER=1 skips
 *   the wait (sabotage). The pre-Flip clock advance, if it ever moves a playing clock, is logged
 *   PRE-FLIP ADVANCE whatever CT_TRACE says. Determinism, 2026-11-30: runs pixA/pixB (unheld, step 20000, every 10th
 *   frame 1..391): all 40 grabs byte-identical between the runs, all 39 consecutive pairs differ;
 *   fullshow/fullshow2 (step 100000, the whole show to the exe's own exit at frame 1926): all 39
 *   grabs identical. With CT_NO_BARRIER=1 (nobarA/B) the runs diverge and fault at 0x404058.
 *   (work/re/NOTES.md "The oracle"; work/tools/compare-grabs.mjs.)
 * FALSE FINDING PREVENTED: a recording whose show time is whatever the emulated audio device
 *   made of wall time — under the null ALSA PCM the position raced ahead of the frames and the
 *   decoder (on Wine's timer thread) died at 0x404058 around 60 wall seconds (spike2). And a
 *   tick on WinMain's loop, which only makes HELD frames reproducible: the render thread drew
 *   whatever time it found.
 * LIMITATIONS: no audio is produced; the ring's bytes are not recorded. +ddraw
 *   traces print pointers, not vertex or matrix values: equal traces show equal call STRUCTURE
 *   only; the pixels are the value check.
 * STATUS: 2026-11-30, recorder.
 */
#include <windows.h>
#include <mmsystem.h>
#include <stdlib.h>
#include <ddraw.h>

#define VA_PEEK_RETURN 0x00402d3cu

static LONGLONG g_step = 20000, g_ff = 250000, g_start = 0, g_hold = -1;
static long g_trace = 1;
static LONGLONG g_playUs = 0;
static int g_open = 0, g_playing = 0;
static HWAVEOUT g_handle = 0;
static DWORD g_handleSeq = 0x4c00;
static DWORD g_rate = 44100, g_blockAlign = 4;
static long g_frame = 0, g_flips = 0;
static volatile LONG g_passes = 0;
static CRITICAL_SECTION g_cs;   /* the clock: advanced by one thread, read by both */
static int g_heldLogged = 0;
static long g_grabEvery = 0, g_grabFrom = 0, g_grabTo = 0x7fffffff, g_grabbed = 0;
static char g_grabDir[260] = "";
static LPWAVEHDR g_queued = NULL;

static UINT g_timerId = 0, g_timerSeq = 0x7100;
static LPTIMECALLBACK g_timerCb = NULL;
static DWORD_PTR g_timerUser = 0;
static UINT g_timerFlags = 0;
static LONGLONG g_timerPeriodUs = 0, g_timerNextUs = 0;

static BOOL (WINAPI *real_PeekMessageA)(LPMSG, HWND, UINT, UINT, UINT);

static void L(const char *fmt, ...) {
    /* ONE WriteFile per line: Wine's own trace lines go to the same fd from other threads, and a
     * line written in pieces gets theirs spliced into it. */
    char buf[600]; va_list ap; va_start(ap, fmt);
    int n = wsprintfA(buf, "[ctwinmm] %04lx ", GetCurrentThreadId());
    n += wvsprintfA(buf + n, fmt, ap); va_end(ap);
    buf[n++] = '\n';
    DWORD w; WriteFile(GetStdHandle(STD_ERROR_HANDLE), buf, n, &w, NULL);
}
/* a COM object's first word is its vtable pointer */
static void **vtbl(void *obj) { return *(void ***)obj; }
static LONGLONG envll(const char *name, LONGLONG def) {
    char b[64]; DWORD n = GetEnvironmentVariableA(name, b, sizeof b);
    return (n && n < sizeof b) ? _atoi64(b) : def;
}
static LONGLONG envsec_us(const char *name, LONGLONG def) {   /* seconds (decimal) -> us */
    char b[64]; DWORD n = GetEnvironmentVariableA(name, b, sizeof b);
    if (!n || n >= sizeof b) return def;
    return (LONGLONG)(atof(b) * 1e6 + 0.5);
}
static DWORD samples_now(void) { return (DWORD)((g_playUs * (LONGLONG)g_rate + 500000) / 1000000); }

/* ---- the frame tick -------------------------------------------------------------------- */
static void fire_timer(void) {
    /* every period boundary the model clock crossed, in order; a ONESHOT fires once */
    while (g_timerCb && g_timerNextUs <= g_playUs) {
        UINT id = g_timerId; LPTIMECALLBACK cb = g_timerCb;
        if (g_timerFlags & TIME_PERIODIC) g_timerNextUs += g_timerPeriodUs; else g_timerCb = NULL;
        cb(id, 0, g_timerUser, 0, 0);
        if (g_timerPeriodUs <= 0) break;
    }
}
/* One step of the model clock (under g_cs). */
static void advance(void) {
    if (!g_playing) return;
    if (g_start > 0 && g_playUs < g_start) {
        g_playUs += g_ff; if (g_playUs >= g_start) { g_playUs = g_start; L("FAST-FORWARD done frame=%ld playUs=%ld", g_frame, (long)g_playUs); }
    } else if (g_hold < 0 || g_playUs < g_hold) {
        g_playUs += g_step; if (g_hold >= 0 && g_playUs > g_hold) g_playUs = g_hold;
    } else if (!g_heldLogged) { g_heldLogged = 1; L("HELD frame=%ld playUs=%ld", g_frame, (long)g_playUs); }
}

/* THE MAIN THREAD'S PASS (thread of WinMain: message pump, timeline 0x403ce0, Sleep(10)).
 * Every pass: the decoder's timer fires for the boundaries the clock crossed (here, on the thread
 * that sets and kills it), and g_passes counts, which the render thread's barrier waits on.
 * Before the first Flip there is no render thread, and the pass also advances the clock. */
static BOOL WINAPI hooked_PeekMessageA(LPMSG m, HWND h, UINT lo, UINT hi, UINT rm) {
    if ((DWORD)(DWORD_PTR)__builtin_return_address(0) == VA_PEEK_RETURN) {
        EnterCriticalSection(&g_cs);
        if (!g_flips) { if (g_playing) L("PRE-FLIP ADVANCE pass=%ld playUs=%ld: the clock moved before any Flip (WinMain drives it)", (long)g_passes, (long)g_playUs); advance(); if (g_trace) L("TICK pass pass=%ld playUs=%ld samples=%lu", (long)g_passes, (long)g_playUs, (unsigned long)(g_playing ? samples_now() : 0)); }
        fire_timer();
        LeaveCriticalSection(&g_cs);
        InterlockedIncrement(&g_passes);
    }
    return real_PeekMessageA(m, h, lo, hi, rm);
}

/* THE RENDER THREAD'S FRAME: IDirectDrawSurface4::Flip (every BeginScene and Flip of the show is
 * on one thread that is not WinMain's: run "threads", 2026-11-30; Flip is called from 0x417a1b).
 * After the real Flip presents frame N the clock advances one step. Then the render thread waits
 * until the main thread has begun AND finished a timeline pass on the new time (g_passes + 2), so
 * frame N+1 draws the effect the timeline chose for its time, whatever the threads' speeds.
 * WHERE it waits: not inside Flip if it holds one of the exe's own locks there — the main
 * thread's pass needs that lock, and waiting with it held deadlocked (run flip1: main thread
 * blocked on the heap critical section 00A36B68, owned by the render thread). The exe's lock
 * class (vtable 0x432388: [0] lock 0x4087a0, [1] unlock 0x4087b0, both thiscall, called only
 * through the vtable) is wrapped to count the render thread's depth; the wait happens at the
 * first unlock that takes it to 0. */
static DWORD g_renderTid = 0;
static long g_barrierPending = 0, g_barrierTimeouts = 0, g_barriers = 0, g_noBarrier = 0, g_closedReads = 0;
static void barrier(void) {
    LONG want = g_passes + 2; DWORD t0 = GetTickCount();
    g_barrierPending = 0;
    if (g_noBarrier) return;   /* CT_NO_BARRIER=1: the sabotage, to measure what the barrier changes */
    while (g_passes < want) {
        if (GetTickCount() - t0 > 20000) { L("BARRIER TIMEOUT frame=%ld: no main pass in 20 wall s", g_frame); g_barrierTimeouts++; return; }
        Sleep(1);
    }
    g_barriers++;   /* completed barriers; the TICK line carries the count of the frames before */
}
typedef void (__attribute__((thiscall)) *LockFn)(void *);
static LockFn real_lock, real_unlock;
static DWORD g_tlsDepth = TLS_OUT_OF_INDEXES;   /* every thread's depth in the exe's locks, from load on */
static long depth_add(long d) { long v = (long)(DWORD_PTR)TlsGetValue(g_tlsDepth) + d; TlsSetValue(g_tlsDepth, (void *)(DWORD_PTR)v); return v; }
static void __attribute__((thiscall)) hooked_lock(void *self) { real_lock(self); depth_add(1); }
static void __attribute__((thiscall)) hooked_unlock(void *self) {
    real_unlock(self);
    if (depth_add(-1) == 0 && g_barrierPending && GetCurrentThreadId() == g_renderTid) barrier();
}
/* THE FRAME'S PIXELS: right after the real Flip, the front buffer (the surface Flip was called on)
 * holds frame g_flips as drawn at the current playUs. For frames g_grabFrom..g_grabTo, every
 * g_grabEvery-th, it is locked read-only and its rows written tightly packed to
 * <CT_GRAB_DIR>\frame-NNNNN.raw; a GRAB line logs frame, playUs, size and pixel format. */
static void grab(void *surf) {
    if (!g_grabEvery || !g_grabDir[0] || g_flips < g_grabFrom || g_flips > g_grabTo || (g_flips - g_grabFrom) % g_grabEvery) return;
    DDSURFACEDESC2 d; ZeroMemory(&d, sizeof d); d.dwSize = sizeof d;
    typedef HRESULT (WINAPI *LockFn4)(void *, RECT *, DDSURFACEDESC2 *, DWORD, HANDLE);
    typedef HRESULT (WINAPI *UnlockFn4)(void *, RECT *);
    HRESULT hr = ((LockFn4)vtbl(surf)[25])(surf, NULL, &d, DDLOCK_WAIT | DDLOCK_READONLY, NULL);
    if (hr) { L("GRAB FAILED frame=%ld Lock hr=%#lx", g_flips, (unsigned long)hr); return; }
    char path[300]; wsprintfA(path, "%s\\frame-%05ld.raw", g_grabDir, g_flips);
    HANDLE f = CreateFileA(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL);
    DWORD rowBytes = d.dwWidth * (d.ddpfPixelFormat.dwRGBBitCount / 8), w;
    if (f != INVALID_HANDLE_VALUE) {
        for (DWORD y = 0; y < d.dwHeight; y++) WriteFile(f, (BYTE *)d.lpSurface + y * d.lPitch, rowBytes, &w, NULL);
        CloseHandle(f);
    }
    ((UnlockFn4)vtbl(surf)[32])(surf, NULL);
    g_grabbed++;
    L("GRAB frame=%ld playUs=%ld w=%lu h=%lu bpp=%lu masks=%#lx,%#lx,%#lx file=%s%s", g_flips, (long)g_playUs, d.dwWidth, d.dwHeight,
      d.ddpfPixelFormat.dwRGBBitCount, d.ddpfPixelFormat.dwRBitMask, d.ddpfPixelFormat.dwGBitMask, d.ddpfPixelFormat.dwBBitMask, path, f == INVALID_HANDLE_VALUE ? " (OPEN FAILED)" : "");
}
static void d3d_frame_boundary(void);
typedef HRESULT (WINAPI *FlipFn)(void *, void *, DWORD);
static FlipFn real_Flip;
static HRESULT WINAPI hooked_Flip(void *self, void *over, DWORD flags) {
    HRESULT r = real_Flip(self, over, flags);
    if (!g_flips) { g_renderTid = GetCurrentThreadId(); L("first Flip returns to %p; render thread %04lx", __builtin_return_address(0), g_renderTid); }
    EnterCriticalSection(&g_cs);
    g_flips++; g_frame = g_flips;
    grab(self);
    d3d_frame_boundary();
    advance();
    if (g_trace) L("TICK flip frame=%ld playUs=%ld samples=%lu lockDepth=%ld barriers=%ld timeouts=%ld", g_frame, (long)g_playUs, (unsigned long)(g_playing ? samples_now() : 0), depth_add(0), g_barriers, g_barrierTimeouts);
    LeaveCriticalSection(&g_cs);
    if (depth_add(0) == 0) barrier(); else g_barrierPending = 1;
    return r;
}

static void patch_ptr(void **slot, void *hook, void **real, const char *what) {
    if (*slot == hook) return;
    DWORD old; VirtualProtect(slot, 4, PAGE_READWRITE, &old);
    *real = *slot; *slot = hook;
    VirtualProtect(slot, 4, old, &old);
    L("PATCHED %s at %p (was %p)", what, (void *)slot, *real);
}

#include "d3dtrace.c"

/* CT_LOG_MSG=1: the exe's message system (MSGSYS, methods in the lock-class vtable 0x432388):
 * [10] 0x40a1d0 drain the queue (stdcall this; ret 4), [11] 0x40a0a0 post (stdcall this + 5; ret
 * 0x18). Logged with thread, caller and frame: WHERE posted messages are delivered. */
static long g_logMsg = 0;
static void (WINAPI *r_drain)(void *);
static void WINAPI h_drain(void *self) {
    static long lastFrame = -1, n = 0;
    if (g_flips != lastFrame) { if (n > 1) L("MSGDRAIN x%ld in frame %ld", n, lastFrame); lastFrame = g_flips; n = 0; L("MSGDRAIN frame=%ld caller=%p", g_flips, __builtin_return_address(0)); }
    n++; r_drain(self);
}
static void (WINAPI *r_post)(void *, DWORD, DWORD, DWORD, DWORD, DWORD);
static void WINAPI h_post(void *self, DWORD a, DWORD b, DWORD msg, DWORD d, DWORD e) {
    L("MSGPOST frame=%ld caller=%p msg=%#lx to %s/%s", g_flips, __builtin_return_address(0), msg,
      a && !IsBadStringPtrA((char *)a, 64) ? (char *)a : "?", b && !IsBadStringPtrA((char *)b, 64) ? (char *)b : "?");
    r_post(self, a, b, msg, d, e);
}

/* DirectDrawCreate -> IDirectDraw::QueryInterface(IID_IDirectDraw4) -> IDirectDraw4::CreateSurface
 * -> IDirectDrawSurface4::Flip. Wine's vtables are per interface, shared by every object, so each
 * slot is patched once. Vtable indices: IUnknown 0..2; IDirectDraw4: CreateSurface 6;
 * IDirectDrawSurface4: Flip 11. */
static const GUID IID_DD4 = {0x9c59509a, 0x39bd, 0x11d1, {0x8c, 0x4a, 0x00, 0xc0, 0x4f, 0xd9, 0x30, 0xc5}};
typedef HRESULT (WINAPI *CreateSurfaceFn)(void *, void *, void ***, void *);
static CreateSurfaceFn real_CreateSurface;
static HRESULT WINAPI hooked_CreateSurface(void *self, void *desc, void ***out, void *outer) {
    HRESULT r = real_CreateSurface(self, desc, out, outer);
    if (r == 0 && out && *out && !real_Flip) patch_ptr(&vtbl(*out)[11], hooked_Flip, (void **)&real_Flip, "IDirectDrawSurface4::Flip");
    return r;
}
typedef HRESULT (WINAPI *QIFn)(void *, const GUID *, void ***);
static QIFn real_DDQI;
static HRESULT WINAPI hooked_DDQI(void *self, const GUID *iid, void ***out) {
    HRESULT r = real_DDQI(self, iid, out);
    if (r == 0 && out && *out && !memcmp(iid, &IID_DD4, sizeof *iid) && !real_CreateSurface) {
        patch_ptr(&vtbl(*out)[6], hooked_CreateSurface, (void **)&real_CreateSurface, "IDirectDraw4::CreateSurface");
        patch_ptr(&vtbl(*out)[0], h_DD4QI, (void **)&r_DD4QI, "IDirectDraw4::QueryInterface");
    }
    return r;
}
typedef HRESULT (WINAPI *DDCreateFn)(GUID *, void ***, void *);
static DDCreateFn real_DirectDrawCreate;
static HRESULT WINAPI hooked_DirectDrawCreate(GUID *g, void ***out, void *outer) {
    HRESULT r = real_DirectDrawCreate(g, out, outer);
    if (r == 0 && out && *out && !real_DDQI) patch_ptr(&vtbl(*out)[0], hooked_DDQI, (void **)&real_DDQI, "IDirectDraw::QueryInterface");
    return r;
}

/* Patch one of contour.exe's import slots, found by walking its import table by name; guarded:
 * the slot must hold exactly GetProcAddress(dll, name). Done in DllMain: the frame loop reads
 * PeekMessageA's slot once (0x402d27) into a register. */
static void patch_import(const char *dll, const char *name, void *hook, void **real) {
    BYTE *base = (BYTE *)GetModuleHandleA(NULL);
    FARPROC want = GetProcAddress(GetModuleHandleA(dll), name);
    IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew);
    IMAGE_DATA_DIRECTORY d = nt->OptionalHeader.DataDirectory[IMAGE_DIRECTORY_ENTRY_IMPORT];
    for (IMAGE_IMPORT_DESCRIPTOR *imp = (void *)(base + d.VirtualAddress); imp->Name; imp++) {
        if (lstrcmpiA((char *)(base + imp->Name), dll)) continue;
        IMAGE_THUNK_DATA *names = (void *)(base + imp->OriginalFirstThunk), *slots = (void *)(base + imp->FirstThunk);
        for (; names->u1.AddressOfData; names++, slots++) {
            if (names->u1.Ordinal & IMAGE_ORDINAL_FLAG) continue;
            IMAGE_IMPORT_BY_NAME *ibn = (void *)(base + names->u1.AddressOfData);
            if (lstrcmpA((char *)ibn->Name, name)) continue;
            if (!want || (FARPROC)slots->u1.Function != want) { L("NOT PATCHED %s!%s: slot %p holds %p, not %p", dll, name, (void *)&slots->u1.Function, (void *)slots->u1.Function, (void *)want); return; }
            patch_ptr((void **)&slots->u1.Function, hook, real, name); return;
        }
    }
    L("NOT PATCHED %s!%s: not imported", dll, name);
}

BOOL WINAPI DllMain(HINSTANCE inst, DWORD reason, LPVOID res) {
    if (reason == DLL_PROCESS_ATTACH) {
        InitializeCriticalSection(&g_cs); g_tlsDepth = TlsAlloc();
        g_step = envll("CT_STEP_US", 20000); g_ff = envll("CT_FF_STEP_US", 250000);
        g_start = envsec_us("CT_START_SECONDS", 0); g_hold = envsec_us("CT_HOLD_SECONDS", -1);
        g_trace = (long)envll("CT_TRACE", 1); g_noBarrier = (long)envll("CT_NO_BARRIER", 0);
        g_grabEvery = (long)envll("CT_GRAB_EVERY", 0); g_grabFrom = (long)envll("CT_GRAB_FROM", 1); g_grabTo = (long)envll("CT_GRAB_TO", 0x7fffffff);
        GetEnvironmentVariableA("CT_GRAB_DIR", g_grabDir, sizeof g_grabDir);
        d3dtrace_init();
        L("LOADED step=%ld ff=%ld start=%ld hold=%ld (playUs)", (long)g_step, (long)g_ff, (long)g_start, (long)g_hold);
        patch_import("USER32.dll", "PeekMessageA", hooked_PeekMessageA, (void **)&real_PeekMessageA);
        patch_import("DDRAW.dll", "DirectDrawCreate", hooked_DirectDrawCreate, (void **)&real_DirectDrawCreate);
        {   /* the exe's lock class, guarded: its vtable must hold exactly 0x4087a0, 0x4087b0 */
            void **vt = (void **)0x00432388;
            if (vt[0] == (void *)0x004087a0 && vt[1] == (void *)0x004087b0) {
                patch_ptr(&vt[0], hooked_lock, (void **)&real_lock, "lock vtable[0]");
                patch_ptr(&vt[1], hooked_unlock, (void **)&real_unlock, "lock vtable[1]");
            } else L("NOT PATCHED lock vtable: holds %p %p", vt[0], vt[1]);
            g_logMsg = (long)envll("CT_LOG_MSG", 0);
            if (g_logMsg && vt[10] == (void *)0x0040a1d0 && vt[11] == (void *)0x0040a0a0) {
                patch_ptr(&vt[10], h_drain, (void **)&r_drain, "MSGSYS drain vtable[10]");
                patch_ptr(&vt[11], h_post, (void **)&r_post, "MSGSYS post vtable[11]");
            }
        }
    }
    return TRUE;
}

/* ---- the 11 imports ---------------------------------------------------------------------- */
UINT WINAPI ct_waveOutGetNumDevs(void) { return 1; }

MMRESULT WINAPI ct_waveOutGetDevCapsA(UINT_PTR id, LPWAVEOUTCAPSA caps, UINT cb) {
    if (id != 0 && id != WAVE_MAPPER) return MMSYSERR_BADDEVICEID;
    WAVEOUTCAPSA c; ZeroMemory(&c, sizeof c);
    c.wMid = 1; c.wPid = 1; c.vDriverVersion = 0x0100; lstrcpyA(c.szPname, "ctwinmm model device");
    c.dwFormats = 0xfff; c.wChannels = 2; c.dwSupport = 0;
    CopyMemory(caps, &c, cb < sizeof c ? cb : sizeof c);
    return MMSYSERR_NOERROR;
}

MMRESULT WINAPI ct_waveOutOpen(LPHWAVEOUT ph, UINT id, LPCWAVEFORMATEX f, DWORD_PTR cb, DWORD_PTR inst, DWORD flags) {
    if (g_closedReads) L("%ld waveOutGetPosition calls on a closed handle before this open", g_closedReads);
    L("waveOutOpen dev=%u fmt=%u ch=%u rate=%lu bits=%u align=%u flags=%#lx", id, f->wFormatTag, f->nChannels, (unsigned long)f->nSamplesPerSec, f->wBitsPerSample, f->nBlockAlign, (unsigned long)flags);
    if (flags & WAVE_FORMAT_QUERY) return MMSYSERR_NOERROR;
    if ((flags & CALLBACK_TYPEMASK) != CALLBACK_NULL) { L("UNSUPPORTED waveOutOpen callback type %#lx", (unsigned long)(flags & CALLBACK_TYPEMASK)); return MMSYSERR_NOTSUPPORTED; }
    if (g_open) { L("UNSUPPORTED second open device"); return MMSYSERR_ALLOCATED; }
    if (f->wFormatTag != WAVE_FORMAT_PCM || !f->nBlockAlign || !f->nSamplesPerSec) return WAVERR_BADFORMAT;
    g_open = 1; g_playing = 0; g_playUs = 0; g_queued = NULL;
    g_rate = f->nSamplesPerSec; g_blockAlign = f->nBlockAlign;
    g_handle = (HWAVEOUT)(DWORD_PTR)(++g_handleSeq);
    if (ph) *ph = g_handle;
    return MMSYSERR_NOERROR;
}
#define CHECK_H(h) do { if (!g_open || (h) != g_handle) return MMSYSERR_INVALHANDLE; } while (0)

MMRESULT WINAPI ct_waveOutPrepareHeader(HWAVEOUT h, LPWAVEHDR w, UINT cb) {
    CHECK_H(h); w->dwFlags |= WHDR_PREPARED; return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_waveOutUnprepareHeader(HWAVEOUT h, LPWAVEHDR w, UINT cb) {
    CHECK_H(h); if (w->dwFlags & WHDR_INQUEUE) return WAVERR_STILLPLAYING;
    w->dwFlags &= ~WHDR_PREPARED; return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_waveOutWrite(HWAVEOUT h, LPWAVEHDR w, UINT cb) {
    CHECK_H(h);
    if (!(w->dwFlags & WHDR_PREPARED)) return WAVERR_UNPREPARED;
    if (g_queued) { L("UNSUPPORTED second queued header"); return MMSYSERR_NOTSUPPORTED; }
    L("waveOutWrite len=%lu flags=%#lx loops=%#lx: playback starts, playUs=0 (frame %ld)", (unsigned long)w->dwBufferLength, (unsigned long)w->dwFlags, (unsigned long)w->dwLoops, g_frame);
    w->dwFlags = (w->dwFlags & ~WHDR_DONE) | WHDR_INQUEUE;
    g_queued = w; g_playing = 1; g_playUs = 0;
    return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_waveOutGetPosition(HWAVEOUT h, LPMMTIME t, UINT cb) {
    if (!g_open || h != g_handle) {
        g_closedReads++; if (g_closedReads <= 5) L("waveOutGetPosition on handle %p while %s: INVALHANDLE, MMTIME left as is (frame %ld)", (void *)h, g_open ? "another is open" : "none is open", g_frame);
        return MMSYSERR_INVALHANDLE;
    }
    EnterCriticalSection(&g_cs); DWORD s = g_playing ? samples_now() : 0; LeaveCriticalSection(&g_cs);
    {   /* which threads read the clock: the first read of each is logged */
        static DWORD seen[8]; static int nseen = 0; DWORD me = GetCurrentThreadId(); int i;
        for (i = 0; i < nseen && seen[i] != me; i++) ;
        if (i == nseen && nseen < 8) { seen[nseen++] = me; L("first waveOutGetPosition on this thread: samples=%lu (frame %ld)", (unsigned long)s, g_frame); }
    }
    switch (t->wType) {
    case TIME_SAMPLES: t->u.sample = s; break;
    case TIME_MS:      t->u.ms = (DWORD)((LONGLONG)s * 1000 / g_rate); break;
    default:           t->wType = TIME_BYTES; /* fall through */
    case TIME_BYTES:   t->u.cb = s * g_blockAlign; break;
    }
    return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_waveOutReset(HWAVEOUT h) {
    CHECK_H(h);
    L("waveOutReset at playUs=%ld (frame %ld)", (long)g_playUs, g_frame);
    if (g_queued) { g_queued->dwFlags = (g_queued->dwFlags & ~WHDR_INQUEUE) | WHDR_DONE; g_queued = NULL; }
    g_playing = 0; g_playUs = 0; return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_waveOutClose(HWAVEOUT h) {
    CHECK_H(h); if (g_queued) return WAVERR_STILLPLAYING;
    L("waveOutClose (frame %ld)", g_frame); g_open = 0; g_handle = 0; return MMSYSERR_NOERROR;
}
MMRESULT WINAPI ct_timeSetEvent(UINT delay, UINT res, LPTIMECALLBACK cb, DWORD_PTR user, UINT flags) {
    L("timeSetEvent delay=%u ms res=%u flags=%#x at playUs=%ld (frame %ld)", delay, res, flags, (long)g_playUs, g_frame);
    if ((flags & ~TIME_PERIODIC) != 0 || !cb) { L("UNSUPPORTED timeSetEvent flags %#x", flags); return 0; }
    if (g_timerCb) { L("UNSUPPORTED second timer"); return 0; }
    g_timerCb = cb; g_timerUser = user; g_timerFlags = flags;
    g_timerPeriodUs = (LONGLONG)delay * 1000; g_timerNextUs = g_playUs + g_timerPeriodUs;
    return g_timerId = ++g_timerSeq;
}
MMRESULT WINAPI ct_timeKillEvent(UINT id) {
    if (!g_timerCb || id != g_timerId) return MMSYSERR_INVALPARAM;
    L("timeKillEvent at playUs=%ld (frame %ld)", (long)g_playUs, g_frame);
    g_timerCb = NULL; return MMSYSERR_NOERROR;
}
