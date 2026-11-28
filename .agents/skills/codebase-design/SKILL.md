---
name: codebase-design
description: Design or evaluate deep, testable Languon modules at established DDD, FSD, package, and infrastructure seams. Use for module interfaces and refactors, or an architecture-health survey when explicitly requested. Do not use for routine component styling or mechanical cleanup. Route implementation through the root correction/improvement/feature classifier.
---

# Codebase design

For an explicitly requested architecture-health survey, follow [survey mode](references/architecture-survey.md) and return ranked candidates. Routine design work uses the steps below.

## Read the established architecture

Start with the current work record, accepted ADRs and the actual interface:
public exports, production callers, adapters and tests. Consult historical
decisions when a current constraint or unresolved question points to them.

## Evaluate module depth

A module is deep when callers learn a small, stable interface that hides
substantial coherent behavior and decisions. Depth should create:

- **leverage**: many callers obtain useful behavior through a small interface;
- **locality**: related rules, failures, and verification remain together;
- **testability**: behavior can be exercised through the same meaningful seam
  used by callers.

Apply these checks:

- **Deletion test**: if the module vanished, would its complexity disappear or
  merely scatter across callers?
- **Interface burden**: do callers need to understand ordering, configuration,
  invariants, or adapter details the module should own?
- **Variation test**: does a port represent real alternate adapters or a
  meaningful trust/test seam, rather than hypothetical flexibility?
- **Failure locality**: can the module express its error modes without leaking
  infrastructure or transport details into domain callers?
- **Boundary fit**: does the seam preserve backend DDD dependencies, frontend
  FSD imports, and package public-export rules?

Small internal functions are compatible with a deep external interface. Avoid
adding layers that only rename, forward, or expose the same complexity.

## Compare designs

For a material design choice, produce at least two genuinely different
interfaces or seam placements. Compare them on caller burden, invariants,
locality, adapter needs, error semantics, test surface, migration cost, and
alignment with accepted ADRs. Prefer the smallest design that addresses current
evidence; do not introduce a reusable abstraction for speculative future use.

Resolve disputed product terminology with `$domain-modeling` when it affects
the interface. For a design review, return evidence, options, recommendation,
affected paths and risks. For authorized implementation, record the decision in
the active delivery record and verify the chosen interface through its callers.
Follow root classification for changes in scope and surface accepted ADR conflicts.

## Provenance

This Languon-owned workflow is adapted from Matt Pocock's `codebase-design`
skill. The reviewed upstream source and license are recorded in
[`docs/agent-skills.md`](../../../docs/agent-skills.md); Languon architecture
terms and repository instructions remain authoritative.
