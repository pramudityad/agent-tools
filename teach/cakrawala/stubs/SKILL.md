---
name: cakrawala
description: >
  Use for a whole-sesi or "what's next" request — "siapkan sesi berikutnya", "sesi 08 BI
  dari awal sampai tutup", "apa yang belum beres", "tutup sesi kemarin BI" — and for
  designing a graded artifact: UTS/UAS briefs, DoD checklists, rubrics, the prodi naskah
  soal, or the RISE Tugas text students read. Routes the request across the sesi flow
  (prep, run, close) and its on-ramps (susulan Tugas, batch publish, UTS/UAS). NOT for a
  single `rps-deck` or `rise-ops` verb — "buat slide sesi 8", "brief kelas besok", "isi
  absen sesi 3" — those load that tool's own skill directly; this one would only get in
  the way.
---

# cakrawala

A router, not a tool: no CLI, no state of its own — with one owned discipline. Read
`~/.agent-tools/teach/cakrawala/CONTEXT.md` first for **sesi flow** and **on-ramp**, and the
vault's `02-Projects/Cakrawala/CONTEXT.md` for course-level vocabulary (**Sesi**, **Sesi NN
note**, **Slot**) before routing anything. Part 1 below routes; Part 2 is the graded-artifact
design discipline (UTS/UAS, Tugas, rubrics) this context owns — folded in from the former
`course-assessment-design` sibling.

## Part 1 — the sesi flow: prep → run → close

One sesi travels prep → run → close. Each step names the sibling tool's verb; read that
tool's own skill for how to use it — this section only says which one and in what order.

**Prep**
1. `rps-deck status <course-dir>` — see the course's real state before touching anything:
   which sesi has no naskah, which naskah is `draft`/`stale`, which sesi is missing Slides
   or Materi. Then `rps-deck prep <n> <rps.md> <course-dir>` for the one sesi: row, real
   slot, state.
2. Author or edit the naskah on `rps-deck`'s fast path (prep → author from the lesson-arc
   scaffold → `restamp`/`check --rps` → render for review), taking its gates only when they
   trigger: the note contradicts the RPS, a whole-topic swap, an artifact to sanitise, or a
   slot that does not fit.
3. naskah-review — a checker prompt over the naskah before approval (topic/sesi-order
   drift, pedagogy for the slot, assessment numbers, sanitisation). RED blocks approval.
4. `rps-deck approve` — the lecturer's manual act; no agent approves its own naskah.
5. `rps-deck build` — build the deck once approved (`--final` is a harmless no-op).

**Run**
1. `rise-ops brief <course>` — pre-class briefing: Zoom link, taught slot, roster, at-risk
   list, artefak due.
2. `rise-ops attendance zoom|set <course> <sesi> …` — mark attendance from a roll source.

**Close**
1. `rise-ops acara <course> <sesi> --end` — berita acara (rencana + realisasi), then close
   the sesi.
2. `rise-ops material <course> <sesi> "…Slides.pdf"` — publish the approved deck's Materi.
3. `rise-ops register <course>` — regenerate the attendance register.

## On-ramps

A situation that starts outside the sesi flow and merges onto it.

- **Susulan Tugas** — a team misses the in-session artifact; create a catch-up
  `Sesi NN - Tugas.md` with an H+7 deadline instead of reopening the sesi. See
  `references/sesi05-h7-susulan-tugas.md` for the canonical example.
- **Batch publish** — "upload materi 1-5", "upload tugas 1-2": read what RISE already
  carries before uploading anything, so a re-run does not add a duplicate row. See
  `references/batch-publish-runbook.md`.
