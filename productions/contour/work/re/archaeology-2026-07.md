<!-- Imported 2026-11-30 from the demoscene-archeology sandbox (contour/README.md, commit a1026ef, 2026-07-25), unchanged but for the removal of one link. Claims here are the sandbox's analysis: treat them as HYPOTHESIS/OBSERVED until an extractor or gate in this repository reproduces them (AGENTS.md). Corrections found since are in NOTES.md. -->

Assets taken from Contour by The Black Lotus, released 5 June 1999 at Takeover 1999, where it placed 2nd
in the PC demo competition.

## Details

Unlike the other productions in this repository, Contour is a Win32 production (PE32) rather than a DOS one,
so there is no separate `.PAK` alongside the executable. Everything ships inside `contour.exe` itself.

Worth noting for provenance: the PE build timestamp is 1999-06-06 09:40 UTC, the morning *after* the 5 June
release date, so this copy is most likely a post-party build rather than the executable that ran in the
competition.

The assets live in the PE resource section (`.rsrc`) under a single custom resource type, `FILEDAT`
(`#104`/`#1043`), as one 5,700,956-byte blob. That blob is a plain uncompressed container: a directory of
records followed by a heap of file data. There is no compression anywhere -- the payload is already
JPEG/MP3, so the packer just concatenates it.

### Container format

```
uint32  data_start      ; byte offset where the file heap begins (also the size of the directory)

; directory, repeated until data_start is reached:
uint32  name_length     ; the name is NOT null-terminated
uint32  offset          ; absolute offset into the blob
uint32  size
char    name[name_length]
```

