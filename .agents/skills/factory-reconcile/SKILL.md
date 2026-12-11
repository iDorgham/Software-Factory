---
name: factory-reconcile
description: Diagnose missing, duplicated or inconsistent Linear and GitHub records after an interrupted factory handoff.
---

**Owner:** Codex `factory_reconciler`. Read-only.

## When to use

A handoff was interrupted, a write's outcome is unknown, the retry budget ran out, or searches return duplicates or conflicting links.

## Inputs

- The versioned Git task ID, intended repository, Linear project and configured publishing route.
- What the coordinator last attempted, if known.

## Steps

1. Use the Linear MCP plugin and GitHub tools in read-only mode. Search open and closed GitHub issues by the canonical task marker and Linear items by the exact task prefix.
2. Check the cross-links and any native sync mapping. Distinguish an empty search from denied access or an incomplete result.
3. Classify the observation:

| Observation | Handoff to the coordinator |
|---|---|
| One verified record on each side, links agree | Return both URLs and the next workflow stage. |
| One verified record on each side, link missing | Identify the missing link and propose repairing that field through the authorized publisher. |
| A record exists on only one side | Under native sync, inspect mapping and delivery status. Under controlled publishing, preview the missing operation after confirming the search completed. |
| Multiple matches, mismatched project or closed issue | Return the candidate URLs, observed conflict and the decision needed before reuse. |
| Connector unavailable | Identify what could be verified and which lookup to resume. |

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.

The task ID, route, observed records with URLs, the proposed next action and its owner.

## Must not change

Anything. All writes stay with the configured publisher. See the [handoff recipe](../../../docs/automation/LINEAR-HANDOFF.md).
