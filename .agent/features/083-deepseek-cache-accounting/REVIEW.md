# Review of DeepSeek cache accounting

Reviewed: 2026-12-15
Reviewer: Independent backend reviewer and financial security reviewer
Verdict: Approved

## Boundary

Initial review covered AC-1 through AC-3 against `1890622d`, ADR-0045 and ADR-0049. Remediation review covered the SDK and settlement changes at backend patch `9d8eb8f6654e`, then the streaming correction at `10f00458c4d8`. See [evidence](EVIDENCE.md) for reproduction and checks. Financial impact warranted separate security review. The existing deterministic harness and single backend flow allowed the independent reviewer to assess testing directly.

## Findings and remediation

- 083-R1 · Fixed. Partial categories could obscure contradictory misses or SDK writes. Validate counts and cross-check aliases before merging the receipt. Independent replay rejected the three invalid combinations (E-1).
- 083-R2 · Fixed. Add operator funding and incomplete cost cases to persisted settlement. Verify both learner balance and operator allowance (E-2).
- Security · Fixed. SDK defaults could turn absent totals into measured zero. Require explicit prompt and completion counts on raw usage, reconcile the combined total when supplied and reject misses without hits. Independent SDK replay confirmed that genuine zero remains valid (E-1, E-2).
- Streaming · P2 · Fixed. A malformed earlier frame could supply cache categories missing at finish. The regression reproduced 10 reads and zero writes on a totals-only final receipt. DeepSeek raw frames now supply execution metadata only. The reconciled finish owns the categories. The new SDK test requires both categories to remain absent (E-1). The security reviewer independently verified this at checkpoint and settlement, then confirmed that a valid final 80/20 partition supersedes a provisional write count. Financial and security scope approved.

The common cause was combining partial evidence from multiple representations. Keep regression fixtures at the installed SDK boundary, including omitted counters and multiple frames, when upgrading the SDK. No precedence override, tariff change, new public contract, migration or historical repair was introduced.

## Final assessment

The independent reviewer verified the patch digest and critical report, including 23 native pricing tests, and approved AC-1 through AC-3. The conflict policy preserves existing settlement semantics. No material findings remain. Approval covers deterministic execution and local readiness only.
