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

**Status:** ready-for-agent

- [ ] Measured corpus distribution recorded here (n naskah, per-proxy counts)
- [ ] Thresholds chosen from the measurement, written here with the ruling
- [ ] `check` prints advisories, exit 0 unchanged; `build` unaffected
- [ ] A deliberately overloaded fixture slide triggers each advisory; a clean naskah
      triggers none

## Comments

Word count is a proxy for extraneous load, not intrinsic — the advisory line should say
what it measured, so the reviewer knows what the number means before acting on it.
