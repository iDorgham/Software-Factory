# Operating workflow

1. **Specify (SDD).** In T3 Code, Claude reads the repository’s rules and current behavior, writes or updates the relevant spec, records technical decisions in a design when needed, and creates a plan and task files before implementation. Each task gets a canonical ID (`<PREFIX>-<NNN>`), scope, dependencies, acceptance criteria, risk, change type and validation steps. Codex checks readiness and unresolved product choices before build work starts.
2. **Review and publish.** Codex checks readiness using the connected Linear MCP plugin. It returns gaps to Claude and raises unresolved product decisions with the repository owner. Once ready, it updates the Linear plan and creates or reuses a linked GitHub execution issue. Keep the versioned source reference and links in both systems.
3. **Build.** Claude works in one isolated worktree on one feature branch and opens a draft PR connected to the issue. Claude records local checks and attaches preview evidence when it helps show the expected behavior.
4. **Check and review.** CI runs required checks. Codex compares the latest diff and evidence with the task. Clear failures return to Claude. Revisions update the same PR and restart affected checks and review. After three focused attempts at the same failure, or after the policy's total review round limit for the PR (default 5), report the evidence and route the task to the repository owner.
5. **Confirm.** The Codex reviewer posts the evidence record as a PR comment: how each criterion was verified, judges [eligibility](../automation/POLICY.md#what-counts-as-an-eligible-change) against the base-branch policy, links trusted required checks, and rechecks the PR head before writing the evidence record. A new commit or policy change requires a new assessment. For an eligible change, an owner-controlled GitHub Action validates the record and publishes the [decision check](../automation/AUTOMATION.md#trust-boundary-and-identities). A reproducible failure returns to Claude. Ambiguous evidence or a sensitive change routes to the repository owner with the current commit, what was checked, and the decision requested. The owner records the decision with a `/factory approve` or `/factory reject` comment, as in the [human decision gate](../automation/REPORT-ONLY-GATE.md#4-the-human-decision-gate).
6. **Merge, release and verify.** Use the configured GitHub branch rules and the existing release path. Record the shipped revision, target, behavior check and result. If the check fails, block completion and follow the project’s approved recovery procedure. Mark shipped after verification.

## System boundaries

| Record or action | Source of truth |
|---|---|
| Spec, plan, task files, policy file and code | Git repository and source revision |
| Backlog, readiness, execution status and coordination | Linear. Task files in Git define scope and criteria. Their dependency notes are planning context. |
| Diff, current commit, CI and merge | GitHub |
| Actual release outcome | Project release system and recorded verification |

Automatic approval, merge and deployment are separate settings. In preview mode, show the proposed writes and checks. Before enabling live writes, confirm repository visibility, publishing permissions and the approved provider for the project. Keep private context out of public issue bodies. Deduplicate publishing by the [canonical task ID](../automation/LINEAR-HANDOFF.md#canonical-task-key) from the Git task file and the target repository, never by a Linear issue ID. If GitHub creation succeeds and the Linear link fails, recover the existing issue before retrying the link.

## Minimum handoff data

- **Plan:** project, intent, scope, versioned spec and plan references, dependencies, task links.
- **Task:** canonical task ID, target repository, owner, risk, change type, acceptance criteria, checks, Linear URL and GitHub issue URL.
- **PR and approval:** fill the [PR evidence record](../automation/PR-EVIDENCE-TEMPLATE.md) with the head SHA, base, criteria results and links, eligibility result, trusted check runs, decision, reviewer identity, and [policy version](../automation/POLICY.md#policy-version).
- **Release:** version or commit, target, release URL or run ID, verification outcome and recovery reference.

See the [Linear handoff recipe](../automation/LINEAR-HANDOFF.md) for publish and retry behavior.

### Compact handoff block

Send this short block in the thread or in the record the sending role may already write to. It is a pointer, not a memory database: the receiver re-reads the linked records before acting.

```text
Task: <ID, or "none assigned">
Stage: <current stage>
Repository / base / branch:
Head: <full SHA>
Links: task file, Linear item, GitHub issue, PR, evidence comment, decision check, release/verification artifacts (only those that exist)
Authorized: <exact actions, and who authorized them>
Verified: <command or step -> result, at which SHA>
Not verified:
Blocker or open decision:
Next owner and action:
```

## Status without invented progress

Answer status questions from existing records and keep these two models separate:

- **Pilot readiness:** use the rows of the [Pilot Ready gate](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate) and its matrix (`documented`, `configured`, `observed`, or `not needed for report-only` where the gate allows). A required row passes only on evidence from the current run.
- **Task progress:** use the [derived stage](DASHBOARD-READ-MODEL.md#derived-progress-stage) in the dashboard read model, showing the raw Linear and GitHub state beside any label. Use `Unknown` when records do not support one.

Do not invent progress percentages or progress bars. Name what is done, what is blocked, what could not be read, and one next action with its owner.

User-facing replies apply [the shared response standard](../start/RESPONSE-STANDARD.md), including scope-specific progress, motivation and learning, and one next prompt. This does not change the evidence or approval workflow.