- **UTS/UAS** — the graded artifact itself (brief, DoD, rubric, prodi naskah soal, Tugas
text) is designed in **Part 2** of this same skill, below. Publishing what it produces to
RISE goes through `rise-ops tugas publish` / `material`.
- **Nilai / grading** — "grade tugas", "rekap nilai", "nilai UTS/UAS", drafting the ledger or
  running the final recap: read the **Grading flow** section of
  `~/.agent-tools/teach/rise-ops/stubs/SKILL.md` (fetch → draft ledger → lecturer approves → post
  → `rise-ops recap`, ADR 0007). What belongs in the ledger's `feedback` column is pinned in
  `references/feedback-standard.md` (this skill's folder). RISE is the score of record; the SEVIMA
  entry is typed by hand; nilai akhir itself stays out of scope (see Out of scope below).

## Out of scope

This router — and every tool it routes to — never writes nilai akhir. That record lives in
SEVIMA SIAKAD, a separate system this harness deliberately does not touch (`rise-ops` ADR
0001). `rise-ops tugas grade` is the one score this harness does write, and it is a
RISE-native task score, not nilai akhir — do not conflate the two.

## Real slot

Do not restate slot numbers here; they drift. The course's real slot lives at
`~/.agent-tools/teach/rps-deck/CONTEXT.md` — read it, not this file, for BI/WAD/SDLC's actual
start times and minutes.

## naskah-review (before approve)

A checker prompt, not a formality: **not finding problems is your failure.** If you run
this section and come back with nothing, you did not look hard enough — hunt actively for
each of the four things below, do not passively skim the naskah once and call it clean.

This is the judgement pass. It runs *after* `rps-deck check --rps <rps.md>` (slot truth,
verbatim sub-CPMK, DUR-sum-equals-slot) — never instead of it. `check` is
mechanical and catches what a string comparison can catch; naskah-review exists for
everything a mechanical check cannot see. Run `check` first; only run this against a
naskah that already passes it.

For the naskah under review, check:

- **Topic vs sesi-order drift** — does the naskah's `topic` frontmatter match its RPS
  contract row for that `session` number? For WAD specifically (known drift since Sesi 3),
  does the pertemuan / session-note title actually agree with what the naskah claims to
  teach, or has the sesi numbering and the calendar week drifted apart?
- **Pedagogy for the slot** — does the lesson shape actually fit the real slot from
  `rps-deck/slots.json`, not just sum to it? A 105-minute slot cannot hold, say, a
  45-minute uninterrupted lecture block plus a 60-minute lab with no break — DUR summing
  to the right total does not mean the *shape* is teachable. Read §6/§7 (or their
  equivalent) and ask: is there a break, is any single block longer than the room can sit
  through, does the interaction pattern actually change often enough for a Kelas
  Profesional coming straight from work?
- **Assessment numbers vs the approved RPS** — do the weights/rubric numbers quoted in the
  naskah (UAS/UTS/Tugas/Kehadiran split, CPMK weight, rubric scale) match the *approved*
  RPS contract, not a draft, a proposed revision, or an old revision sitting next to it in
  the course folder? A course directory often holds more than one RPS-shaped file; confirm
  which one is actually approved before trusting its numbers.
- **Sanitisation calls `scan` can't see** — judgement-level renames or references that
  `rps-deck scan`'s residual scan wouldn't catch mechanically, because they're not a
  literal string in the rename map: a real client or product named in a way that doesn't
  match any mapped term (a nickname, a plural, a translated form), a detail specific enough
  to re-identify the source even with names swapped, or a reference to an internal system
  by its function rather than its name.
- **Teaching craft** — does the lesson *teach*, not just fit the slot? Run the RED/AMBER
  list in `~/.claude/skills/rps-deck/references/pedagogy-checklist.md`: retrieval opener,
  I do / We do before each lab, a hinge question with a decision rule, CFU cadence and an
  exit ticket, one idea per slide. Fix by reshaping existing DUR minutes, never by adding
  slides past the mandate.
- **Voice** — written in the character and register of `SOUL.md` (this skill's folder): **Anda**,
  never *kamu*/*kalian*; no invented numbers; no lines crossed. A *kamu* is AMBER.
- **AI-prose tells** — the naskah should have had the `humanizer` pass
  (`~/.claude/skills/rps-deck/references/humanize-naskah.md`). Skim NOTES/LEAD for not-X-but-Y, one-line
  closers, forced triads and dash-everywhere; report as AMBER, never RED.

**Output shape** — two lists, nothing softer:

- **RED** — blocks `approve`. Anything in the checks above that is actually wrong,
  not just debatable.
- **AMBER** — advisory. Worth the lecturer's attention, does not block.

**Rework cap** — at most two rework rounds. If a naskah is still RED after two rounds of
fixes, stop and hand it back to the lecturer rather than iterating a third time.

**Approval stays manual.** `rps-deck approve` is always run by the lecturer, never by the
agent that ran this review — no agent approves its own naskah, and no agent approves
another agent's either.

## Part 2 — assessment design (UTS/UAS/Tugas)

**Use when** a Cakrawala course needs a graded artifact designed or revised: UTS/UAS
briefs, DoD checklists, rubrics, the student-facing naskah soal a course submits to its
prodi for approval, the RISE Tugas text students read, or a generation-and-defence
assessment (build in a slot, defend live).

**Not for:** building decks/naskah/materi (→ `rps-deck`), writing the RPS itself, grading,
or publishing to the RISE portal (→ `rise-ops`).

### The shape, in order

0. **Recon before writing a line.** The course folder holds 3–5 planning docs that
   contradict each other; the newest by mtime usually wins, but read it end to end and
   report the doc map (which is authoritative, what numbers disagree) rather than silently
   picking one.
1. **Pin one outcome sentence** — what "done" means for the student, as a change in the
   world. Every deliverable, DoD line, and rubric row must trace back to it; cut what
   doesn't.
2. **DoD must be checkable in the room in under a minute** — something the instructor does
   live (re-run and diff, force a test to fail, read a definition aloud), not a written
   claim. A design-only assessment (no build, no run) needs a design-only variant of this
   check.
3. **Fit the real slot**, not the session note's fiction — see the course's own
   `CONTEXT.md` for the real minutes. Cut the assessment shape before cutting the
   deadline; add a signed in-room scope cut when time is the real risk.
4. **Author in the register the user dictates** — one item at a time, fully, with
   placeholders for the rest; draft under `(Draft)` and stop at the review gate; Indonesian
   official register for student-facing text; anchor each item to the sessions that taught
   it.
5. **Verify every number against the approved RPS row**, clause by clause, as a table in
   the draft (`yang dipakai draft` / `bunyi RPS` / status) — weight, format, CPMK range,
   in-session rule, tooling rule, scope cut. A session note that disagrees with the RPS is
   itself a defect; name the correction, never quietly follow the note. Numbers right is
   not validity: then run `references/assessment-validity.md` over the whole artifact and
   `references/rubric-quality.md` over its rubric rows, before the brief leaves the draft gate.
6. **One ruling is a multi-document edit.** The brief, the session note, the mapping doc,
   the boilerplate, and `RPS Defects.md` all repeat the same numbers — sweep all of them
   the same session, then `grep -rn` for retired words until there are zero hits.

Prodi approval (a pasted exam sheet) is a trigger, not an endpoint — it becomes a vault
file verbatim, and the same-session sweep (stamp `status: final`, lock the weight, rewrite
the session note, sync Course Overview, queue the publish runbook) follows immediately.
Full worked mechanics, four courses' worth of rulings, and the publish-day API calls:
`references/prodi-uts-submission.md` and `references/cakrawala-uts-publish-runbook.md`.

Session-level Tugas (not a mini-UTS — a guided menu of named failures, one
perform-and-capture item, shipped with a reference zip or repo, never an open question):
`references/session-tugas-patterns.md`.

### Assessment pitfalls worth reading before you start

Rubric drift, a promised-but-unbuilt dataset, a "build week" that didn't happen as
planned, a brief that outlives a scaffolding decision the user just declined, group state
drifting between documents and the live RISE portal, a regroup proposal computed before
anyone asked for one — all logged with the ruling that fixed them in the dated references
below. Read the reference for the course/topic closest to your task before re-deriving any
of this from scratch.

### Assessment files

- `references/rubric-quality.md` — the rubric pass: descriptive level cells, adjacent levels
  differing in kind, one DoD line per criterion, the calibration note.
- `references/assessment-validity.md` — the validity pass over a whole brief:
  construct-irrelevant variance, underrepresentation, reliability, what the assessment makes
  teams do.
- `references/prodi-uts-submission.md` — the prodi UTS submission: announcement mechanics,
  the prodi ↔ course ↔ slot map, and what each draft's internal-notes block carries.
- `references/cakrawala-uts-publish-runbook.md` — the publish-day runbook after ACC prodi:
  template rendering, RISE publish order, verification GETs.
- `references/cakrawala-bi-uts-decision-poc.md` — worked example: BI's "Decision POC" UTS,
  the topic × team data slices, and the Sesi 01–07 → POC mapping.
- `references/cakrawala-bi-uts-design-checkpoint-2026-09-19.md` — the design-only ruling:
  DoD changes, design items, the signature-block timing, seed inventory, defects.
- `references/indonesian-public-dataset-sourcing.md` — which Indonesian public-data sources
  actually answer to a script, and the freeze-as-committed-CSV pattern.
- `references/session-tugas-patterns.md` — how to author a per-sesi Tugas students can
  actually answer, and how to reconstruct one retrospectively from submissions.
- `templates/assessment-brief.md` — brief skeleton (outcome, timeline, items, DoD, rubric).
- `templates/prd-student-template.md` — copy-paste-ready student PRD template.
- `scripts/probe-dataset-sources.py` — re-runnable dataset-source probe; run before naming
  a dataset in a brief.
- `scripts/dump-dom.sh` — dump a local HTML file's DOM after scripts run, to verify an
  interactive teaching artifact before publishing it.
