# contour — the remaster

The page's viewer default (`?remaster`; `?original` and every harness URL get the verified port). Every
change is a deliberate departure from contour.exe, behind `show.remaster` or the backend's `remaster`
option, and NONE of it is covered by `contour.show [PROVEN]`: that record proves the port's path through
the same files, which `plan-digests` holds after every change below (the remaster draws nothing in it).

Chosen with coat / Solar, 2026-11-30 .. 2026-12-01.

| what | where | why |
|---|---|---|
| native resolution (up to 4x 640x480), RGBA8 + 24-bit depth instead of RGB565/16 | `main.js`, `engine/backend-gl.js` | the original's display mode was a 1999 limit, not a look |
| per-pixel texture mappings for the two ARSE scenes (dildo.bin spherical about z 5x; neuron.bin: 01 spherical 3x, 02 cube, 03-10 conical about x 2x) | `engine/uvmap.js`, `backend-gl.js` `mapNext`, `effects/contlogo.js`, `effects/jace.js` | the original's UVs do not fit the meshes; Phlubby Gnome (Trepaan, 2000) re-used both scenes with the texturing fixed. Picked in `work/inspect/objects.html` |
| grid1fx: pole taper (the S·S2 radius term fades over 30° at each pole) and a 3x finer grid for the main pass | `effects/jace.js` `Grid1Fx._fill` | each pole row was spread along the axis: a fan of slivers and a spike |
| bloem: flower reaches the bottom pole (v over NV−1), pole taper on the petal term, 120x38 grid; each original triangle's cloud shard shared by its 4 fine triangles (the cloud itself is the original's, from the same rand() draws) | `effects/jace.js` `Bloem` | the same pole fan, a hole at the bottom pole; resolution without changing the shards or anyone's random numbers |
| the two ARSE meshes up-rezzed: PN triangles x2 (from the file's own normals, corners unmoved, one normal per point bends shared edges) on dildo.bin, neuron-01 and neuron-03..10 (neuron-02, the cube, as is); built once at page load, drawn with 32-bit indices | `engine/subdivide.js`, `engine/uvmap.js`, `backend-gl.js` `_drawMapped`, `main.js` | the faceted 1999 meshes; chosen in `work/inspect/objects.html` (2026-12-01) |
| SICK SJAAK's credit rect widened to x 361 | `effects/bally.js` `Credit3` | the rect table cuts "modelling" to "modelli" |
| the zoomer: 5 plates at once with radial feather, mipmapped; shun pinned to plate 9 (+90°) and the zoom/spin decelerated onto it; the ending tuned with `?tune` (web/js/tune.js; effects/zoomer.js ZOOMER_END): a 2 s glide and a radial reveal of shun from the face, 2 s before the rotation stops, 1.95 s long; shun then stays drawn at its final pose (the original's quad sits a pixel off: a one-frame jump) | `effects/zoomer.js`, `backend-gl.js` `remasterQuad` | coat / Solar's standalone recreation; the girl's face registers with the still |
| linefx's rings as one draw instead of one per triangle; credit3's smear on the GPU; grid1fx's colour fields interpolated from the original grid | `effects/jace.js`, `backend-gl.js` `smearCard`, `effects/bally.js` | CPU cost on slower machines and phones (see Credit3 at 4x) |
| poetry: constant letter gap (7.02 sheet px) plus optical kerning from the font sheet | `effects/letters.js` | `0x41cb00` lays the 6x6 grid in steps of w/6, so each letter is followed by a gap of w/6 of its own width (I 1.6 px, W 11.4) |
| the credit art and the font sheet at 4x: credits-tekst (sharpened), cred-thumb, credbk-1..5, credroto-bottom/-top, letters/abc (texture only: the metrics stay the original's) | `web/remaster/` (`work/tools/pack-remaster.mjs`, gate `remaster-textures`), `effects/bally.js`, `main.js` | coat / Solar's up-rezzes; each matches its original scaled down 4x (mean difference < 2 levels per colour channel, < 1.2 in alpha) |

## Credit3 at 4x

Credit3 cuts its card out of credits-tekst into a private image every frame and smears it along each
row (`0x41c0c0`: acc += (pixel − acc)·k/128, both directions). That smear is also the card's fade: as k
goes to 0 the running value never catches up and the rows go black. At 4x the card is cut into a
1024x512 image and the per-pixel decay is the S-th root of the original's, (1 − k/128)^(1/4), so the
streak keeps its length on screen; floats instead of the MMX lanes' 8-bit steps. Only the card's rows are
Only the card's rows are smeared.

ON THE GPU (2026-12-01, after reports of the remaster being CPU-bound in places): the smear
y_i = r·y_{i−1} + a·b_i is a linear recurrence, so it runs as a Hillis–Steele scan, log2(1024) = 10
passes per direction, in float render targets (`backend-gl.js` `smearCard`; EXT_color_buffer_float,
present in Chrome and Safari); the CPU path stays as the fallback and behind `?cpusmear`. Against the
CPU path over continuous playback: 70–75 dB PSNR at 14, 24, 31 and 38 s (rounding only). Mean frame
cost over 12..40 s: 2.65 ms → 1.24 ms. grid1fx's three colour fields are likewise computed on the
original 51x20 grid and interpolated to the fine one (they are Gouraud colour; the shape field stays
exact): 2.2 → 1.3 ms. linefx's rings, which the original draws as one DrawPrimitive per triangle
(0x41fbb0 → slot 7: up to 276 per ring, thousands a frame as they spawn at ~102 s, where a phone was
reported to stutter going from the solid grid to its wireframe), are drawn as ONE call of the same
triangles in the same order and state: pixel-identical at 87 and 102.5 s; that stretch's worst frame
9-10 ms → under 3 ms. Show-wide, no steady cost above ~2 ms per frame in Chrome on this machine.

