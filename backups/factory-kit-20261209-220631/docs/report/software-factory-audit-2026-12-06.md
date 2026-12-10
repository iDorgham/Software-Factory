# Software Factory — project audit

**Date:** 6 December 2026  
**Scope:** Local documentation, pilot plans, policy/evidence design, agent instructions, handoff/recovery procedures, and diagram consistency. Five independent reviews were synthesized. No live integrations, approvals, deployments, credentials, or repository settings were changed or tested.

## Executive assessment

Software Factory is a thoughtful, safety-conscious operating blueprint. Its strongest features are bounded pilot scope, explicit ownership, canonical task identity, commit-specific evidence, separate approval/merge/deployment decisions, and a definition of shipped that requires checking behavior on the intended target.

It is **ready to prepare a controlled report-only pilot**, not demonstrated as a functioning automated factory. No executable decision Action, application, CI/test harness, configured target policy, or completed end-to-end pilot evidence was observed in this folder. This is not a failure for a documentation-stage project, and the README correctly discloses its pilot status. It does mean the next investment should be operational proof, rather than more diagrams or broader orchestration.

**Recommendation:** select one repository, one small task, one coordinator, one publishing route, and one nonproduction verification target. Prove planning through verified delivery with a human decision. Enable automatic confirmation only after its authority, provenance, policy semantics, and failure behavior are independently tested.

## Pros

### 1. Clear completion boundary

The project distinguishes a ready PR from shipped software. A changed behavior must be checked on the intended target. This avoids the common failure of treating merge as delivery.

**Evidence:** `README.md:18–22`; `docs/design/SPEC.md:25–33`; `.agents/skills/factory-ship/SKILL.md:12–16`.

### 2. Good scope and role separation

The pilot is deliberately small. Claude plans and develops; Codex coordinates and follows delivery; the `factory_reviewer` role creates review evidence without publishing decisions. Approval, merge, and deployment remain separate repository-specific controls.

**Evidence:** `docs/design/SPEC.md:19–23`; `AGENTS.md`; `docs/start/AGENT-KIT.md`; `docs/automation/AUTOMATION.md:36–46`.

### 3. Strong traceability design

A durable Git task ID links planning files, Linear, GitHub, branches, PRs, and evidence. The source-of-truth division is clear: Git defines scope, Linear coordinates, GitHub records execution, and the release system records delivery.

**Evidence:** `README.md:76–85`; `docs/design/WORKFLOW.md:10–19`; `docs/automation/LINEAR-HANDOFF.md:5–20`.

### 4. Conservative evidence and trust model

Evidence is tied to the current PR revision and policy version. Passing CI alone does not imply approval. The proposed owner-controlled Action reads base-branch policy, avoids running PR code, and verifies expected check publishers. Untrusted PR content is explicitly recognized.

**Evidence:** `README.md:61–72`; `docs/automation/AUTOMATION.md:17–57`; `docs/automation/POLICY.md:7–17`.

### 5. Useful recovery and onboarding material

The handoff addresses partial link failures and reuses the existing issue rather than blindly creating another. Pilot tasks include negative scenarios. Navigation is extensive: the local audit validator reported no broken relative files or anchors across 147 Markdown links. That validates local navigation only—not external URLs or integrations.

**Evidence:** `docs/automation/LINEAR-HANDOFF.md:34–45`; `docs/pilot/tasks/`; `docs/README.md`; `diagrams/README.md`.

## Cons and prioritized improvements

Priority here means **when to resolve an issue**, not proof of a currently exploited vulnerability.

