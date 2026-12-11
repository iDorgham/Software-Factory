# Linear to GitHub handoff

Use this as the Codex coordinator's handoff recipe in T3 Code. Start in preview mode with one plan and one ready task.

## Canonical task key

Every task has one key: the **task ID from its Git task file**, such as `SF-002`, scoped to the target repository. Claude assigns it during planning, in the form `<PREFIX>-<NNN>`, with the prefix set in the repository's [policy file](POLICY.md). An ID is never renumbered or reused, even when a task is dropped.

The Linear issue ID is not a key. It does not exist until publishing, and a re-created Linear item gets a new one. Store it only as a link.

| Where | How the task ID appears |
|---|---|
| Task file | File name `<PREFIX>-<NNN>-<slug>.md` and its heading |
| Linear item | Title prefix `[SF-002]`, plus the task file link |
| GitHub issue | Title prefix `[SF-002]` and the body marker `<!-- factory-task: SF-002 -->` |
| Branch | `factory/SF-002-<slug>` |
| Pull request | Title prefix `[SF-002]` and a link to the issue |
| Evidence record | The task ID field |

Deduplicate by the task ID and the target repository. The dedup preflight is required before previewing or handing off each task: search the selected Linear project for the `[<task-id>]` title prefix across all item states, including completed, canceled, and archived, and the target repository's open **and closed** issues for the marker. Verify matches against the task and destination; if the Linear search cannot confirm coverage of those states, another search is incomplete, or multiple plausible matches are found, stop for reconciliation. The preview must show **create** or **reuse** separately for the Linear issue and GitHub execution issue, including the matching title and URL for each reuse. Repeat the preflight immediately before any authorized create.

## Inputs

- The T3 Code project and its GitHub owner and repository.
- The Linear team and project, plus the existing plan document ID if one has been created.
- The versioned plan, task files and their task IDs.
- The repository's policy file, which records the publishing route, issue visibility and approval rules.

## Coordinator recipe

1. Read the plan and task files. Check that each ready task has an ID, scope, acceptance criteria, risk, change type and a validation step. Leave tasks with unresolved dependencies in the backlog.
2. For each ready task, run the required dedup preflight before any preview: search the selected Linear project for the `[<task-id>]` title prefix across all item states, including completed, canceled, and archived, and the target repository's open **and closed** issues for `<!-- factory-task: <task-id> -->`. Verify each match against the task and destination; if the Linear search cannot confirm coverage of those states, another search is incomplete, or multiple plausible matches are found, stop for reconciliation.
3. Preview the Linear project document, showing the plan summary, source revision and task links. Reuse the same document for plan updates. For each ready task, preview a GitHub issue containing the task ID, acceptance criteria, validation steps, and links to the Linear item and versioned task file. Include only details appropriate for the target repository; state **create** or **reuse** separately for each destination and show the matching title and URL for each reuse.
4. In write mode, repeat the dedup preflight immediately before the write, then update the Linear document. Create the Linear item and the GitHub issue only if no record with the same task ID already exists in that project or repository. Include the marker `<!-- factory-task: <task-id> -->` in the issue body and allow only one publisher per task to avoid concurrent duplicate creation.
5. Save the GitHub link back to Linear. If the write succeeds on GitHub and the link-back fails, retry by finding the existing issue by its marker and recording its URL. Keep the handoff pending until both links are present.

## Concurrency and retries

Keep this lean until the first pilot path works.

- **One coordinator.** Run one active Codex coordinator per repository during the pilot. Two coordinators can both read "no issue" and both create one; the marker search does not prevent that race.
- **Retry budget.** Retry an ambiguous or failed write at most three times, waiting longer each time, and always search by task ID before each retry.
- **After the budget.** Stop writing. Record the task as pending reconciliation in Linear and hand it to the `factory_reconciler` ([factory-reconcile](../../.agents/skills/factory-reconcile/SKILL.md)), which only reads and proposes the smallest repair.
- **Before event automation.** Add an operation ID per write and a serialized queue per task before any webhook or scheduled publisher replaces the manual coordinator.

## Publishing route

Use the publishing route recorded in the repository's policy file (`publishing.route`). Linear's native two-way issue sync works if the selected team should mirror every newly created issue to its mapped GitHub repository. The recipe above is for workspaces that publish only ready tasks, or route tasks to different repositories. Never enable both routes for the same team and repository.

## Pilot acceptance

- Preview shows the plan update and the single ready task's issue body without writing to either service.
- Running the authorized write step twice yields one plan document, one Linear item and one GitHub issue, with links in both systems.
- Deleting and re-creating the Linear item, then publishing again, still finds the existing GitHub issue by its task ID.
- An unready task creates zero GitHub issues.
- If a target is missing or ambiguous, Codex reports what is needed and keeps the task pending.

References: [Linear's GitHub issue sync](https://linear.app/docs/github#configure-github-issues-sync), [Linear API and webhooks](https://linear.app/docs/api-and-webhooks), and [T3 Code source control](https://github.com/pingdotgg/t3code/blob/main/docs/user/source-control.md).
