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
LDFLAGS = -shared -Wl,--kill-at -Wl,--enable-stdcall-fixup -lkernel32

all: winmm.dll

winmm.dll: winmmmark.c
	$(CC) $(CFLAGS) -o $@ $< $(LDFLAGS)

clean:
	rm -f winmm.dll
