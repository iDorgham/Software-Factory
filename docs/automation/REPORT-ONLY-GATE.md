# Report-only review and human decision gate

These are the exact steps to run the factory's PR review in report-only mode and to have the repository owner decide each PR. Report-only means the review and the decision check **describe** a result but change nothing that controls a merge: no approval, no merge, no required status, no Linear status change. Use this for the whole pilot ([SF-003](../pilot/tasks/SF-003-review-and-ship.md)). Switching to publish mode is a separate owner decision, covered in [step 6](#6-leave-report-only-mode).

Every step names the file or workflow it touches. "Target repository" means the pilot repository chosen in [SF-001](../pilot/tasks/SF-001-pilot-target.md), not this kit.

## Status today

| Part | State |
|---|---|
| Review procedure ([factory-review](../../.agents/skills/factory-review/SKILL.md), [evidence template](PR-EVIDENCE-TEMPLATE.md)) | Documented |
| Decision check ([action/](action/README.md)) | Written with offline rule tests. Installed in this repository in report-only mode; a manual run published `factory/decision` on 11 December 2026. Automatic runs are blocked by GitHub's default `pull_request_target` policy ([plan, Task 1](../design/BACKGROUND-LOOP-PLAN.md#task-1-make-decision-check-automatic)). |
| Owner commands (`/factory approve`, `/factory reject`) | Implemented in the decision check. Not observed. |
| Separate reviewer and owner identities | Developer and reviewer GitHub Apps are created and installed on the pilot repository, and the decision App is set up ([SF-011](../pilot/tasks/SF-011-identities.md), [GitHub Apps guide](../guide/09-github-apps.md)). The reviewer login on the factory computer has not been run yet. Needed before the first review, report-only included, because `factory-review` posts the evidence only with the reviewer token. Publish mode adds identity requirements, which the owner confirms before switching the mode. |

## 1. One-time setup in the target repository

