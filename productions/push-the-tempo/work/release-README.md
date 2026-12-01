# push the tempo — Solar (Scene Event 2004)

A from-scratch JavaScript/WebGL2 reconstruction of *Push the Tempo* by Solar, 5th in the
PC demo competition at Scene Event 2004.

**[Watch it](https://jasper2-0.github.io/solar_push_the_tempo/)** — WebGL2 required.
Browser autoplay policy means the demo waits for a click before it starts.

The original is a Direct3D 9 / HLSL program built on Noir 3D 1.0, the engine Solar's
2005 *Wunderbar* grew out of. Nothing here emulates Direct3D: the engine, its scene
graph, materials, renderer passes, stencil shadow volumes, post-processing filters, the
compiled-in timeline with its 331 sync cues, and all eight effects were recovered from
the executable and rewritten in plain ES modules, and the shader bytecode the original
actually ran is translated instruction for instruction to GLSL. Arithmetic is float32 per
operation, as the original's x87 ran it. The show clock is the music position, as in
the original.

## How it was checked

The original was run under Wine with its clocks pinned and its Direct3D calls recorded at
34 instants across all six parts. Run through the same clock schedule, this
port submits the same draws — the same shader bytecode, shader constants within a few
float32 ulps, the same textures, render state, vertex data and indices — and its picture
matches the original's own back buffer of that frame as closely as a replay of the
original's own Direct3D calls does. Every mesh, the grid and the shadow volumes are
bit-identical to the original's vertex buffers; the clock the port derives equals the one
the original read at every recorded frame. The evidence, the gates and the notes are in
the [demoscene-restoration](https://github.com/Jasper2-0/demoscene-restoration) monorepo
under `productions/push-the-tempo/`.

## It runs at your display's resolution

The original ran 640x480, and `?scale=1` is that frame exactly — the configuration every
gate verifies. The **default is a remaster**: the same show drawn at the canvas's size in
device pixels (4:3). Geometry, lighting and filters gain real detail; the 640x480 artwork
(the frame, overlays, credits) is upsampled, because there is nothing finer to draw it
from. A gate proves the remaster changes nothing at scale 1.

The remaster also fixes one thing the original got wrong: the Solar logo in the outro.
The original draws it on a full-screen quad and turns it in screen space, so the square
logo comes out stretched to 4:3 and shears as it spins. The remaster draws it 1:1, turning
rigidly. `?scale=1` keeps the original's stretched logo (`?solar=1:1` / `?solar=4:3`
override either way).

## The loading screen is the original's

What you see while the page loads is the original's own loading screen, drawn by the
engine before the effects are built, as the original did, and checked against a
recording of the original's loading screen. The page's loading progress runs along its
red rule.

Press `f` for fullscreen.

## URL parameters

| parameter | effect |
|---|---|
| `?scale=1` | the original 640x480 frame, as verified |
| `?solar=1:1` / `?solar=4:3` | the outro's Solar logo square (remaster default) or stretched (the original) |
| `?scale=<n>` | render at 640n x 480n (1 to 8) |
| `?inspect=1` | install the shared tooling adapter; always 640x480 |

## What is not claimed

- The port is checked against the original's own frames under Wine at discrete instants,
  not continuously, and no reference capture of the released show exists yet.
- A few hundred vertex values of three meshes are bytes the original read from past the
  end of its own texture-coordinate array. They cannot be computed; they are the values
  the original produced, identical in every recorded run, taken from the recordings.
- Greeble reads the engine's own timer, which in the original also counts the loading
  time; here it follows the music clock, as it does in every oracle recording.
- The music is decoded by your browser.

## Original credits

Code by **crash** and **ravity**, 2D and 3D graphics by **coat**, music by **tilkin**
(per coat). These names describe the original production; this reconstruction does not
claim its authors' endorsement. The original executable, artwork, design and music remain
the property of Solar and their credited authors.
