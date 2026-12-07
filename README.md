<div align="center">

<img src="assets/software-factory-social-preview.png" alt="Software Factory: a clear path from planning through review to shipping" width="100%">

# Software Factory

**Specify → plan → build → review → ship → verify**

One understandable workflow for taking a software request from an idea to a checked release.

[Get started](docs/start/SETUP.md) · [See the workflow](diagrams/00-software-factory-master.png) · [Run the dashboard](#try-the-dashboard) · [Browse all docs](docs/README.md)

<br>

![Status: pilot-ready](https://img.shields.io/badge/status-pilot--ready-5e6ad2?style=flat-square)
![Dashboard: local prototype](https://img.shields.io/badge/dashboard-local%20prototype-5e6ad2?style=flat-square)
![Data: synthetic](https://img.shields.io/badge/data-synthetic-64748b?style=flat-square)
![Approval: preview only](https://img.shields.io/badge/approval-preview%20only-c18b24?style=flat-square)
![Languages: English and Arabic](https://img.shields.io/badge/languages-English%20%7C%20Arabic-64748b?style=flat-square)

</div>

> [!IMPORTANT]
> **The dashboard is a local demo, not a connected service.** It uses sample project data. GitHub, Linear, T3 Code, and usage meters are not connected. Approve and reject buttons only show a preview; they do not send a decision, merge a pull request, or deploy software. The written guides describe a workflow that must be configured and checked for each real repository before it can run there.

## What Software Factory helps you do

Software Factory gives a team a clear route for planning, implementing, reviewing, and verifying one change at a time. It keeps the task, pull request, checks, and release linked so people can see what changed, why it changed, and whether it worked after release.

It brings together a few tools and roles:

- **T3 Code** is the workspace where the team and agents coordinate the work.
- **Claude** prepares the implementation plan and makes the code change on its feature branch.
- **Codex** checks that a task is ready, coordinates the handoffs, reviews the latest evidence, and follows release verification.
- **Linear** tracks the project plan and task status. **GitHub** tracks issues, branches, pull requests, and code checks.
- **The repository owner** controls access and makes product or risk decisions that need a person.

The tools do different jobs, but the task ID connects their records. This makes it easier to find the matching plan item, GitHub issue, branch, pull request, and release evidence.

## Dashboard preview

The dashboard puts the four project phases, task plan, and pull request review in one workspace. Select a phase to focus the task list, then open a review to see the current sample revision, check results, source previews, and decision controls together.

It supports English and Arabic, including a right-to-left layout. Provider availability and usage are labelled as sample or disconnected so the demo cannot be mistaken for live account data.

![Current Software Factory dashboard with project phases, task plan, usage sample, and pull request review panel](assets/dashboard-overview.png)

<p align="center"><sub>Fresh desktop capture · sample data · local prototype · no provider connections</sub></p>

## Try the dashboard

You can run the demo on your computer. It does not need GitHub or Linear credentials.

1. Install Node.js and npm if they are not already installed.
2. Open a terminal at the project folder.
3. Enter the dashboard folder and install the packages listed in its lockfile:

   ```bash
   cd apps/dashboard
   npm ci
   ```

4. Start the local development server:

   ```bash
   npm run dev
   ```

5. Open the local address shown by Vite in your browser. To create a production build locally, run `npm run build` from `apps/dashboard`.

The sample GitHub and Linear links open previews inside the prototype. They do not fetch real repository data. The approval panel also stays in preview mode.

## How a task moves through the factory

The workflow has four visible phases. Each phase answers a simple question: **What are we trying to do? What is changing? Is this change ready? Did it work after release?**

### 1. Plan and prepare — agree on the work

Write down the result you want in plain language. The plan adds the scope, important constraints, and the checks that will show the work is complete. Claude reviews the codebase and drafts the plan and small task files. Codex checks that the first task is understandable, has a clear next action, and is not waiting on an unresolved decision.

**Ready to move on when:** the repository, task, expected result, dependencies, and acceptance checks are clear.

### 2. Development loop — make and check one change

Codex links the ready task to the agreed Linear item and GitHub issue. Claude implements that task on one feature branch and opens or updates its draft pull request. The repository's normal checks run on the new commit. Codex reviews the current pull request revision against the task and its evidence.

If a check fails or review finds a problem, Claude updates the **same branch and pull request**. Checks and review evidence are collected again for the new commit. Keeping the work in one loop makes it easier to see which revision the results describe.

**Ready to move on when:** required checks pass and the current revision has review evidence, or the specific owner decision is recorded.

### 3. Approve by policy — decide who needs to act

The repository policy says which low-risk changes could qualify for an automated confirmation and which cases need a person. Codex records what it reviewed, which commit and policy version it used, the check results, and any unmet criteria.

Missing or stale evidence means **wait**. A failed check means **revise the pull request**. A risky or unclear product choice goes to the **repository owner**. Even when a change is eligible, an owner-controlled decision check must be installed and configured before it can publish a confirmation.

The decision check in this repository is written and unit-tested, but it is **not installed**. The current pilot path is report-only review followed by a human decision. Approval, merging, and deployment are separate controls.

**Ready to move on when:** the owner or a configured policy check has made the decision for the current revision, and merge and release permissions are set for the repository.

### 4. Ship and verify — check the released behavior

The repository's existing release pipeline performs the merge and deployment when its rules allow it. After deployment, the team checks the changed behavior on the intended target, such as a staging or production environment. The task is marked shipped only after the deployed revision and the verification result are recorded.

If the change does not behave as expected, stop the rollout and follow that project's recovery process. Record follow-up work separately so it can be tracked and reviewed.

**Done when:** the deployed version is known and the changed behavior has been checked on its target.

![End-to-end workflow from the request to verified shipping](diagrams/00-software-factory-master.png)

[Open the editable SVG](diagrams/00-software-factory-master.svg) · [Browse each workflow diagram](diagrams/README.md)

## What the review evidence tells you

Every review should refer to the **latest pull request revision**. A review result is only useful while it still describes that exact commit and the policy used for the decision. If code changes or policy changes, review the new revision again.

| Result | In plain language | Next action |
|---|---|---|
| **Waiting** | Some checks are still running, or the evidence is missing or out of date. | Wait for current evidence and review again. |
| **Changes requested** | A check failed or the task requirements are not met yet. | Claude revises the same pull request; run checks again. |
| **Owner review** | A product, security, or risk choice needs a person. | Give the repository owner the evidence and the specific choice to make. |
| **Eligible for confirmation** | The current change meets the policy's eligibility rules. | An installed, owner-controlled check may publish a confirmation. |

Codex can write the evidence record on a pull request, but it does not approve its own review or publish the decision. The repository owner controls the identity and permissions of any decision check. Read the [policy](docs/automation/POLICY.md), the [report-only gate](docs/automation/REPORT-ONLY-GATE.md), the [trust boundaries](docs/automation/AUTOMATION.md#trust-boundary-and-identities), and the [evidence template](docs/automation/PR-EVIDENCE-TEMPLATE.md) before configuring a pilot.

## Getting started with a real repository

Start small. The goal of the first pilot is to prove the handoffs and evidence are understandable before adding more tasks or automation.

1. **Choose one repository** and confirm who owns it and where releases go.
2. **Read the setup guide** and record which permissions and checks already exist.
3. **Choose one small change** with a clear result and low risk.
4. **Preview the handoff** to Linear and GitHub. Confirm that the task ID and links match.
5. **Open a draft pull request** and run the repository's usual checks.
6. **Use report-only review** so the owner can inspect the evidence without automatic confirmation.
7. **Verify the release separately** if the repository has an authorized target.

Only after the owner has checked the integrations, permissions, and evidence should the team consider enabling a decision check. Never use the local dashboard preview as proof that a provider connection or live approval is configured.

## Pick the right guide

| Your situation | Start here |
|---|---|
| You are setting up a new product repository | [Create a factory for a new repository](docs/start/SETUP.md#2a-start-a-new-project) |
| The repository already has code and CI | [Adopt an existing repository](docs/start/SETUP.md#2b-adopt-an-existing-project) |
| You want to try a first task in T3 Code | [Copy the prompts](docs/start/PROMPTS.md) |
| You need to understand agent responsibilities | [Read the Claude and Codex agent kit](docs/start/AGENT-KIT.md) |
| You are connecting Linear planning to GitHub work | [Read the handoff guide](docs/automation/LINEAR-HANDOFF.md) |
| You are preparing a PR review process | [Use report-only review](docs/automation/REPORT-ONLY-GATE.md) |
| You want the full document index | [Open the documentation map](docs/README.md) |

## What's in this repository

```text
apps/dashboard/    Local React/Vite demo; sample data only
assets/            README artwork, icons, and fresh dashboard screenshot
diagrams/          Master workflow and focused SVG diagrams
docs/design/       Product goals, workflow, dashboard scope, and plan
docs/start/        Setup instructions, agent kit, and prompts
docs/automation/   Policy, PR evidence, report-only gate, and check template
docs/pilot/        Repository inventory, tasks, and acceptance evidence
.agents/skills/    Shared Software Factory skill instructions
.claude/           Claude entry points and agents
.codex/agents/     Codex coordinator, reconciler, and reviewer
scripts/           Local kit consistency check
```

The [documentation map](docs/README.md) explains each group. The [diagrams index](diagrams/README.md) describes the workflow pictures, and the [dashboard README](apps/dashboard/README.md) documents the local prototype in more detail.

## What a successful pilot looks like

A successful first run leaves a trail another teammate can follow: one ready task, one linked execution issue, one reviewed pull request, and one evidence record for the commit that was reviewed. If a release target is authorized, the trail also includes which version was deployed and what was checked afterward.

The purpose is clarity and traceability. Start with the [pilot plan](docs/design/PLAN.md), keep decisions with the repository owner, and add automation only when the team can explain what it checks and which permissions it needs.
