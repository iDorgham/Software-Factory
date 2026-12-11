# Software Factory: specs, tasks and bots

Background for the bot-auth skill. It explains how the factory moves work from a spec to a merged PR, and which identity each bot may use at each step. Read the linked source documents for full detail. Where this file and a source disagree, the source wins.

## How work moves

| Stage | Who | Output | Source |
| --- | --- | --- | --- |
| 1. Plan | Claude (`factory-planner`, factory-plan) | Spec, plan, optional design, task files | [factory-plan](../../factory-plan/SKILL.md) |
| 2. Ready | Codex (`factory_coordinator`, factory-coordinate) | A task whose dependencies are met, checked by `factory_task_checker` | [factory-coordinate](../../factory-coordinate/SKILL.md) |
| 3. Build | Claude (`factory-developer`, factory-develop) | Branch `factory/<ID>-<slug>` in its own worktree, draft PR titled `[<ID>] …` | [factory-develop](../../factory-develop/SKILL.md) |
| 4. Verify | `factory-verify` | Test, build and kit check results | `.claude/agents/factory-verify.md` |
| 5. Review | Codex `factory_reviewer` (factory-review) | One evidence comment per head SHA, starting with `<!-- factory-evidence:v1 -->` | [factory-review](../../factory-review/SKILL.md) |
| 6. Decide | Owner-controlled GitHub Action publishes `factory/decision` | Proposed state. Report-only today, so it cannot block a merge. | [AUTOMATION.md](../../../../docs/automation/AUTOMATION.md) |
| 7. Owner | The repository owner's own login | `/factory approve <sha> <reason>` or `/factory reject <sha> <reason>` on a PR in human review | [REPORT-ONLY-GATE.md](../../../../docs/automation/REPORT-ONLY-GATE.md) |
| 8. Ship | Codex (factory-publish, factory-ship) | Merge and release under the repository's own rules | [factory-ship](../../factory-ship/SKILL.md) |

Claude never runs factory-review, never posts an evidence record, and never approves. Those belong to Codex's reviewer role.

## Specs and task files

**Spec files.** A new repository gets `SPEC.md`, `PLAN.md`, and optionally `DESIGN.md` when a design choice needs a decision. Use the repository's own spec format when it has one. The template is [SPEC-TEMPLATE.md](../../factory-plan/SPEC-TEMPLATE.md).

**Task files.** One file per reviewable change, in the policy's `repository.tasks_path` (default `tasks/`).

- File name: `<PREFIX>-<NNN>-<slug>.md`, for example `SF-013-fix-search.md`.
- Front matter the decision check reads:

  ```yaml
  id: SF-013                 # canonical task ID, never reused or renumbered
  risk: low                  # low | medium | high
  change_type: bugfix        # must be in eligible.change_types, or the PR is not eligible
  depends_on: []
  touches: ["apps/web/**"]   # paths the task changes; leave out and it never runs in parallel
  release_target: preview
  ```

- Body: `Outcome`, `Scope`, `Criteria` (AC-01 …, each with an observable result) and `Verification` (a command or manual check for each criterion).

**Rules that matter for bots:**

- Task files must be on the **base branch**. A task file that exists only on a PR branch fails rule E1.
- A task that touches an escalation path, or declares `risk: medium` or `high`, goes to the owner.
- After a task is merged, its `risk` and `change_type` change only through a planning PR the owner merges.
- Never renumber or reuse an ID, even for a dropped task.

## Eligibility rules (what the decision check verifies)

A PR is eligible for automatic confirmation only when every rule holds for the reviewed head SHA, judged against the base-branch policy.

| Rule | Requirement |
| --- | --- |
| E1 | Title starts with `[<ID>]`, one task file with that ID exists on the base branch, and it says `risk: low`. |
| E2 | `change_type` is in the allowed list. |
| E3 | Every changed path, including renamed old names and deleted files, matches an allowed glob and no escalation glob. |
| E4 | The diff stays within the file and line limits. |
| E5 | No dependency manifest changes. |
| E6 | No escalation trigger fires, and no test file is deleted. |
| E7 | Not a draft, same-repository branch, and the developer identity is the author. |
| E8 | The PR is within the review round limit. |
| E9 | The evidence comment was posted by the reviewer identity, which is neither the author nor the developer. |

