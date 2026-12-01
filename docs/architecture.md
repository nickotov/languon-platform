---
type: architecture
title: Languon architecture
source_paths:
    - apps/backend/src/modules
    - packages/contracts/src
    - apps/web/src/fsd/widgets/contextual-assistant
    - apps/web/src/fsd/pages/knowledge
    - apps/web/src/fsd/pages/texts
    - apps/web/src/fsd/features/text-reading
    - apps/web/src/fsd/pages/learner-portrait
    - apps/web/src/fsd/entities/learner-portrait
---

# Architecture

Browse the [source-backed diagram atlas](diagrams/README.md) with `pnpm diagrams`
for system boundaries and authentication, AI/accounting, learning, Texts,
Knowledge, named exercises, audio and operational flows. Each diagram records its implementation
and ADR inputs and reports changes since review.

## System boundaries

Languon begins as a modular monorepo. Applications own delivery concerns while
shared packages expose narrowly scoped capabilities. Cross-workspace imports
must use package public exports; applications must not import another
application's source files.

```text
web / admin / mobile
        |
        v
   HTTP contracts
        |
        v
     backend --------> private product object storage (gated)
        |                            |
        |                            v
        |                     scanner quarantine
        v                            |
   PostgreSQL <--------------- dictionary worker
        |                    |
        +--> Redis           +--> credentialless parser child process
                             +--> Mastra / model adapters; OCR port
                             +--> Langfuse
```

## Backend

The backend follows domain-driven design inside each business module:

```text
interface/infrastructure --> application --> domain
```

- Domain contains entities, value objects, domain services, and repository
  contracts. It has no Hono, database, cache, model-provider, or external SDK
  dependencies.
- Application coordinates use cases and depends on abstractions. Use
  constructor injection and explicit transaction boundaries.
- Infrastructure implements repositories and external adapters for PostgreSQL,
  Redis, Mastra, model providers, and Langfuse.
- Interface code owns Hono routes, authentication boundaries, request/response
  mapping, and OpenAPI declarations.

The root job worker is a separate process built from the backend image. It
rotates dictionary, shared speech, conversation, sentence, Texts and selection
work within bounded slots, with configuration-gated transcription. Root
composition owns timers, process signals, concurrency and readiness; each
application service owns its typed job/lease state machine. HTTP handlers enqueue
bounded work without waiting for providers.

Dictionary document storage, scanner quarantine and native parser adapters are
implemented behind application ports and document-mode configuration gates. The
production document composition currently uses UnavailableDocumentOcrProvider;
deterministic OCR fixtures do not establish live OCR execution.
Native parsing uses a separate credentialless, egress-denied child-process
sandbox inside the worker service; the parent validates bounded IPC output.
Adapter composition does not establish service health or activate optional
provider processing. This parser boundary introduces no additional product
service/image topology. See the [development view](diagrams/development-and-deployment.md)
for the implemented local and release topology.

Validate all external data with Zod at its system boundary. Keep transport and
persistence representations out of domain objects.

## Web and admin

The public Next.js application uses a pages-first Feature-Sliced Design. Its
allowed dependency direction is:

```text
app -> pages -> widgets -> features -> entities -> shared
```

A layer imports only from lower layers. Next.js route files in `src/app/` stay
thin and compose page slices from `src/fsd/pages/`. FSD layers live below
`src/fsd/` because Next.js reserves a top-level `src/pages/` directory for the
legacy Pages Router. Server state belongs in TanStack Query when it needs client
caching; shared client state belongs in Zustand; component-local state remains
React state.

Frontend slices use `api`, `hooks`, `lib`, `model`, and `ui` segments only when
needed. Components live in one-component folders below `ui`. Web composition
uses colocated CSS Modules and canonical size/space/radius tokens under ADR-0029.
Global CSS is limited to reset, theme and app foundations. Shared primitives live in `shared/ui`
and include colocated stories. Prefer semantic native elements, including
`dialog` and popover primitives, before custom interaction machinery. Avoid
prop drilling through unrelated components by selecting scoped context, shared
client state, or a typed `shared/lib` event bus according to ownership and
lifetime. Root ESLint configuration enforces the public-web FSD direction;
`.agents/skills/frontend-development/SKILL.md` defines the implementation
workflow.

The private administration application is a Vite SPA built with Refine, React
Router, and Ant Design. It uses `app -> pages -> widgets -> shared`: `app` owns
route/provider composition, `pages` owns route screens, `widgets` owns reusable
page composition, and `shared` owns API/auth/theme/i18n and low-level UI. It
shares only framework-neutral browser authentication protocol and coordination
through `@languon/browser-auth`; it never imports public-web application source.
ADR-0010 defines the framework, persistent owner membership, per-request
authorization, dedicated refresh cookie, and private-edge boundary.

Public-web visual behavior uses the exact accepted Magic Patterns token names
and values consumed from CSS Modules (ADR-0029), with
`--sys-*` compatibility aliases for legacy consumers. The SSR-resolved
Light/Dark/System preference, app-local primitives in
`apps/web/src/fsd/shared/ui`, colocated Storybook stories, and verified runtime
composition own implemented behavior. `design/DESIGN_SYSTEM.md`, Figma Make,
and `design/main.pen` may provide design input but do not gate ordinary
implementation. Explicit supplied-design fidelity uses a source-derived
section/control/state inventory and matched rendered comparisons through
`design-fidelity`; runtime architecture does not justify silent omissions.
Visual changes synchronize
runtime code, affected stories/tests, and browser evidence; design artifacts are
updated only when explicitly in scope. ADR-0016 defines this ownership boundary. [ADR-0054](adr/0054-ui-direction-before-implementation.md) adds an explicit visual-direction decision before substantive new or redesigned UI; small corrections within an approved design remain autonomous.

