/* bassstub.c — a BASS.DLL that makes the show clock an INPUT.
 *
 * The Haujobb engines drive their timeline from BASS_ChannelGetPosition: a byte
 * position in the playing stream, divided by 176.4 to get milliseconds (44.1 kHz
 * stereo 16-bit = 176.4 bytes/ms). Replace the library and that clock becomes
 * whatever we say, so a rendered frame is a deterministic function of
 * (script, position) instead of a sample taken from a moving show.
 *
 * ARGUMENT WIDTHS ARE NOT GUESSED. These are stdcall, so the callee cleans the
 * stack and a wrong count corrupts the caller. The shipped BASS.DLL is PACKED
 * (entropy 7.99, export RVAs zero-filled on disk), so its ret-N epilogues cannot
 * be read statically. The counts here were measured from the CALLER instead — the
 * push sequences before each call site in Genoaux.exe — which is the authority
 * that actually matters, and they were then found to agree with published BASS
 * 1.x prototypes. Agreement is the result, not the starting assumption.
 *
 *   BASS_Init 4   BASS_StreamCreateFile 5   BASS_MusicLoad 5   BASS_MusicPlayEx 4
 *   BASS_StreamPlay 3   BASS_ChannelSetPosition 2   BASS_MusicSetPositionScaler 2
 *   BASS_ChannelGetPosition 1   BASS_GetVersion 0   BASS_Start 0   BASS_Free 0
 *
 * Control (environment):
 *   HJB_POS_MS       position in milliseconds  (converted at 176.4 bytes/ms)
 *   HJB_POS_BYTES    position in bytes         (overrides HJB_POS_MS)
 *   HJB_POS_STEP_MS  added per GetPosition call; 0 = frozen, which is what
 *                    frame-exact addressing wants
 *   HJB_BASS_VERSION returned by BASS_GetVersion. Default 0x00080000 — Genoaux
 *                    does `cmp eax, 0x80000` and refuses otherwise. Liquid wants
 *                    0x00060001. The gate differs per production, so it is an input.
 *   HJB_TICKS        value GetTickCount should return (see below); unset = leave alone
 *   HJB_TICK_STEP    added to it per call; 0 = frozen
 *   HJB_TRACE        if set, log every call to stderr as [bassstub] ...
 *
 * THE SECOND CLOCK. Freezing the BASS position freezes part scheduling but not
 * the whole show: Genoaux also imports GetTickCount, and with the BASS clock
 * pinned the trace still varied frame to frame. (Moments does the same thing more
 * bluntly — its timeline is a hardcoded table on a GetTickCount clock.) So this
 * DLL also takes that clock, by patching the MAIN MODULE's import thunk for
 * GetTickCount once it is loaded. Nothing on disk is modified; the original
 * executable is untouched and the patch lives only in the running process.
 *
 * ENERGIA (Sunflower) is the third clock shape. Its import table names six BASS
 * calls (Init, Free, Start, Stop, StreamCreateFile, StreamPlay) and NO position
 * query at all — the show clock is QueryPerformanceCounter/Frequency, read
 * directly from KERNEL32. So for energia this stub's audio side only has to
 * LOAD (BASS_Stop was missing and the exe would not even start against the
 * stub), and the actual instrument is the QPC IAT patch lifted from
 * fsoundstub.c, with the SAME environment names so oracle scripts do not fork
 * per stub:
 *
 *   SUNF_QPC / SUNF_QPC_STEP / SUNF_QPC_FREQ    free-running pinned counter
 *   SUNF_QPC_FRAME / SUNF_QPC_FROM              stepped clock: frozen within a frame, +FRAME s
 *                                               at each wglSwapBuffers, starting at FROM s
 *   SUNF_QPC_HOLD / SUNF_QPC_LATCH              two-phase latch: 0 for the first
 *                                               LATCH calls, then HOLD*freq
 *                                               forever — one instant, held.
 *                                               For energia there is no order
 *                                               table: HOLD is ABSOLUTE show
 *                                               seconds.
 *   SUNF_SCAN_DUMP / SUNF_SCAN_PRE              generic scan: hexdump N bytes
 *                                               around each hit instead of
 *                                               reading it as a wonder vertex.
 *   SUNF_PEEK / SUNF_PEEK_PTR / SUNF_SCAN...    engine-memory dumps, as in
 *                                               fsoundstub.c. Triggered from the
 *                                               QPC hook here: energia calls it
 *                                               every frame, and unlike wonder it
 *                                               has no FMUSIC_GetOrder to ride.
 *   SUNF_TRACE                                  same as HJB_TRACE.
 */
