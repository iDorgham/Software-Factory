<div align="center">

<img src="assets/software-factory-social-preview.png" alt="Software Factory - plan, build, review, and ship with evidence" width="100%">

# Software Factory

**Specify -> plan -> build -> review -> ship -> verify**

Turn a clear request into a small, reviewable change and follow it through release with evidence.

[Comprehensive guide](docs/guide/README.md) · [Get started](docs/start/SETUP.md) · [Copy the prompts](docs/start/PROMPTS.md) · [Commands & skills](docs/guide/03-commands-and-skills.md) · [Workflow](diagrams/00-software-factory-master.png)

<br>

![Status: pilot-ready](https://img.shields.io/badge/status-pilot--ready-5e6ad2?style=flat-square)
![Dashboard: local prototype](https://img.shields.io/badge/dashboard-local%20prototype-5e6ad2?style=flat-square)
![Data: synthetic](https://img.shields.io/badge/data-synthetic-64748b?style=flat-square)
![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20Arabic-64748b?style=flat-square)

</div>

> [!IMPORTANT]
> The dashboard is a local prototype that uses sample data. Its GitHub and Linear sources are not connected, and approval controls are preview-only. The guides and automation templates are ready for a pilot; configure and verify repository access, permissions, CI, and a release target before enabling any live workflow.

## What's in this repo

Software Factory is a spec-driven workflow kit for T3 Code + Claude + Codex + Linear + GitHub. It includes:

- **Comprehensive guide** (`docs/guide/`) with sectioned how-to docs and a fast sample project.
- **PRD + product spec** (`PRODUCT.md`, `docs/design/SPEC.md`) and workflow/design docs.
- **Agent kit**: shared skills, Claude agents/commands/skill entry points, Codex agents.
- **Automation templates**: policy, PR evidence, decision-check logic/tests, and wiring guides.
- **Local dashboard prototype** (`apps/dashboard/`) with synthetic data (English/Arabic, RTL/LTR).

## The idea

Software Factory coordinates work across **T3 Code**, Claude, Codex, Linear, GitHub, and the repository's existing CI and release process.

- **Claude** prepares the plan and implements the task on its feature branch.
- **Codex** checks readiness, coordinates the handoff, reviews evidence, and follows shipping and verification.
- **Linear** tracks planning and task status. **GitHub** tracks issues, code, checks, and pull requests.
- **The repository owner** keeps control of permissions and product decisions.

"Shipped" means the change has been checked on its intended target. A pull request can be ready while release verification is still pending.

## How the workflow moves

| Phase | What happens | Main output |
|---|---|---|
| **1. Plan and prepare** | Agree on outcome, scope, acceptance criteria, risks, and task split. | Versioned spec/plan/task files with IDs |
| **2. Development loop** | Implement one ready task, run checks, and revise the same branch/PR after failures. | PR + checks + revisions |
| **3. Approve by policy** | Assess current revision against policy and required evidence; route exceptions to owner. | Evidence record / owner decision |
| **4. Ship and verify** | Merge/release through authorized path and verify behavior on target. | Release + verification evidence |

![Full workflow from planning through the development loop to verified shipping](diagrams/00-software-factory-master.png)

[Open the editable workflow diagram](diagrams/00-software-factory-master.svg) · [Browse focused diagrams](diagrams/README.md)

### The development loop

When a check fails or review finds a blocker, Claude updates the **same branch and pull request**. A new commit or policy-version change requires fresh evidence.

![Build, check, review, and revision loop](diagrams/04-review-loops.svg)

## Agents, subagents, skills, and commands

### Claude subagents (`.claude/agents`)

| Agent | Purpose |
|---|---|
| `factory-planner` | Turns ideas into spec/design/plan/task files with IDs, risk, and acceptance checks. |
| `factory-developer` | Implements one ready task on its assigned branch and reports evidence. |
| `factory-discovery` | Inspects an existing codebase before planning when behavior/conventions are unknown. |
| `factory-facilitator` | Runs plain-language brainstorming/meeting flow and batches questions. |
| `factory-docs` | Checks/updates docs after features or merges. |
| `factory-security` | Scans for secrets/API keys, permission risks, and repo security gaps. |
| `factory-triage` | Triages issues and routes work to the right owner/flow. |
| `factory-verify` | Runs isolated test/build verification for implementation work. |

### Codex agents (`.codex/agents`)

| Agent | Purpose | Boundary |
|---|---|---|
| `factory-coordinator` | Coordinates readiness, publish, ship, and sync follow-through. | Authorized writes only; owner controls merge/deploy decisions. |
| `factory-reconciler` | Diagnoses missing/duplicate/drifting Linear/GitHub/task records. | Read-only. |
| `factory-reviewer` | Reviews current PR revision and posts evidence record. | Read-only; no merge/approve/decision-check publish. |

### Shared skills (`.agents/skills`) — source of truth

| Skill | Owner | What it does |
|---|---|---|
| `factory-meeting` | Claude | Plain-language discovery/brainstorming; produces planning handoff. |
| `factory-discover` | Claude | Codebase discovery before planning. |
| `factory-plan` | Claude | Creates spec, design, plan, and task files. |
| `factory-develop` | Claude | Implements/fixes/polishes a ready task on its branch. |
| `factory-docs` | Claude | Detects doc drift and drafts updates. |
| `factory-security` | Claude | Security/secret/permission audit. |
| `factory-prompt-engineering` | Claude | Improves prompts/skills without weakening boundaries. |
| `factory-setup` | Claude/Codex | Guided setup; fills TODOs and automates safe setup steps. |
| `factory-onboard` | Codex | Prepares repo for pilot (Pilot Ready gate). |
| `factory-coordinate` | Codex | Readiness checks and handoff coordination. |
| `factory-publish` | Codex | Preview/publish ready task to Linear + GitHub (deduped). |
| `factory-reconcile` | Codex | Read-only record reconciliation/diagnosis. |
| `factory-review` | Codex | Posts PR evidence record for current head SHA. |
| `factory-ship` | Codex | Tracks authorized merge/release to verified behavior. |

### Claude skill entry points (`.claude/skills`)

Claude-exposed skill entry points: `factory-develop`, `factory-discover`, `factory-docs`, `factory-meeting`, `factory-plan`, `factory-prompt-engineering`, `factory-security`.

Retired Claude entry points are kept under `.claude/retired-skills/` (coordinate/publish/ship/review) and point to shared skills.

### Slash commands / command intents (`.claude/commands`)

| Command | Owner | Purpose |
|---|---|---|
| `/factory-dev` | Claude developer | Implement a ready task (dev intent) with suggestions + next-task prompt. |
| `/factory-build` | Claude developer | Build/fix/polish/maintain a ready task (build intent). |
| `/factory-check` | Current thread (self-check) | Local tests/kit/critique/security check; **not** official review. |
| `/factory-git` | Claude (commit/push) / Codex (merge/release) | Git actions with role boundaries and safety checks. |
| `/factory-review` | Codex reviewer only | Route PR revision for evidence record (Claude must not run official review). |
| `/factory-ship` | Codex coordinator only | Track authorized merge/release; requires owner authorization + PR/head SHA. |
| `/factory-status` | Codex coordinator / read-only | Report stage, blockers, checks, and next action with evidence. |
| `/factory-sync` | Current thread / reconciler | Report record drift; repairs routed to reconciler/coordinator. |
| `/factory-help` | Any thread | Explain roles/workflow/permissions from repo sources. |

> Some factory capabilities are invoked by skill name (not slash command files), e.g. `factory-meeting`, `factory-plan`, `factory-discover`, `factory-docs`, `factory-security`, `factory-publish`, `factory-reconcile`. See [Commands & skills guide](docs/guide/03-commands-and-skills.md).

## Dashboard preview (local prototype)

The dashboard prototype brings project phases, task plan, and PR review into one workspace. It supports English and Arabic (RTL). Data is synthetic and no providers are connected.

![Software Factory dashboard showing the project phases, task plan, and preview-only pull request review](assets/dashboard-overview.png)

<p align="center"><sub>Sample data · local prototype · no live provider connections</sub></p>

### Run locally

```bash
cd apps/dashboard
npm install
npm run dev
```

Dashboard details: [docs/guide/04-dashboard.md](docs/guide/04-dashboard.md) and [apps/dashboard/README.md](apps/dashboard/README.md).

## Evidence and decision boundaries

Codex assesses the latest PR revision against acceptance criteria and [policy](docs/automation/POLICY.md). Evidence is tied to the current head SHA and policy version; a new commit requires fresh evidence.

| Result | Meaning |
|---|---|
| **Waiting** | Evidence missing, pending, or stale. |
| **Changes requested** | Check/criterion failed; revise same PR. |
| **Owner review** | Owner must make a product/risk decision. |
| **Eligible for confirmation** | Policy/evidence pass for an owner-controlled confirmation path. |

The decision check is written and unit-tested but not a live installed integration by default. Use [report-only review](docs/automation/REPORT-ONLY-GATE.md) first.

## Planning and execution records

**Linear holds planning/status. GitHub holds execution.** The task ID connects task file, Linear item, GitHub issue, branch, and PR.

```text
Plan -> Task ID -> Linear item -> GitHub issue -> branch -> PR
     -> commit/checks -> evidence -> release -> verification
```

## Documentation & improvements

- **Comprehensive guide:** [docs/guide/README.md](docs/guide/README.md) (overview, roles, commands, dashboard, setup, sample project, automation/evidence, naming conventions).
- **Sample project:** [Release Notes Page](docs/guide/06-sample-project.md) — a fast 1-task practice flow.
- **Naming/folder templates:** [docs/guide/08-file-naming-and-folders.md](docs/guide/08-file-naming-and-folders.md).
- **PRD:** [PRODUCT.md](PRODUCT.md). **Detailed spec:** [docs/design/SPEC.md](docs/design/SPEC.md).
- **Wiring/checklists:** [docs/automation/WIRING-GUIDE.md](docs/automation/WIRING-GUIDE.md), [docs/automation/TODO-SETUP-GUIDE.md](docs/automation/TODO-SETUP-GUIDE.md).

## Repository map

```text
README.md                 Project overview (this file)
PRODUCT.md                PRD summary
AGENTS.md / CLAUDE.md     Project instructions for Codex and Claude
apps/dashboard/           Local React/Vite dashboard prototype (synthetic data)
assets/                   README artwork and dashboard screenshot
diagrams/                 Workflow and handoff diagrams
docs/
  guide/                  Comprehensive sectioned guide + sample project
  start/                  Setup, prompts, agent kit, command cheat sheet
  design/                 Specs, workflow, dashboard design/read model, plans
  automation/             Policy, decision check, handoff, evidence templates
  pilot/                  Pilot inventory, tasks, acceptance matrix
  report/                 Historical audits/reviews
.agents/skills/           Shared factory skills (source of truth)
.claude/                  Claude agents, commands, skill entry points, retired entries
.codex/agents/            Codex coordinator, reconciler, reviewer
.github/                  Workflow/script wiring copies
scripts/check-kit.mjs     Kit integrity check (links/anchors/skills/pointers)
```

## Command-first workflow (prompts)

Use these commands/prompts in T3 Code (same repo + base branch):

1. /factory-setup — scan TODOs, fill confirmed policy/workflow values, automate safe gh steps.
2. /actory-plan (skill prompt) — create spec/plan/tasks with IDs, risk, acceptance checks.
3. /actory-coordinate + /actory-publish (Codex) — preview, then authorized publish.
4. /factory-dev — implement one ready task on one branch; return checks + PR/head SHA.
5. /factory-check — local self-check (not official review).
6. /factory-review — Codex reviewer posts evidence record for current head SHA.
7. /factory-status / /factory-sync — track state and record drift.
8. /factory-ship — authorized merge/release/verification follow-through.

Full copy-paste prompts: [docs/start/PROMPTS.md](docs/start/PROMPTS.md)

## What a successful pilot proves

A first run produces one ready task, one linked execution issue, one reviewed pull request, and an evidence record for the current revision. If the repository has an authorized release target, it also records the deployed revision and a successful check of the changed behavior there.

Start with one repository and one small task. Preview the handoff, open a draft PR, and use report-only review before enabling any automated confirmation.
