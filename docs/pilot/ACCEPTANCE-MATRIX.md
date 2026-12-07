# Pilot acceptance and evidence matrix

One row for every pilot criterion the kit defines. Each row says what must be true, which artifact proves it, the exact command or manual step that produces that artifact, and who runs it. A fresh reader with the same access should get the same result by re-running the row against the same revision.

Rows are traced to their source document. No criterion here is new: where the docs define none, the gap is listed in [Gaps](#gaps-no-criterion-defined) instead of being filled.

## How to use this matrix

1. Complete the [Pilot Ready gate](#pilot-ready-gate). Stop if any field is blank.
2. Set the shell variables below for the run. Every command uses them.
3. For each row, run the command or manual step, save the artifact link in the [run log](#run-log), and mark pass or fail.
4. A row passes only on evidence from the current run. Earlier runs and chat transcripts are not evidence.

```bash
REPO=OWNER/REPO            # pilot repository from SF-001
BASE=main                  # base branch from .factory/policy.yaml
TASK=PREFIX-001            # canonical task ID of the pilot task
UNREADY=PREFIX-002         # a task deliberately left not ready (SF-002 step 1)
PR=0                       # pilot PR number, once opened
HEAD=$(gh pr view "$PR" --repo "$REPO" --json headRefOid --jq .headRefOid)
```

Commands need the GitHub CLI signed in with read access to `$REPO`. Linear steps use the connected Linear MCP plugin, because Linear has no command in this kit.

Reusable lookups used below:

```bash
# L1: GitHub issues (open and closed) carrying the task marker
gh api "repos/$REPO/issues?state=all&per_page=100" --paginate \
  --jq ".[] | select(.pull_request == null) | select((.body // \"\") | contains(\"<!-- factory-task: $TASK -->\")) | .html_url"

# L2: factory/decision check runs on the current head SHA
gh api "repos/$REPO/commits/$HEAD/check-runs?check_name=factory/decision" \
  --jq '.check_runs[] | {conclusion, status, title: .output.title, app: .app.slug, url: .html_url}'

# L3: evidence comments on the PR, with author and reviewed SHA
gh api "repos/$REPO/issues/$PR/comments?per_page=100" --paginate \
  --jq '.[] | select(.body | contains("<!-- factory-evidence:v1 -->")) | {author: .user.login, url: .html_url, created_at}'

# L4: required checks on the current head SHA
gh api "repos/$REPO/commits/$HEAD/check-runs" \
  --jq '.check_runs[] | {name, app: .app.slug, conclusion, head_sha}'
```

## Pilot Ready gate

Source: [SF-001](tasks/SF-001-pilot-target.md), [inventory inputs](PILOT-INVENTORY.md#inputs-still-needed), [12-06 audit P0](../report/software-factory-audit-2026-12-06.md#cons-and-prioritized-improvements). Each field is **documented** (written down), **configured** (set in the system) or **observed** (seen working in this run). The gate passes when every row is observed or explicitly marked not needed for report-only.

| Field | Value | State | Evidence link |
|---|---|---|---|
| Pilot repository and base branch | | | |
| T3 Code project, same in the Claude and Codex threads | | | |
| Linear team and project | | | |
| Publishing route (`publishing.route`) | | | |
| `.factory/policy.yaml` merged on the base branch, `mode: report-only` | | | |
| Required checks and their apps | | | |
| Developer, reviewer, owner and decision App identities | | | |
| Decision workflow installed, one `neutral` run seen | | | |
| Release or preview target, or explicit release blocker | | | |
| Recovery owner for a failed target check | | | |
| Read-only connectivity check from both agent threads (GitHub repo and Linear project readable) | | | |

## Matrix

### Product acceptance criteria

Source: [SPEC.md acceptance criteria](../design/SPEC.md#acceptance-criteria).

| ID | Exact statement (source) | Acceptance test: what must be true | Evidence artifact | How to produce it | Owner |
|---|---|---|---|---|---|
| AC-01 | "A versioned plan and task file identify the user outcome, scope, dependencies, acceptance criteria and checks. Codex can say why a task is ready." | `$TASK` task file exists on `$BASE` with front matter `id`, `risk`, `change_type` and body sections for outcome, scope, dependencies, criteria and verification. Codex's readiness note cites each one. | Task file URL at a commit SHA; Codex readiness note link | `gh api "repos/$REPO/contents/<tasks_path>?ref=$BASE" --jq '.[].name' \| grep "^$TASK-"`, open the file at that SHA, tick each section. Ask the coordinator: "Use factory-coordinate: why is `$TASK` ready?" and save the reply link. | Claude (file), Codex coordinator (note) |
| AC-02 | "Publishing the same ready task twice produces one GitHub issue in the intended repository and bidirectional links, keyed by the Git task ID. A task still in the backlog produces no issue." | After two authorized publish runs: L1 returns exactly one URL for `$TASK` and none for `$UNREADY`. The Linear item links the issue and the issue links the Linear item. | Two publish run reports; L1 output for both tasks; Linear item URL | Run factory-publish twice. Run L1 with `TASK=$TASK` and with `TASK=$UNREADY`. In Linear, search the project for `[$TASK]` and open the item's GitHub link. | Codex coordinator |
| AC-03 | "Claude implements on one branch. A failed check or Codex review finding returns to Claude on the same PR. New commits require fresh evidence." | The PR's head branch is `factory/$TASK-<slug>` throughout. After a deliberate failing check or finding, the next commit is on the same PR. L3 shows a separate evidence comment for each reviewed SHA, and no evidence comment names an SHA newer than the one it reviewed. | PR URL; commit list; L3 output | `gh pr view "$PR" --repo "$REPO" --json headRefName,commits --jq '{headRefName, shas: [.commits[].oid]}'`, then L3. | Claude, Codex reviewer |
| AC-04 | "A change that is eligible under the repository's policy file gets confirmation only when every criterion has linked evidence, required checks are current, Codex clears the reviewed revision, and the owner-controlled decision check validates the record. The confirming identity is not the PR author. A new push or policy change supersedes the decision. Ineligible, risky or ambiguous cases go to the repository owner." | In report-only mode: L2 on the reviewed SHA shows `Report only: Confirmed` only when L4 shows every required check `success` on that SHA and the evidence comment author (L3) differs from the PR author. After a new push, L2 on the new SHA shows a fresh run and no confirmed result until new evidence exists. Rows AP-01 to AP-15 pass. | L2, L3 and L4 output before and after a push; check summary rule table | Run L2, L3, L4. Push a trivial commit, wait for the workflow, re-set `HEAD`, run L2 again. | Decision check (publishes), repository owner (verifies) |
| AC-05 | "A release record identifies the target and shipped revision, includes a successful behavior check, and links back to the task. A failed check keeps the release open for recovery." | Release record names target, deployed revision or artifact ID, release run URL, the behavior check and its result, and links to `$TASK`. The Linear item stays open until that check passes. | Release record (PR evidence handoff section or Linear comment); release run URL; observation | Follow [factory-ship](../../.agents/skills/factory-ship/SKILL.md). Map PR merge commit to artifact: `gh pr view "$PR" --repo "$REPO" --json mergeCommit --jq .mergeCommit.oid`, then the release run's commit in the release system. Exercise the changed behavior on the target and record input, expected and observed result. | Codex coordinator |

### Pilot task acceptance

Source: [pilot tasks](tasks/README.md).

| ID | Exact statement (source) | Acceptance test | Evidence artifact | How to produce it | Owner |
|---|---|---|---|---|---|
| SF-001.A | "One plan and one ready task have a known repository, intended audience, validation method and release target or explicit release blocker. The repository has a committed policy file with a named decision identity that is not the PR author." | Pilot Ready gate complete. `.factory/policy.yaml` on `$BASE` has no placeholder, and `identities.decision_publisher` is an App slug, not a user login. | Pilot Ready table; policy file URL at a SHA | `gh api "repos/$REPO/contents/.factory/policy.yaml?ref=$BASE" --jq .content \| base64 -d \| grep -nE 'OWNER/REPO\|PREFIX\|GITHUB-LOGIN\|APP-SLUG\|TEAM-KEY\|PROJECT-URL\|owner: ""'` must print nothing. | Codex coordinator, repository owner |
| SF-002.A | "One plan document and one GitHub issue exist for the ready task, links work in both directions, and the unready task has no GitHub issue." | Same as AC-02, plus exactly one Linear plan document for the project. | AC-02 artifacts; Linear document URL | AC-02 steps; in Linear, list project documents and count the plan document. | Codex coordinator |
| SF-003.A | "The original task links to the PR, evidence, approval, release and target verification. If no release target is authorized, report the PR outcome and keep shipping pending." | The Linear item for `$TASK` links the PR, the evidence comment, the decision check run or owner command, the release run and the target observation; or records the release blocker and stays open. | Linear item URL | Open the Linear item and follow each link; each must resolve to the current run's artifact. | Codex coordinator |
| SF-004.A | Dashboard design choices are recorded before implementation, including the owner-selected code repository and GitHub approval action. | [Dashboard decisions](../design/DASHBOARD-DECISIONS.md) records the Software Factory repo, Studio pilot, direct owner approval, safe initial scope, and the security validation required before real credentials or writes. | Reviewed decision record; test-repository identity/SHA validation plan | Review the record with the owner. Do not connect live credentials or submit an approval during this design check. | Repository owner, Codex coordinator |
| SF-005.A | Every dashboard field has a source, exact join, freshness behavior, and failure state without a duplicate task-status store. | [Read-model acceptance RM-01 to RM-07](../design/DASHBOARD-READ-MODEL.md#sf-005-acceptance) passes against synthetic fixtures, including missing/ambiguous joins, unavailable sources, and stale evidence. | Read-model design review; fixture results | Validate the source map and each RM case using synthetic data. Studio data is not copied into the kit. | Claude planner, Codex coordinator |
| SF-006.A | An authorized user can trace project plans and tasks through the four factory phases and source evidence, with provider and usage availability shown honestly. | Dashboard acceptance DB-01 to DB-04 and DB-06 to DB-12 passes in the local prototype; connection/usage values are unavailable and no approval is sent. | PR, build output, screenshots with sample-data notice, interaction review | Select a work item, filter approvals, refresh sample state, switch EN/AR, and open the approval preview. | Claude developer, Codex reviewer |
| SF-007.A | The owner can submit approve/reject from the dashboard for the exact current PR revision; the action is recorded on GitHub and does not merge or deploy. | DB-05 and DB-07 pass for current SHA and owner; wrong actor, stale SHA, missing reason, or provider failure is rejected. This task remains blocked until SF-004 security review passes. | Test PR comment URL, actor and SHA evidence, denial-case results | Run only in an owner-approved test repository after reviewing credentials and permissions. Push a new SHA between display and submit to verify stale-action denial. | Repository owner, Claude developer, Codex reviewer |
| SF-008.A | T3 Code MCP and Claude/Codex usage are visible only when source-backed. | DB-10 and DB-11 pass; disconnected, revoked, and unavailable sources are not shown as connected and have no invented usage values. | Connection test results; source and freshness evidence for each usage metric | Verify a valid and revoked test connection after the T3 MCP method and usage metrics are approved. | Repository owner, Claude developer, Codex reviewer |

### Handoff pilot acceptance

Source: [Linear handoff pilot acceptance](../automation/LINEAR-HANDOFF.md#pilot-acceptance).

| ID | Exact statement (source) | Acceptance test | Evidence artifact | How to produce it | Owner |
|---|---|---|---|---|---|
| LH-1 | "Preview shows the plan update and the single ready task's issue body without writing to either service." | Preview output contains the plan update and one issue body. L1 returns nothing for `$TASK` and the Linear project has no `[$TASK]` item after the preview. | Preview transcript link; L1 output; Linear search result | Run factory-publish in preview. Then run L1 and the Linear search. | Codex coordinator |
| LH-2 | "Running the authorized write step twice yields one plan document, one Linear item and one GitHub issue, with links in both systems." | As SF-002.A. | As SF-002.A | As SF-002.A | Codex coordinator |
| LH-3 | "Deleting and re-creating the Linear item, then publishing again, still finds the existing GitHub issue by its task ID." | After re-creation and a third publish, L1 still returns the same single URL, and the new Linear item links it. | L1 output before and after; new Linear item URL | Record L1, delete and re-create the Linear item (owner authorizes), publish, record L1 again; compare. | Codex coordinator, repository owner (authorizes delete) |
| LH-4 | "An unready task creates zero GitHub issues." | L1 with `TASK=$UNREADY` returns nothing after every publish run. | L1 output | L1 with `TASK=$UNREADY`. | Codex coordinator |
| LH-5 | "If a target is missing or ambiguous, Codex reports what is needed and keeps the task pending." | With the repository or Linear project deliberately left out of the prompt, Codex names the missing input, writes nothing, and L1 is unchanged. | Transcript link; L1 output | Run factory-publish without the target; then L1. | Codex coordinator |

### Decision check pilot cases

Source: [automation pilot checks](../automation/AUTOMATION.md#pilot-checks-before-enabling-live-confirmation). Run in report-only mode, so every expected result appears as the title `Report only: <state>` with conclusion `neutral`. AP-11 to AP-15 were added to the source in the 6 December enhancement pass, with the decision check.

| ID | Exact statement (source) | Acceptance test | Evidence artifact | How to produce it | Owner |
|---|---|---|---|---|---|
| AP-01 | Routine eligible PR with passing current checks and complete criteria evidence: "One confirmation for that revision." | L2 on `$HEAD` shows one latest run titled `Report only: Confirmed: eligible change`. | L2 output | Open an in-scope PR, let checks pass, post the evidence comment, run L2. | Decision check |
| AP-02 | "New push between evidence collection and action": "Old decision remains stale. No valid confirmation carries forward." | After a push, L2 on the new SHA is not confirmed until a new evidence comment names it. | L2 before and after; L3 | Push after evidence, re-set `HEAD`, run L2 and L3. | Decision check |
| AP-03 | "Missing check, wrong publisher, stale result, or draft PR": "Waiting or blocked, with the reason recorded." | L2 title shows Waiting and the summary names the missing check, publisher or draft state. | L2 output with summary | Convert the PR to draft (`gh pr ready "$PR" --repo "$REPO" --undo`), run L2; restore with `gh pr ready`. | Decision check |
| AP-04 | "PR touches an escalation path or exceeds a size limit": "Human review, with the rule named." | Summary shows E3 or E4 failed with the path or count. | L2 output | Use a throwaway PR that edits a file under an escalation glob. | Decision check |
| AP-05 | "PR edits `.factory/policy.yaml`": "Human review. The decision uses the base-branch policy." | E3 fails on `.factory/policy.yaml`; the summary's policy version is the base-branch one. | L2 output | Throwaway PR that edits the policy file. | Decision check |
| AP-06 | "Failed behavior check or Codex blocking finding": "Back to Claude on the same PR." | Title shows Changes requested; the next commit is on the same PR. | L2 output; PR commits | Make a required check fail on a throwaway commit, run L2, then fix on the same branch. | Decision check, Claude |
| AP-07 | "Review round limit reached": "Human review." | With more evidence rounds than `review.max_rounds`, the summary shows E8 failed. | L2 and L3 output | Temporarily set a low `max_rounds` through owner review, or count rounds in a long-running PR. | Decision check |
| AP-08 | "Higher risk, inconclusive result, or an ineligible reviewer": "Human review or a policy blocker." | A task with `risk: medium`, or an evidence comment with a `judgment: true` criterion, shows Waiting for owner decision. | L2 output | Use a medium-risk task file, or post evidence with a judgment criterion. | Decision check |
| AP-09 | "Duplicate events or link-back retry": "Reuse the evidence record and existing GitHub issue." | Re-running the workflow (`gh workflow run factory-decision --repo "$REPO" -f pr=$PR`) adds a run with the same state; L1 still returns one issue. | L2 output; L1 output | Dispatch the workflow twice; run L1 and L2. | Decision check, Codex coordinator |
| AP-10 | "Release has deployed but verification fails": "Record the failure and follow recovery. The task remains open." | Linear item for `$TASK` stays open with the failing observation and recovery owner. | Linear item URL; observation | Only if the target allows a safe failing check. Otherwise mark not run with the reason. | Codex coordinator |
| AP-11 | "Task file for the PR's task exists only on the PR branch": "Human review, rule E1." | Summary shows E1 failed: no task file on the base branch. | L2 output | Throwaway PR whose title names a task that exists only on its branch. | Decision check |
| AP-12 | "Evidence record posted by the developer identity": "Human review, rule E9." | Summary shows E9 failed. With one shared login this is the expected result for every PR. | L2 and L3 output | Post the evidence comment from the developer login. | Decision check |
| AP-13 | "Policy still has a template placeholder": "No success. The check reports the invalid field." | Title shows Policy invalid; summary names the field. | L2 output | On a throwaway branch protected from merge, or before filling the policy, run the workflow. | Decision check |
| AP-14 | "Owner posts `/factory approve` for an older SHA": "Ignored. Only a command naming the current head SHA counts." | After a push, an approve naming the old SHA leaves the new SHA's state unchanged. | L2 output; comment URL | Post `/factory approve <old sha> test`, run L2. | Repository owner, decision check |
| AP-15 | Owner gate ([gate guide, section 4](../automation/REPORT-ONLY-GATE.md#4-the-human-decision-gate)): a command by the `owner` login for the current SHA records the decision; the same text from another login is ignored. | Owner approve shows `Report only: Owner approved this revision`; reject shows Owner rejected; a command from another login changes nothing. | L2 output; comment URLs | Post each command and run L2 after each. | Repository owner |

## Gaps: no criterion defined

These were looked for and not found in the source docs. They are listed, not filled.

| Area | What is missing | Where it would belong |
|---|---|---|
| Pilot metrics | [PLAN step 5](../design/PLAN.md#5-verify-delivery) says to "compare elapsed time, manual interventions, review rounds and recovery effort", but sets no baseline, start and end events, or threshold. No pass or fail is possible. | SPEC acceptance criteria, owner decision |
| Expansion | PLAN and README say to expand after the pilot "proves" the flow. "Proves" has no count of runs or success rate. | SPEC, owner decision |
| Release verification detail | AC-05 has no timeout, named verifier, or closure rule for a target check that never completes. | AC-05 and factory-ship |
| Reviewer capability denial | The 12-06 audit asks to demonstrate that the reviewer cannot push, approve, publish checks, merge or deploy. No doc states this as a pilot criterion. | AUTOMATION pilot checks, after identities exist |
| Concurrency | Single active coordinator and duplicate-creation under two simultaneous publishers have rules in LINEAR-HANDOFF but no acceptance test. | LINEAR-HANDOFF pilot acceptance |
| Linear status transitions | Linear owns execution status, but no criterion defines which status each stage sets. | WORKFLOW |
| Native sync route | Every row assumes `publishing.route: ready-task`. No criterion covers `linear-native-sync`. | LINEAR-HANDOFF |

## Run log

| Row | Run date (UTC) | Revision or SHA | Result | Artifact links | Verified by |
|---|---|---|---|---|---|
| | | | | | |
