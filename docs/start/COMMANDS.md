# Software Factory Command Cheat Sheet

A plain-language guide to every `/factory-*` command, who owns it, and when to use it.

| Command | Plain-Language Purpose | Owner | When to Use |
|---|---|---|---|
| `/factory-meeting` | Plain-language brainstorming & discovery (batches all questions locally to save tokens) | `factory-facilitator` | Starting a new idea or aligning non-technical & technical folks |
| `/factory-plan` | Creates spec, design, task files + **App Idea & Functionality Improvements** | `factory-planner` | Turning an aligned idea into ready tasks |
| `/factory-dev` / `/factory-build` | Implements a ready task + returns **Suggestions & Next Task Prompt** | `factory-developer` | Building or fixing a ready task on its branch |
| `/factory-git` | Git actions + **Repo Health & Security Suggestions** + **Post-Merge Next Task** | Claude (push) / Codex (merge) | Committing, pushing, or merging with safety checks |
| `/factory-security` | Scans for exposed API keys/secrets, branch protection & Actions permissions | `factory-security` | Before pushing, merging, or onboarding a repo |
| `/factory-docs` | Checks if `README.md` or `docs/` need updates after a feature or merge | `factory-docs` | Keeping documentation in sync with code |
| `/factory-review` | Routes a PR revision to `factory_reviewer` for an evidence record | Codex `factory_reviewer` | Reviewing a PR before owner approval |
| `/factory-ship` | Tracks authorized merge & release + triggers `factory-sync` & next task | Codex `factory_coordinator` | Merging an approved PR and verifying release |
| `/factory-status` | Reports current stage, linked records, and next action | Codex `factory_coordinator` | Checking where a task or PR stands |
| `/factory-sync` | Reports drift between Linear, GitHub issues, and local task files (read-only) | This thread; record repairs go to Codex `factory_reconciler` | After merges or when records drift |
| `/factory-check` | Local self-check (tests, kit, critique, security); not official review | This thread (self-check) | Validating links, skills, and tests before handing off to `factory_reviewer` |
| `/factory-premerge` | Read-only pre-merge gate returning BLOCK, WARN, or READY_FOR_MANUAL_MERGE for a head SHA | `factory-premerge` | Before a human decides whether to merge a PR |
| `/factory-help` | Explains roles, workflow, and permissions from repo docs | Any thread | Learning how the factory works |
