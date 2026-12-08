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

**Status:** ready-for-agent

- [ ] SKILL.md rewritten: fast path first, gates as branches, review/approve unchanged
- [ ] cakrawala SKILL.md Part 1 and stubs/AGENTS.md synced in the same change
- [ ] `grep -rn "six steps"` returns zero live hits
- [ ] The naskah-review section (cakrawala) still reads true against the new flow

## Comments

The six steps' *content* survives as the gates' bodies; what dies is equal weighting —
the common sesi paying the risky sesi's toll. CUT the prose, do not compress it: the fast
path should read as one page, with each gate a paragraph naming its trigger.
