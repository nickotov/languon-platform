---
type: diagram
title: Speech reuse, generation and pricing
summary: Saved-source authorization precedes shared recording reuse or confirmed generation with success-only settlement.
source_paths:
    - apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts
    - apps/backend/src/modules/speech/infrastructure/persistence/drizzle/recording-deletions.ts
    - apps/backend/src/modules/speech/application/speech-service.ts
    - apps/backend/src/modules/speech/application/speech-worker.ts
    - apps/backend/src/modules/speech/composition.ts
    - apps/backend/src/modules/speech/infrastructure/drizzle-speech-store.ts
    - apps/backend/src/modules/ai-credits/application/ai-credit-participant.ts
    - apps/backend/src/modules/speech/infrastructure/audio/speech-provider-registry.ts
    - apps/backend/src/infrastructure/worker/dictionary-worker-command.ts
    - compose.yaml
    - docs/adr/0031-shared-pronunciation-and-retained-recordings.md
    - docs/adr/0032-model-price-revisions-and-speech-settlement.md
    - docs/adr/0034-speech-model-adapter-registration.md
    - apps/web/src/fsd/features/speech-playback/api/speech-api.ts
    - apps/backend/src/modules/speech/domain/speech-policy.ts
    - docs/adr/0040-preproduction-owner-scoped-audio-retirement.md
    - apps/backend/drizzle/0074_retire_dictionary_audio.sql
    - apps/backend/src/modules/speech/infrastructure/blob-schema.ts
    - apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-environment.ts
    - apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-adapters.ts
    - apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-budget.ts
    - docs/adr/0045-action-accounting-and-provider-expenses.md
    - apps/backend/src/modules/speech/infrastructure/speech-accounting.ts
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-operator-budget-participant.ts
    - apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql
    - apps/backend/src/modules/speech/infrastructure/knowledge-speech-lifecycle.ts
    - apps/backend/src/modules/knowledge/application/transcription-job-service.ts
    - apps/backend/src/modules/knowledge/composition/transcription-job.ts
    - apps/backend/src/modules/knowledge/infrastructure/transcription-worker-readiness.ts
    - docs/adr/0050-interactive-workbook-content-and-learning-boundaries.md
    - apps/backend/src/modules/speech/infrastructure/source-resolver.ts
    - apps/backend/src/modules/speech/infrastructure/audio/safe-audio-download.ts
    - apps/backend/src/modules/knowledge/infrastructure/persistence/drizzle/transcription-context.ts
    - docs/adr/0049-native-provider-pricing-and-accounting.md
    - docs/adr/0051-duration-based-transcription-accounting.md
    - apps/backend/src/modules/speech/infrastructure/knowledge-snippet-source.ts
    - apps/backend/src/modules/speech/infrastructure/knowledge-speech-worker-authority.sql
source_fingerprint: sha256:fcb6f8ecdad9bfac453a929291b8e07b4e917fb851f1fbda956d78d901faed1e
reviewed: 2026-11-28
---

# Speech reuse, generation and pricing

Saved-source authorization precedes shared recording reuse or confirmed generation with success-only settlement.

```mermaid
flowchart TB
    Click["Play saved dictionary / sentence source"] --> Resolve["Resolve authorized current source/revision
normalize text + language"]
    Resolve --> Reuse{"Approved equivalent recording
or active generation?"}
    Reuse -->|"Recording hit"| Playback["Fresh source/binding/inventory checks
private backend audio delivery"]
    Reuse -->|"In-flight"| Join["Join existing request for free"]
    Reuse -->|"Miss"| Short{"At most 10 words AND 100 code points?"}
    Short -->|"Yes, allowance available"| Admit["Atomic admission: recheck reuse, profile, source
pin capability funding, synthesis policy,
customer tariff and reviewed provider USD price"]
    Short -->|"No"| Quote["Exact expiring quote
reserves nothing"] --> Confirm["Learner confirms charge"] --> Admit
    Admit --> Hold["Reserve exact charge for a new paid job
no extra reservation for joined requests"]
    Hold --> Operator["Reserve full clip operator USD cost
shared action, account/day and global/day limits"]
    Operator --> Job[("Durable speech job + private object inventory")]
    Job --> Worker["Existing bounded worker
checked live-lease dispatch
submit once / poll known task"]
    Worker --> Expense["Record provider expense separately
character-based estimate or unknown"]
    Expense --> Audio["Validate complete bounded MP3/WAV
store private object"]
    Audio --> Success["Publish immutable recording
settle only inside billing deadline"] --> Playback
    Worker --> Failure["Definitive failure or billing deadline
release hold permanently"]
    Audio -->|"Late success after billing closure"| Retain["Retain reusable recording with no late debit"]
    Admin["Authorized admin confirmed erasure"] --> Delete["Revoke playback immediately
durable deletion of every object version"]
    Success --> Delete
    NoteText["Authorized Knowledge block/source text"] --> Narration["Private speech preview via existing engine"]
    Narration --> AudioGrant["Explicit copy to note-owned audio asset"]
    Upload["Bounded uploaded audio asset / verified duration"] --> STTGate{"Transcription controls and confirmation?"}
    STTGate -->|"Yes"| STTJob["Duration-metered fenced transcription job"] --> Transcript["Preview transcript; author applies to working note"]
    STTGate -->|"No"| STTBlocked["No provider dispatch"]
```

