# Spec format

The spec stays readable in Obsidian; the grammar below is what `check` enforces.

## Frontmatter

```yaml
---
course: Business Intelligence Systems
session: 1
topic: Pengantar BI & Sistem Pendukung Keputusan
slot-start: "18:15"      # required for the clock check
slot-minutes: 105        # required; the last slide must land inside it
mandate: 30-40           # optional; skipped when deck-type is logistics
sub-cpmk: "Mahasiswa mampu …"   # optional; the row's Sub-CPMK quoted verbatim —
                               # check --rps <rps.md> verifies it against the row
deck-type: teaching      # teaching | logistics
title-naskah: Naskah Pengampu Sesi 1
title-materi: Pengantar BI Sesi 1
---
```

## Slides

```
### SLIDE 22 · OLTP vs OLAP
**UNIT** — U4 · Mengapa butuh sistem terpisah
**DUR** 4
**VISUAL** — tabel 3 kolom, 5 baris. Baris terakhir diberi penanda.
**KONTEN**
| Aksis | OLTP | OLAP |
| :---- | :---- | :---- |
| Orientasi | row-store | column-store |
**HOLD**
**FLAG** butuh dua angka hasil pengukuran
**KONTEN-MAHASISWA**
TODO ditampilkan di kelas
**NOTES** `[min 037 · 18:52]` Kerjakan empat baris pertama dengan cepat.
```

`VISUAL`, `KONTEN` and `NOTES` are required — a slide missing one fails the parse with its
number and line rather than being dropped. `UNIT` opens a new section. `HOLD` marks a slide
that stays on screen during a work block. `FLAG` declares something unresolved.
`KONTEN-MAHASISWA` replaces `KONTEN` in the materi only.

## Time: DUR owns the clock

`**DUR** <minutes>` declares how long a slide gets. `restamp` then computes every
`[min NNN · HH:MM]` from `slot-start` plus the cumulative total, and fails when
`Σ DUR ≠ slot-minutes`, naming the shortfall.

```sh
node deck.mjs restamp "Sesi 02 - Naskah.md"
  ✓ 27 slides · Σ DUR 105 = slot · stamps rewritten
```

Durations are local judgement and easy to write; stamps are arithmetic and were the single
biggest authoring cost before this existed. `DUR 0` is legitimate — two slides shown inside
the same minute.

Either every slide declares `DUR` or none do; a half-timed deck is an error. A naskah
without `DUR` keeps hand-authored `[min NNN · HH:MM]` stamps in `NOTES`, and `check`
verifies them against `slot-start + min` — the drift it exists to catch was 15 minutes wide
and sat unnoticed in the source note.

The naskah's cut table stays prose for the reader. `DUR` is the only machine-readable
budget, so there is no second copy to drift.

## KONTEN is Markdown, in English (ADR 0010)

`KONTEN` is written as Markdown and rendered into the reveal.js deck. Slide text is English: the title,
`UNIT`, `KONTEN` and `KONTEN-MAHASISWA` must contain no Indonesian, and `check` and `build` refuse
it when they do. Speaker `NOTES` stay in Indonesian. There is no marker vocabulary: `LEAD:`, `SPLIT`/`PANEL`, `NUM`, `VEIL`, `DIAGRAM` and the rest are
retired for new naskah. (Sesi 01–14 still carry them and still pass `check`, which no longer
inspects KONTEN.)

- Plain Markdown: tables, bullet and numbered lists, `**bold**`, `*italic*`, `` `code` ``.
- Diagrams: a fenced ```` ```mermaid ```` block, or an ordinary image `![alt](path)`.
- Slide titles: `build` adds `## <title>` unless KONTEN opens with its own `#` heading.
- Each line of KONTEN is its own line on the slide, so `LEAD:` and `FINE:` lines stay separate.

How the other fields map to the Deck: `NOTES` → speaker notes (instructor only), `HOLD` → `class: hold`,
`UNIT` → a section-divider slide, `VISUAL` → not rendered. See `stubs/references/reveal.md`.