#include <windows.h>
#include <stdlib.h>
#include <stdio.h>

static double g_pos_bytes = 0.0;
static double g_step_ms   = 0.0;
static DWORD  g_version   = 0x00080000;
static int    g_trace     = 0;
static int    g_forced    = 0;        /* HJB_POS_MS / HJB_POS_BYTES was given */
static DWORD  g_handle    = 0x1000;   /* distinct handle per creating call, so a
                                       * later call that binds one is attributable
                                       * to which — the recorder lesson, applied. */
static double g_qpc = 0.0, g_qpc_step = 0.0;
static long long g_qpc_freq = 1000000;
static int    g_qpc_forced = 0;
static double g_qpc_hold = -1.0;      /* absolute show seconds; <0 = disabled */
static long   g_qpc_latch = 8;        /* calls reported as 0 before the jump */
static long   g_qpc_calls = 0;
/* SUNF_QPC_FRAME: the STEPPED clock (2026-12-03, energia's call-stream oracle). QPC reads 0
 * through the latch, then (SUNF_QPC_FROM + frames * SUNF_QPC_FRAME) seconds, CONSTANT within a
 * frame; `frames` advances only at wglSwapBuffers. One run is then a whole window of the show at
 * known instants — instead of one held instant per container run (SUNF_QPC_HOLD). */
static double g_qpc_frame = 0.0, g_qpc_from = 0.0;
static int    g_qpc_log = 0;   /* SUNF_QPC_LOG: every stepped QPC read, with its caller */
static long   g_frames = 0, g_swaps = 0;   /* g_swaps counts EVERY swap, startup frames included */
typedef BOOL (WINAPI *swap_fn)(HDC);
static swap_fn g_real_swap = NULL;

static void parse_peek(const char *v, int deref);   /* defined below */
static void do_peek(void);
static void do_scan(void);
static long g_peek_frames = 0;
static unsigned long g_peek_back = 0;
static unsigned char g_scan[32]; static int g_scan_len = 0;
static unsigned long g_scan_lo = 0x1000000, g_scan_hi = 0x8000000;
static unsigned long g_scan_count = 0;
static unsigned long g_scan_norm = 0;
/* GENERIC scan: dump raw bytes around each hit instead of reading it as a
 * WONDER vertex. do_scan's analysis below is hard-coded to that struct — 0x74
 * stride, a 0xff sentinel at +0x10, facing at +0x4c, normal at +0x3c — so it
 * finds nothing useful in any other production. Energia's runtime vertex is
 * 0x40 with position at +0x24 and a unit vector at +0x18, and locating THAT by
 * content is what these two add. Unset, nothing changes for wonder. */
static unsigned long g_scan_dump = 0;   /* bytes to hexdump per hit */
static unsigned long g_scan_pre  = 0;   /* bytes BEFORE the hit to include */

