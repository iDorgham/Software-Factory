---
id: SF-004
risk: medium
change_type: docs
depends_on: []
release_target: none authorized yet
---
# SF-004 · Resolve dashboard product and security design

**Owner:** Repository owner with Codex coordination. **Criteria:** Dashboard spec decisions 1–7.

1. Record the owner's selection to keep dashboard code in the Software Factory repository and use Studio as the first pilot project.
2. Design the owner-only sign-in and GitHub App user-token flow for direct approve/reject comments. Restrict access to the pilot repository and verify the owner identity, exact current SHA, and reason before any write.
3. Confirm the local prototype with synthetic data, read-only source access, no new database, and manual refresh as the initial scope. Defer hosted deployment until a separate review.
4. Record provider access, data freshness, audit, error handling, and recovery behavior in the reviewed design.

**Acceptance:** Owner decisions are recorded in [DASHBOARD-DECISIONS.md](../../design/DASHBOARD-DECISIONS.md). A reviewed design proves that approval comments are authored as the repository owner, target only the current PR SHA, require a reason, and cannot merge or deploy. Validate this in a test repository before connecting real Studio data. No hosted deployment begins without a separate decision.