Escalation triggers always go to the owner: authentication and permissions, secrets and key material, migrations, payments, infrastructure and `.github/**`, new dependencies, `CODEOWNERS`, `.factory/**`, task files, the factory skill and agent files, client or production data, deleted or skipped tests, and any `risk: medium` or `high` task.

**Fail closed.** The check returns no success when the policy is missing, unparseable, has `schema` other than `1`, or still holds a placeholder such as `OWNER/REPO`, `GITHUB-LOGIN` or `APP-SLUG`. It also fails when a required check is missing or stale, or the evidence comment is for another SHA or was posted by the wrong identity.

## Bots and identities

Each role uses a separate identity. The trust boundary exists because Codex reads untrusted PR content, so the identity that reads it must not be able to approve or merge.

| Identity | Who uses it | Allowed | Never allowed |
| --- | --- | --- | --- |
| Developer | Claude, through T3 Code | Push the task branch, open and update the draft PR | Review, confirm, approve, merge, deploy |
| Reviewer | Codex `factory_reviewer`. In this project, GitHub App `factory-reviewer-idorgham[bot]` | Read code, PRs and checks. Post the evidence comment (issues: write). | Push, publish any check, approve, merge, deploy |
| Decision publisher | GitHub App installed by the owner. Its key lives only in the Action's secrets. | Publish `factory/decision` (checks: write) | Push, comment, approve, read secrets beyond its own key |
| Owner | The repository owner's own login, used by no agent | `/factory approve` and `/factory reject` on the current SHA | Delegate the login to any agent |

**Why separate identities matter.** The policy validator refuses `mode: publish` unless developer, reviewer and owner are all different. If Claude and Codex share one login, rule E9 cannot hold, so every PR goes to the owner. That is the safe result, but it means the automation gives no benefit. When an agent can act as the owner's login, the owner gate is only a procedure, not a control.

**Reviewer permissions.** The issue-comment endpoint returned 403 with `pull_requests: read`, and the comment succeeded with `pull_requests: write`. The owner decided on read and write, so the reviewer App, its login script and the policy all use `pull_requests: write`. Contents stay read-only, and the decision check, not the reviewer, publishes the check. The gate guide's older reading, which excluded PR write, is superseded.

> **Status:** the owner decided the reviewer scope. The policy still carries a comment that calls it an accepted deviation. Rewording that comment is an owner PR, and it changes no permission. Any future change to the scope is the owner's decision, made in the policy and in the App settings.

## Current status

- The decision check is installed in this repository in **report-only** mode. A manual run published `factory/decision` on 11 December 2026. Automatic runs are blocked by GitHub's default `pull_request_target` policy, which the owner must change under Settings → Actions.
- The background loop is planned, not running. See [BACKGROUND-LOOP-SPEC.md](../../../../docs/design/BACKGROUND-LOOP-SPEC.md).
- Target repositories need a real `.factory/policy.yaml` on their base branch. Without one, nothing is eligible.

## Checklist before adding or changing a bot

1. Which role does the bot play: developer, reviewer, decision publisher, or something new? If new, the policy needs a new identity, and that change goes through owner review.
2. Is its identity different from every other identity in `.factory/policy.yaml`?
3. Does it need read only, or one named write scope for one task? Remember that PR write allows approvals.
4. Is it installed on the one repository it needs?
5. Is its key where its key location says: `.secrets/<role>/<role>-auth-key.pem` for Repo, `%USERPROFILE%\.factory\bot-keys\<role>\` for User, or only in the `factory-decision` environment for the decision App (Actions, no local copy)? A bot that logs in from this machine (reviewer, developer, or a custom one) needs its login script in `.secrets/<role>/`. The decision App is never logged in locally, so it needs no login script.
6. Does the script request only the scopes the role's table allows?
7. Does `git status` stay free of `.secrets/`?
