---
name: rps-deck
description: >
  MUST USE when the user wants slides, a deck, a naskah or materi built for a university
  session that has an RPS contract — the pipeline that reads the RPS row, refits the plan
  to the real slot, sanitises what the session projects, authors a reviewable naskah, and
  builds separate instructor and student decks. Triggered by phrases such as buat slide
  sesi N, bikin deck untuk sesi, naskah pengampu, materi mahasiswa, or a request to prepare
  teaching material from a Week NN session note. Also use to re-render after editing a
  naskah, to approve one, to sanitise an artifact a session projects, or to build the
  standalone lecturer-introduction deck (`00 Intro Dosen`).
  NOT for: writing the RPS itself, grading, or lesson design from scratch — this builds from
  an existing session note plus an approved RPS contract.
---

# rps-deck

Toolkit at `~/.agent-tools/teach/rps-deck/`. Read its `CONTEXT.md` before using the vocabulary —
**RPS contract**, **slot**, **cut ledger**, **naskah**, **materi**, **DUR**, **residual
scan** — and respect the ADRs in `docs/adr/`.

`node ~/.agent-tools/teach/rps-deck/deck.mjs --help` lists the commands.

**Read the course's own `CONTEXT.md` first** (e.g. `02-Projects/Cakrawala/CONTEXT.md`). The
toolkit is course-agnostic on purpose; per-course facts — real slot lengths, how weeks map
to sessions, the sanitisation names in use — live there, not here.

**Not a deck?** Course-level graded artifacts — UTS/UAS briefs, DoD checklists, rubrics, the
RISE Tugas text — are a different class of work; see the `cakrawala` skill's assessment-design part (Part 2).

## Which artifact "the deck" means

Three different files get called "the deck". Only one is what "slides" or "pdf" means:
`Sesi NN - Naskah.md` (source, hand-authored), `Sesi NN - Materi.md` (student handout, from
`render`), and the **reveal.js Deck** that `build` emits (ADR 0010): **`<course> - Sesi NN - Slides.html`**,
the instructor deck, self-contained and offline; and **`- Slides - Student.pdf`**, no notes, `KONTEN-MAHASISWA`
where written. The naskah is the instructor's record, so there is no instructor PDF.
`build` refuses unless the naskah is approved with no open FLAG, so a Slides file existing means
the naskah was released. A naskah edit after `build` stales the Deck; re-run `build`. How `build`
drives reveal.js (workspace, install, Chromium for the PDFs): `references/reveal.md`. Distinguishing what belongs in a student zip vs. an
internal instructor file: `references/artifact-classification.md`.

## The flow: one fast path, four gates

The straightforward sesi runs one pass, top to bottom. Four gates interrupt it, and each runs
only when its trigger is present. A gate that is not triggered is skipped, and the skip is not
logged as a decision.

**Fast path** (the common sesi, clean note, no artifact, slot already matches)

1. `deck.mjs prep <n> <rps.md> [course-dir]` — the row, the real slot, the sesi state, in one
   command. Read the three prose blocks it lists yourself.
2. Reconcile the session note against the row. Record conflicts and rulings as prose in the
   naskah; the RPS wins by default (gate A below if it cannot).
3. Author `Sesi NN - Naskah.md` from `templates/lesson-arc.md`, following
   `references/lesson-shape.md`. Write in the character and register of `~/.agent-tools/teach/cakrawala/stubs/SOUL.md`; read it in full first. Give every slide a `**DUR**`; quote the sub-CPMK in the
   `sub-cpmk:` key.
4. `deck.mjs restamp "Sesi NN - Naskah.md"`, then
   `deck.mjs check "Sesi NN - Naskah.md" --rps <rps.md>`. Σ DUR must equal the slot; `check`
   must pass. Read the load advisories — they are numbers for the one-idea judgement, never a
   block.
5. Humanise the prose (`references/humanize-naskah.md`), then `deck.mjs render`. Hand the user
   **both** files. Stop here: this is the review gate.
6. Only after the user says to proceed: `deck.mjs approve`, then `deck.mjs build`. `build` asks the
   deck language (en, id or bilingual; pass `--lang` outside a terminal). For id or bilingual, run
   `deck.mjs translate` first and fill its file (ADR 0011). Publish the **materi** only.

Authoring aids used in step 3, when the sesi needs them: `references/pedagogy-checklist.md`
(review pass), `references/lab-example-pattern.md` (HOLD labs), `references/parser-gotchas.md`
(check failures). The naskah-review pass in cakrawala runs after step 4 and before step 6.

**Gate A — the note disagrees with the contract.** A conflict the RPS cannot absorb: an
instruction impossible in the real slot, or a silent fact a slide needs. Write the workable
version, append the deviation to `<course>/RPS Defects.md`, and ask when the RPS is silent. The
reverse gap (the RPS mandates materi the note omits) goes in the register with the next
session named as its landing spot.

**Gate B — a whole-topic swap.** The note teaches something the row does not mandate for this
sesi. Blocking: log it and get an explicit reorder-vs-revise ruling before any authoring.

**Gate C — an artifact the session projects.** Sanitise before the deck sees it. Read the
artifact in full (`SANITISE.md`), propose a rename map, choose the sections, then
`deck.mjs sanitise <src> <map.json> <dst> --section "…"` and `deck.mjs scan`. The scan must be
clean. One map per artifact. Renaming does not hide structure; the disclosure call stays with
the user. Mechanics: `references/sanitise-mechanics.md`.

