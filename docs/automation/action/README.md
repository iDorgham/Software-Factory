# Decision check (owner-controlled GitHub Action)

This folder is the installable template for the `factory/decision` check described in [the trust boundary](../AUTOMATION.md#trust-boundary-and-identities). It belongs in each **target** repository, not in this kit.

| File | Install as | Purpose |
|---|---|---|
| [factory-decision.yml](factory-decision.yml) | `.github/workflows/factory-decision.yml` | Triggers, least-privilege permissions, pinned actions |
| [decision.mjs](decision.mjs) | `.github/factory/decision.mjs` | Reads GitHub through the API and publishes the check run |
| [decision-core.mjs](decision-core.mjs) | `.github/factory/decision-core.mjs` | Pure decision rules E1 to E9, states and check mapping |
| [decision-core.test.mjs](decision-core.test.mjs) | Optional, `.github/factory/` | Offline tests: `node --test decision-core.test.mjs` |

Status: written and unit-tested offline (20 tests on Node 22). The API calls, the `yq` parsing on the runner and the branch-rule integration have **not** been run against a real repository. Treat the first install as part of the pilot.

## What it does

1. Runs on PR events, comments, CI completion, policy changes on the base branch, a daily schedule and manual dispatch.
2. Checks out only `.github/factory` from the default branch, with no stored credentials. It never checks out, installs or runs PR code.
3. Creates a short-lived token for the decision App with `checks: write` and read access to contents, pull requests and issues. The workflow's own `GITHUB_TOKEN` has no permissions.
4. Reads the base-branch policy and task file, the PR files, required check runs and PR comments. Parses YAML with the `yq` binary on the runner (`ubuntu-24.04` includes it).
5. Decides with [the eligibility rules](../POLICY.md#what-counts-as-an-eligible-change) and [owner commands](../REPORT-ONLY-GATE.md#4-the-human-decision-gate), then publishes one check run on the head SHA with a rule-by-rule summary.

## Install

Follow [section 1 of the gate guide](../REPORT-ONLY-GATE.md#1-one-time-setup-in-the-target-repository). In short:

1. Create a GitHub App owned by the repository owner with the one-click helper. The helper lives in the factory kit, not in the target repository, so run it from a checkout of the kit (the folder that contains `.agents`): `.\.agents\skills\factory-bot-auth\scripts\New-FactoryGitHubApp.ps1 -Preset decision -Owner <owner> -KeyLocation Actions -Repo <owner>/<repo>` (`-Repo` is required for Actions). The `-Owner` and `-Repo` values name the target repository. Permissions: Checks read and write; Contents, Pull requests and Issues read-only. No webhook. Install it on the target repository only. Steps are in the [GitHub Apps guide](../../guide/09-github-apps.md).
2. Create the environment `factory-decision`, limited to the default branch. Add variable `FACTORY_DECISION_APP_CLIENT_ID` and secret `FACTORY_DECISION_APP_PRIVATE_KEY`. If you skip the environment, delete the `environment:` line and use repository-level variable and secret.
3. Copy the three files above. Replace the placeholders marked `PLACEHOLDER` in the workflow: the CI workflow names under `workflow_run`, and the base branch under `push`.
4. Set `identities.decision_publisher` in `.factory/policy.yaml` to the App's slug.
5. Leave branch rules alone in report-only mode. In publish mode, require `factory/decision` with the App as expected source.

## Placeholders and secrets

Nothing secret is in these files. They expect, and you must create:

| Name | Kind | Holds |
|---|---|---|
| `FACTORY_DECISION_APP_CLIENT_ID` | Actions variable | The decision App's client ID |
| `FACTORY_DECISION_APP_PRIVATE_KEY` | Actions secret | The decision App's private key |
| `workflows: ["CI"]` | Workflow text | The names of the workflows that publish your required checks |
| `branches: [main]` | Workflow text | Your base branch |

## Pinned actions

| Action | Version | Commit |
|---|---|---|
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/create-github-app-token` | v3.4.0 | `f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc` |

Both commits were read from the action repositories' tags on 6 December 2026. Update them deliberately, by commit SHA, through owner review: `.github/**` is an escalation path.

## Known limits

- **E5** sends any dependency manifest change to the owner. It does not compare versions.
- **E6** named triggers (for example "client or production data") cannot be computed from a diff. They come from the reviewer's record and count only when E9 holds.
- **Shared logins.** With one login for Claude, Codex and the owner, E9 always fails and owner commands cannot be told apart from agent comments. See [the identity limit](../REPORT-ONLY-GATE.md#4-the-human-decision-gate).
- Code and workflow come from the default branch. If a PR targets another base branch, the policy and task file still come from that PR's base branch through the API.
- At most 3,000 changed files are read. A larger PR fails E3 as incomplete.
