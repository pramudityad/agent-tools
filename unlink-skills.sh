#!/usr/bin/env bash
# Inverse of link-skills.sh (see docs/adr/0001-skills-reach-agents-by-symlink.md).
#
# Removes one tool's skill links from the shared hub and every present agent — the
# counterpart a tool needs when it moves (old links would dangle) or retires into
# archive/ ("not installed" is part of that contract).
#
# Never deletes a real directory: a target that is not a symlink is reported and left
# alone, same spirit as link-skills.sh's move-aside rule. An agent whose root directory
# is absent on this machine is skipped with a message.
#
# Usage: unlink-skills.sh <tool> [<hermes-category>]
#
# <tool> is the tool's path from the repo root — bare (a tool at the root) or topic-prefixed
# ("teach/rps-deck"); the skill is always unlinked under the tool's bare name.
# <hermes-category> is required, same as link-skills.sh — a default here could silently
# look in the wrong Hermes folder for a non-teaching tool.
set -euo pipefail

TOOL="${1:?usage: unlink-skills.sh <tool> <hermes-category>}"
HERMES_CATEGORY="${2:?usage: unlink-skills.sh <tool> <hermes-category>}"
NAME="$(basename "$TOOL")"

unlink_from() {
  local target="$1" label="$2"
  if [ -L "$target" ]; then
    rm "$target"
    echo "✓ removed $label link"
  elif [ -e "$target" ]; then
    echo "! $label is not a symlink — left alone at ${target/#$HOME/~}"
  else
    echo "• $label absent — skipped"
  fi
}

if [ -d "$HOME/.agents/skills" ]; then
  unlink_from "$HOME/.agents/skills/$NAME" "shared hub ($NAME)"
else
  echo "• shared hub not present — skipped"
fi

if [ -d "$HOME/.claude" ]; then
  unlink_from "$HOME/.claude/skills/$NAME" "claude code ($NAME)"
else
  echo "• claude code not present — skipped"
fi

if [ -d "$HOME/.pi" ]; then
  unlink_from "$HOME/.pi/agent/skills/$NAME" "pi ($NAME)"
else
  echo "• pi not present — skipped"
fi

if [ -d "$HOME/.hermes" ]; then
  unlink_from "$HOME/.hermes/skills/$HERMES_CATEGORY/$NAME" "hermes ($NAME)"
else
  echo "• hermes not present — skipped"
fi
