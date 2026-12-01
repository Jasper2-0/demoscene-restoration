/* ptthook.c — make "Push the tempo.exe" (UPX-unpacked: ptt.unpacked.exe) a function of a
 * frame number, and record one frame's Direct3D 9 calls.
 *
 * Adapted from productions/wunderbar/work/oracle/wbhook/wbhook.c (same door, same D3D
 * tracer — read that header for the method). Loaded as a PROXY for ijl10.dll, which the exe
 * imports by name; ptthook.def forwards the real one's exports.
 *
 * MODE:       RECORD — it changes what the original's clocks read and logs what it did.
 * WHAT DIFFERS FROM wunderbar, and why:
 *   1. THE SHOW CLOCK IS THE MUSIC POSITION. The player's time getter (VA 0x5e0e70) returns
 *      BASS_ChannelBytes2Seconds(stream, BASS_ChannelGetPosition(stream)) — not a QPC timer.
 *      So BASS_ChannelGetPosition is replaced: with WB_CURSOR=1 it reports
 *      round(showSeconds * 44100) * 4 bytes (the model; 16-bit stereo at 44100 Hz, BASS_Init
 *      at 0x5e0f0b asks for 0xac44), where showSeconds is the stepped frame clock below.
 *      QPC/QPF are stepped exactly as in wunderbar, for anything that integrates per frame.
 *   2. IMPORT SLOTS ARE PATCHED BY ADDRESS. The exe ships UPX-packed; this runs the unpacked
 *      image, whose import name tables are zeroed, so wunderbar's walk-by-name finds nothing.
 *      Each slot's VA comes from the unpacked image's import directory, and each patch is
 *      GUARDED: the slot must hold exactly GetProcAddress(dll, name), or it is refused and
 *      logged NOT FOUND.
 *   3. THE FRAME TICK is the main loop's PeekMessageA, call at 0x507dc3, return 0x507dc9.
 *   5. THE FRAME'S OWN PICTURE: at the recorded frame's Present the back buffer is read
 *      back (GetRenderTargetData) into wbframe.bin — see dump_backbuffer.
 *   6. THE ENGINE'S OWN LOG, INTERLEAVED: WriteFile (slot 0x77473c) is wrapped; a write of
 *      engine log text ("[CORE] ...", "[DX9] ...") is echoed into wbtrace.log as ENGINELOG
 *      lines, so "Factory is creating Direct3D texture: <name>" lands right before the
 *      CreateTexture call it causes — that is how a texture pointer gets its file name.
 *   7. THE CLOCK AS THE ENGINE SAW IT: BASS_ChannelBytes2Seconds (slot 0x774594) is wrapped
 *      and its first result per frame is logged (CLOCK frame= position= seconds=<f32 bits>),
 *      so the port's bytes->seconds conversion is checked against BASS's own.
 *   8. THE MUSIC NEVER PLAYS under WB_CURSOR=1: BASS_StreamPlay (slot 0x77459c) is answered
 *      TRUE without playing. The stream is created with BASS_STREAM_AUTOFREE (0x40000), and
 *      under the container's null ALSA device real playback reaches the end after a few
 *      minutes of WALL time; BASS then frees the stream and BASS_ChannelBytes2Seconds
 *      returns -1 for every later frame (first f-recordings, 2026-11-29). The show clock
 *      is the modelled cursor anyway; a stream that is never played is never freed.
 *   4. NO D3DX IMPORT: D3DX is statically linked, so there is no compile function to hook.
 *      Shader bytecode is written at CreateVertexShader / CreatePixelShader instead
 *      (wbshader_NNN.bin, in creation order; the trace names each with its fnv).
 * UNITS / ENVIRONMENT: as wbhook.c — WB_STEP_US, WB_START_SECONDS, WB_FF_STEP_US,
 *   WB_HOLD_SECONDS, WB_CURSOR, WB_TRACE, WB_TRACE_EVERY, WB_D3D, WB_D3D_AFTER,
 *   WB_D3D_FRAME, WB_TEXALL; and WB_D3D_LOADING=1, which records the loading screen instead:
 *   armed from CreateDevice to the first Present (main 0x507a03 calls 0x506ae0 before any
 *   effect exists; it is the only Present before the main loop).
 * LIMITATIONS: as wbhook.c; plus, WB_CURSOR=0 passes BASS's own position through, which under
 *   the container's null ALSA device is whatever BASS's mixer makes of it.
 * STATUS: recorder, 2026-11-29.
 */
#define CINTERFACE
#define COBJMACROS
#include <windows.h>
#include <initguid.h>
#include <d3d9.h>
#include <stdio.h>
#include <stdlib.h>

#define VA_PEEK_RETURN   0x00507dc9u   /* return address of the main loop's PeekMessageA (call 0x507dc3) */
#define QPC_FREQ         1000000LL
#define QPC_BASE         1000000LL     /* the counter before the first frame            */

static LONGLONG g_qpc = QPC_BASE;
static LONGLONG g_step = 16667, g_hold = -1, g_start = 0, g_ff = 500000;
static long g_frame = 0, g_trace = 0, g_trace_every = 60, g_cursor = 0, g_held_logged = 0;
static BOOL (WINAPI *real_PeekMessageA)(LPMSG, HWND, UINT, UINT, UINT);
static long g_d3d, g_d3d_after, g_d3d_frame, g_armed, g_held_frame;
static void L(int always, const char *fmt, ...);
static void snapshot_state(void);

static void TR(const char *fmt, ...) {
    if (!g_trace) return;
    char buf[512]; va_list ap; va_start(ap, fmt);
    int n = wvsprintfA(buf, fmt, ap); va_end(ap);
    DWORD w; HANDLE h = GetStdHandle(STD_ERROR_HANDLE);
    WriteFile(h, "[wbhook] ", 9, &w, NULL); WriteFile(h, buf, n, &w, NULL); WriteFile(h, "\n", 1, &w, NULL);
}

static BOOL WINAPI hooked_QPC(LARGE_INTEGER *out) { if (!out) return FALSE; out->QuadPart = g_qpc; return TRUE; }
static BOOL WINAPI hooked_QPF(LARGE_INTEGER *out) { if (!out) return FALSE; out->QuadPart = QPC_FREQ; return TRUE; }

