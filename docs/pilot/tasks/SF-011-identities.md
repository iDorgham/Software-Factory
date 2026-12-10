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
   - `factory-reviewer`: Issues write; Contents, Pull requests and Checks read.
   - `factory-decision`: Checks write; Contents, Pull requests and Issues read.
2. In the existing, empty `factory-decision` environment: limit it to `main`, add variable `FACTORY_DECISION_APP_CLIENT_ID` and secret `FACTORY_DECISION_APP_PRIVATE_KEY`. Delete the mistaken environment named `FACTORY_DECISION_APP_CLIENT_ID`.
3. Set the three identities in `.factory/policy.yaml`; `owner` stays your login. Restore the decision workflow's automatic triggers.

**Criteria:**
- AC-01: A test PR opened by the developer App shows that App as author, and you can approve it.
- AC-02: The reviewer App can comment but a push with its token is refused.
- AC-03: A manual run of the decision workflow publishes a check from `factory-decision`.

**Verification:**
- Approval: on the test PR, `gh pr view <n> --json reviews --jq '.reviews[].author.login'` shows the owner, and the PR author is the developer App.
- Reviewer comment: `gh api repos/iDorgham/Software-Factory/issues/<n>/comments --jq '.[].user.login'` shows the reviewer App, not the owner or developer.
- Rejected push: a `git push` to `main` made with the reviewer App's token exits non-zero.
- Restored trigger: after a test PR opens, `gh run list --workflow factory-decision.yml --limit 1 --json event` prints `"pull_request_target"`.
