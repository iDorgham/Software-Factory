---
description: "Check intent: local self-check (tests, kit, critique, security) without posting official review."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Check: [tests, kit, critique or security] on [branch, diff or files] in [repository].

- **Owner:** this thread. A thread checking its own work is doing a self-check.
- **Writes:** nothing; edit no files and install nothing.
- **Action:** Run only the repository's existing checks ("kit" means `node scripts/check-kit.mjs`) and report exact commands, results and what you skipped. This is not official review: post no evidence record, PR comment or `/factory` command.
- **Hand off:** fixes to build or plan; official review to the Codex `factory_reviewer` with factory-review.

User request: $ARGUMENTS