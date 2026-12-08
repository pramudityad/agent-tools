# 01 — learn into its own topic folder

**What to build:** `git mv teach/learn learn/learn` (topic `learn/`, tool `learn/`), sweep
every `teach/learn` reference, relink real symlinks, keep vault state untouched.

**Status:** resolved (this commit)

- [x] Root linker suite passes with the `learn/learn → learn` topic-form test
- [x] `learn/learn/test.mjs` passes (29/29)
- [x] Refs swept: `learn/install.sh`, `learn/stubs/SKILL.md`, `learn/stubs/AGENTS.md`,
      root `test.mjs`, `link-skills.sh` usage comment, `CONTEXT-MAP.md` (new topic
      section + house-conventions example), root `AGENTS.md` topic list,
      `docs/agents/domain.md` tree, `.pi/skills/verify/` (SKILL.md, run.sh, features)
- [x] Real links refreshed via `learn/learn/install.sh` — agents hub, claude, pi, hermes
      all readlink to `<repo>/learn/learn/stubs`; hermes AGENTS.md block re-appended fresh
      with the new path (codex absent on this machine)