44 records are stored, of which 43 are unique -- `saftext/fx12.jpg` is listed twice, pointing at two
byte-identical copies. The stored names are absolute paths on the build machine and all share the prefix
`c:\todemo\data\`, which has been stripped here; the remaining directory structure is preserved.
Every JPEG has power-of-two dimensions, as expected for hardware textures of the period, and the
transparency for the composited layers ships as a separate grayscale JPEG rather than as an alpha channel.

`test.mp3` is the soundtrack, and it was cut for time before release (Balance) -- so the 3:14 in the
container is a shortened edit, not the full piece.

The executable also names four assets that are *not* in the container -- `saftext/env1.jpg`,
`saftext/fx10.jpg`, `scenes/vulkaan.bin` and `scenes/bol4.bin`. They appear to be development leftovers
that were cut before release; nothing can be recovered for them.

### What else is in the executable

This is a debug-string-rich build, so a fair amount of the demo's structure is readable without
disassembly. `.data` holds a timeline table of 40-byte records -- effect class, instance name, a start
value and a handler address:

| Class      | Instance   | Start | Handler      |
|------------|------------|-------|--------------|
| `bally`    | `credit4`  | 2     | `0x0041a9d0` |
| `bally`    | `credit1`  | 7     | `0x0041a000` |
| `bally`    | `credit5`  | 13    | `0x00419330` |
| `nixfx`    | `contlogo` | 60    | `0x00418d90` |
| `nixfx`    | `zoomer`   | 451   | `0x0041d8d0` |

### Who wrote which part

Because the effect classes carry their author's handle, the parts can be attributed from the binary. Three
independent signals agree:

* the `.data` timeline table, which stores an explicit class/instance pair per record;
* consecutive `push imm32` instructions five bytes apart, i.e. a class and a part handed to the same call;
* code locality -- each class's references cluster into one region of `.text`, and an effect's constructor
  (`mov [esi+0x7c], offset <part>`) sits inside its own class's region.

The third is the weakest on its own, but it reproduces the answers the first two already give -- `credit1`
to `bally`, `flash` and `picflash` to `jace` -- which is what makes it trustworthy for the rest.

| Coder | Class | Parts |
|-------|-------|-------|
| Nix | `nixfx` | `contlogo`, `zoomer` |
| Balance | `bally` | `credit1`, `credit3`, `credit4`, `credit5` |
| Jace | `jace` | `rogplay`, `flarefx`, `grid1fx`, `linefx`, `bloem`, `picflash`, `flash` |
| Scid | `scid` | `Letters` |
| Tim | `TimScene` | the 3D scene replayer, i.e. `scenes/dildo.bin` and `scenes/neuron.bin` |

That accounts for all fourteen part names. Worth noting for this repository in particular: **the zoomer is
Nix's code**, running Saffron's plates.

A full dump is in [`strings.txt`](strings.txt), grouped so the demo's own strings are separable from
libjpeg's message table, the MSVC runtime's locale data and the imported symbol names.

The part names elsewhere in `.data` are `zoomer`, `contlogo`, `nixfx`, `credit1`, `credit3`, `credit4`,
`credit5`, `bally`, `Letters`, `scid`, `jace`, `flarefx`, `grid1fx`, `linefx`, `bloem`, `rogplay`,
`picflash` and `flash` -- several named after the coders who wrote them. The window class is `TBL Contour`.

The text rendered with `letters/abc.jpg` is stored there too, but **a raw string dump lists it backwards**:
the compiler emitted the literals in reverse of source order, which is the same reason the zoomer plates
appear as `shun-compo, image9a ... image0a`. The true order comes from the table that references them --
twelve 48-byte records at `0x38590`, each holding a text pointer, a start and end position, and a duration.
Read from that table it runs:

> YOUR VOICE / YOUR EYES / YOUR HANDS / YOUR LIPS / THE SILENCE / AND OUR WORDS / THE LIGHT THAT DEPARTS
> AND RETURNS / AND A SINGLE SMILE BETWEEN US / BY THE NEED OF KNOWING / I SAW NIGHT CREATE THE DAY /
> WITHOUT US CHANGING APPEARANCE

The first record, `THE BLACK LOTUS`, is built differently from the other eleven -- a different type field,
and a pair of values (4.8, 6.2) where the others carry a position pair -- so it is presumably the title card
rather than a line of the poem. The four `YOUR ...` lines are placed at the four corners of the screen,
`(-0.4, 0.4)`, `(0.4, 0.4)`, `(-0.4, -0.4)`, `(0.4, -0.4)`, and the durations scale with the length of the
line: 1.0 for the short ones, rising to 2.4 for `WITHOUT US CHANGING APPEARANCE`.

The same caveat applies to the part-name list above: it comes from a raw dump, so its order carries no
meaning about the running order of the demo.

### Scene format (`.bin`)

The two files in `scenes/` use a custom format identified by the magic `ARSE`:

```
char    magic[4]        ; "ARSE"
uint32  frames
uint32  fps             ; 30 in both files
uint32  objects
uint32  flags           ; 3 (dildo) / 0 (neuron), meaning unknown
float   zfar            ; 1000.0
float   znear           ; 1.0
float   fov             ; 70.0

; animation: frames * objects records, in frame-major order
float   m[9]            ; 3x3 rotation matrix
float   t[3]            ; translation

; geometry: one block per object
uint32  vertex_count
uint32  face_count
uint32  unknown[3]
; vertex_count times:
float   position[3]
float   normal[3]       ; unit length
float   uv[2]
; face_count times:
uint16  index[3]

; trailing camera track, fixed 43,008-byte (896-record) capacity in both files;
; only the first `frames` records are meaningful
float   m[9]
float   t[3]
```

This decode is validated by the files themselves: the animation block holds exactly `frames * objects`
orthonormal matrices (512x1 and 896x10), the geometry section holds exactly `objects` mesh blocks and
consumes its region exactly, no face index falls outside its vertex array, and `dildo`'s 2345 vertices /
4686 faces satisfy `F = 2V - 4` for a closed triangle mesh.

## Converted

The JPEGs and the MP3 are already in standard formats and are left as-is. The `converted/` directory holds
the two things that are not directly viewable:

* the image/alpha JPEG pairs, composited into RGBA PNGs
* the meshes from the `.bin` scenes, exported to Wavefront OBJ with normals and texture coordinates
  (object space; the per-frame transforms in the animation block are not applied)

## Rotozoomer recreation

[`index.html`](index.html) is a WebGL recreation of the infinite-zoom part built from the eleven
plates in `zoomer/`. It is self-contained -- the textures are inlined as data URIs -- so it runs straight
from `file://` with no server.

