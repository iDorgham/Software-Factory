# 6. Sample project: Release Notes Page

This is a small practice project you can finish in one short task. It lets you run the full factory flow without external services.

## Goal

Build a tiny "Release Notes" page that reads a JSON file and shows the latest release notes in a browser.

**Why this sample:** it is small, has clear acceptance criteria, needs one branch/PR, and produces visible evidence (file + test + screenshot/manual check).

> Note: this is a manual practice sample. The path `sample/release-notes/` is outside this repo's default policy-eligible paths, so do not expect an automated policy-confirmation path for it unless you adjust policy.

## What you will build

```text
sample/release-notes/
  index.html      # renders release notes
  notes.json      # release data
  render.mjs      # small render/format helper (testable)
  render.test.mjs # node test
```

## Suggested task

- **Task ID:** `SAMPLE-001`
- **Title:** Add a release notes page
- **Risk:** low
- **Change type:** feature/docs

## Acceptance criteria

| ID | Criterion | How to check |
|---|---|---|
| AC-1 | `sample/release-notes/notes.json` exists with `version`, `date`, and `items` (array). | Open the file |
| AC-2 | `index.html` shows the version, date, and all note items. | Open in browser / local preview |
| AC-3 | `render.mjs` exports a function that formats notes as plain text or HTML-safe strings. | Unit test passes |
| AC-4 | `node --test sample/release-notes/render.test.mjs` passes. | Run command |
| AC-5 | No secrets, no external API calls, no unrelated files changed. | Review diff |

## Step-by-step (factory flow)

### Step 1 — Plan (Claude)

Prompt:

```text
Use factory-plan for SAMPLE-001 "Add a release notes page".
Goal: add a tiny static release notes page under sample/release-notes/ with notes.json, index.html, render.mjs, and render.test.mjs.
Keep it one small task. Risk low. change_type feature.
Acceptance: JSON has version/date/items; page shows them; node --test passes; no secrets/external APIs.
```

Expected output: a small task/spec note (or task file) with IDs, scope, and acceptance checks.

### Step 2 — Develop (Claude)

Prompt:

```text
Use factory-develop for SAMPLE-001 on branch sample/release-notes-page.
Only this task scope. Create sample/release-notes/ files.
Run: node --test sample/release-notes/render.test.mjs
Return evidence (commands/results) and head SHA.
```

### Step 3 — Local check

```bash
node --test sample/release-notes/render.test.mjs
node scripts/check-kit.mjs
```

(If you are only practicing in a scratch folder, the kit check may not apply.)

### Step 4 — Review (Codex reviewer)

Prompt:

```text
Use factory-review for PR <PR-URL> at head <SHA>. Post the evidence record comment only.
```

For solo practice without GitHub PR automation, do a manual self-check using `/factory check` and record results in your notes.

### Step 5 — Ship / Sync

For practice: merge manually (or simulate), then run `/factory status` to verify records match. If records drift, route updates to the Codex coordinator (authorized) or diagnosis to the reconciler.

## Starter data (copy into `notes.json`)

```json
{
  "version": "0.1.0",
  "date": "2026-12-10",
  "items": [
    "Created the sample release notes page",
    "Added a small render helper and test",
    "Practiced the Software Factory flow end to end"
  ]
}
```

## Starter test idea

```js
import test from "node:test";
import assert from "node:assert/strict";
import { formatReleaseNotes } from "./render.mjs";

test("formats release notes", () => {
  const text = formatReleaseNotes({
    version: "0.1.0",
    date: "2026-12-10",
    items: ["First item"]
  });
  assert.match(text, /0\.1\.0/);
  assert.match(text, /2026-12-10/);
  assert.match(text, /First item/);
});
```

## Definition of done

- Files exist in the right folder.
- Test passes.
- Diff contains only the sample project files.
- You can explain which factory phase produced which artifact (plan, branch/PR, check, review evidence, sync).

## What this teaches

| Factory concept | Where you practiced it |
|---|---|
| Task ID + acceptance criteria | SAMPLE-001 |
| One branch / one task scope | `sample/release-notes-page` |
| Evidence | test command + result + SHA |
| Review boundary | review is separate from implementation |
| Sync | records/status updated after merge |