The same design sources contain a separate Administration application variant
for dense operational screens. Admin maps those tokens to Ant Design light and
dark algorithms, retains a System preference, and implements tables, filters,
status labels, explicit mutation dialogs, and responsive navigation without
reusing the public web component implementation.

The web application keeps URLs independent of language. Its root layout selects
an allowlisted locale from the preference cookie, then `Accept-Language`, with
English fallback; server-loads a typed shared message catalog; and provides
translation and formatting helpers to the rendered tree. Manual selection
updates only the cookie and refreshes the unchanged route. ADR-0007 defines this
contract.

The root web layout owns one session-aware sidebar shell on all normal pages,
with a 240px expanded desktop sidebar, 64px collapsed rail, tablet rail/drawer
and mobile top bar/modal drawer. Text editors remain within this chrome.
Private navigation queries are enabled only for authenticated users and scoped
by user identity. Guests have Sign in and a Settings preference popover; signed-in
users retain the account menu. Both reuse locale/theme controls. The logo leads
to the home dashboard at /, which includes the optional learner-portrait entry.
The focused /portrait/interview route renders without the sidebar. ADR-0030 replaces only ADR-0007's original
top-right preference placement; its locale/persistence contract remains active.

The navigation module stores owner-scoped last-opened/pin metadata; Dictionaries,
Texts and Knowledge supply bounded current-summary reads through focused adapters.
Whole-library title search does not preload private contents into the browser.
Successful document loads record recency, while hover/prefetch do not. Account
purge explicitly erases metadata while retaining the minimal user tombstone.
Typed companion-layout visibility lets narrow desktop editors temporarily yield
the sidebar to the rail without replacing user preferences. See
[ADR-0043](adr/0043-sidebar-navigation-and-optional-text-folders.md).

## Public workbook guide

The public `/workbook` overview and `/workbook/exercises` chapter teach the
material → request → review → insert/save → practice workflow. A static Workbook
guide sidebar item is available to guests and members, separate from saved
`/workbooks` and persisted Library navigation. The guide uses the existing app
shell, locale infrastructure and learning-block renderers.

A canonical, source-grounded synthetic corpus covers the nineteen text activities.
Only one interactive example mounts at a time. Prepared checking runs locally;
illustrative feedback belongs to explicitly displayed sample responses, never the
visitor's arbitrary typed answer. Guide interactions create no content, attempts,
evaluation jobs or model requests. Recipes copy text and link to Knowledge's
existing authorization boundary rather than creating drafts or submitting work.
English A2 source examples include an explicitly labelled English-to-French
translation activity. See the [Workbook guide journey](user-flows/workbook-guide.md).

## Mobile

The Expo application groups user-facing screens separately from reusable
features, entities, and shared platform adapters. Platform-specific code must
be isolated behind an interface and verified on each affected platform.

## Contracts

`@languon/contracts` is the source of truth for data crossing application
boundaries. Export Zod schemas and derive TypeScript types from the schemas.
The backend uses the same schemas to generate and validate OpenAPI operations.

## Data and prompts

- PostgreSQL is the durable source of truth.
- Redis is used only for explicitly disposable cache, coordination, and
  short-lived state.
- Database access is implemented in backend infrastructure through
  `@languon/database`; domain and application layers never issue SQL directly.
- Local prompts in `@languon/prompts` are deterministic fallbacks for local,
  test, and staging workflows. Configured environments may resolve managed
  prompts through Langfuse, with local fallback on an unavailable prompt.

## Dictionary platform

This section records the accepted target boundary for implementation beginning
in Dictionary Platform M1. The `dictionaries` backend module owns typed current
dictionary, settings, card,
revision, job, proposal, and upload metadata. Current vocabulary will be
relational and directly queryable; schema-versioned JSON is limited to immutable
revision snapshots and untrusted review proposals. Each card belongs to one
dictionary, and a fork creates independent identities rather than shared mutable
content.

Dictionary-backed composition uses explicit links to stable dictionary/card IDs.
Interactive Knowledge vocabulary blocks instead contain independently authored
entry snapshots: inserting library entries and saving entries to a library both
copy content rather than establish synchronization. Their learner state is
note/actor/entry-epoch scoped and does not create hidden dictionaries. Future
lesson and course composition may pin immutable dictionary revisions, but does
not depend on a generic asset payload.
[ADR-0011](./adr/0011-dictionary-persistence-and-composition.md) defines this
boundary.

AI generation and document ingestion are review-first asynchronous workflows.
PostgreSQL is their durable queue; a separately scalable worker command from the
backend image leases versioned jobs. Private product uploads enter quarantine,
must pass fail-closed malware scanning, and are deleted after terminal processing
or abandoned-input cleanup. Product storage credentials and lifecycle are
separate from database backups. [ADR-0012](./adr/0012-dictionary-worker-and-document-ingestion.md)
and the [operations design](./operations/dictionary-jobs-and-documents.md) define
the execution and trust boundaries.

## Shared text AI routing

