# sin-think — design doc scaffold and lint

Scaffolds a Design Doc from `TEMPLATE.md` and lints it until every section is real and every graph
node is covered.

## Sub-features

- S1 new: write `docs/design/<date>-<slug>.md` in the cwd.
- S2 check: a fresh scaffold fails the lint with named placeholder sections. Exit 1.
- S3 nodes: list graph nodes parsed from the doc.

## How to get to it (user POV)

- `sin-think.mjs new "<title>" [--dir docs/design] [--date YYYY-MM-DD]`, `check <file>`, `nodes <file>`.

## Driving it with run.sh

Preconditions: fresh `$RUN`. cwd is `$RUN/work`, where the doc is written.

- S1: `run.sh drive "$RUN" S1-new -- sh -c 'node "$REPO/engineer/sin-think/sin-think.mjs" new "Cache layer" --date 2026-01-01'`
  shows exit 0 and `"file":"docs/design/2026-01-01-cache-layer.md"`. The file appears under `work/` in `_final-state.txt`.
- S2: `… S2-check -- sh -c 'node "$REPO/engineer/sin-think/sin-think.mjs" check docs/design/2026-01-01-cache-layer.md'`
  exits 1 with `"ok":false`, and the failures include `section is placeholder-only: Problem`.
- S3: `… S3-nodes -- sh -c 'node "$REPO/engineer/sin-think/sin-think.mjs" nodes docs/design/2026-01-01-cache-layer.md'`
  exits 0, and `nodes` contains `validate`, `charge`, `receipt`.

## Gotchas

- Exit 1 on `check` of a fresh scaffold is the **expected** result, not a harness failure.
- Pass `--date` so file names are deterministic; otherwise it uses today.
