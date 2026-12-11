---
name: factory-docs
description: Check if README.md, docs/, or AGENT-KIT.md need updates after a feature or PR merge and draft concise doc updates.
---

# factory-docs

**Owner:** `factory_docs` (Claude / T3 Code)

## When to use
- After a feature is implemented (`/factory build`), before or after a PR merges, or during `/factory check`.

## Inputs
- Changed files or merged PR diff, `README.md`, `docs/README.md`, and `docs/start/AGENT-KIT.md`.

## Steps
1. **Drift Check**: Compare recent code/kit changes against `README.md`, `docs/start/AGENT-KIT.md`, and relevant `docs/` pages.
2. **Draft Updates**: Propose minimal, accurate updates keeping existing comments and structure intact.
3. **Verify**: Run `node scripts/check-kit.mjs` to ensure all links and anchors remain valid.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.
- List of docs that need updating (or confirmation that docs are up to date).
- Drafted doc diff or ready-to-apply edits.
- **Agent Attribution**.

## Must not change
- Unrelated documentation, existing comments, or merged task front matter.
