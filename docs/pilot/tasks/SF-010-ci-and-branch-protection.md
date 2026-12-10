---
id: SF-010
risk: medium
change_type: configuration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-010 · Real CI and branch protection

**Outcome:** Broken or unreviewed code cannot reach `main`.

**Scope:** Two CI jobs, and repository settings the owner changes. No review integration; cubic is not required until a workflow publishes its check.

1. In `.github/workflows/kit-check.yml`, give the existing job an explicit `name: Kit check`, so the check name matches the job.
2. Add a second job, `dashboard-build`, with `name: Dashboard build`. It has its own checkout (the same pinned SHA the kit job uses), its own Node 22 setup (pinned by SHA), then `npm ci` and `npm run build`, both with `working-directory: apps/dashboard`.
3. Owner protects `main`: require a pull request, require both `Kit check` and `Dashboard build` as status checks, require conversation resolution, require the branch to be up to date, block force-push, and enforce the rules for administrators too.
4. Owner enables auto-merge and automatic branch deletion.

**Criteria:**
- AC-01: A PR with a bad dashboard import turns `Dashboard build` red and cannot merge (AL-01).
- AC-02: A direct push to `main`, including by an administrator, is rejected; a PR with an unresolved thread cannot merge (AL-02).
- AC-03: Auto-merge and automatic branch deletion are both enabled.
- AC-04: Both required checks report a result on a fresh PR, so no PR waits forever on a check name that never appears.

**Verification:**
- Throwaway PR with a bad import: `gh pr checks` shows `Dashboard build` failing and the PR not mergeable.
- Direct push to `main` as an administrator: `git push` exits non-zero.
- `gh api repos/iDorgham/Software-Factory/branches/main/protection --jq '.enforce_admins.enabled, .required_status_checks.contexts'` prints `true` and lists both `Kit check` and `Dashboard build`.
- `gh api repos/iDorgham/Software-Factory --jq '{allow_auto_merge, delete_branch_on_merge}'` prints both as `true`.
