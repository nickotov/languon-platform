# ExecPlan — DeepSeek cache accounting

Updated: 2026-12-15

[Specification](FEATURE.md) · [Evidence](EVIDENCE.md) · [Review](REVIEW.md)

## Decisions and milestones

- M1 (AC-1, E-1) — Inspect the [official response contract](https://api-docs.deepseek.com/api/create-chat-completion) and SDK finish usage, then validate synthetic edge cases in the provider adapter. Keep ADR-0049's native evidence and ADR-0045's settlement boundaries. Do not infer free writes in the generic evaluators.
- M2 (AC-2, E-2) — Exercise direct and nested hit counts, incomplete input, conflicts and discounts through the current SDK. Run the native text execution suite with disposable PostgreSQL, deterministic HTTP and retries disabled (about one minute). Compare TypeScript cost to persisted PostgreSQL receipts, expenses and balances. No database changes. Reverting the adapter restores prior handling for future calls only.
- M3 (AC-3, E-3) — Run pnpm test:e2e:critical -- --flow ai-shared-invariants for shared financial and provider paths (about three minutes), backend typecheck, build, architecture, scoped ESLint and formatting, records and final readiness. Independent review and security review required. No live DeepSeek grant or activation. No changes to model prompts, worker deadlines, user steps or mapped browser cases.

## Implementation decisions

The original merge treated SDK defaults as observations and accumulated cache categories from provisional frames. The native DeepSeek adapter now validates the raw finish record, checks totals and aliases, and supplies one set of counters to the SDK and receipt. Preserve existing rejection of conflicting meters and existing treatment of unknown cost. No new tariff precedence rule is needed.

Current state: complete. All three milestones passed. Independent delivery and financial security reviews approved the final backend patch. Production exposure remains outside this feature.
