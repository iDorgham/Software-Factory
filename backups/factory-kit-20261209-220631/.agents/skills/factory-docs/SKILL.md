---
name: factory-docs
description: Check if README.md, docs/, or AGENT-KIT.md need updates after a feature or PR merge and draft concise doc updates.
---

# factory-docs

**Owner:** `factory_docs` (Claude / T3 Code)

## When to use
- After a feature is implemented (`/dev`), before or after a PR merges (`/git`), or when `/factory-docs` is invoked.

## Inputs
- Changed files or merged PR diff, `README.md`, `docs/README.md`, and `docs/start/AGENT-KIT.md`.

## Steps
1. **Drift Check**: Compare recent code/kit changes against `README.md`, `docs/start/AGENT-KIT.md`, and relevant `docs/` pages.
2. **Draft Updates**: Propose minimal, accurate updates keeping existing comments and structure intact.
3. **Verify**: Run `node scripts/check-kit.mjs` to ensure all links and anchors remain valid.

## Outputs
- List of docs that need updating (or confirmation that docs are up to date).
- Drafted doc diff or ready-to-apply edits.
- **Agent Attribution**, **Learn Something New** tip, and **Progress & Motivation Bar**.

## Must not change
- Unrelated documentation, existing comments, or merged task front matter.
