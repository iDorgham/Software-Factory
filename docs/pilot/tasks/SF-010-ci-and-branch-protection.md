---
id: SF-010
risk: medium
change_type: configuration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-010 · Real CI and branch protection

**Outcome:** Broken or unreviewed code cannot reach `main`.

**Scope:** Two CI jobs, the matching required-check name in the policy file, and branch protection. No review integration; cubic is not required until a workflow publishes its check. Auto-merge is not enabled here: it waits for SF-017, when the decision check is required.

1. In `.github/workflows/kit-check.yml`, give the existing job an explicit `name: Kit check`. In `.factory/policy.yaml`, change `required_checks` to `Kit check` in the same change, so the gate looks for the name the job now reports. The policy file is a review case (HR-02). Update the matching setup note in `docs/TODO-SETUP-GUIDE.md` §1.7 (and its status line) to say `Kit check`, so the guide does not contradict the policy.
2. Add a second job, `dashboard-build`, with `name: Dashboard build`. It has its own checkout (the same pinned SHA the kit job uses, with `persist-credentials: false`), its own Node 22 setup (pinned by SHA), then `npm ci` and `npm run build`, both with `working-directory: apps/dashboard`.
3. Owner protects `main`: require a pull request, require both `Kit check` and `Dashboard build` as status checks, require the branch to be up to date, require conversation resolution, block force-push, and enforce the rules for administrators too.

**Criteria:**
- AC-01: A PR with a bad dashboard import turns `Dashboard build` red and cannot merge (AL-01).
- AC-02: A direct push to `main`, including by an administrator, is rejected; a PR with an unresolved thread cannot merge (AL-02).
- AC-03: Both required checks report a result on a fresh PR, and the policy's required check name matches the job name, so no PR waits forever on a check that never appears.

**Verification:**
- Throwaway PR with a bad import: `gh pr checks` shows `Dashboard build` failing and the PR not mergeable.
- Throwaway PR with an unresolved thread: the PR is blocked by conversation resolution.
- Direct push to `main` as an administrator: `git push` exits non-zero.
- `gh api repos/iDorgham/Software-Factory/branches/main/protection --jq '{enforce_admins: .enforce_admins.enabled, strict: .required_status_checks.strict, contexts: .required_status_checks.contexts, allow_force_pushes: .allow_force_pushes.enabled}'` prints `enforce_admins` true, `strict` true, both contexts listed, and `allow_force_pushes` false.
- `grep -A3 "required_checks" .factory/policy.yaml` shows the `name:` line as `Kit check`.
