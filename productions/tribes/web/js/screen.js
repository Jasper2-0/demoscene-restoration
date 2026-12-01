// tribes — the show's framebuffer geometry, in one place.
//
// TECH.NFO, shipped by the authors, lists exactly three modes:
//
//     320 x 200 x 16 bpp
//     640 x 480 x 16 bpp
//     640 x 480 x 32 bpp   ("ARGB8888 24 bit mode")
//
// and the oracle bears that out: a run opens 640x480x32 briefly, then spends
// the show in 320x200. Of 743 captured frames, 662 were 320x200 and 1 was
// 640x480, so 320x200 is the default here and the rest of the port is written
// against it.
//
// THE PIXEL IS NOT SQUARE IN ONE MODE AND IS IN THE OTHER. 320x200 shown at 4:3
// gives a 5:6 pixel aspect; 640x480 is already 4:3 with square pixels. That is
// why aspect lives here per mode rather than as one global constant -- a single
// value would be wrong for one of the two.
export const W = 320, H = 200;
export const PIXELS = W * H;

// 320*5 = 1600, 200*6 = 1200: at that backbuffer every source pixel becomes an
// exact 5x6 block of square display pixels, so the period-correct 4:3 costs no
// resampling at all. Same reasoning as state-of-mind's screen.js.
export const PIXEL_ASPECT_X = 5, PIXEL_ASPECT_Y = 6;
export const NW = W * PIXEL_ASPECT_X, NH = H * PIXEL_ASPECT_Y;   // 1600x1200

export const MODES = Object.freeze({
  lo:   { w: 320, h: 200, bpp: 16, aspectX: 5, aspectY: 6 },
  hi16: { w: 640, h: 480, bpp: 16, aspectX: 1, aspectY: 1 },
  hi32: { w: 640, h: 480, bpp: 32, aspectX: 1, aspectY: 1 },
});
