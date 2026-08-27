# Liquid... Wen? — reverse-engineering notes

- demozoo: https://demozoo.org/productions/31629/
- pouet: https://www.pouet.net/prod.php?which=7130
- party: Assembly 2002, Combined Demo, released 2002-08-03

**Scaffolded 2026-08-27, not yet worked.** This production is one of nine sharing the
Haujobb engine, and everything currently known about it lives in two places:

- the triage report — [`docs/haujobb/triage/06-liquid.md`](../../../../docs/haujobb/triage/06-liquid.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The reading layer it will use already exists and is verified against the whole
252-file corpus: [`shared/haujobb/`](../../../../shared/haujobb/README.md). The
renderer does not exist yet for any of the nine; Genoaux is the first consumer and
this production follows it.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs liquid-wen`.
