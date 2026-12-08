# 0010 — reveal.js renders the deck; slide text is English

**Status:** accepted · 2026-12-08; translation clauses superseded by ADR 0011

**Supersedes:** ADR 0009's renderer clauses: Slidev as the renderer, KONTEN as Slidev markdown,
the `Slides.md` source, and the `Slides.pdf` / `Slides.pptx` pair. ADR 0009's pinned-workspace
clause and ADR 0007's single approval gate stand unchanged.

## Context

Slidev needed its own dev-server runtime and Chromium to export, and its PPTX export was a
convenience nobody used: RISE takes the PDF. The lecturer presents the deck from a laptop, so
the presented file has to work offline, with no build step and no network.

Slide text reached the screen in whatever language the naskah was written in. The course
naskah is Indonesian, but the slides are English. A rule that lives in prose ("write the slides
in English") is the kind of rule that gets missed, so the rule has to be enforced by the tool.

## Decision

**reveal.js is the only deck renderer.** `build` keeps its gate (no open FLAG, a fresh approval
hash) and then writes two files:

1. `<course> - Sesi NN - Slides.html`, the instructor deck. One self-contained file: reveal.js,
   the Cakrawala theme and the notes plugin are inlined. Speaker notes sit in `<aside class="notes">`.
   It works offline.
2. `<course> - Sesi NN - Slides - Student.pdf`: `KONTEN-MAHASISWA` where the naskah writes it,
   `KONTEN` otherwise. No notes.

The student PDF is a static print page set printed by the pinned Chromium, not reveal's own print mode.
No instructor PDF is written: the naskah is the instructor's record. The HTML is written last. A failed PDF therefore
leaves no HTML behind that looks finished.

**Slide text is English, and translation happens at authoring.** `check` and `build` refuse a
naskah whose title, UNIT, KONTEN or KONTEN-MAHASISWA contains Indonesian function words
(`yang`, `dan`, `saya`, `kerjakan`, …). The error names the slide and the words, and points at
this ADR. Speaker notes are exempt, because the lecturer speaks them in Indonesian.

Rejected alternatives:

- **Translate at build.** It needs a translator and a network, and its output can change
  between runs. A second, machine-written copy of the slides would then drift from the naskah,
  which is the failure ADR 0001 exists to prevent.
- **Translate in a separate file.** It is a second source of truth for the same content.

## Consequences

- The check is a word list, so it is a heuristic. It catches Indonesian that uses a listed
  word. It misses Indonesian built only from proper nouns or technical terms, and it does not
  judge the quality of the English. The list lives in `deck.mjs` and grows when a miss is found.
- `render` (Materi) runs the same validation, so the student handout is English too.
- Sesi 13's naskah needed ten slide titles and two KONTEN blocks translated to pass. The lesson-arc
  template was translated the same way. Sesi 01–14 are delivered and are not migrated; the
  check applies to any naskah the next time it is built or rendered.
- PPTX is no longer produced. The editable deck is the naskah, which regenerates everything.
- The workspace is `reveal/` (reveal.js, marked, Chromium) and is pinned. See `stubs/references/reveal.md`.
