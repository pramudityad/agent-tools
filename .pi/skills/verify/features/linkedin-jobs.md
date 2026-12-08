# linkedin-jobs — read one posting anonymously

Fetches one public LinkedIn job posting without an account and separates LinkedIn's claims from
what is verifiable.

## Sub-features

- J1 fetch by id: JSON fields `jobId`, `title`, `company`, `location`, `liveness`.
- J2 summary rendering: `--summary` gives a short human view.
- J3 bad input: a non-LinkedIn URL is refused with `bad_url`, without a network call.

## How to get to it (user POV)

- `li.mjs <url|id> [--json] [--summary] [--max-chars N]`. URL shapes are listed in `--help`.

## Driving it with run.sh

Preconditions: network access to `www.linkedin.com`. Job `4452912188` (StraitsX, Backend Engineer)
was reachable on 2026-12-08 and reported `closed`.

- J1: `run.sh drive "$RUN" J1-fetch -- sh -c 'node "$REPO/linkedin-jobs/li.mjs" 4452912188'` shows exit 0,
  `"jobId":"4452912188"`, and a non-empty `title`.
- J2: `… J2-summary -- sh -c 'node "$REPO/linkedin-jobs/li.mjs" 4452912188 --summary'` prints `LinkedIn Job 4452912188 — …`.
- J3: `… J3-bad -- sh -c 'node "$REPO/linkedin-jobs/li.mjs" nope'` exits 1 with `"code":"bad_url"`.

## Gotchas

- Live data drifts: postings close or vanish. If 4452912188 stops resolving, pick a current
  posting id and update this file. Don't fall back to `fixtures/` (that's test.mjs's job).
- LinkedIn may rate-limit guest reads. Report that as an unmet precondition, not a pass.
