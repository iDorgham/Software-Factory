---
id: SF-007
risk: high
change_type: integration
depends_on: [SF-004, SF-006]
release_target: none authorized yet
---
# SF-007 · Add owner approval actions, if approved by design

**Owner:** Repository owner approves the design; Claude develops; Codex reviews. **Criteria:** DB-05 and DB-07.

The owner has approved decision submission from the dashboard. This task remains blocked until SF-004's security design is reviewed and tested in a test repository. Use the GitHub App user-token flow and existing owner command record described in [DASHBOARD-DECISIONS.md](../../design/DASHBOARD-DECISIONS.md).

1. Display the exact PR head SHA and evidence that will be decided.
2. Recheck the authenticated actor, owner authority, repository, and current PR head immediately before submission.
3. Record approve/reject with a required reason through the approved system-of-record path. Do not merge or deploy.
4. Reject stale revisions and show the user how to refresh and review current evidence.
5. Test unauthorized actor, wrong repository, stale SHA, duplicate submission, provider failure, and successful decision recording against an approved test PR.

**Acceptance:** Only the authorized owner can record a reasoned decision for the current revision; the decision is auditable and does not merge or deploy the PR.
