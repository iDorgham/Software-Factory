# Pilot inventory

This is a read-only snapshot taken on December 5, 2026. Workflow listings show what GitHub reports as active. They do not establish that a particular run passed, that a workflow can deploy, or that a target is healthy.

## GitHub candidates

| Repository | Visibility and base branch | Release evidence found | Pilot fit |
|---|---|---|---|
| [Studio](https://github.com/iDorgham/Studio) | Private, `main`. Issues enabled. Auto-merge disabled. | Active `ci.yml`. The README describes an internal P0 with synthetic fixtures and no web UI. GitHub returned no releases or deployment records. | Strong candidate for plan-to-PR. Confirm a release target for a full shipping pilot. Keep product approvals and client data rules intact. |
| [GateFlow](https://github.com/iDorgham/Gateflow) | Public, `master`. | Active CI, deploy, release and publish workflows. The Releases API returned `v0.5.0`. The Deployments API returned a production dashboard record. | Strongest observed release path. Use a low-risk change and an authorized nonproduction target for the first rehearsal. |
| [DJ Assistant](https://github.com/iDorgham/DJ-Assistant) | Public, `main`. | Active PR CI, main CI and desktop build workflows. GitHub returned no releases or deployment records. | Candidate for an artifact pilot if there is an approved way to deliver and verify a build. |
| [Waves Platform](https://github.com/mediabubble-adv/Waves-Platform) | Public, `feat/booking-core` is the default branch. | Workflow listing returned automated scans and dependency updates. GitHub returned no releases or deployment records. | Client candidate after confirming the intended base, target, data permissions and publishing rules. |

## Linear and T3 Code

- The connected Linear project search returned no matches for **Software Factory** or **Studio**. The Linear team search returned no match for **Software Factory**. This does not identify which existing team should own the pilot.
- The T3 Code MCP connection and Linear MCP plugin are available to both Codex and Claude. Confirm the selected project, repository, Linear team and base branch in both sessions before the pilot.
- The repository connector returned 404 for Studio, but the authenticated local GitHub CLI could read its metadata, README and workflows. Verify that the T3 Code runtime can see this private repository before choosing it.

## Inputs still needed

| Input | Needed before |
|---|---|
| Pilot repository, T3 Code project, and one concrete task | Starting the pilot |
| Linear team/key and project/link, or choice to create a new project | Publishing the plan |
| GitHub target repository, permitted issue content and single publish route | Creating execution issues |
| Required CI checks and source branch protection, recorded in the [policy file](../automation/POLICY.md) | Turning on automatic approval |
| A GitHub App as decision publisher, accepted by branch rules as the check's source, and not the PR author's login | Letting automated approval satisfy merge rules |
| Eligible change types and paths, escalation triggers and separate merge/deploy permissions, recorded in the policy file | Progressing automatically beyond review |
| Preview or release target, delivery trigger, quick validation step and recovery owner or procedure | Calling anything shipped |

## Evidence collected

- GitHub connector repository metadata for GateFlow, DJ Assistant and Waves Platform.
- Authenticated read-only GitHub CLI requests for Studio metadata and README, and workflow, release and deployment listings for all four candidates.
- Linear connector project and team name lookups.
- [T3 Code source control documentation](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md) and [Linear’s GitHub sync documentation](https://linear.app/docs/github#configure-github-issues-sync).

The workspace stores findings and links. It does not need credentials, production data or copied client records.
