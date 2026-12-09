# Required TODO Setup Guide (Software Factory)

This file lists the setup items for the factory kit, what they mean, where to get/create them, and what to set.

> **Status note (this repo / PR #9):** `.factory/policy.yaml` and `.github/workflows/factory-decision.yml` are already configured with this repo's real values (owner, Linear team/project, identities for solo report-only mode, `kit-check`, and `Kit check` workflow trigger). Remaining setup is external: create/install the GitHub App + add secrets/vars, confirm Linear access, and capture end-to-end evidence before publish mode.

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
| 8 | `.github/workflows/factory-decision.yml` | Configured | `workflows` = exact workflow name(s) that publish required checks |
| 9 | GitHub repo secret | **TODO (external)** | `FACTORY_DECISION_APP_ID` |
| 10 | GitHub repo secret | **TODO (external)** | `FACTORY_DECISION_PRIVATE_KEY` |
| 11 | GitHub repo variable (optional) | Optional | `FACTORY_DECISION_CHECK_NAME` if different from `factory/decision` |
| 12 | GitHub repo variable (optional) | Optional | `FACTORY_DECISION_DRY_RUN=1` for dry run (no check posted) |

---

## Before you start

- Repo: `iDorgham/Software-Factory` (confirm in GitHub: https://github.com/iDorgham/Software-Factory)
- Base branch: `main`
- Do **not** put secrets in files. Keys/tokens go only in GitHub Actions secrets/variables.
- Solo mode (one person): keep `mode: report-only` and do manual merge/approval. You can still fill real values safely.
- Multi-account / publish mode: `owner`, `developer`, `reviewer` must be separate identities.

---

## 1) `.factory/policy.yaml` (this repo values + remaining TODO)

File to edit: [.factory/policy.yaml](../.factory/policy.yaml)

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
- **Current:** `kit-check` (matches the PR check name observed on PR #9).

### 1.8 `repository.name` / `base_branch` / `task_prefix` (configured)
- **`repository.name`:** `iDorgham/Software-Factory`
- **`base_branch`:** `main`
- **`task_prefix`:** `SF`

---

## 2) `.github/workflows/factory-decision.yml` (this repo values + remaining setup)

File: [.github/workflows/factory-decision.yml](../.github/workflows/factory-decision.yml)

### 2.1 `workflows` trigger (configured)
- **Current:** `["Kit check"]`
- **Why:** matches `.github/workflows/kit-check.yml` top-level workflow name and the required check configured in policy.

### 2.2 Setup actions (not YAML placeholders)
The workflow still needs repo-level setup values:
- `FACTORY_DECISION_APP_ID` secret
- `FACTORY_DECISION_PRIVATE_KEY` secret
- optional `FACTORY_DECISION_CHECK_NAME` variable
- optional `FACTORY_DECISION_DRY_RUN` variable

These are GitHub Actions secrets/variables, not values to commit into YAML.

---

## 3) GitHub App / Actions setup (external TODOs)

1. Create a GitHub App for the decision publisher.
2. Install it on `iDorgham/Software-Factory` with the permissions needed to read PRs/checks and publish check runs.
3. Copy the App ID and generate a private key.
4. Add repo Actions secret `FACTORY_DECISION_APP_ID`.
5. Add repo Actions secret `FACTORY_DECISION_PRIVATE_KEY`.
6. (Optional) Add repo Actions variable `FACTORY_DECISION_CHECK_NAME` if you do not use `factory/decision`.
7. (Optional) Add repo Actions variable `FACTORY_DECISION_DRY_RUN=1` for a dry run.

After the app is installed, set `identities.decision_publisher` in `.factory/policy.yaml` to the real app slug.

---

## 4) Suggested order (safe)

1. Confirm `.factory/policy.yaml` values (already filled for this repo; update `decision_publisher` after app creation)
2. Confirm `.github/workflows/factory-decision.yml` workflow trigger name (already `Kit check` in this repo)
3. Install GitHub App + add secrets/vars
4. Open/refresh a PR and confirm `kit-check` appears
5. Run decision workflow (PR event / manual dispatch) and capture check-run URL
6. Do Linear dry-run preview (no writes), then authorized publish
7. Capture evidence bundle from `docs/WIRING-GUIDE.md`

## 5) Copy/paste checklist

- [x] Set `owner` in `.factory/policy.yaml` (this repo)
- [x] Set `linear_team` in `.factory/policy.yaml` (this repo)
- [x] Set `linear_project` in `.factory/policy.yaml` (this repo)
- [x] Set `identities.developer` in `.factory/policy.yaml` (solo/report-only for this repo)
- [x] Set `identities.reviewer` in `.factory/policy.yaml` (solo/report-only for this repo)
- [ ] Set `identities.decision_publisher` in `.factory/policy.yaml` (after app creation)
- [x] Set `required_checks[0].name` in `.factory/policy.yaml` (`kit-check` in this repo)
- [x] Set workflow name in `.github/workflows/factory-decision.yml` (`Kit check` in this repo)
- [ ] Create/install GitHub App
- [ ] Add `FACTORY_DECISION_APP_ID` secret
- [ ] Add `FACTORY_DECISION_PRIVATE_KEY` secret
- [ ] (Optional) Add `FACTORY_DECISION_CHECK_NAME` variable
- [ ] (Optional) Add `FACTORY_DECISION_DRY_RUN` variable
- [ ] Verify decision check-run appears on a PR
