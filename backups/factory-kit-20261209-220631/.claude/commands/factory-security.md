---
description: "Security intent: audit exposed API keys/secrets, branch protection, GitHub Actions permissions, and repo settings."
---

Use this intent recipe. **Command Misuse Guard:** if the user asks to modify repo settings or secrets directly, notify them and ask a **Yes / No** question before any write.

Read and follow [the shared factory-security skill](../../.agents/skills/factory-security/SKILL.md).

- **Owner:** `factory-security` (read-only auditor).
- **Required Response Footer:** `**Agent:** factory-security`, **Learn Something New**, and **Progress & Motivation**.

User request: $ARGUMENTS
