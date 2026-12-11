<div align="center">

<img src="assets/software-factory-social-preview.png" alt="Software Factory - plan, build, review, and ship with evidence" width="100%">

# Software Factory

**You decide what to build. The factory builds it, checks it, and merges the safe work.**

[What we want](#what-we-want-this-tool-to-do) · [Background loop](#how-the-background-loop-works) · [Where we are](#where-we-are) · [Use it today](#use-it-today) · [Guide](docs/guide/README.md) · [Get started](docs/start/SETUP.md)

<br>

![Status: building the background loop](https://img.shields.io/badge/status-building%20the%20background%20loop-5e6ad2?style=flat-square)
![Dashboard: local prototype](https://img.shields.io/badge/dashboard-local%20prototype-64748b?style=flat-square)
![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20Arabic-64748b?style=flat-square)

</div>

## What we want this tool to do

Building software with AI agents still means a lot of pushing: start this, copy that to the reviewer, check the tests, ask for a fix, merge, start the next one. We want the factory to do that pushing.

**You think and plan your software. The factory does most of the work, in the background, and stops only when something is serious enough to need you.**

1. **You give a goal.** For an app, a feature or a fix.
2. **It plans.** It writes a short plan and splits it into small tasks. You approve it once.
3. **It builds.** Each task gets its own workspace, so two can be built at the same time.
4. **It checks its own work.** Tests, every requirement, and an independent review by a different AI. It fixes what fails.
5. **It ships the safe part.** Low-risk changes merge by themselves, then the next task starts.
6. **It asks you only for what matters.** One clear question or approval, while it keeps working on everything else.
7. **You can see it all** on one dashboard that shows what is really happening.

Success looks like this: you spend your time on decisions, and come back to finished, tested work with proof.

> [!IMPORTANT]
> The background loop is **designed and partly set up, not running yet**. Today you drive the same steps by prompting Claude and Codex in T3 Code, and the dashboard shows sample data. See [where we are](#where-we-are).

## How the background loop works

```mermaid
flowchart TD
    A([You: a goal]) --> B[Plan and small tasks]
    B --> C{Is the task clear?}
    C -- No --> ASK([Asks you one question])
    C -- Yes --> D[Claude builds it]
    D --> E[Check every requirement and run tests]
    E -- Something fails --> D
    E --> F[Codex reviews it]
    F -- Changes needed --> D
    F --> G{Low risk and all green?}
    G -- Yes --> H[GitHub merges it]
    G -- No --> OWNER([Waits for your approval])
    H --> I([Next task])
```

The loop wakes every 30 minutes, and whenever checks finish. It reads where each task stands, takes the next step, and goes back to sleep. It needs your computer on with T3 Code running.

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

## Where we are

| Piece | Status |
|---|---|
| Plan, build and review by prompting agents | ✅ Works today |
| Automatic tests on PRs/push | ? Works today. `main` protection still needs owner verification in GitHub settings |
| Separate bot accounts for developer, reviewer and decision | 🟡 Created; sign-in on the factory computer is not finished |
| Decision check (says whether a change may merge) | 🟡 Report-only. Works when run by hand; automatic runs need one GitHub setting |
| Agents that check a task before building and each requirement after | 🟡 Added, not yet tried on a real task |
| Automatic review and automatic fixing | ⬜ Planned |
| Background loop, two tasks at once | ⬜ Planned |
| Automatic merging of low-risk changes | ⬜ Planned; stays off until proven |
| Live dashboard | ⬜ Planned; shows sample data today |

The full design is in the [background loop spec](docs/design/BACKGROUND-LOOP-SPEC.md), and the build order, including the few steps only you can do, is in the [plan](docs/design/BACKGROUND-LOOP-PLAN.md).

## Who does what

| Who | Job |
|---|---|
| **You** | Decide what to build, and answer the serious checkups |
| **Claude** | Plans and writes the code |
| **Codex** | Coordinates the work and reviews it |
| **T3 Code** | Where the agents run, each task in its own thread and worktree |
| **GitHub** | Holds the code, runs the tests and merges |
| **Linear** | Tracks what each task's status is |

"Shipped" means the change has been checked where it is used. A merged change is not shipped until that check passes.

## Use it today

Until the loop is running, you run the same steps yourself in T3 Code:

| Step | Prompt or command |
|---|---|
| 1. Set up the repository | `/factory setup` |
| 2. Plan the work | `/factory plan <your goal>` |
| 3. Publish one ready task (Codex) | `Use factory-coordinate to review this plan and preview publishing one ready task.` |
| 4. Build it | `/factory build <task ID>` |
| 5. Check it yourself | `/factory check` |
| 6. Independent review (Codex) | `Use factory-review for this PR.` |
| 7. See what is next | `/factory status` |
| 8. Release and verify (Codex) | `Use factory-ship for this PR.` |

There is one command, `/factory`; run it with no words if you are not sure where to start. All prompts are in [PROMPTS.md](docs/start/PROMPTS.md), and there is a [practice project](docs/guide/06-sample-project.md).

![Full workflow from planning through the development loop to verified shipping](diagrams/00-software-factory-master.png)

## Dashboard

The dashboard will be the control room for the loop: what needs you, what is running now, and where every task stands. It will be view-only; you act through its links to GitHub and Linear.

Today it is a local prototype with sample data and no live connections, in English and Arabic.

![Software Factory dashboard showing the project phases, task plan, and preview-only pull request review](assets/dashboard-overview.png)

<p align="center"><sub>Sample data · local prototype · no live provider connections</sub></p>

```bash
cd apps/dashboard
npm install
npm run dev
```

More in the [dashboard guide](docs/guide/04-dashboard.md).

## What's in this repo

| Folder | What it holds |
|---|---|
| `docs/guide/` | The [step-by-step guide](docs/guide/README.md) |
| `docs/design/` | Specs and plans, including the [background loop](docs/design/BACKGROUND-LOOP-SPEC.md) |
| `docs/start/` | [Setup](docs/start/SETUP.md), prompts and the [agent kit](docs/start/AGENT-KIT.md) |
| `docs/automation/` | [Merge policy](docs/automation/POLICY.md), decision check and evidence templates |
| `docs/pilot/` | Task files and acceptance checks |
| `.agents/skills/` | Shared skills: the instructions every agent follows |
| `.claude/` | The `/factory` command and Claude's three agents |
| `.codex/agents/` | Codex's coordinator, reviewer, reconciler and task checker |
| `apps/dashboard/` | The dashboard prototype |
| `scripts/check-kit.mjs` | Checks that links and skills still fit together |

Every agent, skill and command is listed in [commands and skills](docs/guide/03-commands-and-skills.md). The product requirements are in [PRODUCT.md](PRODUCT.md).