static const char *envs(const char *n) {
    static char buf[64];
    DWORD r = GetEnvironmentVariableA(n, buf, sizeof buf);
    return (r == 0 || r >= sizeof buf) ? NULL : buf;
}
static void init_once(void) {
    static int done = 0;
    if (done) return;
    done = 1;
    const char *v;
    g_trace = envs("HJB_TRACE") != NULL || envs("SUNF_TRACE") != NULL;
    if ((v = envs("HJB_BASS_VERSION"))) g_version = (DWORD)strtoul(v, NULL, 0);
    if ((v = envs("HJB_POS_STEP_MS")))  g_step_ms = atof(v);
    if ((v = envs("HJB_POS_MS")))    { g_pos_bytes = atof(v) * 176.4; g_forced = 1; }
    if ((v = envs("HJB_POS_BYTES")))  { g_pos_bytes = atof(v);         g_forced = 1; }
    if ((v = envs("SUNF_QPC")))        { g_qpc = atof(v); g_qpc_forced = 1; }
    if ((v = envs("SUNF_QPC_STEP")))     g_qpc_step = atof(v);
    if ((v = envs("SUNF_QPC_FREQ")))     g_qpc_freq = atoll(v);
    if ((v = envs("SUNF_QPC_LATCH")))    g_qpc_latch = atol(v);
    if ((v = envs("SUNF_QPC_HOLD")))   { g_qpc_hold = atof(v); g_qpc_forced = 1; }
    if ((v = envs("SUNF_QPC_FRAME")))  { g_qpc_frame = atof(v); g_qpc_forced = 1; }
    if ((v = envs("SUNF_QPC_FROM")))     g_qpc_from = atof(v);
    if (envs("SUNF_QPC_LOG"))            g_qpc_log = 1;
    if ((v = envs("SUNF_PEEK_BACK")))    g_peek_back = strtoul(v, NULL, 16);
    if ((v = envs("SUNF_SCAN_LO")))      g_scan_lo = strtoul(v, NULL, 16);
    if ((v = envs("SUNF_SCAN_HI")))      g_scan_hi = strtoul(v, NULL, 16);
    if ((v = envs("SUNF_SCAN_COUNT")))   g_scan_count = strtoul(v, NULL, 10);
    if ((v = envs("SUNF_SCAN_NORM")))    g_scan_norm = strtoul(v, NULL, 10);
    if ((v = envs("SUNF_SCAN_DUMP")))    g_scan_dump = strtoul(v, NULL, 0);
    if ((v = envs("SUNF_SCAN_PRE")))     g_scan_pre  = strtoul(v, NULL, 0);
    if ((v = envs("SUNF_SCAN"))) {
        int i = 0;
        while (v[i * 2] && v[i * 2 + 1] && i < (int)sizeof g_scan) {
            int hi = v[i*2], lo = v[i*2+1];
            hi = (hi <= '9') ? hi - '0' : (hi | 32) - 'a' + 10;
            lo = (lo <= '9') ? lo - '0' : (lo | 32) - 'a' + 10;
            g_scan[i] = (unsigned char)((hi << 4) | lo);
            i++;
        }
        g_scan_len = i;
    }
    parse_peek(envs("SUNF_PEEK"), 0);
    parse_peek(envs("SUNF_PEEK_PTR"), 1);
}
#define TR(...) do { init_once(); if (g_trace) { fprintf(stderr, "[bassstub] " __VA_ARGS__); fputc('\n', stderr); fflush(stderr); } } while (0)

__declspec(dllexport) DWORD __stdcall BASS_GetVersion(void) {
    TR("GetVersion -> %#lx", (unsigned long)g_version); return g_version;
}
__declspec(dllexport) BOOL __stdcall BASS_Init(int device, DWORD freq, DWORD flags, HWND win) {
    TR("Init(device=%d freq=%lu flags=%#lx)", device, (unsigned long)freq, (unsigned long)flags);
    return TRUE;
}
__declspec(dllexport) BOOL __stdcall BASS_Start(void) { TR("Start"); return TRUE; }
/* Energia imports BASS_Stop; without this export the loader refuses the DLL and
 * the exe never starts. 0 args, same shape as Start (published BASS 1.x). */
__declspec(dllexport) BOOL __stdcall BASS_Stop(void)  { TR("Stop");  return TRUE; }
__declspec(dllexport) BOOL __stdcall BASS_Free(void)  { TR("Free");  return TRUE; }