static BOOL WINAPI hooked_PeekMessageA(LPMSG m, HWND h, UINT lo, UINT hi, UINT rm) {
    if ((DWORD)(DWORD_PTR)__builtin_return_address(0) == VA_PEEK_RETURN) {
        g_frame++;
        if (g_start > 0 && g_qpc < QPC_BASE + g_start) {
            /* fast-forward: coarse steps up to the start time, landing on it exactly */
            g_qpc += g_ff; if (g_qpc > QPC_BASE + g_start) g_qpc = QPC_BASE + g_start;
            if (g_qpc == QPC_BASE + g_start) TR("FAST-FORWARD done at frame %ld, show %ld us", g_frame, (long)(g_qpc - QPC_BASE));
        } else if (g_hold < 0 || g_qpc < QPC_BASE + g_hold) {
            g_qpc += g_step;
            if (g_hold >= 0 && g_qpc > QPC_BASE + g_hold) g_qpc = QPC_BASE + g_hold;
        } else if (!g_held_logged) {
            g_held_logged = 1; g_held_frame = g_frame;
            TR("HELD at frame %ld, show %ld us", g_frame, (long)(g_qpc - QPC_BASE));
        }
        long want = g_d3d_frame >= 0 ? g_d3d_frame : (g_held_frame >= 0 ? g_held_frame + g_d3d_after : -1);
        if (g_d3d && want >= 0) {
            if (g_frame == want) { g_armed = 1; L(0, "FRAME BEGIN frame=%ld show_us=%ld", g_frame, (long)(g_qpc - QPC_BASE)); snapshot_state(); }
            else if (g_frame == want + 1 && g_armed) { L(0, "FRAME END"); g_armed = 0; TR("d3d frame %ld recorded", want); }
        }
    }
    return real_PeekMessageA(m, h, lo, hi, rm);
}

/* Stands in for BASS_ChannelGetPosition(handle) -> QWORD bytes (stdcall: the call site at
 * 0x5e0ea4 pushes the handle and does not pop it). */
typedef unsigned __int64 QWORD;
static QWORD (WINAPI *real_GetPosition)(DWORD);
static QWORD WINAPI hooked_GetPosition(DWORD handle) {
    QWORD real = real_GetPosition(handle);
    QWORD model = (QWORD)(((g_qpc - QPC_BASE) * 44100 + QPC_FREQ / 2) / QPC_FREQ) * 4;
    static long last = -1;
    if (g_frame != last && g_frame % g_trace_every == 0) {
        last = g_frame;
        TR("frame %ld show_us %ld position_real %lu position_model %lu", g_frame, (long)(g_qpc - QPC_BASE), (unsigned long)real, (unsigned long)model);
    }
    return g_cursor ? model : real;
}

static HANDLE g_log;   /* defined with the tracer below */
static float (WINAPI *real_B2S)(DWORD, QWORD);
static float WINAPI hooked_B2S(DWORD handle, QWORD pos) {
    float r = real_B2S(handle, pos);
    static long last = -1;
    if (g_frame != last) { last = g_frame; union { float f; DWORD u; } c; c.f = r;
        L(1, "CLOCK frame=%ld position=%lu seconds=%#010lx (%.9g)", g_frame, (unsigned long)pos, c.u, (double)r); }
    return r;
}
static BOOL (WINAPI *real_StreamPlay)(DWORD, BOOL, DWORD);
static BOOL WINAPI hooked_StreamPlay(DWORD handle, BOOL flush, DWORD flags) {
    L(1, "BASS_StreamPlay handle=%lu flush=%d flags=%#lx: %s", handle, flush, flags, g_cursor ? "NOT played (cursor model)" : "played");
    return g_cursor ? TRUE : real_StreamPlay(handle, flush, flags);
}
static BOOL (WINAPI *real_WriteFile)(HANDLE, LPCVOID, DWORD, LPDWORD, LPOVERLAPPED);
static BOOL WINAPI hooked_WriteFile(HANDLE h, LPCVOID p, DWORD n, LPDWORD w, LPOVERLAPPED ov) {
    /* The engine writes "[CORE] " and its message in separate calls. The first handle that
     * receives a write starting with '[' is taken as the engine log; its bytes are joined
     * into lines and each line is echoed once. */
    static HANDLE elog = NULL; static char line[2048]; static DWORD k = 0;
    const char *c = p;
    if (h != g_log && !elog && n > 1 && c[0] == '[') elog = h;
    if (h == elog) for (DWORD i = 0; i < n; i++) {
        if (c[i] == '\n') { line[k] = 0; L(1, "ENGINELOG %s", line); k = 0; }
        else if (c[i] != '\r' && k < sizeof line - 1) line[k++] = c[i];
    }
    return real_WriteFile(h, p, n, w, ov);
}
/* ------------------------------------------------------------------ D3D9 tracer */
static long g_d3d = 0, g_d3d_after = 3, g_d3d_frame = -1, g_armed = 0, g_held_frame = -1;  /* tentative above */
static HANDLE g_log = INVALID_HANDLE_VALUE;
static IDirect3DDevice9Vtbl g_o;                 /* the device's original methods */
static IDirect3D9Vtbl g_o9;
static long g_nshader = 0;
static void dump_surface_rows(const char *name, const D3DLOCKED_RECT *lr, UINT w, UINT h, UINT bpp);
static long g_ndraw = 0;