The backend `text-ai` module owns a code-reviewed provider/model catalog and
administrator-owned default/per-flow routing revisions. Learners cannot choose
models; learning preferences and action budgets remain independent. Dictionary,
learning, texts, conversations and portraits own their typed agents, jobs and
result validation. Admission pins compatible candidates, processing fingerprints,
provider prices and separate flow tariffs inside the existing financial transaction.
A bounded candidate query and transaction-only immutable policy reads avoid
repeated round trips; no cross-request cache stores financial authorization.

Manual admin probes use the production prompt/schema/adapter with synthetic data,
operator spending limits and append-only expense records. These optional
diagnostics have no authority over routing publication, admission or dispatch.
Missing, failed, old or mismatched results do not disable configured routes.
Current runtime health is separate from configured state and diagnostic history. Runtime health
observations derive identity from an admitted dispatch receipt and live typed
lease/fence. Learner policy refusals and local cancellation cannot suppress a
shared route. No learner request triggers a paid readiness check.

One approved fallback can run only within the original action allowances after
conclusive rejection/completion and before conflicting publication. Queued claims
return the actual selected receipt; dispatch rechecks emergency disable immediately
before HTTP. Inline runners bind their selected candidate to the corresponding
receipt. Technical failures do not add learner charges; unknown provider expense
stays unknown. Prompt/schema edits, credential rotation and supported model
switches do not require a passing diagnostic. Actual provider failures use bounded
cooldowns and automatic recovery without manual verification; explicit
disablement and configuration, capability, privacy and financial prerequisites
remain authoritative. Admitted work retains its immutable execution safeguards.
No arbitrary-provider or generic-prompt API exists.
See [ADR-0046](adr/0046-admin-owned-text-ai-routing.md), its diagnostic-policy
replacement [ADR-0056](adr/0056-optional-ai-diagnostics.md), the
[confirmed design](text-ai-routing-design.md) and
[admin flow](user-flows/admin-text-ai-routing.md).

## Sentence learning backend

The learning module owns typed sentence generation/checking, additive exercises,
personal attempts and explicit free reference reviews. Private references never
appear in ordinary exercise or job projections. Saved-first completion includes
personal AI checks and manual reviews, while their statistics remain separate.
Versioned exposure/coverage survives retirement and removal of other contributing
entries; full copied-candidate provenance drives strict derived-content erasure.

Dictionary and sentence work share credit settlement, a capacity lock, numerical
queue/running/provider accounting and the existing bounded root worker slots.
Exact namespaced capability evidence and immutable job guards protect mixed-worker
rollout. API admission defaults on in development/test and off in staging/production,
with an explicit environment override; workers still drain existing work. Restricted
roles and actor/owned-dictionary purge participants preserve private-data and
numerical-accounting boundaries. See [ADR-0027](adr/0027-typed-sentence-work-and-shared-ai-accounting.md)
and the [backend flow](user-flows/sentence-practice-backend.md).

The [assistance extension](sentence-practice-assistance-implementation-plan.md)
adds `sentence-generation:v2` with contextual vocabulary hints stored in the
existing public exercise JSON. Helper associations carry no dictionary entry
identity and do not participate in required-target coverage or AI assessment.
Exact legacy v1 content remains readable and queued v1 work remains drainable.
Database checks pair job format with input policy and public exercise policy with
its relational version. Worker claims respect the configured processable-format
allowlist. Admission defaults to v1 for the expand stage; v2 activation requires
compatible clients, capable rollback-floor workers and an active compatible
immutable model configuration revision. Planned normalized free comparison and
exact session replay use the existing authorized reference action and client
session state; they add no backend score or new endpoint. Their UI is pending the
versioned design handoff.

## Flashcard learning backend

The backend `learning` module owns personal flashcard preferences, content-free
attempts and one current result per learner/entry; public contracts live under
`packages/contracts/src/learning`. Dictionaries retain content and live access.
An infrastructure transaction participant rechecks authority and monotonic learning
revisions atomically with progress operations. Effective learning changes invalidate
results without fabricating authored revisions. Permanent content deletion cascades
learning rows; learner account purge explicitly removes foreign-dictionary rows.
See [ADR-0024](adr/0024-flashcard-learning-state-and-revisions.md).
The web training launcher and Cards flow are implemented. The backend capability
defaults enabled under [ADR-0025](adr/0025-flashcard-capability-enabled-by-default.md),
with explicit false retained as an off switch.

## Release and deployment

Languon production artifacts remain four immutable OCI images: web, admin,
backend, and a one-shot migrator. The backend image supplies both the HTTP and
dictionary-worker commands; a worker is a separately managed service role, not
a fifth image identity. GitHub Actions publishes exact digest manifests to GHCR.
A manually dispatched staging run qualifies, builds, and
deploys the current `stage` commit; publishing a stable SemVer release from
`main` qualifies/builds only, and a separate protected manual workflow promotes
that already-built manifest to production. Ordinary pushes and pull requests do
not start release CI.

Every application host has one stable NGINX edge and blue/green Docker Compose
application slots. Deployment applies a backward-compatible singleton
migration, gates the inactive slot on dependency-aware readiness, validates and
reloads NGINX, then retains the previous containers while old connections drain
for up to five minutes. Application rollback promotes the previous digest
manifest through the same gates and never automatically reverses schema.

Each slot's worker overlaps during
promotion only for compatible versioned job formats and immutable generation
budget envelopes. The release manifest binds the shared API/worker token and
price ceilings, and deployment rejects a candidate whose jobs could not be
claimed by either the candidate or rollback-floor worker. A terminating worker will
stop leasing, cancel or finish bounded provider work, and release recoverable
leases. API readiness will not require live model, OCR, scanner, or
product-storage capability; worker capability and queue health will be separate
deployment and monitoring gates.

