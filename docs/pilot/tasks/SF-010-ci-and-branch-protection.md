---
id: SF-010
risk: medium
change_type: configuration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-010 · Real CI and branch protection

**Outcome:** Broken or unreviewed code cannot reach `main`.

**Scope:** One CI workflow, and repository settings the owner changes.

1. Add `npm ci && npm run build` in `apps/dashboard` to the existing `Kit check` workflow, which already runs the kit check and decision tests.
2. Owner protects `main`: require a PR, require the CI check and the cubic check, require conversation resolution, require the branch to be up to date, block force-push.
3. Owner enables auto-merge and automatic branch deletion.

**Criteria:**
- AC-01: A PR with a bad dashboard import is red (AL-01).
- AC-02: A direct push to `main` is rejected, and a PR with an unresolved thread cannot merge (AL-02).

**Verification:** Throwaway PR with each fault; `gh api repos/iDorgham/Software-Factory/branches/main/protection`.
