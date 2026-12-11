# Automation and PR confirmation

Codex decides whether a PR meets its task and writes the evidence record. The repository's [policy file](POLICY.md) decides whether the change is eligible. An owner-controlled GitHub Action checks the record and publishes the decision check. Start in report-only mode, then enable the decision check for eligible PRs when the pilot proves it. The exact steps for report-only review and the owner's decision are in [the report-only review and human decision gate](REPORT-ONLY-GATE.md).

## Trigger and evidence

| Event | Action |
|---|---|
| Codex marks a Linear task Ready | Preview or publish one linked issue for the task and repository, keyed by the [canonical task ID](LINEAR-HANDOFF.md#canonical-task-key). Reuse a known issue and recover partial link writes. |
| PR opens, is reopened, changes from draft, or receives a new commit | Capture the PR head SHA and base reference. Queue one assessment for that revision. Mark earlier decisions stale if the head or reviewed diff changes. |
| A required check finishes or a review finding changes | Re-evaluate current state. Coalesce duplicate events. Read the latest PR and check state from GitHub. |
| The policy file changes on the base branch | Mark every open evidence record stale and reassess. |
| Release workflow finishes | Record the deployed revision, target, and run link. Close the work only after the behavior check passes on that target. |

Use T3 Code's linked PR watcher for the pilot. For a later webhook implementation, verify event authenticity, serialize writes for each PR or task, and deduplicate deliveries. Use one evidence record per repository, PR, head SHA, and [policy version](POLICY.md#policy-version). Before acting, refresh the PR, check for new blockers, and abandon the decision if the current head or reviewed diff no longer matches. When using a merge queue or updated base, honor its required checks independently of the original PR verdict.

## Evidence required for each confirmation

1. **Identity:** repository, PR URL, canonical task ID, Linear and GitHub issue links, current head SHA, base reference and reviewed diff.
2. **Eligibility:** the result of each [eligibility rule](POLICY.md#what-counts-as-an-eligible-change) E1 to E9, and the policy version it was judged against.
3. **Acceptance:** each criterion ID, result, and a link to the test output, preview run, or observed behavior. Identify which criteria require human judgment.
4. **Checks:** each required name, trusted publisher, run URL, conclusion and revision evaluated. GitHub may evaluate CI on a generated test merge commit. Record it separately and confirm GitHub associates it with the current revision. Treat missing, pending, stale, or unexpected skipped evidence as insufficient.
5. **Review:** findings and their disposition, review round number, reviewer identity, decision timestamp and reason.

## Decision table

| Result | Condition | Action |
|---|---|---|
| Waiting | Draft PR, required evidence pending, source unavailable, or current revision changed | Wait for current evidence. A new revision gets a new review. |
| Changes requested | Reproduced defect, failed required check, unmet criterion, or unresolved blocking finding | Give Claude the failing criterion, run or reproduction link, and expected result. Reassess after revision. |
| Human review | Any eligibility rule fails, an escalation trigger fires, the review round limit is reached, a flaky or ambiguous result persists, or a criterion needs judgment | Send the repository owner a short brief with the evidence, the rule or trigger, the risk, and the exact decision requested. |
| Confirmed | Eligible under the base-branch policy, required checks current and passing, all criteria evidenced, no blocking findings, and PR ready | Write the evidence record. The decision check validates it and publishes the result. In report-only mode, show the proposed result. |

The decision check publishes these results as follows. In report-only mode every result is `neutral` with the proposed result in its title, so it can neither satisfy nor block a branch rule.

| Result | Check run in publish mode |
|---|---|
| Waiting | `in_progress`, never `neutral`, because GitHub can let `neutral` or `skipped` satisfy a required check |
| Changes requested, invalid policy, owner rejected | `failure` |
| Human review | `action_required`, titled "Owner decision overdue" after `human_review.timeout_hours` |
| Confirmed, owner approved | `success` |

The review loop has two limits from the policy: three focused attempts at the same failure, and a total number of review rounds per PR (`review.max_rounds`, default 5). Reaching either limit routes the PR to the repository owner.

## Trust boundary and identities

Codex reads untrusted input: PR bodies, diffs, comments and CI output. Anything it reads could contain instructions. So the identity that reads PR content must not hold a credential that can confirm, approve or merge.

| Identity | Who uses it | Allowed | Not allowed |
|---|---|---|---|
| Developer | Claude, through T3 Code | Push the task branch, open and update the draft PR | Review, confirm, approve, merge or deploy |
| Reviewer | Codex `factory_reviewer`, through its own GitHub App identity | Read code, PR and checks; post the evidence record as a PR comment (issues write, pull requests write, the owner's decision; everything else read) | Push, publish any check, merge or deploy. Approval reviews are possible with pull requests write, so the gate never relies on them. The reviewer must not approve or request changes through that capability, and must not merge; see the [gate guide](REPORT-ONLY-GATE.md) |
| Decision publisher | A GitHub App installed by the repository owner | Publish the `factory/decision` check from the owner-controlled Action (checks: write, contents, pull requests and issues: read) | Push code, comment, approve, read secrets beyond its own key |
| Owner | The repository owner's own login, used by no agent | Post `/factory approve <sha> <reason>` or `/factory reject <sha> <reason>` on a PR in human review | Delegate the login to Claude, Codex or T3 Code in publish mode; a missing or whitespace-only reason is ignored |

**Approval identity is never the PR author.** In T3 Code, Claude and Codex may act through the same GitHub login as the repository owner. GitHub treats that as one identity, so an approval review from it cannot satisfy a required review on its own PR. The default route is therefore a **required status check** published by the GitHub App, not a GitHub approval review. Use an approval review only when a separate eligible machine user exists, is not the PR author, and is set in `identities.approval_review`.

**The decision check is published by an owner-controlled GitHub Action.** The workflow and script are written as an installable template in [action/](action/README.md), with offline tests of the rules. They have not been installed or observed in a target repository. Its contract:

1. The workflow file lives on the default branch, under owner review through `CODEOWNERS`. A change to it is an escalation trigger.
2. It runs from the base branch definition and never checks out or runs PR code. It reads the PR only through the GitHub API.
3. It reads the policy and the task file from the base branch and recomputes E1 to E5, E7, E8, E9 and the deleted-test part of E6 itself from the API. It does not trust Codex's eligibility result for those rules. It accepts named escalation triggers and per-criterion results only from an evidence record that passes E9.
4. It checks that the evidence record names the current head SHA, repository, PR, task and current policy version, and that every required check passed on that SHA from its expected app.
5. Only then does it publish `factory/decision` as success. Otherwise it publishes the result in the table above with the reason and a rule-by-rule summary. Any input it cannot read or validate [fails closed](POLICY.md#fail-closed).
6. The App key lives only in that workflow's secrets. Branch rules require `factory/decision` with the App as its expected source, so no other token can satisfy it.

**Shared logins.** When Claude and Codex share one login, the Action cannot tell Codex's evidence record from one written by the developer, so rule E9 fails and every PR goes to the owner. When an agent can act as the owner's login, no GitHub mechanism can tell the owner's command from the agent's: the owner gate is then a procedure, not a control. The policy validator therefore refuses `mode: publish` unless the developer, reviewer and owner identities are all different. Give each agent its own identity before publish mode.

## Publish the right kind of confirmation

- **Evidence report:** attach or link the record to the PR. In preview mode show the report without posting it. Use a curated summary or CI artifact, with sensitive output kept in its authorized system.
- **Required status check:** published only by the decision publisher, as described above. PR content and proposed code are review inputs and cannot grant approval or change the rules.
- **GitHub approval review:** submit an approval only from a configured eligible reviewer that is not the PR author. If GitHub rejects the automated reviewer or requires a human or code owner, keep that requirement and route it for review.
- **Merge and release:** use the repository's existing merge rules and release pipeline. An evidence report, required status check, and approval review do not substitute for one another. Enable merge and deployment separately. Require fresh evidence if the reviewed revision or policy changes.

## Pilot checks before enabling live confirmation

| Scenario | Expected outcome |
|---|---|
| Routine PR, passing current checks, complete criteria evidence, eligible under the policy | One confirmation for that revision. |
| New push between evidence collection and action | Old decision remains stale. No valid confirmation carries forward. |
| Missing check, wrong publisher, stale result, or draft PR | Waiting or blocked, with the reason recorded. |
| PR touches an escalation path or exceeds a size limit | Human review, with the rule named. |
| PR edits `.factory/policy.yaml` | Human review. The decision uses the base-branch policy. |
| Task file for the PR's task exists only on the PR branch | Human review, rule E1. |
| Evidence record posted by the developer identity | Human review, rule E9. |
| Policy still has a template placeholder | No success. The check reports the invalid field. |
| Owner posts `/factory approve` for an older SHA | Ignored. Only a command naming the current head SHA counts. |
| Failed behavior check or Codex blocking finding | Back to Claude on the same PR. |
| Review round limit reached | Human review. |
| Higher risk, inconclusive result, or an ineligible reviewer | Human review or a policy blocker. |
| Duplicate events or link-back retry | Reuse the evidence record and existing GitHub issue. |
| Release has deployed but verification fails | Record the failure and follow recovery. The task remains open. |

References: [GitHub review eligibility](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews), [protected branches and trusted status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [GitHub auto-merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/automatically-merging-a-pull-request), [T3 Code PR watcher](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md).
