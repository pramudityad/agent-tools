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

**Status:** done (commit 6affd31)

- [x] `sub-cpmk:` documented in `FORMAT.md` frontmatter grammar
- [x] `check --rps` fails a paraphrased quote, passes one that differs only in whitespace,
      warns when `sub-cpmk:` is set without `--rps`, ignores naskah without the key
- [x] `prep` prints row + real slot + that sesi's state in one invocation; SDLC even/odd
      resolution tested
- [x] SKILL.md wiring: step 1 leads with `prep`, step 4 checks with `--rps`, and the old
      "built, not yet wired" ticket-10 section now describes the wired state
- [x] All under test.mjs fixtures; no network, no dependencies

## Comments

The quote lives in frontmatter, which is line-based — so the "line-wrapped quote still
matches" case is unreachable from the key and the test pins the reachable claim instead:
extra internal spaces match, punctuation does not.

Two small truths the tests forced out:

- `courseStatus` keys sesi numbers as strings (`'02'`), so `prep`'s state lookup compares
  `Number(r.n) === n` — a `===` on the raw value silently reports "no Sesi 2 files" for
  any course dir whose files carry zero-padded sesi numbers.
- `check --rps` guards for a non-numeric `session` frontmatter with its own error rather
  than letting `parseRps` report "sesi undefined not found".
