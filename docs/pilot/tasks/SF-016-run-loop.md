---
id: SF-016
risk: high
change_type: integration
depends_on: [SF-014, SF-015, SF-020]
release_target: none authorized yet
---
# SF-016 · The run loop

**Outcome:** `/factory run` works through ready tasks until it has to stop.

**Scope:** New skills `factory-next` and `factory-run`, following [the loop table](../../design/LOOP-SPEC.md#one-loop-with-state-read-from-github).

**Needs first:** the driver decision in [LOOP-SPEC.md](../../design/LOOP-SPEC.md#open-decisions).

1. `factory-next`: read-only; returns the next ready task and why others are not ready, using the state reader from SF-018.
2. `factory-run`: read state, take one action, repeat. Wait for checks with the T3 Code PR watch, not polling. Write one line to the activity log at each step.
3. Starting `run` authorizes, for the tasks it picks: creating the factory branch `factory/<ID>-<slug>`, commit, push, PR, thread replies, resolving a thread once a pushed fix covers it (SF-013 step 5), enabling auto-merge, Linear status updates, delegating Codex review (SF-014), applying the `factory:needs-owner` label and posting the owner mention (SF-020). It authorizes nothing else. It never merges a PR itself.
4. Implement every stop condition and `--max N` (default 1). Stop conditions: no ready task, `main` red, three PRs parked, the same failure after three fix attempts, a PR at the review round limit, a usage limit hit, and `/factory stop`.

**Criteria:**
- AC-01: Two dependent tasks complete in order with `--max 2` (AL-09).
- AC-02: After interrupting mid-task, a new session continues the same branch and PR (AL-09).
- AC-03: A parked PR does not stop an independent task; a red `main` stops everything.
- AC-04: Each stop condition in step 4 stops the loop and writes a reason to the activity log. A `/factory stop` during a step ends the loop after that step.

**Verification:** Two throwaway docs tasks in a test repository, including one interruption. For AC-04, one seeded scenario per stop condition.
