#!/usr/bin/env bash
# Read-only: verify every installed skill symlink resolves into the refactored dev repo.
set -uo pipefail
DEV="/Users/damararbapramudtya/Code/personal/agent-tools"
bad=0
for d in "$HOME/.agents/skills" "$HOME/.claude/skills" "$HOME/.pi/agent/skills" \
         "$HOME/.hermes/skills/teaching" "$HOME/.hermes/skills/software-development" \
         "$HOME/.hermes/skills/research" "$HOME/.hermes/skills/ops"; do
  [ -d "$d" ] || continue
  for l in learn cakrawala course-assessment-design rise-ops rps-deck sin-think test-evidence linkedin-jobs orch; do
    if [ -L "$d/$l" ]; then
      t="$(readlink "$d/$l")"
      case "$t" in
        "$DEV"/*) echo "ok   $d/$l -> ${t#$DEV/}" ;;
        *) echo "STALE $d/$l -> $t"; bad=1 ;;
      esac
    fi
  done
done
echo "--- local bin ---"
for n in learn sin-think orch li rps-deck rise-ops evidence linkedin-jobs; do
  [ -L "$HOME/.local/bin/$n" ] && echo "$n -> $(readlink "$HOME/.local/bin/$n")"
done
exit $bad
