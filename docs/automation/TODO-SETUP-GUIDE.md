# Required TODO Setup Guide (Software Factory)

> Part of the comprehensive guide: [docs/guide/README.md](../guide/README.md) · [Automation, policy, and evidence](../guide/07-automation-policy-and-evidence.md)

## Preferred path (use /factory-setup first)

Run /factory-setup in your T3 Code session. It will:
- scan this checklist and the policy/workflow files for TODOs,
- ask Yes/No before any write,
- fill confirmed values in .factory/policy.yaml and .github/workflows/factory-decision.yml,
- automate safe GitHub steps with gh CLI when available (auth check, repo checks, vars/secrets commands, branch protection/rulesets),
- guide manual-only steps (GitHub App key/install, Linear/T3 connection) step by step.

Use the manual sections below as **fallback** when a tool is unavailable or not authorized.



This file lists the setup items for the factory kit, what they mean, where to get/create them, and what to set.

> **Status note (this repo):** `.factory/policy.yaml` and `.github/workflows/factory-decision.yml` are already configured with this repo's real values (owner, Linear team/project, identities for solo report-only mode, `Kit check` as the required check). `factory-decision.yml` is manual dispatch only and has no workflow trigger yet. Remaining setup is external: create/install the GitHub App + add Actions variable/secret, confirm Linear access, and capture end-to-end evidence before publish mode.

## Quick map

| # | File / place | Status (this repo) | What it means / what to set |
|---|---|---|---|
| 1 | `.factory/policy.yaml` | Configured | `owner` = human owner GitHub login (final decision maker) |
| 2 | `.factory/policy.yaml` | Configured | `linear_team` = Linear team key/name |
| 3 | `.factory/policy.yaml` | Configured | `linear_project` = Linear project URL |
| 4 | `.factory/policy.yaml` | Configured (solo/report-only) | `developer` identity; must be separate before publish mode |
| 5 | `.factory/policy.yaml` | Configured (solo/report-only) | `reviewer` identity; must be separate before publish mode |
| 6 | `.factory/policy.yaml` | **TODO (external)** | `decision_publisher` = GitHub App slug that publishes `factory/decision` |
| 7 | `.factory/policy.yaml` | Configured | `required_checks[0].name` = exact PR check-run name |
| 8 | `.github/workflows/factory-decision.yml` | TODO | `workflows` = exact workflow name(s) that publish required checks; the installed file has manual dispatch only (no `workflow_run` trigger) until SF-011 |
| 9 | GitHub Actions variable | **TODO (external)** | `FACTORY_DECISION_APP_CLIENT_ID` (GitHub App Client ID) |
| 10 | GitHub Actions secret | **TODO (external)** | `FACTORY_DECISION_APP_PRIVATE_KEY` (GitHub App private key PEM) |

---

## Before you start

