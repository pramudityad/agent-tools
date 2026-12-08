#!/usr/bin/env python3
"""Sweep ~/.agent-tools/<tool>/ prose refs to topic-prefixed form (repo-restructure ticket 04 follow-on).

Literal replaces only; skips docs/adr (point-in-time ADR records) and .git.
"""
from pathlib import Path

TOPIC = {
    "learn": "teach",
    "cakrawala": "teach",
    "course-assessment-design": "teach",
    "rps-deck": "teach",
    "rise-ops": "teach",
    "sin-think": "engineer",
    "test-evidence": "engineer",
    "linkedin-jobs": "career",
}
ROOT = Path(__file__).resolve().parents[2]
changed = []
for p in ROOT.rglob("*"):
    if not p.is_file() or ".git" in p.parts or "docs/adr" in str(p.relative_to(ROOT)) or "node_modules" in p.parts:
        continue
    if p.suffix not in {".md", ".mjs", ".sh", ".json"}:
        continue
    raw = p.read_text()
    out = raw
    for tool, topic in TOPIC.items():
        out = out.replace(f".agent-tools/{tool}/", f".agent-tools/{topic}/{tool}/")
    if out != raw:
        p.write_text(out)
        changed.append(str(p.relative_to(ROOT)))
print(f"{len(changed)} files updated:")
for c in sorted(changed):
    print(" ", c)
