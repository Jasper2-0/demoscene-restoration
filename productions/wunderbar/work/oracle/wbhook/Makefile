# Cross-compiled with mingw-w64 for i686 (any host architecture):
#   docker run --rm -v "$PWD:/src" -w /src wunderbar-mingw make
# where wunderbar-mingw is debian:bookworm-slim + gcc-mingw-w64-i686 + make.
# The output is a proxy for ijl10.dll (see wbhook.c); it is gitignored.
CC = i686-w64-mingw32-gcc
all: wbhook.dll
wbhook.dll: wbhook.c wbhook.def
	$(CC) -O2 -shared -static-libgcc -o $@ wbhook.c wbhook.def -lkernel32 -luser32
clean:
	rm -f wbhook.dll