- Repo: `iDorgham/Software-Factory` (confirm in GitHub: https://github.com/iDorgham/Software-Factory)
- Base branch: `main`
- Do **not** put secrets in files. Keys/tokens go only in GitHub Actions secrets/variables.
- Solo mode (one person): keep `mode: report-only` and do manual merge/approval. You can still fill real values safely.
- Multi-account / publish mode: `owner`, `developer`, `reviewer` must be separate identities.

---

## 1) `.factory/policy.yaml` (this repo values + remaining TODO)

File to edit: [.factory/policy.yaml](../../.factory/policy.yaml)

### 1.1 `owner` (configured)
- **Current:** `iDorgham`
- **Meaning:** human owner/approver identity (only this identity can issue `/factory approve|reject` when used).

### 1.2 `linear_team` (configured)
- **Current:** `developers-DEV`

### 1.3 `linear_project` (configured)
- **Current:** `https://linear.app/mediabubble/project/software-factory-977570ff23e7/`

### 1.4 `identities.developer` (configured for solo/report-only)
- **Current:** `iDorgham`
- **Note:** before publish mode, developer/reviewer/owner must be separate identities.

### 1.5 `identities.reviewer` (configured for solo/report-only)
- **Current:** `iDorgham`
- **Note:** before publish mode, reviewer must be separate from developer.

### 1.6 `identities.decision_publisher` (**TODO / external**)
- **Current:** `APP-SLUG` (placeholder)
- **Set to:** the GitHub App **slug** that will publish the `factory/decision` check.
- **Where to find:** GitHub App settings page after app creation.

### 1.7 `required_checks[0].name` (configured)
- **Current:** `Kit check` (the `name:` of the kit job in `.github/workflows/kit-check.yml`, which is the PR check name).

### 1.8 `repository.name` / `base_branch` / `task_prefix` (configured)
- **`repository.name`:** `iDorgham/Software-Factory`
- **`base_branch`:** `main`
- **`task_prefix`:** `SF`

---

## 2) `.github/workflows/factory-decision.yml` (this repo values + remaining setup)

File: [.github/workflows/factory-decision.yml](../../.github/workflows/factory-decision.yml)

### 2.1 `workflows` trigger (pending SF-011)
- **Current:** none. The installed `factory-decision.yml` supports only `workflow_dispatch` (manual, input `pr`) and has no `workflow_run` trigger.
- **Why:** automatic triggers stay off until SF-011 provides the decision App credentials. When they are added, `workflow_run.workflows` must match the top-level `name:` of `.github/workflows/kit-check.yml` (currently `Kit check`). That field is the workflow name, not the job's check-run name, so renaming either one later needs the other kept in step.

### 2.2 Setup actions (not YAML placeholders)
The workflow still needs repo-level setup values (names must match the workflow exactly):
- `FACTORY_DECISION_APP_CLIENT_ID` **Actions variable** (GitHub App Client ID)
- `FACTORY_DECISION_APP_PRIVATE_KEY` **Actions secret** (GitHub App private key PEM)

These are GitHub Actions secrets/variables, not values to commit into YAML. The current workflow does not read `FACTORY_DECISION_CHECK_NAME` or `FACTORY_DECISION_DRY_RUN`.

---

## 3) GitHub App / Actions setup (external TODOs)

1. Create a GitHub App for the decision publisher.
2. Install it on `iDorgham/Software-Factory` with these repository permissions (minimum for this workflow): **Checks: Read and write**, **Contents: Read-only**, **Pull requests: Read-only**, **Issues: Read-only**.
3. Copy the App **Client ID** and generate a private key (`.pem`).
4. (Recommended, matches workflow) Create GitHub environment `factory-decision` and limit it to the `main` branch; store the App variable/secret there.
5. Add repo/environment Actions **variable** `FACTORY_DECISION_APP_CLIENT_ID` (the App Client ID).
6. Add repo/environment Actions **secret** `FACTORY_DECISION_APP_PRIVATE_KEY` (the private key PEM contents).
7. After the app is installed, set `identities.decision_publisher` in `.factory/policy.yaml` to the real app slug.
8. Confirm the workflow can mint a token and publish the `factory/decision` check on a PR.

---

## 4) Suggested order (safe)

1. Confirm `.factory/policy.yaml` values (already filled for this repo; update `decision_publisher` after app creation)
2. Confirm `.github/workflows/factory-decision.yml` has the trigger you intend (today: manual dispatch only, no `Kit check` trigger)
3. Install GitHub App + add Actions variable/secret
4. Open/refresh a PR and confirm `Kit check` appears
5. Run decision workflow (manual dispatch only until SF-011 adds the automatic trigger) and capture check-run URL
6. Do Linear dry-run preview (no writes), then authorized publish
7. Capture evidence bundle from `docs/automation/WIRING-GUIDE.md`

## 5) Copy/paste checklist

- [x] Set `owner` in `.factory/policy.yaml` (this repo)
- [x] Set `linear_team` in `.factory/policy.yaml` (this repo)
- [x] Set `linear_project` in `.factory/policy.yaml` (this repo)
- [x] Set `identities.developer` in `.factory/policy.yaml` (solo/report-only for this repo)
- [x] Set `identities.reviewer` in `.factory/policy.yaml` (solo/report-only for this repo)
- [ ] Set `identities.decision_publisher` in `.factory/policy.yaml` (after app creation)
- [x] Set `required_checks[0].name` in `.factory/policy.yaml` (`Kit check` in this repo)
- [ ] Add a `workflow_run` trigger for `Kit check` in `.github/workflows/factory-decision.yml` (not present; manual dispatch only until SF-011)
- [ ] Create/install GitHub App (Checks: Read & write; Contents: Read-only; Pull requests: Read-only; Issues: Read-only)
- [ ] Create `factory-decision` GitHub environment limited to `main` (recommended; matches workflow)
- [ ] Add `FACTORY_DECISION_APP_CLIENT_ID` Actions variable
- [ ] Add `FACTORY_DECISION_APP_PRIVATE_KEY` Actions secret
- [ ] Verify decision check-run appears on a PR