## Lab HOLD — Contoh (delayed example, not a marker)

Every lab that produces an artifact uses `**HOLD**` to keep the task slide on screen.
After ~5 minutes of pair work, overlay a worked example — never at start. This gives a
scaffold without spoon-feeding the first attempt and rescues latecomers.

In `**KONTEN**`, add a plain prose line:

```md
- Minimal dua baris: saat ini diputuskan dari intuisi atau spreadsheet
Contoh NusaPay — tampilkan setelah 5 menit lab, jangan di awal:
| # | Keputusan | Siapa (peran) | Frekuensi | Data hari ini | Data seharusnya | Tipe | Catatan |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| 1 | ... | Head of Ops (shift malam) | Jam-an | Grup WA | `transactions` per `biller_code` | Operasional | Intuisi |
| 2 | **⭕ DILINGKARI — ...** | Product Ops Lead | Mingguan | Spreadsheet | Agregasi `transactions` JOIN `fulfillments` | Taktis | Akan jadi D1 |
```

Shape: 5 rows, 1 circled (`⭕ DILINGKARI — ` → next artifact), ≥2 rows intuition/spreadsheet,
`Siapa` = named role not department. For non-BI labs swap rows only (Sesi 02: 8 questions,
Sesi 03: 1 fact + 2 dims + grain sentence, Sesi 04-05: 6-rule checklist). In `**NOTES**`
add: `Setelah 5 menit, proyeksikan Contoh di atas sebagai referensi — jangan di awal.`
Full per-course instantiations: `references/lab-example-pattern.md`.

## Gotchas that fail `check`

Each of these has cost a real authoring session.

- **Every field on its own line.** Bullets that look like content under `**VISUAL**` but
  belong under `**KONTEN**` make VISUAL swallow them, and KONTEN goes missing — reported as
  *"slide N has no **KONTEN**"*. `VISUAL` is a directive phrase; `KONTEN` is what the room
  reads.
- **No bold line-starts inside KONTEN.** A line beginning `**Something**` parses as a field
  and fails as unknown. Drafting debris — stray `**NOTES-AUX**`, duplicated `**NOTES**` —
  fails the same way. Before running `check`, scan for `^\*\*` lines that are not real
  fields. Mixed-case bold *inside* a sentence is safe; only line-starts trip it.
- **The stamp is `slot-start + min`, with no off-by-one.** For `slot-start: "18:15"`,
  minute 1 is `18:16`, not `18:15`. Let `restamp` do it and the question never arises.
- **Write the file with a heredoc.** Content carrying literal `\n` escapes (JSON-encoded
  strings pasted through a write tool) lands as backslash-n rather than newlines, and
  `check` reports *0 slides* while `grep "### SLIDE"` shows many. Symptom and cause look
  unrelated.
- **Use absolute paths.** A shell's working directory persists between calls; relative
  paths in a later write resolve somewhere you did not intend.

## Motion blocks (ADR 0012)

A KONTEN can hold one fenced block, `quiz`, `steps` or `story`, with JSON inside. The instructor deck
plays it click by click; the student PDF shows it whole. One motion block per slide. Motion slides are
English only.

```
**KONTEN**
Round one: what does SUM say?

```quiz
{"question": "Four orders, one shipped in two parcels. What does SUM say after the JOIN?",
 "options": ["1,000K", "1,300K", "2,000K", "An error"], "answer": 1,
 "why": "**Order #2 is counted twice.** Group parcels before the JOIN."}
```
```

- `quiz`: `question`, `options` (2–4), `answer` (index from 0), `why`. One click highlights the answer and shows `why`.
- `steps`: array of `{"title", "body"}`, 1–4 items. One click per item.
- `story`: array of `{"who", "say"}`, 1–6 items. One click per beat.

`check` reports invalid JSON, a wrong answer index, or a count outside the limit, and names the slide.
