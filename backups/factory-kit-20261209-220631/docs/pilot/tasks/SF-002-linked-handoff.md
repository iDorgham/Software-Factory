---
id: SF-002
risk: medium               # Writes to Linear and GitHub.
change_type: integration
depends_on: [SF-001]
---
# SF-002 · Preview and run one Linear-to-GitHub handoff

**Depends on:** SF-001. **Owner:** Codex coordinator. **Criteria:** AC-02. Track execution status in Linear after the pilot project is configured.

1. Preview the Linear plan document update and the GitHub issue body from one ready task. Include one unready task to confirm it will not publish.
2. Confirm the chosen publishing route, issue visibility and link-back method in the [handoff recipe](../../automation/LINEAR-HANDOFF.md).
3. Run the authorized write twice. Record both runs and the resulting links. In an isolated test project, simulate an interrupted or missing link-back and confirm recovery finds the existing GitHub issue by its task ID without deleting records.

**Acceptance:** One plan document and one GitHub issue exist for the ready task, links work in both directions, and the unready task has no GitHub issue.
