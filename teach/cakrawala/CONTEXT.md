# cakrawala — context

A router, not a tool: it owns no CLI and no state. It tells an agent which sibling tool
(`rps-deck`, `rise-ops`, `orch`) fits the situation for one sesi. Course-level teaching
vocabulary lives in `~/Documents/Obsidian Vault/02-Projects/Cakrawala/CONTEXT.md`; read that
first. This file covers only the routing words.

## Language

**Sesi flow**:
The main path one sesi travels: prep (naskah → review → approve → build/render) → run
(brief, attendance) → close (berita acara, session end, material, register).
_Avoid_: pipeline, lifecycle, recipe (a recipe is an `orch` term).

**On-ramp**:
A situation that starts outside the sesi flow and merges onto it — a susulan Tugas, a batch
publish, UTS/UAS work.
_Avoid_: exception, special case.

**Soul**:
`SOUL.md` — the teaching character every agent-written naskah, deck, Materi and Tugas text
speaks in: who is in the room, the values, the voice (Anda), the lines not crossed. The *who
and why*; `rps-deck`'s pedagogy checklist owns the *what a lesson must do*.
_Avoid_: persona, prompt, style guide.

## Cross-reference

The graded-artifact design discipline (UTS/UAS briefs, DoD, rubrics, the prodi naskah soal,
RISE Tugas text) lives in **Part 2 of this context's own skill** (`stubs/SKILL.md`), folded
in from the former `course-assessment-design` context. It had been a separate top-level
context because `link-skills.sh` links one `stubs/` per tool name and this context already
used its one `stubs/` for the router itself (see `cakrawala-harness` issue 06); the fold
traded the separate skill name for one entry point in the agent picker.
