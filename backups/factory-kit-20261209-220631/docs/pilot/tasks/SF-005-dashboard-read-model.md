---
id: SF-005
risk: medium
change_type: docs
depends_on: [SF-004]
release_target: none authorized yet
---
# SF-005 · Define dashboard data and progress read model

**Owner:** Claude plans; Codex checks readiness. **Criteria:** DB-01 through DB-04 and RM-01 through RM-09 in the [read-model design](../../design/DASHBOARD-READ-MODEL.md).

1. Keep dashboard code ownership separate from the configured target project data source: Software Factory hosts the app; Studio supplies the pilot records.
2. Review and refine the field-to-source mapping, canonical joins, derived stage rules, minimum read permissions, freshness, and failure behavior in the read-model design.
3. Confirm Linear's configured workflow states and Studio's repository task paths and links without guessing or copying private project data into this kit.
4. Verify the read model against synthetic fixtures for missing/ambiguous joins, unavailable sources, and stale decision evidence.

**Acceptance:** A reviewed design maps every displayed field to a source, defines exact joins and stale/failure handling, and introduces no competing task-status store. Implementation remains a later task after the model is accepted.
