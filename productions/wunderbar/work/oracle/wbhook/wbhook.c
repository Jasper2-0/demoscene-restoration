/* wbhook.c — make "BH04 wunderbar.exe" a function of a frame number.
 *
 * Loaded as a PROXY for ijl10.dll: the exe imports ijl10.dll by name, so the real one
 * is renamed ijl10_real.dll, this is installed as ijl10.dll, and wbhook.def forwards
 * all six exports. Nothing about JPEG decoding changes; the import is only the door.
 *
 * MODE:       RECORD — it changes what the original's clocks read and logs what it did.
 * OBSERVABLE: three inputs of the engine, replaced:
 *   1. QueryPerformanceCounter / QueryPerformanceFrequency (IAT). Both of the engine's
 *      timers — the show clock behind the Ogg player's slot +0x18 and the engine's own —
 *      are instances of one class (table 0x7bdf80) whose only time source is these two
 *      calls (check-clock.mjs C4).
 *   2. PeekMessageA (IAT). Its single call site, 0x54cc33, is the top of the main loop,
 *      so one call from there is one frame. That is the tick: the counter advances by
 *      WB_STEP_US per FRAME, not per call and not per wall second.
 *   3. IDirectSoundBuffer::GetCurrentPosition as called at 0x69e8ae, inside the
 *      player's spectrum function (0x69e830). The six bytes at 0x69e8ab
 *      (`mov edx,[eax]; push ecx; call [edx+0x10]`) become `push ecx; call hook`.
 *
 * UNITS (environment):
 *   WB_STEP_US        microseconds the counter advances per frame (default 16667).
 *   WB_START_SECONDS  fast-forward: until show time reaches this, each frame advances
 *   WB_FF_STEP_US     WB_FF_STEP_US (default 500000) instead of WB_STEP_US. The frames
 *                     still run, so every crossing is taken in order and integrated
 *                     state has a (coarse) history. A port is comparable only if it is
 *                     stepped through the same schedule: FF steps to START, then STEP
 *                     to HOLD. (A single jump was tried first: beyond ~40 s the engine
 *                     stalls inside the first update after it.)
 *   WB_HOLD_SECONDS   show seconds at which the counter stops advancing. Unset = never.
 *                     Every frame from then on has identical clock inputs.
 *   WB_CURSOR         1 = report the play cursor as round(showSeconds * 44100) * 4 bytes
 *                     instead of the device's. 0 (default) = pass the real one through.
 *   WB_TRACE          1 = log to stderr as [wbhook] ...; every WB_TRACE_EVERY-th frame
 *                     (default 60) logs frame, show microseconds, real and model cursor.
 *
 * WHY PER FRAME. A hold on the show clock alone (editor-run.sh HOLD_SHOW_SECONDS) pins
 * which effects are active and nothing else: with it, screenshots 40 wall seconds apart
 * differ, because effect state is integrated frame by frame from the engine's other
 * timer and because the spectrum follows the still-playing music. Freezing both timers
 * instead would show a state the original never reaches (no history). Stepping them
 * together reproduces a run at a fixed frame rate and then stops it.
 *
 *   4. (WB_D3D=1) The Direct3D 9 device. Direct3DCreate9 is hooked in the IAT, then
 *      IDirect3D9::CreateDevice, then the device's own virtual table is patched in
 *      place. Resource creation is logged for the whole run; every state change, shader
 *      constant (WITH VALUES) and draw is logged for exactly ONE frame — the
 *      WB_D3D_AFTER-th (default 3) main-loop iteration after the hold is reached, or
 *      frame WB_D3D_FRAME if no hold is set. Output: wbtrace.log beside the exe, and
 *      each compiled shader's bytecode as wbshader_NNN.bin (D3DXCompileShaderFromFileA
 *      is hooked too, which is what ties a file name and its macros to a bytecode).
 *      This is the PROGRAM's call stream — what it asked Direct3D for — not wined3d's
 *      translation of it, which is what WINEDEBUG=+opengl would record here.
 *
 * LIMITATIONS: (1) the frame at show time T under a fixed step is ONE legitimate run of
 * the original — the run of a machine rendering at exactly that rate. A capture made at
 * another rate integrated differently. (2) WB_CURSOR=1 is a MODEL of the play cursor:
 * it assumes 16-bit stereo at 44100 Hz and that sound and show clock start together.
 * WB_CURSOR=0 with WB_TRACE=1 prints both so the model can be compared with the device.
 * (3) Anything that reads time by another route is not covered; GetTickCount has one
 * reference in the image, in the C runtime.
 */
