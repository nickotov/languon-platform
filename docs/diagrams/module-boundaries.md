---
type: diagram
title: Module and layer boundaries
summary: Composition roots connect typed business modules and app-local frontend layers.
source_paths:
    - apps/backend/src/modules/conversations/composition.ts
    - apps/backend/src/modules/knowledge/composition.ts
    - docs/adr/0042-knowledge-workspace-document-and-context-boundaries.md
    - apps/backend/src/index.ts
    - apps/backend/src/app.ts
    - apps/backend/src/modules/dictionaries/composition.ts
    - apps/backend/src/modules/learning/composition.ts
    - apps/web/src/app/layout.tsx
    - apps/admin/src/app/admin-app.tsx
    - packages/contracts/src/index.ts
    - docs/architecture.md
    - docs/adr/0005-frontend-component-and-fsd-standards.md
    - docs/adr/0010-admin-application-and-authorization.md
    - docs/adr/0045-action-accounting-and-provider-expenses.md
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-action-accounting-participant.ts
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-authorized-purge.sql
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-purge-recovery.sql
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-provider-expense-guards.sql
    - infra/deploy/sql/dictionary-worker-role.sql
    - infra/deploy/sql/account-purge-worker-role.sql
    - apps/backend/src/modules/knowledge/composition/knowledge-sentence.ts
    - apps/backend/src/modules/knowledge/application/private-translation-service.ts
    - apps/backend/src/modules/knowledge/application/transcription-job-service.ts
    - apps/web/src/fsd/pages/knowledge/hooks/use-knowledge-learning-integrations.ts
    - docs/adr/0050-interactive-workbook-content-and-learning-boundaries.md
    - infra/deploy/lib/deployment.mjs
    - infra/deploy/lib/worker-database-privileges.mjs
    - docs/adr/0058-named-activity-content-and-source-provenance.md
    - packages/contracts/src/exercise-activity.ts
    - packages/contracts/src/named-exercises.ts
    - apps/backend/src/modules/conversations/infrastructure/ai/learning-content-tools.ts
    - apps/backend/src/modules/conversations/infrastructure/ai/contextual-tutor-runner.ts
    - apps/backend/src/modules/knowledge/domain/named-exercise-semantics.ts
    - apps/backend/src/modules/administration/infrastructure/ai-catalog/tool-definitions.ts
    - docs/adr/0060-composable-generation-runs.md
    - apps/backend/src/modules/conversations/application/ports/generation-run.ts
    - apps/backend/src/modules/conversations/infrastructure/ai/learning-generation-execution.ts
    - apps/backend/src/modules/conversations/interface/http/conversation-generation.routes.ts
    - packages/contracts/src/generation-plans.ts
    - packages/contracts/src/knowledge-content-proposals.ts
    - docs/adr/0061-bounded-automatic-lesson-continuation.md
    - apps/backend/src/modules/conversations/infrastructure/persistence/drizzle/generation-run-automation.ts
    - apps/backend/src/modules/conversations/interface/http/conversation-generation-preview.routes.ts
    - scripts/eslint-backend-boundaries.mjs
    - apps/web/src/fsd/shared/api/transport.ts
    - apps/backend/src/modules/knowledge/composition/workspace-routes.ts
source_fingerprint: sha256:8f1046ec17b4cff7ad70c05602d11f61b6c66834300ac81082f7dd894978b9eb
reviewed: 2026-11-28
---

# Module and layer boundaries

Composition roots connect typed business modules and app-local frontend layers.

```mermaid
flowchart TB
    subgraph Web["Public web: Next.js"]
        Routes["app routes / root layout"] --> Pages["fsd/pages"] --> Widgets["widgets"] --> Features["features"] --> Entities["entities"] --> Shared["shared UI, API, theme, i18n"]
    end
    subgraph Admin["Administration: Vite + Refine"]
        AdminApp["app routes/providers"] --> AdminPages["pages"] --> AdminWidgets["widgets"] --> AdminShared["shared auth/API/UI"]
    end
    Shared --> Contracts["@languon/contracts
Zod wire schemas
named activities, generation plans and mixed content"]
    AdminShared --> Contracts
    subgraph Backend["Backend process composition"]
        Root["API process entry"] --> Infra["Module composition and adapters"]
        Infra --> HTTP["Hono interface routes"]
        Root --> Mount["createApp mounts supplied routes"]
        Mount --> HTTP
        HTTP --> App["Application services and ports"] --> Domain["Domain rules and values"]
        Infra --> App
        Infra --> DB["Drizzle / PostgreSQL, Redis, providers"]
        Modules["Authentication • Users • Administration
Dictionaries • Learning • Texts
Conversations • Knowledge/workbooks/private learning • Speech
Text AI • AI credits and accounting"] --- App
    end
    Contracts --- HTTP
```

