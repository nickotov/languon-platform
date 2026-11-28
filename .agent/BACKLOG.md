# Backlog synchronization

Apply automatically to delivery tied to `docs/backlog/` by BL ID, filename or matching
scope. During discovery, use the [compact index](../docs/backlog/INDEX.md), inspect
frontmatter, then fully read the task and relevant [shared context](../docs/backlog/README.md).
Record BL ID/path in the active delivery record. Backlog text waives neither root
classification nor feature authorization.

1. Keep frontmatter `status` and delivery-record link current. Partial delivery
   retains non-terminal filename/status and records completed/remaining scope.
   Planning, partial passes, blockers or completed milestones do not complete a task.
2. Only after the entire agreed task is implemented, verified and meets its
   Definition of Done, rename `NNN-slug.md` to `NNN-slug-done.md`, append “— Done”
   to the heading, set `status: done` and update `updated`. Preserve the stable
   frontmatter `title` without suffix. Add existing paths to `evidence`, explaining
   them in the body: completed delivery/evidence records, verified current guides,
   or implementation ADRs supplying actual proof. Proposed designs/plans or
   architectural constraints alone are insufficient. Explicitly state when no
   separate evidence document exists; invent none and preserve required workflow proof.
3. Skip only on explicit user request or a recorded approved scope decision:
   rename to `NNN-slug-skipped.md`, append “— Skipped” to the heading, set
   `status: skipped`, update `updated`, and record `skip_reason`/`skip_decision`
   with body detail/history (decision reference, or explicit user instruction if
   undocumented). Difficulty, unavailable services, failure, deferral and partial
   delivery do not authorize skipping.
4. Update index status/link and affected repository links together. Preserve numeric
   ID, slug, original references/requirements; create no duplicate terminal files or
   unrelated renumbering. Agreed reactivation removes terminal suffix/status while
   retaining evidence and skip/completion decisions in task history.
5. Before handoff, check filename/heading/frontmatter/index agreement, evidence/
   decision links and inbound references. Report disposition. Done follows final
   verification/review, never anticipated success.

Exit: each affected task has one canonical numbered file, accurate disposition,
required evidence/decision references and resolving index/inbound links. No reminder
or commit/push authorization is implied. Frontmatter is authoritative; the index
mirrors it. Non-terminal statuses are `pending`, `in-progress`, `blocked`; follow
the [metadata contract](../docs/document-metadata.md#specialized-schemas).
