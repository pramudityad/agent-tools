# 03 — Per-tool install.sh path updates

Status: resolved

REPO_ROOT gains one level (`../..`); the link-skills.sh call passes the topic-prefixed path.
Prove one installer end to end in a scratch HOME.

## Comments

Resolved 2026-12-08. Evidence: all 6 suites exit 0 after the move; linker suite 5/5 (new topic-form test); installers driven in scratch HOME via verify harness run 20261208-104840-48515 — install-learn exit 0 linking learn → teach/learn/stubs, idempotent on rerun, all 9 tools linked from new paths (evidence dir kept).
