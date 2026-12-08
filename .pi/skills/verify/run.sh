#!/usr/bin/env bash
# Verification harness for the agent-tools CLIs. Every drive runs with a scratch HOME, so no
# tool can read or write the operator's real ~/.config, vault, or hermes cron.
#
#   run.sh start                 -> prints RUN_DIR (scratch HOME + evidence dir) for a new run
#   run.sh doctor                -> read-only: node version, every tool parses, repo root
#   run.sh drive RUN_DIR NAME -- <cmd...>
#                                -> runs <cmd> from RUN_DIR/work with HOME=RUN_DIR/home and
#                                   writes NAME.{cmd,out,err,exit} into RUN_DIR/evidence
#   run.sh cleanup RUN_DIR       -> removes the scratch HOME/work; keeps evidence
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
EVIDENCE_ROOT="$REPO/.scratch/verify-evidence"
TOOLS=(learn/learn/learn.mjs engineer/sin-think/sin-think.mjs orch/orch.mjs career/linkedin-jobs/li.mjs teach/rps-deck/deck.mjs teach/rise-ops/ops.mjs engineer/test-evidence/evidence.mjs)

case "${1:-}" in
  start)
    id="$(date +%Y%m%d-%H%M%S)-$$"
    run="$EVIDENCE_ROOT/$id"
    mkdir -p "$run/home" "$run/work" "$run/evidence"
    echo "$run"
    ;;
  doctor)
    ok=1
    node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)' \
      && echo "ok   node $(node --version)" || { echo "FAIL node >= 20 required"; ok=0; }
    for t in "${TOOLS[@]}"; do
      if node --check "$REPO/$t" 2>/dev/null; then echo "ok   $t parses"; else echo "FAIL $t does not parse"; ok=0; fi
    done
    echo "repo $REPO"
    [ "$ok" = 1 ]
    ;;
  drive)
    run="${2:?RUN_DIR}"; name="${3:?NAME}"; shift 3
    [ "${1:-}" = "--" ] && shift
    [ -d "$run/home" ] || { echo "not a run dir: $run" >&2; exit 2; }
    printf '%q ' "$@" > "$run/evidence/$name.cmd"; echo >> "$run/evidence/$name.cmd"
    set +e
    (cd "$run/work" && env -u XDG_CONFIG_HOME -u LEARN_HOME HOME="$run/home" REPO="$REPO" "$@") \
      > "$run/evidence/$name.out" 2> "$run/evidence/$name.err"
    code=$?
    set -e
    echo "$code" > "$run/evidence/$name.exit"
    echo "[$name] exit=$code"; head -c 2000 "$run/evidence/$name.out"; head -c 1000 "$run/evidence/$name.err"
    ;;
  cleanup)
    run="${2:?RUN_DIR}"
    case "$run" in "$EVIDENCE_ROOT"/*) ;; *) echo "refusing: $run is not under $EVIDENCE_ROOT" >&2; exit 2;; esac
    (cd "$run" && find home work -type f 2>/dev/null | sort) > "$run/evidence/_final-state.txt" || true
    rm -rf "$run/home" "$run/work"
    echo "evidence kept at $run/evidence"
    ;;
  *) sed -n '2,12p' "$0"; exit 2;;
esac