Staging initially places edge, both transient application generations,
PostgreSQL, and Redis on one VPS while keeping data volumes outside application
slots. Production separates the application host from a PostgreSQL/Redis data
host connected only by a provider private network. Admin and host management
remain on the private operator network; database/cache ports are never public.

The deployment core uses OCI, Compose, NGINX, SSH/Tailscale, and S3-compatible
storage so the provider remains replaceable. Timeweb panel/network details are
an operations adapter. See [ADR-0009](./adr/0009-release-and-deployment-platform.md)
and the [operations handbook](./operations/README.md).

This document describes the current structure and boundaries. ADRs under
[`docs/adr`](./adr/README.md) explain why durable choices were made. Read the
relevant accepted ADRs before changing a boundary. Keep feature-local choices in
the active `EXEC_PLAN.md`; promote choices that future features must respect to
an ADR before implementation diverges from the documented architecture.

## Shared pronunciation and pricing

The speech module owns canonical normalized text, immutable recordings,
generation coordination and private object inventory. Dictionary and learning
modules resolve saved references and enforce live source access, including hidden
reference-answer and checked-attempt boundaries. Provider/storage adapters stay
behind application ports. Root worker composition retains bounded execution.

Approved equivalent text/language recordings are reused across actors before
resolving a new default synthesis profile. Successful text/audio is retained
indefinitely; account/content removal revokes bindings and removes associations
without erasing these derivatives. Privileged administrative deletion confirms
link impact and removes every object version through durable inventory. Private
text may remain in retained derivatives. See
[ADR-0031](adr/0031-shared-pronunciation-and-retained-recordings.md).

The credit module owns immutable editable tariff revisions, independent of
provider operational estimates and pricing-schema versions. New admissions pin
effective rates. New text actions use bounded action holds and success-only
customer settlement under [ADR-0045](adr/0045-action-accounting-and-provider-expenses.md);
technical failures remain operator expense.
Paid speech reserves an exact confirmed quote and settles only after successful
publication, with permanent billing closure after release/deadline. Cached/joined
playback is free. See
[ADR-0032](adr/0032-model-price-revisions-and-speech-settlement.md).

Standard development storage is separate persistent MinIO with a private,
versioned bucket and scoped application credentials. Production uses private S3
with independently verified Selectel behavior; disposable test storage does not
share development or production data. Operational activation and rollback gates
are documented in [shared pronunciation operations](shared-pronunciation-operations.md).

## Texts and contextual vocabulary

The `texts` module owns private folders/texts, bounded aligned sentence values,
manual-edit provenance, capability sharing, independent copies and durable language
identification/translation proposals. Dictionaries own contextual selection jobs
and generated vocabulary publication. Both use shared text-AI model selection,
credits, immutable execution snapshots and the existing bounded worker slots.
An explicit Add authorizes atomic card publication (including a newly named
dictionary); translation still requires explicit Save. Temporary occurrence context
is redacted separately from persistent dictionary semantic hints. See
[ADR-0035](adr/0035-texts-and-contextual-vocabulary-publication.md) and
[the Texts feature](../.agent/features/043-texts/FEATURE.md). The web app exposes
Texts beside Dictionaries, with pages-first FSD library/folder/workspace/public
pages and focused reading/management features. Explicit saves preserve aligned
sentence identities and paragraph separators; translated content enters edit mode
only through its edit action. Public capabilities remain in URL fragments and
ephemeral client state; authentication continuation retains only supported share
paths. The selected Magic Patterns source is adapted through existing primitives,
CSS Modules and runtime tokens (ADR-0029).

Texts now have optional zero-or-one same-owner folder membership. Independent texts
are listed separately from folders; canonical editor URLs identify the text rather
than its current folder. Version-checked moves preserve content and direct shares;
shared destinations require acknowledgment of the current share identity/version.
Owner/folder/share authority is rechecked for nullable membership at job admission,
proposal publication and vocabulary collection. Independent detection:v2 and
translation:v3 formats keep incompatible older workers from claiming that work.

Translation v2 pins a task-specific reviewed capacity profile into the existing
immutable model snapshot; dictionary and legacy request caps remain unchanged.
The worker format filter isolates new work from v1-only workers. Profile limits
stay inside existing aggregate token/cost reservations. See
[ADR-0036](adr/0036-task-specific-text-translation-capacity.md) for profile
validation, conservative preflight and shared-model rollout/rollback floors.

## Contextual language assistance and Knowledge

The backend `conversations` module owns private source-associated histories,
copied attachments, editable proposals and durable turn leases/replay events.
Its source adapter checks current dictionary/text/note access separately from
content versions. Each admitted turn freezes the wording discussed; ordinary
source edits refresh subsequent turns. Permanent primary-source deletion removes
associated chat/memory/drafts, while independently saved notes survive.

The separate `knowledge` module owns independent notes, including learner-written
documents. A new note starts as a private, empty Draft with a stable ID. Server
working branches recover unpublished edits; version-checked autosave creates a
separate branch on conflict, and explicit resolution discards only named
alternatives. Explicit Save publishes the selected branch as an immutable
revision; Save a copy creates another independent note. No note stores an origin
dictionary/text/chat reference. Tools may retrieve authorized material and
propose validated note content; only authenticated application commands publish.
Restoring a revision creates a new version; if unpublished prose differs, the
restored publication appears as an alternative branch and Save waits for
explicit resolution. A revocable unlisted capability reads
only the last published note. Signed-in readers can explain or practice against
that saved version; editing requires an independent copy. Shared-source chat
authorization excludes authoring tools and working-branch content. Scheduling
account deletion revokes those capabilities.

