# Improvement — Select subagent models by task

Status: Complete

## Outcome

The seven project role profiles use the available GPT-6.2 models. Root instructions authorize the parent to choose a model and effort for configurable agents based on uncertainty and consequences. Required specialist responsibilities and sandbox settings remain in their role profiles. Rollback consists of restoring the previous model settings and removing the delegation guidance.

## Verification

Compared all seven TOML model/effort pairs with the refreshed spawn tool role declarations. Verified TOML parsing and preserved role names, sandbox modes and instructions, including the existing product-owner workflow edit. Checked Markdown formatting and diff whitespace. This configuration affects development tooling only. Product guides and runtime tests are inapplicable. Model quality, latency and cost were not benchmarked.
