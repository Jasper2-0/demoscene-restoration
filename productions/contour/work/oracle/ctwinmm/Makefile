# Cross-compiled with mingw-w64 for i686 (the wunderbar-mingw image):
#   docker run --rm -v "$PWD:/src" -w /src wunderbar-mingw make
# The .def maps the undecorated names contour.exe imports onto the stdcall-decorated symbols.
CC = i686-w64-mingw32-gcc
all: WINMM.dll
WINMM.dll: ctwinmm.c d3dtrace.c ctwinmm.def
	$(CC) -O2 -Wall -shared -static-libgcc -o $@ ctwinmm.c ctwinmm.def -lkernel32 -luser32
clean:
	rm -f WINMM.dll
