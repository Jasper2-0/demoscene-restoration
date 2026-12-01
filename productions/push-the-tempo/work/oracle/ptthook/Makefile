CC = i686-w64-mingw32-gcc
all: ptthook.dll
ptthook.dll: ptthook.c ptthook.def
	$(CC) -O2 -shared -static-libgcc -o $@ ptthook.c ptthook.def -lkernel32 -luser32
clean:
	rm -f ptthook.dll
