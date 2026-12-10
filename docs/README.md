# Documentation

Start with the [project README](../README.md) for the short explanation and diagrams.

| Folder | What to read |
|---|---|
| [Start](start/SETUP.md) | Set up the factory for a new or existing project. Use the [prompts](start/PROMPTS.md) and [agent kit](start/AGENT-KIT.md). |
| [New project guide](NEW-PROJECT-GUIDE.md) | Step-by-step: create a new project folder, copy the kit, start planning, and run with one or many accounts. |
| [Required TODO setup guide](TODO-SETUP-GUIDE.md) | One full guide for every TODO/placeholder (Linear team/project, GitHub App, check names, secrets/vars) with where to find/create them. |
| [Design](design/SPEC.md) | Product goal and acceptance criteria, [web dashboard spec](design/DASHBOARD-SPEC.md), [decisions](design/DASHBOARD-DECISIONS.md), [read-model design](design/DASHBOARD-READ-MODEL.md), [workflow-diagram style concept](design/dashboard-concept-v2.png), [workflow](design/WORKFLOW.md), [implementation plan](design/PLAN.md), and the partly implemented [workspace kit plan](design/WORKSPACE-KIT-PLAN.md). |
| [Automation](automation/AUTOMATION.md) | PR evidence, approval rules and trust boundary, [repository policy and eligible changes](automation/POLICY.md) with its [template](automation/factory.policy.yaml), [report-only review and human decision gate](automation/REPORT-ONLY-GATE.md), the [decision check Action](automation/action/README.md), [Linear handoff](automation/LINEAR-HANDOFF.md), and [evidence template](automation/PR-EVIDENCE-TEMPLATE.md). |
| [Pilot](pilot/PILOT-INVENTORY.md) | Current repository findings, the [three pilot tasks](pilot/tasks/README.md), and the [acceptance and evidence matrix](pilot/ACCEPTANCE-MATRIX.md) with the Pilot Ready gate. |
| [Dashboard tasks](tasks/README.md) | Dashboard SDD task sequence, including T3 Code MCP and agent usage; canonical task files remain under `pilot/tasks/`. |
| [Dashboard prototype](../apps/dashboard/README.md) | Local React/Vite preview. Uses synthetic data and does not connect to Linear, GitHub, or T3 Code MCP. |
| [Diagrams](../diagrams/README.md) | The master diagram and focused views of each stage. |
| [Reports](report/ENHANCEMENTS-REPORT.md) | The [5 December audit](report/Software%20Factory%20audit.md), the [6 December audit](report/software-factory-audit-2026-12-06.md), the [6 December review](report/software-factory-review-2026-12-06.md), the [5 December remediation record](report/ENHANCEMENTS-REPORT.md), the [6 December enhancement pass](report/ENHANCEMENTS-2026-12-06.md), and the [8 December workspace kit trial](report/WORKSPACE-KIT-TRIAL-2026-12-08.md). These are historical. Check the current files above for the live design. |

The documents describe the intended workflow. Configure live integrations and permissions per pilot repository.