__declspec(dllexport) DWORD __stdcall BASS_StreamCreateFile(BOOL mem, const void *file,
        DWORD offset, DWORD length, DWORD flags) {
    DWORD h = ++g_handle;
    TR("StreamCreateFile(mem=%d file=%s) -> %#lx", (int)mem,
       mem ? "<memory>" : (const char *)file, (unsigned long)h);
    return h;
}
__declspec(dllexport) DWORD __stdcall BASS_MusicLoad(BOOL mem, const void *file,
        DWORD offset, DWORD length, DWORD flags) {
    DWORD h = ++g_handle;
    TR("MusicLoad(mem=%d file=%s) -> %#lx", (int)mem,
       mem ? "<memory>" : (const char *)file, (unsigned long)h);
    return h;
}
__declspec(dllexport) BOOL __stdcall BASS_StreamPlay(DWORD handle, BOOL flush, DWORD flags) {
    TR("StreamPlay(%#lx)", (unsigned long)handle); return TRUE;
}
__declspec(dllexport) BOOL __stdcall BASS_MusicPlayEx(DWORD handle, DWORD pos, int flags, BOOL reset) {
    TR("MusicPlayEx(%#lx pos=%lu)", (unsigned long)handle, (unsigned long)pos); return TRUE;
}
__declspec(dllexport) BOOL __stdcall BASS_MusicSetPositionScaler(DWORD handle, DWORD scale) {
    TR("MusicSetPositionScaler(%#lx scale=%lu)", (unsigned long)handle, (unsigned long)scale);
    return TRUE;
}
__declspec(dllexport) BOOL __stdcall BASS_ChannelSetPosition(DWORD handle, DWORD pos) {
    init_once();
    /* The engine's own seek: Script.txt's [mp3] start offset arrives here. Honour
     * it ONLY when no position was forced. The first version honoured it always,
     * and the engine promptly called SetPosition(0) from an offset-0 script —
     * silently resetting the clock we had just set, so runs at 20 s and 150 s
     * both rendered t=0 and merely LOOKED like plausible different runs.
     * A forced clock is an override, not a default. */
    if (!g_forced) g_pos_bytes = (double)pos;
    TR("ChannelSetPosition(%#lx pos=%lu = %.1f ms)%s", (unsigned long)handle,
       (unsigned long)pos, (double)pos / 176.4, g_forced ? " IGNORED (forced)" : "");
    return TRUE;
}
__declspec(dllexport) DWORD __stdcall BASS_ChannelGetPosition(DWORD handle) {
    init_once();
    DWORD r = (DWORD)g_pos_bytes;
    if (g_step_ms != 0.0) g_pos_bytes += g_step_ms * 176.4;
    return r;
}

static DWORD g_ticks = 0;
static double g_tick_step = 0.0;
static int g_ticks_forced = 0;

static DWORD WINAPI hooked_GetTickCount(void) {
    DWORD r = g_ticks;
    g_ticks = (DWORD)(g_ticks + g_tick_step);
    return r;
}

/* ---- the QPC clock, lifted from fsoundstub.c. For energia this IS the show
 * clock: no BASS position query exists in its import table, so holding the
 * counter holds the show. Unlike wonder there is no order table to latch a
 * start against — the engine reads elapsed = (now - first)/freq directly, so
 * with the two-phase latch HOLD is ABSOLUTE show seconds.
 *
 * The peek/scan trigger lives HERE rather than on an audio export because this
 * hook is the one call energia guarantees per frame (fsoundstub rides
 * FMUSIC_GetOrder for the same guarantee). Counted AFTER the latch phase so
 * "a few frames in" means frames of the held instant, not of the latch. */
static BOOL WINAPI hooked_QueryPerformanceCounter(LARGE_INTEGER *out) {
    if (!out) return FALSE;
    if (g_qpc_frame > 0.0) {
        long call = g_qpc_calls++;
        out->QuadPart = (call < g_qpc_latch) ? (LONGLONG)0
            : (LONGLONG)((g_qpc_from + (double)g_frames * g_qpc_frame) * (double)g_qpc_freq);
        if (g_qpc_log) TR("qpc call=%ld frame=%ld -> %.6f caller=%p", call, g_frames,
                          (double)out->QuadPart / (double)g_qpc_freq, __builtin_return_address(0));
        return TRUE;
    }
    if (g_qpc_hold >= 0.0) {
        /* Two-phase: zero while the engine latches its epoch, then a constant
         * offset forever. elapsed == HOLD exactly, on every call after. */
        LONGLONG held = (g_qpc_calls++ < g_qpc_latch)
            ? (LONGLONG)0
            : (LONGLONG)(g_qpc_hold * (double)g_qpc_freq);
        out->QuadPart = held;
        if (g_qpc_calls > g_qpc_latch && ++g_peek_frames >= 2) {
            do_peek();
            static int scanned = 0;
            if (!scanned) { scanned = 1; do_scan(); }
        }
        return TRUE;
    }
    out->QuadPart = (LONGLONG)g_qpc;
    g_qpc += g_qpc_step;
    return TRUE;
}
static BOOL WINAPI hooked_QueryPerformanceFrequency(LARGE_INTEGER *out) {
    if (!out) return FALSE;
    out->QuadPart = g_qpc_freq;
    return TRUE;
}