### How the plates actually nest

The geometry was recovered by normalised cross-correlation, searching each consecutive pair for the
scale/centre/rotation that registers one plate inside the other. The result is unusually clean:

| Pair | NCC | Scale | Centre | Rotation |
|------|-----|-------|--------|----------|
| `image0a` -> `image1a` | 0.963 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image1a` -> `image2a` | 0.972 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image2a` -> `image3a` | 0.941 | 0.2475 | 0.5000, 0.5000 | 0 |
| `image3a` -> `image4a` | 0.982 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image4a` -> `image5a` | 0.993 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image5a` -> `image6a` | 0.988 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image6a` -> `image7a` | 0.994 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image7a` -> `image8a` | 0.997 | 0.2500 | 0.5000, 0.5000 | 0 |
| `image8a` -> `image9a` | 0.892 | 0.2525 | 0.5000, 0.5000 | 0 |

So each plate contains the next at **exactly quarter scale, dead centre, unrotated** -- a ratio of 4, or two
octaves per plate, not the one octave an infinite zoom usually uses. Cross-checks confirm it: `image5a`
holds `image7a` at 0.063 and `image6a` holds `image8a` at 0.065, both within noise of 0.25^2 = 0.0625.

Two negative results matter as much:

* **The chain does not loop.** `image9a` against `image0a` scores 0.184, i.e. nothing. It is a finite run of
  ten plates, so there is no seamless cycle to be had.
* **`shun-compo` is not a link in the chain.** It fails to register against any plate at any scale, even
  searching the full rotation circle (best 0.45, and on a search boundary).

### What the chain adds up to

Because every plate holds the next at quarter scale, laying the ten out as one flat image needs a canvas
sized so the deepest plate sits at its native 512x512. Each step up multiplies the side by four:

```
side  = 512 x 4^9 = 512 x 262,144 = 134,217,728 px      (2^27)
total = 134,217,728^2             = 18,014,398,509,481,984 px   (2^54)
```

A useful sanity check, since the number invites disbelief: one plate at 300 dpi is 512/300 = 1.71 in =
**4.33 cm**, and 4.33 cm x 262,144 = **11.36 km**. The trap is reading 134 million as a pixel *total* -- it is
the length of one edge.

**But that canvas is almost entirely empty magnification, and the petapixel figure should not be read as
detail.** The whole chain contains only **2.62 megapixels** of painted material (ten 512x512 plates, 373 KB of
JPEG). Resolution in the composite is not uniform: each plate owns a ring four times coarser than the ring
inside it.

| Plate | Size of one of its pixels, printed at 300 dpi | Effective dpi |
|-------|----------------------------------------------|---------------|
| 0 (outermost) | 22.2 m | 0.0011 |
| 3 | 34.7 cm | 0.073 |
| 6 | 5 mm | 4.7 |
| 9 (innermost) | 0.085 mm | 300 |

So an 11.4 km print would be genuinely 300 dpi only across the **4.33 cm** patch at its centre. Everything
outward degrades by a factor of four per ring, a **262,144 : 1** spread from middle to edge. The canvas is
6.9 billion times larger than the data it holds.

Which is the real point, and the reason this is a zoomer and not a poster: **the image cannot exist as a flat
artifact at uniform quality.** It is only ever sharp along a path -- at any moment the zoom shows you the one
ring that happens to be at native resolution, and the plate you are heading into supplies the detail before
the one you are leaving runs out. Saffron did not paint a huge picture; she painted ten small ones arranged
so that a traversal never sees the seams. That is what made the effect affordable in 1999 on a third of a
megabyte.

The finale does not extend this. `Shun` sits at scale 1.0 against `image9a`, the same level rather than a
further step in, so it adds no depth to the chain.

### The ending

`shun-compo` is not nested because it is not a zoom step at all. It sits **dead centre in `image9a`, at full
width (scale 1.0), turned a quarter turn clockwise** -- the same girl, painted dark and dreaming, that the
compo piece shows lit and laughing. A 50/50 composite at that transform produces one coherent image with no
doubling anywhere, including the ball and shoulder at the left.

