// textures.js — the engine's texture load pass, for both kinds of texture it has.
//
// ONE PLACE, BECAUSE THE TWO CONVENTIONS MUST NOT DRIFT APART. A `[textures]` entry
// becomes either a scene texture, sampled by mesh UVs, or — with the `fullscreen`
// flag — four tiles for the title overlay. They are uploaded differently, and the
// difference is not arbitrary, so it is written down once here rather than twice in
// two productions' page code.
//
// SCENE TEXTURES ARE UPLOADED BOTTOM-UP. The engine decodes JPEG through ijl11.dll
// into a Windows DIB and hands the buffer to glTexImage2D. A DIB is bottom-up and so
// is GL's own texture convention, so the engine's row 0 is the image's LAST row. An
// HTML Image is top-down, so reproducing the original needs an explicit flip.
//
// HOW THIS WAS FOUND, because it says something about what verification can and
// cannot do. Genoaux — the first consumer — rendered for a whole session with every
// scene texture vertically mirrored and NOTHING caught it. Its UVs are checked
// against the original's own recorded corners (`streams-vs-trace`, with a `vflip`
// sabotage mode) and they were right; its uploads are checked for mip choice and
// order (`textures-vs-trace`) and those were right too. The orientation of the pixels
// inside a texture is simply not in the draw stream. It went unseen because every one
// of Genoaux's textures is abstract — starfields, gradients, metal — and an abstract
// texture looks equally plausible either way up. Channel 5's first frame has a clock
// face and a paragraph of English, and it was unmissable within a second.
//
// That is the promotion rule doing its job (METHOD.md: a second production passing
// through the interface unmodified), and it is worth stating plainly: the second
// production did NOT need the interface changed, it needed the interface CORRECTED.
//
// THE OVERLAY TILES DO NOT TAKE THE FLAG, and that is deliberate rather than an
// oversight. They are not uploaded as-is: the port slices one whole image into four
// quadrant crops and writes each into its own canvas, mirrored so that its origin
// faces the middle of the screen (see OVERLAY_TILES in effects.js). That mirroring is
// a port-side construction with no counterpart in the original — the engine slices
// its already-bottom-up DIB — and the crop table was derived, and is gated, against
// the composition actually used. Adding a flip here would break a round trip that
// `overlay-tiling` proves is the identity.

import { OVERLAY_TILES, OVERLAY_TILE_SIZE } from './effects.js';

/**
 * Materials name `.bmp`; the shipped files are `.jpg`. Resolution is by basename with
 * the extension replaced, case-insensitively — the engine opens `data\Star.jpg`, the
 * archive holds `Data/Star.jpg`, and the script uses a third casing. Channel 5's own
 * script names both `Broadcast.jpg` and `broadcast.jpg` for one file.
 */
export function textureKey(path) {
  const base = String(path).replace(/\\/g, '/').split('/').pop() ?? '';
  return base.replace(/\.[^.]*$/, '').toLowerCase();
}

/**
 * Cut one image into the four overlay tiles, in OVERLAY_QUADS submission order
 * [bottom-left, bottom-right, top-left, top-right].
 *
 * @param {object} gl        MiniGL
 * @param {*} img            a decoded image
 * @param {Function} canvas  () => a 2D-canvas element; injected so this stays testable
 */
export function buildOverlayTiles(gl, img, canvas) {
  const { width: TW, height: TH } = OVERLAY_TILE_SIZE;
  const QW = Math.floor(img.width / 2), QH = Math.floor(img.height / 2);
  return OVERLAY_TILES.map(({ half, flipX, flipY }) => {
    const c = canvas();
    c.width = TW; c.height = TH;
    const x2 = c.getContext('2d');
    x2.save();
    x2.translate(flipX ? QW : 0, flipY ? QH : 0);
    x2.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    x2.drawImage(img, half.x * QW, half.y * QH, QW, QH, 0, 0, QW, QH);
    x2.restore();
    return gl.createTextureFromImage(c, false, true);
  });
}

/**
 * Run the script's `[textures]` list, in its own order — the order matters, because
 * the engine's uploads are checked against it.
 *
 * @returns {{textures: Map, overlays: Map}} keyed by textureKey
 */
export async function loadTextures(gl, script, { loadImage, canvas }) {
  const textures = new Map(), overlays = new Map();
  for (const t of script.textures) {
    const img = await loadImage(t.name);
    if (t.flags.includes('fullscreen')) {
      overlays.set(textureKey(t.name), buildOverlayTiles(gl, img, canvas));
    } else {
      // nomipmap is the script's own flag; everything else mips. The fourth argument
      // is the bottom-up upload — see the header, this is the whole point of the file.
      textures.set(textureKey(t.name), gl.createTextureFromImage(img, !t.flags.includes('nomipmap'), false, true));
    }
  }
  return { textures, overlays };
}
