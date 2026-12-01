# Review of partial vocabulary recovery

Reviewed: 2026-12-01
Verdict: Approved after remediation.

Independent review covered the diff from ee1d3d22, including the recovery and insertion modules, attempt accounting, frozen source identity, card and preview actions, draft authorization, translations and browser fixtures.

**R-1 — High, AC-1.** An interrupted or acknowledged attempt between two rejected attempts could leave the worker and persistence layer expecting different retry strategies. Explicit retry now marks all consumed, resolved strategies for that failed entry's cycle. Prior receipts are retained. The unresolved-dispatch guard remains active. Separate regressions cover acknowledged and abandoned attempts. The reviewer rechecked the worker and persistence guards and accepted the repair.

The reviewer accepted the historical replay and current browser evidence, including separate draft identities, retained source entries, explicit Save and chargeable calls only for accepted results. No material findings remain. The external provider was not exercised. See [EVIDENCE.md](./EVIDENCE.md).