The alignment was intended -- confirmed by TBL. In the shipped demo the two were never lined up: the
painting simply fades up in a fixed position while the zoomer runs on behind it. That reads as a casualty of
the deadline, which was reportedly severe on this production -- the soundtrack was cut for time too. Both
behaviours are available:

* **aligned reveal** (default) -- described below.
* **as shipped** -- the static, unaligned fade-up of the release, for comparison.

### Choreographing the ending backwards

The aligned ending is not a separate arrival phase bolted onto a constant-speed zoom. The whole part is one
move, solved backwards from the frame it has to end on.

Because the painting is pinned to `image9a`, plate 9's on-screen size *is* the painting's size. Requiring it
to finish at the final framing fixes where the zoom must stop:

```
zoomBase * ratio^(uEnd - 9) = finalWidth      ->   uEnd = 9 + log(finalWidth / zoomBase) / log(ratio)
```

which lands at `uEnd` ~ 8.66 rather than 9 -- the zoom **stops short of fully magnifying `image9a`** instead
of overshooting and being dragged back.

Rotation is quantised the same way. The painting sits a quarter turn off `image9a`, so for it to finish axis
aligned the total spin must be a whole number of turns *plus* that quarter:

```
spinTotal = pi/2 + 2*pi*k,    k chosen nearest to (requested rate * duration)
```

Both are then driven by a single normalised profile -- flat velocity, then a cubic tail reaching exactly zero
speed at the end -- so zoom and rotation decelerate together and stop on the same frame. Nothing is corrected
after the fact: the painting arrives upright, axis aligned and exactly framed because the motion was solved
to land there. The panel reports the quantised total (e.g. `spin 1.25 turns`) since the rounding means the
rotation slider sets an approximate rate rather than an exact one.

`frame` controls the presentation aspect. **4:3 original** is the default: drawing is constrained to a
centred 4:3 box with black bars, because the demo was shown 4:3 and a wide browser window would otherwise
reveal more of each plate than the original composition ever did -- the framing is part of the artwork, so
widening it is a quiet inaccuracy. **fill window** uses the whole viewport instead.

`final size` chooses what "landed" means at the end: **fit painting** (default, nothing cropped) or
**fill frame** (edge to edge, cropping the 4:3 painting on a wider viewport). Fit is the default because the
painting is a competition entry in its own right and cropping it for a widescreen browser would be the wrong
call for an archive. Note that in 4:3 mode the two are mathematically identical -- `Shun` is natively 4:3, so
it fills the frame exactly, with nothing cropped and no letterbox. The distinction only matters if you switch
`frame` to fill window.

### Rendering notes

Plates are drawn **largest first**, each smaller one composited over it with a radially feathered edge. This
matters: plate K+1 carries the central quarter of plate K's content at full texture resolution, so it is
always the sharper of the two in that region. Drawing the stack the other way round puts plate K -- stretched
by up to 4x near the end of its step -- on top of sharper data, which is what produces interpolation mush.
The backdrop plate is left unfeathered, since feathering the full-frame layer punches black into the corners.

The run starts further out than plate 0's covering size (`pull back`, default 0.55 plate-steps, which is
where the whole plate first fits the frame). `image0a` is painted to pure black at its edge -- peak luminance
2 of 255 in the outermost ring -- so the quad boundary cannot be seen and the plate simply sits in black,
which is how the release opens. The whole choreographed move stretches to cover the extra distance, so
starting further out costs nothing at the other end.

A **how it works** button opens a plain-language explainer over the effect, with two interactive figures
built from the same constants the renderer uses, so the numbers cannot drift from what is on screen. The
first nests five real plates inside one another and lets you drag from 1x to 4x, which walks you exactly one
step down the chain and shows the next painting arriving at full frame. The second puts the resolution
gradient on a print-dpi slider: the sheet size, the size of a single outermost-plate pixel, and a bar per
ring showing each is four times coarser than the one inside it.

