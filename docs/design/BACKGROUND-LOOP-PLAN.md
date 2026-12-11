# Background loop implementation plan

> **Status:** Current plan, updated 11 Dec 2026. See [progress](#progress).  
> **Spec:** [BACKGROUND-LOOP-SPEC.md](BACKGROUND-LOOP-SPEC.md) · **Loop rules:** [LOOP-SPEC.md](LOOP-SPEC.md)

## Progress

| Plan task | Task file | Status | Who acts next |
|---|---|---|---|
| 1. Decision check runs by itself | [SF-011](../pilot/tasks/SF-011-identities.md) | Works by hand; automatic runs blocked | **You** |
| 2. Close the self-merge hole | planning PR | Task files updated, waiting for a PR; policy edit not made | **You** (policy) |
| 3. Bot identities on this computer | [SF-011](../pilot/tasks/SF-011-identities.md) + token script (add to SF-011 or a follow-up task before build) | Apps exist; token script not written | Claude, then you |
| 4. Automatic review | [SF-014](../pilot/tasks/SF-014-codex-review-handoff.md) | Not started | Claude |
| 5. Automatic fixing | [SF-013](../pilot/tasks/SF-013-fix-skill.md) | Not started; can start now | Claude |
| 6. State script and run loop | [SF-018](../pilot/tasks/SF-018-factory-state.md), [SF-016](../pilot/tasks/SF-016-run-loop.md) | Not started; the state script can start now | Claude |
| 7. Prove it, then auto-merge | [SF-017](../pilot/tasks/SF-017-prove-and-enable.md) | Not started | Claude and you |
| 8. Live dashboard | [SF-019](../pilot/tasks/SF-019-live-dashboard.md) | Not started; needs [SF-004](../pilot/tasks/SF-004-dashboard-decisions.md) | You, then Claude |

## Target

You think and plan the product. The factory turns that plan into shipped, verified work.

**Target outcome**
- You give one clear goal (or approve a ready plan).
- The factory plans, splits, builds, tests, reviews, fixes, and merges the safe work.
- The factory keeps moving to the next task automatically.
- It stops only for **serious checkups** (below). Everything else is recorded and continues.

**What "most of the work" means**
| Factory does automatically | You do only when needed |
|---|---|
| Turn an approved goal into spec/tasks | Give the goal and confirm the plan once |
| Pick next ready task, create branch/worktree | Nothing |
| Implement, run local checks, open/update PR | Nothing |
| Fix CI failures and trusted review comments | Nothing unless stuck after 3 tries |
| Independent Codex review (and second opinion on risky changes) | Nothing unless reviewers disagree / risk is high |
| Merge low-risk changes after green checks + confirmed review | Nothing |
| Update task/PR/dashboard status, start next task | Nothing |
| Prepare release/verification notes | Confirm serious UAT / production release |

## Serious checkups (the only default stops)

The loop parks the work, notifies you with one clear action, and continues other independent work.

| Serious checkup | Why it stops | What you get |
|---|---|---|
| Product decision is ambiguous | Wrong build is expensive | 2-3 options + recommended default |
| Security/auth/secrets/payments/PII/data migration | Real-world risk | risk summary + exact approval needed |
| Production deploy or irreversible action | Cannot safely undo | release checklist + verify/rollback note |
| High-risk change or escalation path (`.factory/policy.yaml`) | Policy requires owner | evidence record + decision command/link |
| Two-opinion conflict (Claude vs Codex) on a risky decision | Evidence disagrees | both opinions, short diff of reasoning |
| Same failure after 3 fix attempts / `main` red / 3 parked PRs | Automation is no longer cheap | failing evidence + smallest next action |
| Acceptance/UAT that needs human judgement | "Works" is subjective (UX/copy/trust) | preview link/screenshots + pass/fail prompt |

**Not a stop:** lint/test failures with an obvious fix, review nits, rebases, stale branches, missing docs, low-risk refactors, routine dependency-safe code inside allowed paths.

## End-to-end flow (from idea to verified)

```text
You: goal / app idea
  -> Factory: short spec + plan + task split            (stops once for plan approval if new/unclear)
  -> Factory: pick next ready task
  -> Factory: check the task is clear enough (Codex task checker)
       - not ready -> park with one question -> next independent task
  -> Factory: build in worktree (Claude)
  -> Factory: check each acceptance criterion (factory-verify)
  -> Factory: open PR + run checks
  -> Factory: fix failures/comments (Claude)
  -> Factory: independent review (Codex; +Claude opinion for risky cases)
  -> Factory: decision check
       - low-risk       -> auto-merge -> main checks pass -> done -> next task
       - serious checkup -> park + notify you -> next independent task
```

**Planning rule (to save your time):** small/clear requests skip long planning and go straight to a task+PR. New products or unclear requests produce one compact plan for approval, then run unattended.

## How this fits the dashboard

The dashboard is the control room, not the engine. Both read one snapshot written by `scripts/factory-state.mjs`, under the six rules in [one derived state](BACKGROUND-LOOP-SPEC.md#one-derived-state). The dashboard is read-only and never works out a status itself.

Today `apps/dashboard` shows sample data. Task 8 replaces it with the snapshot, following [SF-019](../pilot/tasks/SF-019-live-dashboard.md).

## Skills and agents

Accuracy comes from separate checks at the points where an unattended run goes wrong, not from more agents. See [checking accuracy](BACKGROUND-LOOP-SPEC.md#checking-accuracy).

| Add or change | Why | When |
|---|---|---|
| New agent [factory_task_checker](../../.codex/agents/factory-task-checker.toml) | A vague task gets built wrong with nobody watching | File added; wired into the loop in Task 6 |
| Stronger [factory-verify](../../.claude/agents/factory-verify.md) | Passing tests is not the same as meeting the criteria | Changed; wired into the loop in Task 6 |
| New skill `factory-fix` | Fixes red checks without the owner | Task 5 |
| New skill `factory-run` | Takes one action per wake with lease/dedupe | Task 6 |

Not added: a `factory-next` skill (the next task comes from the snapshot, so a second picker could disagree), or agents for state, routing, merging or the dashboard.

## Model routing (cost/speed)

| Job | Default | Escalate when |
|---|---|---|
| Lead / routing / status | Codex small (low) | conflicting state or repeated failure |
| Search / docs / small fix | Claude Haiku/Sonnet low | task touches risky area |
| Normal build | Claude Sonnet medium | 2nd failed attempt or complex design |
| Hard bug / architecture | Claude Opus high | — |
| Routine review | Codex small/medium | risky paths or unclear evidence |
| Risky review / second opinion | Codex high + Claude Opus (independent) | disagreement => owner checkup |

Rules: Claude never reviews Claude-written work. A Claude second opinion is independent risk/design analysis only, not a code review record. Every run records model, reason, result, and cost signal.

## Safety / prerequisites

- `pull_request_target` decision workflow allowed to run (Task 1).
- Escalation paths include `scripts/**`, `AGENTS.md`, `CLAUDE.md`, `.factory/**`, workflow/decision code (Task 2).
- Factory runs under bot identities; owner `gh` auth not used by loop (Task 3).
- `factory/decision` required before auto-merge is enabled (Task 7).
- No agent merges directly; GitHub auto-merge enforces rules.
- At most two tasks in progress, each with its own worktree and PR; exclusive lease + atomic task claim, dedupe by task ID/PR.

## Implementation steps

### Task 1: Make decision check automatic
- Owner opens [Settings → Actions → Policies](https://github.com/iDorgham/Software-Factory/settings/actions/policies) and creates a policy: name `factory decision`, status **Active**, target workflow `.github/workflows/factory-decision.yml`, **Restrict events** allowing `pull_request_target`, `issue_comment`, `workflow_run`, `push`, `schedule` and `workflow_dispatch`. This is safe because the workflow runs only code from `main`.
- Agent retests on PR #18: automatic run succeeds and publishes `factory/decision`.
- Exit: automatic `pull_request_target` run is green.

### Task 2: Close self-merge hole (policy)
- Owner adds escalation paths: `scripts/**`, `docs/automation/action/**`, `AGENTS.md`, `CLAUDE.md` (and keeps `.factory/**`), bumps policy revision.
- Agent updates SF-014/SF-016 task dependencies/scope. SF-016 drops `factory-next` and allows two tasks at once; SF-015 keeps `factory-verify` instead of removing it.
- Agent adds `touches` to the open tasks that can safely run in parallel.
- Exit: a PR touching those paths cannot auto-merge.

### Task 3: Bot identities on factory machine
- Add `scripts/factory-token.mjs` (+ tests) to mint short-lived installation tokens from env key path.
- Owner stores keys outside repo; signs out personal `gh` on factory machine.
- Exit: developer can push PR branch; reviewer cannot push; owner account not active.

### Task 4: Automatic review posting
- Add `scripts/factory-evidence.mjs` (+ tests) that validates record matches current PR head and posts as reviewer.
- Update `factory-review` skill to delegate review model by risk and require two-opinion for risky decisions.
- Exit: evidence comment posted by reviewer identity for current SHA only.

### Task 5: Auto-fix skill
- Add `factory-fix` skill: read failing checks/trusted threads, fix, push once per round, reply, stop after 3 attempts per check.
- Exit: seeded failing PR becomes green or parks with evidence.

### Task 6: State + run loop
- Add `scripts/factory-state.mjs` (+ tests). A pure `deriveState(facts)` returns the whole snapshot; the script writes it to `.factory/runtime/state.json` (write a temporary file, then rename) and ignores that folder in Git.
- Snapshot shape:

```json
{
  "schema": "factory-state/v1",
  "generatedAt": "2026-12-11T18:00:00Z",
  "sources": { "github": { "ok": true, "fetchedAt": "..." }, "linear": { "ok": false, "fetchedAt": null } },
  "next": ["SF-013", "SF-018"],
  "tasks": [{ "id": "SF-013", "title": "...", "step": "Ready", "reason": "...", "needsOwner": null, "pr": null, "links": [], "lastReport": null }],
  "progress": { "done": 4, "total": 21 }
}
```

- Tests: one per step; a missing or conflicting fact gives `Unknown`, never `Done`; the activity log never changes a step; `next` is never a task with an open PR or an unfinished dependency; `next` never holds more than two minus the tasks in progress, never two tasks with overlapping `touches`, and a task without `touches` only on its own.
- Add `factory-run`: refresh the snapshot, advance each task in progress by one action, then start the tasks in `next`, each in its own thread and worktree named as in [parallel work](BACKGROUND-LOOP-SPEC.md#parallel-work). Update, review and merge only one PR at a time. Claim an exclusive loop lease and atomic task/PR claim before starting work (stale-lease recovery); dedupe by task ID/PR; 30-min schedule + PR watch wake. Before build it runs `factory_task_checker`; a `not ready` task gets the `factory:needs-owner` label and a Linear comment/GitHub issue comment containing the checker question (canonical source), so `factory-state` reads it into `needsOwner` and the snapshot shows `Needs you`. After build it runs `factory-verify` and puts the per-criterion results in the PR description; any `fail` or `not tested` blocks review.
- Write `.factory/runtime/activity.jsonl` events (start/step/result).
- Exit: two dependent tasks progress in order across interrupted wakes with no duplicate work; two independent tasks build at the same time and merge one after the other; a deliberately vague task is parked before any code is written.

### Task 7: Prove, then enable safe auto-merge
- Report-only on two real tasks; compare verdicts.
- Owner sets `mode: publish` and requires `factory/decision`.
- Enable auto-merge only for eligible low-risk PRs; everything else parks. Medium-risk needs a new decision from the owner.
- Exit: one safe task merges with no owner action; next task starts; serious checkup case parks correctly.

### Task 8: Dashboard live mode (fits the loop)
- Add a local read-only server on `127.0.0.1` that runs `factory-state.mjs` on a timer and serves `state.json` unchanged at `/state`, with the host and origin checks in SF-019.
- Replace the fixtures with that snapshot: Needs you, Now, Pipeline, History. The UI renders `step`, `needsOwner`, `next` and `progress` as given. Actions are links to GitHub or Linear.
- Exit: `/state` equals `state.json`; a GitHub change appears within 60s and an agent report within 5s; with GitHub signed out the page says unavailable and shows no old success.

## Review checklist

- [ ] A low-risk task merges without owner action.
- [ ] A risky/auth/data/payment/prod task parks with one clear owner action.
- [ ] No duplicate PR/task starts after restart.
- [ ] No agent posts approval/merge as owner.
- [ ] The dashboard and the loop read the same snapshot; the dashboard code derives no status.
- [ ] Loop continues other independent work while one item is parked.

## Non-goals (for this phase)

No more than three tasks at once, no unattended production deploy, no browser-stored secrets, no auto-merge for escalation-path changes.