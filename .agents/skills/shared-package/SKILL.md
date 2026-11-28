---
name: shared-package
description: Change or create a shared package or move duplicated application behavior across a package boundary. Do not use for single-app code without consumers outside that app.
---

# Shared Package

Read [package instructions](../../../packages/AGENTS.md). Identify the actual consumers, contract and owning dependency. Keep business-specific behavior in its application; put stable shared schemas in contracts, language metadata in languages, browser coordination in browser-auth, database factories in database, and checked-in prompt fallbacks in prompts.

For a new package, declare public exports, types, build and test scripts, runtime dependencies and consumer workspace dependencies. Verify a clean public-package import, typecheck tests and build dependent consumers. Register the public purpose in the repository package documentation. Run focused tests from two consumers when shared behavior could diverge.
