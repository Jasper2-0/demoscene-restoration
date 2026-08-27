# We Are — reverse-engineering notes

- demozoo: https://demozoo.org/productions/56947/
- pouet: https://www.pouet.net/prod.php?which=8281
- party: State of the Art 2002, Demo, released 2002-12-14

**Reading half established 2026-08-28, and it is the next PORTABLE production.** The
sections below record what was measured. The background is in two places:

- the triage report — [`docs/haujobb/triage/09-we-are.md`](../../../../docs/haujobb/triage/09-we-are.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The runtime it will use is [`shared/haujobb/`](../../../../shared/haujobb/README.md),
which now renders Genoaux and Channel 5 Sequence through the same interface unmodified.

## Everything is inside the executable

No loose data at all: `WE_ARE.EXE` is 8.9 MB and carries an **appended ACE** holding the
whole show. `tools/acebox/` extracts **94 files, every one matching its stored CRC-32**
— 50 jpg, 41 `.HJB`, one `.OB3`, the mp3 and `script.txt`. Nothing is single-sourced
here, unlike Liquid's RAR where twelve members rest on one decoder.

## Measured

| | |
|---|---|
| parts | **273** — the densest in the family |
| layers | **667** |
| scenes | 41, all parse |
| textures | 50, of which 15 fullscreen |
| soundtrack | `fforestf.mp3`, show ends at 310.000 s |
| overlays | 19 distinct |
| meshes / omni lights / morph | 437 / 19 / 2 |
| tree depth | 0 — flat, like the rest of the family |
| script warnings | **0** |
| missing assets | **none** — 0 scenes, 0 textures, music present |

## THE EFFECT SET IS ALREADY IMPLEMENTED

`render2texture` **×19, and nothing else.** No `droid`, no `grid*`. Every effect this
production invokes is written and gated, which makes it the next production that can be
ported with the runtime as it stands — Liquid cannot, because the three remaining live
drawers in the whole family (`droid3`, `griddistord2`, `griddistord3`) are all its and
none is written.

## Why 273 parts matters beyond size

The show clock re-anchors **only** at a part boundary, and then only if ten seconds have
passed (`clock-properties`). Genoaux's first part runs 144 s, so it anchors once and
free-runs; Channel 5 has 92 parts. We Are has 273 across 310 s — roughly one every 1.1 s
— so it re-anchors nearly continuously and is the production where that rule is most
load-bearing.

It is also the sharpest test of the part-relative scene clock
(`layer.param + partElapsed × 30/1000`): with parts this short, absolute show time would
freeze every scene within seconds of the start.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs we-are`.
