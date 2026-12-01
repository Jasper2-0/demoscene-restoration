/* d3dtrace.c — included by ctwinmm.c: the Direct3D calls of chosen frames, with their VALUES.
 *
 * WHY: Wine's +ddraw channel prints pointers for matrices, vertices and textures, so two frames that
 * draw different geometry log the same lines (compare-grabs.mjs header). This records what the
 * pointers point at.
 * WHAT (the interfaces contour.exe calls, from a +ddraw census of run detA): IDirect3DDevice3
 * SetRenderState [22], SetLightState [24], SetTransform [25], MultiplyTransform [27],
 * DrawPrimitive [28], DrawIndexedPrimitive [29], SetTexture [38], SetTextureStageState [40],
 * SetCurrentViewport [12], BeginScene [9], EndScene [10]; IDirect3DViewport3 SetViewport [5],
 * SetViewport2 [17], Clear2 [20]. Reached by vtable from IDirectDraw4::QueryInterface(IID_IDirect3D3)
 * -> IDirect3D3::CreateDevice [8] / CreateViewport [6]. UNGUARDED vtable-index patches (Wine's
 * per-interface vtables), each logged PATCHED.
 * OUTPUT: CT_D3D_FRAMES=a,b,c (Flip numbers): for frame N — the calls between Flip N-1 and Flip N —
 *   <CT_GRAB_DIR>\d3d-NNNNN.log, one call per line, every float as its IEEE bits in hex:
 *     RS state value | LS state value | TSS stage type value | XF type m0..m15 | MXF type m0..m15
 *     TEX stage tex=<hash|null> | VP2 x y w h clipX clipY clipW clipH minZ maxZ | VP1 (same shape)
 *     CLR2 nrects flags color z stencil [rects] | DIP pt fvf nv ni flags | V <dwords of one vertex>
 *     I <indices> | DP pt fvf nv flags | BEGIN | END | SETVP
 *   and each texture the first time it is used in any recorded frame: tex-<hash>.raw (rows packed)
 *   with a TEXDEF line (hash w h bpp masks a-mask) in the frame log. hash = FNV-1a 64 of the rows.
 * LIMITATIONS: texture contents are read by locking the surface (QueryInterface for
 *   IDirectDrawSurface4) at SetTexture time, which can make wined3d download it: recorded frames
 *   are for values, not timing. Index data is assumed WORD (D3D6 has no 32-bit indices).
 */
#include <d3d.h>

static long g_d3dFrames[512], g_nD3dFrames = 0;
static HANDLE g_d3dLog = INVALID_HANDLE_VALUE;
static long g_d3dLogFrame = -1;

static void D(const char *fmt, ...) {
    if (g_d3dLog == INVALID_HANDLE_VALUE) return;
    char buf[1024]; va_list ap; va_start(ap, fmt); int n = wvsprintfA(buf, fmt, ap); va_end(ap);
    buf[n++] = '\n'; DWORD w; WriteFile(g_d3dLog, buf, n, &w, NULL);
}
static void Dwords(const char *tag, const DWORD *p, int n) {
    if (g_d3dLog == INVALID_HANDLE_VALUE) return;
    char buf[4096]; int k = wsprintfA(buf, "%s", tag);
    for (int i = 0; i < n && k < (int)sizeof buf - 12; i++) k += wsprintfA(buf + k, " %08lx", p[i]);
    buf[k++] = '\n'; DWORD w; WriteFile(g_d3dLog, buf, k, &w, NULL);
}
/* Called on the render thread after each Flip (frame g_flips is done; g_flips+1 begins). */
static void d3d_frame_boundary(void) {
    if (g_d3dLog != INVALID_HANDLE_VALUE) { D("FRAMEEND %ld", g_d3dLogFrame); CloseHandle(g_d3dLog); g_d3dLog = INVALID_HANDLE_VALUE; L("D3D frame %ld recorded", g_d3dLogFrame); }
    long next = g_flips + 1;
    for (int i = 0; i < g_nD3dFrames; i++) if (g_d3dFrames[i] == next && g_grabDir[0]) {
        char path[300]; wsprintfA(path, "%s\\d3d-%05ld.log", g_grabDir, next);
        g_d3dLog = CreateFileA(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL);
        g_d3dLogFrame = next;
        EnterCriticalSection(&g_cs); LONGLONG us = g_playUs; LeaveCriticalSection(&g_cs);
        D("FRAME %ld playUs=%ld", next, (long)us);
    }
}
static int fvf_size(DWORD fvf) {
    int s = 0;
    switch (fvf & 0xe) { case 0x2: s = 12; break; case 0x4: s = 16; break; case 0x6: s = 16; break; case 0x8: s = 20; break; case 0xa: s = 24; break; case 0xc: s = 28; break; }
    if (fvf & 0x10) s += 12;
    if (fvf & 0x20) s += 4;
    if (fvf & 0x40) s += 4;
    if (fvf & 0x80) s += 4;
    s += ((fvf >> 8) & 0xf) * 8;
    return s;
}

/* ---- textures: content-hashed, dumped once --------------------------------------------------- */
static unsigned __int64 g_texSeen[512]; static int g_nTexSeen = 0;
static const GUID IID_DDS4 = {0x0b2b8630, 0xad35, 0x11d0, {0x8e, 0xa6, 0x00, 0x60, 0x97, 0x97, 0xea, 0x5b}};
static void log_texture(DWORD stage, void *tex) {
    if (!tex) { D("TEX %lu null", stage); return; }
    void *surf = NULL;
    if (((HRESULT (WINAPI *)(void *, const GUID *, void **))vtbl(tex)[0])(tex, &IID_DDS4, &surf) || !surf) { D("TEX %lu %p (no surface)", stage, tex); return; }
    DDSURFACEDESC2 d; ZeroMemory(&d, sizeof d); d.dwSize = sizeof d;
    HRESULT hr = ((HRESULT (WINAPI *)(void *, RECT *, DDSURFACEDESC2 *, DWORD, HANDLE))vtbl(surf)[25])(surf, NULL, &d, DDLOCK_WAIT | DDLOCK_READONLY, NULL);
    if (hr) { D("TEX %lu %p (lock hr=%#lx)", stage, tex, (unsigned long)hr); ((ULONG (WINAPI *)(void *))vtbl(surf)[2])(surf); return; }
    DWORD row = d.dwWidth * (d.ddpfPixelFormat.dwRGBBitCount / 8);
    unsigned __int64 h = 0xcbf29ce484222325ULL;
    for (DWORD y = 0; y < d.dwHeight; y++) { BYTE *p = (BYTE *)d.lpSurface + y * d.lPitch; for (DWORD x = 0; x < row; x++) { h ^= p[x]; h *= 0x100000001b3ULL; } }
    int seen = 0; for (int i = 0; i < g_nTexSeen; i++) if (g_texSeen[i] == h) seen = 1;
    if (!seen) {
        if (g_nTexSeen < 512) g_texSeen[g_nTexSeen++] = h;
        char path[300]; wsprintfA(path, "%s\\tex-%08lx%08lx.raw", g_grabDir, (DWORD)(h >> 32), (DWORD)h);
        HANDLE f = CreateFileA(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL); DWORD w;
        if (f != INVALID_HANDLE_VALUE) { for (DWORD y = 0; y < d.dwHeight; y++) WriteFile(f, (BYTE *)d.lpSurface + y * d.lPitch, row, &w, NULL); CloseHandle(f); }
    }
    ((HRESULT (WINAPI *)(void *, RECT *))vtbl(surf)[32])(surf, NULL);
    ((ULONG (WINAPI *)(void *))vtbl(surf)[2])(surf);
    D("TEXDEF %08lx%08lx %lu %lu %lu %08lx %08lx %08lx %08lx", (DWORD)(h >> 32), (DWORD)h, d.dwWidth, d.dwHeight, d.ddpfPixelFormat.dwRGBBitCount,
      d.ddpfPixelFormat.dwRBitMask, d.ddpfPixelFormat.dwGBitMask, d.ddpfPixelFormat.dwBBitMask, d.ddpfPixelFormat.dwRGBAlphaBitMask);
    D("TEX %lu %08lx%08lx", stage, (DWORD)(h >> 32), (DWORD)h);
}

/* ---- device3 ------------------------------------------------------------------------------------ */
#define REC (g_d3dLog != INVALID_HANDLE_VALUE)
static HRESULT (WINAPI *r_SetRS)(void *, DWORD, DWORD);
static HRESULT WINAPI h_SetRS(void *s, DWORD a, DWORD b) { if (REC) D("RS %lx %lx", a, b); return r_SetRS(s, a, b); }
static HRESULT (WINAPI *r_SetLS)(void *, DWORD, DWORD);
static HRESULT WINAPI h_SetLS(void *s, DWORD a, DWORD b) { if (REC) D("LS %lx %lx", a, b); return r_SetLS(s, a, b); }
static HRESULT (WINAPI *r_SetXF)(void *, DWORD, DWORD *);
static HRESULT WINAPI h_SetXF(void *s, DWORD t, DWORD *m) { if (REC) { char tag[24]; wsprintfA(tag, "XF %lx", t); Dwords(tag, m, 16); } return r_SetXF(s, t, m); }
static HRESULT (WINAPI *r_MulXF)(void *, DWORD, DWORD *);
static HRESULT WINAPI h_MulXF(void *s, DWORD t, DWORD *m) { if (REC) { char tag[24]; wsprintfA(tag, "MXF %lx", t); Dwords(tag, m, 16); } return r_MulXF(s, t, m); }
static HRESULT (WINAPI *r_DP)(void *, DWORD, DWORD, DWORD *, DWORD, DWORD);
static HRESULT WINAPI h_DP(void *s, DWORD pt, DWORD fvf, DWORD *v, DWORD nv, DWORD fl) {
    if (REC) { D("DP %lx %lx %lu %lx", pt, fvf, nv, fl); int n = fvf_size(fvf) / 4; for (DWORD i = 0; i < nv; i++) Dwords("V", v + i * n, n); }
    return r_DP(s, pt, fvf, v, nv, fl);
}
static HRESULT (WINAPI *r_DIP)(void *, DWORD, DWORD, DWORD *, DWORD, WORD *, DWORD, DWORD);
static HRESULT WINAPI h_DIP(void *s, DWORD pt, DWORD fvf, DWORD *v, DWORD nv, WORD *ix, DWORD ni, DWORD fl) {
    if (REC) {
        D("DIP %lx %lx %lu %lu %lx", pt, fvf, nv, ni, fl); int n = fvf_size(fvf) / 4;
        for (DWORD i = 0; i < nv; i++) Dwords("V", v + i * n, n);
        char buf[4096]; int k = 1; buf[0] = 'I';
        for (DWORD i = 0; i < ni; i++) { k += wsprintfA(buf + k, " %u", ix[i]); if (k > 4000 || i == ni - 1) { buf[k++] = '\n'; DWORD w; WriteFile(g_d3dLog, buf, k, &w, NULL); k = 1; } }
    }
    return r_DIP(s, pt, fvf, v, nv, ix, ni, fl);
}
static HRESULT (WINAPI *r_SetTex)(void *, DWORD, void *);
static HRESULT WINAPI h_SetTex(void *s, DWORD st, void *t) { if (REC) log_texture(st, t); return r_SetTex(s, st, t); }
static HRESULT (WINAPI *r_SetTSS)(void *, DWORD, DWORD, DWORD);
static HRESULT WINAPI h_SetTSS(void *s, DWORD st, DWORD ty, DWORD v) { if (REC) D("TSS %lu %lx %lx", st, ty, v); return r_SetTSS(s, st, ty, v); }
static HRESULT (WINAPI *r_SetCurVP)(void *, void *);
static HRESULT WINAPI h_SetCurVP(void *s, void *vp) { if (REC) D("SETVP"); return r_SetCurVP(s, vp); }
static HRESULT (WINAPI *r_Begin)(void *);
static HRESULT WINAPI h_Begin(void *s) { if (REC) D("BEGIN"); return r_Begin(s); }
static HRESULT (WINAPI *r_End)(void *);
static HRESULT WINAPI h_End(void *s) { if (REC) D("END"); return r_End(s); }

/* ---- viewport3 ---------------------------------------------------------------------------------- */
static HRESULT (WINAPI *r_SetVP2)(void *, DWORD *);
static HRESULT WINAPI h_SetVP2(void *s, DWORD *v) { if (REC) Dwords("VP2", v + 1, 10); return r_SetVP2(s, v); }
static HRESULT (WINAPI *r_SetVP1)(void *, DWORD *);
static HRESULT WINAPI h_SetVP1(void *s, DWORD *v) { if (REC) Dwords("VP1", v + 1, 10); return r_SetVP1(s, v); }
static HRESULT (WINAPI *r_Clear2)(void *, DWORD, DWORD *, DWORD, DWORD, DWORD, DWORD);
static HRESULT WINAPI h_Clear2(void *s, DWORD n, DWORD *rects, DWORD fl, DWORD color, DWORD z, DWORD st) {
    if (REC) { D("CLR2 %lu %lx %08lx %08lx %lx", n, fl, color, z, st); if (rects) Dwords("RECTS", rects, (int)(n * 4 > 64 ? 64 : n * 4)); }
    return r_Clear2(s, n, rects, fl, color, z, st);
}

