# Software Factory dashboard prototype

Local UI prototype for SF-006. It uses clearly labeled synthetic data; Linear and GitHub are **not connected**. Approval and rejection controls open a preview message and do not write to GitHub. Live reads and approval writes belong to later tasks after their access/security review.

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production bundle with `npm run build`.

## Design reference

The [dashboard concept v2](../../docs/design/dashboard-concept-v2.png) is the current visual reference. It follows the project diagrams: white canvas, crisp dark outlines, numbered monospaced phase labels, arrows between phases, and small offset color shadows for Claude (rust), Codex (blue), Linear (violet), validation (teal), and owner decisions (green). The prior dark concept is retained only as history.

The project heading uses the reusable topography canvas in `src/components/ui/backgrounds-topography.tsx`, with `motion` and `@animate-ui/react` handling the animated, reduced-motion-aware contour effect. The workspace also uses the reusable `src/components/ui/wave-mesh.tsx` dot field, with an inverted light palette to preserve the dashboard's white canvas and dark text. UI components live under `src/components/ui`; shared class helpers live under `src/lib`. This prototype uses Vite CSS instead of Tailwind/shadcn CLI, so component layout styles are defined in `src/styles.css`.

The left panel groups compact T3/Linear/GitHub connection rows separately from Claude/Codex token-usage rows. It starts expanded on desktop and collapses to icons with hover titles and accessible labels; phone layouts use the compact bottom navigation. The local prototype and synthetic data are identified in the app header. Studio and GitHub workspace tabs are removed. Two T3-inspired controls open the Review pull request dock or an expandable split workspace. The split workspace supports Files, Pull request, Reviews, and Comments tabs. Its repository file list and PR evidence are clearly sample-only; GitHub is not connected, so real files, reviews, and comments cannot load. The Files tab can preview a local `.md` file without uploading it. Studio shows the four documented factory phases: Plan and prepare, Development loop, Approve by policy, and Ship and verify. Phase cards show phase names and statuses; individual tasks and sample PR links stay in the work table. The table includes completion marks, phase, agent, status, checks/evidence, next action, sample PR/source links, and update time. The Approvals view focuses on the pending decision, shows a queue count, and hides the phase map while preserving the selected work item. Review details appear in a side dock with the current revision, criteria results, clearly labeled sample source previews, and preview-only decision controls. The navigation and split-workspace rails mirror to the right and left edges respectively in Arabic RTL mode. Owner action is shown in amber. A white canvas, crisp dark outlines, monospaced phase labels, and restrained role-color offset shadows carry the diagram style. Motion respects reduced-motion preferences. English/Arabic switching is supported with mirrored shell navigation and RTL project content. All connection and usage states remain unavailable because this prototype uses local fixtures only.

## Current scope

- Select a work item and inspect its synthetic decision evidence.
- View the four factory phases and detailed sample work items.
- See T3 Code MCP and provider usage availability without simulated connection or usage values.
- Switch between the full project list and the approvals view.
- Refresh the local sample view and switch between English and Egyptian Arabic.
- Open a preview dialog from approve/reject controls; no external action is performed.

No credentials, backend, database, provider integration, persistence, or automated decision is present.
