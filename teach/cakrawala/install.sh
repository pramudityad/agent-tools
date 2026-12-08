#!/usr/bin/env bash
# Install the cakrawala router skill. Idempotent — safe to re-run after an upgrade.
#
# cakrawala is skill-only by design (docs/adr/0001-skills-reach-agents-by-symlink.md's
# scheme, applied here with no CLI to gate on): no CLI, no state. The artifact IS the
# skill content, so what install gates on is test.mjs's content contract — SKILL.md must
# not name a reference, template or script that does not ship, and the
# assessment-discipline references must stay linked from the sections that own them.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$ROOT/../.." && pwd)"

node "$ROOT/test.mjs"

# Hermes groups skills into category directories; the Hermes original lived under "teaching".
HERMES_CATEGORY="${HERMES_CATEGORY:-teaching}"

bash "$REPO_ROOT/link-skills.sh" teach/cakrawala "$HERMES_CATEGORY"
exit 0
