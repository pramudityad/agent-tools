# 02 — CLI foundation: `check --rps` and `prep`

**What to build:** The two CLI additions the flow rewrite (ticket 04) presupposes.

1. **`sub-cpmk:` frontmatter key + `check --rps <rps.md>`.** The key is the one fixed place
   the naskah's verbatim sub-CPMK quote lives — free prose, worded differently per course,
   was why nothing could grep it. `check` with `--rps` parses the RPS row for the naskah's
   session and runs the existing, already-tested `checkVerbatimSubCpmk`. `sub-cpmk:` set
   without `--rps` prints a warning ("set but not verified") and still exits 0. A naskah
   without the key is unaffected — old naskah keep passing. `sub-cpmk:` with `--rps` whose
   row cannot be found fails, naming the session looked up.
2. **`prep <n> <rps.md>`.** One command printing what the agent's first two round trips
   gather today: the session row and rubric, the prose-block line numbers (what `session`
   prints), the real slot resolved through `slots.json` (SDLC parity included), and that
   sesi's naskah state (`missing | draft | approved | stale`, Slides/Materi built or not).
   `status` stays course-wide and unchanged.

**Blocked by:** none (independent of ticket 01).

**Status:** ready-for-agent

- [ ] `sub-cpmk:` documented in `FORMAT.md` frontmatter grammar
- [ ] `check --rps` fails a mismatched quote, passes a whitespace-wrapped identical quote,
      warns when `sub-cpmk:` is set without `--rps`, ignores naskah without the key
- [ ] `prep` prints row + slot + state in one invocation; SDLC even/odd resolution tested
- [ ] `SKILL.md` step 1 retires its "run `session` then read the three prose blocks"
      phrasing in favor of `prep` once ticket 04 rewrites the flow (wiring now, prose then)
- [ ] All under test.mjs fixtures; no network, no dependencies

## Comments

`checkVerbatimSubCpmk` is already exported and tested (slidev-deck ticket 10 built it and
left it unwired precisely because no call site had both paths). This ticket builds that
call site.
