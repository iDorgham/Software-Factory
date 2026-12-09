# Required TODO Setup Guide (Software Factory)

This is the single guide for every **TODO / placeholder** you must fill before the factory wiring is real.

> Safe default: the kit is designed to **fail closed**. Until these values are real, decision automation will not auto-confirm. Keep `mode: report-only` for the first real run.

## Quick map

| # | File | TODO / placeholder | You must set |
|---|---|---|---|
| 1 | `.factory/policy.yaml` | `owner` TODO comment | Human owner GitHub login (final decision maker) |
| 2 | `.factory/policy.yaml` | `linear_team: "TEAM-KEY"` | Real Linear team key/name |
| 3 | `.factory/policy.yaml` | `linear_project: "PROJECT-URL"` | Real Linear project URL |
| 4 | `.factory/policy.yaml` | `developer: "GITHUB-LOGIN"` | GitHub login that pushes Claude branches / opens PRs |
| 5 | `.factory/policy.yaml` | `reviewer: "GITHUB-LOGIN-OR-APP"` | GitHub login/app that posts review evidence (different from developer) |
| 6 | `.factory/policy.yaml` | `decision_publisher: "APP-SLUG"` | GitHub App slug that publishes `factory/decision` |
| 7 | `.factory/policy.yaml` | `required_checks[0].name: "ci / test"` | Exact PR check-run name shown by GitHub |
| 8 | `.github/workflows/factory-decision.yml` | `workflows: ["TODO_REQUIRED_CI_WORKFLOW_NAME"]` | Exact GitHub Actions workflow name(s) that publish required checks |
| 9 | GitHub (not a file) | `FACTORY_DECISION_APP_CLIENT_ID` | Actions variable (App client ID) |
| 10 | GitHub (not a file) | `FACTORY_DECISION_APP_PRIVATE_KEY` | Actions secret (App private key) |

---

## Before you start

