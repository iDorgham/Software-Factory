---
id: SF-001
risk: medium               # Touches .factory/policy.yaml and repository settings, which are escalation paths.
change_type: configuration
depends_on: []
---
# SF-001 · Record the pilot and access mapping

**Depends on:** Pilot selection. **Owner:** Codex coordinator. **Criteria:** AC-01. Track execution status in Linear after the pilot project is configured.

1. Run [factory-onboard](../../../.agents/skills/factory-onboard/SKILL.md). Confirm the GitHub repository, base branch, T3 Code project and one small change.
2. Record the Linear workspace/team and project, repository issue visibility and an available release or preview target.
3. Commit `.factory/policy.yaml` from the [template](../../automation/factory.policy.yaml) in report-only mode. Record the task prefix, publishing route, eligible changes, escalation triggers, review round limit, and the decision identity: a GitHub App for the decision check, or a separate eligible machine user for approval reviews.
4. Ask Claude to draft the change plan and first task. Codex checks readiness.

5. Fill the [Pilot Ready gate](../ACCEPTANCE-MATRIX.md#pilot-ready-gate).

**Acceptance:** One plan and one ready task have a known repository, intended audience, validation method and release target or explicit release blocker. The repository has a committed policy file with a named decision identity that is not the PR author.
