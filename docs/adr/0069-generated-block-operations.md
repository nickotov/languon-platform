---
type: adr
id: ADR-0069
title: Versioned generated blocks as Knowledge chat references
status: accepted
date: 2026-12-01
---

# Versioned generated blocks as Knowledge chat references

## Context

A generated block exists before insertion into a document. Resolving a correction as a fresh generation loses the material the learner intended to change. Replacing the content of an existing proposal in place would also change the meaning of older messages and insertion actions.

## Decision

Identify generated material by its originating proposal and block. Each reviewed revision is a new immutable result linked to its source version. Explicit references select a specific version in the current conversation and note. An implicit correction may target a single clearly identified recent block. Ambiguity requires clarification before paid authoring.

Represent mixed requests as ordered operations with explicit dependencies. The backend validates capabilities, access and funding and resolves canonical source material. An edit preserves fields outside its declared scope. Generated derivatives consume the specific source version selected by the learner or produced by a prerequisite operation. Persist successful outputs independently and resume a failed operation using the same source references. Stop and accounting failures terminate further dispatch.

Review and insertion remain explicit. An older version stays insertable. A working-draft replacement requires the expected current block state. A saved proposal conveys no authority to another conversation or note.

## Consequences

The planner needs compact descriptions for reference resolution. Only the selected material enters an authoring call. Version-specific insertion and dependency checks introduce additional state to the review UI, while allowing independent results to remain useful after a partial failure.

[Feature 080](../../.agent/features/080-generated-block-operations/FEATURE.md)
