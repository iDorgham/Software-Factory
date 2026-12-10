---
id: SF-010
risk: medium
change_type: configuration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-010 · Real CI and branch protection

**Outcome:** Broken or unreviewed code cannot reach `main`.

**Scope:** One CI job, and repository settings the owner changes. No review integration; cubic is not required until a workflow publishes its check.

1. Add a dashboard build job to the existing `Kit check` workflow: `npm ci && npm run build` with `working-directory: apps/dashboard`.
2. Owner protects `main`: require a pull request, require the `Kit check` status, require conversation resolution, require the branch to be up to date, block force-push, and enforce the rules for administrators too.
3. Owner enables auto-merge and automatic branch deletion.

**Criteria:**
- AC-01: A PR with a bad dashboard import is red (AL-01).
- AC-02: A direct push to `main`, including by an administrator, is rejected; a PR with an unresolved thread cannot merge (AL-02).
- AC-03: Auto-merge and automatic branch deletion are both enabled.

**Verification:**
- Throwaway PR with a bad import: `gh pr checks` shows the build failing.
- Direct push to `main` as an administrator: `git push` exits non-zero.
- `gh api repos/iDorgham/Software-Factory/branches/main/protection --jq '.enforce_admins.enabled'` prints `true`.
- `gh api repos/iDorgham/Software-Factory --jq '{allow_auto_merge, delete_branch_on_merge}'` prints `{"allow_auto_merge":true,"delete_branch_on_merge":true}`.
