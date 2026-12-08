# 01 — Lesson shape at authoring

**What to build:** The pedagogy shape becomes an authoring contract, not only a review
verdict. `stubs/references/lesson-shape.md` gives the canonical arc in writing order
(opener → link → intention → per-UNIT I do / We do / hinge / You do → exit ticket, with CFU
cadence and the cut order). `stubs/templates/lesson-arc.md` is the scaffold in FORMAT
grammar. `SKILL.md`'s authoring step points at both; the pedagogy checklist stays the
review pass. Two stale `VEIL` mentions in the checklist (retired with ADR 0009's marker
removal) are repaired so the review pass and the grammar agree.

**Blocked by:** none.

**Status:** done (commit 4373742)

- [x] `references/lesson-shape.md` — the arc in writing order, mapped to FORMAT grammar
      fields, with the tight-slot cut order and the Sesi 1 variant
- [x] `templates/lesson-arc.md` — copy-and-fill scaffold; every slide carries VISUAL,
      KONTEN, NOTES; DURs are placeholders until the refit
- [x] `SKILL.md` step 4 links the shape as the authoring contract, the checklist as review
- [x] Checklist's two `VEIL` mentions replaced with current grammar (HOLD slide; collect
      answers before advancing to the reveal)
- [x] test.mjs: a stubs content contract (every path SKILL.md names ships; the shape stays
      linked) and a filled-scaffold proof — the arc's shape and FORMAT's grammar agree
      well enough that a filled scaffold passes `check`
- [x] `parseFrontmatter` now strips the documented trailing ` # …` comments (quoted or
      bare) — FORMAT.md always showed them, but the parser kept them, so `105 # note`
      parsed as a string and `"18:15" # note` never unwrapped. Found by the scaffold test;
      the scaffold uses the documented grammar instead of working around it

## Comments

Distilled from the same `GarethManning/education-agent-skills` skills as the pedagogy
checklist (`lesson-opening-designer`, `worked-example-fading-designer`,
`hinge-question-designer`, `checking-for-understanding-protocol-designer`,
`formative-assessment-technique-selector`), reshaped from verdicts into writing order.
Evidence citations stay in the checklist; the shape references them rather than repeating
them.
