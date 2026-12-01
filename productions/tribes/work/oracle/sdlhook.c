/* sdlhook.c — LD_PRELOAD shim that turns virtri into a frame oracle.
 *
 * virtri runs the original 386 code natively and presents through SDL 1.2, so
 * SDL is the whole hardware boundary. Intercepting it here means we never
 * modify the demo, the wrapper, or the container: the code under observation is
 * bit-for-bit what shipped in 1997.
 *
 * What is hooked and why:
 *
 *   SDL_Flip                  one finished frame when the target double-
 *                             buffers. PTC's model is "fill a truecolor
 *                             surface, show it", which maps onto this exactly.
 *   SDL_UpdateRect(s)         the other way a finished frame reaches the
 *                             screen. DOSBox with output=surface presents this
 *                             way, and it may issue PARTIAL updates, so a
 *                             frame is only counted when the update spans the
 *                             full surface height. Counting every call instead
 *                             would inflate the frame number and silently
 *                             destroy the mapping from frame index to time.
 *   SDL_GetTicks              the demo's clock. Left alone, wall-clock under
 *                             qemu emulation makes every run different. Under
 *                             ORACLE_VCLOCK it becomes a virtual clock that
 *                             advances a fixed step per presented frame, which
 *                             is what makes goldens reproducible.
 *   SDL_SetVideoMode          logged, never altered. This is the single most
 *                             useful diagnostic the boundary offers: it says
 *                             exactly which modes the demo asks for, so "stuck
 *                             in text mode" and "rendering but not presenting"
 *                             stop being indistinguishable.
 *   SDL_PollEvent             injects SDL_QUIT after ORACLE_FRAMES frames so a
 *                             run terminates on its own.
 *   SDL_Delay                 collapsed to zero: sleeping is pure wall-clock
 *                             cost when the clock is already virtual.
 *
 * ORACLE_VCLOCK is OFF by default. First establish that the thing runs at all
 * and see its real timing; only then impose a synthetic clock, so we can tell a
 * clock bug from a port bug.
 */

#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <SDL/SDL.h>

static int    g_frame       = 0;
static int    g_max_frames  = 0;      /* 0 = unlimited */
static int    g_every       = 1;      /* write every Nth frame */
static int    g_vclock      = 0;
// ORACLE_PARTIAL=1 accepts partial updates as frames. Off by default because
// counting them inflates the frame index, but a text-mode menu redraws only its
// own rows -- so with the filter on, a screen that IS being drawn looks like a
// screen that is not. Absence of frames is not evidence of absence of output.
static int    g_partial     = 0;
static Uint32 g_step_ms     = 20;     /* virtual ms per presented frame */
static const char *g_out    = "/out";
static int    g_quit_sent   = 0;

static Uint32 (*real_GetTicks)(void);
static int    (*real_Flip)(SDL_Surface *);
static int    (*real_PollEvent)(SDL_Event *);
static void   (*real_Delay)(Uint32);
static SDL_Surface *(*real_SetVideoMode)(int, int, int, Uint32);
static void   (*real_UpdateRect)(SDL_Surface *, Sint32, Sint32, Uint32, Uint32);
static void   (*real_UpdateRects)(SDL_Surface *, int, SDL_Rect *);

static void init(void)
{
    static int done = 0;
    if (done) return;
    done = 1;

    real_GetTicks  = dlsym(RTLD_NEXT, "SDL_GetTicks");
    real_Flip      = dlsym(RTLD_NEXT, "SDL_Flip");
    real_PollEvent = dlsym(RTLD_NEXT, "SDL_PollEvent");
    real_Delay     = dlsym(RTLD_NEXT, "SDL_Delay");
    real_SetVideoMode = dlsym(RTLD_NEXT, "SDL_SetVideoMode");
    real_UpdateRect  = dlsym(RTLD_NEXT, "SDL_UpdateRect");
    real_UpdateRects = dlsym(RTLD_NEXT, "SDL_UpdateRects");

    const char *s;
    if ((s = getenv("ORACLE_OUT")))    g_out = s;
    if ((s = getenv("ORACLE_FRAMES"))) g_max_frames = atoi(s);
    if ((s = getenv("ORACLE_EVERY")))  g_every = atoi(s) > 0 ? atoi(s) : 1;
    if ((s = getenv("ORACLE_VCLOCK"))) g_vclock = atoi(s);
    if ((s = getenv("ORACLE_STEP_MS"))) g_step_ms = (Uint32)atoi(s);
    if ((s = getenv("ORACLE_PARTIAL"))) g_partial = atoi(s);

    fprintf(stderr, "[oracle] out=%s frames=%d every=%d vclock=%d step=%ums partial=%d\n",
            g_out, g_max_frames, g_every, g_vclock, g_step_ms, g_partial);
}

/* Write one frame as binary PPM: no library, no compression, trivially
 * comparable byte-for-byte and convertible with anything. */