- Repo: `iDorgham/Software-Factory` (confirm in GitHub: https://github.com/iDorgham/Software-Factory)
- Base branch: `main`
- Do **not** put secrets in files. Keys/tokens go only in GitHub Actions secrets/variables.
- Solo mode (one person): keep `mode: report-only` and do manual merge/approval. You can still fill real values safely.
- Multi-account / publish mode: `owner`, `developer`, `reviewer` must be separate identities.

---

## 1) `.factory/policy.yaml` TODOs

File to edit: [.factory/policy.yaml](../.factory/policy.yaml)

### 1.1 `owner` (human decision maker)

**Current in file:**
```yaml
# TODO (owner): GitHub login of the human who decides exceptions (NOT an agent login).
owner: "iDorgham"                        # REQUIRED: set to the real owner GitHub login (e.g. "iDorgham")
```

**What to do:** set the real human GitHub login (the person who can post `/factory approve <sha> <reason>` or `/factory reject ...`).

**Where to find your GitHub login:**
- Your profile: https://github.com/settings/profile (look at your username)
- Or your profile URL: `https://github.com/<login>`
- This repo owner profile: https://github.com/iDorgham

**Example:**
```yaml
owner: "iDorgham"
```

---

### 1.2 `linear_team` (Linear team key)

**Current in file:**
```yaml
# TODO: set the real Linear team key and project URL.
linear_team: "TEAM-KEY"
linear_project: "PROJECT-URL"
```

**What it is:** the Linear team key/name used by your project (the short team identifier).

**How to create/find it:**
1. Open Linear: https://linear.app/
2. Go to your workspace/team settings:
   - Teams list/settings: https://linear.app/settings/teams (then open the team)
   - Or in Linear: **Settings** (workspace) -> **Teams** -> select your team
3. The **Team key** is the short prefix used in issues (example: `SOF`, `STU`, `ENG`). You can also see it in issue IDs like `SOF-123`.
4. If you don’t have a team yet: create one in Linear Settings -> Teams -> **New team**.

**What to paste:** the team key (or the exact team identifier your team uses).

**Example:**
```yaml
linear_team: "SOF"
```

---

### 1.3 `linear_project` (Linear project URL)

**What it is:** the URL of the Linear project where factory plans/tasks will be tracked.

**How to create/find it:**
1. Open Linear: https://linear.app/
2. Open **Projects** in your workspace.
3. Use an existing project, or create one: **Projects** -> **New project** (name it e.g. `Software Factory` / your project name).
4. Open the project and copy the browser URL.

**Where to find the URL:**
- In the browser address bar when the project is open.
- It usually looks like:
  - `https://linear.app/<workspace>/project/<project-name-or-slug>/<project-id>`

**Example:**
```yaml
linear_project: "https://linear.app/your-workspace/project/software-factory-123abc456def"
```

> Tip: use the full URL. Keep this project the same one used by T3 Code / MCP.

---

### 1.4 `identities.developer` (GitHub login that opens PRs)

**Current in file:**
```yaml
# TODO: real, SEPARATE identities (do not share one login across Claude/Codex/owner).
developer: "GITHUB-LOGIN"             # pushes Claude branches / opens PR
reviewer: "GITHUB-LOGIN-OR-APP"       # posts evidence record; must differ from developer
decision_publisher: "APP-SLUG"        # GitHub App that publishes the decision check
```

**What it is:** the GitHub account/login that will push code branches and open pull requests.

**How to find it:**
- GitHub profile: https://github.com/settings/profile
- The login is the username in your profile URL: `https://github.com/<login>`

**Examples:**
```yaml
developer: "iDorgham"
```
(If Claude uses a separate GitHub account, put that account login here.)

---

### 1.5 `identities.reviewer` (GitHub login/app that posts evidence)

**What it is:** the identity that posts the factory review evidence comment on PRs.

**Rules:**
- Must be different from `developer` in publish mode.
- Must be different from `owner` in publish mode.
- For solo/report-only, you can keep it simple, but don’t enable publish mode with shared identities.

**How to find it:**
- Use the GitHub login of the reviewer account: https://github.com/<login>
- If you use an app/bot identity, use that app/bot login as configured.

**Example (separate reviewer account):**
```yaml
reviewer: "my-codex-reviewer"
```

---

### 1.6 `identities.decision_publisher` (GitHub App slug)

**What it is:** the **slug** of the GitHub App that publishes the `factory/decision` check.

**How to create the App (owner):**
1. Open GitHub Apps settings:
   - Personal: https://github.com/settings/apps
   - Or org: `https://github.com/organizations/<org>/settings/apps`
2. Click **New GitHub App**.
3. Set:
   - **Name:** e.g. `software-factory-decision` (the slug will be based on this)
   - **Homepage URL:** your repo URL (e.g. `https://github.com/iDorgham/Software-Factory`)
   - **Webhook:** uncheck / not required
4. Repository permissions (minimum):
   - **Checks:** Read & write
   - **Contents:** Read-only
   - **Pull requests:** Read-only
   - **Issues:** Read-only
5. Install the app on **only this repo**:
   - App page -> **Install App** -> select `iDorgham/Software-Factory`

**Where to find the App slug:**
- On the app page URL, it looks like:
  - `https://github.com/settings/apps/<app-slug>`
- The `<app-slug>` part is what you put in policy.

**Example:**
```yaml
decision_publisher: "software-factory-decision"
```

---

### 1.7 `required_checks[0].name` (exact check-run name)

**Current in file:**
```yaml
# TODO: replace with your real required CI check name(s) exactly as GitHub shows them.
- name: "ci / test"            # TODO_REPLACE: exact check-run name as shown on PR checks
  app: github-actions
```

**What it is:** the exact name of the required PR check as GitHub displays it.

**How to find the exact name:**
1. Open a PR in this repo: https://github.com/iDorgham/Software-Factory/pulls
2. Open the PR -> **Checks** tab.
3. Copy the check name exactly as shown.

**For the workflow included in this repo (`.github/workflows/kit-check.yml`):**
- Workflow name is: `Kit check`
- The job id is `kit-check` (GitHub may display this as the check name depending on context)
- The safest way: run it once on a PR and copy the exact check-run name from the PR Checks UI.

**Where to see workflow runs:**
- Actions tab: https://github.com/iDorgham/Software-Factory/actions
- Kit check workflow: https://github.com/iDorgham/Software-Factory/actions/workflows/kit-check.yml

**Example (if the PR check shows `kit-check`):**
```yaml
required_checks:
  - name: "kit-check"
    app: github-actions
```

> Important: `required_checks.name` must match the check-run name. The workflow trigger in `factory-decision.yml` uses the **workflow name** (see section 2).

---

## 2) `.github/workflows/factory-decision.yml` TODO

File to edit: [.github/workflows/factory-decision.yml](../.github/workflows/factory-decision.yml)

### 2.1 `TODO_REQUIRED_CI_WORKFLOW_NAME`

**Current in file:**
```yaml
# TODO: list the workflow name(s) that publish your REQUIRED checks (exact names).
# Example: ["CI"] or ["Kit check"]. Must match required_checks in .factory/policy.yaml.
workflows: ["TODO_REQUIRED_CI_WORKFLOW_NAME"]
```

**What it is:** the GitHub Actions **workflow name** (`name:` at top of workflow file), not the filename.

**How to find it:**
- Open the workflow file and copy its `name:` value.
- For this repo’s kit workflow: [.github/workflows/kit-check.yml](../.github/workflows/kit-check.yml) has `name: Kit check`

**Example (using the included kit workflow):**
```yaml
workflows: ["Kit check"]
```

**If you use your own CI workflow:** open your CI workflow file and copy its exact `name:`.

---

## 3) GitHub secrets/variables (required for decision workflow)

These are **not** file values. Set them in GitHub.

### 3.1 Create environment (recommended)
1. Open repo settings -> Environments:
   - https://github.com/iDorgham/Software-Factory/settings/environments
2. Click **New environment**.
3. Name: `factory-decision`
4. (Recommended) limit deployment branches to `main`.

### 3.2 Add variable and secret
In the `factory-decision` environment (or repo-level Actions settings):

- **Variable:** `FACTORY_DECISION_APP_CLIENT_ID` = GitHub App Client ID
- **Secret:** `FACTORY_DECISION_APP_PRIVATE_KEY` = GitHub App private key

**Where to get them:**
- App settings page: https://github.com/settings/apps -> select your app
- Copy **Client ID** from the app page.
- Generate/download a **Private key** (store only in GitHub secret).

**Repo Actions settings (alternative location):**
- Variables: https://github.com/iDorgham/Software-Factory/settings/variables/actions
- Secrets: https://github.com/iDorgham/Software-Factory/settings/secrets/actions

> Never paste the private key into chat, commits, or docs.

---

## 4) What to edit (copy checklist)

- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `owner`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `publishing.linear_team`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `publishing.linear_project`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `identities.developer`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `identities.reviewer`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set `identities.decision_publisher`
- [ ] [.factory/policy.yaml](../.factory/policy.yaml) — set exact `required_checks[0].name`
- [ ] [.github/workflows/factory-decision.yml](../.github/workflows/factory-decision.yml) — replace `TODO_REQUIRED_CI_WORKFLOW_NAME`
- [ ] GitHub env/vars/secrets — set `FACTORY_DECISION_APP_CLIENT_ID` + `FACTORY_DECISION_APP_PRIVATE_KEY`

## 5) After filling TODOs (safe order)

1. Commit changes and open PR.
2. Check the PR Checks tab and copy the exact check name.
3. Run `factory-decision` workflow (PR trigger or manual dispatch).
4. Confirm `factory/decision` appears (report-only).
5. Run one real end-to-end publish preview/write (authorized) and capture evidence.

## Useful links

- Repo: https://github.com/iDorgham/Software-Factory
- Pull requests: https://github.com/iDorgham/Software-Factory/pulls
- Actions: https://github.com/iDorgham/Software-Factory/actions
- Kit check workflow: https://github.com/iDorgham/Software-Factory/actions/workflows/kit-check.yml
- Repo environments: https://github.com/iDorgham/Software-Factory/settings/environments
- Repo Actions secrets: https://github.com/iDorgham/Software-Factory/settings/secrets/actions
- Repo Actions variables: https://github.com/iDorgham/Software-Factory/settings/variables/actions
- GitHub Apps (personal): https://github.com/settings/apps
- Linear: https://linear.app/
- Linear teams settings: https://linear.app/settings/teams

## Related docs

- [WIRING-GUIDE.md](WIRING-GUIDE.md)
- [FACTORY-COMPLETE-GUIDE.md](FACTORY-COMPLETE-GUIDE.md)
- [automation/action/README.md](automation/action/README.md)
- [automation/REPORT-ONLY-GATE.md](automation/REPORT-ONLY-GATE.md)
