# 07 — Vault-side orch recipes point at the deleted vault

Status: wontfix
Created: 2026-12-08

`orch/recipes/graphify-update.json` and `orch/recipes/combo-benchmark.json` reference
`/Users/flp9damarpramuditya/Documents/Obsidian Vault` (work machine, and the vault directory
that was since renamed to `~/Documents/damar-pustaka/` on this machine). `graphify-out/` does
not exist in the new vault, and `vault-graphify-update.sh` lived inside the old vault — the
graphify system itself appears to have gone with it. `orch/agents.json` also lists graphify.

Not fixed during repo-restructure because the right target state is unknown:
- retarget to `damar-pustaka` and rebuild graphify-out, or
- delete the graphify recipe + roster entry, or
- leave as-is until the work machine migrates.

`deck-build.json` was fixed in ticket 04 — its paths are repo-relative and now point at
`teach/rps-deck/deck.mjs` on this machine; the work machine needs its own retarget on next use.

## Comments

**2026-12-08** — Moot. The orch tool was archived the same day (moved to `archive/orch/`), so
its graphify and combo-benchmark recipes are retired with it and there is nothing left to
retarget. If orch is ever revived, this ticket's question comes back with it — reopen then.
