---
name: backend-module-change
description: Implement a business use case, route or persistence change in an existing Languon backend module. Do not use for frontend state or standalone ops work.
---

# Backend Module Change

Read [backend instructions](../../../apps/backend/AGENTS.md), the module's entrypoint and one production caller. Locate the API contract and the owning transaction before editing. Keep validation and credential extraction at the interface, authorization and use-case decisions in the application, and SQL/provider calls in infrastructure. Cross-module consumers use declared public exports. Compose dependencies at the module root.

Exercise each changed status/permission path through the normal route, and affected persistence invariants through the disposable database. Run backend architecture fixtures and lint the changed modules; include a fixture that rejects a newly introduced boundary violation.
