# Context Map

This repo is a collection of independent agent tools, grouped into topic folders. Each tool
directory is its own **context** with its own glossary — the terms are load-bearing, and each
entry's `_Avoid_` list is binding. Topic folders are domains, not namespaces to import across:
they say what a tool is *for*.

**Read this file first, then read only the `CONTEXT.md` of the context your task touches.** Reading
all of them is waste; reading none of them is how an avoided term ends up in a commit.

The layout follows the owner's vault model (`~/Documents/damar-pustaka/`): evergreen material
grouped by generic domain (the vault's `03-Spaces/`), system plumbing kept at the root (the
vault's `Logs/` / `docs/` layer), and lifecycle made visible by folder.

## Topics

### `teach/` — teaching (the lecturer's job)

Everything here serves one job: the owner as a part-time lecturer running Cakrawala
sesi — building material, authoring and grading tugas, and recording the sesi in RISE.
Teaching *the owner* (the tutoring toolkit) lives in its own topic below.

| Context | What it does | Docs |
| :--- | :--- | :--- |
| [`teach/cakrawala/`](teach/cakrawala/CONTEXT.md) | Routes one Cakrawala sesi to the right sibling tool — `rps-deck`, `rise-ops`, `orch` — and owns the graded-artifact design (UTS/UAS briefs, DoD, rubrics, the prodi naskah soal, RISE Tugas text), folded into the router skill from `course-assessment-design`. Skill only: no CLI, no state, a deliberate exception to the house shape | `CONTEXT.md` |
| [`teach/rps-deck/`](teach/rps-deck/CONTEXT.md) | Builds instructor and student session decks from a spec the lecturer has reviewed | `CONTEXT.md`, `FORMAT.md`, `SANITISE.md` |
| [`teach/rise-ops/`](teach/rise-ops/CONTEXT.md) | Running and recording a Cakrawala sesi in the RISE portal: attendance, berita acara, session open/close. Never touches SIAKAD | `CONTEXT.md`, `CONTRACT.md`, `docs/adr/` |

### `learn/` — self-learning

| Context | What it does | Docs |
| :--- | :--- | :--- |
| [`learn/learn/`](learn/learn/CONTEXT.md) | Teaching one person a hierarchically-structured subject, keeping honest records of what they have actually demonstrated. The owner as *learner*, not lecturer — hence its own topic | `CONTEXT.md` |

### `engineer/` — software craft

| Context | What it does | Docs |
| :--- | :--- | :--- |
| [`engineer/sin-think/`](engineer/sin-think/CONTEXT.md) | Design-thinking glossary and design pipeline — turns a problem into an annotated call graph before code | `CONTEXT.md` |
| [`engineer/test-evidence/`](engineer/test-evidence/CONTEXT.md) | Turns QA-supplied test cases into reproducible, attachable proof that an endpoint behaves as specified | `CONTEXT.md` |

### `career/` — career development

| Context | What it does | Docs |
| :--- | :--- | :--- |
| [`career/linkedin-jobs/`](career/linkedin-jobs/CONTEXT.md) | Reading a LinkedIn job posting honestly, without an account — separating what LinkedIn claims from what is verifiable | `CONTEXT.md` |

### Root — system layer

| Context | What it does | Docs |
| :--- | :--- | :--- |
| [`orch/`](orch/CONTEXT.md) | Runs a named, linear recipe over the other tools in this repo, refusing to run one with no declared check; appends every step to an audit log; schedules a recipe through `hermes cron` and audits existing jobs for the envelope defect; answers what is in flight and what it costs in one command | `CONTEXT.md`, `CONTRACT.md`, `docs/adr/` |

`orch` sits at the root because it is plumbing, not a domain — it dispatches to every topic the
way `link-skills.sh` and the root test suite do.

## Lifecycle folders

A tool lives in exactly one of these states, and the folder says which:

- **topic folder** (`teach/`, `engineer/`, `career/`) — active, follows the house conventions.
- **`lab/`** — experiment in progress. House shape optional (a `CONTEXT.md` is still expected
  before code grows); no installer required, tests optional. Graduates into a topic folder when
  it earns a place, and its tickets live in `.scratch/` like everything else.
- **`archive/`** — retired but kept for reference. Not installed, not listed as a context above;
  its `CONTEXT.md` gains a banner line saying it is archived. Nothing new builds against it.

Both start empty by design; empty directories do not survive git, so their READMEs carry the
contract above.

## Cross-context notes

- **`rise-ops` and `rps-deck` are siblings.** `rps-deck` builds the sesi that `rise-ops` then runs
  and records. A naskah must be `approved` in `rps-deck` before `rise-ops material` will publish it.
- **Course-level teaching vocabulary is not in this repo.** It lives at
  `~/Documents/damar-pustaka/02-Projects/Cakrawala/CONTEXT.md`. Read it before either teaching tool.
- **`orch` dispatches to every other context in this repo.** It calls `rise-ops`, `rps-deck`,
  and `graphify` as steps in a recipe rather than reimplementing any of them — read the
  context it is dispatching to as well as `orch/CONTEXT.md`. (`graphify` is vault-side, not a
  repo tool; see `.scratch/repo-restructure/issues/07-vault-side-recipes.md` for its stale paths.)
- **`cakrawala` owns the graded-artifact design.** What was the `course-assessment-design`
  context (UTS/UAS briefs, DoD, rubrics, the prodi naskah soal, RISE Tugas text) is folded
  into the router's own skill as its Part 2 — one entry point in the agent picker; the
  former context was a linker-constraint workaround, retired when the owner chose the fold.

## House conventions

Every active tool in this repo follows the same shape:

- `<topic>/<tool>/<tool>.mjs` — zero-dependency single file. No `node_modules`, no build step.
- `test.mjs` — run by `install.sh`, which **refuses to install if the tests fail**.
- `install.sh` — idempotent; symlinks the CLI into `~/.local/bin`, calls the shared
  [`link-skills.sh`](link-skills.sh) with its **topic-prefixed path** (e.g. `learn/learn`) — the
  skill is always linked under the tool's bare name — into `~/.agents/skills/<tool>` and into
  each agent that is actually present (`~/.claude`, `~/.pi`, `~/.hermes`) — see
  [`docs/adr/0001`](docs/adr/0001-skills-reach-agents-by-symlink.md) — and marker-guards an
  append of `stubs/AGENTS.md` into each agent's root `AGENTS.md` (`~/.claude`, `~/.codex`,
  `~/.hermes`) so re-running the installer never duplicates the block.
- `CONTEXT.md` — the glossary. `CONTRACT.md` — exit codes and the stderr-JSON error shape.
- `docs/adr/NNNN-<slug>.md` — decisions that would be expensive to reverse.

There is **no YAML parser anywhere in this repo**. Config is JSON; frontmatter is parsed by a small
regex that handles flat `key: value` only. Adding a YAML dependency would break the zero-dep rule.
