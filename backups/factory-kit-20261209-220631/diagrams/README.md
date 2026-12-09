# Software Factory diagrams

Claude plans and develops. Codex coordinates and reviews. All operator and agent work happens in T3 Code. GitHub records changes and CI runs, and the project’s release pipeline delivers the release.

Share the [master diagram PNG](00-software-factory-master.png) with an AI tool that accepts images, or use the [editable master SVG](00-software-factory-master.svg) for the same diagram with structured text. The workflow is a proposed design.

- [From idea to shipped](01-overview.svg)
- [From a prepared issue to a PR](02-issue-to-pr.svg)
- [Who owns the next action?](03-handoffs.svg)
- [Three ways work comes back](04-review-loops.svg)
- [Set the rules for each repository](05-project-access.svg)
- [Pilot the whole release](06-roadmap.svg)
- [The development pipeline](07-development-pipeline.svg)
- [Turn a request into ready work](08-triage.svg)
- [What counts as proof?](09-verification.svg)
- [Follow a requirement into production](10-traceability.svg)
- [Approve, release, and verify](11-issue-to-release.svg)
- [Prepare the development files](12-planning-files.svg)

The routine approval route requires an [eligible change](../docs/automation/POLICY.md#what-counts-as-an-eligible-change) under the repository's policy file, current passing checks, Codex's evidence record, and a decision check published by an owner-controlled GitHub Action. Approval, merge and deployment are configured separately. The repository owner (Dorgham, for his own repositories) handles exceptions and judgment calls. Some diagrams still print DORGHAM as the decider; read it as the repository owner.

See the [Linear to GitHub handoff recipe](../docs/automation/LINEAR-HANDOFF.md) for a one-task pilot.

Claude, OpenAI, Git, GitHub and Linear marks are from [Simple Icons](https://github.com/simple-icons/simple-icons). The T3 Code workspace badge is a diagram label.