| Priority | Finding | Why it matters | Smallest useful improvement |
|---|---|---|---|
| P0: before the pilot | Required pilot inputs remain open | There is no concrete environment in which to prove the flow | Complete SF-001 with exact repository, branch, task, Linear/T3 Code records, target, identities, checks, policy, and recovery owner |
| P0: before claiming success | Acceptance and release checks are not packaged as reproducible tests | Different operators can accept different forms of proof | Add an acceptance/evidence matrix and a target-specific verification runbook |
| P0: before automatic confirmation | The decision Action is proposed, not observed | Written rules do not enforce a merge gate | Install and observe the owner-controlled workflow and branch rules in the selected target repository |
| P0: before automatic confirmation | E1/E2 and reviewer provenance remain trust gaps | A decision can depend on unverified task classification or author-supplied evidence | Validate classification against owner-controlled records; route judgment or uncertain evidence to human review |
| P0: before relying on the reviewer | Read-only configuration and evidence-write responsibility are ambiguous | The reviewer may be unable to record evidence, or may receive excessive permissions | Define the evidence destination and narrowly scoped artifact-writing capability |
| P1: before event automation | Concurrency, retries, and lifecycle state are procedural | Concurrent or interrupted runs can duplicate or misorder writes | Start with one coordinator; add qualified keys, operation IDs, bounded retries, and reconciliation rules |
| P1: before expansion | Policy semantics and failure outcomes lack executable definitions | Evaluators can disagree or mishandle unavailable inputs | Version the schema; test boundaries and fail-closed behavior |
| P1: during the pilot | Improvement metrics and software outcome checks are incomplete | A successful artifact chain does not prove quality or saved effort | Capture task-specific behavior, regression scope, timing, rework, and intervention data |
| P2: maintenance | Historical status, retired skills, and diagrams drift | Readers can follow outdated ownership or capability language | Use deprecation stubs, a status matrix, and documentation checks |

### 1. Turn open decisions into a hard Pilot Ready gate

The repository/target, Linear team/project, allowed actions, policy values, and identities are still open inputs. Candidate inventories are not a completed readiness record, and historical connector failures are not fresh connectivity tests.

Add a single completed decision record with a read-only connectivity check for both agent sessions. Stop if a required placeholder remains. Make it clear which controls are documented, configured, and observed.

**Evidence:** `docs/design/SPEC.md:35–40`; `docs/pilot/PILOT-INVENTORY.md:14–30`; `docs/start/SETUP.md:5–10`; `docs/pilot/tasks/SF-001-pilot-target.md`.

### 2. Make acceptance and release verification repeatable

The acceptance criteria describe outcomes, but lack a standard fixture, action/command, expected state, artifact, verifier, and pass/fail rule. Release verification also needs exact target steps, timeouts, a recovery owner, and closure conditions.

Use one row per criterion:

`Criterion → setup → action → expected result → evidence → verifier → pass/fail`

For release, additionally record reviewed revision, merge/squash mapping, artifact ID, environment, deployment run, smoke/regression result, and recovery disposition. A valid manual observation can be pilot evidence; it must not be presented as proof of an automated control.

**Evidence:** `docs/design/SPEC.md:25–33`; `docs/design/PLAN.md:7–21`; `docs/design/WORKFLOW.md:21–26`.

### 3. Close approval provenance gaps before enabling automation

The proposed Action independently recomputes E3–E8, not E1/E2. Shared Claude/Codex GitHub identity also prevents reliable attribution of reviewer evidence. These are openly documented design limitations, not observed runtime failures.

Resolve task readiness/risk and change type against canonical owner-controlled records. Some classification is judgment-dependent: if it cannot be reliably verified, require human review instead of pretending it is fully machine-verifiable. Use a distinct reviewer identity or independently trusted evidence-production path, separate from the developer and decision publisher. Bind evidence to immutable artifacts, revision, policy, check provenance, and evaluator version.

Require negative tests proving stale, forged, incomplete, developer-authored, wrong-repository, unavailable, and report-only inputs cannot yield automatic success. Check that branch protection blocks absent or skipped evaluation as well as explicit failures.

**Evidence:** `docs/automation/AUTOMATION.md:17–23,42–57`; `docs/automation/POLICY.md:23–32`; `docs/automation/PR-EVIDENCE-TEMPLATE.md:20–45`.

### 4. Clarify and enforce agent capabilities

`factory-reviewer.toml` declares `sandbox_mode = "read-only"` while the reviewer must write evidence. This is an unresolved capability contract, not necessarily an impossible runtime arrangement: a read-only filesystem may coexist with an external artifact-writing tool. The destination and allowed operation are not defined.

Choose that destination explicitly. Preserve read-only code/ref access while allowing only the required evidence write. Demonstrate denials for code changes, check publishing, approval, merge, and deployment. Prefer a compact capability table tied to real runtime settings rather than another long prompt.

Replace retired Claude skill bodies with deprecation stubs; the retired review description still includes publishing language inconsistent with the live role.

**Evidence:** `.codex/agents/factory-reviewer.toml:3–5`; `.agents/skills/factory-review/SKILL.md:12`; `docs/start/AGENT-KIT.md:41–49`; `.claude/retired-skills/factory-review/SKILL.md:2`.

### 5. Keep resilience lean until the first path works

