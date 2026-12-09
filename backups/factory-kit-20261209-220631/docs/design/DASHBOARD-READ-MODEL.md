# Dashboard data and progress read model

**Status:** Proposed design for SF-005. It defines a read-only view over existing records; no provider integration or runtime behavior is implemented here.  
**Scope:** The dashboard application is in the Software Factory repository. It displays one configured target project, beginning with Studio. These are separate repositories and must never be confused by joins or credentials.

## Source-of-truth mapping

| Dashboard field | Source of truth | Join or selection rule | Display rule |
|---|---|---|---|
| Dashboard application identity | Software Factory repository | Build code lives under `apps/dashboard/`; never treat this repository as the target project by default | Used for code ownership only; not shown as the tracked project's repo |
| Target project identity and repository | Owner-configured pilot record | Exact Linear project ID plus exact target GitHub `owner/repo`; do not discover by name at runtime | Show target project/repository names and direct links |
| Plan summary and version | Versioned plan file in the **target project's repository** (Studio for the pilot); Linear project document is a linked summary | Use the configured target-repository path and base revision; attach the Linear document only by its saved URL/ID | Show target repo, source revision, and links to both records |
| Task ID, title, outcome, scope, dependencies, risk, change type, criteria, verification | Versioned task file in the **target project's repository** | Canonical Git task ID scoped by the exact target repository; never fuzzy-match titles. The dashboard's own SF tasks are not Studio tasks. | Show task-file revision and link |
| Task execution status, assignee, priority, due date | Linear issue | Exact canonical task ID in the configured project and task link/metadata; if zero or multiple matches, report missing/ambiguous | Show Linear's raw state and name; do not translate it into a different persisted status |
| Execution issue | GitHub issue | Exact factory task marker plus configured target repository; require one result | Link directly to the issue; multiple matches are an integrity warning |
| Pull request and current revision | GitHub pull request | Prefer the task issue's PR relation; validate the task ID in PR title/body and exact repository. If no unique relation exists, report ambiguous | Show PR state, draft flag, author, head SHA, base, and link |
| Required checks | GitHub check runs | For the selected PR, include only check runs on the current head SHA and expected publisher from the repo policy | Show name, publisher, status, conclusion, evaluated SHA, and URL; older results are stale |
| Reviewer evidence | GitHub PR comment with the `factory-evidence:v1` marker | Select by current PR head SHA, repository, PR number, and task ID; verify reviewer identity against policy | Show each criterion result and evidence links; missing, wrong-author, or stale record cannot appear as cleared |
| Human decision request/result | GitHub `factory/decision` check and owner command comment | Use the latest check for the exact current head SHA and policy version; owner command must be authored by the configured owner and name that SHA | Present only current decisions; stale or absent decision is “needs review” or “unknown,” never approved |
| Release and behavior verification | Release record and verification artifact linked from the Linear task or PR evidence handoff | Require an explicit link to the task and exact shipped revision; do not infer deployment from merge | Show target, revision, release URL, verification result, and verifier when recorded |

## Read model shape

The UI consumes a request-scoped project snapshot. These are display projections, not a new task database or editable status system.

```text
ProjectSnapshot
  project: { linearProjectId, linearUrl, targetRepository, dashboardRepository, fetchedAt }
  sources: { linear: SourceResult, github: SourceResult, git: SourceResult, release: SourceResult }
  workspace: { t3CodeMcp: { state: connected | disconnected | unavailable, workspaceUrl?, fetchedAt? }, claudeUsage: UsageResult, codexUsage: UsageResult }
  tasks: TaskSnapshot[]

TaskSnapshot
  taskId
  targetRepository
  phase: { id, label, explanation, basedOn[] }
  plan: { title, sourceRevision, url }
  task: { title, outcome, owner, risk, changeType, dependencies, criteria, verification, url }
  linear: { issueId, stateName, stateType, assignee, priority, url } | missing | ambiguous
  github: { issueUrl, pullRequestUrl, pullRequestState, draft, author, headSha, baseRef } | missing | ambiguous
  checks: { name, publisher, status, conclusion, headSha, url }[]
  evidence: { reviewer, reviewedSha, policyVersion, criteriaResults, url } | missing | stale | invalid
  decision: { state, actor, decidedSha, reason, url } | pending | stale | unavailable
  release: { target, shippedSha, releaseUrl, behaviorResult, verifier, url } | missing | unavailable
  derivedStage: { value, explanation, basedOn[] }
  freshness: { fetchedAtBySource, sourceUpdatedAtByRecord }

UsageResult = { state: available | unavailable, metricLabel?, value?, unit?, period?, source?, fetchedAt? }

SourceResult = { state: ok | partial | unavailable, fetchedAt, errorCode? }
```

The application must not store provider credentials or write this projection to a database. A page refresh builds a new snapshot from the configured providers. If the prototype uses fixtures, mark the interface clearly as sample data. `phase` uses the four sections from [the factory master diagram](../../diagrams/00-software-factory-master.svg): Plan and prepare; Development loop; Approve by policy; Ship and verify. It is derived from linked records, has an explanation and evidence, and is not an editable status.

Usage is not derivable from task ownership, PR count, or task duration. Until a provider-authorized usage source and metric definitions are selected in SF-008, both agent usage states must be `unavailable`, with no placeholder numeric values.

## Derived progress stage

`derivedStage` is a read-only convenience label. The underlying Linear state and GitHub state remain visible and authoritative. Apply this order and attach the evidence used:

