---
name: factory-onboard
description: Prepare one repository for a Software Factory pilot and complete the Pilot Ready gate before any task is published.
---

**Owner:** Codex `factory_coordinator`, with the repository owner approving every change. Added because the pilot tasks and the 6 December audit require a completed readiness record (SF-001, audit P0 "Required pilot inputs remain open") and no skill owned it.

## When to use

Before the first task in a repository: when SF-001 starts, when a new repository joins the factory, or when the Pilot Ready gate has a blank or stale field.

## Inputs

- The candidate repository from the [pilot inventory](../../../docs/pilot/PILOT-INVENTORY.md) and the owner's choice.
- Read access to the repository's settings that the connector exposes: branch rules, required checks, code owners, workflows and releases.
- The Linear workspace, team and project.

## Steps

1. Read the repository's instructions, branch rules, required checks and their apps, code owners, release workflows and current CI failures. Record facts with links. Mark anything the connector cannot read as unverified, never as absent.
2. Run a read-only connectivity check from both the Claude and the Codex thread: each reads the repository and the Linear project. Record the result per thread.
3. Draft `.factory/policy.yaml` from [the template](../../../docs/automation/factory.policy.yaml) with `mode: report-only`. Leave a field blank and list it when only the owner can decide it. Hand the draft to the owner as a PR; it is an escalation path.
4. Run the read-only status check with `-Json`: `.\.agents\skills\factory-bot-auth\scripts\Get-FactorySetupStatus.ps1 -Repo <owner>/<repo> -Json`. Each row has `item`, `state`, `done`, `next` and `link`. Map the rows to the gate fields:

   | Gate field | Status rows it comes from |
   | --- | --- |
   | Decision App and its key location | `decision App (...)`, `Decision private key (secret)` |
   | Decision environment and client ID | `Actions environment factory-decision`, `Decision client ID (variable)` |
   | Policy identities and mode | `Policy file`, `reviewer App`, `decision App`, `developer App` |
   | Reviewer identity (needed before any review) | `reviewer App`, `reviewer key`, `reviewer login script` |
   | Actions allowed for the decision workflow | `Actions enabled` |

   Every row with `done: false` is an owner step, and its `link` opens the page. Do the setup itself with [factory-setup](../factory-setup/SKILL.md), which creates the Apps with one click and stores their keys, or ask the owner to run `/factory setup`. The gate can pass with the reviewer identity still open only if the pilot has no review yet, and the gate says so in its evidence. The one-time setup guide is [the gate guide](../../../docs/automation/REPORT-ONLY-GATE.md#1-one-time-setup-in-the-target-repository).
5. Fill the [Pilot Ready gate](../../../docs/pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate) with each field's value, state (documented, configured or observed) and evidence link.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

The completed Pilot Ready table, the policy draft PR link, the owner's setup list, and the first decision the owner must make.

## Must not change

- Repository settings, branch rules, secrets, Apps or environments: the owner changes these.
- Existing repository rules, code owner requirements or client data rules. The factory adds to them and never replaces them.
- Linear or GitHub records for tasks: publishing waits until the gate passes.
