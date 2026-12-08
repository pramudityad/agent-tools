# archive/

Retired tools, kept for reference. A tool moves here when it is no longer maintained or used,
and its context survives only as history:

- **Not installed.** No `install.sh` runs against an archived tool; if old skill symlinks or
  `~/.local/bin` entries point into `archive/`, remove them.
- **Not a listed context.** Archived tools come off the `CONTEXT-MAP.md` table; their
  `CONTEXT.md` gains a banner line saying it is archived and why.
- **Nothing new builds against it.** Other tools must not call an archived tool's CLI, and no
  live recipe, skill, or doc may route to it.

To revive an archived tool, move it back into its topic folder, restore it in `CONTEXT-MAP.md`,
and re-run its installer.
