# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the Software Factory owner, who needs to see what is ready to build, what needs attention or a decision, and what has shipped and been verified.

## Product Purpose

Software Factory coordinates software work from a clear request through specification, planning, implementation, review, release, and verification. Success means the owner can follow the work and its evidence across those stages, with routine eligible changes progressing under configured repository policy and significant, risky, or inconclusive cases going to the owner.

## Positioning

Software Factory uses a spec-driven chain of versioned plans and tasks, canonical task IDs, and linked Linear and GitHub records to keep scope, implementation, review evidence, and release verification connected across the workflow.

## Operating Context

The owner works in T3 Code with Claude and Codex. Claude prepares specifications and plans, implements changes in an isolated worktree, and revises the same pull request after findings. Codex checks readiness, coordinates Linear and GitHub handoffs, reviews the current pull request revision against criteria and evidence, and follows release verification. Linear holds planning and coordination; GitHub and CI hold execution, pull requests, checks, and merge records; the project's release system records actual release outcomes.

The initial pilot is one project, one GitHub repository, one Linear team and project, one eligible task, and one authorized verification target. Studio is the selected pilot project; its current access, task scope, and verification target still need to be checked.

The dashboard in `apps/dashboard` is a local React/Vite prototype with synthetic data. It does not connect to Linear, GitHub, T3 Code, or provider usage sources, and its approval controls are preview-only.

## Capabilities and Constraints

The workflow defines four phases: Plan and prepare, Development loop, Approve by policy, and Ship and verify. Plans and task files are versioned in Git. Linear tracks the plan, backlog, status, and links. GitHub tracks execution issues, branches, pull requests, CI checks, and merge state. The release system and recorded behavior checks are the source of truth for shipping.

The repository owner resolves significant product choices and exceptions and controls repository and release permissions. Approvals are owner-controlled; merge and deployment remain separate actions. Describe automation as proposed until its integrations, permissions, and behavior have been configured and observed. Automatic confirmation applies only when repository policy and current evidence qualify the change; new commits or policy changes require reassessment. The dashboard itself has no live approval action.

The first pilot is limited to one project and repository. Multi-organization support, dashboard editing of plans or code, and automatic merge or deployment are outside the initial scope. Live integrations require a separate review of identity, access, permissions, hosting, and audit needs. Keep provider credentials out of browser code, logs, and repository files. The current pilot repository, Linear team/project, allowed merge/deploy actions, and policy details remain open until verified and configured.

## Evidence on Hand

The repository contains the product spec, workflow, dashboard requirements and decisions, read-model design, automation and policy guides, pilot tasks, evidence matrix, and a local dashboard prototype. Dashboard content and provider states are synthetic or unavailable; do not present them as live records or measurements. No real customer proof, testimonials, or production integration evidence is established by the prototype.

## Product Principles

- Keep each handoff tied to versioned scope, a canonical task ID, and source records.
- Base readiness, review, approval, and release claims on current evidence from their authoritative systems.
- Route risky, ambiguous, or inconclusive decisions to the repository owner.
- Keep approval, merge, deployment, and release verification as distinct steps.
- Make unavailable integrations and synthetic prototype data explicit.

## Accessibility & Inclusion

The dashboard is intended to support English and Egyptian Arabic, including right-to-left layout for Arabic. Its supported flows should remain usable with keyboard focus and reduced-motion preferences.
