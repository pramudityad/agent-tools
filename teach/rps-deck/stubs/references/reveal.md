# The reveal.js deck (`build`)

`build` renders the approved naskah with reveal.js (ADR 0010). The renderer lives in
`reveal/`, a pinned npm workspace owned by rps-deck.

## Install once

```sh
cd teach/rps-deck/reveal
npm install
npx playwright-chromium install chromium
```

Pinned: `reveal.js` 6.0.2, `marked` 16.4.1 (Markdown to HTML at build time), `playwright-chromium`
1.64.1 (prints the student PDF). `RPS_DECK_REVEAL_DIR` points `build` at another install. A missing
workspace fails before anything is written and prints the install command.

## What `build` writes

| File | Audience | Contents |
|---|---|---|
| `<course> - Sesi NN - Slides.html` | the lecturer, in class | reveal.js and the theme inlined; `KONTEN`; speaker notes in `<aside class="notes">` |
| `<course> - Sesi NN - Slides - Student.pdf` | students | `KONTEN-MAHASISWA` where written, otherwise `KONTEN`; no notes |

The HTML works offline. It makes no network request: check with the browser's network panel,
or block non-`file:` requests and confirm the deck still initialises. The notes window opens with
`S` (reveal.js's notes plugin).

The instructor's record is the naskah itself, so `build` writes no instructor PDF. The student PDF prints
static pages, not reveal's print mode. The HTML is written last, so a failed PDF leaves no HTML behind.

## Theme and HOLD

`theme/cakrawala.css` carries the Cakrawala palette. A `HOLD` slide gets an amber top border and a
"TAHAN DI LAYAR" chip. A `UNIT` change gets a navy section-divider slide.

## Deck language

The naskah is English. `check` and `build` refuse Indonesian in titles, `UNIT`, `KONTEN` and
`KONTEN-MAHASISWA`. Speaker notes are not checked (ADR 0010).

`build` asks `en`, `id` or `bilingual`. Without a terminal it needs `--lang`. For `id` and `bilingual`:

1. `node deck.mjs translate <naskah>.md id` writes `<naskah>.id.json`, one entry per slide, each
   text field empty and pinned to the slide's English by a hash.
2. Fill every empty field. Keep the `sha` values: they say which English the translation was made from.
3. `build --lang id` (or `bilingual`) checks the file. It refuses empty fields and stale entries, and
   names the slide.

See ADR 0011.

## Troubleshooting

- `reveal.js workspace not installed` — run the install block above.
- `PDF export failed` — Chromium is missing: `npx playwright-chromium install chromium` in `reveal/`.
- Changed `theme/cakrawala.css` — run `build` again; the theme is inlined at build time.