`debug` (or the `D` key) overlays the geometry: a coloured wireframe of every plate quad in the same
transform the plate itself uses, the finale's quad in white, the 4:3 frame in grey, plus a live readout of
`s`, `u`, the solved span, the per-layer scales and the spin against its quantised total. It makes the claims
in this file checkable rather than merely asserted -- each plate's outline visibly sits in the centre quarter
of the one outside it, consecutive scales read 0.946 / 0.237 / 0.059 (ratios of 3.99, 4.02, 3.93), and at the
end the finale and plate 9 report the same size to three decimals with the rotation at 359.9 degrees.

Zoom rate, rotation rate, plate ratio, layer count, feather, coverage and blend mode are live controls rather
than hardcoded guesses; only the plate ratio (4), the centres and the finale transform are measured values.
Alpha blending is the default because it matches the dark, vignetted source plates -- additive blows out far
brighter than the original ever looked.

## Credits

From `credits/credits-tekst.jpg` -- Nix, Jace, Balance, Scid and Tim on code, Saffron on graphics
(hence `saftext/`), Sick Sjaak on modelling and Crystal Score on the soundtrack.

Note that the two-part handles are stacked across lines in that image rather than sitting on one line:
Crystal above Score in the left column, Sick above Sjaak in the right. Read line by line it looks like four
separate people instead of two.

The MP3 carries an ID3v1 tag whose title field reads "boor verdrinkt me in de sate" and whose artist field
is empty. `boor` is a second handle used by Crystal Score, so the tag is effectively the signature the
artist field is missing.

## Files