static void dump(SDL_Surface *s)
{
    if (!s || !s->format) return;
    if (g_frame % g_every) return;

    char path[512];
    snprintf(path, sizeof path, "%s/frame_%06d.ppm", g_out, g_frame);
    FILE *f = fopen(path, "wb");
    if (!f) return;

    int locked = 0;
    if (SDL_MUSTLOCK(s)) { if (SDL_LockSurface(s) < 0) { fclose(f); return; } locked = 1; }

    fprintf(f, "P6\n%d %d\n255\n", s->w, s->h);
    const int bpp = s->format->BytesPerPixel;
    unsigned char *row = malloc((size_t)s->w * 3);
    for (int y = 0; y < s->h; y++) {
        unsigned char *p = (unsigned char *)s->pixels + (size_t)y * s->pitch;
        for (int x = 0; x < s->w; x++) {
            Uint32 pixel = 0;
            switch (bpp) {
                case 1: pixel = ((Uint8 *)p)[x]; break;
                case 2: pixel = ((Uint16 *)p)[x]; break;
                case 3: {
                    unsigned char *q = p + x * 3;
                    /* virtri never selects 24bpp, but be explicit rather than
                     * emit silently wrong colours if it ever does. */
                    pixel = (SDL_BYTEORDER == SDL_BIG_ENDIAN)
                          ? (Uint32)(q[0] << 16 | q[1] << 8 | q[2])
                          : (Uint32)(q[2] << 16 | q[1] << 8 | q[0]);
                    break;
                }
                default: pixel = ((Uint32 *)p)[x]; break;
            }
            Uint8 r, g, b;
            SDL_GetRGB(pixel, s->format, &r, &g, &b);
            row[x * 3 + 0] = r; row[x * 3 + 1] = g; row[x * 3 + 2] = b;
        }
        fwrite(row, 1, (size_t)s->w * 3, f);
    }
    free(row);
    if (locked) SDL_UnlockSurface(s);
    fclose(f);
}

SDL_Surface *SDL_SetVideoMode(int w, int h, int bpp, Uint32 flags)
{
    init();
    fprintf(stderr, "[oracle] SetVideoMode %dx%d %dbpp flags=0x%x (at frame %d)\n", w, h, bpp, flags, g_frame);
    fflush(stderr);
    // Drop a marker the moment the display stops being the 640x400 DOS text
    // window. The menu-driving loop watches for it and STOPS TYPING: once the
    // demo is running a keypress is how you quit it, so trailing keystrokes
    // meant for the menu will kill the show the instant it starts.
    if (!(w == 640 && h == 400)) {
        char path[600];
        snprintf(path, sizeof path, "%s/.graphics", g_out);
        FILE *m = fopen(path, "w");
        if (m) { fprintf(m, "%dx%d %dbpp at frame %d\n", w, h, bpp, g_frame); fclose(m); }
    }
    return real_SetVideoMode ? real_SetVideoMode(w, h, bpp, flags) : NULL;
}

int SDL_Flip(SDL_Surface *screen)
{
    init();
    dump(screen);
    g_frame++;
    return real_Flip ? real_Flip(screen) : 0;
}

/* A full-height update is a presented frame; anything smaller is a partial
 * repaint and must not advance the counter. */
// ORACLE_PARTIAL=1 accepts partial updates as frames. Off by default because
// counting them inflates the frame index, but a text-mode menu redraws only its
// own rows -- so with the filter on, a screen that IS being drawn looks like a
// screen that is not. Absence of frames is not evidence of absence of output.
static int full_update(SDL_Surface *s, Uint32 h)
{
    if (g_partial) return s != NULL;
    return s && (h == 0 || (int)h >= s->h);
}

void SDL_UpdateRect(SDL_Surface *screen, Sint32 x, Sint32 y, Uint32 w, Uint32 h)
{
    init();
    if (full_update(screen, h)) { dump(screen); g_frame++; }
    if (real_UpdateRect) real_UpdateRect(screen, x, y, w, h);
}

void SDL_UpdateRects(SDL_Surface *screen, int numrects, SDL_Rect *rects)
{
    init();
    Uint32 h = 0;
    for (int i = 0; i < numrects; i++) if (rects[i].h > (int)h) h = (Uint32)rects[i].h;
    if (numrects > 0 && full_update(screen, h)) { dump(screen); g_frame++; }
    if (real_UpdateRects) real_UpdateRects(screen, numrects, rects);
}

Uint32 SDL_GetTicks(void)
{
    init();
    if (g_vclock) return (Uint32)g_frame * g_step_ms;
    return real_GetTicks ? real_GetTicks() : 0;
}

void SDL_Delay(Uint32 ms)
{
    init();
    if (g_vclock) return;
    if (real_Delay) real_Delay(ms);
}

int SDL_PollEvent(SDL_Event *event)
{
    init();
    if (g_max_frames && g_frame >= g_max_frames && !g_quit_sent && event) {
        g_quit_sent = 1;
        fprintf(stderr, "[oracle] reached %d frames, sending SDL_QUIT\n", g_frame);
        memset(event, 0, sizeof *event);
        event->type = SDL_QUIT;
        return 1;
    }
    return real_PollEvent ? real_PollEvent(event) : 0;
}
