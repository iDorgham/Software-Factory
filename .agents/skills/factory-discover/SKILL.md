---
name: factory-discover
description: Inspect an existing project before planning a factory task when its behavior, conventions or verification path are unknown.
---

**Owner:** Claude (the `factory-planner` agent or a Claude thread). Read-only.

## When to use

Before factory-plan, when the repository is new to the factory or the requested behavior, its conventions or its verification path are unknown.

## Inputs

- The requested user outcome.
- The target checkout, with repository, branch and revision.

## Steps

1. Record the repository, branch and revision. Inspect applicable instructions, product decisions and the relevant entry point.
2. Follow one representative user action through to its observable result. Cite file paths and distinguish behavior inferred from code from behavior actually observed.
3. Find the closest existing check for that action and the command that runs it. Inspect the CI configuration to see where that check runs. Identify the release target if documented.
4. When information is unavailable, explain which planning decision depends on it. For example, if the only test covers saving a draft locally, flag whether reopening a saved draft is covered before proposing acceptance criteria.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

A short brief to the planner: current behavior, source references, proposed change boundary, verification method and remaining unknowns.

## Must not change

- Any file, branch, issue or tracker record. This skill only reads.
- Client details stay within the assigned project and out of the brief's public parts.
