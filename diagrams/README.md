# Software Factory diagrams

These diagrams explain how one request moves from planning to a verified release. They use the dashboard's current visual system: a cool-gray page canvas, white cards, fine graphite outlines, Linear Violet for selection and work-in-progress, and the same restrained role and status colors used in the app.

## How to read them

- **Numbered steps** show the order of work.
- **Solid arrows** show the normal next step.
- **Dashed violet arrows** show feedback: revise the plan or the same pull request, then check the new revision.
- **Green dashed arrows** show a decision that belongs to the repository owner.
- **Green solid arrows** show a policy-eligible route forward. It only works after the repository owner has installed and configured the required check.

The diagrams describe the intended workflow. The local dashboard is still a sample-data prototype, and the decision check shown here is not installed in a repository. Approval, merging, and deployment remain separate repository controls.

## Start with the full picture

The [master diagram PNG](00-software-factory-master.png) is easy to preview or share. The [editable master SVG](00-software-factory-master.svg) preserves the full-size text and vector shapes.

## Focused diagrams

- [From idea to shipped](01-overview.svg)
- [From a prepared issue to a pull request](02-issue-to-pr.svg)
- [Who owns the next action?](03-handoffs.svg)
- [Where work may need another pass](04-review-loops.svg)
- [Set access and rules for each repository](05-project-access.svg)
- [Run a small pilot before expanding](06-roadmap.svg)
- [The development pipeline](07-development-pipeline.svg)
- [Turn a request into ready work](08-triage.svg)
- [What counts as evidence?](09-verification.svg)
- [Follow a requirement through release](10-traceability.svg)
- [Review, release, and verify](11-issue-to-release.svg)
- [Prepare the development files](12-planning-files.svg)

## Who makes decisions

Codex records review evidence; it does not publish its own approval decision. Routine confirmation is possible only for a change that meets the repository's [eligibility policy](../docs/automation/POLICY.md#what-counts-as-an-eligible-change), with current passing checks and an installed decision check controlled by the repository owner. Unclear, risky, or ineligible cases go to the repository owner. Approval, merge, and deployment permissions are set separately for each repository.

For the planning-to-GitHub handoff, see the [Linear handoff guide](../docs/automation/LINEAR-HANDOFF.md). For the current prototype scope, see the [dashboard README](../apps/dashboard/README.md).

Claude, OpenAI, GitHub, and Linear marks are from [Simple Icons](https://github.com/simple-icons/simple-icons). The T3 Code workspace mark is a diagram label.
