---
name: verify
description: Drive the agent-tools CLIs (learn, sin-think, orch, linkedin-jobs, rps-deck; rise-ops and test-evidence by exception) the way an operator does, in a scratch HOME, and capture stdout/stderr/exit-code evidence. Use to prove a change to any tool's .mjs works end to end, beyond its test.mjs.
---

# verify — agent-tools

Surface: each top-level directory is a zero-dependency Node CLI (`<tool>/<tool>.mjs`). The user
touches it through argv, stdout (JSON by default, `--summary` for humans), stderr JSON errors
(`{"error":…,"code":…}`), and exit codes (see each tool's `CONTRACT.md`). There is no server and
no build step.

All commands below run from the repo root. `.pi/skills/verify/run.sh` is the harness.

## Launch

Nothing to start. Create one run per verification:

```sh
RUN=$(.pi/skills/verify/run.sh start)   # .scratch/verify-evidence/<ts>-<pid>/{home,work,evidence}
```

`$RUN/home` is the tool's `HOME`. Every tool resolves state via `os.homedir()` (orch:
`~/.config/orch`, `~/.hermes/cron/jobs.json`; learn: `~/.config/learn`; rise-ops:
`~/.config/cakrawala` and the Obsidian vault). A scratch HOME starts empty, so this is the
"empty data dir" state. Ready means `run.sh doctor` exits 0.

Isolation: runs never share state, so any number can run side by side. **Never drive a tool
without `run.sh drive`**: a bare `node orch/orch.mjs …` reads and writes the operator's real
home.

## Doctor

```sh
.pi/skills/verify/run.sh doctor
```

Read-only. Checks node >= 20, that every tool `.mjs` parses (`node --check`), and prints the
repo root. Run it first and whenever output looks wrong.

## Drive

```sh
.pi/skills/verify/run.sh drive "$RUN" <name> -- node "$REPO/<tool>/<tool>.mjs" <args…>
```

`drive` runs in `$RUN/work` (cwd) with `HOME=$RUN/home` and `$REPO` set to the repo root, and
unsets `XDG_CONFIG_HOME` and `LEARN_HOME`. Use `"$REPO/…"` in single quotes or escaped so it
expands inside the run, e.g. `-- sh -c 'node "$REPO/learn/learn/learn.mjs" init --vault "$HOME/vault"'`.
It records `<name>.cmd/.out/.err/.exit`. Step names must be unique within a run.

Per-tool journeys live in [`features/`](features/README.md). Each feature file lists its real
commands and the end state that proves it.

Offline and safe: learn, sin-think, orch (`doctor`, `status`), rps-deck (on files you create in
`$RUN/work`). Network, read-only: linkedin-jobs (anonymous GET to LinkedIn). **Do not drive
rise-ops or test-evidence `run --post`** without the operator's say-so. They act on the live
RISE portal and ClickUp under real credentials, and a scratch HOME has no cookie anyway.

## Evidence

Proof is the `$RUN/evidence/` directory: one `.cmd/.out/.err/.exit` set per step, plus
`_final-state.txt` (every file the run left in its scratch HOME/work), which cleanup writes.

Standards:
- Drive the real CLI entry point with real argv. Never import the module and call internals.
  `test.mjs` already covers internals.
- Capture the action and the resulting state. For a write command, follow it with a read
  command (`concept lookup` after `concept add`, `check` after `new`) and record both.
- Verify side effects. A command that claims to write a file must show that file in
  `_final-state.txt` or in a follow-up step's output.
- Prove the failure path too. One step that should be rejected must show the documented stderr
  JSON `code` and a non-zero exit.
- Report from the files, not from memory: quote `.exit` and the relevant `.out` lines.

## Cleanup

```sh
.pi/skills/verify/run.sh cleanup "$RUN"
```

This deletes `$RUN/home` and `$RUN/work` only, after listing them into
`evidence/_final-state.txt`. Evidence stays at `.scratch/verify-evidence/<id>/evidence/`. It
refuses any path outside `.scratch/verify-evidence/`. Run it after failed attempts too. No
processes are left running, since every tool exits.

## Helpers

`run.sh` (executable): `start`, `doctor`, `drive RUN NAME -- cmd…`, `cleanup RUN`. Running it
with no args prints usage.
