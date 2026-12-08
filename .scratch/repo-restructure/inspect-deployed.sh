#!/usr/bin/env bash
# Read-only: what is ~/.agent-tools on this machine?
set -uo pipefail
R="$HOME/.agent-tools"
echo "=== top level ==="; ls "$R" 2>/dev/null | head -20
echo "=== git? ==="
if [ -d "$R/.git" ]; then git -C "$R" log --oneline -3 2>/dev/null; git -C "$R" status --short 2>/dev/null | head -5; git -C "$R" remote -v 2>/dev/null; else echo "(not a git repo)"; fi
echo "=== link-skills.sh present? ==="; [ -f "$R/link-skills.sh" ] && echo yes || echo no
echo "=== local bin links into it ==="
for n in learn sin-think orch li rps-deck rise-ops evidence linkedin-jobs; do
  [ -L "$HOME/.local/bin/$n" ] && echo "$n -> $(readlink "$HOME/.local/bin/$n")"
done
