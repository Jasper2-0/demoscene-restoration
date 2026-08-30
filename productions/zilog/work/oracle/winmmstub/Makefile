# Cross-compiled with mingw-w64 for i686, in the amd64 container built from
# Dockerfile.mingw beside this file.
#
#   make winmm.dll      -> the marker/stub DLL
#
# --kill-at strips the @N stdcall decoration. That is REQUIRED here: zilog's
# import table names the seven functions undecorated (waveOutOpen, not
# waveOutOpen@24), so a decorated export would load and then fail to bind --
# which reads like a missing dependency rather than a naming mismatch
# (tools/winebox/BASS_STUB_NOTES.md).
CC = i686-w64-mingw32-gcc
CFLAGS = -O2 -Wall
#
# -static-libgcc IS REQUIRED, not tidiness. The 64-bit arithmetic in the virtual
# clock pulls in libgcc's __udivdi3, and gcc links libgcc DYNAMICALLY by default
# -- which adds an import of libgcc_s_dw2-1.dll. That DLL does not exist in the
# Wine prefix, so the stub maps as `native`, fails to bind, and its DllMain
# never runs. Nothing is printed: the demo simply behaves as if no stub were
# present. Exactly the failure BASS_STUB_NOTES.md describes for the decoration
# mistake -- "a DLL that loads and then fails to bind, which reads like a
# missing dependency" -- reached by a different route.
LDFLAGS = -shared -static-libgcc -Wl,--kill-at -Wl,--enable-stdcall-fixup -lkernel32

all: winmm.dll

winmm.dll: winmmstub.c
	$(CC) $(CFLAGS) -o $@ $< $(LDFLAGS)

clean:
	rm -f winmm.dll
