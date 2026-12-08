# 06 — Re-run installers, prove CLIs end to end

Status: resolved

Run all installers to refresh skill symlinks under ~/.agents, ~/.pi, ~/.claude (and Hermes
when present). Then drive the moved CLIs per .pi/skills/verify/SKILL.md and record evidence.

## Comments

Resolved 2026-12-08. All 9 installers run against the real HOME from topic-prefixed paths; 36 skill links across .agents/.claude/.pi/.hermes verified resolving into the dev repo (verify-links.sh, exit 0). ~/.local/bin orch + rise-ops now point at the dev repo (rise-ops previously pointed at the deployed ~/.agent-tools copy). CLI journeys per features/: learn L1-L3 incl. duplicate_slug failure path, sin-think S1 new + S2 check placeholder gate, orch doctor + status. Evidence: .scratch/verify-evidence/20261208-105355-50663/.
