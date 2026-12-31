# rise-ops

Run and record a Cakrawala sesi against the RISE portal: attendance, berita acara, session
open/close, a pre-class briefing, publishing the deck to Materi, and a local attendance
register. It also reads nilai akhir from Track.

Sibling to [`rps-deck`](../rps-deck), which *builds* the sesi this one *runs*.

```sh
./install.sh                 # runs tests, links the CLI, installs the skill

rise-ops auth                # check the cookie
rise-ops todo                # what is still open across all classes
rise-ops brief BI            # Zoom link, roster, at-risk, artefak due
rise-ops attendance zoom BI 3 participants.csv
rise-ops acara BI 3 --end    # berita acara from the Naskah, then close
rise-ops material BI 3 "Sesi 03 - Slides.pdf"   # publish the student deck to Materi
rise-ops feedback BI                       # student feedback on the lecturer, from Track
rise-ops register BI
rise-ops nilai BI                               # nilai akhir and komposisi from Track
rise-ops recap BI                               # proposal compared with Track
rise-ops tugas list SDLC                        # RISE tasks vs each Sesi NN - Tugas.md
rise-ops tugas publish SDLC 3                   # create or update that sesi's task
```

## What it will not do

- **Write nilai akhir.** Track (`track.cakrawala.ac.id`) is the academic record. This tool
  reads it, and the lecturer enters, locks and announces grades there. See
  `docs/adr/0008-track-is-the-academic-record.md`.
- **Guess attendance.** An unmarked student stays unmarked until a roll source says
  otherwise (`docs/adr/0003-no-roll-no-write.md`).
- **Fuzzy-match a name.** Zoom rows bind to the roster on exact equality or land in a
  residue file (`docs/adr/0004-exact-name-matching.md`).

## Setup

One cookie, no password:

> Chrome → `rise.cakrawala.ac.id` → DevTools → Application → Cookies → copy
> `cakrawala_session_siakad` → `~/.config/cakrawala/session` (mode 600)

State lives in `~/.config/cakrawala/`: the cookie, a 12h cache, `audit.jsonl` (every write
with its prior value — the only undo record), and `registers/`. Nothing is written into the
Obsidian vault, which auto-commits to a remote.

## Docs

| File | |
| :--- | :--- |
| `CONTEXT.md` | vocabulary, auth, and the portal fields that look like data but are not |
| `CONTRACT.md` | exit codes, write semantics, stable stdout |
| `docs/adr/` | the decisions that shape the tool |

`node test.mjs` runs hermetic tests with no network.
