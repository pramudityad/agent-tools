#!/usr/bin/env bash
# Read-only inspection of the user's real install state (repo-restructure ticket 06 prep).
set -uo pipefail
echo "~/.agent-tools exists: $([ -d "$HOME/.agent-tools" ] && echo yes || echo no)"
for f in "$HOME/.claude/AGENTS.md" "$HOME/.codex/AGENTS.md" "$HOME/.hermes/AGENTS.md" "$HOME/.agents/AGENTS.md"; do
  if [ -f "$f" ]; then echo "$f: $(grep -c 'agent-tools/' "$f") agent-tools refs, $(grep -c 'agent-tools/teach/\|agent-tools/engineer/\|agent-tools/career/' "$f") topic-prefixed"; else echo "$f: (absent)"; fi
done
echo "--- local bin tool links ---"
for n in learn sin-think orch li rps-deck rise-ops evidence linkedin-jobs; do
  [ -L "$HOME/.local/bin/$n" ] && echo "$n -> $(readlink "$HOME/.local/bin/$n")"
done
echo "--- agent skills dirs ---"
for d in "$HOME/.agents/skills" "$HOME/.claude/skills" "$HOME/.pi/agent/skills" "$HOME/.hermes/skills"; do
  [ -d "$d" ] && echo "$d: $(ls "$d" 2>/dev/null | tr '\n' ' ')"
done
