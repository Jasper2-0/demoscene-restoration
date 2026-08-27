/* sdlhook.c — LD_PRELOAD shim that turns virtri into a frame oracle.
 *
 * virtri runs the original 386 code natively and presents through SDL 1.2, so
 * SDL is the whole hardware boundary. Intercepting it here means we never
 * modify the demo, the wrapper, or the container: the code under observation is
 * bit-for-bit what shipped in 1997.
 *
 * What is hooked and why:
 *
 *   SDL_Flip / SDL_UpperBlit  one finished frame. PTC's model is "fill a
 *                             truecolor surface, show it", which virtri maps
 *                             onto exactly these, so this is the frame edge.
 *   SDL_GetTicks              the demo's clock. Left alone, wall-clock under
 *                             qemu emulation makes every run different. Under
 *                             ORACLE_VCLOCK it becomes a virtual clock that
 *                             advances a fixed step per presented frame, which
 *                             is what makes goldens reproducible.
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
static Uint32 g_step_ms     = 20;     /* virtual ms per presented frame */
static const char *g_out    = "/out";
static int    g_quit_sent   = 0;

static Uint32 (*real_GetTicks)(void);
static int    (*real_Flip)(SDL_Surface *);
static int    (*real_PollEvent)(SDL_Event *);
static void   (*real_Delay)(Uint32);
static int    (*real_UpperBlit)(SDL_Surface *, SDL_Rect *, SDL_Surface *, SDL_Rect *);

static void init(void)
{
    static int done = 0;
    if (done) return;
    done = 1;

    real_GetTicks  = dlsym(RTLD_NEXT, "SDL_GetTicks");
    real_Flip      = dlsym(RTLD_NEXT, "SDL_Flip");
    real_PollEvent = dlsym(RTLD_NEXT, "SDL_PollEvent");
    real_Delay     = dlsym(RTLD_NEXT, "SDL_Delay");
    real_UpperBlit = dlsym(RTLD_NEXT, "SDL_UpperBlit");

    const char *s;
    if ((s = getenv("ORACLE_OUT")))    g_out = s;
    if ((s = getenv("ORACLE_FRAMES"))) g_max_frames = atoi(s);
    if ((s = getenv("ORACLE_EVERY")))  g_every = atoi(s) > 0 ? atoi(s) : 1;
    if ((s = getenv("ORACLE_VCLOCK"))) g_vclock = atoi(s);
    if ((s = getenv("ORACLE_STEP_MS"))) g_step_ms = (Uint32)atoi(s);

    fprintf(stderr, "[oracle] out=%s frames=%d every=%d vclock=%d step=%ums\n",
            g_out, g_max_frames, g_every, g_vclock, g_step_ms);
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

int SDL_Flip(SDL_Surface *screen)
{
    init();
    dump(screen);
    g_frame++;
    return real_Flip ? real_Flip(screen) : 0;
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