/* energia reaches opengl32 through GetProcAddress, not its import table, so the frame boundary
 * is caught there: a request for wglSwapBuffers gets this wrapper. A frame counts only once the
 * latch is over, so frame 0 is the first frame drawn at SUNF_QPC_FROM. Each swap is logged with
 * the instant it presented, so a recording's frames map to clock seconds without guessing. */
static BOOL WINAPI hooked_wglSwapBuffers(HDC dc) {
    BOOL r = g_real_swap ? g_real_swap(dc) : FALSE;
    long swap = g_swaps++;
    /* only once a STEPPED read has happened: the latch's zero reads span energia's startup
     * frames (2 init reads + one per frame), and a frame drawn at clock 0 is not frame 0 */
    if (g_qpc_calls > g_qpc_latch) {
        TR("swap frame=%ld clock=%.6f swap=%ld", g_frames, g_qpc_from + (double)g_frames * g_qpc_frame, swap);
        g_frames++;
    }
    return r;
}
static FARPROC WINAPI hooked_GetProcAddress(HMODULE m, LPCSTR name) {
    FARPROC p = GetProcAddress(m, name);
    if (p && ((ULONG_PTR)name >> 16) && lstrcmpA(name, "wglSwapBuffers") == 0) {
        g_real_swap = (swap_fn)p;
        return (FARPROC)hooked_wglSwapBuffers;
    }
    return p;
}

/* Overwrite one IAT slot of the process's main image. Walking the import
 * descriptors by name is deliberate: the thunk's position is a build detail,
 * its name is the contract. */
static int patch_iat(const char *dll, const char *fn, void *repl) {
    BYTE *base = (BYTE *)GetModuleHandleA(NULL);
    IMAGE_DOS_HEADER *dos = (IMAGE_DOS_HEADER *)base;
    if (dos->e_magic != IMAGE_DOS_SIGNATURE) return 0;
    IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + dos->e_lfanew);
    if (nt->Signature != IMAGE_NT_SIGNATURE) return 0;
    DWORD rva = nt->OptionalHeader.DataDirectory[IMAGE_DIRECTORY_ENTRY_IMPORT].VirtualAddress;
    if (!rva) return 0;
    IMAGE_IMPORT_DESCRIPTOR *imp = (IMAGE_IMPORT_DESCRIPTOR *)(base + rva);
    for (; imp->Name; imp++) {
        const char *name = (const char *)(base + imp->Name);
        if (lstrcmpiA(name, dll) != 0) continue;
        IMAGE_THUNK_DATA *orig = (IMAGE_THUNK_DATA *)(base + imp->OriginalFirstThunk);
        IMAGE_THUNK_DATA *addr = (IMAGE_THUNK_DATA *)(base + imp->FirstThunk);
        if (!imp->OriginalFirstThunk) orig = addr;
        for (; orig->u1.AddressOfData; orig++, addr++) {
            if (orig->u1.Ordinal & IMAGE_ORDINAL_FLAG) continue;
            IMAGE_IMPORT_BY_NAME *ibn = (IMAGE_IMPORT_BY_NAME *)(base + orig->u1.AddressOfData);
            if (lstrcmpA((const char *)ibn->Name, fn) != 0) continue;
            DWORD old;
            if (!VirtualProtect(&addr->u1.Function, sizeof(void *), PAGE_READWRITE, &old)) return 0;
            addr->u1.Function = (DWORD_PTR)repl;
            VirtualProtect(&addr->u1.Function, sizeof(void *), old, &old);
            return 1;
        }
    }
    return 0;
}

/* ---- reading the engine's own memory: lifted verbatim from fsoundstub.c.
 * The stub is loaded INTO the process; these PEs have no ASLR and Wine honours
 * the 0x400000 ImageBase, so absolute addresses are directly readable. Guarded
 * with IsBadReadPtr because a wrong address takes the whole process down. */
static unsigned long g_peek_addr = 0, g_peek_len = 0;
static int g_peek_deref = 0, g_peek_done = 0;

static void parse_peek(const char *v, int deref) {
    if (!v) return;
    char buf[64]; size_t i = 0;
    while (v[i] && i < sizeof buf - 1) { buf[i] = v[i]; i++; }
    buf[i] = 0;
    char *colon = buf;
    while (*colon && *colon != ':') colon++;
    if (*colon != ':') return;
    *colon = 0;
    g_peek_addr = strtoul(buf, NULL, 16);
    g_peek_len = strtoul(colon + 1, NULL, 16);
    g_peek_deref = deref;
    if (g_peek_len > 0x8000) g_peek_len = 0x8000;
}

