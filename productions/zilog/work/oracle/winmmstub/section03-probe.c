/* Separate translation unit: leave every existing WINMM probe unchanged. */
#define DllMain zilog_base_DllMain
#include "winmmstub.c"
#undef DllMain
#include "section03-probe.h"
BOOL WINAPI DllMain(HINSTANCE h, DWORD reason, LPVOID reserved) {
  BOOL result = zilog_base_DllMain(h, reason, reserved);
  if (result && reason == DLL_PROCESS_ATTACH && getenv("ZILOG_DUMP_S03_COMPLETION"))
    zs3m_install();
  return result;
}
