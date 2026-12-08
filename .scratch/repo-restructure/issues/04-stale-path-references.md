# 04 — Fix stale path references

Status: resolved

orch/recipes/deck-build.json (5 × rps-deck/deck.mjs), .pi/skills/verify/SKILL.md
(learn/learn.mjs), docs/agents/domain.md. Also file the graphify ticket: its recipe and
script reference the deleted `~/Documents/Obsidian Vault` — vault-side tool, not fixed here.

## Comments

Resolved 2026-12-08. deck-build.json 5/5 paths retargeted to this machine (python literal replace — sed/perl silently no-op\u2019d on this file, worth knowing). verify SKILL.md, features/learn.md (4), features/sin-think.md (3), features/README.md table, docs/agents/domain.md tree all updated. Vault-side recipes filed as ticket 07 (ready-for-human). New finds from the in-tool sweep: ~20 `~/.agent-tools/<tool>/` prose refs in stubs/READMEs — swept to topic-prefixed form next commit.

## Follow-up (PR #2 standards+spec review, 2026-12-08)

Three stale paths this ticket's sweep missed, fixed in the review commit:

- `teach/rise-ops/ops.mjs` VAULT constant — `Documents/Obsidian Vault` →
  `Documents/damar-pustaka` (dead dir; any vault-reading verb would have failed). Resolves:
  checked `02-Projects/Cakrawala/Business Intelligence Systems` exists.
- `teach/cakrawala/CONTEXT.md` + `teach/rise-ops/CONTEXT.md` — same dead vault path in prose.
- `teach/rps-deck/stubs/templates/excalidraw-scene-generator.py` OUT — work-machine absolute
  path → `expanduser(~/Documents/damar-pustaka/04-Extras/Excalidraw/…)`.

Still open (ready-for-agent): `deck-build.json` paths go through `~/.agent-tools`, which is a
symlink to this repo on this machine only — if a deployed-copy layout ever returns, the recipe
silently runs stale code.