Every Knowledge workspace turn freezes the complete current editor plain text,
including unsaved changes, any selected passage, and a validated target anchor
bound to that exact snapshot. The anchor is persisted with the private turn and
reply, allowing safe proposal placement after reopening; changed wording
requires comparison or a new target. Owned Text references are
authorized and copied into that one message; original changes do not rewrite
the copy. Separate configured character limits govern editor and copied
material, followed by a complete model-input budget check after memory
compaction. Multiple private conversations belong to the note but never appear
in the shared response. Existing dictionary/text source chat keeps its own
draft/excerpt behavior.

Owned dictionary chat additionally captures trusted authoring settings and can
propose complete, read-only dictionary snippets through the same accounted tutor
model. Canonical linguistic rules are shared with card authoring. Snippets belong
to the private conversation; historical model context retains compact references,
and follow-ups read exact retained cards through a lease-fenced tool. Explicit
learner application is a separate dictionary-owned transaction: append/prepend
preserve selected order, while Replace archives current active cards and creates
fresh AI-authored cards without changing title/settings or old learning history.
Current ordinary write validation applies without a generation-age gate or AI call;
duplicates notify without blocking. See [ADR-0057](adr/0057-dictionary-chat-snippet-application.md)
and the [dictionary-chat journey](user-flows/dictionary-chat-snippets.md).

Mastra Memory1.26.0/Core1.57.0 use an application-owned transactional adapter.
Observation, reflection and actor calls share bounded per-turn execution and
credit settlement. The existing worker pool executes conversation turns and
numerical usage remains in combined capacity after content deletion. Chat and supporting memory calls use the same administrator-owned flow route
and pinned candidates as other text work; learners do not choose their model.

Web chat uses Vercel AI SDK UI with a custom transport projecting durable events
into typed message/tool parts. Disconnecting a subscription leaves worker work
running; explicit Stop requests cancellation. Knowledge editing uses Tiptap with
a restricted, versioned ProseMirror contract and fixed safe rendering. Knowledge
prose supports H1/H2/H3 and atomic thematic breaks in both prose and block-document
body variants; editor/Markdown/static-reader paths coordinate that additive allowlist
and retain explicit apply, undo and Save. Rules have node size1 but no meaningful
publication text. See [ADR-0053](adr/0053-knowledge-prose-headings-and-thematic-breaks.md).
Chat
Markdown remains separate and uses a restricted Streamdown renderer. Active SSE
delivery and native incremental SDK projections retain durable replay; localized
work/tool/writing activity stays visible before text and during pauses. See
[ADR-0041](adr/0041-durable-tutor-streaming-presentation.md), [ADR-0037](adr/0037-independent-knowledge-and-agent-proposals.md),
[ADR-0042](adr/0042-knowledge-workspace-document-and-context-boundaries.md),
[feature044](../.agent/features/044-contextual-language-assistant-and-knowledge/FEATURE.md)
and [feature047](../.agent/features/047-knowledge-workspace/FEATURE.md)
for decisions and implementation evidence.

### Interactive notes and ordered workbooks

The version-2 Knowledge body embeds bounded, typed learning blocks alongside
existing rich text. Shared contracts define video, vocabulary, bilingual text,
audio, grammar and exercise content; fixed React renderers supply independent
presentation and interaction ports without importing the editor. Tiptap adapts
those blocks to manual authoring. Prose and block documents use the current
version-2 body contract; there is no old-version application decoder. The canonical `propose_learning_content` tool requires owner authority and
captures its target branch/version. Its persisted `body` is a safe Knowledge v2
fragment containing ordered prose and typed blocks, with frozen dependencies.
Mixed proposals insert into the working branch; replacement remains restricted to
one exact typed block. Explicit Save publishes the reviewed content. Prose-only
writers remain narrow, and generation never changes the note title.

Composable lessons use a transcript-independent validated plan under
[ADR-0060](adr/0060-composable-generation-runs.md). Up to eight stable logical tasks
have explicit authorized source/dependency inputs and a separate output order.
The Conversations worker persists owner-scoped runs, immutable plan revisions and
validated artifacts; it schedules ready tasks sequentially in bounded homogeneous
batches. Durable exercise tasks checkpoint one exercise at a time as cumulative
validated prefixes, preserving accepted units across interruption and resume.
Checkpoint persistence and structured-call eligibility commit under the same
current lease/revision fence. No partial checkpoint becomes an insertable
proposal: complete aggregate validation exposes one canonical mixed preview.
The serialized proposal including dependencies is limited to 100,000 characters
and 25 custom blocks, in addition to existing document limits.

Standalone Knowledge vocabulary can use the available learner balance across several metered generation stages. The worker reserves bounded amounts, rechecks funding as work advances, and publishes one complete list. Each new stage is subject to the provider action and daily spending controls. [ADR-0068](adr/0068-vocabulary-credit-balance.md)

