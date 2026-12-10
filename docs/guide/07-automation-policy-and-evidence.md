# 7. Automation, policy, and evidence

This section explains how the factory handles policy, review evidence, and (optionally) decision automation.

## Policy file

- Template: [`docs/automation/factory.policy.yaml`](../automation/factory.policy.yaml)
- Real policy (when used): [`.factory/policy.yaml`](../../.factory/policy.yaml)

Key fields to set:

| Field | What it means |
|---|---|
| `mode` | `report-only` (default/safe) or `publish` (only after proven clean run) |
| `repository.*` | Repo name, base branch, task prefix, tasks path |
| `publishing.*` | Linear team/project, publish route |
| `identities.*` | Owner, developer, reviewer, decision publisher identities |
| `required_checks[]` | Exact PR check names and publishing apps |
| `protected_paths` / `allowed_paths` | What can be auto-eligible vs owner-only |

## Review evidence

Use the PR evidence template: [`docs/automation/PR-EVIDENCE-TEMPLATE.md`](../automation/PR-EVIDENCE-TEMPLATE.md).

Evidence must include:
- PR URL and **current head SHA**
- policy version/revision
- check results (name/app/status)
- acceptance criteria results
- blockers / owner-decision items
- final assessment (Waiting / Changes requested / Owner review / Eligible for confirmation)

A new commit invalidates previous evidence.

## Decision check (report-only by default)

- Workflow/template: [`docs/automation/action/`](../automation/action/)
- Installed workflow copy: [`.github/workflows/factory-decision.yml`](../../.github/workflows/factory-decision.yml)
- Installed scripts: [`.github/factory/decision.mjs`](../../.github/factory/decision.mjs) and [`.github/factory/decision-core.mjs`](../../.github/factory/decision-core.mjs)

The decision check is designed to fail closed. Missing policy, identity mismatch, missing checks, or stale SHA means no confirmation.

## "Automatic" proof checklist

Only claim automation works after capturing:

- [ ] Real `.factory/policy.yaml` values (no TODO placeholders)
- [ ] Decision workflow run URL + `factory/decision` check-run URL on PR head SHA
- [ ] Linear item URL + GitHub issue URL + cross-links
- [ ] Publish rerun shows reuse/no duplicate
- [ ] Reviewer evidence comment URL matches head SHA + policy version
- [ ] `factory-sync` confirms records match reality
- [ ] `node scripts/check-kit.mjs` passes

## Safety boundaries

- Report-only never auto-confirms/merges/deploys.
- Owner-only: `/factory approve|reject` and final merge/deploy decisions.
- Reviewer posts evidence only (no approve/merge/check publish).
- Coordinator publish/write actions require explicit authorization.
- Keep secrets in GitHub Actions secrets/vars, never in repo files.

## Related docs

- [Automation guide](../automation/AUTOMATION.md)
- [Policy](../automation/POLICY.md)
- [Report-only gate](../automation/REPORT-ONLY-GATE.md)
- [Linear handoff](../automation/LINEAR-HANDOFF.md)
- [TODO setup guide](../automation/TODO-SETUP-GUIDE.md)
- [Wiring guide](../automation/WIRING-GUIDE.md)
