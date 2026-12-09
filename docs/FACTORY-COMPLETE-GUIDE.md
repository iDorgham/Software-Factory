# Software Factory Complete Guide

This guide explains the full Software Factory kit in this repository: what was audited, how the AI parts connect, what was wired, how to use one account or many accounts, and how to prove "automatic Linear" is real.

> Status note: this repository contains the kit and in-repo wiring files. "Automatic" is only proven after real MCP/identity/app setup and one clean end-to-end run with captured evidence.

## 1. What this repository is

Software Factory is a workflow kit for moving work from idea to verified delivery:

**Plan -> Build -> Review -> Ship -> Sync**

Roles (by design):
- **Claude**: discovery, planning, development, meeting facilitation, docs, security audits, prompt engineering.
- **Codex**: onboarding, coordination, publishing, reconciliation, shipping; and **review only** through the separate `factory_reviewer`.
- **Human owner**: final product/risk decisions, merge/deploy authorization, and `/factory approve|reject`.
- **Linear**: planning/status source.
- **GitHub**: execution source (issues, PRs, checks, evidence).
- **T3 Code**: the project/thread environment where Claude/Codex can work with the same repo and connected MCP tools.

Core rules live in [../AGENTS.md](../AGENTS.md) and [../CLAUDE.md](../CLAUDE.md).

## 2. Audit result (what was checked)

Verified locally in this workspace:

- `node scripts/check-kit.mjs` -> **PASS** (90/91 Markdown files during checks, links/anchors/skills/pointers valid).
- `node --test docs/automation/action/decision-core.test.mjs` -> **PASS** (20/20).
- Installed decision-core copy also tested -> **PASS** (20/20).

### What is connected

| Area | Status | Notes |
|---|---|---|
| Shared skills (`.agents/skills/`) | OK | 13 shared skills; required sections/front matter present. |
| Claude skill entry points (`.claude/skills/`) | OK | 7 Claude-owned skills exposed (discover/plan/develop/meeting/docs/security/prompt-engineering). |
| Codex-only skills | OK by design | coordinate/onboard/publish/reconcile/review/ship have no Claude skill entry point. |
| Retired Claude entries (`.claude/retired-skills/`) | OK | coordinate/publish/ship/review retired and point to shared skills. |
| Claude commands (`.claude/commands/`) | OK | 13 commands route to roles/skills with misuse guards. |
| Claude agents (`.claude/agents/`) | OK | 8 agent definitions with valid skill bindings/boundaries. |
| Codex agents (`.codex/agents/`) | OK | coordinator + read-only reconciler + read-only reviewer. |
| Scripts (`scripts/check-kit.mjs`) | OK | Validates kit structure/links/anchors/pointers/stale phrases. |
| Decision automation template (`docs/automation/action/`) | Ready, not live | Logic/tests pass; real repo install + real App/CI wiring still required. |

### Important gaps (not a code bug)

- No real `.factory` policy was previously present for this repo; one was created now (with TODOs).
- No real GitHub App / Actions secrets / branch-rule wiring is configured by this workspace.
- No proof of live Linear MCP publishing run in this workspace.
- “Automatic Linear” is **not yet provably true** until the end-to-end run is captured.

## 3. Component map (what to use)

### Shared skills (`.agents/skills/`)
Source of truth for behavior:
- Claude-owned: `factory-discover`, `factory-plan`, `factory-develop`, `factory-meeting`, `factory-docs`, `factory-security`, `factory-prompt-engineering`, `factory-premerge` (read-only gate)
- Codex-owned: `factory-onboard`, `factory-coordinate`, `factory-publish`, `factory-reconcile`, `factory-review`, `factory-ship`

### Claude commands (`.claude/commands/`)
User-facing command intents (plan/dev/build/check/review/ship/status/sync/git/docs/security/meeting/help).  
They include misuse guards (for example: Claude cannot run official review; ship requires Codex coordinator + authorization).

### Claude agents (`.claude/agents/`)
Specialized Claude roles: planner, developer, discovery, facilitator, docs, security, triage, verify.

### Codex agents (`.codex/agents/`)
- `factory-coordinator.toml` — routes stages, publishing, shipping follow-through.
- `factory-reconciler.toml` — read-only diagnosis of broken/missing/duplicate handoff records.
- `factory-reviewer.toml` — read-only reviewer; posts evidence comment only (no merge/approve/check publish).

### Automation / policy / templates
- Policy template: [automation/factory.policy.yaml](automation/factory.policy.yaml)
- Real policy (created): [../.factory/policy.yaml](../.factory/policy.yaml)
- Decision check template: [automation/action/](automation/action/)
- Installed decision workflow: [../.github/workflows/factory-decision.yml](../.github/workflows/factory-decision.yml)
- Installed decision scripts: [../.github/factory/decision.mjs](../.github/factory/decision.mjs), [../.github/factory/decision-core.mjs](../.github/factory/decision-core.mjs)
- Kit CI check: [../.github/workflows/kit-check.yml](../.github/workflows/kit-check.yml)
- Wiring guide: [WIRING-GUIDE.md](WIRING-GUIDE.md)
- PR evidence template: [automation/PR-EVIDENCE-TEMPLATE.md](automation/PR-EVIDENCE-TEMPLATE.md)

## 4. One account vs many accounts (important)

### Option A — One account (solo / you do everything)
**Works:** yes.

