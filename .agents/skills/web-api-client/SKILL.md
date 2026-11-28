---
name: web-api-client
description: Add or migrate a web API query, mutation or session-aware request. Do not use for component styling or backend route implementation.
---

# Web API Client

Read [web ownership](../../../apps/web/AGENTS.md). Find the consuming slice, canonical contract schema, shared browser transport, session refresh path and resource query keys. Put requests and response parsing in the slice API. Preserve endpoint-specific timeout, cancellation, credentials, validated error codes and share headers. Keep those headers scoped to intended requests.

Use TanStack Query hooks for cached reads and server mutations. Reuse the owning resource's keys for lookups and invalidations. Test cache invalidation, validation, auth refresh, cancellation or meaningful failures through the caller whose behavior changes.
