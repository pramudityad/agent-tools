# 03 — unlinker (the linker's inverse)

**What to build:** `unlink-skills.sh` beside `link-skills.sh` — remove one tool's skill
links from the shared hub and every present agent; never delete a real directory.

**Why:** retiring a tool into `archive/` means "not installed" (CONTEXT-MAP lifecycle
contract), and moving a tool leaves the old links dangling. Until now the only way to
unlink was hand-rolled `rm` against agent config dirs. CAD's removal needed it in anger.

**Status:** resolved (this commit)

- [x] Mirrors `link-skills.sh`'s agent list and move-aside spirit (symlinks only)
- [x] Used for `teach/course-assessment-design`; claude + hermes links removed, absent
      targets reported as skipped
