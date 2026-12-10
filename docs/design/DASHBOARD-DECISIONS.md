# Dashboard design decisions

> **Proposed, not accepted.** The [automated delivery loop spec](LOOP-SPEC.md#dashboard) (10 December 2026) proposes replacing two defaults below for the local dashboard: real data instead of synthetic, and automatic refresh instead of manual. Until the owner accepts that in SF-004, the table below stands, and so does the synthetic-data prototype. Approval writes follow this record in either case.

**Status:** The owner has chosen the code repository and direct GitHub approval. The security flow below is the reviewed design baseline; live test-repository verification is still required before integration. No application implementation or live credential use is authorized by this record.
**Method:** SDD. Requirements and decisions are recorded before implementation; validate the architecture and security flow in design review.

## Decisions and proposed defaults

| Topic | Decision | State |
|---|---|---|
| Pilot project | Use [Studio](https://github.com/iDorgham/Studio) as the first project Software Factory is exercised against. Studio is an internal workspace for planning, drafting, and approving weekly social content for small hospitality clients. Recheck access and choose a safe task and target during onboarding. | Selected by owner; operational readiness unverified |
| Product boundary | The dashboard is a Software Factory feature. Its source code stays in this repository; Studio is the pilot product repository and project being developed, with its plans and task status read from Studio's repository and connected records. | Accepted direction |
| Dashboard code repository | Build the dashboard inside the Software Factory repository, in an isolated `apps/dashboard/` application folder once the canonical source checkout is confirmed. Studio is the pilot data/project target, not the dashboard code repository. | Owner selected; source checkout must be verified |
| First audience | Repository owner only. No client, team, or multi-tenant access in the first pilot. | Proposed default |
| Hosting | Start with a local prototype using synthetic data. Do not configure hosted infrastructure or a paid service as part of the first design pass. Any hosted pilot requires a separate deployment and access review. | Proposed default |
| Data sources | Linear remains the source for plans and task status; GitHub remains the source for issues, pull requests, checks, and review decisions; the release system remains the source for deployment verification. The dashboard reads and links to these records. | Accepted by current system design |
| Data persistence | No new database or shadow status store for the first pilot. Load data from source systems and display source timestamps. Add persistence only if a proven requirement and reviewed design justify it. | Proposed default |
| Refresh | User-triggered refresh and refresh on page load. Show when each source was last read. No webhooks or background polling in the first pilot. | Proposed default |
| Approval behavior | The dashboard shows the evidence and offers approve/reject, then records the owner's decision on GitHub for the current PR head. It must recheck owner identity and SHA immediately before writing; it never merges or deploys. | Owner selected; implementation remains unauthorized and live test is pending |
| Authentication for approval | Authenticate the owner with a GitHub App user access token. Install the app on the single configured pilot repository and request only the permissions needed to read policy/PR/checks and write an issue comment (Contents: read, Pull requests: read, Checks: read, Issues: write). The user token is bounded by both app and user's repository access. Do not use an installation token for the owner decision because GitHub attributes installation requests to the app. GitHub's create-issue-comment endpoint accepts Issues: write or Pull requests: write; choose Issues: write and do not grant Pull requests: write, which also permits pull-request review actions. Validate endpoint permissions and actor attribution in a test repository before enabling. | Selected approach; design reviewed; live endpoint test pending |
| Approval record | Submit the existing `/factory approve <full head SHA> <reason>` or `/factory reject <full head SHA> <reason>` owner command as a GitHub issue/PR comment. The decision workflow must recognize the authenticated repository owner as the actor. | Owner selected; validate end to end |

## Existing solution check

Before building a custom overview, use Linear's native project overview, project documents, progress graph, milestones, and custom views as the baseline. They already cover plan/task visibility and progress. GitHub Projects also provides table, board, roadmap, and chart views for GitHub issues and pull requests. The custom dashboard is justified only for the cross-system Software Factory stage and owner-decision view; it should link back to the native records and avoid recreating their editing workflows.

- [Linear projects](https://linear.app/docs/projects)
- [Linear project graph](https://linear.app/docs/project-graph)
- [Linear custom views](https://linear.app/docs/custom-views)
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)

## Studio content approval boundary

Studio's content workflow is separate from Software Factory's review of software changes. The AI-assisted team may draft content; a human reviews and approves the draft; the client makes the final content decision. Nothing may be sent or published unless a recorded client approval is bound to the exact content revision. Editing the content after approval invalidates that approval and requires a new client decision.

An owner decision on a Studio code pull request, a passing CI check, or an approval in the Software Factory dashboard is **not** the client's content approval. The dashboard prototype does not send or publish Studio social content.

## Security note for direct approval

GitHub documents that a GitHub App user access token makes requests on behalf of a user and is limited by both the app's and user's permissions; GitHub App installation access is attributed to the app. Direct dashboard approval therefore needs a user access token and an end-to-end check that the resulting comment is recognized as the configured owner command by the decision workflow. Tokens must be protected server-side and excluded from browser storage and logs. User access tokens expire after eight hours by default; refresh tokens expire after six months and rotate when used. Keep expiry enabled and support reauthorization when refresh fails.

- [GitHub App user access tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app)
- [GitHub App best practices](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app)
- [GitHub App endpoint permissions](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps)
- [Create an issue comment](https://docs.github.com/en/rest/issues/comments#create-an-issue-comment)
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

## Required security flow before implementation

These requirements apply to any future hosted or credential-enabled decision flow. The current local prototype has no sign-in, server session, provider token, or live write path.

### Sign-in and session

1. Use the GitHub App OAuth authorization-code flow. Bind a fresh, single-use, cryptographically random `state` value to the initiating browser session and reject a missing or mismatched callback. Use PKCE with `S256`, an exact registered callback URL, and no user-controlled return URL. Do not expose the app client secret or exchange the authorization code in browser code.
2. Establish a server-managed session only after the callback is validated and GitHub's `/user` endpoint confirms the login. Rotate the session identifier after sign-in. Send only an opaque session cookie with `Secure`, `HttpOnly`, and an appropriate `SameSite` value; never put provider tokens in local storage, session storage, URLs, client-visible errors, or logs.
3. Protect every state-changing endpoint, especially approve/reject, with a session-bound CSRF token and same-origin validation (`Origin`, with a carefully validated `Referer` fallback). SameSite is defense in depth, not the only CSRF check. Keep all state changes on POST; GET requests must not write.
4. Keep access and refresh tokens server-side in an encrypted secret store with access limited to the decision service. No such store, database, hosting provider, or paid service is selected or authorized by this design; selecting one requires a separate review. Use expiring user access tokens, rotate refresh tokens atomically, never log them, and revoke them on disconnect where supported. On expiry, revocation, refresh failure, or permission loss, fail closed and require the owner to reconnect.

### Authorize each decision

1. The server loads the configured pilot repository's immutable GitHub repository ID, full name, installation ID, and owner login from trusted configuration. It must not accept a repository, installation, owner, or API host chosen by the browser.
2. For every decision request, verify the session user against the configured owner login, confirm the GitHub App remains installed on the configured repository, and confirm the user token can access that repository. Any mismatch or missing permission stops before a write.
3. The browser submits the repository-bound PR number, the exact displayed 40-character head SHA, the action, and a non-empty reason. The server fetches the PR and current evidence, verifies repository identity, owner authority, and that the displayed SHA is still the head, then fetches the head SHA again immediately before posting the comment. It must show check/evidence state accurately and must not turn missing or stale evidence into success. The owner's command records a human decision; it does not perform the GitHub pull-request review approval.
4. Post the existing `/factory approve <full head SHA> <reason>` or `/factory reject <full head SHA> <reason>` comment with the **user access token**, never an installation token. The resulting GitHub comment must identify the configured owner as its author. A missing reason, wrong owner, wrong repository, stale SHA, or pre-write provider error stops before writing. If the POST outcome is ambiguous, show it as unknown and reconcile against GitHub before retrying; never fall back to another identity or write path.
5. A head update can race the final read and comment creation; GitHub does not make those two API operations atomic. The decision check must independently compare the command SHA to the live PR head when it processes the comment and ignore a stale command. A newly pushed revision therefore remains undecided and requires a fresh review and owner action.
6. Record only the minimum audit data needed: owner login, repository ID, PR number, submitted SHA, action, timestamp, result, and a correlation ID. Never include access tokens, refresh tokens, authorization codes, or client secrets. Approval remains separate from pull-request review approval, merge, and deployment; the app receives no permission to merge or deploy.

## Test-repository validation plan

**Test repository:** Not selected. The repository owner must select a disposable, non-production repository and test PR before credentials or an app installation are configured. Studio (`iDorgham/Studio`) is the real pilot product repository, not a disposable security test repository; do not use its client content or the Software Factory production repository for the first credentialed test.

After that selection and separate authorization to configure the GitHub App, record the test repository ID, app installation ID, test PR URL, app permission screenshot/export, observed comment author, PR head SHA, and decision-check run URL. Run these cases and expect no comment or successful decision for every denied case:

| Case | Expected result |
|---|---|
| Valid owner authorization, configured test repo, current SHA, approve/reject, non-empty reason | Comment is authored as the owner, names the exact SHA and reason; decision check records it; no merge or deployment occurs. |
| OAuth callback has absent/wrong `state`, wrong PKCE verifier, or wrong callback URL | Reject the callback; do not create an authenticated session or retain tokens. |
| Non-owner account, unconfigured repository, changed installation, or missing permission | Deny before posting; return a clear error without exposing project data or tokens. |
| Missing/whitespace-only reason, malformed SHA, or SHA different from the current head | Do not post a decision comment. |
| PR head changes after display and before submit, or between final server read and GitHub processing | Server rejects the first race where detected; the decision check ignores any stale-SHA comment from the second race. Current head remains undecided. |
| Cross-site request or absent/invalid CSRF token | Deny before posting. |
| Expired/revoked access or refresh token, pre-write GitHub API outage, or rate limit | Fail closed before posting, disclose no credential material, and require reconnect or a later retry. |
| Timeout or connection loss during/after comment submission | Treat the outcome as unknown; re-fetch comments and current SHA to reconcile. If no exact result can be established, ask the owner to inspect GitHub before another write. |
| Repeat submit after a known successful result | Show the existing comment/result and do not create another decision comment. |

The offline decision-rule tests cover owner identity, exact-SHA matching, and non-empty reasons; they do **not** validate OAuth, CSRF, cookie/session handling, GitHub permissions, or live comment attribution. Those require the separately approved test-repository run above.

## Exit conditions for SF-004

- The owner chooses the Software Factory repository for dashboard code and direct owner approval from the dashboard.
- The local prototype, owner-only audience, Studio pilot, source-of-truth boundaries, no new database, and manual refresh defaults are accepted or revised.
- A design review validates the GitHub App user-token flow, repository restriction, permission set, CSRF/session protection, and owner/SHA checks before any real provider credentials or approval writes are used. The test-repository plan above is complete; live validation remains pending until the owner selects and authorizes a disposable repository.
- The chosen source repository and the pilot's provider access are verified before SF-005 starts against real data.
