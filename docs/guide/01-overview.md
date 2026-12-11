# 1. Overview

## What Software Factory is

Software Factory is a workflow kit for moving a software change from a clear request to verified delivery:

**Specify -> Plan -> Build -> Review -> Ship -> Verify**

It coordinates work across T3 Code, Claude, Codex, Linear, GitHub, and the repository's existing CI/release process. The kit in this repository contains the instructions, skills, agents, commands, templates, scripts, and a local dashboard prototype.

## The goal

**You think and plan your software. The factory does most of the work in the background and stops only for serious checkups**, such as an unclear product decision, anything touching security, payments or data, or a release to real users.

The design is the [background loop](../design/BACKGROUND-LOOP-SPEC.md). It is planned, not running yet.

## What is real in this repository

| Area | Status |
|---|---|
| Docs, diagrams, skills, agents, commands, scripts | Present in this repo |
| Dashboard (`apps/dashboard`) | Local prototype with synthetic data |
| Decision check (`docs/automation/action/`) | Unit-tested and installed here in report-only mode. A manual run published a check on 11 December 2026; automatic runs are blocked until a GitHub Actions policy allows them |
| Background loop | Designed, not built |
| Installed workflow copies (`.github/workflows/`, `.github/factory/`) | Present as wiring files; real GitHub App/vars/secrets/branch rules still required |
| "Automatic" Linear publishing / decision automation | Only real after live MCP/identity/app setup and one clean end-to-end run with captured evidence |

> Keep "report-only" first. Do not claim automation is active until you have a captured evidence bundle (URLs, SHAs, check runs, and record links).

## Core rules

- **Spec-driven development (SDD).** Agree on outcome and acceptance criteria, then plan, split, implement, and verify.
- **One task, one branch, one PR.** Claude implements on a feature branch and revises the same PR after findings.
- **Evidence over claims.** Readiness, review, approval, and release claims come from current records (task file, PR, checks, evidence comment, release record).
- **Owner control.** The repository owner keeps product/risk decisions, merge/deploy authorization, and `/factory approve|reject`.
- **Fail closed.** Missing identity/policy/evidence means no confirmation.
- **No secrets in repo files.** Keep keys/tokens in GitHub secrets/variables or local secure config.

## Sources of truth

| Record | Source of truth |
|---|---|
| Plan and task scope | Versioned task/spec files in Git |
| Planning/status tracking | Linear (when connected) |
| Execution, PRs, checks, merge state | GitHub / CI |
| Release / shipped behavior | Release system and recorded behavior check |
| Dashboard view | Read-only projection; never a competing source of truth |

## Where to go next

- [Roles and workflow](02-roles-and-workflow.md)
- [Commands and skills](03-commands-and-skills.md)
- [Set up a new project](05-setup-new-project.md)
- [Sample project](06-sample-project.md)
