# Software Factory Guide

This is the one index for the docs. Start with the [project README](../../README.md) for the short explanation.

## Read in order

1. [Overview](01-overview.md) — what Software Factory is, what is real vs. proposed, and the core rules.
2. [Roles and workflow](02-roles-and-workflow.md) — who does what, the phase flow, and the handoff records.
3. [Commands and skills](03-commands-and-skills.md) — the one `/factory` command, the skills and the agents.
4. [Dashboard](04-dashboard.md) — the local dashboard prototype, what it shows, and how to run it.
5. [Set up a new project](05-setup-new-project.md) — copy the kit, fill policy, connect tools, and run the first task.
6. [Sample project: Release Notes Page](06-sample-project.md) — a small end-to-end project to practice with.
7. [Automation, policy, and evidence](07-automation-policy-and-evidence.md) — policy, decision check, PR evidence, and proof.
8. [File naming and folder conventions](08-file-naming-and-folders.md) — where files go and how to name them.
9. [GitHub Apps: set up the factory's bots](09-github-apps.md) — create the developer, reviewer and decision Apps, keep their keys out of git, and check their setup.

## Where things are

| Folder | What is in it |
|---|---|
| [Start](../start/SETUP.md) | Setup, [prompts](../start/PROMPTS.md), [agent kit](../start/AGENT-KIT.md), [response standard](../start/RESPONSE-STANDARD.md) |
| [Design](../design/SPEC.md) | Product spec, [workflow](../design/WORKFLOW.md), [background loop](../design/BACKGROUND-LOOP-SPEC.md) and its [plan and progress](../design/BACKGROUND-LOOP-PLAN.md), [dashboard spec](../design/DASHBOARD-SPEC.md) |
| [Automation](../automation/AUTOMATION.md) | [Policy](../automation/POLICY.md), [decision check](../automation/action/README.md), [wiring guide](../automation/WIRING-GUIDE.md), [PR evidence template](../automation/PR-EVIDENCE-TEMPLATE.md) |
| [Pilot](../pilot/tasks/README.md) | [Tasks](../pilot/tasks/README.md), [acceptance matrix](../pilot/ACCEPTANCE-MATRIX.md) (pilot inventory/reports stay repo-local) |
| Reports (`docs/report/`, repo-local) | Historical records (not exported) |
| [Dashboard app](../../apps/dashboard/README.md) | Local React preview with synthetic data |
| [Diagrams](../../diagrams/README.md) | Master diagram and focused views |

The documents describe the intended workflow. Configure live integrations and permissions per repository.

New docs go in one of these folders, never loose in `docs/`.
