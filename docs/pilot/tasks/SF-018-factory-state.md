---
id: SF-018
risk: low
change_type: integration
depends_on: [SF-009]
touches: ["scripts/factory-state*", ".gitignore"]
release_target: none authorized yet
---
# SF-018 · One reader for factory state

**Outcome:** One command says which step every task is on and what needs you.

**Scope:** `scripts/factory-state.mjs` and its tests. It reads GitHub, Linear and Git, and writes only its own snapshot. It is the [one derived state](../../design/BACKGROUND-LOOP-SPEC.md#one-derived-state) that both the loop and the dashboard use; the snapshot shape is in [the plan, Task 6](../../design/BACKGROUND-LOOP-PLAN.md#task-6-state--run-loop).

1. Read task files from `main`, the Linear item for each task (its status, priority and whether it is ready), and PRs, checks, review threads and labels through the GitHub CLI and the Linear connector.
2. Give each task one step: Ready, Build, PR, CI, Fix, Review, Merge, Done, Needs you, or Unknown, with the reason and links. Ready and Done use the Linear status and priority, and the task file's dependencies.
3. Print JSON, or a short table with `--text`.
4. Keep the step rules in a pure function, so they can be tested without GitHub or Linear.
5. List in `next` the tasks that can start now: at most two minus those in progress. Compare each candidate against the full in-progress/running set and against other candidates selected into `next`; never allow overlapping `touches`, and a task without `touches` runs only on its own.
6. Write the snapshot to `.factory/runtime/state.json` (a temporary file, then rename), and add `.factory/runtime/` to `.gitignore`.

**Criteria:**
- AC-01: Each step has a test with sample facts.
- AC-02: Missing or conflicting data gives Unknown, never Done. A task with no Linear item, or two, is Unknown.
- AC-03: Run on this repository, the output matches the open PRs and their checks. The owner checks this by comparing each task's step and PR number with `gh pr list` and `gh pr checks`, and with the Linear item's status.
- AC-04: `next` follows step 5, with a test for overlapping paths, a missing `touches` and no free slot.

**Verification:** `node --test scripts/factory-state.test.mjs`; `node scripts/factory-state.mjs --text`, then the comparison in AC-03.