| Original                                                                     | Converted                                                        | Notes                                                                     |
|------------------------------------------------------------------------------|------------------------------------------------------------------|---------------------------------------------------------------------------|
| [contourlogo-overlay-alpha01.jpg](extracted/contourlogo-overlay-alpha01.jpg) |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `contourlogo-overlay-image01.jpg` |
| [contourlogo-overlay-image01.jpg](extracted/contourlogo-overlay-image01.jpg) | [contourlogo-overlay01.png](converted/contourlogo-overlay01.png) | Colour JPEG, 512x512                                                      |
| [credits/cred-thumb.jpg](extracted/credits/cred-thumb.jpg)                   | [credits/cred-thumb.png](converted/credits/cred-thumb.png)       | Colour JPEG, 512x512                                                      |
| [credits/cred-thumbalpha.jpg](extracted/credits/cred-thumbalpha.jpg)         |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `cred-thumb.jpg`                  |
| [credits/credbk-1-alpha.jpg](extracted/credits/credbk-1-alpha.jpg)           |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `credbk-1-image.jpg`              |
| [credits/credbk-1-image.jpg](extracted/credits/credbk-1-image.jpg)           | [credits/credbk-1.png](converted/credits/credbk-1.png)           | Colour JPEG, 512x512                                                      |
| [credits/credbk-2-alpha.jpg](extracted/credits/credbk-2-alpha.jpg)           |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `credbk-2-image.jpg`              |
| [credits/credbk-2-image.jpg](extracted/credits/credbk-2-image.jpg)           | [credits/credbk-2.png](converted/credits/credbk-2.png)           | Colour JPEG, 512x512                                                      |
| [credits/credbk-3-alpha.jpg](extracted/credits/credbk-3-alpha.jpg)           |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `credbk-3-image.jpg`              |
| [credits/credbk-3-image.jpg](extracted/credits/credbk-3-image.jpg)           | [credits/credbk-3.png](converted/credits/credbk-3.png)           | Colour JPEG, 512x512                                                      |
| [credits/credbk-4-alpha.jpg](extracted/credits/credbk-4-alpha.jpg)           |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `credbk-4-image.jpg`              |
| [credits/credbk-4-image.jpg](extracted/credits/credbk-4-image.jpg)           | [credits/credbk-4.png](converted/credits/credbk-4.png)           | Colour JPEG, 512x512                                                      |
| [credits/credbk-5-alpha.jpg](extracted/credits/credbk-5-alpha.jpg)           |                                                                  | Grayscale JPEG, 512x512. Alpha mask for `credbk-5-image.jpg`              |
| [credits/credbk-5-image.jpg](extracted/credits/credbk-5-image.jpg)           | [credits/credbk-5.png](converted/credits/credbk-5.png)           | Colour JPEG, 512x512                                                      |
| [credits/credits-tekst.jpg](extracted/credits/credits-tekst.jpg)             |                                                                  | Colour JPEG, 512x256                                                      |
| [credits/credroto-bottom.jpg](extracted/credits/credroto-bottom.jpg)         |                                                                  | Colour JPEG, 256x256                                                      |
| [credits/credroto-top.jpg](extracted/credits/credroto-top.jpg)               |                                                                  | Colour JPEG, 256x256                                                      |
| [letters/abc.jpg](extracted/letters/abc.jpg)                                 |                                                                  | Colour JPEG, 512x128                                                      |
| [logo.jpg](extracted/logo.jpg)                                               |                                                                  | Colour JPEG, 512x512                                                      |
| [saftext/fx12.jpg](extracted/saftext/fx12.jpg)                               |                                                                  | Colour JPEG, 256x256. Stored twice in the container (identical bytes)     |
| [saftext/fx4.jpg](extracted/saftext/fx4.jpg)                                 |                                                                  | Colour JPEG, 256x256                                                      |
| [saftext/fx5.jpg](extracted/saftext/fx5.jpg)                                 |                                                                  | Colour JPEG, 256x256                                                      |
| [saftext/fx6.jpg](extracted/saftext/fx6.jpg)                                 |                                                                  | Colour JPEG, 256x256                                                      |
| [saftext/fx8.jpg](extracted/saftext/fx8.jpg)                                 |                                                                  | Colour JPEG, 256x256. Byte-identical to `textures/dildo.jpg`              |
| [saftext/fx9.jpg](extracted/saftext/fx9.jpg)                                 |                                                                  | Colour JPEG, 256x256                                                      |
| [scenes/dildo.bin](extracted/scenes/dildo.bin)                               | [scenes/dildo-01.obj](converted/scenes/dildo-01.obj)             | Scene: 512 frames @30fps, 1 object, 1 mesh (2345v/4686f)                  |
| [scenes/neuron.bin](extracted/scenes/neuron.bin)                             | [neuron-01…10.obj](converted/scenes/)                            | Scene: 896 frames @30fps, 10 objects, 10 meshes                           |
| [test.mp3](extracted/test.mp3)                                               |                                                                  | Soundtrack, MPEG-1 Layer III 96 kbps 44.1 kHz joint stereo, 3:14          |
| [textures/dildo.jpg](extracted/textures/dildo.jpg)                           |                                                                  | Colour JPEG, 256x256. Byte-identical to `saftext/fx8.jpg`                 |
| [textures/flare1.jpg](extracted/textures/flare1.jpg)                         |                                                                  | Colour JPEG, 32x32                                                        |
| [textures/flare8.jpg](extracted/textures/flare8.jpg)                         |                                                                  | Colour JPEG, 64x64                                                        |
| [textures/line6.jpg](extracted/textures/line6.jpg)                           |                                                                  | Colour JPEG, 64x64                                                        |
| [zoomer/image0a.jpg](extracted/zoomer/image0a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image1a.jpg](extracted/zoomer/image1a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image2a.jpg](extracted/zoomer/image2a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image3a.jpg](extracted/zoomer/image3a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image4a.jpg](extracted/zoomer/image4a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image5a.jpg](extracted/zoomer/image5a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image6a.jpg](extracted/zoomer/image6a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image7a.jpg](extracted/zoomer/image7a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image8a.jpg](extracted/zoomer/image8a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/image9a.jpg](extracted/zoomer/image9a.jpg)                           |                                                                  | Colour JPEG, 512x512                                                      |
| [zoomer/shun-compo.jpg](extracted/zoomer/shun-compo.jpg)                     |                                                                  | Colour JPEG, 512x512                                                      |

## Open questions

Things the analysis could not settle, and that the authors could. Worth asking while TBL members are still
around -- an answer with a name and a date attached is worth more here than a good inference.

