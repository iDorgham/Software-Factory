---
description: "Git intent: repository actions (status, diff, log, branch, commit, push, merge, release) with security checks and post-merge next task."
---

Use this intent recipe. **Command Misuse Guard:** if the request could mean two intents or crosses an owner boundary, notify the user and ask a **Yes / No** question before any write.

Git: [status, diff, log, branch, commit, push, merge or release] in [repository], target [branch or PR]. Authorized: [exact actions].

- **Owner:** any thread for status, diff and log; Claude (`factory-developer`) with `factory-develop` for branch, commit and push; Codex (`factory_coordinator`) with `factory-ship` for merge and release.
- **Pre-Push & Repo Health:** Call `factory-security` (secret/API-key scan + `node scripts/check-kit.mjs`) and `factory-docs` (doc drift check) before pushing or merging.
- **Post-Merge Loop:** After any merge, automatically check the next ready task (via `factory-coordinate` / Linear / task files) and trigger `factory-sync`.
- **Required Response Footer:**
  1. `**Agent:** <agent-name>`
  2. **Repo Health & Security Suggestions** (docs updates, branch protection, exposed API keys/secrets)
  3. **Post-Merge Next Task & Prompt** (when merging, in a single copyable code block)
  4. **Learn Something New** (1–2 sentence practical tip)
  5. **Progress & Motivation** (`[██████░░░░] XX%` + short encouraging note)

User request: $ARGUMENTS