#define CINTERFACE
#define COBJMACROS
#include <windows.h>
#include <initguid.h>
#include <d3d9.h>
#include <stdio.h>
#include <stdlib.h>

#define VA_PEEK_RETURN   0x0054cc39u   /* return address of the main loop's PeekMessageA */
#define VA_CURSOR_SITE   0x0069e8abu   /* mov edx,[eax]; push ecx; call [edx+0x10]        */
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

/* Stands in for IDirectSoundBuffer::GetCurrentPosition(this, &play, &write): same
 * stdcall shape, so the caller's stack is balanced exactly as the COM call left it. */
/* WB_PCM=1: write the track's whole DirectSound buffer to wbpcm.bin, once — the PCM the
 * original decoded itself (its static libvorbis, 2002), which is what its spectrum reads.
 * IDirectSoundBuffer vtable: GetCaps = slot 3, Lock = slot 11, Unlock = slot 19. */
static long g_pcm = 0, g_pcm_done = 0;
static void dump_pcm(void *buf) {
    typedef HRESULT (WINAPI *caps_t)(void *, DWORD *);
    typedef HRESULT (WINAPI *lock_t)(void *, DWORD, DWORD, void **, DWORD *, void **, DWORD *, DWORD);
    typedef HRESULT (WINAPI *unlock_t)(void *, void *, DWORD, void *, DWORD);
    void **vt = *(void ***)buf;
    DWORD caps[5] = { 20, 0, 0, 0, 0 };
    if (FAILED(((caps_t)vt[3])(buf, caps))) { TR("PCM: GetCaps failed"); return; }
    void *p1 = NULL, *p2 = NULL; DWORD n1 = 0, n2 = 0;
    if (FAILED(((lock_t)vt[11])(buf, 0, 0, &p1, &n1, &p2, &n2, 2 /* DSBLOCK_ENTIREBUFFER */))) { TR("PCM: Lock failed"); return; }
    HANDLE f = CreateFileA("wbpcm.bin", GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD w;
    if (f != INVALID_HANDLE_VALUE) { WriteFile(f, p1, n1, &w, NULL); if (p2 && n2) WriteFile(f, p2, n2, &w, NULL); CloseHandle(f); }
    ((unlock_t)vt[19])(buf, p1, n1, p2, n2);
    TR("PCM: wrote %lu + %lu bytes (buffer %lu bytes, flags %#lx)", n1, n2, caps[2], caps[1]);
}

static HRESULT WINAPI hooked_GetCurrentPosition(void *buf, DWORD *play, DWORD *write) {
    typedef HRESULT (WINAPI *fn_t)(void *, DWORD *, DWORD *);
    fn_t real = (fn_t)(*(void ***)buf)[4];                       /* vtable +0x10 */
    if (g_pcm && !g_pcm_done) { g_pcm_done = 1; dump_pcm(buf); }
    HRESULT hr = real(buf, play, write);
    DWORD model = (DWORD)(((g_qpc - QPC_BASE) * 44100 + QPC_FREQ / 2) / QPC_FREQ) * 4;
    static long last = -1;
    if (g_frame != last && g_frame % g_trace_every == 0) {
        last = g_frame;
        TR("frame %ld show_us %ld cursor_real %lu cursor_model %lu", g_frame, (long)(g_qpc - QPC_BASE),
           play ? (unsigned long)*play : 0ul, (unsigned long)model);
    }
    if (g_cursor && play) *play = model;
    return hr;
}

/* ------------------------------------------------------------------ D3D9 tracer */
static long g_d3d = 0, g_d3d_after = 3, g_d3d_frame = -1, g_armed = 0, g_held_frame = -1;  /* tentative above */
static HANDLE g_log = INVALID_HANDLE_VALUE;
static IDirect3DDevice9Vtbl g_o;                 /* the device's original methods */
static IDirect3D9Vtbl g_o9;
static long g_nshader = 0;
static long g_ndraw = 0;

static void L(int always, const char *fmt, ...) {
    if (g_log == INVALID_HANDLE_VALUE || !(always || g_armed)) return;
    char buf[2048]; va_list ap; va_start(ap, fmt);
    int n = _vsnprintf(buf, sizeof buf - 2, fmt, ap); va_end(ap);
    if (n < 0) n = sizeof buf - 2;
    buf[n++] = '\n'; DWORD w; WriteFile(g_log, buf, n, &w, NULL);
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
static HRESULT WINAPI hk_Present(D, const RECT *a, const RECT *b, HWND c, const RGNDATA *e) { L(0, "Present"); return g_o.Present(d, a, b, c, e); }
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
        if (stride && SUCCEEDED(IDirect3DVertexBuffer9_Lock(vb, off + firstVertex * stride, nv * stride, &p, D3DLOCK_READONLY)) && p) {
            _snprintf(name, sizeof name, "wbdraw_%03ld_s%u.bin", g_ndraw, s);
            dump_file(name, p, nv * stride); IDirect3DVertexBuffer9_Unlock(vb);
            L(0, "  dump %s stream=%u stride=%u vertices=%u fnv=%08x", name, s, stride, nv, fnv(p, nv * stride));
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
static HRESULT WINAPI hk_CreateVertexShader(D, const DWORD *code, IDirect3DVertexShader9 **s) { HRESULT hr = g_o.CreateVertexShader(d, code, s); size_t n = shader_bytes(code); L(1, "CreateVertexShader bytes=%u fnv=%08x -> %p", (unsigned)n, fnv(code, n), SUCCEEDED(hr) ? *s : NULL); return hr; }
static HRESULT WINAPI hk_CreatePixelShader(D, const DWORD *code, IDirect3DPixelShader9 **s) { HRESULT hr = g_o.CreatePixelShader(d, code, s); size_t n = shader_bytes(code); L(1, "CreatePixelShader bytes=%u fnv=%08x -> %p", (unsigned)n, fnv(code, n), SUCCEEDED(hr) ? *s : NULL); return hr; }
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
/* D3DX: only this one function is imported. Its result is the bytecode the engine
 * hands to CreateVertexShader/CreatePixelShader, so file name <-> fnv is made here. */
typedef struct { const char *Name, *Definition; } WBMACRO;
typedef struct WBBuffer { struct { void *QI, *AddRef, *Release; void *(WINAPI *GetBufferPointer)(struct WBBuffer *); DWORD (WINAPI *GetBufferSize)(struct WBBuffer *); } *v; } WBBuffer;
static HRESULT (WINAPI *real_Compile)(const char *, const WBMACRO *, void *, const char *, const char *, DWORD, WBBuffer **, WBBuffer **, void **);
static HRESULT WINAPI hooked_Compile(const char *file, const WBMACRO *def, void *inc, const char *entry, const char *profile, DWORD flags, WBBuffer **code, WBBuffer **err, void **ct) {
    HRESULT hr = real_Compile(file, def, inc, entry, profile, flags, code, err, ct);
    char m[512]; size_t o = 0; m[0] = 0;
    for (const WBMACRO *p = def; p && p->Name && o + 48 < sizeof m; p++) o += _snprintf(m + o, sizeof m - o, " %s=%s", p->Name, p->Definition ? p->Definition : "");
    if (SUCCEEDED(hr) && code && *code) {
        void *ptr = (*code)->v->GetBufferPointer(*code); DWORD n = (*code)->v->GetBufferSize(*code);
        char name[64]; _snprintf(name, sizeof name, "wbshader_%03ld.bin", g_nshader);
        HANDLE f = CreateFileA(name, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD w;
        if (f != INVALID_HANDLE_VALUE) { WriteFile(f, ptr, n, &w, NULL); CloseHandle(f); }
        L(1, "Compile #%ld file=%s entry=%s profile=%s flags=%#lx macros:%s -> bytes=%lu fnv=%08x", g_nshader++, file, entry, profile, flags, m, n, fnv(ptr, shader_bytes(ptr)));
    } else L(1, "Compile FAILED file=%s profile=%s hr=%#lx", file, profile, hr);
    return hr;
}

static void *patch_iat(const char *dll, const char *fn, void *repl) {
    BYTE *base = (BYTE *)GetModuleHandleA(NULL);
    IMAGE_NT_HEADERS *nt = (IMAGE_NT_HEADERS *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew);
    DWORD rva = nt->OptionalHeader.DataDirectory[IMAGE_DIRECTORY_ENTRY_IMPORT].VirtualAddress;
    for (IMAGE_IMPORT_DESCRIPTOR *imp = (IMAGE_IMPORT_DESCRIPTOR *)(base + rva); imp->Name; imp++) {
        if (lstrcmpiA((const char *)(base + imp->Name), dll) != 0) continue;
        IMAGE_THUNK_DATA *orig = (IMAGE_THUNK_DATA *)(base + (imp->OriginalFirstThunk ? imp->OriginalFirstThunk : imp->FirstThunk));
        IMAGE_THUNK_DATA *addr = (IMAGE_THUNK_DATA *)(base + imp->FirstThunk);
        for (; orig->u1.AddressOfData; orig++, addr++) {
            if (orig->u1.Ordinal & IMAGE_ORDINAL_FLAG) continue;
            if (lstrcmpA((const char *)((IMAGE_IMPORT_BY_NAME *)(base + orig->u1.AddressOfData))->Name, fn) != 0) continue;
            DWORD old; void *prev = (void *)addr->u1.Function;
            if (!VirtualProtect(&addr->u1.Function, sizeof(void *), PAGE_READWRITE, &old)) return NULL;
            addr->u1.Function = (DWORD_PTR)repl;
            VirtualProtect(&addr->u1.Function, sizeof(void *), old, &old);
            return prev;
        }
    }
    return NULL;
}

static int patch_cursor_site(void) {
    static const BYTE want[6] = { 0x8b, 0x10, 0x51, 0xff, 0x52, 0x10 };
    BYTE *p = (BYTE *)(DWORD_PTR)VA_CURSOR_SITE;
    for (int i = 0; i < 6; i++) if (p[i] != want[i]) return 0;
    DWORD old;
    if (!VirtualProtect(p, 6, PAGE_EXECUTE_READWRITE, &old)) return 0;
    p[0] = 0x51;                                                   /* push ecx       */
    p[1] = 0xe8;                                                   /* call rel32     */
    *(LONG *)(p + 2) = (LONG)((BYTE *)hooked_GetCurrentPosition - (p + 6));
    VirtualProtect(p, 6, old, &old);
    FlushInstructionCache(GetCurrentProcess(), p, 6);
    return 1;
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
    void *a = patch_iat("KERNEL32.dll", "QueryPerformanceCounter", (void *)hooked_QPC);
    void *f = patch_iat("KERNEL32.dll", "QueryPerformanceFrequency", (void *)hooked_QPF);
    real_PeekMessageA = (BOOL (WINAPI *)(LPMSG, HWND, UINT, UINT, UINT))patch_iat("USER32.dll", "PeekMessageA", (void *)hooked_PeekMessageA);
    int c = patch_cursor_site();
    g_d3d = (long)env_ll("WB_D3D", 0);
    g_d3d_after = (long)env_ll("WB_D3D_AFTER", 3);
    g_d3d_frame = (long)env_ll("WB_D3D_FRAME", -1);
    g_texall = (long)env_ll("WB_TEXALL", 0);
    g_pcm = (long)env_ll("WB_PCM", 0);
    if (g_d3d) {
        g_log = CreateFileA("wbtrace.log", GENERIC_WRITE, FILE_SHARE_READ, NULL, CREATE_ALWAYS, 0, NULL);
        real_Create9 = (IDirect3D9 *(WINAPI *)(UINT))patch_iat("d3d9.dll", "Direct3DCreate9", (void *)hooked_Create9);
        real_Compile = patch_iat("d3dx9_25.dll", "D3DXCompileShaderFromFileA", (void *)hooked_Compile);
        TR("d3d tracer: Direct3DCreate9 %s, D3DXCompileShaderFromFileA %s", real_Create9 ? "hooked" : "NOT FOUND", real_Compile ? "hooked" : "NOT FOUND");
    }
    TR("attached: QPC %s, QPF %s, PeekMessageA %s, cursor site %s; step_us=%ld hold_us=%ld cursor_model=%ld",
       a ? "hooked" : "NOT FOUND", f ? "hooked" : "NOT FOUND", real_PeekMessageA ? "hooked" : "NOT FOUND",
       c ? "patched" : "BYTES DIFFER", (long)g_step, (long)g_hold, g_cursor);
    return TRUE;
}
