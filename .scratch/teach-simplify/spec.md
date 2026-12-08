# Spec: teach-simplify

Status: resolved
Created: 2026-12-08

## Problem

`teach/` held five contexts but the owner's actual job — a part-time lecturer running
Cakrawala sesi with heavy agentic help — needs four capabilities: student material,
tugas, RISE ops, and grades/attendance. One context (`learn`) serves the *owner as
learner*, not the lecturer job; one (`course-assessment-design`) existed only as a
linker-constraint workaround and blurred the agent picker.

## Decisions (user-approved)

1. `learn` moves out of `teach/` into its own one-tool topic: `learn/learn/`. Live vault
   state (`~/Documents/damar-pustaka/.learn/`) is untouched — the tool keeps its
   installer, tests, and skill.
2. `course-assessment-design` folds into the `cakrawala` router skill as its Part 2
   (assessment design). Reverses the split documented in `cakrawala-harness` issue 06 —
   the split existed because `link-skills.sh` links one `stubs/` per tool name; the fold
   keeps that constraint untouched and trades the separate skill name for one entry
   point.
3. `rise-ops` stays as is (owner preference, confirmed by audit: its verbs already cover
   tugas publish/review/grade, attendance, acara, material, register, recap, todo).
4. `cakrawala` stays the front door for whole-sesi requests.

## Non-goals

- No CLI rewritten, no recipe added (`sesi-close` orch recipe declined for now: the close
  flow takes mid-run human inputs — Zoom CSV, fresh cookie — that break recipe
  assumptions; revisit if a close step starts getting skipped in practice).
- Nilai akhir stays out of scope everywhere (rise-ops ADR 0001, 0007).

## Issues

- 01-learn-own-topic.md
- 02-assessment-into-cakrawala.md
- 03-unlinker.md
