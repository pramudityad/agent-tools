# Lesson shape — the authoring skeleton for a teaching naskah

The pedagogy checklist (`references/pedagogy-checklist.md`) is the review verdict: it tells
you a naskah is wrong after it is written. This file is the authoring contract: what to
write next, in writing order, so the first draft is born with the shape the checklist will
look for. Review then confirms instead of reworking, and the two-round rework cap stays
unused.

Distilled from the same `GarethManning/education-agent-skills` skills as the checklist
(`lesson-opening-designer`, `worked-example-fading-designer`, `hinge-question-designer`,
`checking-for-understanding-protocol-designer`, `formative-assessment-technique-selector`),
reshaped from verdicts into writing order. A rule's evidence lives in the checklist's
citations; read the upstream skill only when a rule needs its evidence.

`templates/lesson-arc.md` is this skeleton as a starting file in the FORMAT grammar. Copy
it, fill it, delete what the sesi does not need. A logistics sesi (`deck-type: logistics`)
does not use this arc at all.

## The arc, in the order you write it

Frontmatter first — course, session, topic and slot straight from the RPS row and
`slots.json`, never from the session note — then slides in this order. DURs are
placeholders until the refit; set them roughly and let `restamp` own the arithmetic.

### 0. Arrival (2–3 min) — the title slide

One slide, up at slot-start. Course, sesi number, one sentence of what tonight produces
("Malam ini Anda membawa pulang …"). Nothing to learn yet; the room is still arriving.

### 1. Retrieval opener (3–5 min) — the first teaching slide

- 1–3 questions asking the room to **recall** what the previous sesi taught — only what
  tonight depends on, never everything from last time. Low stakes, no grade.
- Sesi 1 has nothing to retrieve: write a **prior-experience** prompt instead (who has
  done X in their work — hands or Zoom chat).
- Free recall beats recognition: "tulis dua pertanyaan yang grain tabel Anda jawab
  kemarin" beats a recap quiz. Slides that re-explain last sesi are a recap, not retrieval
  — write questions, not answers.
- In the online room, run it in Zoom chat so nobody waits on a slow typer.

### 2. Link (1 slide, ≤1 min)

"Kemarin Anda bisa X; malam ini kita butuh X karena Y." One slide stating the dependency.
This is the bridge that makes tonight's first new idea land — do not assume the room sees
the connection; say it.

### 3. Learning intention (1 slide, ≤1 min)

What they will be **able to do** by the end — one sentence, phrased as a capability, never
"kita akan membahas …".

### 4. Each UNIT: I do → We do → hinge → You do

Write every teaching UNIT in this order; the lab is the last UNIT's You do.

| Phase | What you write | DUR guide |
| :---- | :---- | :---- |
| **I do** | one case modelled, the reason said at each decision; one common error shown and why it fails | ≤ 10–12 min, never a longer monologue |
| **We do** | a second case the room works with you — students supply the steps, you fade | ~ 2× I do |
| **Hinge** | one question, one concept, <2 min, A/B/C/D by fingers or chat; every wrong option a **named misconception**; the decision rule in NOTES | 2 min |
| **You do** | the lab — a HOLD slide with a task close to the modelled case; the delayed Contoh after ~5 min (`references/lab-example-pattern.md`) | the rest |

The three columns are one fading sequence: full support, joint, independent. Shorten I do
first when the slot is tight; never cut We do or You do.

### 5. CFU cadence — written into the instruction slides as you go

A student response every ~10–12 minutes of instruction. While drafting a run of teaching
slides, stop and write the interaction into that slide's NOTES: think-pair-share, a
cold-call with warning ("saya akan panggil", 5–10 s think time, never the same role twice
running), or a Zoom-chat poll. A stretch of slides with no student response for >12 min is
an AMBER waiting to be found at review.

### 6. Gallery / wrap — as the session note designs it

Teams present the artefak. Where a concept has a surprising answer, ask for the
**prediction before the reveal**: collect answers first (chat or by show of hands), then
advance to the reveal slide. The cue lives in NOTES — "kumpulkan jawaban dulu sebelum
tampilkan slide berikutnya".

### 7. Exit ticket (last 5 min) — always

1–2 questions on tonight's learning intention, answered before leaving. Distinct from the
artefak: the exit ticket tests understanding, the artefak tests production. In NOTES, write
what the next sesi's opener does with the most-missed item — that is where the retrieval
question for Sesi N+1 comes from.

## When the slot is tight — the cut order

1. Shorten I do (never past one modelled case).
2. Take minutes from lab or gallery time.
3. Never: We do, the break, the exit ticket.

## What each field carries

| Shape element | FORMAT grammar |
| :---- | :---- |
| Arrival, retrieval, link, intention | plain `### SLIDE` blocks with DUR |
| I do / We do | slides; the "why" and the fade cues in NOTES |
| Hinge | one slide, options as a list; the decision rule in NOTES |
| You do (lab) | a `**HOLD**` slide; the delayed Contoh in KONTEN per `lab-example-pattern.md` |
| CFU | cues inside the relevant slides' NOTES |
| Exit ticket | final slide(s); `**KONTEN-MAHASISWA**` if students keep it |

Everything else — the RPS reconcile, sanitisation, the delivery script, the mandate and
`DO NOT INVENT` sections — is unchanged. This file owns only the teaching shape of the
slide sequence.