For other lessons, [ADR-0061](adr/0061-bounded-automatic-lesson-continuation.md) adds server-owned
automatic advancement after a successful stage with new validated progress. The
initial admitted action pins one authorization: its configured customer-credit
ceiling, reviewed configured provider-cost ceiling before per-stage prediction
clamps, funding/route/tariff/pricing fingerprint and current revision. It permits
at most eight stages and expires at the earlier of the root action deadline or
15 minutes after authorization creation. Defaults are not multiplied and wallet
balance is not authorization. Each automatic stage inherits the lesson expiry as its latest dispatch deadline, including time spent queued. Each stage retains the existing
five-call, 10,000-output-token and deadline limits; admission clamps both financial
budgets to what remains after settled stages. Unknown liability, terminal failure, Stop,
source/plan/access/configuration change, expiry or exhausted authority stops
advancement. An ordered partial index selects ready paused stages. Worker claims
recover them idempotently after a crash. Inaccessible sources revoke their automatic
authority without blocking the remaining worker queue. Reconnect and preview reads
never dispatch. Explicit Retry/Resume obtains fresh
bounded authority through the ordinary quote/admission flow. Capacity preflight
still rejects units that cannot make validated progress. The scheduler saves unit-level recovery progress before handing off. A measured
validation rejection permits a targeted repair followed by one distinct fallback.
A restarted worker restores the remaining strategy and the granted spending limits.
Independent tasks can finish while an exhausted exercise blocks its descendants.

A continuation measures the next unfinished unit with the provider input builder,
including the structured schema and its declared dependencies. Earlier versions
of exercise checkpoints remain available for provenance and preview. Before
dispatch the worker checks stage time as well as calls and tokens. A stage that
just saved a plan or unit may hand off at a checkpoint. A fresh stage with no
progress cannot repeatedly renew itself. Route fallback shares the stage deadline
and stops once a durable callback has begun.

Automatic admission persists a bounded reason for stopping. Pre-dispatch
contention schedules up to three retries after 5, 15 and 45 seconds under
the same authority. An uncertain provider dispatch requires a fresh, explicit
acknowledgement bound to the failed turn before another generation attempt.
Each attempted continuation passes the usual source, revision and accounting
checks. The pending acknowledgement derives from saved turn evidence and survives
plan and source changes. Automatic stages preserve the last explicit command
receipt, so a lost HTTP response can be recovered without repeating an accepted
action. A later user command can start from the new checkpoint. If a worker loses
its lease, the reaper links the action to its lesson accounting series before
settling the terminal state once. Outstanding dispatched work requires informed
acknowledgement. A lease that expired before dispatch can resume normally.

The stream considers a replacement connection healthy after a valid heartbeat or
conversation event. Empty event streams back off. After a real gap, the page
reads the selected conversation once before unlocking commands. A refused
command displays its admission code and opaque server reference on that run.

For new lesson readings the author emits bounded paragraphs, headings and lists.
The host compiles those sections into the canonical editor document before
validation and checkpointing. Dependent exercises use the saved reading. The
provider boundary normalizes the router's string and structured finish reasons.
A single measured, completed response can qualify for one bounded repair. A
content filter or uncertain dispatch stops generation. Persisted failure details
can identify the phase and normalized finish reason without storing raw output.

Conversation quote offer and confirmation evaluate the proposed stage's
enforced reservation against the shared rolling limit. At provider dispatch,
the guarded SQL function checks the actual call reservation under the same lock
as the inserts that consume capacity. Settlement, credit limits and operator
spending authority still apply. A rejected confirmation can therefore leave the
saved lesson available without starting a provider request.

The owner can inspect ordered validated parts and frozen dependencies through a
separate prepared-preview endpoint while generation runs or pauses. It checks
current owner/source authority, current-revision artifact identities and hashes,
and a 100,000-character aggregate payload bound. Public run summaries contain
progress, not private bodies. The conversation stream updates the actor/conversation
run cache; initial load and a real connection gap trigger snapshot reconciliation.
No run-list/detail polling follows ordinary active progress. Snapshot publication
merges revision/timestamp identities so a late GET cannot erase a streamed run or
regress its state. Per-part counts and failure state remain explicit, including
while reconnecting. Summary and preview parts follow canonical output
order; unit counts cover exercises and vocabulary entries, including partial
vocabulary batches up to the existing 200-entry limit. Access-denied preview
responses remove cached private content and disable retries for that scope. The
existing safe renderer displays private prepared content. For a paused standalone
vocabulary run, the owner can explicitly insert a validated prefix as an
independent working-draft block. The editor rechecks the owner-authorized
preview, task, revision and counts and remaps block and entry identities. The
private checkpoint remains available for continued generation. [ADR-0070](adr/0070-partial-vocabulary-recovery.md)

Complete aggregate validation creates the insertable mixed proposal.
The owner reviews logical parts in the AI panel using the read-only Knowledge editor. An insertion command applies one part or all missing parts to the working draft, checks source dependencies and deduplicates network retries. Publishing still requires Save. [ADR-0064](adr/0064-logical-lesson-parts-in-the-workspace.md)

Safe failure metadata contains only a bounded category and allowlisted field paths:
output limit, schema/content invalidity, transport, rate limiting, interruption,
publication or an unknown cause. Older failures without a recorded category expose an opaque
owner-scoped turn UUID for support, without inventing a transport diagnosis.
Settled invalid exercises follow the durable three-strategy limit;
ambiguous transport is never automatically redispatched. Raw provider output and
user content are excluded from diagnostics. Prepared actions bypass transcript
preparation and memory summarization. Explicit content/explanation languages are
resolved independently from chat reply language; bounded counts resolve within
the requested range.

