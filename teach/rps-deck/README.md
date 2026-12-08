# rps-deck

Builds a session's reveal.js deck and the student **materi** from one Markdown file the lecturer
authors and reviews. Course-agnostic: the precondition is an **RPS contract**, not a named course.

Zero npm dependencies in `deck.mjs`. `build` renders through the pinned reveal.js workspace in
`reveal/`. Install it once:

```sh
cd reveal && npm install && npx playwright-chromium install chromium
```

```sh
node deck.mjs session <n> <rps.md>    # read the RPS contract for one session
node deck.mjs restamp  <naskah.md>    # recompute every clock stamp from DUR
node deck.mjs check    <naskah.md>    # validate, including English-only slide text
node deck.mjs render   <naskah.md>    # emit Sesi NN - Materi.md (student handout)
node deck.mjs approve  <naskah.md>    # stamp approval, bound to a content hash
node deck.mjs translate <naskah.md> id   # writes the Indonesian translation skeleton
node deck.mjs build    <naskah.md> [--lang en|id|bilingual]   # asks the language on a terminal; requires approval
node deck.mjs scan     <file> <map.json>      # residual identifier scan
node deck.mjs sanitise <src> <map.json> <dst> [--section "A|B"] [--lines 20-90]
node test.mjs                                  # hermetic, except the build tests, which need reveal/ installed
```

Install the agent-facing pointers — Claude, pi, Codex and Hermes, whichever are present:

```sh
./install.sh
```

- `CONTEXT.md` — domain language. Read before using the vocabulary.
- `FORMAT.md` — the naskah grammar, KONTEN as English Markdown, and how `DUR` drives the clock.
- `stubs/references/reveal.md` — the reveal.js workspace and what `build` writes.
- `SANITISE.md` — extracting and sanitising a real artifact, and what the tool cannot check.
- `docs/adr/` — why the tool is shaped this way, including what was declined and deferred.

## The three things worth knowing

**One Deck, one gate.** `build` refuses unless the naskah is approved with no open FLAG, then
derives the deck from it. The deck is never hand-edited (ADRs 0007, 0010). Students get
`Materi.md` from `render`, which never contains notes.

**The naskah is English.** `check` and `build` refuse Indonesian in titles, UNIT, KONTEN and
KONTEN-MAHASISWA. Speaker notes may stay Indonesian (ADR 0010).

**`build` asks the deck language.** en, id or bilingual. id and bilingual read a reviewed
translation file, pinned to each slide's English by a hash. The naskah never changes (ADR 0011).

**`DUR` owns the clock.** Declare each slide's minutes; the tool computes every stamp and
refuses a budget that misses the slot. It reproduces 52 hand-authored stamps across two real
sessions byte-for-byte (ADR 0006).
