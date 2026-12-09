# Software Factory dashboard prototype

Local UI prototype for SF-006. All data is synthetic. T3 Code MCP, Linear, and GitHub are **not connected**, and Claude and Codex usage is unavailable. Approve and reject open a preview message and send nothing. Live reads and approval writes belong to later tasks, after their access and security review.

## Run locally

From `apps/dashboard`:

```powershell
npm install
npm run dev
```

Open the local URL that Vite prints. `npm run build` creates a production bundle in `dist/`, and `npm run preview` serves it.

## Access

The dashboard has **no authentication or authorization**. Both `npm run dev` and `npm run preview` bind to `127.0.0.1`, so only programs on the same machine can reach it. Do not change the host, tunnel it, or deploy it. DB-06 (access limited to authorized users) is therefore not met by this prototype, and real project data must not be added to it.

## What you see at startup

- The left panel starts collapsed to icons. Select the logo or the panel button to expand it. Icons have tooltips and accessible names.
- After a short intro (skipped with reduced motion), the review dock opens on SF-103, the one sample task that needs an owner decision. On tablet and phone widths the dock and split workspace open over the page.
- English is the default. The language button switches to Egyptian Arabic. Text reads right to left, while the navigation stays on the left and the review dock and split workspace stay on the right.

## Data and freshness

Everything comes from fixtures in `src/App.jsx`. Nothing is stored, and no provider is contacted.

- **Reload sample data** reads the same fixtures again and updates the "Sample view loaded at" time. Your selection and filters stay.
- Table times are sample values. Linear, GitHub, and release records have never been fetched.
- A missing commit shows as **Unknown**, never as the PR number. Linear state is **Unknown · not connected**.
- SF-102 shows a stale test result as **Needs attention** and does not count it. SF-104 shows release records as **Unavailable**.
- Source links open a local preview of the sample record. They do not open GitHub or Linear.

To see the policy auto-approval state, temporarily give SF-103 `status: 'complete'` and `approval: 'auto'` in the fixtures, and SF-104 `status: 'planned'`. The approval phase turns green and reads "Approved automatically", with no owner action. Revert the edit afterwards.

## When something goes wrong

There are no provider requests, so there are no provider errors to handle.

| Symptom | What to do |
|---|---|
| `npm run dev` or `npm run preview` reports a port in use | Use the other URL Vite offers, or pass `-- --port <number>` |
| Blank page after opening the split workspace | Its code is loaded on demand. Reload the page. If it persists, rebuild |
| Page looks out of date after a change | Run `npm run build` again, then restart `npm run preview` |
| Build fails with a missing package | Run `npm ci` to install from the lockfile |

## Verify

Run `npm run build`, then check in a browser:

1. Select each work item with the mouse and with Tab then Enter. The review dock shows phase, status, agent, revision, dependency, evidence, and sample sources.
2. Open **Approvals**. Only SF-103 is listed, with its reason for escalation.
3. Select **Reload sample data**. The loaded time changes.
4. Switch to Arabic and back. Navigation stays on the left and task IDs do not change.
5. Select **Approve** or **Reject**. The preview says nothing is sent. Escape closes it and focus returns to the button.
6. Open the split workspace, add the four tabs, close one, then expand and restore the pane.
7. Repeat at desktop, tablet, and phone widths, and with reduced motion turned on. On narrow screens, close the split workspace before using the header buttons.

There is no automated test suite for this prototype.

## Design

The [dashboard concept v2](../../docs/design/dashboard-concept-v2.png) is the visual reference: white canvas, numbered phase labels, role colors, amber for owner action, green for completed or approved, and a subtle static dot texture. Motion respects the reduced-motion preference. The Files tab can preview a local `.md` file without uploading it.

`src/components/ui/backgrounds-topography.tsx` and `wave-mesh.tsx` are kept in the source but are not used by the current screen.
