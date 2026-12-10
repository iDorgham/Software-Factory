---
description: "Setup intent: guide and automate GitHub/Linear/T3/policy/decision TODO setup for this repo."
---

Use this intent recipe. **Command Misuse Guard:** if repo target, owner identity, or write scope is unclear, notify the user and ask a **Yes / No** question before any write.

Read and follow [the shared factory-setup skill](../../.agents/skills/factory-setup/SKILL.md). Resolve references in that skill relative to its own directory. Keep owner control and report-only-first boundaries in force.

Setup: [new repo or existing repo] for [project/repo]. Owner: [GitHub login]. Linear: [team/project]. Mode: [report-only by default].

- **Owner of session:** setup facilitator (Claude or Codex) for read-only inspection and local TODO/file prep. **Onboarding/policy publish/Linear-GitHub record writes remain Codex-owned** (actory_coordinator / actory-onboard / actory-publish).
- **Automate when possible:** use `gh` CLI / local scripts / connected MCP tools for safe, confirmed actions (inspect repo, set vars, create rules/workflows files, run checks). Do not ask the user to do steps the tool can safely do now.
- **Needs explicit owner confirmation before any write:** editing local policy/workflow files, setting GitHub Actions vars/secrets, creating/updating branch protection/rulesets, or creating repos. Hand off Linear/GitHub publishing/onboarding writes to Codex.
- **Manual only when required:** secrets values, GitHub App private key creation/install approval, Linear workspace auth/selection when MCP not connected, and owner product decisions.
- **Never:** paste secrets into chat/files; enable publish/auto-merge/deploy without explicit owner confirmation; claim automation works without evidence URLs/IDs/SHAs.
- **Output:** TODO table (done/auto/manual), files changed, commands run, handoffs to Codex/owner, and proof checklist.

User request: $ARGUMENTS