Recording reuse precedes today's default model selection. The first new paid
admission pays; cache hits and joined requests are free. Exhausted short-text free
allowance rejects a new admission rather than silently charging. Credits use the
same ledger as text work, but speech only settles after validated audio publication.
Quotes expire after five minutes; billing closes ten minutes after admission.
Known task recovery and retained late output do not reopen billing.

Capability policy can fund speech for the operator; existing conditional short-text
exemptions and unlimited accounts remain. Every new clip still needs reviewed provider
pricing and sufficient operator USD authorization, including free/unlimited work. Speech
is indivisible: an operator allowance too small for the full clip rejects admission.
Dispatch checks the current speech lease and billing/execution deadlines through the
restricted financial entry point. Provider expense is separate from the customer character tariff and remains visible
for failures or late output; character-derived cost is labelled estimated and ambiguous
upstream usage is unknown. Existing daily admission counters provide an additional
free-count and estimated-unit bound. Shared operator budgets span speech and text work.

Source/account removal revokes bindings and associations. Successful normalized
text/audio remains retained under ADR-0031, including text that may contain personal
data; retention is not an anonymization claim. Admin erasure handles object versions.
Provider URLs and canonical identities stay private. Standard development storage
is private versioned MinIO; fixtures are deterministic and do not prove pronunciation
quality. ADR-0040 retires the former owner-scoped dictionary-audio HTTP protocol, worker,
client feature and one-time migration command. Shared speech is the current path.
`SPEECH_PLAYBACK_ENABLED` and `SPEECH_GENERATION_ENABLED` gate it; retained
`DICTIONARY_AUDIO_*` names configure its current provider/storage/profile/budgets
and are not evidence of an executable old protocol.

Migration 0074 locks and refuses nonempty old inventory before dropping the three
obsolete assets/jobs/bindings tables. The physical `dictionary_audio_blobs` byte
table remains owned by speech for the live PostgreSQL test-storage adapter; its
name does not make the stored references obsolete. No remote-object deletion is
implied. Current retained key/provider/storage configuration protects pending
tasks and reusable recordings.

Knowledge narration supplies source-bound private previews through the existing speech
engine, then explicitly copies accepted bytes into a note-owned audio grant. It is not a
global arbitrary-text synthesis endpoint. Uploaded Knowledge audio uses a separate
transcription path: verified source duration is a native meter, distinct from token or
character accounting. Dispatch is fail-closed until code-owned processing controls,
reviewed pricing/tariff, bounded confirmation, a live worker observation and current
source/lease authority all exist. A usable transcript can have unknown provider expense;
late/cancelled work cannot publish it. Remote video playback is outside this processing
path and does not imply transcript acquisition.

The worker coordinator now alternates dictionary generation with shared speech and, when
enabled, transcription.

Canonical content proposals now store a Knowledge v2 `body`; snippet resolution
and worker authority traverse its typed learningBlock nodes instead of a separate
blocks array. Proposal, branch, source and owner checks remain required, and removal
still revokes proposal-bound speech. Private generation artifacts do not become
speech read authority. This source-shape migration and the shared accounting SQL
changes do not alter the speech reuse, indivisible admission, deadline or settlement
relationships reviewed above.

The deletion transaction rechecks the operator’s active owner membership, verified account and fresh session before locking any recording. A revoked session cannot mark a recording for deletion or trigger an object-storage delete.

## Sources

- [apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts](../../apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts)
- [apps/backend/src/modules/speech/infrastructure/persistence/drizzle/recording-deletions.ts](../../apps/backend/src/modules/speech/infrastructure/persistence/drizzle/recording-deletions.ts)

- [Canonical proposal snippet resolution](../../apps/backend/src/modules/speech/infrastructure/knowledge-snippet-source.ts).
- [Live speech source authority](../../apps/backend/src/modules/speech/infrastructure/knowledge-speech-worker-authority.sql).

