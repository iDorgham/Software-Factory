---
id: SF-011
risk: high
change_type: configuration
depends_on: [SF-009]
release_target: none authorized yet
---
# SF-011 · Separate identities

**Outcome:** GitHub can tell the developer, the reviewer, the decision publisher and the owner apart.

**Scope:** Owner-only setup. Agents write instructions and verify; they never create or read keys.

1. Create three GitHub Apps on this repository only:
   - `factory-developer`: Contents and Pull requests write, Checks read.
   - `factory-reviewer`: Issues and Pull requests write (Option B, accepted-risk deviation); Contents and Checks read.
   - `factory-decision`: Checks write; Contents, Pull requests and Issues read.
2. In the existing, empty `factory-decision` environment: limit it to `main`, add variable `FACTORY_DECISION_APP_CLIENT_ID` and secret `FACTORY_DECISION_APP_PRIVATE_KEY`. Delete the mistaken environment named `FACTORY_DECISION_APP_CLIENT_ID`.
3. Set the three identities in `.factory/policy.yaml`; `owner` stays your login. Restore the decision workflow's automatic triggers.

## Accepted-risk deviation: Option B

The repository owner accepted `Pull requests: write` for `factory-reviewer` on this repository. A `POST /repos/iDorgham/Software-Factory/issues/{pr_number}/comments` request returned 403 with `Issues: write` and `Pull requests: read`; the reviewer comment succeeded when `Pull requests: write` was temporarily enabled.

This permission also enables PR approvals and management, including merge where repository rules allow. The reviewer keeps `Contents: read`; its instructions prohibit approvals, merge, and decision commands. The repository remains in `report-only` mode. The owner retains decision authority, and `factory-decision` validates and publishes the decision check. This is a deliberate permission exception to the report-only guide's least-privilege default.

## Observed so far (11 December 2026)

- AC-01 passed on [PR #15](https://github.com/iDorgham/Software-Factory/pull/15).
- AC-02 half done: the reviewer App can comment; the refused push is not tested yet.
- AC-03 passed on [PR #18](https://github.com/iDorgham/Software-Factory/pull/18): a manual run published `factory/decision`. Automatic runs are blocked until the Actions policy in [the plan, Task 1](../../design/BACKGROUND-LOOP-PLAN.md#task-1-make-decision-check-automatic) exists.

## Tracking

- Linear: [DEV-20 · Separate identities](https://linear.app/mediabubble/issue/DEV-20/sf-011-separate-identities)
- GitHub execution issue: [#17](https://github.com/iDorgham/Software-Factory/issues/17)
- Implementation draft: [PR #16](https://github.com/iDorgham/Software-Factory/pull/16)
- Related existing draft: [PR #14](https://github.com/iDorgham/Software-Factory/pull/14)
- AC-01 test evidence: [PR #15](https://github.com/iDorgham/Software-Factory/pull/15)

**Criteria:**
- AC-01: A test PR opened by the developer App shows that App as author, and you can approve it.
- AC-02: The reviewer App can comment but a push with its token is refused.
- AC-03: A manual run of the decision workflow publishes a check from `factory-decision`.

**Verification:**
- Approval: on the test PR, `gh pr view <n> --json reviews --jq '.reviews[].author.login'` shows the owner, and the PR author is the developer App.
- Reviewer comment: `gh api repos/iDorgham/Software-Factory/issues/<n>/comments --jq '.[].user.login'` shows the reviewer App, not the owner or developer.
- Rejected push: a `git push` to `main` made with the reviewer App's token exits non-zero.
- Restored trigger: after a test PR opens, `gh run list --workflow factory-decision.yml --limit 1 --json event` prints `"pull_request_target"`.
