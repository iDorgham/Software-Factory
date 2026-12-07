---
id: SF-003
risk: medium               # Installs .github workflow files and releases to a target.
change_type: integration
depends_on: [SF-002]
---
# SF-003 · Prove the review and shipping loop

**Depends on:** SF-002. **Owners:** Claude develops, Codex coordinates and reviews. **Criteria:** AC-03 through AC-05. Track execution status in Linear after the pilot project is configured.

1. Build one scoped change, open the linked draft PR and collect checks on the reviewed commit.
2. Install the [decision check](../../automation/action/README.md) in report-only mode and follow the [report-only review and human decision gate](../../automation/REPORT-ONLY-GATE.md). Post the [PR evidence record](../../automation/PR-EVIDENCE-TEMPLATE.md) and rehearse the [automatic confirmation cases](../../automation/AUTOMATION.md#pilot-checks-before-enabling-live-confirmation), including new pushes, duplicate events, a PR that touches an escalation path, and a change to the policy file. Fixes go back to the same branch and PR and trigger fresh checks. Record each case in the [acceptance and evidence matrix](../ACCEPTANCE-MATRIX.md).
3. Use the authorized release path and verify the key outcome on its target. Record the version, evidence and any recovery required.

**Acceptance:** The original task links to the PR, evidence, approval, release and target verification. If no release target is authorized, report the PR outcome and keep shipping pending.
