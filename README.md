<div align="center">

<img src="assets/software-factory-social-preview.png" alt="Software Factory: plan, build, review, and ship with evidence" width="100%">

# Software Factory

**You decide what to build. The factory builds it, checks it, and merges the safe work.**

[Goal](#the-goal) · [How it flows](#how-it-flows) · [Status](#status) · [Quick start](#quick-start) · [Roles](#who-does-what) · [Dashboard](#dashboard) · [Docs](#documentation)

<br>

[![Kit check](https://github.com/iDorgham/Software-Factory/actions/workflows/kit-check.yml/badge.svg)](https://github.com/iDorgham/Software-Factory/actions/workflows/kit-check.yml)
[![Decision check](https://github.com/iDorgham/Software-Factory/actions/workflows/factory-decision.yml/badge.svg)](https://github.com/iDorgham/Software-Factory/actions/workflows/factory-decision.yml)
![Last commit](https://img.shields.io/github/last-commit/iDorgham/Software-Factory?style=flat-square&color=5e6ad2)
![Status: building the background loop](https://img.shields.io/badge/status-building%20the%20background%20loop-5e6ad2?style=flat-square)
![Node 20.19+](https://img.shields.io/badge/node-20.19%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![PowerShell 7.2+](https://img.shields.io/badge/PowerShell-7.2%2B-5391FE?style=flat-square&logo=powershell&logoColor=white)
![Dashboard: local prototype](https://img.shields.io/badge/dashboard-local%20prototype-64748b?style=flat-square)
![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20Arabic-64748b?style=flat-square)

</div>

---

## The goal

Building software with AI agents still means a lot of pushing: start this, copy that to the reviewer, check the tests, ask for a fix, merge, start the next one. The factory does that pushing for you.

> **You think and plan. The factory does most of the work in the background, and stops only when something is serious enough to need you.**

Success looks like this: you spend your time on decisions, and come back to finished, tested work with proof.

> [!IMPORTANT]
> The background loop is **designed and partly set up, not running yet**. Today you drive the same steps by prompting Claude and Codex in T3 Code, and the dashboard shows sample data. The [status](#status) section says what works now.

## How it flows

Each step below has one owner, and the loop moves from one to the next:

| # | Step | What happens | Who |
|---|---|---|---|
| 1 | **You give a goal** | An app, a feature or a fix | You |
| 2 | **It plans** | A short plan, split into small tasks. You approve it once. | Claude, then you |
| 3 | **It builds** | Each task gets its own workspace, so two can be built at once | Claude |
| 4 | **It checks its own work** | Tests and every requirement, then an independent review by a different AI | Claude, then Codex |
| 5 | **It ships the safe part** | Low-risk changes merge by themselves, then the next task starts | GitHub, under the rules |
| 6 | **It asks only what matters** | One clear question or approval, while everything else keeps moving | You |
| 7 | **You see it all** | One dashboard that shows what is really happening | Dashboard |

<p align="center">

![The background loop: plan, build and check, then ship](diagrams/13-background-loop.svg)

</p>

The loop is planned and not running yet. Once built, it will wake every 30 minutes, and whenever checks finish. It will read where each task stands, take the next step, and sleep again. It will need your computer on with T3 Code running.

### When it stops for you

| It stops for | What you get |
|---|---|
| A product decision that is not clear | Two or three options and a recommendation |
| Login, secrets, payments, personal data, database changes | The risk and the exact approval it needs |
| Releasing to real users, or anything that cannot be undone | A checklist and how to roll back |
| A high-risk change, or a change to the factory's own rules | The evidence and a link to decide |
| Claude and Codex disagree on something risky | Both opinions |
| It is stuck: the same failure three times, a broken `main`, or three things already waiting | What failed and the smallest next step |
| Something only a person can judge, such as look or wording | A preview to pass or fail |

A failing test with an obvious fix, a review nit or an outdated branch does not stop it.

### Rules it keeps

- **Whoever writes the code does not review it.** Claude builds; Codex reviews.
- **Nothing merges on its own** without green checks, an independent review and low risk.
- **Missing proof means no.** Unknown is shown as unknown, never as success.
- **One source of truth.** The loop and the dashboard read the same state, so they cannot disagree.
- **You stay in charge.** Only you approve risky changes, releases and permissions.

## Status

| Piece | Status |
|---|---|
| Plan, build and review by prompting agents | ✅ Works today |
| Automatic tests on pull requests and pushes to `main` | ✅ Works today (`kit-check`). `main` protection still needs owner verification in GitHub |
| GitHub Apps for the developer, reviewer and decision roles | 🟡 Developer and reviewer Apps are created and installed on the repository; the decision App is set up. Reviewer login is not run yet |
| Decision check (says whether a change may merge) | 🟡 Report-only. Works when run by hand; automatic runs need one GitHub Actions setting |
| Agents that check a task before building and each requirement after | 🟡 Added, not yet tried on a real task |
| Automatic review and automatic fixing | ⬜ Planned |
| Background loop, two tasks at once | ⬜ Planned |
| Automatic merging of low-risk changes | ⬜ Planned, and off until proven |
| Live dashboard | ⬜ Planned; shows sample data today |

The full design is in the [background loop spec](docs/design/BACKGROUND-LOOP-SPEC.md). The build order, including the few steps only you can do, is in the [plan](docs/design/BACKGROUND-LOOP-PLAN.md).

## Quick start

You need **Claude Code** and **Codex** running in [T3 Code](https://t3.codes), plus the **GitHub CLI** (`gh`) signed in. The setup helpers need **PowerShell 7.2+** on Windows, and the checks and dashboard need **Node 20.19+** (the dashboard uses Vite 8; CI runs Node 22).

### 1. Check where the repository stands

```text
/factory setup status
```

It prints one row per item (policy, GitHub Apps, keys, the decision environment, Actions) with the next step and the page to open. It changes nothing.

### 2. Set up the GitHub Apps

Each App is created with one click. The helper stores the App's metadata (ID, slug, client ID) on your machine. The private key goes to the location you choose, and is never printed.

```text
/factory setup apps
Repo: iDorgham/Software-Factory. Owner: iDorgham.
```

Apps you made in GitHub's own settings can be recorded with the same flow. The [GitHub Apps guide](docs/guide/09-github-apps.md) covers every case, including keys, installs and login scripts.

### 3. Plan, build and ship, one step at a time

| Step | Prompt or command |
|---|---|
| Plan the work | `/factory plan <your goal>` |
| Publish one ready task (Codex) | `/prompts:factory-coordinate <task ID> in <repository>. Linear project: <link>. Check readiness, then run /prompts:factory-publish for the same task in preview mode. No writes.` |
| Build it | `/factory build <task ID>` |
| Check it yourself | `/factory check` |
| Independent review (Codex) | `/prompts:factory-review <PR URL> at head <SHA>` |
| See what is next | `/factory status` |
| Release and verify (Codex) | `/prompts:factory-ship <PR URL> at approved head <SHA>. Release target: <target>. I authorize merge and release.` |

Claude has one command, `/factory`. Run it with no words if you are not sure where to start. Codex uses `/prompts:factory-*` commands, which you [install once](docs/start/AGENT-KIT.md#codex-slash-commands). Every prompt is in [PROMPTS.md](docs/start/PROMPTS.md), and there is a [practice project](docs/guide/06-sample-project.md) to try the flow first.

![Full workflow from planning through the development loop to verified shipping](diagrams/00-software-factory-master.png)

## Who does what

| Who | Job |
|---|---|
| **You** | Decide what to build, and answer the serious checkups |
| **Claude** | Plans and writes the code, and checks its own work |
| **Codex** | Coordinates the work and reviews it. Claude never reviews its own change |
| **T3 Code** | Where the agents run, each task in its own thread and worktree |
| **GitHub** | Holds the code, runs the checks and merges |
| **Linear** | Tracks where each task stands |

"Shipped" means the change has been checked where it is used. A merged change is not shipped until that check passes.

## Dashboard

The dashboard is the control room for the loop: what needs you, what is running now, and where every task stands. It is view-only. You act through its links to GitHub and Linear.

Today it is a local prototype with sample data and no live connections, in English and Arabic.

![Software Factory dashboard showing the project phases, task plan, and preview-only pull request review](assets/dashboard-overview.png)

<p align="center"><sub>Sample data · local prototype · no live provider connections</sub></p>

```bash
cd apps/dashboard
npm install
npm run dev
```

More in the [dashboard guide](docs/guide/04-dashboard.md).

## Repository map

| Folder | What it holds |
|---|---|
| `docs/guide/` | The [step-by-step guide](docs/guide/README.md) |
| `docs/design/` | Specs and plans, including the [background loop](docs/design/BACKGROUND-LOOP-SPEC.md) |
| `docs/start/` | [Setup](docs/start/SETUP.md), [prompts](docs/start/PROMPTS.md) and the [agent kit](docs/start/AGENT-KIT.md) |
| `docs/automation/` | [Merge policy](docs/automation/POLICY.md), the decision check and evidence templates |
| `docs/pilot/` | Task files and acceptance checks |
| `.agents/skills/` | Shared skills: the instructions every agent follows, including [factory-bot-auth](.agents/skills/factory-bot-auth/SKILL.md) |
| `.claude/` | The `/factory` command and Claude's agents |
| `.codex/agents/` | Codex's coordinator, reviewer, reconciler and task checker |
| `apps/dashboard/` | The dashboard prototype |
| `scripts/check-kit.mjs` | Checks that links, anchors and skills still fit together |

## Documentation

| Read this | When |
|---|---|
| [Guide](docs/guide/README.md) | You want the whole workflow, step by step |
| [Setup](docs/start/SETUP.md) | You are connecting a repository for the first time |
| [GitHub Apps](docs/guide/09-github-apps.md) | You are creating the developer, reviewer or decision bot, or checking their keys |
| [Commands and skills](docs/guide/03-commands-and-skills.md) | You want to know what each command and skill does |
| [Merge policy](docs/automation/POLICY.md) | You want the rules a change must pass to merge |
| [Product requirements](PRODUCT.md) | You want the full list of what the factory must do |

## Checks

The kit check and the dashboard build run on every pull request. You can run them locally too:

```bash
node scripts/check-kit.mjs                                   # links, anchors and skills
node --test docs/automation/action/decision-core.test.mjs    # decision check rules
npm --prefix apps/dashboard ci                               # dashboard dependencies (once)
npm --prefix apps/dashboard run build                        # dashboard build
```

The App setup suite is not run in CI. It runs locally, offline:

```powershell
.\.agents\skills\factory-bot-auth\scripts\Test-FactoryBotAuth.ps1   # App setup, offline
```

---

<p align="center"><sub>Built with Claude and Codex · reviewed by a different agent than the one that wrote it</sub></p>
