---
name: factory-premerge
description: Run a read-only pre-merge gate (solo or multi-agent) that decides if a PR needs human checkup or is ready for manual merge, with fresh UI screenshot evidence when required.
---

# factory-premerge

**Owner:** `factory-premerge` (main aggregator, read-only). It may call subagents `factory-verify`, `factory-security`, and `factory-docs` for their owned checks.

## When to use
- Before merging any PR (final gate).
- After the first push to a PR (early/advance warning).
- When asked "can I merge this?" or "does this need my checkup?".

## Inputs
- Task ID + task file (scope/acceptance criteria).
- PR URL/number, base branch, current head SHA, changed files, CI/check status.
- Authorization scope (read-only by default; capture/push evidence only if explicitly authorized).
- Local/preview run command for UI capture (if UI changed).

## Subagent decision owners (split the decision)
- `factory-verify`: technical checks (kit/tests/build) and optional UI capture run -> **PASS / FAIL / SKIPPED** (with exact commands).
- `factory-security`: secrets/risky paths/unsafe changes -> **PASS / WARN / BLOCK**.
- `factory-docs`: docs/kit drift -> **PASS / WARN**.
- `factory-premerge`: scope match + evidence completeness + screenshot freshness rule -> **PASS / WARN / BLOCK**.

## Steps
1. **Bind to current revision**: record task ID, PR, base, head SHA, changed files, and check results for that SHA. If SHA changes, previous premerge result is stale.
2. **Classify risk/scope**: compare changed files to task scope and policy escalation paths. Detect UI changes (`apps/dashboard/**`, `*.css`, `*.scss`, `*.tsx`, `*.jsx`, `*.html`, UI routes/components/styles).
3. **Collect subagent results** (parallel where possible): request verify/security/docs decisions. Do not guess missing results.
4. **UI screenshot evidence rule (when UI changed)**:
   - Required by default for UI changes.
   - Accept screenshots only when evidence is fresh and bound to the current SHA.
   - Required metadata (in PR evidence comment and/or `docs/evidence/screenshots/<TASK-ID>/<head-sha>/manifest.json`):
     - `task_id`, `pr_number`, `head_sha`, `captured_at_utc` (ISO 8601), `captured_by`, `screens[]` (route/name/file).
   - Freshness rule (prevents old screenshots):
     - `head_sha` matches current PR head SHA.
     - `captured_at_utc` is within **2 hours before** the premerge check time.
     - `captured_at_utc` is not before the head commit time.
   - Auto-capture/attach (only if explicitly authorized): run UI, capture screenshots, write manifest, commit/push evidence files on the same PR branch, post/update PR evidence comment. Re-run premerge on the new SHA.
   - If capture cannot run: return **BLOCK** with exact reason and manual fallback (attach screenshots/video + manifest).
5. **Aggregate verdict (deterministic)**:
   - **BLOCK**: any FAIL/BLOCK, missing required screenshot evidence, stale screenshot metadata, secrets/risky scope requiring human check, or required checks missing/failing.
   - **WARN**: non-blocking concerns (docs drift/minor ambiguity) with no blocking risks.
   - **READY FOR YOUR MANUAL MERGE**: required checks green on current SHA, no BLOCK/WARN-level risk, evidence complete.

## Outputs
- Verdict: `BLOCK | WARN | READY_FOR_MANUAL_MERGE` (manual merge only; never auto-merge).
- One-line reason summary + exact blocking/warning items.
- Evidence table: task/PR/head SHA/checks/subagent decisions/screenshot evidence freshness.
- Next action (what to fix, what to capture, or "safe for you to merge manually").

## Must not change
- No merge, no approval, no `/factory approve|reject`, no Linear/GitHub status writes unless explicitly authorized.
- No secret values in output.
- No "READY" on a different SHA than the one checked.
- No bypass of failed security/checks by screenshot presence.
