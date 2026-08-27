# We Are — reverse-engineering notes

- demozoo: https://demozoo.org/productions/56947/
- pouet: https://www.pouet.net/prod.php?which=8281
- party: State of the Art 2002, Demo, released 2002-12-14

**Scaffolded 2026-08-27, not yet worked.** This production is one of nine sharing the
Haujobb engine, and everything currently known about it lives in two places:

- the triage report — [`docs/haujobb/triage/09-we-are.md`](../../../../docs/haujobb/triage/09-we-are.md)
- the cross-production study — [`docs/HAUJOBB_PORT_STUDY.md`](../../../../docs/HAUJOBB_PORT_STUDY.md)

The reading layer it will use already exists and is verified against the whole
252-file corpus: [`shared/haujobb/`](../../../../shared/haujobb/README.md). The
renderer does not exist yet for any of the nine; Genoaux is the first consumer and
this production follows it.

Its release archive is fetched and pinned in `prod.json` — see the `originals[]`
note for what was measured about the mapping. Rehydrate with
`node tools/fetch/originals.mjs we-are`.
