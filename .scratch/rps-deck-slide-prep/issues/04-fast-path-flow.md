# 04 — Fast path flow rewrite

**What to build:** `stubs/SKILL.md`'s six equal-weight steps become one fast path with
named gates. Straightforward sesi: `prep` → author from `templates/lesson-arc.md` →
`restamp`/`check` → `render` → the review gate → manual `approve` → `build`. The heavy
steps run only when their risk is present:

- an artifact the session projects → the sanitise step runs (unchanged)
- a whole-topic swap → blocking ruling, as today
- topic/sesi-order drift or assessment-number disagreement → full reconcile
- Σ plan vs real slot mismatch → the slot refit with the cut ledger

The review gate (user reads naskah + materi) and manual `approve` are untouched — nothing
in this effort moves a human gate. Synced in the same ticket so no two files describe
different flows: `cakrawala`'s Part 1 prep section (it names rps-deck's steps),
`stubs/AGENTS.md` (its six-step summary), and any other file naming the six steps
(`grep -rn "six steps"` until zero hits outside the archive).

**Blocked by:** 01 (the scaffold the fast path authors from), 02 (`prep`, `check --rps`).

**Status:** done

- [x] SKILL.md rewritten: fast path first, four gates (A contract conflict, B whole-topic swap, C artifact sanitise, D slot refit), review and approve unchanged
- [x] cakrawala SKILL.md Part 1 and stubs/AGENTS.md synced in the same change; intro-deck and section7 wording updated too
- [x] `grep -rn "six steps"` returns zero live hits (the excalidraw "six-step work order" is an unrelated diagram's own, left alone); a test pins the absence
- [x] The naskah-review section now names `check --rps` as its prerequisite

## Comments

The six steps' *content* survives as the gates' bodies; what dies is equal weighting —
the common sesi paying the risky sesi's toll. CUT the prose, do not compress it: the fast
path should read as one page, with each gate a paragraph naming its trigger.

## Comments

The fast path is the six steps' order with the verbs collapsed: `prep` replaces the
separate session read, `restamp`+`check --rps` the clock and quote checks, render is the review
gate. The four gates are the old steps' risky branches, each with its trigger named, so a clean
sesi never reads a sanitise step it does not need.
