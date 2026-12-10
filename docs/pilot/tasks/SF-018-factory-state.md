---
id: SF-018
risk: low
change_type: integration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-018 · One reader for factory state

**Outcome:** One command says which step every task is on and what needs you.

**Scope:** `scripts/factory-state.mjs` and its tests. Read-only.

1. Read task files from `main`, and PRs, checks, review threads and labels through the GitHub CLI.
2. Give each task one step: Ready, Build, PR, CI, Fix, Review, Merge, Done, Needs you, or Unknown, with the reason and links.
3. Print JSON, or a short table with `--text`.
4. Keep the step rules in a pure function so they can be tested without GitHub.

**Criteria:**
- AC-01: Each step has a test with sample facts.
- AC-02: Missing or conflicting data gives Unknown, never Done.
- AC-03: Run on this repository, it matches what GitHub shows.

**Verification:** `node --test scripts/factory-state.test.mjs`; `node scripts/factory-state.mjs --text`.
