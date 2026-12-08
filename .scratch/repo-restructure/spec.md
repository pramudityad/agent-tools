# Spec: repo-restructure

Status: ready-for-agent
Created: 2026-12-08

## Problem

The repo holds 9 tools flat at top level. As the collection grows there is no domain layer and
no place for tools that are retired or still being built. The owner's knowledge vault
(`~/Documents/damar-pustaka/`) organises evergreen material by generic domain under
`03-Spaces/` and keeps system plumbing separate. The repo should mirror that model.

## Decisions (user-approved)

1. Three topic folders at root, orch stays at root as house plumbing:
   - `teach/` — learn, cakrawala, course-assessment-design, rps-deck, rise-ops
   - `engineer/` — sin-think, test-evidence
   - `career/` — linkedin-jobs
2. One `teach/` topic (no cakrawala/ split).
3. Two lifecycle folders, named to suit the one-word topic style:
   - `archive/` — retired tools kept for reference. Not installed; not part of the active contract.
   - `lab/` — experiments in progress. House shape optional; graduates into a topic folder when
     it earns a place. Both start empty with a README contract (empty dirs do not survive git).

## Non-goals

- No tool is renamed; CLI names and skill names are unchanged.
- `graphify` is vault-side, not a repo tool — its stale old-vault paths get a ticket, not a fix here.
- Recipe paths authored for the work machine (`/Users/flp9damarpramuditya/…`) are updated to this
  machine's layout where the file is maintained here; anything vault-side is filed, not fixed.

## Impact list (enumerated by grep, 2026-12-08)

- `link-skills.sh` — `$ROOT/$TOOL/stubs` works unchanged for a `topic/tool` arg; link target
  name must become `basename`.
- root `test.mjs` — linker usage under the new arg form.
- 9 × `<tool>/install.sh` — `REPO_ROOT=..` becomes `../..`; linker arg gains the topic prefix.
- `orch/recipes/deck-build.json` — 5 absolute `rps-deck/deck.mjs` paths.
- `.pi/skills/verify/SKILL.md` — `learn/learn.mjs` reference (orch stays at root).
- `docs/agents/domain.md` — tool path references.
- `CONTEXT-MAP.md` — table, cross-context notes, house-conventions wording; vault reference
  moves from the dead `~/Documents/Obsidian Vault` to `~/Documents/damar-pustaka`.
- `AGENTS.md` — "each top-level directory is its own tool" becomes the topic-folder contract.
- Symlinks under `~/.agents/skills`, `~/.pi/agent/skills`, `~/.claude/skills`, `~/.hermes`
  point at old absolute paths — refreshed by re-running installers.

## Verification

Each unit ends with its pin green (per-tool suites, root linker suite). Final proof: installers
re-run in a scratch HOME and the project verify skill drives the moved CLIs end to end.
