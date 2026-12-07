# PR evidence record

The `factory_reviewer` writes one record for each reviewed revision. It has two parts in **one PR comment** posted by the reviewer identity: the human-readable tables below, and a machine-readable JSON block that the [decision check](action/README.md) validates before publishing anything. The comment is the evidence destination. The reviewer needs only permission to comment on issues and PRs. It cannot push, approve, merge or publish checks. See [the trust boundary](AUTOMATION.md#trust-boundary-and-identities).

## Machine-readable block

Put this at the top of the comment, exactly once. The marker line must be present for the decision check to read it. All fields are required.

````markdown
<!-- factory-evidence:v1 -->
```json
{
  "schema": "factory-evidence/v1",
  "repository": "OWNER/REPO",
  "pr": 12,
  "task_id": "PREFIX-001",
  "head_sha": "<40-character head SHA>",
  "base_ref": "main",
  "policy_version": ".factory/policy.yaml@r1/<commit SHA>",
  "round": 1,
  "verdict": "waiting | changes_requested | human_review | confirmed",
  "eligibility": { "E1": "pass", "E2": "pass", "E3": "pass", "E4": "pass", "E5": "pass", "E6": "pass", "E7": "pass", "E8": "pass", "E9": "pass" },
  "triggers_fired": [],
  "criteria": [
    { "id": "AC-01", "result": "pass", "evidence": "<link to run, preview or observation>", "judgment": false }
  ],
  "checks": [
    { "name": "ci / test", "app": "github-actions", "head_sha": "<SHA>", "conclusion": "success", "url": "<run URL>" }
  ],
  "blocking_findings": 0,
  "reviewed_at": "2026-12-06T10:00:00Z"
}
```
````

`judgment: true` marks a criterion that needs the owner. Any such criterion, any fired trigger or any blocking finding sends the PR to human review, whatever the verdict says.

## Record

| Field | Value |
|---|---|
| Repository and PR URL | |
| Task ID (canonical key), Linear issue, GitHub issue | |
| PR head SHA | |
| Base ref and reviewed diff | |
| Policy version (`.factory/policy.yaml@r<revision>/<commit SHA>`, from the base branch) | |
| Run ID and UTC timestamp | |
| Developer, reviewer and decision publisher identities | |
| Mode | Report-only / publish |
| Review round (of `review.max_rounds`) | |
| Risk and remaining blockers | |
| Decision and reason | Waiting / changes requested / human review / confirmed |
| Head SHA rechecked immediately before posting | |

## Eligibility

See [what counts as an eligible change](POLICY.md#what-counts-as-an-eligible-change).

| Rule | Result | Detail |
|---|---|---|
| E1 One ready task on the base branch, `risk: low` | | |
| E2 Change type allowed | | |
| E3 Paths allowed, no escalation path | | |
| E4 Within size limits | | |
| E5 No dependency manifest changed | | |
| E6 No escalation trigger, no deleted test | | |
| E7 Ready, same-repo branch, developer identity | | |
| E8 Within review round limit | | |
| E9 Posted by the reviewer identity, not the author or developer | | |

## Acceptance evidence

| Criterion ID | How it was checked | Result | Evidence link |
|---|---|---|---|
| AC-… | | | |

## Required checks

| Check name | Trusted publisher | Revision checked | Conclusion | Run link |
|---|---|---|---|---|
| | | | | |

## Handoff

- Next owner and exact action:
- Decision check URL, if published:
- Release target, deployed version and run URL:
- Target verification evidence and outcome:
