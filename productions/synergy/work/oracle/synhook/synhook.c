/* synhook.c — the recorder for synergy (Nosferatu, 2001): sits between the exe and d3d8.
 *
 * HOW IT GETS IN: the exe imports exactly one d3d8 function, Direct3DCreate8. The staged copy
 * of the UPX-unpacked image (work/oracle/run.sh) has its import name "d3d8.dll" renamed to
 * "synh.dll" (same length, one occurrence); this DLL exports Direct3DCreate8, calls the real
 * d3d8's, and patches the device's vtable. Nothing else in the image changes.
 *
 * MODE:       RECORD — logs what the exe asked of Direct3D 8 into syntrace.log.
 * OBSERVABLE: IDirect3DDevice8 calls (vtable patched at CreateDevice).
 * UNITS:      call order; raw DWORD arguments.
 * WHY v0:     under Wine, wined3d dies with an illegal instruction in
 *             wined3d_ffp_get_fs_settings, indexing a table with 0x3e21af28 read from a
 *             texture-stage COLOROP/ALPHAOP — a value no D3D8 enum has (D3DTOP is 1..26).
 *             SetTextureStageState is wrapped: every call is logged and an OP value outside
 *             1..26 is LOGGED as INVALID and replaced by D3DTOP_DISABLE before wined3d sees it
 *             (SYN_TSS_FIX=0 passes it through, to reproduce the crash).
 * LIMITATIONS: what a 2001 NVIDIA driver did with such a value is unknown; DISABLE is a
 *             guess that keeps wined3d alive, and the frames after it are not evidence for
 *             the stage it touches until that is settled.
 * STATUS:     recorder v0, 2026-11-29.
 */
#define CINTERFACE
#define COBJMACROS
#include <windows.h>
#include <d3d8.h>
#include <stdio.h>
#include <stdarg.h>

static HANDLE g_log = INVALID_HANDLE_VALUE;
static long g_fix = 1;
static void L(const char *fmt, ...) {
    if (g_log == INVALID_HANDLE_VALUE) return;
    char buf[1024]; va_list ap; va_start(ap, fmt);
    int n = _vsnprintf(buf, sizeof buf - 2, fmt, ap); va_end(ap);
    if (n < 0) n = sizeof buf - 2;
    buf[n++] = '\n'; DWORD w; WriteFile(g_log, buf, n, &w, NULL);
}
static IDirect3DDevice8Vtbl g_o;
static IDirect3D8Vtbl g_o8;
static long g_frame = 0;
#define D IDirect3DDevice8 *d

static HRESULT WINAPI hk_SetTextureStageState(D, DWORD st, D3DTEXTURESTAGESTATETYPE ty, DWORD v) {
    int op = ty == D3DTSS_COLOROP || ty == D3DTSS_ALPHAOP;
    if (op && (v < 1 || v > 26)) {
        void *ra = __builtin_return_address(0);
        L("INVALID SetTextureStageState frame=%ld stage=%lu type=%d value=%#lx caller=%p%s", g_frame, st, (int)ty, v, ra, g_fix ? " -> D3DTOP_DISABLE" : " (passed through)");
        if (g_fix) v = D3DTOP_DISABLE;
    }
    L("SetTextureStageState stage=%lu type=%d value=%#lx", st, (int)ty, v);
    return g_o.SetTextureStageState(d, st, ty, v);
}
static HRESULT WINAPI hk_Present(D, const RECT *a, const RECT *b, HWND c, const RGNDATA *e) {
    L("Present frame=%ld", g_frame); g_frame++;
    return g_o.Present(d, a, b, c, e);
}
static void patch_device(IDirect3DDevice8 *dev) {
    static int done = 0; if (done) return; done = 1;
    IDirect3DDevice8Vtbl *v = dev->lpVtbl; DWORD old; g_o = *v;
    if (!VirtualProtect(v, sizeof *v, PAGE_EXECUTE_READWRITE, &old)) { L("device vtable: VirtualProtect FAILED"); return; }
    v->SetTextureStageState = hk_SetTextureStageState; v->Present = hk_Present;
    VirtualProtect(v, sizeof *v, old, &old);
    L("device %p hooked", dev);
}
static HRESULT WINAPI hk_CreateDevice(IDirect3D8 *d8, UINT ad, D3DDEVTYPE dt, HWND w, DWORD fl, D3DPRESENT_PARAMETERS *pp, IDirect3DDevice8 **out) {
    HRESULT hr = g_o8.CreateDevice(d8, ad, dt, w, fl, pp, out);
    L("CreateDevice type=%d flags=%#lx backbuffer=%ux%u fmt=%d count=%u windowed=%d depth=%d(auto=%d) swap=%d hr=%#lx", (int)dt, fl, pp->BackBufferWidth, pp->BackBufferHeight, (int)pp->BackBufferFormat, pp->BackBufferCount, pp->Windowed, (int)pp->AutoDepthStencilFormat, pp->EnableAutoDepthStencil, (int)pp->SwapEffect, hr);
    if (SUCCEEDED(hr) && *out) patch_device(*out);
    return hr;
}
IDirect3D8 *WINAPI Direct3DCreate8(UINT sdk) {
    static IDirect3D8 *(WINAPI *real)(UINT) = NULL;
    if (!real) { HMODULE m = LoadLibraryA("d3d8.dll"); real = m ? (void *)GetProcAddress(m, "Direct3DCreate8") : NULL; }
    IDirect3D8 *d8 = real ? real(sdk) : NULL;
    static int done = 0;
    if (d8 && !done) { done = 1; IDirect3D8Vtbl *v = d8->lpVtbl; DWORD old; g_o8 = *v;
        if (VirtualProtect(v, sizeof *v, PAGE_EXECUTE_READWRITE, &old)) { v->CreateDevice = hk_CreateDevice; VirtualProtect(v, sizeof *v, old, &old); } }
    L("Direct3DCreate8 sdk=%u -> %p (real %p)", sdk, d8, real);
    return d8;
}
BOOL WINAPI DllMain(HINSTANCE h, DWORD why, LPVOID r) {
    if (why != DLL_PROCESS_ATTACH) return TRUE;
    char b[16]; DWORD n = GetEnvironmentVariableA("SYN_TSS_FIX", b, sizeof b);
    if (n && n < sizeof b) g_fix = atoi(b);
    g_log = CreateFileA("syntrace.log", GENERIC_WRITE, FILE_SHARE_READ, NULL, CREATE_ALWAYS, 0, NULL);
    L("synhook attached (tss fix %ld)", g_fix);
    return TRUE;
}
