# Repository policy and eligible changes

Automatic confirmation depends on one committed file in each target repository. The file defines which changes are **eligible**, which changes always go to the repository owner, which checks are required, which identities may act, and which publishing route the repository uses. Codex and the decision check read the same file. Nothing is eligible in a repository that has no policy file.

Start from the [policy template](factory.policy.yaml). Copy it to `.factory/policy.yaml` in the target repository, fill in the values, and merge it through the repository's normal review. The default values in the template are proposals. The repository owner sets the real values for each repository.

## Policy version

The evidence record and the decision check refer to the policy by version. A policy version has three parts:

| Part | Where it comes from |
|---|---|
| Policy path | `.factory/policy.yaml` in the target repository |
| Policy revision | The `revision` number inside the file. Increase it on every change. |
| Policy commit | The SHA of the last commit on the PR's base branch that changed the file: `git log -1 --format=%H <base> -- .factory/policy.yaml` |

Write it as `.factory/policy.yaml@r<revision>/<commit SHA>`. Always read the policy from the **base branch**, never from the PR head, so a PR cannot change the rules it is judged by. A policy commit that lands on the base branch makes every open evidence record stale, and each open PR needs a fresh assessment.

## What counts as an eligible change

A PR is an eligible change only when **every** rule below holds for the reviewed head SHA, judged against the base-branch policy. If any rule fails, the PR is not eligible and goes to human review, even when all checks pass. A failed check or an unmet criterion still returns to Claude as changes requested.

The last column says how the [decision check](action/README.md) verifies the rule. "Recomputed" means it reads GitHub itself and ignores what the evidence record claims.

| # | Rule | Policy field | Decision check |
|---|---|---|---|
| E1 | The PR title starts with `[<PREFIX>-<NNN>]`, exactly one task file with that ID exists on the **base branch**, and it declares `risk: low`. | `repository.task_prefix`, `repository.tasks_path`, `eligible.task_risk` | Recomputed from the base-branch task file |
| E2 | The task file's `change_type` is in the allowed list. | `eligible.change_types` | Recomputed from the base-branch task file |
| E3 | Every changed path, including the old name of a renamed file and the path of a deleted file, matches an allowed glob, and none matches an escalation glob. | `eligible.paths`, `escalate.paths` | Recomputed from the API diff |
| E4 | The diff stays within the file and line limits. Lines are additions plus deletions. Files matching `ignore_for_size` do not count. | `eligible.max_files_changed`, `eligible.max_lines_changed`, `eligible.ignore_for_size` | Recomputed |
| E5 | The PR changes no dependency manifest. | `eligible.dependency_manifests`, `eligible.dependency_updates` | Recomputed. Any manifest change goes to the owner, because the check cannot judge version sizes. |
| E6 | No escalation trigger fires, and no file matching `deleted_test_globs` is deleted. | `escalate.triggers`, `escalate.deleted_test_globs` | Deleted tests recomputed. Named triggers taken from the evidence record only when E9 holds. |
| E7 | The PR is not a draft, its branch is in the same repository, and its author is the configured developer identity. | `identities.developer` | Recomputed |
| E8 | The PR is within the review round limit. A round is one reviewed head SHA. | `review.max_rounds` | Recomputed from the evidence records |
| E9 | The evidence record for the current head SHA was posted by the reviewer identity, and that identity is neither the PR author nor the developer. | `identities.reviewer` | Recomputed from the comment author |

E9 is what lets the decision check trust the per-criterion results and named triggers. If Claude and Codex act through one GitHub login, E9 cannot hold, so every PR goes to the owner. That is the intended safe result, not a defect.

Task files are the trust root for E1 and E2. Keep `repository.tasks_path` on the escalation list so the owner merges every risk and change-type decision before development starts. A task file that exists only on the PR branch fails E1. The task file format is in the [factory-plan skill](../../.agents/skills/factory-plan/SKILL.md#task-file-format).

### Escalation triggers

These always route to the repository owner, whatever the size or type of the change. The template lists them as globs and named triggers:

- Authentication, sessions, roles and permissions.
- Secrets, credentials, `.env` files and key material.
- Database migrations, schema changes and data backfills.
- Payments, billing, pricing and invoicing.
- Infrastructure, deployment and release configuration, including `.github/**`.
- New dependencies and major version bumps.
- `CODEOWNERS`, branch rules, `.factory/**` (this policy), task files, and the factory skill and agent files.
- Access to client data or production data.
- Deleted tests, skipped tests, or lowered coverage thresholds.
- Any task whose file declares `risk: medium` or `risk: high`.

## Fail closed

No missing or broken input may produce a confirmed result. The decision check returns **no success** when:

- `.factory/policy.yaml` is missing on the base branch, cannot be parsed, has `schema` other than `1`, or still contains a template placeholder (`OWNER/REPO`, `PREFIX`, `GITHUB-LOGIN`, `APP-SLUG`, an empty `owner`, and the others in CAPITALS).
- `mode: publish` is set while the reviewer and developer identities are the same, or while the owner's login is also an agent identity.
- The changed-file list is incomplete, a GitHub API call fails, or a required check is missing, pending, from the wrong app or for an older SHA.
- The evidence record is missing, unreadable, for another SHA, policy version, repository, PR or task, or posted by the wrong identity.

An API failure publishes nothing at all. Because the check is required in publish mode, a missing result blocks the merge.

## Other policy fields

| Field | Purpose |
|---|---|
| `schema` | File format. The decision check reads only `1`. |
| `owner` | GitHub login of the person who decides exceptions for this repository. Only this login can post [owner commands](REPORT-ONLY-GATE.md#4-the-human-decision-gate). |
| `required_checks` | Check names and the app expected to publish each one. |
| `publishing.route` | `ready-task` (the [handoff recipe](LINEAR-HANDOFF.md)) or `linear-native-sync`. Exactly one per repository. |
| `identities` | The developer, reviewer and decision publisher identities. See the [trust boundary](AUTOMATION.md#trust-boundary-and-identities). |
| `review.max_rounds` | Total review rounds on one PR before it goes to the owner, whatever the findings. |
| `human_review.timeout_hours` | When an owner decision counts as overdue. Overdue never approves anything. |
| `mode` | `report-only` or `publish`. Start in `report-only`. |

Related: [automation and PR confirmation](AUTOMATION.md), [PR evidence record](PR-EVIDENCE-TEMPLATE.md), [report-only review and human decision gate](REPORT-ONLY-GATE.md).
