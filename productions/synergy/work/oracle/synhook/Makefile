# Cross-compiled with mingw-w64 for i686 (any host architecture):
#   docker run --rm -v "$PWD:/src" -w /src wunderbar-mingw make
CC = i686-w64-mingw32-gcc
all: synh.dll
synh.dll: synhook.c synh.def
	$(CC) -O2 -shared -static-libgcc -o $@ synhook.c synh.def -lkernel32 -luser32
clean:
	rm -f synh.dll
