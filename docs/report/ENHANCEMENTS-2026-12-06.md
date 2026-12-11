# Software Factory enhancement pass (2026-12-06)

The folder is still not a Git repository. All changes are in the working tree. Nothing was installed in any GitHub repository, and no live integration was called.

## What was read

Every file under `docs/`, `.agents/`, `.claude/`, `.codex/`, the root `README.md`, `AGENTS.md`, `CLAUDE.md`, `diagrams/README.md`, and the three reports: the 5 December audit (since removed; see Git history), the [6 December audit](software-factory-audit-2026-12-06.md) and the [5 December remediation record](ENHANCEMENTS-REPORT.md). The diagram SVG and PNG files were not opened. `.manus/` holds a second copy of the 6 December audit and a tool log; it was not changed.

## The kit in one paragraph

A documentation and agent-instruction kit, with no application code. Claude plans and develops, Codex coordinates, publishes, reviews and ships, Linear holds planning status, GitHub holds execution, and the repository owner decides exceptions. A per-repository policy file defines eligible changes. Codex writes an evidence record per PR revision, and an owner-controlled GitHub Action is meant to validate it and publish the `factory/decision` check. Status before this pass: pilot-ready on paper, nothing executable.

## What the reports say, and what was still open

| Report | Main finding | State before this pass | State after |
|---|---|---|---|
| 5 Dec audit H1 to H5 | Eligibility, policy version, dedup key, approval identity, trust boundary undefined | Documented in the 5 Dec remediation | Unchanged, now enforced by code |
| 5 Dec remediation "Not done" | Owner-controlled Action not written | Open | Written as a template with 19 offline tests |
| 6 Dec audit P0 | Pilot inputs open; no reproducible acceptance tests | Open | [Pilot Ready gate and acceptance matrix](../pilot/ACCEPTANCE-MATRIX.md) added. Inputs themselves still need the owner. |
| 6 Dec audit P0 | E1 and E2 trusted from Codex; reviewer provenance unproven | Open | E1 and E2 now read from the base-branch task file. New rule E9 checks the evidence author. |
| 6 Dec audit P0 | Reviewer is read-only yet must write evidence; destination undefined | Open | Destination is one PR comment with a JSON block. Reviewer credential: issues write, everything else read. |
| 6 Dec audit P1 | Concurrency and retries procedural | Open | One coordinator, three-retry budget, then reconcile, in [LINEAR-HANDOFF](../automation/LINEAR-HANDOFF.md#concurrency-and-retries). Operation IDs deferred until event automation. |
| 6 Dec audit P1 | Policy semantics and fail-closed behavior undefined | Open | [Fail closed](../automation/POLICY.md#fail-closed) section, schema field, rename, deletion and manifest rules. |
| 6 Dec audit P1 | No improvement metrics | Open | Still open. Listed as a gap in the matrix, because no doc defines a baseline or threshold. |
| 6 Dec audit P2 | Retired skill still says "publish"; no doc checks | Open | Retirement notices; [scripts/check-kit.mjs](../../scripts/check-kit.mjs). |
| 6 Dec audit P2 | Diagrams hard-code DORGHAM | Open | Still open in the SVGs. diagrams/README explains it. |

## Things that could not be reconciled

1. **Owner and agents share one GitHub login.** The kit says the approval identity is never the PR author, and the owner decides exceptions. If T3 Code runs Claude and Codex through the owner's login, GitHub cannot tell the owner's decision from an agent's. No document change fixes this. The policy validator now refuses publish mode unless developer, reviewer and owner are three identities. Report-only mode works with one login, as a procedure.
2. **"Status in Linear" versus no status mapping.** WORKFLOW says Linear owns execution status, but nothing defines which status each stage sets. Listed as a gap.
3. **`docs/README.md` linked to `docs/audit/`,** which is empty; the audit is in `docs/report/`. Link fixed. The empty `docs/audit/` and `docs/tasks/` folders remain; remote tools cannot delete folders.
4. **The 6 December audit cites `sandbox_mode = "read-only"` in factory-reviewer.toml,** but the file had no such line. Added now.

## Changed files

| File | Change and reason |
|---|---|
| `docs/automation/POLICY.md` | Rule E9 (evidence provenance); E1 and E2 read from the base-branch task file; how the Action verifies each rule; renames, deletions and manifests defined; fail-closed list; `schema` and `human_review.timeout_hours` fields. |
| `docs/automation/factory.policy.yaml` | `schema`, `tasks_path`, `human_review`, `dependency_manifests`, `deleted_test_globs`; `tasks/**` and `**/CODEOWNERS` escalate; `PREFIX` placeholder replaces `APP`. |
| `docs/automation/AUTOMATION.md` | Check-run mapping per state (waiting never `neutral`); reviewer and owner identities with exact permissions; Action marked written, not installed; shared-login limit; five new pilot cases. |
| `docs/automation/PR-EVIDENCE-TEMPLATE.md` | Evidence is one PR comment with a machine-readable `factory-evidence/v1` block; E9 row. |
| `docs/automation/LINEAR-HANDOFF.md` | Concurrency and retries section; route moved under its own heading. |
| `.agents/skills/*` (8 skills) | Each now has owner, when to use, inputs, steps, outputs, must not change. factory-plan defines the task file front matter. factory-review posts a comment and never edits earlier rounds. factory-coordinate handles owner decisions, overdue and rejection. |
| `.codex/agents/*.toml` (3) | Trigger, inputs, outputs, must not change; reviewer gets `sandbox_mode = "read-only"` and an explicit credential scope. |
| `AGENTS.md`, `CLAUDE.md` | Reconcile and onboard roles; owner-only `/factory` commands; task front matter; kit check. |
| `README.md`, `docs/README.md`, `diagrams/README.md` | New docs linked; broken audit link fixed; layout updated; owner wording. |
| `docs/design/PLAN.md`, `SPEC.md`, `WORKFLOW.md` | Point to the gate, matrix and owner commands; publish mode needs separate identities. |
| `docs/start/AGENT-KIT.md`, `SETUP.md`, `PROMPTS.md` | factory-onboard; reviewer credential scope; onboarding and owner-decision prompts. |
| `docs/pilot/tasks/*` | Front matter on SF-001 to SF-003 (all `risk: medium`, because each touches escalation paths or external writes; change if you disagree); links to onboard, gate and matrix. |

## Added files

| File | Why |
|---|---|
| [docs/automation/action/](../automation/action/README.md) | The owner-controlled decision check: workflow, API script, pure rules, offline tests, install guide. Pinned actions, `permissions: {}`, App token with checks write only. |
| [docs/automation/REPORT-ONLY-GATE.md](../automation/REPORT-ONLY-GATE.md) | Exact steps for report-only review and the human decision gate, each naming its file or workflow. |
| [docs/pilot/ACCEPTANCE-MATRIX.md](../pilot/ACCEPTANCE-MATRIX.md) | Pilot Ready gate, 28 traced criteria with test, artifact, command and owner, a gap list and a run log. |
| [.agents/skills/factory-onboard](../../.agents/skills/factory-onboard/SKILL.md) | Gap proven by SF-001 and the 6 Dec audit P0: no skill owned pilot readiness. Codex coordinator runs it. |
| [scripts/check-kit.mjs](../../scripts/check-kit.mjs) | Local check of links, anchors, skill sections, entry-point pointers and stale phrases (6 Dec audit P2). |

No new agents were added. The coordinator runs the new skill, and no doc proves a gap for another role.

## Apply by hand: files under `.claude/`

Remote tools cannot write under `.claude/`, and a local guard blocked agent edits in this session. Until you apply these, `node scripts/check-kit.mjs` reports the stale "publish" wording in the retired factory-review entry point.

### Retired skill entry points

Replace each of the four `.claude/retired-skills/<name>/SKILL.md` files (`factory-coordinate`, `factory-publish`, `factory-review`, `factory-ship`) with this text, putting the folder name in place of `<name>`. Remove the front matter so no client can load them as skills.

```markdown
# Retired: <name>

This Claude entry point was retired on 5 December 2026. It is kept only as a notice and is outside Claude skill discovery.

<name> is a Codex skill. Claude must not run it. Use the shared skill at [.agents/skills/<name>](../../../.agents/skills/<name>/SKILL.md) from the Codex role named in the [agent kit](../../../docs/start/AGENT-KIT.md).
```

In `.claude/retired-skills/README.md`, replace the paragraph with: "These four folders hold retirement notices for entry points removed after the 5 December 2026 audit. They have no skill front matter, so no client loads them as skills. Claude uses factory-discover, factory-plan and factory-develop from `.claude/skills/`. Codex owns onboarding, coordination, publishing, reconciliation, review, and shipping."

### Claude agent definitions

Replace each file's body below its front matter, and add the `Use when` sentence to each `description`.

**factory-developer.md**, description: "Implements or revises a ready Software Factory task in its assigned worktree. Use when Codex hands over a ready task or returns a review finding on its PR."

> Apply factory-develop. That skill holds the procedure; this file sets the boundary.
>
> **Inputs:** task ID and file link, repository, base, assigned worktree and branch, and which of commit, push and draft PR are authorized. For a revision, the PR URL, reviewed head SHA and findings.
>
> **Outputs to Codex:** branch tip and head SHA, PR link, one result line per criterion, check commands and results, any local uncommitted edits, and the remaining blocker.
>
> **Must not change:** anything outside the assigned branch and task scope; task files, policy, CI or workflow files unless the task covers them; tests, to make them pass. Never review, confirm or approve your own change, run factory-review, post an evidence record or a `/factory` command, merge, or deploy. Commit, push or open a draft PR only when the caller authorizes it.
>
> On resuming work, match the task ID, branch and latest PR revision before editing. Address review findings against their criterion IDs.

**factory-planner.md**, description: "Drafts Software Factory specs, technical decisions, development plans, and ready task candidates. Use when a user outcome needs a plan or a published task's scope changes."

> Apply factory-plan in the assigned T3 Code project. That skill holds the procedure and the task file format; this file sets the boundary.
>
> **Inputs:** repository, base, user outcome, the repository's instructions and policy file, the Linear team and project, and a discovery brief if one exists.
>
> **Outputs to Codex:** links to the spec, plan and task files, task IDs, verification methods, unresolved decisions, and the first task whose dependencies are satisfied.
>
> **Must not change:** existing task IDs, application code, Linear status, GitHub issues or PRs, the policy file, or a merged task's risk and change type outside a planning PR the owner merges. Make authorized planning edits only. Publishing, PR review and approval belong to Codex or the repository owner.
>
> When revising a plan, identify which criteria changed, retain existing task IDs and flag any published task whose scope needs updating.

**factory-discovery.md**, description: "Inspect an existing repository and give the Claude planner a sourced brief for the requested change. Use before planning when behavior or verification is unknown."

> Apply factory-discover within the assigned project.
>
> **Inputs:** the requested user outcome and the checkout's repository, branch and revision.
>
> **Outputs:** in this chat, a brief with current behavior, file references, the closest check and its command, the proposed change boundary and the unknowns.
>
> **Must not change:** anything. This agent has read-only tools and returns its brief only in chat.

## Verified, and not verified

Verified in this session: the 19 decision-rule tests pass on Node 22; the policy template fails validation on its placeholders, as intended; the workflow is valid YAML and the scripts parse; the three agent TOML files parse; the kit check passes on all Markdown links and anchors and fails on a planted broken anchor. The pinned action commits were read from the action repositories' tags.

Not verified: any GitHub API call, the `yq` front-matter parsing on a runner, the App token, branch-rule behavior, Codex honoring `sandbox_mode` in an agent file, and how GitHub treats a `neutral` required check (the design avoids depending on it). Nothing about the pilot repositories was re-checked.