* **`ARSE`** -- the reader is Tim's (see below), but what does the magic stand for, and what wrote the
  files? Which 3D package did `.bin` come out of, and was the exporter his too? Realistically this one may
  stay open: the person who would know is not reachable, so unless the exporter itself surfaces, the format
  notes above are likely as far as it goes.
* **The `flags` field** in the scene header (`3` for `dildo.bin`, `0` for `neuron.bin`). Nothing in the file
  correlates with it.
* **The three unknown `uint32`s** in each mesh block header. They read `(0,0,0)`, `(0,0,1)`, `(0,0,2)` on the
  first few objects of `neuron.bin`, which looks like an index or a material slot, but that is a guess.
* **The timeline table** -- a scan of `.data` finds only **five** records of this shape (`credit4`, `credit1`,
  `credit5`, `contlogo`, `zoomer`) against eighteen named parts, so it is not the demo's full timeline.
  What is it -- a preload list, a debug subset, leftovers? And what unit is the start field
  (`2, 7, 13, 60, 451`)? At 30 fps the zoomer's 451 is 15 s, which seems early for where it actually appears;
  read as seconds it would fall past the end of the shipped soundtrack. Neither reading is safe on five rows.
* **The four cut assets** named in the executable but absent from the container: `saftext/env1.jpg`,
  `saftext/fx10.jpg`, `scenes/vulkaan.bin`, `scenes/bol4.bin`. What were they, and do they survive anywhere?
* **The 896-frame camera track** -- both scene files carry a fixed 43,008-byte block sized for exactly 896
  frames regardless of their own length. Was that a hard engine limit?

## Answered

Straight from the source, via the Dutch demoscene Discord:

* **The finale was meant to be aligned.** `shun-compo` landing squarely on `image9a` was the intent; the
  static unaligned fade in the release was not the plan. The measured transform -- centred, full width, a
  quarter turn clockwise -- is therefore a reconstruction of the intended ending, not an invention.
* **`boor` is a second handle of Crystal Score**, which explains the otherwise anonymous ID3 title.
* **The zoomer was never meant to loop.** Confirmed, and it matches the measurement: `image9a` scores 0.184
  against `image0a`, i.e. nothing. The ten plates are a finite run by design, not a cycle with a missing
  closing plate.
* **`TimScene` is Tim's 3D scene replayer**, and it is the reader for the `ARSE` format. TBL members
  recall Tim writing the scene replayer, and the binary agrees: the handler at VA `0x419330` -- the one the
  timeline table pairs with `scenes/dildo.bin` -- references `"TimScene.. data = %p"` at +0x87 and the
  string `"ARSE"` at +0xaf. Same function, both strings, so the format decoded in this file is read by
  Tim's code.
* **Effects are named after the coder who wrote them.** `nixfx` is Nix's, `bally` is Balance's (confirmed),
  and `scid` and `jace` appear as class names in their own right. Each is referenced from nine to seventeen
  call sites, so all four coders in the credits have a namespace in the binary -- the same convention as
  `saftext/` for Saffron's textures and `TimScene` for Tim's replayer.
* **The soundtrack was cut for time** (Balance). The shipped MP3 runs 3:14. This production was made under
  enormous deadline pressure, which is the context for the rest of it: the four assets the executable names
  but never ships, and the finale fading in unaligned when the artwork was built to land squarely.
* **The finale painting is `Shun`, by Saffron.** "Shun" is the title, not a handle -- it took 2nd place in
  the graphics competition at Takeover 1999, the same party where the demo placed 2nd. So the whole zoomer,
  plates and finale alike, is Saffron's work; `saftext/` reads as SAFfron TEXtures accordingly.
* **A higher-resolution original exists.** The compo version is larger than the 512x384 copy the demo ships,
  and is on scene.org in the Takeover 1999 graphics directory as `shun-compo.zip`. The container's copy is
  downscaled and JPEG-compressed to work as a texture, so the compo file is the better preservation master
  -- and would let the recreation end on full-quality artwork.

## References

* Demozoo, the demo: <https://demozoo.org/productions/51/>
* Demozoo, `Shun` by Saffron: <https://demozoo.org/graphics/45211/>