Use this when you are doing the work yourself and want safety/simple setup.
- Keep `mode: report-only` in `.factory/policy.yaml`.
- You can be the owner and do manual review/merge decisions.
- Do not expect automatic confirmation/merge.
- The decision workflow is designed to fail closed / be neutral when identities/rules are not automation-safe.
- This is the simplest way to start.

### Option B — Many accounts / separated identities (real automation boundary)
**Works:** yes, and required for safe publish-mode automation.

Use this when Claude, Codex, and the owner are different actors.
- `owner` (human) must be separate.
- `identities.developer` and `identities.reviewer` must be different.
- `identities.decision_publisher` must be the GitHub App slug.
- Keep report-only first; switch to `publish` only after a clean observed run.
- In publish mode, shared identities are rejected (fail closed) by design.

### Simple rule
- **One account = manual control, safest/simple start.**
- **Separated identities = needed for trustworthy automation.**

## 5. What was created in this repo (wiring)

Created/installed in this workspace:
- [../.factory/policy.yaml](../.factory/policy.yaml) (real file, TODOs must be filled)
- [../.github/workflows/factory-decision.yml](../.github/workflows/factory-decision.yml) (report-only, TODO for CI workflow name)
- [../.github/factory/decision.mjs](../.github/factory/decision.mjs)
- [../.github/factory/decision-core.mjs](../.github/factory/decision-core.mjs)
- [../.github/workflows/kit-check.yml](../.github/workflows/kit-check.yml)
- [WIRING-GUIDE.md](WIRING-GUIDE.md)

Also updated:
- [../scripts/check-kit.mjs](../scripts/check-kit.mjs) now skips `backups/` during kit checks.

## 6. Fill-in checklist (must do)

### In `.factory/policy.yaml`
Replace TODO/placeholders with real values:
- `owner`
- `publishing.linear_team`
- `publishing.linear_project`
- `identities.developer`
- `identities.reviewer`
- `identities.decision_publisher`
- `required_checks[0].name` (exact PR check-run name)

Keep:
- `mode: report-only` (first)
- `publishing.route: ready-task`

### In `.github/workflows/factory-decision.yml`
- Replace `TODO_REQUIRED_CI_WORKFLOW_NAME` with the exact workflow name(s) that publish required checks.
- Ensure env/secrets/vars names match what you configure:
  - `FACTORY_DECISION_APP_CLIENT_ID` (variable)
  - `FACTORY_DECISION_APP_PRIVATE_KEY` (secret)

## 7. External setup (owner/admin)

You must do these outside the code editor:

1. **GitHub decision App** (repo owner creates)
   - Permissions: Checks (Read/Write), Contents/Pull requests/Issues (Read-only)
   - Install only on this repo
2. **GitHub Actions environment/vars/secrets**
   - Environment `factory-decision` (recommended, limited to `main`)
   - Set client ID var + private key secret
3. **T3 Code + MCP connections**
   - Same T3 project, same repo, same base branch (`main`)
   - Claude and Codex connected to same Linear workspace/team
   - GitHub access connected
4. **Linear project/team**
   - Real team + project selected/created
   - Record them in `.factory/policy.yaml`

## 8. "Automatic Linear" proof (end-to-end)

Do this once and capture evidence (URLs/SHAs). This is what makes it real.

1. Fill policy + workflow TODOs, merge to `main`.
2. Open a small PR; capture PR URL + head SHA.
3. `factory-decision` runs and publishes `factory/decision`; capture Actions run URL + check-run.
4. Codex `factory_coordinator` runs `factory-publish` **PREVIEW** (no write); capture preview.
5. With explicit authorization, run `factory-publish` **WRITE**; capture Linear item URL + GitHub issue URL + cross-links.
6. Run publish again for same task; capture **reuse/no duplicate**.
7. Claude implements task; Codex `factory_reviewer` posts evidence comment for current head SHA; capture comment URL.
8. Run `factory-sync` / coordinator status; capture Linear status matches reality.

If any step is missing evidence, do **not** claim it is automatic.

## 9. Backup and reuse for new projects

A reusable backup was created:

- `backups/factory-kit-20261209-220631/`
- Manifest: `backups/factory-kit-20261209-220631/BACKUP-MANIFEST.json`

It includes the AI kit (skills/agents/commands), wiring files, templates, scripts, docs, diagrams/assets, and dashboard prototype.

### Reuse steps (new project)
1. Copy the backup kit into the new project (or selected folders).
2. Fill `.factory/policy.yaml` for that project.
3. Install/fill `.github/workflows/factory-decision.yml` and GitHub App secrets/vars.
4. Connect T3 Code + GitHub + Linear for that project.
5. Run one report-only end-to-end proof and capture evidence.

## 10. Safety boundaries (do not skip)

- **Report-only first**. No auto-confirm/merge/deploy from report-only.
- **Fail closed**. Missing/invalid policy or identity mismatch blocks confirmation.
- **Owner-only decisions**. Only owner posts `/factory approve|reject`.
- **Reviewer-only review**. Only `factory_reviewer` posts evidence record.
- **No secrets in files**. Keep keys/tokens in GitHub secrets/vars.
- **One publish route**. Do not use `ready-task` and Linear native sync for the same team+repo.

## 11. Quick commands

```bash
# Kit integrity check
node scripts/check-kit.mjs

# Decision logic tests
node --test docs/automation/action/decision-core.test.mjs
```

## 12. Practical recommendation

If you are solo right now: use **one account + report-only + manual approval**.  
When you want real automation across agents, switch to **separated identities + observed end-to-end run + publish mode**.

That gives you speed without losing control.

