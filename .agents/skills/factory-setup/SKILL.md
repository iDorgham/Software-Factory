---
name: factory-setup
description: Guide a user through Software Factory setup (GitHub, Linear, T3 Code, policy, decision workflow, TODOs) and automate safe steps with gh/kit scripts when possible.
---

**Owner:** Claude or Codex setup facilitator (this session). Use when the user wants to configure the factory for a new/existing repo.

## When to use

- User asks to set up Software Factory, configure GitHub/Linear/T3 Code, fill TODOs, or prepare automation.
- Before first pilot run when `.factory/policy.yaml`, or `.github/workflows/factory-decision.yml` still has placeholders.
- When creating a new repo and wiring the development loop.

## Inputs

- Target repo path and whether it is new or existing.
- Owner GitHub login, Linear team/project, and intended mode (`report-only` first).
- Available tools/credentials in this session (gh auth, git remote, Linear MCP, T3 Code MCP, filesystem).
- `.factory/policy.yaml`, `docs/automation/factory.policy.yaml`, `.github/workflows/factory-decision.yml`, `docs/automation/WIRING-GUIDE.md`.

## Steps

1. **Inventory (read-only first).** Read the policy, workflow and wiring guide and list every missing value as `TODO | value needed | where to set | who can set it | can automate?`.
2. **Confirm scope (Yes/No).** Before any write, show the exact actions you can automate now (files to edit, gh commands to run) and ask for confirmation.
3. **Collect missing info.** Ask only for values that cannot be discovered. Never ask user to paste secrets into chat; secrets go to GitHub Actions secrets/vars or local secure store.
4. **Fill repo files automatically when safe.** Update `.factory/policy.yaml` and `.github/workflows/factory-decision.yml` placeholders with confirmed values. Keep `mode: report-only` unless owner explicitly authorizes publish mode after proof.
5. **GitHub automation (gh CLI) when available/authenticated.** Prefer doing over instructing:
   - `gh auth status` / `gh repo view` (verify access)
   - create repo if requested (`gh repo create ...`) and push
   - set default branch / branch protection (`gh api` rulesets or branch protection) when owner confirms
   - set Actions variables (`gh variable set`) and secrets (`gh secret set`) when user provides secret via secure local prompt/file flow (do not echo)
   - list/check workflows and runs (`gh workflow list`, `gh run list`)
   If gh is unavailable or not authorized, give exact step-by-step fallback.
6. **Linear/T3 Code.** If Linear MCP is connected, discover team/project IDs/URLs and fill policy. If not, give click-by-click steps: connect Linear MCP in T3 Code, select same team/project, verify same repo/base branch in Claude and Codex sessions.
7. **Verify.** Run `node scripts/check-kit.mjs`; if decision tests exist run `node --test docs/automation/action/decision-core.test.mjs`. Report pass/fail.
8. **Evidence checklist.** Output a filled checklist with what was automated, what remains manual, and the next proof run (PR URL, check-run URL, Linear/GitHub links).

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

- Updated policy/workflow files (only confirmed values).
- A TODO/status table with remaining manual/external items.
- Commands run and results (no secrets).
- Next-step proof checklist for "automatic" claims.

## Must not change

- Do not create/paste secrets into repo files or chat logs.
- Do not enable publish/auto-merge/deploy without explicit owner confirmation and proof.
- Do not add a required actory/decision branch rule while in report-only setup.
- Do not use destructive git commands unless explicitly authorized.
- Do not claim Linear/GitHub automation is working without evidence (URLs/IDs/SHAs/check runs).