Arrows inside each app show allowed import/composition direction, not a network
request through every layer. Existing slices can import any permitted lower layer;
they need not create a pass-through component at each level. Each module composition wires concrete adapters into its application ports. The API entry creates module compositions and owns process startup and shutdown. Infrastructure transaction participants
coordinate cross-module invariants while application/domain code stays free of SQL
and vendor SDKs. `app.ts` mounts the modules actually supplied by `index.ts`.
The Knowledge and Conversations compositions share a typed note transaction
participant for source reads, first-message draft naming and explicit proposal
publication. Knowledge owns working branches, workbooks, share capabilities,
media grants and private learner state; Conversations owns private turns and
Mastra history, generation runs, immutable revisions and private artifacts. The
application generation port accepts a validated plan independently of transcript
preparation; the existing AI infrastructure adapter schedules and validates it.
Knowledge sentence practice and private translations use source
adapters to existing Learning/Texts execution instead of giving shared readers a
document-writing path. Transcription is a Knowledge job service in the existing
worker/runtime boundary, with a separate admin configuration surface.

Web and admin share public framework-neutral packages rather than application source.
Admin intentionally uses its own four-layer structure under ADR-0010. This diagram
summarizes inspected composition roots; it is not an automated proof of all imports.

AI credits now also owns action/attempt accounting, capability funding policies, reviewed
provider prices and admin financial records. These are in-process transaction participants,
not another deployment or Kafka service. Restricted workers receive checked SQL
entry points for current typed dispatch and outcome-derived settlement, not unrestricted
financial write authority. Provider expense facts derive from pinned rates and immutable
observations. Financial purge/recovery requires an active due deletion claim with matching
worker/fence; mutable session settings alone do not authorize erasure. Anonymous financial
attribution is preserved before personal wallet links are removed. This describes the new
financial boundary, not a redesign of all pre-existing domain purge permissions. Admin adds an accounting page through the existing
app/pages/shared boundaries; public contract exports remain framework-neutral.

Deployment tooling keeps worker privilege queries and assertions in a focused
local module, called by the deployment controller; those checks do not grant
application services SQL or deployment authority. The accounting participant
keeps observation construction private to its existing transaction boundary.
Frontend panel, field-policy and presentation extractions remain inside their
owning slices; they introduce no new app, layer or cross-slice relationship.

Named exercise display/semantic contracts remain SDK-independent public exports.
Conversations owns planning, exact host grounding and complete reviewable proposals;
Knowledge owns published revisions, local source consistency and private attempts.
They reuse the existing typed transaction participants. Backend-only authoring
instructions never become client catalog metadata. Nineteen standalone Studio
activity tools are development-harness registrations; the ordinary tutor actor
retains four high-level learning-content tools. Admin catalog inspection grants
no execution authority. See the [named-exercise flow](named-exercises.md).

Composable generation retains these app/module boundaries. Web lesson-generation
UI uses public run contracts and Conversations endpoints; existing Knowledge
proposal UI renders the canonical mixed `body`. AI credits owns structured-call
eligibility and cumulative settlement series through transaction participants.
Checkpoint and receipt acceptance commit together under worker authority. Conversations also owns the bounded automatic-stage authorization and
idempotent worker-claim scheduler. Its separate owner-only prepared-preview GET
projects validated fragments and frozen dependencies; the web uses the existing
safe document renderer without insertion or paid-check capabilities. Public run
summaries retain progress only. No new workflow service, provider, worker pool or
cross-app source import is introduced.
The reviewed process/composition relationships remain unchanged; the narrower
[conversation view](conversations-and-knowledge.md) describes run transitions.

