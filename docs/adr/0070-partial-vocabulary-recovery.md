---
type: adr
id: ADR-0070
title: Recover individual vocabulary translations and insert a validated prefix
status: accepted
date: 2026-12-01
---

# Recover individual vocabulary translations and insert a validated prefix

A standalone vocabulary edit can have a substantial validated prefix when a later group fails. The learner requested two independent actions: finish the same list or use the prepared entries in a working draft.

## Decision

Keep the complete proposal as the result of generation. An owner editing the same note may explicitly append a separate vocabulary block from a paused standalone vocabulary run with a nonempty, incomplete checkpoint. Read the current owner-authorized preview at insertion, validate its revision, task and counts, and assign independent identities. Use the existing editor mutation, undo and Save behavior. Keep the generation run and original source available. Identical insertion requests for the same checkpoint and branch are idempotent while its copy is in the draft.

For translations, bind structured output slots to the individual source rows and required fields. Recover rejected groups using independently validated entries. A learner may authorize another attempt for a known rejected translation while retaining the accepted prefix and prior accounting records. Existing lease, Stop, funding and uncertain-outcome rules still apply. The private checkpoint and its copy acquire distinct identities and publication lifecycles.

## Consequences

The learner can save a shorter list as an intentional draft edit. Future completion offers a separate complete result. Source-dependent exercises, narration and mixed lesson previews continue to use their existing insertion rules. Previously paused translations can resume from their stored attempts and cumulative checkpoints without migrating content.

[Feature 081](../../.agent/features/081-partial-vocabulary-recovery/FEATURE.md)