Paused unfinished plans support reviewed revisions: unchanged artifacts and
output-order-only changes reuse content, while changed tasks and descendants are
invalidated. Applying a revision revokes automation and stays paused; explicit
Resume is separate. Changed sources require Keep captured snapshot or Refresh under
current access. Unresolved
selected passages require an exact fresh editor selection. Generated prose carries
immutable artifact provenance; captured blocks carry frozen run/revision/source
origins rather than rebinding to edited local blocks. Neither origin grants read
access. Discard and deletion fence late writes and erase private plan/source/artifact
content while preserving required numeric accounting evidence.

Successful stages charge newly eligible validated calls. A rejected structured
call is wholly ineligible; provider expense remains distinct. Technical failure
releases only the current action hold; earlier stage charges remain. Explicit Stop
retains eligible-partial-usage charging. Accounting rounds customer-funded run
stages cumulatively, including chargeable Stop and excluding operator-funded work
and technical failures. Reused artifacts are never charged again; clarification
and revision-planning replies keep ordinary chat pricing.

Space editor insertion and workspace chat share local exercise previews. The
editor slash picker prepares generation in chat or creates clearly Custom manual
content. Workspace chat serializes atomic exercise/source tokens into plain text
plus validated typed mention ranges. Message history and admitted execution retain
metadata; source IDs resolve only against the authorized snapshot. Activity IDs
constrain generation without turning explanation-only messages into generation;
prose controls count unless explicit advanced settings are present. See
[ADR-0059](adr/0059-typed-conversation-prompt-mentions.md).

Named exercises optionally carry versioned activity semantics: one of 22 catalog
identities, objective, language, fixed format/checking policy, prepared key or rubric,
and frozen sources. Their absence deliberately means Custom. Display metadata is
SDK-independent; detailed authoring instructions remain backend-only. The picker
prepares explicit source/activity/count choices, and the existing request planner
checks them against editable prose. Only selected definitions/schemas enter each
bounded authoring call. The host restores exact authorized vocabulary senses,
grammar rules, passages or selected prose from ID bindings; validated earlier task
outputs can ground dependent exercises. Generation publishes one complete proposal,
revision cohorts commit atomically, and Review, Insert/Update and Save remain
explicit. Local source references remap on independent copies; frozen historical
origins never grant source access. Substantive manual edits require explicit Custom
conversion, while AI revisions preserve named identity and host provenance.

G03 authoring returns accepted answer variants once. The host compiles the
canonical prepared text key from those variants before the ordinary named-exercise
contract and source validation; the model no longer repeats the same key in its
wire response. Published checking semantics remain unchanged. R08 follows the same rule for each gap. The model
supplies an answer set and its explanation once. The host assigns the gap ID
and builds the matching checking key and explanation references before validation.

Ordinary prepared checks make no model call. Unknown hybrid answers and rubric
responses remain unchecked until explicit evaluation; Check with AI remains
available for every format. The existing private attempt/job path publishes
structured criteria, corrections and optional suggested answers under source,
share, revision, epoch, worker-lease and settlement fences. Partial/unassessed
learning outcomes are separate from execution success and do not count as correct
progress. Listening tasks can reuse an authorized recording or prepare a new one under the lesson’s speech allowance. The backend admits new speech after planning. The lesson card displays any required confirmation with the remaining work. See [recording admission](adr/0066-recording-admission-after-planning.md). The worker pins the script, and the speech pipeline assembles timed utterances into one private asset before exercise authoring. See [generated listening sets](adr/0065-generated-listening-sets.md).

Studio exposes 22 standalone named tools under isolated development
session authority, while the production tutor retains four high-level learning
tools. The admin AI catalog only describes these definitions; inspection grants no
execution authority. See [ADR-0058](adr/0058-named-activity-content-and-source-provenance.md),
[the named-exercise flow](diagrams/named-exercises.md) and the
[playground guide](tutor-playground.md). Provider quality/activation is separate
from the deterministic implementation evidence.

Workbooks order existing notes with a unique note membership constraint.
Standalone notes remain possible. Note and workbook unlisted grants are separate;
removing a workbook member ends only the workbook-derived grant. Workbook deletion
defaults to retaining notes. Read and copy operations check live grants against
saved content, and shared readers receive no private branches or learner state.

Attempts, hint/reveal events and explicit completion belong to the requesting
learner. Saved publication advances monotonic learning epochs when exercise or
vocabulary meaning changes; restoring earlier wording cannot revive older
mastery. Historical attempts retain their answered content/version. Cosmetic
changes preserve exercise progress, and changed completed notes report that
they were updated since completion. Workbook summaries count the current
learner's completed notes without author dashboards or course grades.

Whole-note, workbook and complete-block copies receive fresh identities and no
source learner history. Audio copies establish independent note grants to
immutable bytes before committing; source removal cannot invalidate completed
copies. Partial copies include required supporting blocks and apply to the
destination working branch before Save. Dictionary/Text publication uses a
preview and atomic retry-safe copy operation; destination edits do not change
the original block. Permanent source deletion erases associated private state,
while independent notes and library items survive.

