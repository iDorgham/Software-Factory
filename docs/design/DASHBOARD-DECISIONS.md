# Dashboard design decisions

**Status:** The owner has chosen the code repository and direct GitHub approval. Remaining defaults need design review before live integration. No application implementation is authorized by this record.  
**Method:** SDD. Requirements and decisions are recorded before implementation; validate the architecture and security flow in design review.

## Decisions and proposed defaults

| Topic | Decision | State |
|---|---|---|
| Pilot project | Use Studio as the first project Software Factory is exercised against, as selected by the owner. Recheck current access and choose a safe task and target during onboarding. | Selected; operational readiness unverified |
| Product boundary | The dashboard is a Software Factory feature. Studio is the pilot customer/data source, not automatically the dashboard's code repository. | Accepted direction |
| Dashboard code repository | Build the dashboard inside the Software Factory repository, in an isolated `apps/dashboard/` application folder once the canonical source checkout is confirmed. Studio is the pilot data/project target, not the dashboard code repository. | Owner selected; source checkout must be verified |
| First audience | Repository owner only. No client, team, or multi-tenant access in the first pilot. | Proposed default |
| Hosting | Start with a local prototype using synthetic data. Do not configure hosted infrastructure or a paid service as part of the first design pass. Any hosted pilot requires a separate deployment and access review. | Proposed default |
| Data sources | Linear remains the source for plans and task status; GitHub remains the source for issues, pull requests, checks, and review decisions; the release system remains the source for deployment verification. The dashboard reads and links to these records. | Accepted by current system design |
| Data persistence | No new database or shadow status store for the first pilot. Load data from source systems and display source timestamps. Add persistence only if a proven requirement and reviewed design justify it. | Proposed default |
| Refresh | User-triggered refresh and refresh on page load. Show when each source was last read. No webhooks or background polling in the first pilot. | Proposed default |
| Approval behavior | The dashboard shows the evidence and offers approve/reject, then records the owner's decision on GitHub for the current PR head. It must recheck owner identity and SHA immediately before writing; it never merges or deploys. | Owner selected; implementation waits for security review |
| Authentication for approval | Authenticate the owner with a GitHub App user access token. Scope the app installation to the single pilot repository; request only the permissions needed to read the policy/PR/checks and write the owner decision comment (Contents: read, Pull requests: read, Checks: read, Issues: write). The user token is bounded by both app and user's repository access. Do not use an installation token for the owner decision because GitHub attributes installation requests to the app. Validate endpoint permissions and actor attribution in a test repository before enabling. | Selected approach; security review and endpoint test required |
| Approval record | Submit the existing `/factory approve <full head SHA> <reason>` or `/factory reject <full head SHA> <reason>` owner command as a GitHub issue/PR comment. The decision workflow must recognize the authenticated repository owner as the actor. | Owner selected; validate end to end |

## Existing solution check

Before building a custom overview, use Linear's native project overview, project documents, progress graph, milestones, and custom views as the baseline. They already cover plan/task visibility and progress. GitHub Projects also provides table, board, roadmap, and chart views for GitHub issues and pull requests. The custom dashboard is justified only for the cross-system Software Factory stage and owner-decision view; it should link back to the native records and avoid recreating their editing workflows.

- [Linear projects](https://linear.app/docs/projects)
- [Linear project graph](https://linear.app/docs/project-graph)
- [Linear custom views](https://linear.app/docs/custom-views)
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)

## Security note for direct approval

GitHub documents that a GitHub App user access token makes requests on behalf of a user and is limited by both the app's and user's permissions; GitHub App installation access is attributed to the app. Direct dashboard approval therefore needs a user access token and an end-to-end check that the resulting comment is recognized as the configured owner command by the decision workflow. Tokens must be protected server-side and excluded from browser storage and logs.

- [GitHub App user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)
- [GitHub App best practices](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app)

## Exit conditions for SF-004

- The owner chooses the Software Factory repository for dashboard code and direct owner approval from the dashboard.
- The local prototype, owner-only audience, Studio pilot, source-of-truth boundaries, no new database, and manual refresh defaults are accepted or revised.
- A design review validates the GitHub App user-token flow, repository restriction, permission set, CSRF/session protection, and owner/SHA checks before any real provider credentials or approval writes are used.
- The chosen source repository and the pilot's provider access are verified before SF-005 starts against real data.
