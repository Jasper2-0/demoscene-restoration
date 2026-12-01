# Evidence registry

The registry makes epistemic provenance executable. It does not retroactively
certify the repository: code outside a declared implementation entry remains
unclassified legacy code.

Records are JSON files under either:

```text
work/evidence/claims/
productions/<slug>/work/evidence/claims/
```

Each file follows `schema.json` and contains one granular claim. Prefer several
small records such as `layout`, `span-search`, `tangent`, and `extrapolation`
over one record claiming that an entire function is verified.

## Status and implementation rule

| Status | Meaning | May back authentic code? |
|---|---|---:|
| `PROVEN` | Direct artifact/runtime evidence with deterministic verification | yes |
| `OBSERVED` | Output/capture fact; mechanism unknown | no |
| `HYPOTHESIS` | Falsifiable candidate awaiting a probe | no |
| `UNKNOWN` | Deliberately unresolved | no |
| `PLACEHOLDER` | Approximate implementation, excluded from authenticity | placeholder only |

A `PROVEN` dependency graph may contain only other `PROVEN` records.

## Markers

An implementation entry uses a nearby source marker with the record ID and
status. A test entry uses the corresponding test marker. The checker also scans
source files for orphan or status-mismatched markers.

The source and test files are hash-pinned by the record. Consequently, editing
an evidence-scoped implementation or oracle makes the checker fail until the
record is deliberately reviewed and updated.

## Checker

```sh
node tools/evidence-check.mjs
node tools/evidence-check.mjs --production zilog
```

The repository-wide invocation fails if it discovers no records, preventing a
silently empty registry. A production-specific invocation with no records
reports the production as unclassified and succeeds during incremental
migration.

The checker validates structure itself and requires no package dependency.
`schema.json` is the interchange contract for editors and other tooling.

## Scope and limitation

The checker proves that declared claims, dependencies, files, hashes, markers,
symbols and tests agree. It cannot infer whether every numeric literal inside a
function deserves a record. `AGENTS.md` supplies that stopping rule, and the
verifier role audits patches adversarially.
