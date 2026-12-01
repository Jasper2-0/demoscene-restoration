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
| the zoomer: 5 plates at once with radial feather, mipmapped; shun pinned to plate 9 (+90°) and the zoom/spin decelerated onto it | `effects/zoomer.js`, `backend-gl.js` `remasterQuad` | coat / Solar's standalone recreation; the girl's face registers with the still |
| poetry: constant letter gap (7.02 sheet px) plus optical kerning from the font sheet | `effects/letters.js` | `0x41cb00` lays the 6x6 grid in steps of w/6, so each letter is followed by a gap of w/6 of its own width (I 1.6 px, W 11.4) |
| the credit art at 4x: credits-tekst (sharpened), cred-thumb, credbk-1..5, credroto-bottom/-top | `web/remaster/` (`work/tools/pack-remaster.mjs`, gate `remaster-textures`), `effects/bally.js`, `main.js` | coat / Solar's up-rezzes; each matches its original scaled down 4x (mean difference < 2 levels per colour channel, < 1.2 in alpha) |

## Credit3 at 4x

Credit3 cuts its card out of credits-tekst into a private image every frame and smears it along each
row (`0x41c0c0`: acc += (pixel − acc)·k/128, both directions). That smear is also the card's fade: as k
goes to 0 the running value never catches up and the rows go black. At 4x the card is cut into a
1024x512 image and the per-pixel decay is the S-th root of the original's, (1 − k/128)^(1/4), so the
streak keeps its length on screen; floats instead of the MMX lanes' 8-bit steps. Only the card's rows are
smeared and uploaded (every other row stays zero), into one GL texture updated in place
(`backend-gl.js` `_setIdTexture`). Cost in Chrome over 12..42 s: median 2.8 ms, p95 6.0 ms per frame.
