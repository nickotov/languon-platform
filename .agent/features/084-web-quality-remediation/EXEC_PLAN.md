# Web quality remediation plan

[Specification](FEATURE.md) · [Evidence](EVIDENCE.md) · [Review](REVIEW.md)

Base `618c80e4`. Begin with failing checks, then runtime packaging, development routing, library imports and recovery, test compilation and dictionary review. Use ADR-0005, ADR-0007, ADR-0016, ADR-0029, ADR-0030 and ADR-0067. Keep existing CSS, query and public entry conventions.

AC-1/2 — Test production image assets, proxy task graph, export and capability requests, and contrast aliases. AC-3 — Compare production JS with the audit. Exercise errors and retries in deterministic UI tests and browser stories. AC-4/5 — Compile source and tests, run panel and full package tests, then lint, styles, data, architecture and records checks. Allow several minutes per full package, catalog and Docker build. Verify guide coverage, external dependency availability and browser setup separately. Independent delivery and security review before integration.

## Outcome

W2 and W1 restored the checks and image behavior (E-1). W3 retained strict mode (E-2). W4 and W5 isolated the route and added recovery (E-3). W6 and W7 closed test drift and shared the candidate model (E-4). Review added a regression for denial followed by a temporary failure. Future recovery changes should exercise consecutive errors before accepting cached data. The image check and separate test project run automatically. Reverting the scoped change restores the prior packaging and tooling without data migration.
