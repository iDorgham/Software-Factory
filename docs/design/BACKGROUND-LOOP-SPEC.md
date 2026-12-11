# Background loop

**Status:** Current direction, planned and not running yet (updated 11 Dec 2026). Extends [LOOP-SPEC.md](LOOP-SPEC.md); where the two differ, this one wins for the background-loop phase. Steps are in the [implementation plan](BACKGROUND-LOOP-PLAN.md).

## Target

You think and plan the product. The factory does the execution loop: plan -> build -> check -> review -> merge -> verify -> next task. It stops only for serious checkups.

## Decisions (owner)

| Question | Answer |
|---|---|
| How does the loop start? | By itself, in the background (T3 schedule + PR wake). |
| What merges without the owner? | Low-risk safe changes first (approved). Medium-risk safe changes may follow only after Task 7 proof and explicit policy update. High-risk/escalation paths never auto-merge. |
| What happens after a merge? | The next ready task starts automatically. |
| Which models? | Best Claude/Codex model per job in T3 Code; two independent opinions for risky decisions. |
| Bot accounts | Owner sets up with guidance, then tests. |

## How it runs

A T3 Code scheduled task runs every 30 minutes in a fresh session. A PR watch also wakes the loop when checks finish or a PR merges. Each wake claims an exclusive loop lease (with stale-lease recovery), reads GitHub and the task files, takes the next action from [the loop table](LOOP-SPEC.md#one-loop-with-state-read-from-github), writes status, releases the lease, and ends. The computer must be on with T3 Code running.

The loop continues work already in progress before it starts more. Parked work does not block unrelated ready tasks.

## Parallel work

Each task gets its own T3 Code thread, worktree and branch, so up to two tasks run at once. Raise it to three once two work reliably.

| Rule | Why |
|---|---|
| Two tasks run together only if neither depends on the other and their `touches` paths do not overlap. A task without `touches` runs alone. | Avoids merge conflicts and building on unfinished work |
| Build in parallel, merge one at a time. Only the PR next in line is updated from `main`, reviewed and merged. | `main` requires up-to-date branches, and updating a branch voids its review |
| One lead session decides what starts; task start requires an atomic "not started" claim recorded in state before launch. | Two leads/wakes would start the same task twice |
| No second task starts while T3 Code reports severe disk pressure. | Each worktree installs its own packages |
| A finished task's worktree is removed if it has no unsaved changes. | Stops folders piling up |

Worktrees separate files only. Ports, local databases and the Git stash are shared, so leave `touches` out of a task that needs one of them.

### Worktree names

T3 Code names a worktree folder after the branch it is created with, so the loop names the branch at creation and all three match:

| Branch | Folder | Thread title |
|---|---|---|
| `factory/SF-013-fix` | `factory-SF-013-fix-<random id>` | `SF-013 · Fix failures` |

It starts each build with `t3_thread_launch` and `workspaceStrategy: { "type": "worktree", "branch": "factory/SF-013-fix", "baseRef": "origin/main", "startFromOrigin": true }`. Keep the slug short: the folder shows only about the first 23 characters of the branch.

## Serious checkups (only stops)

| Checkup | Default action |
|---|---|
| Ambiguous product decision | Park, ask owner with options |
| Security/auth/secrets/payments/PII/data migration | Park for owner |
| Production deploy / irreversible action | Park for owner |
| High-risk or escalation-path change (`.factory/policy.yaml`) | Park for owner |
| Claude vs Codex disagreement on risky decision | Park, show both opinions |
| Same failure after 3 attempts / `main` red / 3 parked PRs | Park, notify owner |
| Human-judgement UAT | Park with preview/evidence |

## Which model does what

The lead session picks per job. Starting values (tune from results):

| Job | Provider/model | Effort |
|---|---|---|
| Lead: pick task, route, record | Codex `gpt-6-luna` | low |
| Search, status, docs | Claude Haiku 5.5 | low |
| Normal coding/fixes | Claude Sonnet 5.5 | medium |
| Hard bug/design/2nd failed attempt | Claude Opus 5.5 | high |
| Review low-risk | Codex `gpt-6-luna` | medium |
| Review anything else/risky | Codex `gpt-6.2-sol` | high |

**Two opinions:** for design, login, secrets, payments, data, or risky architecture, get an independent Codex review plus an independent Claude Opus risk/design opinion (not a review of Claude-built code). Agreement continues only when policy allows auto-merge. Disagreement parks for owner. Claude never reviews Claude work and never posts the review record.

## What merges by itself

Safe change + required checks green + confirmed independent review + decision check pass + no escalation trigger = eligible for GitHub auto-merge. No agent calls merge.

**Phase 1 (now):** low-risk only.  
**Phase 2 (after proof + policy change):** medium-risk safe changes may auto-merge; high-risk and escalation paths still park.

Everything parked gets a notification with the exact owner action (GitHub PR/issue mention when a PR/issue exists; otherwise a local dashboard "Needs you" item + activity-log entry). The loop moves to the next independent task.

## One derived state

The loop and the dashboard must never disagree, so only one piece of code decides what is happening.

```text
task files + GitHub + Linear      (facts)
              |
      scripts/factory-state.mjs   (the only code that decides)
              |
  .factory/runtime/state.json     (one snapshot)
         /            \
   the loop        the dashboard
   acts on it      shows it
```

1. Only `factory-state.mjs` decides a task's step, whether it needs you, which tasks can start next, and the progress counts.
2. The loop and the dashboard read that snapshot. Neither works any of it out again.
3. Facts come from task files on `main`, GitHub and Linear. The activity log only shows what an agent last reported; it never changes a step.
4. A missing, unreadable or conflicting fact gives `Unknown`, and the dashboard shows `Unknown`. Nothing is filled in.
5. The dashboard is read-only. You act on GitHub or Linear through its links, and the next snapshot picks the change up. It has no status buttons.
6. The dashboard calculates one thing itself: how old the snapshot is. An old snapshot shows as "not updating", never as running or successful.

A step is one of `Ready`, `Build`, `PR`, `CI`, `Fix`, `Review`, `Merge`, `Done`, `Needs you` or `Unknown`. `Done` means merged and the checks on `main` passed for that merge.

The dashboard shows four areas from the snapshot: **Needs you** (reason, exact action, link), **Now** (every task in progress and its last report with its age), **Pipeline** (every task's step and evidence links) and **History**.

## Checking accuracy

Whoever produces something does not check it.

| Moment | Checked by | New or existing |
|---|---|---|
| Before building: is the task clear enough? | Codex `factory_task_checker` | New |
| After building: does each criterion really pass? | Claude `factory-verify` | Existing, now checks criteria |
| On the PR: independent review | Codex `factory_reviewer` | Existing |
| Risky change: second opinion | A delegated Claude Opus run, no new agent | — |

The loop also needs two new skills, `factory-fix` and `factory-run`. State, routing and merging need no agent: a script derives state and GitHub merges.

## Safety gaps to close before auto-merge

| Gap | Fix |
|---|---|
| Factory machine signed in as owner | Run factory under separate identity; owner approves from github.com |
| `factory/decision` not required / policy can block auto runs | Fix Actions policy (Task 1), require decision check before enabling auto-merge (Task 7) |
| Reviewer key on same machine as developer | Accept for low-risk phase 1, or move review to GitHub Actions |
| `scripts/**` / agent instructions eligible for self-merge | Add escalation paths in policy (Task 2) |

## Bot accounts (observed 11 Dec 2026)

| Identity | Observed | Next test |
|---|---|---|
| `factory-developer` | Opened PR #15 | — |
| `factory-reviewer` | Commented on PRs #15/#16 | Push must be refused |
| `factory-decision` | Manual run published `factory/decision` on PR #18 | Auto run after Actions policy fix |

## Build order

See [BACKGROUND-LOOP-PLAN.md](BACKGROUND-LOOP-PLAN.md) for Tasks 1-8 (decision auto-run, policy hardening, bot identity, review posting, auto-fix, state+loop, prove/enable, dashboard live mode).

## Non-goals

More than three tasks at once, unattended production deploy, browser-stored secrets, auto-merge for escalation-path/high-risk changes.
