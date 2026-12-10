---
description: "Sync intent: find drift between files/records (records, docs) and route repairs."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Sync: [records or docs] for [task ID or area] in [repository]. Linear project: [link].

- **Owner:** this thread reports drift between files; missing, duplicated or conflicting Linear and GitHub records go to the Codex `factory_reconciler` with factory-reconcile.
- **Writes:** nothing.
- **Action:** Say what disagrees, link both sides and mark anything you could not read.
- **Hand off:** record repairs to the coordinator to preview; a needed doc fix to planning as a task.

User request: $ARGUMENTS