**Gate D — the slot or the time budget does not fit.** `restamp` fails, or `check` reports a
slot mismatch, or the refit needs cuts. Refit with the cut ledger: take minutes from lab or
gallery time before touching the break, and name where each dropped segment went. The
`slot-minutes` value comes from `slots.json`, never from the note.

Do not skip the review gate (fast path step 5) or manual approval (step 6) for any gate.
Approval is always the lecturer's act; `build` refuses on an open FLAG or a stale approval hash
(ADR 0007).

## Checking course state

```sh
deck.mjs status "<course-dir>"
```

Read-only, exits 0 always. One row per sesi number found in the directory (from any
`Sesi NN - <topic>.md` file, keyed by that number — no guessing which pertemuan it maps to):
naskah `missing | draft | approved | stale` (stale reuses the same approval-hash check as
`build`), whether Slides and Materi were built. A final line names the lowest-numbered sesi
with no approved naskah, so you know what to author next without reading the whole table.

Run this before starting the fast path on an unfamiliar course, and again after
`approve`/`build` to confirm the state changed.

## Intro deck (`00 Intro Dosen`) — separate artifact

A standalone lecturer-introduction deck is its own artifact, hand-built from scratch outside
the fast path above, and is not a `Sesi NN` deck — no RPS row governs it. Content shape,
where its facts come from, and the print recipe: `references/intro-deck.md`.

## Field-tested course lessons (Cakrawala)

Concrete, previously-hit pitfalls worth reading before repeating them, one topic per file:

- Slot refits: `bi-sesi02-dual-artifact-105min-refit.md`, `bi-sesi04-diagnostic-queries-and-batch-note.md`,
  `bi-sesi05-105min-and-visual-deck-pitfalls.md`, `sdlc-double-sesi-180min.md`,
  `sdlc-sesi04-genap-slot-and-claims-register.md`, `wad-sesi01-120min-pitfalls.md`,
  `wad-sesi02-missing-week.md`, `wad-sesi05-vue-and-visual-deck.md`.
- Multi-course/multi-sesi fan-out: `parallel-3-course-sesi03.md`.
- Vault-wide renumbering history: `cakrawala-week-to-sesi-rename-2026-09-15.md`.
- Kontrak Kuliah (the per-course syllabus-style contract document, not the RPS):
  `kontrak-kuliah-template.md`, `kontrak-kuliah-value-edit.md`.
- Bichronous/mostly-async delivery and the discipline clauses that come with it:
  `online-bichronous-90pct.md`, `tata-tertib-per-course.md`.
- The berita acara §7 table `rise-ops` reads verbatim: `naskah-section7-and-rise-records.md`.
- A star-schema lab producing a paste-ready DBML diagram: `star-schema-dbdiagram.md`.

## Images in slides

A diagram embedded via `![alt](file.png)` in KONTEN is supported, but reveal's core CSS sets
section `img` to `position: absolute; width/height: 100%` — the image escapes the slide flow,
covers the other content, and stretches with `object-fit: fill`. Fix this ONLY in
`theme/cakrawala.css` (the rule pins images back to the flow: `position: static`,
`object-fit: contain`, `max-height` cap) — never patch the generated `Slides.html`, which the
next `build` overwrites. After any image-bearing build, validate the render PROGRAMMATICALLY,
not by eye alone: load the HTML in the reveal workspace's Chromium and measure the img element
(`getBoundingClientRect` vs `naturalWidth/Height` for aspect, computed `object-fit`/`position`,
and rect-vs-table overlap on the same slide). This is also the QA path when the vision
service is unavailable — layout truth is in the DOM, not in a screenshot.

## Standing rules

- Slide text is English. Titles, UNIT, KONTEN and KONTEN-MAHASISWA are checked, and `check` and `build`
  refuse Indonesian there. Speaker notes stay in Indonesian. Translate at authoring (ADR 0010).
- Generated `Slides.*` and `Materi.md` are gitignored; the naskah, sanitised artifacts, maps and
  the defect register are committed.
- Never put a number on a slide that nobody has measured.
- A `Sesi NN - Research.md` may exist and is useful when a session has no week note. Nothing
  generates or validates it — see ADR 0005 for why.

## Slot truth (ADR 0008)

`check` now also refuses a naskah whose `slot-start`/`slot-minutes` disagree with the real
slot table in `slots.json` (keyed by the naskah's `course` frontmatter). A course absent
from that table fails outright — "ask the lecturer for the real slot" — rather than passing
unchecked. SDLC has two starts per night (odd sesi 18:30, even sesi 20:00, both 90 min),
picked by the naskah's `session` field parity; a naskah with no numeric `session` field
fails asking for one instead of guessing. This is in addition to, not instead of, the
existing Σ DUR = slot-minutes check — this one validates that slot-minutes itself is real.

## Verbatim sub-CPMK (ticket 10)

`check <naskah.md> --rps <rps.md>` compares the naskah's `sub-cpmk:` frontmatter — the one
fixed place a quote lives — against the RPS row's `subCpmk` text, whitespace-normalised
(collapsed and trimmed, so extra internal spaces still match). Punctuation is not
normalised, so a dropped trailing period is a real mismatch, not a false positive.
`sub-cpmk:` set without `--rps` prints a not-verified warning and still passes; a naskah
without the key is unaffected. `prep <n> <rps.md>` prints the row's sub-cpmk line to copy
from.
