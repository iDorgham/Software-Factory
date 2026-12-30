# Wiring Guide (English) — make the factory "provably automatic"

> Part of the comprehensive guide: [docs/guide/README.md](../guide/README.md) · [Automation, policy, and evidence](../guide/07-automation-policy-and-evidence.md)

## Preferred path (use `/factory setup` first)

Run `/factory setup` first. It is intended to automate safe wiring steps (file TODO fills, gh checks/vars; branch protection/rulesets only after owner confirmation) and give step-by-step fallback for manual-only items (GitHub App private key/install, Linear/T3 auth). Treat this as proposed until observed in your repo.

The sections below remain as the detailed fallback/reference checklist.



This repo now contains the in-repo wiring files. They are safe defaults (report-only / fail-closed).
“Automatic” becomes provably true only after you fill real identities/secrets, connect MCP, and capture one clean end-to-end run.

## Files created (edit/fill these)

- `.factory/policy.yaml` — REAL policy file (still has TODOs/placeholders; decision check will FAIL CLOSED until filled).
- `.github/workflows/factory-decision.yml` — installed decision workflow (report-only). Has TODOs for CI workflow name and secrets/vars.
- `.github/factory/decision.mjs` + `.github/factory/decision-core.mjs` — decision logic (base-branch only; never runs PR code).
- `.github/workflows/kit-check.yml` — runs `node scripts/check-kit.mjs` + decision-core tests on PR/push (recommended).

## What you must fill in (owner/admin)

### A) `.factory/policy.yaml` (REQUIRED)
Fill these real values (no placeholders):

- `owner`: your human GitHub login (the only one allowed to post `/factory approve|reject`).
- `publishing.linear_team`: real Linear team key/name used by the project.
- `publishing.linear_project`: real Linear project URL (or the exact project identifier you use).
- `identities.developer`: GitHub login that will push Claude branches / open PRs.
- `identities.reviewer`: GitHub login/app that will post the factory evidence PR comment.
  - MUST be different from `developer`.
  - MUST be different from `owner`.
- `identities.decision_publisher`: GitHub App slug that publishes the `factory/decision` check.
- `required_checks[0].name`: EXACT required check-run name as shown on PRs (e.g. `Kit check`).
  - Also make sure `app` matches who publishes it (usually `github-actions`).

Keep:
- `mode: report-only` until a real run is observed.
- `publishing.route: ready-task` (do NOT enable Linear native sync for the same team+repo at the same time).

### B) GitHub App for decision publishing (REQUIRED for decision automation)
Create the decision App with the one-click helper, owned by the repo owner. The key goes straight into the environment, and no local copy remains:

```powershell
.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset decision -Owner iDorgham -KeyLocation Actions -Repo iDorgham/Software-Factory
```

Its permissions are Checks = Read & write; Contents, Pull requests and Issues = Read-only. No webhook. Install it on `iDorgham/Software-Factory` only. The full steps, with links, are in the [GitHub Apps guide](../guide/09-github-apps.md).

The helper stores the credentials in the environment `factory-decision`. For a new environment it limits the environment to the repository's default branch, because the workflow runs from `pull_request_target` and `workflow_run`. An existing environment must already allow only the default branch, or the helper stops:
- Actions variable: `FACTORY_DECISION_APP_CLIENT_ID` = the App client ID
- Actions secret: `FACTORY_DECISION_APP_PRIVATE_KEY` = the App private key

Then confirm `.github/workflows/factory-decision.yml` uses those names (it does).

### C) Workflow name (REQUIRED, already set in this repo)
`.github/workflows/factory-decision.yml` sets `workflows: ["Kit check"]`, the name of the CI workflow in `.github/workflows/kit-check.yml` that publishes the required check. Keep it equal to the exact workflow name(s) that publish your required checks. For a different CI workflow, replace `"Kit check"` with that name and set `required_checks.name` in `.factory/policy.yaml` to match.

### D) Linear + T3 Code MCP wiring (REQUIRED for “Linear automatic”)
In the SAME T3 Code project (same repo + base branch `main`):
- Connect GitHub for the repo.
- Connect Linear MCP plugin to the correct Linear workspace/team.
- Claude and Codex sessions must point to the same project/repo/base.
- Only the Codex `factory_coordinator` should perform Linear/GitHub publishing writes (and only when authorized).

## Safe first run (report-only) — do this exactly

1. **Commit the wiring files** on a branch and open a PR (or merge to `main` if you prefer). Make sure `.factory/policy.yaml` has real values (no TODOs).
2. **Confirm CI check name**: open the PR and copy the exact check-run name; make it match `required_checks.name` and the workflow trigger name.
3. **Install/verify the decision App**: after the wiring is merged to `main`, trigger `factory-decision` (PR event or manual dispatch). Capture the Actions run URL and the `factory/decision` check-run on the PR head SHA.
4. **Linear dry-run (preview, no writes yet)**: in Codex coordinator say
   - “/prompts:factory-coordinate [task ID] in [repository]. Linear project: [link]. Plan: [plan link]. PREVIEW publishing this ready task to Linear/GitHub. No writes.”
   Capture the preview (destinations + payload).
5. **Authorized publish (real Linear write)**: after reviewing the preview, run `/prompts:factory-publish [task ID] I authorize this publish.`
   Capture: Linear plan/item URL + GitHub issue URL + both cross-links + task ID. Re-run once to confirm **reuse/no duplicate**.
6. **Dev + review evidence**: Claude implements one small ready task; Codex `factory_reviewer` posts the evidence comment for the current head SHA.
   Capture: PR URL + head SHA + evidence comment URL + `factory/decision` check-run result.
7. **Sync**: run `/factory status` to detect drift, then use Codex `factory-coordinate` (authorized updates) or `factory-reconcile` (diagnosis) so Linear status matches reality. Capture the updated Linear status.

## Evidence bundle (this is the proof)

- [ ] `.factory/policy.yaml@r1/<base-commit-sha>` on `main` (real identities, no TODOs)
- [ ] GitHub App installed (slug recorded) + env vars/secrets set (names recorded)
- [ ] Decision workflow run URL + `factory/decision` check-run URL on PR head SHA
- [ ] Linear item URL + GitHub issue URL + cross-links (both directions)
- [ ] Publish re-run shows reuse/no duplicate
- [ ] Reviewer evidence comment URL (matches head SHA + policy version)
- [ ] Linear status reflects the real stage/owner
- [ ] `node scripts/check-kit.mjs` PASS and `node --test docs/automation/action/decision-core.test.mjs` PASS

## When to flip to publish mode (later)
Only after 1+ clean report-only runs:
- set `mode: publish` in `.factory/policy.yaml` (and bump `revision`)
- require `factory/decision` in branch rules with the App as the expected source
- keep merge/deploy human-authorized per your rules

## Important limits (by design)
- Report-only never auto-confirms/merges/deploys.
- Owner-only: `/factory approve|reject` and final merge/deploy decisions.
- If Claude/Codex/owner share one identity, the system fails closed (goes to owner) — this is intentional.