static void do_scan(void) {
    if (!g_scan_len) return;
    TR("scan: %d-byte pattern over %#lx..%#lx", g_scan_len, g_scan_lo, g_scan_hi);
    unsigned long hits = 0;
    for (unsigned long page = g_scan_lo; page < g_scan_hi; page += 0x10000) {
        unsigned char *p = (unsigned char *)page;
        if (IsBadReadPtr(p, 0x10000)) continue;
        for (unsigned long o = 0; o + g_scan_len <= 0x10000; o++) {
            int k = 0;
            while (k < g_scan_len && p[o + k] == g_scan[k]) k++;
            if (k != g_scan_len) continue;
            unsigned long hit = page + o;
            /* GENERIC path: report the hit and hexdump around it, making no
             * assumption about what struct it sits in. Taken before the wonder
             * analysis so a production with a different vertex layout is not
             * silently dropped by the 0x74 readability check below. */
            if (g_scan_dump) {
                unsigned long start = (hit >= g_scan_pre) ? hit - g_scan_pre : hit;
                unsigned char *d = (unsigned char *)start;
                if (IsBadReadPtr(d, g_scan_dump)) continue;
                TR("scan hit %#lx  dumping %#lx bytes from %#lx (hit at +%#lx)",
                   hit, g_scan_dump, start, hit - start);
                {
                    unsigned long r;
                    for (r = 0; r < g_scan_dump; r += 16) {
                        char line[80]; int ln = 0; unsigned long c;
                        for (c = r; c < r + 16 && c < g_scan_dump; c++)
                            ln += sprintf(line + ln, "%02x ", d[c]);
                        line[ln] = 0;
                        TR("scan   %#lx  %s", start + r, line);
                    }
                }
                if (++hits >= 12) { TR("scan: stopping at 12 hits"); return; }
                continue;
            }
            if (hit < 0x30) continue;
            unsigned char *v = (unsigned char *)(hit - 0x30);
            if (IsBadReadPtr(v, 0x74)) continue;
            unsigned long f = *(unsigned long *)(v + 0x4c);
            unsigned long lit = *(unsigned long *)(v + 0x10);
            TR("scan hit %#lx  vertex@%#lx  +0x4c = %#lx  +0x10 = %#lx",
               hit, (unsigned long)v, f, lit);
            if (lit == 0xff && g_scan_count) {
                unsigned long nz = 0, n = g_scan_count, i;
                char line[80]; int ln = 0;
                for (i = 0; i < n; i++) {
                    unsigned char *vi = v + i * 0x74;
                    if (IsBadReadPtr(vi, 0x74)) break;
                    unsigned long fi = *(unsigned long *)(vi + 0x4c);
                    if (fi) nz++;
                }
                line[ln] = 0;
                if (g_scan_norm) {
                    unsigned long k3;
                    for (k3 = 0; k3 < i && k3 < g_scan_norm; k3++) {
                        unsigned char *vk = v + k3 * 0x74;
                        unsigned long nx = *(unsigned long *)(vk + 0x3c);
                        unsigned long ny = *(unsigned long *)(vk + 0x40);
                        unsigned long nzv = *(unsigned long *)(vk + 0x44);
                        TR("nrm %lu %lx %lx %lx %lu", k3, nx, ny, nzv,
                           *(unsigned long *)(vk + 0x4c));
                    }
                }
                { unsigned long r; for (r = 0; r < i; r += 64) {
                    unsigned long c; int m = 0;
                    for (c = r; c < r + 64 && c < i; c++)
                        line[m++] = (*(unsigned long *)(v + c * 0x74 + 0x4c)) ? '1' : '0';
                    line[m] = 0;
                    TR("bits %04lu %s", r, line);
                } }
                TR("scan   array of %lu: %lu non-zero +0x4c (%lu%%), first24=%s",
                   i, nz, i ? (nz * 100 / i) : 0, line);
                {
                    unsigned long shown = 0, k2;
                    for (k2 = 0; k2 < i && shown < 6; k2++) {
                        unsigned long fv = *(unsigned long *)(v + k2 * 0x74 + 0x4c);
                        if (!fv) continue;
                        TR("scan     v[%lu] +0x4c = %#lx%s", k2, fv,
                           (fv > 0x400000 && fv < 0x8000000) ? "  (pointer-like)" : "  (small)");
                        shown++;
                    }
                }
            }
            if (++hits >= 12) { TR("scan: stopping at 12 hits"); return; }
        }
    }
    TR("scan: %lu hits", hits);
}

