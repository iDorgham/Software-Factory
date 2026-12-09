---
description: "Status intent: report where things stand (summary, blockers, checks, explain, options) with linked evidence."
---

Use this intent recipe. If the request could mean two intents, ask which one before any write.

Status: [summary, blockers, checks, explain or options] for [task ID or project] in [repository]. Linear project: [link].

- **Owner:** the Codex `factory_coordinator` with factory-coordinate; any other thread may answer read-only from the linked records.
- **Writes:** nothing.
- **Action:** Link each source and name the revision. Say what is done, what is blocked and what you could not read or verify, with no percentages.
- **Hand off:** one next action and its owner.

User request: $ARGUMENTS