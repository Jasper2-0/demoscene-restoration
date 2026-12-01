# Zilog — JavaScript canvas restoration

This is an evidence-led engineering slice of a browser port of **Zilog by
Sunflower** (2nd at Gravity 4, 1999). It is not the complete show yet. The page
reads the 2003 Win32 port's original `data.dat`, inflates records on demand,
decodes all 49 `GFX:` assets, replays Falcon's original XM, reads the native
order/row synchronization tables, and presents the 320x200 software picture
through Canvas 2D. The twelve `MOB:` meshes are parsed and ready for the
software-rasterizer port.

Sections 01 and 02 have adopted native pipelines, measured against the
executable's own framebuffer at 99.68% and 99.15% median identical pixels.
Section 03 is partial (86.18%). Section 06 now deforms cones3.mob before its
transform, preserves the camera's float32 angle stores, and applies the vertical
exit camera with separate effect-row and global clocks. It measures 96.92%, up
from 50.15%, with a 96% regression floor; its frame-intensity fade remains
unwired. Sections 04, 05 and 07–11 have no live effect renderer yet.

`work/re/ADOPTION.md` records the evidence and remaining boundaries. The new
Section 06 unit matches all 19,089 captured deformed float32 components and all
19,089 transformed components before its frame comparison. This is scoped
native evidence, not a claim that the full show is complete.

## Run

```sh
node tools/fetch/originals.mjs zilog
node productions/zilog/work/unpack.mjs
node tools/serve.mjs zilog
```

Open the printed URL. `?frame=1` removes the launcher for a deterministic
frame; `?asset=fullpics/circles.gfx&frame=1` selects another recovered asset.
Arrow keys cycle all recovered GFX records, including masks and font atlases.
`?opening=160&frame=1` renders the first-section diagnostic at combined
order/row position 160. It is labelled as a diagnostic because the
remaining sections are not ported yet. Starting the soundtrack drives this
diagnostic from the XM clock. Orders 5–13 continue into the adopted
simulcra implementation; `?simulcra=840&frame=1` isolates its byte-confirmed
`mask5.gfx` exit wipe. Sections 03 and 06 also render during playback; the music continues through
sections whose effects are still being recovered.

The runtime deliberately loads the byte-exact pack rather than exported PNGs
or converted audio. `web/js/pack.js`, `gfx.js`, `mob.js`, and `sync.js` are the
recovered format readers. `xm-worklet.js` hosts the audible FT2-compatible
replayer on the Web Audio rendering thread; `audio.js` keeps a timing-only twin
aligned to `AudioContext` frames for the visuals. `work/re/PIPELINE.md` maps the complete eleven-section executable
pipeline, `work/re/FORMULAS.md` is the address-backed formula ledger, and
`work/re/ADOPTION.md` separates recovered behavior from current Canvas status.
`work/re/x87-audit.md` is only a mechanical discovery list; the unresolved
table in `FORMULAS.md` is authoritative. General findings remain in
`work/re/NOTES.md`.

## Credits and scope

Original: **Sunflower**, 1999 — code Mrock, music Falcon, graphics Visualize,
objects Voomie. The Win32 port was released by Mrock in 2003.

`LICENSE` covers the reconstruction source only. The original executable,
artwork and music remain the property of their authors.

`web/js/shared/xm.js` retains its BSD-3-Clause notice and is a checked vendored
copy of `shared/sunflower/js/xm.js`.
