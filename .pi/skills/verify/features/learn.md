# learn — vault, concept registry, sessions

The referee for the learning toolkit. It records a vault, holds an append-only concept registry,
and opens Sessions. An operator (or a teaching playbook) calls it to look up and add Concepts
before teaching.

## Sub-features

- L1 init: record a vault and create `<vault>/.learn/`, idempotently.
- L2 concept lookup/add: lookup before create; add appends a registry row.
- L3 duplicate guard: adding an existing slug is refused with `duplicate_slug`.
- L4 session start: open a hierarchical Session and get its id.

## How to get to it (user POV)

- `learn.mjs init --vault PATH`, then `concept …` and `session …` subcommands (see `--help`).
- The vault path is remembered in `~/.config/learn/vault`. `--home PATH` or `$LEARN_HOME` overrides it.

## Driving it with run.sh

Preconditions: fresh `$RUN`.

- L1: `run.sh drive "$RUN" L1-init -- sh -c 'node "$REPO/teach/learn/learn.mjs" init --vault "$HOME/vault"'`
  shows exit 0 and `"created":true`. `_final-state.txt` lists `home/vault/.learn/registry.jsonl`
  and `home/.config/learn/vault`.
- L2: `… L2-lookup-empty -- sh -c 'node "$REPO/teach/learn/learn.mjs" concept lookup recursion'` returns `"candidates":[]`.
  `… L2-add -- sh -c 'node "$REPO/teach/learn/learn.mjs" concept add --slug recursion --definition "A function defined in terms of itself"'` exits 0 and echoes the row.
  `… L2-lookup -- …concept lookup recursion` returns one candidate with `"match":"slug"`.
- L3: `… L3-dup -- sh -c 'node "$REPO/teach/learn/learn.mjs" concept add --slug recursion --definition x'`
  exits 1, and stdout has `"code":"duplicate_slug"`.
- L4: `… L4-session -- sh -c 'node "$REPO/teach/learn/learn.mjs" session start --goal "learn recursion" --shape hierarchical'`
  returns `"id":"ses_…"`, and `home/vault/.learn/sessions/ses_….json` exists.

## Gotchas

- Errors print as JSON on **stdout** with exit 1, not on stderr. Check `.out`, not `.err`.
- Without `init`, the other commands fail: the vault comes from `~/.config/learn/vault`.
- `XDG_CONFIG_HOME` would move the config, and `run.sh` unsets it on purpose.
