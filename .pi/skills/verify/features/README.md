# agent-tools verification map

The maintained source for verifying operator-facing behavior of the CLIs in this repo. Read this
index, then use the matching feature file as the recipe.

## Baseline preconditions

- `RUN=$(.pi/skills/verify/run.sh start)` gives a fresh scratch HOME. No seed data: every journey
  creates what it needs inside the run.
- `.pi/skills/verify/run.sh doctor` exits 0.
- Every command goes through `run.sh drive "$RUN" <step> -- …`. `$REPO` and `$HOME` expand inside
  the run, so wrap commands in `sh -c '…'` with single quotes.

## Driving conventions

- Treat commands as literal. Flags and quoted values stay unchanged.
- Default output is compact JSON. Assert on JSON fields, not on `--summary` wording, unless the
  feature is the summary rendering itself.
- After every write, a read step proves the stored value.

## Proof and skip reporting

- Proof is `$RUN/evidence/<step>.{cmd,out,err,exit}` plus `_final-state.txt` after cleanup.
- Record the feature ID with each step name (e.g. `L1-init`).
- If a path is unreachable (no network, missing harness), report the attempted command and the
  unmet precondition. Do not mark it verified through another path.

## Features

| ID | File | Tool | Network |
| --- | --- | --- | --- |
| L | [learn.md](learn.md) | `learn/learn/learn.mjs` | no |
| S | [sin-think.md](sin-think.md) | `engineer/sin-think/sin-think.mjs` | no |
| O | [orch.md](orch.md) | `orch/orch.mjs` | no (probes local harness binaries) |
| J | [linkedin-jobs.md](linkedin-jobs.md) | `career/linkedin-jobs/li.mjs` | yes, anonymous GET |

Not mapped yet: `rps-deck` (needs a naskah fixture written to its `FORMAT.md`), `rise-ops` and
`test-evidence` (live third-party systems; operator-gated).