Custom-block field authoring and inline exercise assessment reuse a server-only
source-bound subtype of the admitted Texts AI worker, with dedicated Knowledge
contracts, structured agents and HTTP routes. They create no Text item and are
inaccessible through ordinary Text translation/history/apply APIs. Field suggestions
require local Accept → block Apply → explicit note Save. Learner evaluation binds
a private saved attempt and its source revision, publishing only through the
current settled worker fence. Knowledge speech selects authorized snippets or a
frozen owner draft, retaining the existing speech providers and accounting.
[ADR-0052](adr/0052-source-bound-knowledge-ai-actions.md) records these boundaries;
the active feature evidence owns implementation and verification status.

User-authored Knowledge documents can also store website and image URL nodes.
The editor and reader load the source on demand. Website previews use a static
same-origin wrapper and an inner scriptless iframe. The reader can enlarge
either preview or open the source directly. The server never retrieves these
resources. [ADR-0067](adr/0067-knowledge-document-external-previews.md)

Only validated YouTube identifiers and direct playable HTTPS URLs become video
players. Remote video playback does not imply transcript access. Uploaded audio
is bounded and parsed before storage; shared playback requires both a live grant
and an asset reference in saved content. Generated narration reuses the existing
speech engine with note-private provenance. Transcription uses a separate native
duration meter within existing action/attempt accounting, rather than treating
milliseconds as tokens. Provider activation and processing readiness remain
explicit operational gates, not consequences of having an API key.

[ADR-0050](adr/0050-interactive-workbook-content-and-learning-boundaries.md)
records the extended content/authority model. Course generation, workbook-wide
AI context, grammar-library saving and teacher dashboards remain deferred.
The [feature record](../.agent/features/059-interactive-workbooks/FEATURE.md) and
its evidence distinguish implementation from final verification.

## Learner portraits and guided interviews

The backend `learner-portraits` module owns approved bounded items, their consistent
summary, a separately approved draft, and one resumable unfinished interview.
Version counters prevent stale approvals; generation and lease fences prevent
pending work from recreating deleted content. The standalone interview uses its
own private operation/context store, not ordinary conversation memory. Approval,
discard and fourteen-day inactivity cleanup erase interview content while
retaining necessary numerical provider accounting. Account purge explicitly
participates in this domain.

The interviewer produces reviewable proposals from the current interview and
approved portrait only. It cannot read other chats or publish/enable changes.
Manual edits derive the summary without a model call. Shared text-AI admission
pins model/pricing and the server-only `AI_INTERVIEW_CREDITS_BYPASS` policy per
operation; free interviews retain provider cost/capacity records and do not
change ordinary AI charging.

Conversation admission reads the current approved portrait and global/per-chat
use controls in the transaction that freezes response context. Explicit manual
fields win; inherited fields resolve from the portrait with saved defaults as
fallback. Existing conversations require explicit adoption for their prior
settings. Portrait context is transient to actor response generation and is not
added to observation/reflection memory; disabling cannot erase ordinary history.

The web portrait entity validates private API DTOs and keeps owner-scoped query
state with monotonic versions. Management, editor, interview and entry slices
compose real routes and shared primitives. Session transport pins owner identity
through authentication retries, and multi-step portrait flows recheck it before
dispatch and response use. Interview input remains in mounted UI or the
server-owned unfinished interview, never a new browser storage archive.
See [ADR-0044](adr/0044-learner-portrait-approval-and-use-boundaries.md),
[the verified journey](user-flows/learner-portrait.md), and
[feature051 evidence](../.agent/features/051-learner-portrait/EVIDENCE.md).

## Action accounting and provider expenses

Provider-price discovery uses the ai-credits port and reviewed adapters for all
real text/speech catalog models, independently of credentials and retirement.
MCP `verify_model_prices` separates official identity/rate verification, local
comparison and execution readiness. `actualize_model_prices` prepares native
price revisions; `admin_apply` retains version, audit and replay authority. New
actions require new credential snapshots, while the flat writer stays separate.

Versioned native rules preserve billing units, currencies, component rounding,
minima, tiers, endpoints and time windows. Matching TypeScript/SQL evaluation
reserves bounded maxima and settles trusted per-call facts, preserving unknown
expense. Native SDK calls receive database dispatch receipts and write-once usage
checkpoints. Native overrun facts remain recorded and restrict future admission;
learner refund/output fences remain separate. A known native provider-reported
monetary amount yields a measured provider expense even if aggregate SDK token
counts are absent; action/customer token measurement and probe-result validity
remain independent. Canonical native dictionary completion leaves its legacy flat
cost projection null and retains the full immutable primary expense, including
amounts beyond that secondary integer column. Legacy pins remain unchanged.
Reviewed task bounds are still required even when official prices are verified.
See [ADR-0049](adr/0049-native-provider-pricing-and-accounting.md) and the
[native pricing guide](user-flows/model-price-coverage-and-onboarding.md).

The ai-credits module joins typed feature transactions for exact milli-credit
holds, attempt authorization and outcome-aware settlement. Customer tariffs,
capability funding policies and provider USD rates are independent immutable
revisions. Learner action limits and shared operator account/day and global/day
budgets constrain new work, including free interviews and unlimited accounts.
Transactional wallet/capacity projections keep historical scans off admission;
bounded maintenance and report refresh use dedicated background connections.
Admin-only financial records retain payments, refunds, provider deposits and
reconciliation separately from learner credits. Financial reporting preserves
unknown expense and distinguishes granted credits from purchase revenue.

See [ADR-0045](adr/0045-action-accounting-and-provider-expenses.md) and the
[approved design](ai-credit-accounting-design.md). Delivery and measured load
capacity are tracked in [Feature052](../.agent/features/052-ai-accounting/FEATURE.md).
