# Spec — rps-deck slide prep: born-structured, one fast path, honest output

**Status:** done · 2026-12-08 · tickets: `issues/01–04`

## Problem Statement

As the pengampu, preparing one sesi's slides costs more than the slot it serves:

1. **Structure arrives at review, not at authoring.** The pedagogy shape (retrieval opener,
   I do / We do / You do, hinge question, CFU cadence, exit ticket) lives in
   `references/pedagogy-checklist.md` as a review verdict. A first draft that ignores it
   earns a rework round — the two-round rework cap exists because that loop is real.
2. **The common sesi pays the risky sesi's toll.** Six equal-weight steps run whether the
   note is clean or drifted, and the agent re-derives the same route every sesi.
3. **`check` is blind to slide-level load.** One-idea-per-slide and table-size discipline
   are review judgements with no mechanical proxy, so overloaded slides reach render.
4. **A known mechanical check sits unwired.** `checkVerbatimSubCpmk` exists and is tested,
   but `check` cannot call it — no call site hands it both the naskah and the RPS row
   (slidev-deck ticket 10's known gap).

## Solution

Four workstreams, sequenced so each lands on its own verifiable unit. Content first, CLI
foundation second, output honesty third, flow rewrite last (the flow rewrite presupposes
the verbs the foundation adds).

### 1. Lesson shape at authoring (ticket 01)

The naskah's first draft is born following `references/lesson-shape.md` — the canonical arc
(retrieval opener → link → intention → per-UNIT I do / We do / hinge / You do → exit ticket)
distilled from the same upstream skills as the pedagogy checklist, but written as an
authoring contract: what to write next, in writing order. `templates/lesson-arc.md` is the
scaffold in FORMAT grammar. The checklist stays the review pass; review becomes
confirmation, not rework.

### 2. CLI foundation (ticket 02)

- The naskah frontmatter gains `sub-cpmk:` — the one fixed place the verbatim sub-CPMK
  quote lives. `check <naskah.md> --rps <rps.md>` parses the RPS row and runs
  `checkVerbatimSubCpmk`; `sub-cpmk:` without `--rps` prints an unverified warning rather
  than passing silently. Old naskah without the key are unaffected.
- `prep <n> <rps.md>` — one command printing the session row, the prose-block line numbers,
  the real slot (resolved from `slots.json`, parity included), and that sesi's naskah state.
  The agent's first two round trips become one; `status` stays course-wide.

### 3. Output honesty (ticket 03)

`check` gains advisory lines (exit code unchanged) for mechanical load proxies — KONTEN
word count, table rows, list length per slide. Thresholds are calibrated against the
existing approved naskah corpus, not invented. One-idea-per-slide stays a judgement; the
advisory surfaces the numbers the judgement needs.

### 4. Flow rewrite (ticket 04)

`stubs/SKILL.md`'s six steps become one fast path with named gates. Straightforward sesi:
`prep` → author from the scaffold → `restamp`/`check` → `render` → the review gate. The
heavy steps run only when their risk is present: an artifact named (sanitise), a
whole-topic swap, topic/sesi-order drift, a slot refit. The review gate and manual
`approve` are unchanged — nothing in this effort moves a human gate. `cakrawala`'s Part 1
and `stubs/AGENTS.md` are synced in the same ticket so no two files describe different
flows.

## User Stories

- "Buat slide sesi N" on a clean note runs one pass and lands at the review gate without
  re-deriving the route.
- A first-draft naskah that follows the scaffold passes naskah-review's pedagogy items
  without a rework round.
- `check` catches a 100-word kitchen-sink slide before render, as advice, not as a refusal.
- `check --rps` catches a misquoted sub-CPMK the way `check` already catches a lying
  slot-minutes.

## Definition of Done

- [x] Ticket 01: scaffold + shape reference linked from the authoring step; a filled
      scaffold passes `check`; stubs content-contract test ships; frontmatter comment
      parsing fixed to match FORMAT.md (done)
- [x] Ticket 02: `check --rps` + `sub-cpmk:` wired, `prep` verb, all under test (done)
- [x] Ticket 03: advisories calibrated on real naskah, exit code unchanged (done, 87ff283)
- [x] Ticket 04: SKILL.md fast path + gates; cakrawala and AGENTS.md synced; no stale
      six-step text anywhere (done)

## Open Questions

None blocking. Thresholds for ticket 03's advisories are a calibration decision, recorded
in that ticket when measured.