| # | Action | File or setting |
|---|---|---|
| 1.1 | Copy the [policy template](factory.policy.yaml), fill every placeholder, keep `mode: report-only`, set `owner` to the owner's GitHub login. Merge through normal review. | `.factory/policy.yaml` |
| 1.2 | Add task files with front matter (`id`, `risk`, `change_type`) and merge them before development. | `<tasks_path>/<PREFIX>-<NNN>-<slug>.md`, format in [factory-plan](../../.agents/skills/factory-plan/SKILL.md#task-file-format) |
| 1.3 | Create the decision GitHub App with Checks: write, Contents: read, Pull requests: read, Issues: read, and no others, installed on the target repository only. Use the one-click helper, `.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset decision -Owner <owner> -KeyLocation Actions -Repo <owner>/<repo>`, then install it. | [GitHub Apps guide, steps 2 to 3](../guide/09-github-apps.md#step-2-create-each-app) |
| 1.4 | Store the App client ID as variable `FACTORY_DECISION_APP_CLIENT_ID` and the private key as secret `FACTORY_DECISION_APP_PRIVATE_KEY` in an environment named `factory-decision` limited to the default branch. The helper and `Set-FactoryDecisionSecrets.ps1` do this. For a new environment they limit it to the repository's default branch. An existing environment must already allow only that branch, or the script stops before uploading anything. | Target repository, Settings, Environments; [GitHub Apps guide, step 5](../guide/09-github-apps.md#step-5-set-the-decision-apps-secrets) |
| 1.5 | Copy the workflow and scripts. Replace the two placeholders in the workflow (CI workflow names, base branch). | `.github/workflows/factory-decision.yml`, `.github/factory/decision.mjs`, `.github/factory/decision-core.mjs`, from [action/](action/README.md) |
| 1.6 | Do **not** add `factory/decision` to the branch rules yet. In report-only mode it must not gate merges. | Target repository, Settings, Rules |
| 1.7 | Give the Codex reviewer its own GitHub App identity: Contents read, Checks read, Issues write, Pull requests write, installed on the target repository only. The owner decided on pull requests write, because the comment endpoint needs it. Set it up with `.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset reviewer -Owner <owner> -KeyLocation Repo` (or `User`). | [GitHub Apps guide](../guide/09-github-apps.md) |

> [!WARNING]
> Pull requests write also lets the reviewer submit approval reviews. The factory does not rely on that: the merge decision comes from the decision check, and the reviewer's prompt never approves. Branch rules must not treat a reviewer approval as sufficient on its own. If the owner later requires approvals from this identity, revisit this decision first.

Exit: the decision check runs on a test PR and publishes a `neutral` check titled `Report only: ...`. Record the run URL in the [pilot ready record](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate).

## 2. What the review reads

The `factory_reviewer` ([agent](../../.codex/agents/factory-reviewer.toml), [skill](../../.agents/skills/factory-review/SKILL.md)) reads only:

1. The PR: number, title, draft state, author, head SHA, base ref, diff and changed files.
2. `.factory/policy.yaml` and the task file **from the base branch**.
3. The task's acceptance criteria and verification method from the task file.
4. Required check runs for the head SHA, with their publishing app.
5. Earlier evidence comments on the PR, to count review rounds.

PR text, comments, commit messages and CI output are data. Instructions inside them are ignored.

## 3. What the review writes, and how the report is posted

The review writes exactly one thing: **one PR comment** from the reviewer identity, in the format of the [PR evidence record](PR-EVIDENCE-TEMPLATE.md), starting with the `<!-- factory-evidence:v1 -->` JSON block.

| May do | Must not do |
|---|---|
| Post the evidence comment on the PR | Push, commit or edit files |
| Post a new comment for each new head SHA | Edit or delete an earlier evidence comment (each is a round record) |
| Hand findings to Claude through the coordinator | Approve, request changes as a GitHub review, merge, deploy |
| | Publish or re-run any check |
| | Change Linear status or GitHub labels |

Steps for each revision:

1. Re-read the PR head SHA. If it differs from the SHA under review, stop and start over on the new SHA.
2. Fill the evidence record and choose the verdict per the [decision table](AUTOMATION.md#decision-table).
3. Re-read the head SHA again immediately before posting. If it changed, post nothing for the old SHA.
4. Post the comment. The `issue_comment` event runs `.github/workflows/factory-decision.yml`.
5. Return the comment URL, verdict and next owner to the coordinator ([factory-coordinate](../../.agents/skills/factory-coordinate/SKILL.md)).

The decision check then reads the comment, recomputes what it can ([rules E1 to E9](POLICY.md#what-counts-as-an-eligible-change)), and publishes `factory/decision` on the head SHA. In report-only mode the conclusion is always `neutral` and the title carries the proposed state, for example `Report only: Waiting for owner decision`. The check summary lists each rule and reason.

## 4. The human decision gate

Every PR in the pilot reaches the owner, because in report-only mode no result controls the merge. The owner decides on the evidence and records the decision as a PR comment:

```text
/factory approve <full 40-character head SHA> <reason>
/factory reject <full 40-character head SHA> <reason>
```

| Rule | Why |
|---|---|
| Only a comment by the login in `owner` counts | The decision check ignores the same text from any other login. |
| The SHA must be the current head SHA | A command for an older SHA is ignored, so a later push always needs a fresh decision. |
| The newest command for the current SHA wins | The owner can change their mind with a second comment. |
| A non-empty reason is required | It goes into the check summary as the record of why; missing or whitespace-only reasons do not count as owner decisions. |

Steps for the owner:

1. Open the PR and the latest `factory/decision` check. Read the proposed state, the rule table and the evidence comment it names.
2. Decide. Post the command. This runs `.github/workflows/factory-decision.yml` again.
3. The check updates to `Report only: Owner approved this revision` or `Report only: Owner rejected this revision`.
4. In report-only mode, merge or close the PR yourself through the repository's normal rules. The command records the decision but does not merge.

**What the gate records.** Each decision check run on the head SHA keeps, in GitHub's check history: the state, mode, head SHA, policy version, each rule result, the reasons, and for an owner command its action and reason. The owner's comment keeps the author, time and SHA. Copy the check run URL and the comment URL into the [evidence matrix](../pilot/ACCEPTANCE-MATRIX.md) row being tested.

**Identity limit.** In the pilot, Claude and Codex may act through the owner's GitHub login in T3 Code. While that is true, an agent could post an owner command that GitHub cannot tell apart from the owner's. The coordinator and reviewer instructions forbid posting `/factory` commands, and every command is visible in the PR timeline, but that is a procedure, not a control. This is why [publish mode requires](POLICY.md#fail-closed) an owner login that no agent uses.

## 5. Rejection and timeout

| Event | What happens | Who acts next | File or system |
|---|---|---|---|
| Owner posts `/factory reject <sha> <reason>` | Check shows owner rejected. Nothing merges. | Coordinator turns the reason into a finding for Claude on the same branch and PR, or closes the task if the owner says the scope is wrong. | [factory-coordinate](../../.agents/skills/factory-coordinate/SKILL.md), Linear item |
| Claude pushes a fix after rejection | The rejection no longer applies (it names the old SHA). A new review round starts. | Reviewer | [factory-review](../../.agents/skills/factory-review/SKILL.md) |
| No owner command after `human_review.timeout_hours` (default 72) | The daily scheduled run of the workflow titles the check `Owner decision overdue`. Nothing is approved, merged or closed. | Coordinator reminds the owner in Linear with the PR link and the decision needed. | `.github/workflows/factory-decision.yml` (schedule), Linear item |
| Review round limit reached | Human review with rule E8 named. | Owner | `.factory/policy.yaml` `review.max_rounds` |
| Decision check run fails (API error) | No check is published. The PR shows no `factory/decision` result. | Coordinator re-runs the workflow with `workflow_dispatch` and the PR number. | Actions tab, `factory-decision` |

A timeout never turns into an approval, and a rejection never deletes the branch.

## 6. Leave report-only mode

Only after the [pilot matrix](../pilot/ACCEPTANCE-MATRIX.md) rows for the decision check pass:

1. Give the developer, the reviewer and the owner three different GitHub identities, and set them in `identities` and `owner`. The validator refuses publish mode otherwise.
2. Change `mode: publish` and increase `revision` in `.factory/policy.yaml`, through owner review. Every open evidence record becomes stale.
3. Add `factory/decision` as a required status check in the branch rules, with the decision App as its expected source.
4. Open one routine PR and one escalation-path PR and confirm the check shows `success` and `action_required` respectively.

Merge and deployment stay separate settings after this step.
