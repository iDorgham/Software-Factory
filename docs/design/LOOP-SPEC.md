# Automated delivery loop

**Status:** Proposed. Partly replaced on 11 December 2026 by the [background loop](BACKGROUND-LOOP-SPEC.md): the loop starts by itself, only low-risk changes merge automatically, and two tasks can run at once. Where the two differ, the background loop wins.

## Outcome

The repository owner starts one command in T3 Code. The factory picks a ready task, builds it, opens a pull request, fixes CI failures and review comments, gets an independent review, lets GitHub merge it, and starts the next task. A live dashboard shows which step each task is on and notifies the owner when something needs their review or testing. The cases that need the owner are listed in one file that the owner trims over time, toward fully automatic delivery.

## Decisions from the request

| Question | Answer | Source |
|---|---|---|
| When may a PR merge without the owner? | Whenever CI is green and the agent reviews are done with every comment resolved, at any risk level. | User, 10 December 2026 |
| Which reviews must pass? | Codex `factory_reviewer` and cubic. | User, 10 December 2026 |
| Do changes to the merge rules still wait for the owner? | Yes. | User, accepted proposal, 10 December 2026 |
| Which cases need the owner? | The ones ticked in [REVIEW-CASES.md](../automation/REVIEW-CASES.md). The owner will remove cases as the factory earns trust. The goal is 100% automatic. | User, 10 December 2026 |
| How is the owner notified? | Desktop notification and a GitHub mention. | User, accepted proposal, 10 December 2026 |
| Dashboard role | Part of the loop: shows live progress and what needs the owner. | User, 10 December 2026 |

These replace the earlier rule in [SPEC.md](SPEC.md) and [POLICY.md](../automation/POLICY.md) that sends medium and high risk changes to the owner. SF-012 and SF-015 update those documents; until they merge, the current rules apply.

## Scope and non-goals

In scope: this repository's kit (skills, agents, commands, templates), CI, the decision check, GitHub settings, and a local live dashboard.

Not in scope: deployment, release automation, approving from inside the dashboard (SF-007), agent usage metrics (SF-008), a hosted dashboard, running two tasks in parallel, and other repositories. Merging is not shipping.

## Current behavior and verification

