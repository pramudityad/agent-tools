#!/usr/bin/env bash
# Install thin per-agent pointers to this toolkit. Idempotent — safe to re-run after an
# upgrade. Only touches agents that are actually present on this machine.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$ROOT/../.." && pwd)"

# Archived: nothing installs from archive/ (see ../../README.md). The guard keys on this
# script's own location, so it stops firing once the tool is moved back under its topic
# folder to revive it.
case "$ROOT" in
  */archive/*) echo "✗ this tool is archived — see archive/README.md; nothing installs from archive/" >&2; exit 1 ;;
esac

MARKER="## Learn toolkit"

# Hermes groups skills into category directories; Claude and pi keep them flat.
HERMES_CATEGORY="${HERMES_CATEGORY:-teaching}"

append_agents_md() {
  local file="$1" label="$2"
  mkdir -p "$(dirname "$file")"
  if [ -f "$file" ] && grep -qF "$MARKER" "$file"; then
    echo "• $label already references the toolkit — left unchanged"
    return
  fi
  printf '\n' >> "$file"
  cat "$ROOT/stubs/AGENTS.md" >> "$file"
  echo "✓ $label → $file"
}

# Agents parse this frontmatter with different YAML strictness — Claude Code tolerates an
# unquoted `Triggers: "x"` inside the description, pi rejects it as a nested mapping. Fail
# here rather than shipping a stub that only breaks under one agent.
validate_frontmatter() {
  command -v python3 >/dev/null 2>&1 || { echo "• python3 absent — skipping frontmatter validation"; return 0; }
  python3 - "$ROOT/stubs/SKILL.md" <<'PY' || { echo "✗ stubs/SKILL.md frontmatter is not valid YAML — not installing."; exit 1; }
import sys
try:
    import yaml
except ImportError:
    sys.exit(0)
raw = open(sys.argv[1]).read()
parts = raw.split('---')
if len(parts) < 3:
    print('missing frontmatter delimiters'); sys.exit(1)
try:
    data = yaml.safe_load(parts[1])
except Exception as err:
    print(err); sys.exit(1)
if not isinstance(data, dict) or set(data) != {'name', 'description'}:
    print('expected exactly name and description, got %r' % (data,)); sys.exit(1)
if not all(isinstance(v, str) for v in data.values()):
    print('name and description must both be plain strings'); sys.exit(1)
PY
  echo "✓ frontmatter valid"
}

echo "Installing learn pointers from $ROOT"
validate_frontmatter

# Symlinks the skill into ~/.agents/skills/learn and every present agent's own skills dir —
# see docs/adr/0001 and ../../link-skills.sh's own header for the scheme.
bash "$REPO_ROOT/link-skills.sh" learn/learn "$HERMES_CATEGORY"

[ -d "$HOME/.codex" ] && append_agents_md "$HOME/.codex/AGENTS.md" "codex"
[ -d "$HOME/.hermes" ] && append_agents_md "$HOME/.hermes/AGENTS.md" "hermes"

echo
echo "Not installed for agents that aren't present. Re-run this script after installing one."

if ! command -v node >/dev/null 2>&1; then
  echo
  echo "! node was not found on PATH — learn.mjs needs it (the house zero-dependency rule, see CONTEXT-MAP.md)."
fi

echo
echo "After installing, initialize a vault once:"
echo "  node $ROOT/learn.mjs init --vault \"<path-to-obsidian-vault>\""
echo "Learner data lives in <vault>/.learn/ and syncs with the vault's git remote."