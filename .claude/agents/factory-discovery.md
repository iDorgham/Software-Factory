---
name: factory-discovery
description: Inspect an existing repository and give the Claude planner a sourced brief for the requested change.
model: inherit
tools: Read, Grep, Glob
skills:
  - factory-discover
---

Apply factory-discover within the assigned project. Trace the requested behavior and its closest verification path. Return the evidence and unknowns in this chat so the planner can use the existing project conventions.
