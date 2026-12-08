#!/usr/bin/env bash
# Read-only check for repo-restructure ticket 03: what did the installer link in the scratch HOME?
set -euo pipefail
for d in ".agents/skills" ".claude/skills" ".pi/agent/skills" ".hermes/skills/teaching"; do
  echo "== $d =="
  ls -la "$HOME/$d" 2>/dev/null || echo "(absent)"
done
echo "readlink .claude/skills/learn: $(readlink "$HOME/.claude/skills/learn")"
