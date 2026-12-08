# 13 — Borrow the assessment-side skills from education-agent-skills

**What to build:** The graded-artifact discipline (Part 2) verified numbers against the RPS
but had no pass for rubric-row quality, no pass for assessment validity, and no standard for
what goes in the Tugas ledger's `feedback` column. Distill the three from
`GarethManning/education-agent-skills` the way `rps-deck`'s pedagogy-checklist was distilled,
and gate the skill content with a `test.mjs` install contract.

**Status:** done (commit dfec525)

- [x] `references/rubric-quality.md` — descriptive level cells, kind-not-amount adjacent
      levels, one DoD line per criterion, the calibration note, single-point-is-formative-only
- [x] `references/assessment-validity.md` — construct-irrelevant variance,
      underrepresentation, reliability, consequential validity, RED/AMBER output shape
- [x] `references/feedback-standard.md` — task/process/self-regulation levels, feed
      up/back/forward, the banned-vagueness list, Butler score placement, a worked example cell
- [x] SKILL.md links them: Part 2 step 5 and the Assessment files list for the two passes,
      the Part 1 Nilai on-ramp for the feedback standard
- [x] `teach/cakrawala/test.mjs` content contract (every named artifact ships; the three
      disciplines stay linked from the sections that own them), run by `install.sh` before
      linking — replacing install.sh's "no test.mjs" comment with the gate it now runs
- [x] CONTEXT-MAP row updated to keep the no-CLI/no-state exception honest

## Comments

The pedagogy-checklist precedent (rps-deck, distilled 2026-09-29 from the same repo) set the
pattern: keep Cakrawala's own rulings (RPS-as-truth, the draft gate, the Anda register) in
the router, take only the generic evidence-based rules from upstream, and keep the source
line so a rule can be traced to its evidence when contested.

Deliberately left out of this ticket, from the same gap audit: `retrieve-first-gate`,
`worked-example-fading-designer` and the `*-lesson-designer` family touch naskah authoring,
which is `rps-deck`'s territory — they belong to the rps-deck slide-preparation refactor,
tracked separately.
