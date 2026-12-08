# 0011 — The naskah is English; `build` asks the deck language

**Status:** accepted · 2026-12-08

**Supersedes:** ADR 0010's clause that rejects translation: "Translate at build" and "Translate in a
separate file". ADR 0010 stays in force for the English-only check on the naskah.

## Context

The naskah is authored in English. The lecturer also needs the deck in Indonesian, or in both
languages side by side, and the choice is made when the deck is built, not when the naskah is written.
ADR 0010 rejected translation at build time because a translator's output can change between runs and
the approved text must be the text that reaches the room.

## Decision

**The naskah is the English record.** `check`, `render`, `approve` and `build` keep refusing
Indonesian in titles, UNIT, KONTEN and KONTEN-MAHASISWA. Speaker notes stay in Indonesian.

**`build` asks which deck language to emit:** `en`, `id` or `bilingual`.

- On a terminal, `build` prompts, and Enter takes `en`.
- Anywhere else (a pipe, CI, a script), `--lang en|id|bilingual` is required. Without it, `build`
  refuses and writes nothing.

**`id` and `bilingual` read a reviewed translation file**, `<naskah stem>.id.json`, beside the naskah.
`translate <naskah.md> id` writes the skeleton: one entry per slide, each text field empty, and each
entry carrying the SHA-256 of that slide's English text. The lecturer (or an agent) fills the fields.
`build` refuses unless every required field is filled, and refuses any slide whose English has changed
since its translation was written. The stale check is what keeps the approved text honest: a changed
slide cannot ship an old translation.

- `bilingual` shows the English text and the Indonesian text on each slide. It uses the same
  translation file as `id`.
- Output files: `en` writes `<label> - Slides.html` and `- Student.pdf`, as before. `id` and `bilingual`
  add the language to the name: `<label> - Slides - id.html`, `- Slides - bilingual.html`, and their
  `- Student.pdf` twins. An English deck and an Indonesian deck from the same naskah never overwrite each other.
- The deck's `<html lang>` follows the deck language. `bilingual` is declared `en`, with the Indonesian
  block marked `lang="id"`.

Rejected: translating at build with a model or a network call. The output would vary between runs, and
an unreviewed translation would reach the room. The lecturer reviews each translation file, and the
hash pins it to the English it was reviewed against.

## Consequences

- Translation is manual work until a translator is added. ADR 0010's worry about build-time translation
  stands for any tool that writes the translation itself; this design only reads the file.
- The student Materi (`render`) stays English. The deck language does not change it.
- `status` counts a sesi's deck in any of the three languages.
