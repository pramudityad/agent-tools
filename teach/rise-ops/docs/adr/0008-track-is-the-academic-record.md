# 0008: Track is the academic record

**Status:** accepted · 2026-12-31 · supersedes the SEVIMA premise of ADR 0001 and the constant weights of ADR 0007

## Context

The SEVIMA platform behind `siakad.cakrawala.ac.id` now reports that it is not active. Track
(`track.cakrawala.ac.id`) is the university's academic record and holds nilai akhir, grade,
lulus, lock and announcement. It uses RISE's API host, cookie and `lecture_class_id`.

Weights are set per class in Track. WAD, SDLC and DW use 30/40/10/10/10 (UTS / UAS / tugas
individu / tugas kelompok / kehadiran). BI uses 25/25/20/20/10. The constant in ADR 0007 was
wrong for three classes.

## Decision

- Track support is **read-only**. `nilai <class>` shows the komposisi, scores and warnings.
- `recap` takes its weights from the class komposisi and prints Track's final beside its own.
  An unknown or duplicate component, or a total other than 100, stops the command.
- Writing nilai akhir stays with the lecturer in Track. Lock and announce have consequences
  for students, and the write contract is not documented.

## Write endpoints we have not exercised

Read from the Track bundle. None has been called and none is implemented.

- `PUT /v1/lecture-class/{id}/grade/{lectureAttendeeId}`
- `POST /v1/lecture-class/{id}/grade/sync-from-rise` with `{overwrite_manual}`
- `POST /v1/lecture-class/{id}/grade/upload` (multipart file)
- `PATCH /v1/lecture-class/{id}/grade/lecturer-lock`
- `POST`, `PUT`, `DELETE /v1/grade-composition-class`
- `POST /v1/lecture-class/{id}/grade-composition-class/{compositionId}/mappings`

## Consequences

- `recap` needs Track to hold a komposisi for the class. There is no fallback weighting.
- `recap` and Track can differ: they average tasks and count attendance in their own ways.
  `selisih` shows the gap for the lecturer to explain.
- UTS and UAS have no mapped RISE item, so Track's sync never fills them.