/* ---- the chain ----------------------------------------------------------------------------------- */
static HRESULT (WINAPI *r_CreateViewport)(void *, void ***, void *);
static HRESULT WINAPI h_CreateViewport(void *s, void ***out, void *outer) {
    HRESULT r = r_CreateViewport(s, out, outer);
    if (r == 0 && out && *out && !r_SetVP2) {
        void **vt = vtbl(*out);
        patch_ptr(&vt[5], h_SetVP1, (void **)&r_SetVP1, "IDirect3DViewport3::SetViewport");
        patch_ptr(&vt[17], h_SetVP2, (void **)&r_SetVP2, "IDirect3DViewport3::SetViewport2");
        patch_ptr(&vt[20], h_Clear2, (void **)&r_Clear2, "IDirect3DViewport3::Clear2");
    }
    return r;
}
static HRESULT (WINAPI *r_CreateDevice)(void *, const GUID *, void *, void ***, void *);
static HRESULT WINAPI h_CreateDevice(void *s, const GUID *cls, void *surf, void ***out, void *outer) {
    HRESULT r = r_CreateDevice(s, cls, surf, out, outer);
    if (r == 0 && out && *out && !r_SetRS) {
        void **vt = vtbl(*out);
        patch_ptr(&vt[9], h_Begin, (void **)&r_Begin, "IDirect3DDevice3::BeginScene");
        patch_ptr(&vt[10], h_End, (void **)&r_End, "IDirect3DDevice3::EndScene");
        patch_ptr(&vt[12], h_SetCurVP, (void **)&r_SetCurVP, "IDirect3DDevice3::SetCurrentViewport");
        patch_ptr(&vt[22], h_SetRS, (void **)&r_SetRS, "IDirect3DDevice3::SetRenderState");
        patch_ptr(&vt[24], h_SetLS, (void **)&r_SetLS, "IDirect3DDevice3::SetLightState");
        patch_ptr(&vt[25], h_SetXF, (void **)&r_SetXF, "IDirect3DDevice3::SetTransform");
        patch_ptr(&vt[27], h_MulXF, (void **)&r_MulXF, "IDirect3DDevice3::MultiplyTransform");
        patch_ptr(&vt[28], h_DP, (void **)&r_DP, "IDirect3DDevice3::DrawPrimitive");
        patch_ptr(&vt[29], h_DIP, (void **)&r_DIP, "IDirect3DDevice3::DrawIndexedPrimitive");
        patch_ptr(&vt[38], h_SetTex, (void **)&r_SetTex, "IDirect3DDevice3::SetTexture");
        patch_ptr(&vt[40], h_SetTSS, (void **)&r_SetTSS, "IDirect3DDevice3::SetTextureStageState");
    }
    return r;
}
static const GUID IID_D3D3 = {0xbb223240, 0xe72b, 0x11d0, {0xa9, 0xb4, 0x00, 0xaa, 0x00, 0xc0, 0x99, 0x3e}};
static HRESULT (WINAPI *r_DD4QI)(void *, const GUID *, void ***);
static HRESULT WINAPI h_DD4QI(void *s, const GUID *iid, void ***out) {
    HRESULT r = r_DD4QI(s, iid, out);
    if (r == 0 && out && *out && !memcmp(iid, &IID_D3D3, sizeof *iid) && !r_CreateDevice) {
        void **vt = vtbl(*out);
        patch_ptr(&vt[6], h_CreateViewport, (void **)&r_CreateViewport, "IDirect3D3::CreateViewport");
        patch_ptr(&vt[8], h_CreateDevice, (void **)&r_CreateDevice, "IDirect3D3::CreateDevice");
    }
    return r;
}
static void d3dtrace_init(void) {
    char b[4096]; DWORD n = GetEnvironmentVariableA("CT_D3D_FRAMES", b, sizeof b);
    if (!n || n >= sizeof b) return;
    for (char *p = b; *p && g_nD3dFrames < 512;) { g_d3dFrames[g_nD3dFrames++] = atol(p); while (*p && *p != ',') p++; if (*p) p++; }
    L("D3D trace armed for %ld frame(s), first %ld", g_nD3dFrames, g_d3dFrames[0]);
}