1. **Needs attention** if an expected source is unavailable, a join is missing/ambiguous, records conflict, or the current policy/evidence cannot be verified.
2. **Decision needed** if the current decision check routes to owner review or the owner decision is pending.
3. **Changes requested** if the current decision/check result requests changes.
4. **Verified shipped** only if release evidence names the shipped revision and the target behavior check succeeded.
5. **Release pending** if the PR is merged but release/verification evidence is missing, pending, or failed.
6. **Review** if a non-draft PR exists and the current checks/reviewer evidence are incomplete or running.
7. **Building** if a draft PR exists or a linked execution issue has active work but no reviewable PR.
8. **Ready** only when a versioned task exists and the Linear record explicitly indicates it is ready under the configured workflow. Do not infer readiness from title or completeness alone.
9. **Planned** if a task file exists but no execution record has been published.
10. **Unknown** if available records do not support one of these states.

Do not hard-code Linear state names such as “Todo” or “In Progress.” Display the configured raw state and use the state type or an owner-reviewed mapping if a reliable category is required. If Linear's project has no explicit readiness state, keep the derived stage “Planned” or “Unknown” and show the source state separately.

## Freshness and failure behavior

- The initial release refreshes on page load and explicit user request only. Show each provider's fetch time and each source record's update time when available.
- There is no cache or stale-data success fallback in the first version. A provider timeout or permission error marks that source unavailable; other successfully loaded sources may still display with a visible partial-data warning.
- Missing and ambiguous joins are distinct from empty results. Return a clear `missing` or `ambiguous` state and link any conflicting records for operator repair.
- A decision is current only when decision SHA equals the live PR head SHA and the policy version is unchanged. Re-fetch the PR head immediately before an approval write; if it changed, refuse the write and require refresh/review.
- A failed required check remains a failed check. Missing, pending, wrong-publisher, or old-SHA checks never count as success.
- Provider errors must not expose tokens, request headers, private response bodies, or unrelated project data in logs or UI.

## Minimum provider access for this read model

- **Linear:** Read the selected project, its project document/resources, and the task issues needed for that project.
- **GitHub:** Read only the selected **target project** repository's plan/task files, issues, pull requests, comments, policy, and check runs. Do not use the dashboard code repository as the target unless the owner explicitly configures the same repository for both roles. Approval submission is separately defined in [DASHBOARD-DECISIONS.md](DASHBOARD-DECISIONS.md) and is not part of SF-005's read model implementation.
- **Release system:** No direct integration in the first model unless the pilot's release record is available with read-only access. Otherwise display the recorded release link and mark verification unavailable.

Do not add a database, webhook, background worker, multi-project token, or broad organization permission for SF-005. Any need for one requires evidence and a separate design decision.

## SF-005 acceptance

| ID | Acceptance test | Expected result |
|---|---|---|
| RM-01 | Map every displayed field to a source and link | No field lacks a source-of-truth citation or record URL |
| RM-02 | Join task, Linear item, GitHub issue, PR, checks, evidence, and decision | Exact task/repository/current-SHA joins only; fuzzy title matching is not used |
| RM-03 | Provide zero and duplicate records for a task join | Distinct missing/ambiguous states; no guessed match |
| RM-04 | Make Linear or GitHub unavailable during refresh | Partial data is labeled; failed source is unknown/unavailable and cannot imply success |
| RM-05 | Provide checks/evidence/decision for an older head SHA | They display as stale and do not clear a decision gate |
| RM-06 | Inspect status and stage fields | Raw Linear status remains visible; derived stage includes explanation and source evidence and is not persisted as an editable status |
| RM-07 | Review access and persistence requirements | Read-only, repository/project-scoped permissions; no database or credentials in browser |
| RM-08 | Review phase classification for plan, active PR, decision, and verified release | Every task maps to one of the four master-diagram phases with a reason and source links |
| RM-09 | Remove T3 MCP connection and Claude/Codex usage sources | Connection and usage state show unavailable; no inferred connection or numeric values |

## Review notes

The dashboard repository and tracked project repository are distinct: Software Factory owns the UI code; Studio supplies the pilot plan/task/issue/PR data. The [DASHBOARD-SPEC.md](DASHBOARD-SPEC.md) leaves Linear status mapping and target-specific release evidence partly open. This model deliberately reports raw status and unavailability instead of inventing a mapping. Confirm Studio's paths and access during onboarding before live integration.

## Synthetic review fixtures

These examples exercise the model contract without using Studio records or credentials.

| Fixture | Inputs | Expected projection |
|---|---|---|
| Exact current join | Target repo `demo-org/demo-project`; task `DEMO-001`; one matching Linear issue, one issue with the exact task marker, one PR at `sha-current`, current checks and reviewer evidence | One task snapshot; source links resolve; raw Linear status remains visible; stage derives from current PR/check/evidence data |
| Duplicate Linear match | Same task ID and target project resolve to two Linear items | `linear: ambiguous`; stage is `Needs attention`; no record is selected by title similarity or timestamp |
| Missing source | Linear succeeds but GitHub read fails | Linear fields display; GitHub source is unavailable; PR/decision are unknown; stage is `Needs attention`; nothing appears approved or shipped |
| Stale approval | Live PR head is `sha-current`, but evidence and owner decision name `sha-previous` | Evidence and decision are stale; stage remains `Review` or `Decision needed` based on the current check, never `Verified shipped` or approved |
| Verified release | Merge and release record name `sha-current`, target behavior check passes for that revision | `Verified shipped` only when the release and verification links are present |