Repository-scoped task identity is intended, but Linear title-prefix lookup alone can collide when projects/prefixes are shared. One-publisher rules do not prevent two simultaneous read-before-create operations. Retry instructions also lack budgets and terminal reconciliation states.

For the pilot, enforce a single active coordinator and persist repository/project/task identity. Reconcile authoritative records after any ambiguous write. Before event-driven expansion, define operation IDs, bounded retries, timeouts, and explicit pending/reconciliation/recovery states. Reuse the existing release pipeline rather than building a second deployment system.

**Evidence:** `docs/automation/LINEAR-HANDOFF.md:7–20,29–37`; `docs/automation/AUTOMATION.md:15`; `.agents/skills/factory-ship/SKILL.md:8–16`.

### 6. Define policy semantics and operational requirements

Specify how paths, renames, deletions, generated files, dependency changes, size limits, and semantic escalation are evaluated. Missing policy, invalid schema, unknown values, placeholders, API failures, and stale data must not produce success. Define what base-branch or approval-machinery changes invalidate evidence; head SHA plus policy version alone may not capture the full tested context.

Add minimum requirements for credential scope, secret handling, evidence retention, structured error/correlation data, retry limits, and manual fallback. These should be small, testable onboarding requirements—not a new observability platform.

**Evidence:** `docs/automation/POLICY.md:23–32`; `docs/automation/factory.policy.yaml:6–75`; `docs/automation/AUTOMATION.md:7–15,27–55`.

### 7. Measure actual value and maintain the kit

Capture time-to-ready, handoff time, review/rework rounds, owner interventions, recovery events, release-to-verification time, and verification failures. Define start/end events and retain run links. Establish a comparable manual baseline before claiming improvement; one run demonstrates feasibility, not reliable performance.

Require a user-visible/operational outcome and regression boundary in every task. Add a sanitized completed configuration to reduce setup friction. Mark historical remediations separately as documented/configured/observed. Replace hard-coded DORGHAM in reusable diagrams with configured repository owner. Add local documentation checks for links, skill pointers, and stale role language.

**Evidence:** `README.md:107–111`; `docs/design/PLAN.md:19–21`; `docs/report/ENHANCEMENTS-REPORT.md:7–56`; `diagrams/00-software-factory-master.svg:73–74`; `diagrams/06-roadmap.svg`; `docs/automation/factory.policy.yaml`.

## What should be added

**Now:** a completed Pilot Ready record; an acceptance/evidence matrix; a selected target's check manifest; a release/recovery runbook; an explicit evidence destination; a sanitized reference configuration; and a pilot scorecard.

**Before automatic confirmation:** observed owner-controlled enforcement and branch rules, trusted reviewer provenance, verified eligibility sources, precise policy semantics, role-denial tests, and negative decision tests.

**Only after proof:** enforced concurrency and durable orchestration, broader event triggers, native synchronization, multi-repository support, and richer monitoring. This audit does not justify a new platform, database, paid service, or custom orchestrator. Prefer existing authorized CI, release pipelines, artifacts, and provider capabilities; evaluate maintained options before building a custom component.

## Recommended next sequence

1. **Finish SF-001:** select and verify one pilot environment. Exit when all required fields and permissions have current evidence.
2. **Run SF-002:** publish one ready task in preview/report-only mode. Exit when links are bidirectional and retry/partial-link recovery reuses the same records.
3. **Run SF-003 manually:** develop, review the current revision, obtain the owner's decision, release to the selected nonproduction target, and verify behavior. Exit when each criterion has evidence and the release maps to the reviewed change.
4. **Exercise failure cases:** new commits, changed policy, missing checks/evidence, ambiguous writes, missing artifact mapping, and failed verification. Exit when stale evidence cannot pass and failures remain open with a clear next owner/action.
5. **Evaluate automatic confirmation:** implement only the minimum proven control in the target repository, observe denial/conformance tests, then decide whether it saves enough effort to enable. Broader expansion requires repeated successful runs and owner-approved performance/control thresholds.

## Limitations

Git metadata resolved to the parent `D:/Work/AI/Projects`, where ownership and access checks prevented revision and working-tree verification. No permissions or global Git configuration were changed. Provider permissions, branch protection, identities, release configuration, target behavior, and runtime sandbox/tool enforcement remain unverified. Historical inventory findings were not revalidated against live providers. Absence of implementation in this folder does not prove absence in external target repositories.

All improvements are proposed. Project source files were not edited; this report is a separate audit artifact.
