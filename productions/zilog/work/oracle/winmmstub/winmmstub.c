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
 */
/* _WINMM_ makes mmsystem.h declare these as EXPORTS rather than dllimports,
   which is what we are: without it every definition below warns that it
   redeclares an imported symbol. */
#define _WINMM_
#include <windows.h>
#include <mmsystem.h>
#include <stdio.h>
#include <stdlib.h>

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
  if (mmt) { mmt->wType = TIME_BYTES; mmt->u.cb = (pos += 44100 * 4 / 60); }
  return MMSYSERR_NOERROR;
}
