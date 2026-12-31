# Handoff: Indonesian and bilingual motion slides (rps-deck)

**Branch:** `rps-deck-motion-id`, cut from `rps-deck-motion-styles` (PR #8).
Land PR #8 first, then rebase this branch onto `main`. Nothing is implemented yet.

## Goal

`build --lang id` and `--lang bilingual` currently refuse any slide that holds a motion block
(`translationErrors` in `teach/rps-deck/deck.mjs`). Lift that refusal, so the Indonesian and bilingual
decks render motion slides with the translated text. The JSON structure and the English naskah stay
as they are (ADR 0012).

## Where the code is now

- `motion.mjs`: `motionBlocks`, `motionBlockErrors`, `renderMotionBlock`, `motionMarkdown`, `motionAsMarkdown`.
  Each block has a fixed JSON shape: quiz (`question`, `options`, `answer`, `why`), steps (`title`, `body`),
  story (`who`, `say`).
- `deck.mjs`, `translationErrors`: the motion refusal is the `lang !== 'en' && motionBlocks(...)` branch.
- `deck.mjs`, `translationSkeleton` and `slideSha`: the translation file has one entry per slide with
  the fields `title`, `unit`, `konten`, `kontenMahasiswa`. `slideSha` hashes only those, so it does not
  see motion JSON changes.
- `deck.mjs`, `textsOf` and `slideHtml`: they read the translated Markdown for `konten`, then render it.
  Motion blocks inside that Markdown are not handled.

## Proposed design

1. Keep the JSON as the English source. Give each motion block in a slide an index in document order.
2. Extend the translation entry with a `motion` array. Each item holds the translatable text for the
   matching block, using the same field names as the JSON: quiz `{question, options[], why}`,
   steps `[{title, body}]`, story `[{who, say}]`. `who` names stay as written unless they need translating.
3. `slideSha` hashes the motion JSON text too, so an edited quiz marks its translation stale.
4. `translationSkeleton` writes empty motion fields, and `translationErrors` reports empty or missing ones,
   naming the slide and the field, like it does for KONTEN.
5. `renderMotionBlock` takes an optional translated block and uses it for the text. In `bilingual` mode
   the two columns each render their own block.
6. Refuse the case where a motion slide has no motion entry in the translation file.

## Decisions to confirm before coding

- Does the translation file replace the JSON text, or only the strings inside it? (The design above
  replaces strings only.)
- Should `who` names be translated? Default: no.
- Bilingual on a motion slide: two columns of quiz cards may not fit 1280×720 at 30px. Measure before
  choosing the layout.

## Tests to add

- Skeleton lists empty motion fields for a motion slide.
- A stale motion edit makes the translation stale.
- An empty motion field fails `translationErrors` with the slide number.
- `build --lang id` renders the translated quiz text, and the answer index stays the same.
- Bilingual renders both languages without overflowing (DOM measurement, as in `rps-deck-motion-styles`).

## Verification

Run `node test.mjs` (needs `reveal/node_modules`, symlink it as on the PR branch). Then build a test
naskah with a motion slide to `--lang id` and `--lang bilingual`, and check the rendered DOM with
Playwright: each fragment count matches the English build, and no text leaves the slide.

## Open risks

- Translation effort: each motion slide adds about 5–10 short strings per language.
- The Materi handout (`render`) is English only. Decide whether the Indonesian handout needs motion text too.
