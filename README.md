<div align="center">

<img src="assets/software-factory-social-preview.png" alt="Software Factory — plan, build, review, and ship with evidence" width="100%">

# Software Factory

**Specify → plan → build → review → ship → verify**

Turn a clear request into a small, reviewable change and follow it through release.

[Get started](docs/start/SETUP.md) · [Copy the prompts](docs/start/PROMPTS.md) · [Explore the docs](docs/README.md) · [View the workflow](diagrams/00-software-factory-master.png)

<br>

![Status: pilot-ready](https://img.shields.io/badge/status-pilot--ready-5e6ad2?style=flat-square)
![Dashboard: local prototype](https://img.shields.io/badge/dashboard-local%20prototype-5e6ad2?style=flat-square)
![Data: synthetic](https://img.shields.io/badge/data-synthetic-64748b?style=flat-square)
![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20Arabic-64748b?style=flat-square)

</div>

> [!IMPORTANT]
> The dashboard is a local prototype that uses sample data. Its GitHub and Linear sources are not connected, and approval controls are preview-only. The guides and automation templates are ready for a pilot; configure and verify repository access, permissions, CI, and a release target before enabling any live workflow.

## The idea

Software Factory coordinates work across **T3 Code**, Claude, Codex, Linear, GitHub, and the repository’s existing CI and release process.

- **Claude** prepares the plan and implements the task on its feature branch.
- **Codex** checks readiness, coordinates the handoff, reviews evidence, and follows shipping and verification.
- **Linear** tracks planning and task status. **GitHub** tracks issues, code, checks, and pull requests.
- **The repository owner** keeps control of permissions and product decisions.

“Shipped” means the change has been checked on its intended target. A pull request can be ready while release verification is still pending.

## Dashboard preview

The dashboard prototype brings the project phases, task plan, and pull request review into one workspace. It supports English and Arabic, including right-to-left layout. The displayed project and provider usage are sample data.

![Software Factory dashboard showing the project phases, task plan, and preview-only pull request review](assets/dashboard-overview.png)

<p align="center"><sub>Sample data · local prototype · no live provider connections</sub></p>

## Try the dashboard locally

From the project root:

```bash
cd apps/dashboard
npm install
npm run dev
```

The dashboard runs locally. Its GitHub and Linear links are examples, and its approve and reject actions only preview a decision; they do not send one to GitHub.

## How the workflow moves

| Phase | What happens |
|---|---|
| **1. Plan and prepare** | Agree on the outcome, scope, acceptance criteria, and task breakdown. |
| **2. Development loop** | Implement one task, run checks, and revise the same branch and pull request when something fails. |
| **3. Approve by policy** | Assess the current revision against the repository policy and required evidence. Route exceptions to the repository owner. |
| **4. Ship and verify** | Use the repository’s release process, then check the deployed change on its intended target. |

![Full workflow from planning through the development loop to verified shipping](diagrams/00-software-factory-master.png)

[Open the editable workflow diagram](diagrams/00-software-factory-master.svg) · [Browse focused diagrams](diagrams/README.md)

### The development loop

When a check fails or review finds a blocker, Claude updates the **same branch and pull request**. Checks and review evidence are refreshed for the new commit.

![Build, check, review, and revision loop](diagrams/04-review-loops.svg)

The process follows **spec-driven development**: agree on the outcome and acceptance criteria, then prepare and split the work before implementation. See the [operating workflow](docs/design/WORKFLOW.md) and [product specification](docs/design/SPEC.md).

## Evidence and decision boundaries

Codex assesses the latest pull request revision against the agreed acceptance criteria and the repository’s [policy file](docs/automation/POLICY.md). Its evidence record ties the assessment to the commit and policy version, lists required check results and criterion outcomes, and calls out blockers. A new commit or policy version requires a fresh assessment.

| Result | Meaning |
|---|---|
| **Waiting** | Evidence is missing, pending, or out of date. |
| **Changes requested** | A check or criterion failed and the existing pull request needs a revision. |
| **Owner review** | The repository owner must make a product or risk decision. |
| **Eligible for confirmation** | An owner-controlled decision check may confirm a change that meets policy. |

Codex records review evidence in the pull request; it does not publish the approval decision. The decision check is written and unit-tested, but **is not installed in a repository**. For the pilot, use [report-only review and the human decision gate](docs/automation/REPORT-ONLY-GATE.md). Approval, merging, and deployment remain separate controls configured for each repository.

Read the [automation guide](docs/automation/AUTOMATION.md), its [trust boundaries](docs/automation/AUTOMATION.md#trust-boundary-and-identities), the [decision-check guide](docs/automation/action/README.md), and the [evidence template](docs/automation/PR-EVIDENCE-TEMPLATE.md) before setting up a pilot.

![Routine approval, exception review, release, and verification](diagrams/11-issue-to-release.svg)

## Planning and execution records

**Linear holds planning and status. GitHub holds execution.** When a task is ready, Codex publishes the Linear plan and creates or reuses a linked GitHub issue. Both records point to the versioned task file. The task ID, such as `SF-002`, connects the task, Linear item, GitHub issue, branch, and pull request.

```text
Plan → task ID → Linear item → GitHub issue → branch → pull request
     → commit and checks → evidence → release → verification
```

The [Linear handoff guide](docs/automation/LINEAR-HANDOFF.md) covers preview, publishing, deduplication, and link recovery. Record one publishing route per repository; Linear’s native two-way issue sync is another option when the team wants paired issues mirrored.

## Choose a starting point

| If you… | Start here |
|---|---|
| Are setting up a new repository | [Create a factory for a new repository](docs/start/SETUP.md#2a-start-a-new-project) |
| Already have code and CI | [Adopt an existing repository](docs/start/SETUP.md#2b-adopt-an-existing-project) |
| Want to try one small task | [Copy the T3 Code prompts](docs/start/PROMPTS.md) |
| Need the agent roles and entry points | [Use the Claude and Codex kit](docs/start/AGENT-KIT.md) |

Start with **one repository and one small task**. Preview the handoff, open a draft pull request, and use report-only review to understand the evidence and permissions before configuring any automated confirmation.

## Repository map

```text
README.md                 GitHub project overview
AGENTS.md / CLAUDE.md     Project instructions for Codex and Claude
assets/                   README artwork and dashboard screenshot
docs/                      Setup, product design, automation, and pilot guides
apps/dashboard/            Local React/Vite prototype with synthetic data
diagrams/                  Workflow and handoff diagrams
.agents/skills/            Shared factory skill instructions
.claude/                   Claude entry points and agents
.codex/agents/             Codex coordinator, reconciler, and reviewer agents
scripts/check-kit.mjs      Local check for links, anchors, and skill pointers
```

[Documentation map](docs/README.md) · [Pilot inventory](docs/pilot/PILOT-INVENTORY.md) · [Pilot tasks](docs/pilot/tasks/README.md) · [Acceptance matrix](docs/pilot/ACCEPTANCE-MATRIX.md)

## What a successful pilot proves

A first run produces one ready task, one linked execution issue, one reviewed pull request, and an evidence record for the current revision. If the repository has an authorized release target, it also records the deployed revision and a successful check of the changed behavior there.

The [pilot plan](docs/design/PLAN.md) begins with a preview of the Linear and GitHub handoff, followed by PR review in report-only mode. That makes the permissions and checks visible before anyone enables automatic confirmation.
