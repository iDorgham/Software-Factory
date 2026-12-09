# Software Factory audit and review

**Date:** 6 December 2026  
**Scope:** Current local documentation, pilot readiness materials, decision-check code and tests, agent instructions, and docs maintenance checks. This is a read-only review; no project files were changed as part of the audit itself.

## Executive assessment

Software Factory is a careful operating guide and agent kit, but an end-to-end pilot has not been demonstrated. Its strongest design choices are explicit role boundaries, task traceability, revision-specific evidence, separate approval/merge/deployment decisions, and a definition of shipped that requires checking behavior on the intended target.

The next useful step is to complete the Pilot Ready record for one repository and run the documented report-only pilot. Broader automation should wait until that path is observed working.

## Fix first

### 1. Repair the kit check

`node scripts/check-kit.mjs` reports a stale phrase in `.claude/retired-skills/factory-review/SKILL.md`. Review the other retired entry points for consistent deprecation wording, then require the check to pass before treating it as a maintenance guard.

### 2. Complete SF-001 with a real pilot choice

The Pilot Ready table is blank, and the repository inventory is a December 5 snapshot. Choose one repository, branch, task, Linear project, identities, checks, and verification target. Record current evidence in the [Pilot Ready gate](../pilot/ACCEPTANCE-MATRIX.md#pilot-ready-gate). Until that is done, “ready for a pilot” means the kit is ready to prepare one.

### 3. Remove the destructive handoff acceptance step

LH-3 asks the operator to delete and recreate a Linear item. That conflicts with the workspace rule to confirm before deletion. Replace it with a safe fixture or non-destructive missing-link recovery scenario.

### 4. Separate offline tests from target-repository evidence

The 19 decision-rule tests pass, but the acceptance matrix also describes workflow installation and GitHub behavior that offline tests cannot prove. Label those as target-repository checks and record actual run evidence before claiming they pass.

## Improve next

- **Align readiness wording.** State consistently that the documentation is prepared while integrations and the end-to-end pilot remain unobserved.
- **Define Linear status transitions.** Linear is the execution status source of truth, but the workflow does not map stages to statuses. This gap is already listed in the acceptance matrix.
- **Add a pilot scorecard.** Define start and end events; capture time to ready, review rounds, owner interventions, recovery work, and release verification. The matrix already notes that no baseline or success threshold exists.
- **Clarify tool prerequisites.** The acceptance matrix mixes GitHub CLI commands, `grep`, and a decision check requiring `yq`. Specify supported runner and tool versions and use consistent command examples.
- **Refresh the candidate inventory.** Findings and access checks are historical, so verify them again before selecting a target.

## Add later

- A small, completed, sanitized reference configuration for one pilot.
- A release verification and recovery runbook with a named verifier, timeout, evidence requirements, and closure rules.
- Runtime capability checks proving that the reviewer can post evidence but cannot change code, publish checks, approve, merge, or deploy.
- Concurrency and native-sync acceptance cases if those routes are enabled.

## Verification performed

- `node --test docs/automation/action/decision-core.test.mjs`: **19 passed, 0 failed**.
- `node scripts/check-kit.mjs`: **failed**, one stale phrase in the retired review entry point.
- Git status could not be read because Windows Git reported a dubious-ownership guard at the parent directory. No Git configuration was changed.
- External integrations, permissions, workflow installation, and the pilot inventory were not verified.

No files were edited during the audit. This report records recommendations; it does not claim that external pilot configuration or automation exists.
