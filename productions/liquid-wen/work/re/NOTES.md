# Liquid... Wen? — reverse-engineering notes

- demozoo: https://demozoo.org/productions/31629/
- pouet: https://www.pouet.net/prod.php?which=7130
- party: Assembly 2002, Combined Demo, released 2002-08-03

**Reading half established 2026-08-28; not yet ported.** The sections below record what
was measured. The background is in two places:

- the triage report — [`docs/haujobb/triage/06-liquid.md`](../../../../docs/haujobb/triage/06-liquid.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The runtime it will use is [`shared/haujobb/`](../../../../shared/haujobb/README.md),
which now renders two productions — Genoaux and Channel 5 Sequence — through the same
interface unmodified.

## What the container holds

`liquid.wen` is a RAR. `tools/rarbox/` extracts **87 files: 85 `.HJB` and two scripts**.
Twelve members are SINGLE-SOURCED — unar declined them and unrar produced them, among
them `Text12.HJB`, `Text15.HJB` and `Waves.HJB` — against 75 confirmed byte-identical by
both decoders. The loose `data/` beside the executable carries the other 113 files: 110
images, one `.OB3`, an mp3 and an **`.xm`**.

All **85/85 `.HJB` parse**: 225 meshes, 20 omni lights, **21 morph meshes**, and every
tree is flat (max child depth 0), as in the rest of the family.

**Liquid is the production that exercises morph.** Channel 5 has exactly one morph mesh
and no part draws it; Liquid has twenty-one. The morph path in
`shared/haujobb/js/mesh.js` is implemented and verified numerically but has never been
seen on screen — this is where it would be.

## TWO SHOWS, TWO SOUNDTRACKS, ONE ASSET DECLARATION

The container holds `SCRIPT.TXT` **and** `SCRIPT2.TXT`, and they are different shows:

| | SCRIPT.TXT | SCRIPT2.TXT |
|---|---|---|
| soundtrack | `[mp3] vicdemo2.mp3` | **`[module] joo.xm`** |
| length | 355.45 s | 238.26 s |
| parts | 46 | 47 |
| layers | 129 | 108 |
| declares scenes | **85** | **none** |
| declares textures | **114** (31 fullscreen) | **none** |
| overlays | 17 | 14 |
| effects | `render2texture` 8, `griddistord3` 2, `droid3` 4 | `render2texture` 6, `griddistord3` 1, `griddistord2` 1 |

`SCRIPT2.TXT`'s `[textures]` and `[scenes]` sections are genuinely EMPTY — the reader is
not losing them. It draws 37 distinct scenes and **all 37 are declared by `SCRIPT.TXT`**,
so the second show depends on the first's declarations having been loaded. Which script
the executable runs, and whether it loads both, is unread.

Both parse with **zero warnings**. `SCRIPT2.TXT` also contains one `[Part]` with a
capital P among 46 lower-case ones, and the reader folds it — 47 parts, as counted.

## What blocks a port

**The three remaining live effect drawers are all Liquid's, and none is written.**
Across the whole nine-production family only five effects are ever invoked;
`render2texture` and `tunnel` are done, and `droid3`, `griddistord2` and `griddistord3`
are used **only here**. `drawEffect` returns false for them, so those layers would be
left alone rather than approximated — visible as missing rather than wrong, but missing.

No draw-stream oracle: `tools/winebox/` has never been run on `liquid.exe`. Note it
version-gates BASS — it checks for exactly 1.6 (`cmp eax,0x00060001`) and prints
"bass 1.6 not found" otherwise — so `bassstub`'s returned version must be set for it,
unlike Genoaux and Channel 5 which take the Feb-2000 DLL.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs liquid-wen`.
