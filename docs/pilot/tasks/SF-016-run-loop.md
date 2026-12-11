---
id: SF-016
risk: high
change_type: integration
depends_on: [SF-013, SF-014, SF-018]
release_target: none authorized yet
---
# SF-016 · The run loop

**Outcome:** The factory works through ready tasks in the background until it has to stop.

**Scope:** New skill `factory-run` and its schedule, following the [background loop](../../design/BACKGROUND-LOOP-SPEC.md). The next tasks come from the SF-018 snapshot; there is no separate picker skill.

1. Each wake: claim an exclusive loop lease (with stale-lease recovery), refresh the snapshot, advance each task in progress by one action, then start the tasks in `next` only after recording an atomic task/PR claim. Each task gets its own thread and worktree, [named after its branch](../../design/BACKGROUND-LOOP-SPEC.md#worktree-names). At most two tasks are in progress, and only one PR at a time is updated from `main`, reviewed and merged.
2. Before building, run `factory_task_checker`. A task that is not ready gets the `factory:needs-owner` label and a canonical question comment (Linear/GitHub) that `factory-state` reads into `needsOwner`. After building, run `factory-verify` and put each criterion's result in the PR description. A `fail` or `not tested` blocks review.
3. Run from a T3 Code scheduled task every 30 minutes in a fresh session, and wake on the T3 Code PR watch instead of polling. Write one line to the activity log at each step.
4. Switching the schedule on authorizes, for the tasks it picks: starting threads and worktrees, creating the branch `factory/<ID>-<slug>`, commit, push, PR, thread replies, resolving a thread once a pushed fix covers it (SF-013 step 5), Linear status updates, delegating Codex review (SF-014), applying the `factory:needs-owner` label, mentioning the owner on GitHub, enabling auto-merge once SF-017 allows it, and removing a finished task's worktree when it has no unsaved changes. It authorizes nothing else. It never merges a PR itself.
5. Stop conditions: no ready task, `main` red, three PRs parked, the same failure after three fix attempts, a PR at the review round limit, a usage limit hit, and `/factory stop`.

**Criteria:**
- AC-01: Two dependent tasks complete in order (AL-09).
- AC-02: After interrupting mid-task, a new session continues the same branch and PR (AL-09).
- AC-03: A parked PR does not stop an independent task; a red `main` stops everything.
- AC-04: Each stop condition in step 5 stops the loop and writes a reason to the activity log. A `/factory stop` during a step ends the loop after that step.
- AC-05: Two independent tasks build at the same time and merge one after the other.
- AC-06: A deliberately vague task is parked before any code is written.

**Verification:** Throwaway docs tasks in a test repository, including one interruption, one pair of independent tasks, and two overlapping wakes proving no duplicate task start. For AC-04, one seeded scenario per stop condition. For AC-06, seed a task with a vague criterion/missing verification and confirm `factory_task_checker` returns `not ready` and the loop labels `factory:needs-owner` before any build branch/commit.