static void L(int always, const char *fmt, ...) {
    if (g_log == INVALID_HANDLE_VALUE || !(always || g_armed)) return;
    char buf[2048]; va_list ap; va_start(ap, fmt);
    int n = _vsnprintf(buf, sizeof buf - 2, fmt, ap); va_end(ap);
    if (n < 0) n = sizeof buf - 2;
    buf[n++] = '\n'; DWORD w; WriteFile(g_log, buf, n, &w, NULL);
}
static void dump_bytes(const char *name, const void *p, UINT n) {
    HANDLE f = CreateFileA(name, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD w;
    if (f != INVALID_HANDLE_VALUE) { WriteFile(f, p, n, &w, NULL); CloseHandle(f); }
}
static unsigned fnv(const void *p, size_t n) {
    unsigned h = 2166136261u; const BYTE *b = p;
    for (size_t i = 0; i < n; i++) { h ^= b[i]; h *= 16777619u; }
    return h;
}
/* Length in bytes of a shader token stream: version token, instructions, END 0x0000FFFF.
 * A comment token (opcode 0xFFFE) carries its DWORD length in bits 16..30 and may
 * contain any value, including the END pattern, so it is skipped by length. */
static size_t shader_bytes(const DWORD *t) {
    const DWORD *p = t + 1;
    for (;;) {
        if (*p == 0x0000FFFF) return (size_t)((const BYTE *)(p + 1) - (const BYTE *)t);
        if ((*p & 0xFFFF) == 0xFFFE) p += 1 + ((*p >> 16) & 0x7FFF); else p++;
        if (p - t > 65536) return 0;
    }
}
static void floats(char *out, size_t cap, const float *f, UINT n) {
    size_t o = 0; out[0] = 0;
    for (UINT i = 0; i < n && o + 16 < cap; i++) o += _snprintf(out + o, cap - o, " %.9g", (double)f[i]);
}

#define D IDirect3DDevice9 *d
/* The recorded frame's own picture: the back buffer read back just before Present, as
 * wbframe.bin (rows top first, the back buffer's format — X8R8G8B8 here, so B,G,R,X bytes).
 * A better oracle than an Xvfb screenshot taken later: in this demo animation integrates per
 * FRAME, so the screen keeps changing at a held clock and a later screenshot is another frame. */
static void dump_backbuffer(IDirect3DDevice9 *d) {
    IDirect3DSurface9 *bb = NULL, *sys = NULL; D3DSURFACE_DESC ds; D3DLOCKED_RECT lr;
    if (FAILED(g_o.GetBackBuffer(d, 0, 0, D3DBACKBUFFER_TYPE_MONO, &bb)) || !bb) { L(0, "BACKBUFFER FAILED GetBackBuffer"); return; }
    IDirect3DSurface9_GetDesc(bb, &ds);
    if (SUCCEEDED(g_o.CreateOffscreenPlainSurface(d, ds.Width, ds.Height, ds.Format, D3DPOOL_SYSTEMMEM, &sys, NULL))
        && SUCCEEDED(g_o.GetRenderTargetData(d, bb, sys))
        && SUCCEEDED(IDirect3DSurface9_LockRect(sys, &lr, NULL, D3DLOCK_READONLY))) {
        dump_surface_rows("wbframe.bin", &lr, ds.Width, ds.Height, 4);
        IDirect3DSurface9_UnlockRect(sys);
        L(0, "BACKBUFFER wbframe.bin %ux%u fmt=%d", ds.Width, ds.Height, (int)ds.Format);
    } else L(0, "BACKBUFFER FAILED readback");
    if (sys) IUnknown_Release((IUnknown *)sys);
    IUnknown_Release((IUnknown *)bb);
}
static long g_d3d_loading = 0;   /* WB_D3D_LOADING=1: record from device creation to the FIRST Present (the loading screen, 0x506ae0) */
static HRESULT WINAPI hk_Present(D, const RECT *a, const RECT *b, HWND c, const RGNDATA *e) {
    if (g_armed) dump_backbuffer(d); L(0, "Present");
    HRESULT hr = g_o.Present(d, a, b, c, e);
    if (g_d3d_loading && g_armed) { L(0, "FRAME END"); g_armed = 0; g_d3d_loading = 0; TR("loading screen recorded"); }
    return hr;
}
static HRESULT WINAPI hk_BeginScene(D) { L(0, "BeginScene"); return g_o.BeginScene(d); }
static HRESULT WINAPI hk_EndScene(D) { L(0, "EndScene"); return g_o.EndScene(d); }
static HRESULT WINAPI hk_Clear(D, DWORD n, const D3DRECT *r, DWORD fl, D3DCOLOR c, float z, DWORD st) { L(0, "Clear rects=%lu flags=%#lx color=%08lx z=%.9g stencil=%lu", n, fl, c, (double)z, st); return g_o.Clear(d, n, r, fl, c, z, st); }
static HRESULT WINAPI hk_SetRenderTarget(D, DWORD i, IDirect3DSurface9 *s) {
    D3DSURFACE_DESC ds = {0}; void *cont = NULL;
    if (g_armed && s) { IDirect3DSurface9_GetDesc(s, &ds); if (SUCCEEDED(IDirect3DSurface9_GetContainer(s, &IID_IDirect3DTexture9, &cont)) && cont) IUnknown_Release((IUnknown *)cont); }
    L(0, "SetRenderTarget index=%lu surface=%p texture=%p %ux%u fmt=%d", i, s, cont, ds.Width, ds.Height, (int)ds.Format); return g_o.SetRenderTarget(d, i, s); }
static HRESULT WINAPI hk_SetDepthStencilSurface(D, IDirect3DSurface9 *s) { L(0, "SetDepthStencilSurface surface=%p", s); return g_o.SetDepthStencilSurface(d, s); }
static HRESULT WINAPI hk_SetViewport(D, const D3DVIEWPORT9 *v) { L(0, "SetViewport x=%lu y=%lu w=%lu h=%lu minz=%.9g maxz=%.9g", v->X, v->Y, v->Width, v->Height, (double)v->MinZ, (double)v->MaxZ); return g_o.SetViewport(d, v); }
static HRESULT WINAPI hk_SetRenderState(D, D3DRENDERSTATETYPE s, DWORD v) { L(0, "SetRenderState %d = %#lx", (int)s, v); return g_o.SetRenderState(d, s, v); }
/* A texture bound during the recorded frame is written out once, every mip level:
 * wbtex_<pointer>_<face>_<level>.bin = raw rows, tightly packed (pitch removed).
 * Render targets cannot be locked and are not dumped; the frame itself draws them. */
static void *g_texseen[512]; static int g_ntexseen = 0;
static void *g_created[512]; static int g_ncreated = 0; static long g_texall = 0;
static UINT fmt_bytes(D3DFORMAT f) { switch ((int)f) { case 21: case 22: case 32: case 33: return 4; case 20: return 3; case 23: case 24: case 25: case 26: case 51: case 80: return 2; case 28: case 50: return 1; case 113: return 8; case 114: return 4; case 116: return 16; default: return 0; } }
static void dump_surface_rows(const char *name, const D3DLOCKED_RECT *lr, UINT w, UINT h, UINT bpp) {
    HANDLE f = CreateFileA(name, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD wr;
    if (f == INVALID_HANDLE_VALUE) return;
    for (UINT y = 0; y < h; y++) WriteFile(f, (const BYTE *)lr->pBits + y * lr->Pitch, w * bpp, &wr, NULL);
    CloseHandle(f);
}
static void dump_texture(IDirect3DBaseTexture9 *t) {
    for (int i = 0; i < g_ntexseen; i++) if (g_texseen[i] == t) return;
    if (g_ntexseen < 512) g_texseen[g_ntexseen++] = t;
    D3DRESOURCETYPE ty = IDirect3DBaseTexture9_GetType(t); DWORD levels = IDirect3DBaseTexture9_GetLevelCount(t); char name[80];
    if (ty == D3DRTYPE_TEXTURE) {
        IDirect3DTexture9 *t2 = (IDirect3DTexture9 *)t; D3DSURFACE_DESC ds; IDirect3DTexture9_GetLevelDesc(t2, 0, &ds); UINT bpp = fmt_bytes(ds.Format);
        L(0, "  texture %p 2d %ux%u fmt=%d usage=%#lx pool=%d levels=%lu bytesPerPixel=%u", t, ds.Width, ds.Height, (int)ds.Format, ds.Usage, (int)ds.Pool, levels, bpp);
        if ((ds.Usage & D3DUSAGE_RENDERTARGET) || !bpp) return;
        for (DWORD lv = 0; lv < levels; lv++) { D3DLOCKED_RECT lr; IDirect3DTexture9_GetLevelDesc(t2, lv, &ds);
            if (FAILED(IDirect3DTexture9_LockRect(t2, lv, &lr, NULL, D3DLOCK_READONLY))) { L(0, "  texture %p level %lu FAILED to lock", t, lv); break; }
            _snprintf(name, sizeof name, "wbtex_%p_0_%lu.bin", t, lv); dump_surface_rows(name, &lr, ds.Width, ds.Height, bpp); IDirect3DTexture9_UnlockRect(t2, lv); }
    } else if (ty == D3DRTYPE_CUBETEXTURE) {
        IDirect3DCubeTexture9 *c = (IDirect3DCubeTexture9 *)t; D3DSURFACE_DESC ds; IDirect3DCubeTexture9_GetLevelDesc(c, 0, &ds); UINT bpp = fmt_bytes(ds.Format);
        L(0, "  texture %p cube edge=%u fmt=%d usage=%#lx pool=%d levels=%lu bytesPerPixel=%u", t, ds.Width, (int)ds.Format, ds.Usage, (int)ds.Pool, levels, bpp);
        if ((ds.Usage & D3DUSAGE_RENDERTARGET) || !bpp) return;
        for (int face = 0; face < 6; face++) for (DWORD lv = 0; lv < levels; lv++) { D3DLOCKED_RECT lr; IDirect3DCubeTexture9_GetLevelDesc(c, lv, &ds);
            if (FAILED(IDirect3DCubeTexture9_LockRect(c, face, lv, &lr, NULL, D3DLOCK_READONLY))) break;
            _snprintf(name, sizeof name, "wbtex_%p_%d_%lu.bin", t, face, lv); dump_surface_rows(name, &lr, ds.Width, ds.Height, bpp); IDirect3DCubeTexture9_UnlockRect(c, face, lv); }
    } else L(0, "  texture %p type=%d (not dumped)", t, (int)ty);
}
static HRESULT WINAPI hk_SetTexture(D, DWORD st, IDirect3DBaseTexture9 *t) { L(0, "SetTexture stage=%lu texture=%p", st, t); if (g_armed && t) dump_texture(t); return g_o.SetTexture(d, st, t); }
static HRESULT WINAPI hk_SetSamplerState(D, DWORD s, D3DSAMPLERSTATETYPE t, DWORD v) { L(0, "SetSamplerState sampler=%lu type=%d = %#lx", s, (int)t, v); return g_o.SetSamplerState(d, s, t, v); }
static HRESULT WINAPI hk_SetTextureStageState(D, DWORD s, D3DTEXTURESTAGESTATETYPE t, DWORD v) { L(0, "SetTextureStageState stage=%lu type=%d = %#lx", s, (int)t, v); return g_o.SetTextureStageState(d, s, t, v); }
static HRESULT WINAPI hk_SetTransform(D, D3DTRANSFORMSTATETYPE t, const D3DMATRIX *m) { char b[512]; floats(b, sizeof b, (const float *)m, 16); L(0, "SetTransform %d =%s", (int)t, b); return g_o.SetTransform(d, t, m); }
static HRESULT WINAPI hk_SetFVF(D, DWORD f) { L(0, "SetFVF %#lx", f); return g_o.SetFVF(d, f); }
static HRESULT WINAPI hk_SetScissorRect(D, const RECT *r) { L(0, "SetScissorRect %ld %ld %ld %ld", r->left, r->top, r->right, r->bottom); return g_o.SetScissorRect(d, r); }
static HRESULT WINAPI hk_SetVertexDeclaration(D, IDirect3DVertexDeclaration9 *v) { L(0, "SetVertexDeclaration decl=%p", v); return g_o.SetVertexDeclaration(d, v); }
static HRESULT WINAPI hk_SetStreamSource(D, UINT n, IDirect3DVertexBuffer9 *vb, UINT off, UINT stride) { L(0, "SetStreamSource stream=%u vb=%p offset=%u stride=%u", n, vb, off, stride); return g_o.SetStreamSource(d, n, vb, off, stride); }
static HRESULT WINAPI hk_SetIndices(D, IDirect3DIndexBuffer9 *ib) { L(0, "SetIndices ib=%p", ib); return g_o.SetIndices(d, ib); }
static HRESULT WINAPI hk_SetVertexShader(D, IDirect3DVertexShader9 *s) { L(0, "SetVertexShader vs=%p", s); return g_o.SetVertexShader(d, s); }
static HRESULT WINAPI hk_SetPixelShader(D, IDirect3DPixelShader9 *s) { L(0, "SetPixelShader ps=%p", s); return g_o.SetPixelShader(d, s); }
static HRESULT WINAPI hk_SetVertexShaderConstantF(D, UINT r, const float *f, UINT n) { char b[1800]; if (g_armed) { floats(b, sizeof b, f, n * 4); L(0, "SetVertexShaderConstantF reg=%u count=%u :%s", r, n, b); } return g_o.SetVertexShaderConstantF(d, r, f, n); }
static HRESULT WINAPI hk_SetPixelShaderConstantF(D, UINT r, const float *f, UINT n) { char b[1800]; if (g_armed) { floats(b, sizeof b, f, n * 4); L(0, "SetPixelShaderConstantF reg=%u count=%u :%s", r, n, b); } return g_o.SetPixelShaderConstantF(d, r, f, n); }
static void dump_draw(IDirect3DDevice9 *d, UINT firstVertex, UINT nv, UINT startI, UINT nidx);
static UINT prim_verts(D3DPRIMITIVETYPE t, UINT n);
static HRESULT WINAPI hk_DrawPrimitive(D, D3DPRIMITIVETYPE t, UINT start, UINT n) { L(0, "DrawPrimitive #%ld type=%d start=%u prims=%u", g_ndraw, (int)t, start, n); if (g_armed) dump_draw(d, start, prim_verts(t, n), 0, 0); return g_o.DrawPrimitive(d, t, start, n); }
/* What a draw actually submits: the vertex bytes of every bound stream over the range
 * the call names, and its indices, written beside the trace as wbdraw_NNN_*.bin. */
static void dump_file(const char *name, const void *p, UINT n) {
    HANDLE f = CreateFileA(name, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD w;
    if (f != INVALID_HANDLE_VALUE) { WriteFile(f, p, n, &w, NULL); CloseHandle(f); }
}
static void dump_draw(IDirect3DDevice9 *d, UINT firstVertex, UINT nv, UINT startI, UINT nidx) {
    char name[64];
    for (UINT s = 0; s < 4; s++) {
        IDirect3DVertexBuffer9 *vb = NULL; UINT off = 0, stride = 0; void *p = NULL;
        if (FAILED(g_o.GetStreamSource(d, s, &vb, &off, &stride)) || !vb) continue;
        /* a stream the declaration does not read can be a stale binding SMALLER than the
         * draw's vertex range (the shadow-volume draw: 2N vertices, stream 0 still holds a
         * mesh): clamp to the buffer, or the dump reads past it (f57, first attempt) */
        D3DVERTEXBUFFER_DESC vd; UINT n = nv;
        if (SUCCEEDED(IDirect3DVertexBuffer9_GetDesc(vb, &vd)) && stride) {
            UINT have = vd.Size > off + firstVertex * stride ? (vd.Size - off - firstVertex * stride) / stride : 0;
            if (have < n) n = have;
        }
        if (stride && n && SUCCEEDED(IDirect3DVertexBuffer9_Lock(vb, off + firstVertex * stride, n * stride, &p, D3DLOCK_READONLY)) && p) {
            _snprintf(name, sizeof name, "wbdraw_%03ld_s%u.bin", g_ndraw, s);
            dump_file(name, p, n * stride);
            L(0, "  dump %s stream=%u stride=%u vertices=%u fnv=%08x%s", name, s, stride, n, fnv(p, n * stride), n < nv ? " (clamped to the buffer)" : "");
            IDirect3DVertexBuffer9_Unlock(vb);
        } else L(0, "  dump stream=%u FAILED to lock", s);
        IDirect3DVertexBuffer9_Release(vb);
    }
    IDirect3DIndexBuffer9 *ib = NULL; void *p = NULL;
    if (nidx && SUCCEEDED(g_o.GetIndices(d, &ib)) && ib) {
        D3DINDEXBUFFER_DESC ds; IDirect3DIndexBuffer9_GetDesc(ib, &ds); UINT sz = ds.Format == D3DFMT_INDEX32 ? 4 : 2;
        if (SUCCEEDED(IDirect3DIndexBuffer9_Lock(ib, startI * sz, nidx * sz, &p, D3DLOCK_READONLY)) && p) {
            _snprintf(name, sizeof name, "wbdraw_%03ld_idx.bin", g_ndraw);
            dump_file(name, p, nidx * sz); IDirect3DIndexBuffer9_Unlock(ib);
            L(0, "  dump %s indexBytes=%u indices=%u", name, sz, nidx);
        } else L(0, "  dump indices FAILED to lock");
        IDirect3DIndexBuffer9_Release(ib);
    }
    g_ndraw++;
}
static UINT prim_verts(D3DPRIMITIVETYPE t, UINT n) { return t == D3DPT_TRIANGLELIST ? n * 3 : t == D3DPT_TRIANGLESTRIP || t == D3DPT_TRIANGLEFAN ? n + 2 : t == D3DPT_LINELIST ? n * 2 : t == D3DPT_LINESTRIP ? n + 1 : n; }
static HRESULT WINAPI hk_DrawIndexedPrimitive(D, D3DPRIMITIVETYPE t, INT base, UINT minI, UINT nv, UINT startI, UINT n) {
    L(0, "DrawIndexedPrimitive #%ld type=%d base=%d minIndex=%u numVertices=%u startIndex=%u prims=%u", g_ndraw, (int)t, base, minI, nv, startI, n);
    if (g_armed) dump_draw(d, (UINT)(base + (INT)minI), nv, startI, prim_verts(t, n));
    return g_o.DrawIndexedPrimitive(d, t, base, minI, nv, startI, n); }
static HRESULT WINAPI hk_DrawPrimitiveUP(D, D3DPRIMITIVETYPE t, UINT n, const void *data, UINT stride) {
    if (g_armed) { UINT verts = t == D3DPT_TRIANGLELIST ? n * 3 : t == D3DPT_TRIANGLESTRIP || t == D3DPT_TRIANGLEFAN ? n + 2 : t == D3DPT_LINELIST ? n * 2 : n + 1;
        L(0, "DrawPrimitiveUP type=%d prims=%u stride=%u verts=%u", (int)t, n, stride, verts);
        for (UINT i = 0; i < verts && i < 8; i++) { char b[512]; floats(b, sizeof b, (const float *)((const BYTE *)data + i * stride), stride / 4); L(0, "  v%u:%s", i, b); } }
    return g_o.DrawPrimitiveUP(d, t, n, data, stride); }
static HRESULT WINAPI hk_DrawIndexedPrimitiveUP(D, D3DPRIMITIVETYPE t, UINT minI, UINT nv, UINT n, const void *idx, D3DFORMAT fmt, const void *data, UINT stride) { L(0, "DrawIndexedPrimitiveUP type=%d numVertices=%u prims=%u stride=%u", (int)t, nv, n, stride); return g_o.DrawIndexedPrimitiveUP(d, t, minI, nv, n, idx, fmt, data, stride); }
static HRESULT WINAPI hk_StretchRect(D, IDirect3DSurface9 *a, const RECT *ra, IDirect3DSurface9 *b, const RECT *rb, D3DTEXTUREFILTERTYPE f) { L(0, "StretchRect src=%p dst=%p filter=%d", a, b, (int)f); return g_o.StretchRect(d, a, ra, b, rb, f); }
/* creation: logged for the whole run, so every pointer in the frame can be resolved */
static HRESULT WINAPI hk_CreateTexture(D, UINT w, UINT h, UINT lv, DWORD us, D3DFORMAT f, D3DPOOL p, IDirect3DTexture9 **t, HANDLE *sh) { HRESULT hr = g_o.CreateTexture(d, w, h, lv, us, f, p, t, sh); L(1, "CreateTexture %ux%u levels=%u usage=%#lx fmt=%d pool=%d -> %p hr=%#lx", w, h, lv, us, (int)f, (int)p, SUCCEEDED(hr) ? *t : NULL, hr); if (SUCCEEDED(hr) && g_ncreated < 512) g_created[g_ncreated++] = *t; return hr; }
static HRESULT WINAPI hk_CreateCubeTexture(D, UINT e, UINT lv, DWORD us, D3DFORMAT f, D3DPOOL p, IDirect3DCubeTexture9 **t, HANDLE *sh) { HRESULT hr = g_o.CreateCubeTexture(d, e, lv, us, f, p, t, sh); L(1, "CreateCubeTexture edge=%u levels=%u usage=%#lx fmt=%d pool=%d -> %p hr=%#lx", e, lv, us, (int)f, (int)p, SUCCEEDED(hr) ? *t : NULL, hr); return hr; }
static HRESULT WINAPI hk_CreateVertexBuffer(D, UINT len, DWORD us, DWORD fvf, D3DPOOL p, IDirect3DVertexBuffer9 **vb, HANDLE *sh) { HRESULT hr = g_o.CreateVertexBuffer(d, len, us, fvf, p, vb, sh); L(1, "CreateVertexBuffer bytes=%u usage=%#lx fvf=%#lx pool=%d -> %p", len, us, fvf, (int)p, SUCCEEDED(hr) ? *vb : NULL); return hr; }
static HRESULT WINAPI hk_CreateIndexBuffer(D, UINT len, DWORD us, D3DFORMAT f, D3DPOOL p, IDirect3DIndexBuffer9 **ib, HANDLE *sh) { HRESULT hr = g_o.CreateIndexBuffer(d, len, us, f, p, ib, sh); L(1, "CreateIndexBuffer bytes=%u usage=%#lx fmt=%d pool=%d -> %p", len, us, (int)f, (int)p, SUCCEEDED(hr) ? *ib : NULL); return hr; }
static HRESULT WINAPI hk_CreateDepthStencilSurface(D, UINT w, UINT h, D3DFORMAT f, D3DMULTISAMPLE_TYPE ms, DWORD q, BOOL disc, IDirect3DSurface9 **s, HANDLE *sh) { HRESULT hr = g_o.CreateDepthStencilSurface(d, w, h, f, ms, q, disc, s, sh); L(1, "CreateDepthStencilSurface %ux%u fmt=%d -> %p", w, h, (int)f, SUCCEEDED(hr) ? *s : NULL); return hr; }
static HRESULT WINAPI hk_CreateVertexDeclaration(D, const D3DVERTEXELEMENT9 *e, IDirect3DVertexDeclaration9 **out) {
    HRESULT hr = g_o.CreateVertexDeclaration(d, e, out); char b[1024]; size_t o = 0; b[0] = 0;
    for (const D3DVERTEXELEMENT9 *p = e; p->Stream != 0xFF && o + 64 < sizeof b; p++) o += _snprintf(b + o, sizeof b - o, " [stream=%u offset=%u type=%u method=%u usage=%u index=%u]", p->Stream, p->Offset, p->Type, p->Method, p->Usage, p->UsageIndex);
    L(1, "CreateVertexDeclaration -> %p :%s", SUCCEEDED(hr) ? *out : NULL, b); return hr; }
static void dump_shader(const DWORD *code, size_t n) { char name[64]; _snprintf(name, sizeof name, "wbshader_%03ld.bin", g_nshader++); dump_bytes(name, code, (UINT)n); }
static HRESULT WINAPI hk_CreateVertexShader(D, const DWORD *code, IDirect3DVertexShader9 **s) { HRESULT hr = g_o.CreateVertexShader(d, code, s); size_t n = shader_bytes(code); L(1, "CreateVertexShader #%ld bytes=%u fnv=%08x -> %p", g_nshader, (unsigned)n, fnv(code, n), SUCCEEDED(hr) ? *s : NULL); dump_shader(code, n); return hr; }
static HRESULT WINAPI hk_CreatePixelShader(D, const DWORD *code, IDirect3DPixelShader9 **s) { HRESULT hr = g_o.CreatePixelShader(d, code, s); size_t n = shader_bytes(code); L(1, "CreatePixelShader #%ld bytes=%u fnv=%08x -> %p", g_nshader, (unsigned)n, fnv(code, n), SUCCEEDED(hr) ? *s : NULL); dump_shader(code, n); return hr; }
#undef D

/* Everything the frame inherits: a trace of one frame's state CHANGES is not replayable
 * without the state it started from. Written once, at FRAME BEGIN, through the original
 * (unhooked) getters. */
static IDirect3DDevice9 *g_dev = NULL;
static void snapshot_state(void) {
    IDirect3DDevice9 *d = g_dev; if (!d) return; DWORD v; char b[1800];
    L(0, "STATE BEGIN");
    for (int st = 7; st <= 209; st++) if (SUCCEEDED(g_o.GetRenderState(d, (D3DRENDERSTATETYPE)st, &v))) L(0, "SetRenderState %d = %#lx", st, v);
    for (DWORD sm = 0; sm < 16; sm++) {
        IDirect3DBaseTexture9 *t = NULL; g_o.GetTexture(d, sm, &t);
        L(0, "SetTexture stage=%lu texture=%p", sm, t); if (t) { dump_texture(t); IDirect3DBaseTexture9_Release(t); }
        for (int ty = 1; ty <= 13; ty++) if (SUCCEEDED(g_o.GetSamplerState(d, sm, (D3DSAMPLERSTATETYPE)ty, &v))) L(0, "SetSamplerState sampler=%lu type=%d = %#lx", sm, ty, v);
    }
    float c[4 * 96];
    if (SUCCEEDED(g_o.GetVertexShaderConstantF(d, 0, c, 96))) for (int i = 0; i < 96; i += 8) { floats(b, sizeof b, c + i * 4, 32); L(0, "SetVertexShaderConstantF reg=%d count=8 :%s", i, b); }
    if (SUCCEEDED(g_o.GetPixelShaderConstantF(d, 0, c, 32))) for (int i = 0; i < 32; i += 8) { floats(b, sizeof b, c + i * 4, 32); L(0, "SetPixelShaderConstantF reg=%d count=8 :%s", i, b); }
    IDirect3DVertexShader9 *vs = NULL; IDirect3DPixelShader9 *ps = NULL; IDirect3DVertexDeclaration9 *dc = NULL; IDirect3DIndexBuffer9 *ib = NULL;
    g_o.GetVertexShader(d, &vs); g_o.GetPixelShader(d, &ps); g_o.GetVertexDeclaration(d, &dc); g_o.GetIndices(d, &ib);
    L(0, "SetVertexShader vs=%p", vs); L(0, "SetPixelShader ps=%p", ps); L(0, "SetVertexDeclaration decl=%p", dc); L(0, "SetIndices ib=%p", ib);
    if (vs) IUnknown_Release((IUnknown *)vs); if (ps) IUnknown_Release((IUnknown *)ps); if (dc) IUnknown_Release((IUnknown *)dc); if (ib) IUnknown_Release((IUnknown *)ib);
    for (UINT sn = 0; sn < 4; sn++) { IDirect3DVertexBuffer9 *vb = NULL; UINT off = 0, stride = 0; g_o.GetStreamSource(d, sn, &vb, &off, &stride); L(0, "SetStreamSource stream=%u vb=%p offset=%u stride=%u", sn, vb, off, stride); if (vb) IUnknown_Release((IUnknown *)vb); }
    IDirect3DSurface9 *rt = NULL; D3DSURFACE_DESC ds = {0}; void *cont = NULL;
    if (SUCCEEDED(g_o.GetRenderTarget(d, 0, &rt)) && rt) { IDirect3DSurface9_GetDesc(rt, &ds); if (SUCCEEDED(IDirect3DSurface9_GetContainer(rt, &IID_IDirect3DTexture9, &cont)) && cont) IUnknown_Release((IUnknown *)cont);
        L(0, "SetRenderTarget index=0 surface=%p texture=%p %ux%u fmt=%d", rt, cont, ds.Width, ds.Height, (int)ds.Format); IUnknown_Release((IUnknown *)rt); }
    D3DVIEWPORT9 vp; if (SUCCEEDED(g_o.GetViewport(d, &vp))) L(0, "SetViewport x=%lu y=%lu w=%lu h=%lu minz=%.9g maxz=%.9g", vp.X, vp.Y, vp.Width, vp.Height, (double)vp.MinZ, (double)vp.MaxZ);
    RECT sr; if (SUCCEEDED(g_o.GetScissorRect(d, &sr))) L(0, "SetScissorRect %ld %ld %ld %ld", sr.left, sr.top, sr.right, sr.bottom);
    /* WB_TEXALL=1: every texture created so far, not only the ones this frame binds —
     * the source for baking the port's texture assets from what the ORIGINAL's decoders
     * (ijl10, libpng) produced, rather than from a browser's decoders. */
    if (g_texall) for (int i = 0; i < g_ncreated; i++) dump_texture((IDirect3DBaseTexture9 *)g_created[i]);
    L(0, "STATE END");
}

static void patch_device(IDirect3DDevice9 *dev) {
    static int done = 0; if (done) return; done = 1;
    IDirect3DDevice9Vtbl *v = dev->lpVtbl; DWORD old;
    g_o = *v; g_dev = dev;
    if (!VirtualProtect(v, sizeof *v, PAGE_EXECUTE_READWRITE, &old)) { L(1, "device vtable: VirtualProtect FAILED"); return; }
#define H(m) v->m = hk_##m
    H(Present); H(BeginScene); H(EndScene); H(Clear); H(SetRenderTarget); H(SetDepthStencilSurface); H(SetViewport);
    H(SetRenderState); H(SetTexture); H(SetSamplerState); H(SetTextureStageState); H(SetTransform); H(SetFVF); H(SetScissorRect);
    H(SetVertexDeclaration); H(SetStreamSource); H(SetIndices); H(SetVertexShader); H(SetPixelShader);
    H(SetVertexShaderConstantF); H(SetPixelShaderConstantF); H(DrawPrimitive); H(DrawIndexedPrimitive); H(DrawPrimitiveUP);
    H(DrawIndexedPrimitiveUP); H(StretchRect); H(CreateTexture); H(CreateCubeTexture); H(CreateVertexBuffer); H(CreateIndexBuffer);
    H(CreateDepthStencilSurface); H(CreateVertexDeclaration); H(CreateVertexShader); H(CreatePixelShader);
#undef H
    VirtualProtect(v, sizeof *v, old, &old);
    L(1, "device %p: 34 methods hooked", dev);
    if (g_d3d_loading) { g_armed = 1; L(0, "FRAME BEGIN frame=0 show_us=0 (loading screen: device creation .. first Present)"); snapshot_state(); }
}
static HRESULT WINAPI hk_CreateDevice(IDirect3D9 *d9, UINT ad, D3DDEVTYPE dt, HWND w, DWORD fl, D3DPRESENT_PARAMETERS *pp, IDirect3DDevice9 **out) {
    HRESULT hr = g_o9.CreateDevice(d9, ad, dt, w, fl, pp, out);
    L(1, "CreateDevice type=%d flags=%#lx backbuffer=%ux%u fmt=%d count=%u windowed=%d depth=%d(auto=%d) swap=%d interval=%#x hr=%#lx", (int)dt, fl, pp->BackBufferWidth, pp->BackBufferHeight, (int)pp->BackBufferFormat, pp->BackBufferCount, pp->Windowed, (int)pp->AutoDepthStencilFormat, pp->EnableAutoDepthStencil, (int)pp->SwapEffect, pp->PresentationInterval, hr);
    if (SUCCEEDED(hr) && *out) patch_device(*out);
    return hr;
}
static IDirect3D9 *(WINAPI *real_Create9)(UINT);
static IDirect3D9 *WINAPI hooked_Create9(UINT sdk) {
    IDirect3D9 *d9 = real_Create9(sdk);
    static int done = 0;
    if (d9 && !done) { done = 1; IDirect3D9Vtbl *v = d9->lpVtbl; DWORD old; g_o9 = *v;
        if (VirtualProtect(v, sizeof *v, PAGE_EXECUTE_READWRITE, &old)) { v->CreateDevice = hk_CreateDevice; VirtualProtect(v, sizeof *v, old, &old); } }
    L(1, "Direct3DCreate9 sdk=%u -> %p", sdk, d9);
    return d9;
}
/* The slot at `va` must hold exactly GetProcAddress(dll, fn): that is the guard that the VA,
 * read from the unpacked image's import directory, is the import it is believed to be. */
static void *patch_slot(DWORD va, const char *dll, const char *fn, void *repl) {
    HMODULE m = GetModuleHandleA(dll); if (!m) return NULL;
    void *want = (void *)GetProcAddress(m, fn); void **slot = (void **)(DWORD_PTR)va;
    if (!want || *slot != want) { TR("slot %#lx is not %s!%s (holds %p, expected %p)", va, dll, fn, *slot, want); return NULL; }
    DWORD old; if (!VirtualProtect(slot, sizeof *slot, PAGE_READWRITE, &old)) return NULL;
    void *prev = *slot; *slot = repl; VirtualProtect(slot, sizeof *slot, old, &old);
    return prev;
}

static LONGLONG env_ll(const char *name, LONGLONG dflt) {
    char b[64]; DWORD n = GetEnvironmentVariableA(name, b, sizeof b);
    return (n && n < sizeof b) ? _atoi64(b) : dflt;
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID reserved) {
    if (reason != DLL_PROCESS_ATTACH) return TRUE;
    g_trace = (long)env_ll("WB_TRACE", 0);
    g_trace_every = (long)env_ll("WB_TRACE_EVERY", 60);
    g_step = env_ll("WB_STEP_US", 16667);
    g_cursor = (long)env_ll("WB_CURSOR", 0);
    char b[64]; DWORD n = GetEnvironmentVariableA("WB_HOLD_SECONDS", b, sizeof b);
    if (n && n < sizeof b) g_hold = (LONGLONG)(atof(b) * (double)QPC_FREQ + 0.5);
    n = GetEnvironmentVariableA("WB_START_SECONDS", b, sizeof b);
    if (n && n < sizeof b) g_start = (LONGLONG)(atof(b) * (double)QPC_FREQ + 0.5);
    g_ff = env_ll("WB_FF_STEP_US", 500000);
    void *a = patch_slot(0x7747b8, "KERNEL32.dll", "QueryPerformanceCounter", (void *)hooked_QPC);
    void *f = patch_slot(0x774654, "KERNEL32.dll", "QueryPerformanceFrequency", (void *)hooked_QPF);
    real_PeekMessageA = (BOOL (WINAPI *)(LPMSG, HWND, UINT, UINT, UINT))patch_slot(0x774878, "USER32.dll", "PeekMessageA", (void *)hooked_PeekMessageA);
    real_GetPosition = (QWORD (WINAPI *)(DWORD))patch_slot(0x7745a8, "BASS.dll", "BASS_ChannelGetPosition", (void *)hooked_GetPosition);
    g_d3d = (long)env_ll("WB_D3D", 0);
    g_d3d_after = (long)env_ll("WB_D3D_AFTER", 3);
    g_d3d_frame = (long)env_ll("WB_D3D_FRAME", -1);
    g_texall = (long)env_ll("WB_TEXALL", 0);
    g_d3d_loading = (long)env_ll("WB_D3D_LOADING", 0);
    if (g_d3d) {
        g_log = CreateFileA("wbtrace.log", GENERIC_WRITE, FILE_SHARE_READ, NULL, CREATE_ALWAYS, 0, NULL);
        real_Create9 = (IDirect3D9 *(WINAPI *)(UINT))patch_slot(0x7748e0, "d3d9.dll", "Direct3DCreate9", (void *)hooked_Create9);
        TR("d3d tracer: Direct3DCreate9 %s", real_Create9 ? "hooked" : "NOT FOUND");
        real_WriteFile = (BOOL (WINAPI *)(HANDLE, LPCVOID, DWORD, LPDWORD, LPOVERLAPPED))patch_slot(0x77473c, "KERNEL32.dll", "WriteFile", (void *)hooked_WriteFile);
        real_B2S = (float (WINAPI *)(DWORD, QWORD))patch_slot(0x774594, "BASS.dll", "BASS_ChannelBytes2Seconds", (void *)hooked_B2S);
        real_StreamPlay = (BOOL (WINAPI *)(DWORD, BOOL, DWORD))patch_slot(0x77459c, "BASS.dll", "BASS_StreamPlay", (void *)hooked_StreamPlay);
        L(1, "hooks: WriteFile %s, BASS_ChannelBytes2Seconds %s, BASS_StreamPlay %s", real_WriteFile ? "hooked" : "NOT FOUND", real_B2S ? "hooked" : "NOT FOUND", real_StreamPlay ? "hooked" : "NOT FOUND");
    }
    TR("attached: QPC %s, QPF %s, PeekMessageA %s, BASS_ChannelGetPosition %s; step_us=%ld hold_us=%ld cursor_model=%ld",
       a ? "hooked" : "NOT FOUND", f ? "hooked" : "NOT FOUND", real_PeekMessageA ? "hooked" : "NOT FOUND",
       real_GetPosition ? "hooked" : "NOT FOUND", (long)g_step, (long)g_hold, g_cursor);
    return TRUE;
}