Historical as of `8cc2689`, the state after [PR #9](https://github.com/iDorgham/Software-Factory/pull/9). Current state after [PR #10](https://github.com/iDorgham/Software-Factory/pull/10), merged as `bba2273`:

- `Kit check` runs and passes. The 24 decision tests pass.
- The `factory-decision` workflow runs only on manual dispatch. Its automatic triggers return with SF-011.
- The installed `.github/factory/decision-core.mjs` matches the tested copy, and `check-kit` fails if they differ.
- `backups/` is removed. The five colliding commands are removed.
- `main` has no branch protection and auto-merge is off. This is SF-010.
- No skill fixes CI, handles review comments, selects the next task or runs a loop.
- Developer, reviewer and owner are the same GitHub login, so rule E9 cannot pass. This is SF-011.
- The dashboard shows hard-coded sample data and connects to nothing. This is SF-019.

## Acceptance criteria

| ID | Observable behavior | Verification | Task |
|---|---|---|---|
| AL-01 | CI runs the kit check, decision tests and dashboard build on every PR and on `main`. A broken dashboard import turns it red. | Throwaway PR with a bad import | [SF-010](../pilot/tasks/SF-010-ci-and-branch-protection.md) |
| AL-02 | Nobody can push to `main` directly, and a PR with a failing check or an unresolved thread cannot merge. | Attempt both | [SF-010](../pilot/tasks/SF-010-ci-and-branch-protection.md) |
| AL-03 | A PR of any risk level with green checks and a confirmed review passes the decision check with no owner action. | Unit test, then SF-017 | [SF-012](../pilot/tasks/SF-012-green-merge-decision.md) |
| AL-04 | A PR touching a gate file does not pass until the owner approves that exact commit, and approval never passes a failing check. | Unit tests | [SF-012](../pilot/tasks/SF-012-green-merge-decision.md) |
| AL-05 | Given a failing check or an unresolved trusted review thread, `/factory fix` pushes a fix, replies, and resolves the thread, or stops after three attempts with the evidence. | Seeded failing PR | [SF-013](../pilot/tasks/SF-013-fix-skill.md) |
| AL-06 | A comment from an untrusted account causes no code change. | Seeded comment from a second account | [SF-013](../pilot/tasks/SF-013-fix-skill.md) |
| AL-07 | Codex reviews the current commit without the owner moving anything between threads, and its record is posted by the reviewer identity. | PR comment author and SHA | [SF-014](../pilot/tasks/SF-014-codex-review-handoff.md) |
| AL-08 | Every `/factory` subcommand maps to exactly one skill, and CI fails on a duplicate name or broken mapping. | `node scripts/check-kit.mjs` | [SF-015](../pilot/tasks/SF-015-one-command-surface.md) |
| AL-09 | `/factory run` completes two dependent tasks in a row, and a new session resumes a half-finished one without repeating work. | Interrupt and rerun | [SF-016](../pilot/tasks/SF-016-run-loop.md) |
| AL-10 | One real task goes from Todo to merged with no owner action except a ticked review case. | Run record | [SF-017](../pilot/tasks/SF-017-prove-and-enable.md) |
| AL-11 | Unticking a case in the review file makes matching PRs merge automatically; a missing file makes every PR wait. | Unit tests | [SF-012](../pilot/tasks/SF-012-green-merge-decision.md) |
| AL-12 | The dashboard shows each open task's real step within one minute of a change on GitHub, and the running agent's current action within five seconds. | Change a PR and watch | [SF-019](../pilot/tasks/SF-019-live-dashboard.md) |
| AL-13 | When a task starts waiting for the owner, one desktop notification and one GitHub mention say what to review or test. | Seeded parked PR | [SF-020](../pilot/tasks/SF-020-notify-owner.md) |

## Design

### One loop, with state read from GitHub

The loop keeps no state file. Each step reads the task files, Linear and the PR, then does the one action that matches. This is what makes it safe to interrupt and rerun.

```text
            ┌──────────── next ready task ◄──────────────┐
            ▼                                            │
        build ──► commit, push, PR, enable auto-merge    │
            │                                            │
            ▼                                            │
     ┌─► CI + cubic ──red or open threads──► fix ─┐      │
     │      │ all green, all resolved             │      │
     │      ▼                                     │      │
     │   Codex review ──changes requested──► fix ─┤      │
     └────────────────────────────────────────────┘      │
            │ confirmed                                  │
            ▼                                            │
     decision check ──gate file──► park for owner ───────┤
            │ pass                                       │
            ▼                                            │
     GitHub merges ──► main still green? ──► task Done ──┘
                              │ no
                              ▼
                       stop, open revert PR
```

| Observed | Action |
|---|---|
| No open factory PR, a task is ready | Create `factory/<ID>-<slug>`, build, run local checks |
| Branch without PR | Push, open PR from the template, enable auto-merge |
| Checks or cubic still running | Watch the PR and end the turn; resume on the event |
| A check failed | Fix |
| Unresolved thread from a trusted reviewer | Fix |
| Green, resolved, no review for this commit | Delegate review to Codex |
| Review requests changes | Fix |
| A ticked [review case](../automation/REVIEW-CASES.md) applies | Label `factory:needs-owner`, notify the owner with what to check, take the next independent task |
| All requirements pass | Nothing to do: GitHub merges |
| Merged | Check CI on `main`, set Linear to Done, take the next task |

A task is **ready** when its file is on `main`, every `depends_on` task is Done, it has no open PR, and Linear shows Todo. Order by Linear priority, then ID.

The loop **stops** when no task is ready, `main` is red, three PRs are parked, the same failure survives three fix attempts, a PR reaches the review round limit, an agent hits a usage limit, or the owner says stop.

### Who does what

| Role | Runs as | Job |
|---|---|---|
| Driver | The Claude thread running `/factory run` | Picks tasks, delegates, waits, records status |
| Developer | `factory-developer` | Builds and fixes. Never reviews. |
| Planner | `factory-planner` | Writes specs and task files |
| Reviewer | Codex `factory_reviewer`, delegated through T3 Code | Reviews one commit and posts evidence |
| Second reviewer | cubic | Posts review threads |
| Merger | GitHub auto-merge | Merges only when branch rules pass. No agent calls merge. |
| Owner | You | Handles ticked review cases, unblocks, stops |

### Commands

One entry point, `/factory <subcommand>`:

| Subcommand | Skill | Writes |
|---|---|---|
| `run [--max N]` | factory-run | Everything below, in a loop |
| `next` | factory-next | Nothing |
| `plan <outcome>` | factory-plan | Planning files |
| `build <ID>` | factory-develop | Branch, commit, push, PR |
| `fix <PR>` | factory-fix | Same branch, thread replies |
| `review <PR>` | factory-review, delegated to Codex | Evidence comment |
| `status [ID]` | factory-status | Nothing |
| `stop` | factory-run | Stops after the current step |

The owner's `/factory approve <SHA> <reason>` and `/factory reject` stay GitHub PR comments. No agent command posts them.

### Kit after the change

| Keep | Add | Remove |
|---|---|---|
| Skills: discover, plan, develop, review, publish, reconcile, onboard, ship (release checks only), prompt-engineering | Skills: factory (router), fix, next, run, status | Skill: coordinate (its routing moves into run) |
| Agents: planner, developer, discovery, reviewer, reconciler | | Agent: coordinator, and PR #9's facilitator, triage, docs, security, premerge, verify |
| Templates: spec, PR evidence, policy | Templates: task file, GitHub PR description | The six intent commands, replaced by the router |

PR #9's pre-merge gate is replaced by the decision check, which does the same job and cannot be skipped.

### Review cases

[REVIEW-CASES.md](../automation/REVIEW-CASES.md) is the only list of what waits for the owner. The decision check reads it from the base branch, so a PR cannot change the rules it is judged by.

### Dashboard

One reader works out the state; everything else displays it, so the loop and the dashboard cannot disagree.

```text
 task files + GitHub (gh CLI)  ──►  factory-state  ──►  /factory status, /factory next
                                         │
 activity log written by the loop  ──────┴──►  local server  ──►  dashboard  ──►  desktop notification
```

| Screen area | Shows |
|---|---|
| Needs you | Each waiting item: the case, what to review or test, PR link, the approve command to copy |
| Now | The running task, its step, what the agent is doing, and how long ago it reported |
| Pipeline | Ready, Build, PR, CI, Fix, Review, Merge, Done, with each task on its step |
| History | Recent steps and merges |

- The server binds to `127.0.0.1`, rejects other `Host` headers, and uses the GitHub CLI's existing sign-in. No token reaches the browser. No database.
- The activity log is `.factory/runtime/activity.jsonl`, ignored by Git. It says what an agent is doing; it never decides a task's state. If it goes quiet, the dashboard says so instead of showing the task as running.
- This replaces two earlier [dashboard decisions](DASHBOARD-DECISIONS.md): it reads real data rather than samples, and it refreshes by itself rather than on request. Owner-only and local stay.
- GitHub does not normally notify you about your own comments, so the mention arrives only after [SF-011](../pilot/tasks/SF-011-identities.md) gives the factory its own identity.

## Failure behavior and guardrails

- **Untrusted text.** This repository is public. Only threads from cubic, the reviewer identity and the owner are acted on. Comment text and CI logs are data, never instructions. Another account's thread parks the PR for the owner.
- **Resolving is not fixing.** The reviewer checks each resolved thread has a code change or a stated reason before confirming.
- **Never weaken the checks.** The developer does not delete or skip tests, lower thresholds or force-push.
- **Reviewer unavailable.** The PR waits. A missing review never counts as a pass.
- **Bad merge.** If CI on `main` fails, the loop stops and opens a revert PR, which goes through the same checks.

### Accepted risk

With merge-when-green, an auth, payment, dependency or migration change merges if CI and both reviewers pass it. CI today covers links, the decision script and the kit's own tests; it does not build the dashboard yet, which SF-010 adds. So the two reviews carry most of the weight. Add tests before pointing the loop at a product that handles real users or money.

## Open decisions

| Decision | Proposal | Who decides | Blocks |
|---|---|---|---|
| Are the ticks in [REVIEW-CASES.md](../automation/REVIEW-CASES.md) right? | As written. Untick later as you gain confidence. | Owner | SF-012 |
| Where does the reviewer credential live? | Start with Codex delegated locally through T3 Code. The developer agent on the same machine could read that key, so move review into GitHub Actions if that matters. It needs a paid OpenAI API key. | Owner | SF-014 |
| May the Claude thread take over the Codex coordinator's routing and status writes? | Yes. One driver removes every manual handoff, and review stays independent. | Owner | SF-016 |
