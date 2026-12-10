# 3. Commands and skills

This page covers the real command/skill/agent surfaces in this repo. Use it as the reference for "what do I run, and who owns it?"

## Quick map

| Need | Use | Owner |
|---|---|---|
| Brainstorm / clarify an idea | `factory-meeting` skill (`factory-facilitator`) | Claude |
| Discover/inspect an existing codebase | `factory-discover` skill (`factory-discovery`) | Claude |
| Write spec/plan/tasks | `factory-plan` skill (`factory-planner`) | Claude |
| Implement a ready task | `/factory-dev` or `/factory-build` (uses `factory-develop`) | Claude |
| Check docs drift | `factory-docs` skill (`factory-docs`) | Claude |
| Security/API-key/permissions scan | `factory-security` skill (`factory-security`) | Claude |
| Local self-check (no official review) | `/factory-check` | Current thread (self-check) |
| Coordinate/publish readiness | `factory-coordinate` / `factory-publish` | Codex coordinator |
| Official PR review evidence | `/factory-review` (Codex `factory_reviewer` only) | Codex reviewer |
| Ship/merge follow-through | `/factory-ship` (authorized) | Codex coordinator |
| Status / sync / reconcile | `/factory-status`, `/factory-sync`, `factory-reconcile` | Codex coordinator/reconciler |

## Slash commands (actual `.claude/commands`)

These command files exist in [`.claude/commands/`](../../.claude/commands/):

| Command | Purpose | Owner / writes | Notes |
|---|---|---|---|
| `/factory-dev` | Implement a ready factory task. | Claude `factory-developer` / writes only the task's branch/scope. | Requires ready task + branch. Ends with suggestions + next task prompt. |
| `/factory-build` | Build/fix/polish/maintain a ready task (same skill as dev). | Claude `factory-developer`. | Same guardrails as `/factory-dev`. |
| `/factory-check` | Local self-check (tests/kit/critique/security). | Current thread / **no writes**. | Not official review; no evidence comment, no `/factory` command. |
| `/factory-git` | Git actions (status/diff/log/branch/commit/push/merge/release). | Read ops: any thread. Commit/push: Claude. Merge/release: Codex coordinator. | Never force-push/reset/rewrite history unless explicitly authorized. |
| `/factory-review` | Route PR revision to Codex reviewer for evidence record. | Codex `factory_reviewer` only. | Claude must not run official review/approval. |
| `/factory-ship` | Track authorized merge and verified release. | Codex `factory_coordinator` only. | Needs owner authorization + PR URL + exact approved head SHA + target confirmation. |
| `/factory-status` | Report stage/blockers/checks/options with evidence. | Codex coordinator (or read-only answer). | No writes. |
| `/factory-sync` | Report drift between files/records. | Current thread reports; record repair goes to reconciler. | No writes. |
| `/factory-help` | Explain roles/workflow/skills/permissions from repo sources. | Any thread. | No writes; cites repo files. |
| /factory-setup | Guided setup for GitHub/Linear/T3/policy/decision TODOs; automates safe steps when possible. | Setup facilitator (Claude/Codex). | Confirms before writes; no secrets in chat/files; report-only first. |

## Skill names you may be asked to use (no slash command file)

These are skills/agent roles present in the repo. Invoke them by skill/agent name (or through the owning agent) as your environment supports:

| Skill | Owner | Purpose |
|---|---|---|
| `factory-meeting` | Claude facilitator | Plain-language brainstorming; batch questions; produce a handoff summary for planning. |
| `factory-develop` | Claude developer | Implement/fix/polish a ready task on its branch (used by `/factory-dev` and `/factory-build`). |
| `factory-plan` | Claude planner | Produce spec/design/plan/task files with IDs, risk, change_type, acceptance checks. |
| `factory-discover` | Claude discovery | Inspect existing codebase before planning when behavior/conventions are unknown. |
| `factory-docs` | Claude docs | Check/update docs after feature/merge when needed. |
| `factory-security` | Claude security | Scan for secrets/API keys, risky permissions, branch-protection gaps. |
| `factory-prompt-engineering` | Claude | Improve prompts/skill wording without weakening boundaries. |
| `factory-coordinate` | Codex coordinator | Check readiness, route work, and coordinate handoffs. |
| `factory-onboard` | Codex coordinator | Prepare a repo for a pilot (Pilot Ready gate) before publishing tasks. |
| `factory-publish` | Codex coordinator | Preview/publish ready task to Linear and create/reuse linked GitHub issue. |
| `factory-reconcile` | Codex reconciler | Diagnose missing/duplicated/conflicting Linear/GitHub/task records (read-only). |
| `factory-review` | Codex reviewer | Post PR evidence record for the current head SHA (read-only review role). |
| `factory-ship` | Codex coordinator | Track authorized merge/release to verified behavior. |

## Claude subagents (`.claude/agents`)

| Agent | Role |
|---|---|
| `factory-planner` | Planning/spec/task breakdown |
| `factory-developer` | Implementation on assigned branch |
| `factory-discovery` | Codebase discovery |
| `factory-facilitator` | Meeting/requirements facilitation |
| `factory-docs` | Documentation updates |
| `factory-security` | Security/secret/permissions checks |
| `factory-triage` | Triage and routing |
| `factory-verify` | Isolated test/build verification |

## Codex agents (`.codex/agents`)

| Agent | Role |
|---|---|
| `factory-coordinator` | Coordinate, publish, ship follow-through (authorized writes only) |
| `factory-reconciler` | Read-only record reconciliation/diagnosis |
| `factory-reviewer` | Read-only review; posts evidence comment; no merge/approve/check publish |

## Command misuse / safety guardrails

- If a command is used with missing context, wrong role, or ambiguous intent: stop, explain, and ask a **Yes/No** confirmation before proceeding.
- Claude does **not** run official `factory-review` or post `/factory approve|reject`.
- Only the owner posts `/factory approve|reject` and authorizes merge/deploy.
- `/factory-check` is a local self-check, not official review.
- After merge/review, run or remind `factory-sync` so records stay aligned.

## Copy-paste prompts

```text
Use factory-plan to prepare this change for <project>. Goal: <goal>. Keep the first release small and split into ready tasks with IDs, risk, change_type, and acceptance checks.
```

```text
Use factory-develop for <TASK-ID> on branch <branch>. Only this task scope. Return evidence (commands/results) and PR/head SHA.
```

```text
Use factory-coordinate to review this plan and PREVIEW publishing one ready task (<TASK-ID>) to Linear/GitHub. No writes.
```

```text
Use factory-review for PR <PR-URL> at head <SHA>. Post the evidence record comment only.
```


## Step-by-step command workflow

1. /factory-setup — scan TODOs, fill confirmed policy/workflow values, automate safe gh steps.
2. /actory-plan — produce spec/plan/tasks (IDs, risk, change_type, acceptance checks).
3. /actory-coordinate + /actory-publish — preview, then authorized publish.
4. /factory-dev — implement one ready task on one branch.
5. /factory-check — local self-check (not official review).
6. /factory-review — Codex reviewer posts evidence record for current head SHA.
7. /factory-status / /factory-sync — report status and drift.
8. /factory-ship — authorized merge/release/verification follow-through.

Use copy-paste prompts from [docs/start/PROMPTS.md](../start/PROMPTS.md).
