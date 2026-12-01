---
type: adr
id: ADR-0068
title: Balance-funded standalone vocabulary generation
status: accepted
date: 2026-12-01
supersedes: 'ADR-0045 per-action learner ceiling and ADR-0061 whole-run provider ceiling for newly authorized standalone Knowledge vocabulary'
---

# Balance-funded standalone vocabulary generation

## Context

The learner explicitly requested that a Knowledge vocabulary list use the available credit balance. Forecasting every prospective authoring and repair call against one short action caused a 100-entry list to be refused even for operator-funded accounts.

## Decision

For standalone Knowledge vocabulary, sending the request authorizes spending up to the learner’s available balance. Bind that authority to the validated vocabulary run and pin its funding, model, tariff and price. Actual work still acquires bounded, transactional reservations. Deduct eligible settled charges from the run ceiling and recheck funds at each stage. Expiration, the maximum number of automatic stages, and Stop still bound the work.

Provider expenses remain independently metered. Apply the per-action provider ceiling to each admitted stage and enforce the existing daily operator limits, including on free and unlimited accounts. The output is one complete, validated proposal for the requested list.

## Consequences

A list may cost more than an ordinary chat turn. Actual paid work is visible in account history. A depleted wallet, an unavailable provider or a real service quota can still interrupt work. Mixed lessons, recording consent and existing run authorizations retain their established policies.

[Feature 079](../../.agent/features/079-vocabulary-credit-balance/FEATURE.md)
