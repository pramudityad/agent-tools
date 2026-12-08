# 03 — Check advisories for slide-level load

**What to build:** `check` gains advisory lines — printed, never failing. Mechanical
proxies for slide-level cognitive load, calibrated before they ship:

- KONTEN word count per slide
- table rows per slide
- bullet/list length per slide

Calibration rule: measure the existing approved naskah corpus first, pick thresholds at
roughly the worst decile of what already shipped and passed review, and write the measured
distribution into this ticket when the thresholds are chosen. Invented thresholds are the
failure this ticket exists to avoid.

Exit code and output for passing naskah are unchanged apart from the added `~ advisory`
lines; `build` ignores advisories. One-idea-per-slide itself stays a judgement — the
advisory surfaces the numbers the judgement needs, it does not make the call.

**Blocked by:** 02 (same file, lands on the restructured check).

**Status:** done

- [x] Measured corpus distribution recorded here (n naskah, per-proxy counts)
- [x] Thresholds chosen from the measurement, written here with the ruling
- [x] `check` prints advisories, exit 0 unchanged; `build` unaffected
- [x] A deliberately overloaded fixture slide triggers each advisory; a clean naskah
      triggers none

## Measurement

Corpus: `02-Projects/Cakrawala` — 42 naskah, 986 shipped slides (approved + stale files;
drafts excluded). Counted under the shipping metric: table separator rows dropped and `|`
replaced by a space before splitting on whitespace.

| proxy | p50 | p75 | p90 | max |
| --- | --- | --- | --- | --- |
| KONTEN words | 67 | 90 | 122 | 474 |
| table data rows | 0 | – | 5 | – |
| list items | 2 | – | 4 | – |

Word-count tail, useful when choosing where in the worst decile to cut: `>120` fires on
10.4% of slides, `>130` on 7.4%, `>140` on 5.5%.

## Thresholds and ruling

`LOAD_THRESHOLDS = { words: 120, rows: 5, items: 4 }` — each threshold sits at its proxy's
p90, so an advisory means "heavier than ~90% of what has already shipped and passed
review", nothing more. 120 (not 122) is the round cut just under p90; the message still
names the measured 122 so the number behind it stays visible.

Ruling: **advisories are advisory only.** They never change the exit code and `build` never
reads them, because one-idea-per-slide is a judgement and a proxy cannot make it. Dense
Contoh tables on HOLD lab slides are pattern-legal — the advisory names the row count, the
reviewer decides whether that slide is a legal pattern or two ideas wearing one title.

## Comments

The first calibration counted `|` as a word, which inflated every table-heavy slide and put
p90 at 134. Stripping pipes before the split re-measured p90 at 122; 122 is the number in
the shipped message, and the 120 threshold is derived from it.

Verified in-repo by the fixture: a deliberately overloaded slide (150 words, 9 data rows,
7 items) fires all three advisories and `check` still exits 0, while a minimal naskah fires
none. Sample check on four shipped vault naskah, run on copies in a tmp dir (originals untouched):

- BI Sesi 02 — 20 slides, clock ok, exit 0, 7 advisories (slide 20: 474 words, 12 table rows)
- SDLC Sesi 06 — 22 slides, clock ok, exit 0, 5 advisories (slide 22: 342 words, 12 list items)
- WAD Sesi 05 — 24 slides, clock ok, exit 0, 4 advisories
- BI Sesi 12 — 26 slides, clock ok, exit 0, 6 advisories

All four pass `check`; advisories fire on the heavy slides, and the table-heavy HOLD Contoh
slides are flagged as expected. Honest read: these four were not drawn at random, they show
the advisory working on heavy material, not its false-positive rate on a typical sesi.
