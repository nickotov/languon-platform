# ai-credits

Customer credit admission, provider expense, settlement, and accounting administration.

[Public exports](index.ts) identify the supported cross-module contracts. [Composition](composition.ts) assembles its runtime dependencies.

Adapters and composition code import admission, retry, attempt metering and terminal settlement from [transactions.ts](transactions.ts). Pass the transaction that owns the feature mutation so the ledger and feature outcome commit together.
