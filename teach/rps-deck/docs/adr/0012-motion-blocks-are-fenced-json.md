# 0012 — Motion slides are fenced JSON in KONTEN, rendered as reveal fragments

**Status:** accepted · 2026-12-31

## Context

Some concepts land better as motion than as a bullet list: a quiz the room votes on, a diagram that
builds one step per click, a short story of who asks what. Writing those as Markdown loses the
click-through. Hand-building one HTML file per session cannot be checked by `check` and drifts from
the naskah, which is the record (ADR 0002).

## Decision

KONTEN can hold one **motion block**: a fenced block whose info string is `quiz`, `steps` or `story`,
with a JSON body.

- `quiz`: `{"question", "options": [2–4], "answer": <index>, "why"}`.
- `steps`: `[{"title", "body"}]`, 1–4 items, body is Markdown.
- `story`: `[{"who", "say"}]`, 1–6 items, say is Markdown.

The renderer (`motion.mjs`) turns each block into reveal.js fragments: one click per step, and the quiz
reveals the answer and its reason on one click. The student PDF prints the same block with every step
shown and the answer marked. `check` validates the JSON and refuses a slide with two motion blocks,
because two blocks would share fragment indices and appear together.

Motion slides are English only. The Indonesian deck refuses them (ADR 0011's gate) until a
translation format for the JSON fields exists.

## Consequences

- The naskah stays the record: the motion lives in the text the lecturer reviews and approves.
- Each new concept needs new JSON, not new drawings or code. The three kinds are fixed.
- `render` (Materi.md) still prints the raw fence. The student PDF is the handout that shows motion.
- Speaker notes, timing and approval are unchanged.

## Rejected

- **One HTML file per session.** Cannot be checked by `check`, and drifts from the naskah.
- **A new marker vocabulary** (`QUIZ:`, `STEP:`). ADR 0010 retired markers for new naskah.
- **Auto-generating a diagram from a Mermaid fence.** reveal.js has no Mermaid runtime inlined, and a
  click-through needs step boundaries that Mermaid does not express.