Backend modules publish shared types and operations through their entry points. Module composition wires adapters and routes, including the Knowledge workspace. The backend lint records existing deep imports and rejects new unreviewed edges. At learner HTTP boundaries the route validates the request and resolves the actor before passing it to the use case. Sensitive administration writes recheck the actor and session inside the resource transaction. Web feature clients use the shared browser transport for API requests.

At startup the API and worker validate the text-routing configuration and pass the resulting availability policy through the consuming module compositions. Store constructors and per-request admission paths use that injected policy, including the route credential fingerprint. [Policy composition](../../apps/backend/src/modules/text-ai/composition/availability.ts)

## Sources

- [Reusable generation application port](../../apps/backend/src/modules/conversations/application/ports/generation-run.ts).

- [apps/backend/src/modules/conversations/composition.ts](../../apps/backend/src/modules/conversations/composition.ts)
- [apps/backend/src/modules/knowledge/composition.ts](../../apps/backend/src/modules/knowledge/composition.ts)
- [docs/adr/0042-knowledge-workspace-document-and-context-boundaries.md](../adr/0042-knowledge-workspace-document-and-context-boundaries.md)
- [apps/backend/src/index.ts](../../apps/backend/src/index.ts)
- [apps/backend/src/app.ts](../../apps/backend/src/app.ts)
- [apps/backend/src/modules/dictionaries/composition.ts](../../apps/backend/src/modules/dictionaries/composition.ts)
- [apps/backend/src/modules/learning/composition.ts](../../apps/backend/src/modules/learning/composition.ts)
- [apps/web/src/app/layout.tsx](../../apps/web/src/app/layout.tsx)
- [apps/admin/src/app/admin-app.tsx](../../apps/admin/src/app/admin-app.tsx)
- [packages/contracts/src/index.ts](../../packages/contracts/src/index.ts)
- [docs/architecture.md](../../docs/architecture.md)
- [docs/adr/0005-frontend-component-and-fsd-standards.md](../../docs/adr/0005-frontend-component-and-fsd-standards.md)
- [docs/adr/0010-admin-application-and-authorization.md](../../docs/adr/0010-admin-application-and-authorization.md)

- [docs/adr/0045-action-accounting-and-provider-expenses.md](../adr/0045-action-accounting-and-provider-expenses.md)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-action-accounting-participant.ts](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-action-accounting-participant.ts)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-authorized-purge.sql](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-authorized-purge.sql)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-purge-recovery.sql](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-purge-recovery.sql)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-provider-expense-guards.sql](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/accounting-provider-expense-guards.sql)

- [infra/deploy/sql/dictionary-worker-role.sql](../../infra/deploy/sql/dictionary-worker-role.sql)

- [infra/deploy/sql/account-purge-worker-role.sql](../../infra/deploy/sql/account-purge-worker-role.sql)
- [apps/backend/src/modules/knowledge/composition/knowledge-sentence.ts](../../apps/backend/src/modules/knowledge/composition/knowledge-sentence.ts)
- [apps/backend/src/modules/knowledge/application/private-translation-service.ts](../../apps/backend/src/modules/knowledge/application/private-translation-service.ts)
- [apps/backend/src/modules/knowledge/application/transcription-job-service.ts](../../apps/backend/src/modules/knowledge/application/transcription-job-service.ts)
- [apps/web/src/fsd/pages/knowledge/hooks/use-knowledge-learning-integrations.ts](../../apps/web/src/fsd/pages/knowledge/hooks/use-knowledge-learning-integrations.ts)
- [docs/adr/0050-interactive-workbook-content-and-learning-boundaries.md](../adr/0050-interactive-workbook-content-and-learning-boundaries.md)

- [infra/deploy/lib/deployment.mjs](../../infra/deploy/lib/deployment.mjs)

- [infra/deploy/lib/worker-database-privileges.mjs](../../infra/deploy/lib/worker-database-privileges.mjs)
- [scripts/eslint-backend-boundaries.mjs](../../scripts/eslint-backend-boundaries.mjs)
- [apps/web/src/fsd/shared/api/transport.ts](../../apps/web/src/fsd/shared/api/transport.ts)
- [apps/backend/src/modules/knowledge/composition/workspace-routes.ts](../../apps/backend/src/modules/knowledge/composition/workspace-routes.ts)
