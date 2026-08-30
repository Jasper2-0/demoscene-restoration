/* Marker winmm.dll — answers ONE question: does Wine load an app-directory
   winmm.dll in preference to its builtin? Each entry point drops a file in the
   process CWD (the staged demo directory), so absence is as informative as
   presence. Prototypes come from mmsystem.h deliberately: the demo was compiled
   against them, so the ABI matches by construction. (The REAL stub should still
   measure argument widths from the caller, per BASS_STUB_NOTES.md.) */
/* _WINMM_ makes mmsystem.h declare these as EXPORTS rather than dllimports,
   which is what we are: without it every definition below warns that it
   redeclares an imported symbol. */
#define _WINMM_
#include <windows.h>
#include <mmsystem.h>
#include <stdio.h>

static void mark(const char *name) {
  FILE *f = fopen(name, "a");
  if (f) { fputc('x', f); fclose(f); }
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID r) {
  (void)h; (void)r;
  if (reason == DLL_PROCESS_ATTACH) mark("MARK-winmm-dllmain.txt");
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