static void do_peek(void) {
    if (!g_peek_addr || g_peek_done) return;
    TR("peek: firing at addr=%#lx len=%#lx deref=%d after %ld calls",
       g_peek_addr, g_peek_len, g_peek_deref, g_peek_frames);
    unsigned char *p = (unsigned char *)g_peek_addr;
    if (IsBadReadPtr(p, 4)) { TR("peek: %#lx unreadable", g_peek_addr); g_peek_done = 1; return; }
    if (g_peek_deref) {
        unsigned long target = *(unsigned long *)p;
        TR("peek: [%#lx] -> %#lx", g_peek_addr, target);
        if (!target) { TR("peek: null target"); g_peek_done = 1; return; }
        target -= g_peek_back;
        if (IsBadReadPtr((void *)target, g_peek_len)) {
            TR("peek: target %#lx unreadable", target); g_peek_done = 1; return;
        }
        TR("peek: dumping from %#lx (back %#lx)", target, g_peek_back);
        p = (unsigned char *)target;
    } else if (IsBadReadPtr(p, g_peek_len)) {
        TR("peek: range unreadable"); g_peek_done = 1; return;
    }
    static const char HEX[] = "0123456789abcdef";
    for (unsigned long off = 0; off < g_peek_len; off += 16) {
        char line[80]; int n = 0;
        /* FOUR nibbles: a dump longer than 0xfff bytes otherwise prints
         * colliding offsets and silently reconstructs 4 KB of a 24 KB region. */
        line[n++] = '+';
        line[n++] = HEX[(off >> 12) & 0xf]; line[n++] = HEX[(off >> 8) & 0xf];
        line[n++] = HEX[(off >> 4) & 0xf];  line[n++] = HEX[off & 0xf];
        line[n++] = ' ';
        for (int k = 0; k < 16 && off + k < g_peek_len; k++) {
            line[n++] = HEX[p[off + k] >> 4];
            line[n++] = HEX[p[off + k] & 0xf];
            line[n++] = ' ';
        }
        line[n] = 0;
        TR("peek %s", line);
    }
    g_peek_done = 1;
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID reserved) {
    if (reason == DLL_PROCESS_ATTACH) {
        init_once();
        const char *v;
        if ((v = envs("HJB_TICKS")))     { g_ticks = (DWORD)strtoul(v, NULL, 0); g_ticks_forced = 1; }
        if ((v = envs("HJB_TICK_STEP")))   g_tick_step = atof(v);
        TR("attached: pos=%.1f ms step=%.3f ms version=%#lx",
           g_pos_bytes / 176.4, g_step_ms, (unsigned long)g_version);
        if (g_ticks_forced) {
            int ok = patch_iat("KERNEL32.dll", "GetTickCount", (void *)hooked_GetTickCount);
            TR("GetTickCount IAT patch: %s (ticks=%lu step=%.3f)",
               ok ? "installed" : "NOT FOUND", (unsigned long)g_ticks, g_tick_step);
        }
        if (g_qpc_forced) {
            int a = patch_iat("KERNEL32.dll", "QueryPerformanceCounter",
                              (void *)hooked_QueryPerformanceCounter);
            int b = patch_iat("KERNEL32.dll", "QueryPerformanceFrequency",
                              (void *)hooked_QueryPerformanceFrequency);
            TR("QPC IAT patch: counter=%s frequency=%s (qpc=%.0f step=%.3f freq=%lld hold=%.3f latch=%ld)",
               a ? "installed" : "NOT FOUND", b ? "installed" : "NOT FOUND",
               g_qpc, g_qpc_step, (long long)g_qpc_freq, g_qpc_hold, g_qpc_latch);
            if (g_qpc_frame > 0.0) {
                int c = patch_iat("KERNEL32.dll", "GetProcAddress", (void *)hooked_GetProcAddress);
                TR("stepped clock: from=%.4f frame=%.6f s; GetProcAddress IAT patch: %s",
                   g_qpc_from, g_qpc_frame, c ? "installed" : "NOT FOUND");
            }
        }
    }
    return TRUE;
}
