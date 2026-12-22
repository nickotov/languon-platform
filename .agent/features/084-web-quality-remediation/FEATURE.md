# Web quality and runtime delivery

Status: Complete

Created: 2026-12-22

Implement the [accepted audit](../../../docs/web-quality-audit.md) in priority order. Preserve existing HTTP contracts, authentication, deployment topology, session scoping and design system. No new dependencies.

- AC-1 (W2, W1) — Restore transport, contrast and lint checks and package both public resources with their existing isolation policy.
- AC-2 (W3) — Preserve the local API proxy override through Turbo and Compose.
- AC-3 (W4, W5) — Isolate library scripts, retain usable results on recoverable errors, retry the failed page or language list, and preserve access boundaries.
- AC-4 (W6) — Check tests independently of production source, fix fixture drift and make generated route inputs reproducible.
- AC-5 (W7) — Share dictionary candidate transitions while leaving job and input ownership in each feature.

The Knowledge workspace guide owns library recovery. Existing embed, workbook and dictionary workflows retain their steps.
