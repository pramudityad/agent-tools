# orch — doctor and status

orch runs named recipes over the other tools, schedules them through `hermes cron`, and reports
what is in flight. The read-only views are `doctor` and `status`.

## Sub-features

- O1 doctor: probe each harness (claude, hermes, orca, command-code, pi) and audit scheduled jobs.
- O2 status: open runs from the audit log, plus scheduled jobs.
- O3 unknown recipe: `run` with a recipe that does not exist is refused.

## How to get to it (user POV)

- `orch.mjs doctor`, `orch.mjs status [--insights]`, `orch.mjs run <recipe> …`.

## Driving it with run.sh

Preconditions: fresh `$RUN`, so no `~/.config/orch` audit log and no `~/.hermes/cron/jobs.json`.

- O1: `run.sh drive "$RUN" O1-doctor -- sh -c 'node "$REPO/orch/orch.mjs" doctor'` shows exit 0,
  `0 scheduled job(s)`, and one `✓`/`✗` line per harness.
- O2: `… O2-status -- sh -c 'node "$REPO/orch/orch.mjs" status'` shows exit 0 and `0 open run(s), 0 scheduled job(s)`.
- O3: `… O3-unknown -- sh -c 'node "$REPO/orch/orch.mjs" run no-such-recipe'` exits non-zero with an error naming the recipe.

## Gotchas

- doctor's harness lines reflect binaries on the real `PATH`. A `✗` is machine state, not a regression.
- The shipped recipes in `orch/recipes/` hardcode `/Users/flp9damarpramuditya/.agent-tools/...`.
  Running them on this machine fails on path, so don't use `run deck-build` as a proof without
  fixing that first.
- Never drive orch with the real HOME: `schedule` writes the operator's hermes cron.
