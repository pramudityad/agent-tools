# repo-restructure — Refactoring playbook steps

Source: pstack poteto-mode `playbooks/refactoring.md`. Task: regroup the 9 flat tool dirs
under topic folders (teach/, engineer/, career/) per the vault's Spaces model; orch stays at
root as system layer; add archive/ and lab/ lifecycle folders.

1. [x] Pin the behavior contract. `skip: new harness` — each tool ships its own test.mjs and
   the linker ships root test.mjs; running all green before and after the move is the pin.
2. [x] Name the structure per model-the-domain — topic folders mirror the vault's 03-Spaces
   domains; lifecycle folders (archive/, lab/) encode tool state instead of prose.
3. [x] Target shape approved by user — proposal round, two questions answered
   (3 topics + orch at root; one teach/ topic; archive/ + lab/ added).
4. [ ] Subtract before you add — stale work-machine paths (orch/recipes/deck-build.json,
   graphify old-vault refs) fixed or filed while the move happens. No new abstraction.
5. [ ] Move in small behavior-preserving steps, pin green each step — units 1-6 below.
   `skip: subagent for mechanical edits` — grep already enumerated every affected path
   (7 spots); the edit set is small and verified per unit in-thread.
6. [ ] Prove behavior unchanged on the real artifact — installers re-run against a scratch
   HOME; verify skill drives the moved CLIs end to end.
7. [ ] Confirm reader-load delta — CONTEXT-MAP gains topic grouping; lifecycle folders make
   tool status visible at a glance.
8. [ ] Small ordered commits, one per unit.

## Units

- [ ] U1 git mv tools into teach/, engineer/, career/; all 9 tool suites green
- [ ] U2 link-skills.sh accepts topic/tool; root test.mjs green
- [ ] U3 per-tool install.sh REPO_ROOT ../.. + prefixed linker arg; one installer proven in scratch HOME
- [ ] U4 fix path references: orch/recipes/deck-build.json, .pi/skills/verify/SKILL.md, docs/agents/domain.md; file graphify ticket
- [ ] U5 rewrite CONTEXT-MAP.md + AGENTS.md; archive/ + lab/ README contracts; vault path fix
- [ ] U6 re-run installers (refresh symlinks); verify skill end to end; commits per unit
