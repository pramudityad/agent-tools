# 02 — course-assessment-design into cakrawala

**What to build:** fold the CAD skill into the `cakrawala` router skill as Part 2
(assessment design), move its references/scripts/templates under `cakrawala/stubs/`,
delete the CAD context, unlink its skill from every agent.

**Status:** resolved (this commit)

- [x] `stubs/references/` (6 files), `stubs/scripts/` (2), `stubs/templates/` (2) moved
      byte-for-byte into `teach/cakrawala/stubs/` — no lesson dropped
- [x] Merged `cakrawala/stubs/SKILL.md`: description triggers on whole-sesi requests AND
      direct assessment asks; Part 1 routes, Part 2 carries the CAD shape (recon →
      outcome sentence → in-room DoD → real slot → register → RPS verification →
      multi-doc sweep), prodi mechanics, session-Tugas patterns, pitfalls, files index;
      the NOT-for list for single `rps-deck`/`rise-ops` verbs survives unchanged
- [x] `cakrawala/CONTEXT.md` cross-reference rewritten (fold + history)
- [x] Sibling refs updated: `rps-deck/stubs/SKILL.md`,
      `cakrawala/stubs/references/batch-publish-recipe.md`
- [x] `CONTEXT-MAP.md`: CAD row gone, cakrawala row states the fold, cross-context note
      rewritten
- [x] CAD context deleted (`git rm`); live grep shows only intentional history mentions
- [x] `bash unlink-skills.sh teach/course-assessment-design` — hub + pi were already
      removed directly; claude + hermes links removed by the script; `cakrawala`
      install re-run reports all four agents already-linked (target path never moved)
