# Deprecate learn/learn/ and orch/ into archive/ — todo

Playbook: refactoring (poteto-mode). Goal: retire learn/learn/ and orch/ per the archive/
contract in CONTEXT-MAP.md; gates are (1) `rg -n "learn/learn|orch/"` outside archive/ shows
only intended references, (2) root test.mjs passes, (3) learn and orch skills no longer load.

1. [x] Pin the behavior contract first. Baseline: root `node test.mjs` 8 passed before any
   move; the linker suite is the pin, plus the three done-gates above.
2. [x] Name the structure the code is missing. skip: the target shape is dictated by the
   archive contract in CONTEXT-MAP.md; no reshape to design.
3. [x] Name the target shape. skip: same reason — archive/orch/ and archive/learn/learn/,
   off the map, unlinked, no callers.
4. [x] Subtract before you add. Machine-side removals first: skill symlinks, ~/.local/bin/orch,
   the appended stub blocks in ~/.claude/AGENTS.md and ~/.hermes/AGENTS.md — including a
   stale pre-restructure `teach/learn/` block the marker guard never caught.
5. [x] Move in small behavior-preserving steps. git mv both tools into archive/, banner their
   CONTEXT.md, guard their install.sh from running inside archive/, swap the root test.mjs
   fixtures off the archived tools. Committed as e67169d.
6. [x] Prove behavior is unchanged on the real artifact: node test.mjs 8/8 after the move;
   unlink script run on the real HOME; both install.sh guards verified to exit 1 from
   archive/; gate rg run at the end (plain search: only archive/ hits; --hidden: .scratch
   history only).
7. [x] Confirm the change is worth keeping: reader load drops — one fewer topic, one fewer
   root context, live callers point only at live tools.
8. [x] Rebase into small ordered commits: A = e67169d (the archival move), B = caller and doc
   retargeting. skip: the Opening a PR playbook as a separate step — push the task branch;
   opening the PR is the owner's call from there.