- [apps/backend/src/modules/speech/application/speech-service.ts](../../apps/backend/src/modules/speech/application/speech-service.ts)
- [apps/backend/src/modules/speech/application/speech-worker.ts](../../apps/backend/src/modules/speech/application/speech-worker.ts)
- [apps/backend/src/modules/speech/composition.ts](../../apps/backend/src/modules/speech/composition.ts)
- [apps/backend/src/modules/speech/infrastructure/drizzle-speech-store.ts](../../apps/backend/src/modules/speech/infrastructure/drizzle-speech-store.ts)
- [apps/backend/src/modules/ai-credits/application/ai-credit-participant.ts](../../apps/backend/src/modules/ai-credits/application/ai-credit-participant.ts)
- [apps/backend/src/modules/speech/infrastructure/audio/speech-provider-registry.ts](../../apps/backend/src/modules/speech/infrastructure/audio/speech-provider-registry.ts)
- [apps/backend/src/infrastructure/worker/dictionary-worker-command.ts](../../apps/backend/src/infrastructure/worker/dictionary-worker-command.ts)
- [compose.yaml](../../compose.yaml)
- [docs/adr/0031-shared-pronunciation-and-retained-recordings.md](../../docs/adr/0031-shared-pronunciation-and-retained-recordings.md)
- [docs/adr/0032-model-price-revisions-and-speech-settlement.md](../../docs/adr/0032-model-price-revisions-and-speech-settlement.md)
- [docs/adr/0034-speech-model-adapter-registration.md](../../docs/adr/0034-speech-model-adapter-registration.md)
- [apps/web/src/fsd/features/speech-playback/api/speech-api.ts](../../apps/web/src/fsd/features/speech-playback/api/speech-api.ts)
- [apps/backend/src/modules/speech/domain/speech-policy.ts](../../apps/backend/src/modules/speech/domain/speech-policy.ts)
- [docs/adr/0040-preproduction-owner-scoped-audio-retirement.md](../../docs/adr/0040-preproduction-owner-scoped-audio-retirement.md)
- [apps/backend/drizzle/0074_retire_dictionary_audio.sql](../../apps/backend/drizzle/0074_retire_dictionary_audio.sql)
- [apps/backend/src/modules/speech/infrastructure/blob-schema.ts](../../apps/backend/src/modules/speech/infrastructure/blob-schema.ts)
- [apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-environment.ts](../../apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-environment.ts)
- [apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-adapters.ts](../../apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-adapters.ts)
- [apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-budget.ts](../../apps/backend/src/modules/speech/infrastructure/audio/dictionary-audio-budget.ts)

- [docs/adr/0045-action-accounting-and-provider-expenses.md](../adr/0045-action-accounting-and-provider-expenses.md)

- [apps/backend/src/modules/speech/infrastructure/speech-accounting.ts](../../apps/backend/src/modules/speech/infrastructure/speech-accounting.ts)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-operator-budget-participant.ts](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-operator-budget-participant.ts)

- [apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql](../../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/worker-financial-authority.sql)
- [apps/backend/src/modules/speech/infrastructure/knowledge-speech-lifecycle.ts](../../apps/backend/src/modules/speech/infrastructure/knowledge-speech-lifecycle.ts)
- [apps/backend/src/modules/knowledge/application/transcription-job-service.ts](../../apps/backend/src/modules/knowledge/application/transcription-job-service.ts)
- [apps/backend/src/modules/knowledge/composition/transcription-job.ts](../../apps/backend/src/modules/knowledge/composition/transcription-job.ts)
- [apps/backend/src/modules/knowledge/infrastructure/transcription-worker-readiness.ts](../../apps/backend/src/modules/knowledge/infrastructure/transcription-worker-readiness.ts)
- [docs/adr/0050-interactive-workbook-content-and-learning-boundaries.md](../adr/0050-interactive-workbook-content-and-learning-boundaries.md)
- [apps/backend/src/modules/speech/infrastructure/source-resolver.ts](../../apps/backend/src/modules/speech/infrastructure/source-resolver.ts)
- [apps/backend/src/modules/speech/infrastructure/audio/safe-audio-download.ts](../../apps/backend/src/modules/speech/infrastructure/audio/safe-audio-download.ts)
- [apps/backend/src/modules/knowledge/infrastructure/persistence/drizzle/transcription-context.ts](../../apps/backend/src/modules/knowledge/infrastructure/persistence/drizzle/transcription-context.ts)
- [docs/adr/0049-native-provider-pricing-and-accounting.md](../../docs/adr/0049-native-provider-pricing-and-accounting.md)
- [docs/adr/0051-duration-based-transcription-accounting.md](../../docs/adr/0051-duration-based-transcription-accounting.md)
