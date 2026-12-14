import { resolve } from 'node:path';

/** Reviewed, disjoint selections; the compatibility aggregate retains every suite. */
export const backendExecutionGroups = Object.freeze({
    conversation: Object.freeze([
        'src/modules/conversations/application/exercise-activity-allocation.test.ts',
        'src/modules/conversations/application/conversation-block-references.test.ts',
        'src/modules/conversations/infrastructure/ai/exercise-activities.test.ts',
        'src/modules/conversations/infrastructure/ai/exercise-authoring-context.test.ts',
        'src/modules/conversations/infrastructure/ai/exercise-source-resolution.test.ts',
        'tests/integration/modules/conversations/conversation-accounting.test.ts',
        'tests/integration/modules/conversations/conversation-action-accounting.test.ts',
        'tests/integration/modules/conversations/generation-checkpoint-accounting.test.ts',
        'tests/integration/modules/conversations/conversation-production-execution.test.ts',
        'src/modules/conversations/infrastructure/ai/contextual-tutor-runner.test.ts',
        'src/modules/conversations/infrastructure/ai/conversation-memory-storage.test.ts',
        'src/modules/conversations/infrastructure/ai/tutor-request-execution.test.ts',
        'src/modules/conversations/infrastructure/ai/learning-content-authoring.test.ts',
        'src/modules/conversations/infrastructure/ai/learning-block-revision-wire.test.ts',
        'src/modules/conversations/application/learning-content-presentation.test.ts',
        'src/modules/conversations/application/learning-content-transport.test.ts',
        'src/modules/conversations/application/learning-content-output-capacity.test.ts',
        'src/modules/conversations/application/learning-content-batches.test.ts',
        'src/modules/conversations/application/learning-content-batch-results.test.ts',
        'src/modules/conversations/infrastructure/ai/learning-content-batching.test.ts',
        'src/modules/conversations/infrastructure/ai/tutor-history-context.test.ts',
        'src/modules/conversations/infrastructure/ai/tutor-history-tool.test.ts',
        'src/modules/conversations/infrastructure/ai/tutor-planner-budget.test.ts',
        'src/modules/conversations/application/learning-content-registry.test.ts',
        'src/modules/conversations/application/learning-block-revision.test.ts',
        'src/modules/conversations/infrastructure/ai/learning-content-operations.test.ts',
        'src/modules/conversations/application/tutor-request-sources.test.ts',
        'src/modules/conversations/infrastructure/ai/accounted-tutor-model.test.ts',
        'src/modules/learner-portraits/infrastructure/ai/learner-interviewer.test.ts',
        'src/modules/learner-portraits/infrastructure/ai/validated-interview-accounting.test.ts',
        'tests/integration/modules/conversations/conversation-store.test.ts',
    ]),
    knowledge: Object.freeze([
        'src/modules/knowledge/infrastructure/ai/exercise-evaluation-provider.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/block-copy-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/media-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/library-copy.database.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/workbook-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/learning-epochs.database.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/vocabulary-practice-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/private-translation.database.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/block-field-actions.database.test.ts',
        'tests/integration/modules/knowledge/knowledge-account-purge.test.ts',
        'tests/integration/modules/knowledge/knowledge-learning-purge.test.ts',
    ]),
    dictionary: Object.freeze([
        'tests/integration/modules/dictionaries/infrastructure/dictionary-worker-version-overlap.test.ts',
        'tests/unit/modules/dictionaries/infrastructure/generation-completion-usage.test.ts',
        'tests/integration/modules/dictionaries/infrastructure/dictionary-batch-provider-admission.test.ts',
        'tests/unit/modules/text-ai/infrastructure/dictionary-router-gateway-runtime.test.ts',
        'tests/integration/database/dictionary-worker-accounting-role.test.ts',
        'tests/integration/modules/dictionaries/infrastructure/dictionary-card-authoring-generation-store.test.ts',
    ]),
    text: Object.freeze([
        'tests/integration/modules/texts/text-selection.test.ts',
        'tests/integration/modules/texts/texts-job-store.test.ts',
    ]),
    sentence: Object.freeze([
        'tests/integration/modules/learning/sentence-library-preparation.integration.test.ts',
        'tests/integration/modules/learning/infrastructure/drizzle-sentence-stores.test.ts',
        'tests/integration/modules/learning/infrastructure/sentence-worker-role.test.ts',
        'tests/unit/infrastructure/worker/sentence-worker-runtime.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-free-store.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-paid.database.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-private-retention.database.test.ts',
    ]),
    speech: Object.freeze([
        'tests/integration/modules/speech/native-speech-accounting.test.ts',
        'tests/unit/modules/speech/native-speech-provider-observation.test.ts',
        'tests/integration/modules/speech/openrouter-speech-execution.test.ts',
        'tests/unit/modules/speech/openrouter-speech-provider.test.ts',
        'tests/unit/modules/speech/openrouter-speech-configuration.test.ts',
        'tests/unit/modules/dictionaries/infrastructure/audio-adapters.test.ts',
        'tests/integration/modules/speech/speech-accounting.test.ts',
        'tests/integration/modules/speech/knowledge-speech-execution.test.ts',
        'tests/integration/modules/speech/listening-recording-queue.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/transcription-store.database.test.ts',
        'src/modules/knowledge/infrastructure/persistence/drizzle/transcription-admin-store.test.ts',
        'tests/unit/modules/speech/speech-worker.test.ts',
    ]),
    'shared-invariants': Object.freeze([
        'tests/integration/database/job-accounting-upgrade.test.ts',
        'tests/integration/database/native-provider-pricing.test.ts',
        'tests/integration/database/native-financial-admission.test.ts',
        'tests/integration/database/ai-accounting.test.ts',
        'tests/unit/modules/ai-credits/interface/provider-prices.routes.test.ts',
        'tests/integration/database/native-call-monetary-authority.test.ts',
        'tests/integration/modules/text-ai/native-text-pricing-execution.test.ts',
        'tests/integration/modules/text-ai/native-probe-pricing.test.ts',
        'tests/unit/modules/text-ai/infrastructure/native-provider-observations.test.ts',
        'tests/unit/modules/admin-mcp/native-price-verification.test.ts',
        'tests/unit/modules/ai-credits/infrastructure/native-text-expense.test.ts',
        'src/modules/ai-credits/domain/native-provider-pricing.test.ts',
        'src/modules/ai-credits/infrastructure/pricing/provider-price-sources.test.ts',
        'tests/integration/database/model-price-actualization.journeys.test.ts',
        'tests/integration/modules/text-ai/text-ai-probes.test.ts',
        'tests/integration/modules/text-ai/text-ai-routing.test.ts',
        'tests/integration/modules/text-ai/user-ai-model-preferences.journeys.test.ts',
        'tests/unit/modules/text-ai/infrastructure/gateway-provider-adapters.test.ts',
        'tests/unit/infrastructure/probe-flow-registry.test.ts',
        'tests/unit/modules/text-ai/text-ai-probe-service.test.ts',
        'tests/unit/modules/text-ai/text-ai-probe-executor.test.ts',
        'tests/unit/modules/administration/interface/http/admin-text-ai-probe.routes.test.ts',
        'tests/unit/config/text-ai-probe-environment.test.ts',
        'tests/unit/modules/text-ai/infrastructure/provider-runtime-observer.test.ts',
        'tests/integration/database/provider-minimum-cost.test.ts',
        'tests/unit/modules/text-ai/run-pinned-fallback.test.ts',
        'tests/integration/modules/users/infrastructure/drizzle-account-purge-store.test.ts',
        'tests/integration/modules/users/infrastructure/recovery/account-deletion-recovery-store.test.ts',
    ]),
});

export const backendExecutionFiles = Object.freeze(
    Object.values(backendExecutionGroups).flat(),
);

/** Required incident regressions cannot disappear behind an aggregate passing count. */
export const requiredBackendScenarios = Object.freeze([
    {
        file: 'tests/integration/modules/text-ai/user-ai-model-preferences.journeys.test.ts',
        titles: [
            'hides model identities, persists exact budgets, rejects selection and pins server-owned execution through real auth and PostgreSQL',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/block-field-actions.database.test.ts',
        titles: [
            'evaluates a private saved attempt through the real SDK and fenced publication (restricted=false)',
            'evaluates a private saved attempt through the real SDK and fenced publication (restricted=true)',
            'persists usable field suggestion through real SDK and settlement (restricted=false)',
            'persists usable field suggestion through real SDK and settlement (restricted=true)',
            'runs a bilingual-text field generate through the real bounded worker',
            'runs a bilingual-text field check through the real bounded worker',
            'rejects dispatched exercise feedback after material change without learner charge or publication',
            'rejects dispatched exercise feedback after share revoked without learner charge or publication',
        ],
    },
    {
        file: 'tests/integration/modules/conversations/conversation-accounting.test.ts',
        titles: [
            'preserves reduced quotes and minimum output admission when reserving block continuation',
            'rejects a true irreducible minimum before a quote or action hold',
            'allows compactable history bounds while admitting the phase-one current input',
        ],
    },
    {
        file: 'src/modules/conversations/infrastructure/ai/tutor-request-execution.test.ts',
        titles: [
            'patches a multi-component pending brief without dropping unchanged tasks',
            'generates all 50 shopping terms in bounded calls and persists one complete vocabulary proposal',
            'copies every selected multimedia block directly from the authorized source',
            'does not publish when an exact selected copy source is unavailable',
            'keeps a near-limit older pending source out of a changed-editor plan and restores it exactly for authoring',
            'generates Russian-guided six-word vocabulary then retrieves all exact words for typed follow-up exercises',
        ],
    },
    {
        file: 'tests/integration/modules/conversations/conversation-production-execution.test.ts',
        titles: [
            "'operator' 'success' 'append' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'success' 'append' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'operator' 'failure' 'append' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'failure' 'append' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'operator' 'success' 'update' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'success' 'update' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'operator' 'success' 'multi-update' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'success' 'multi-update' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'operator' 'success' 'append' with 'changed-fingerprint' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'success' 'append' with 'failed' diagnostics survives admission through the default worker and SDK without widening its budget",
            "'customer' 'recover' 'append' with 'missing' diagnostics survives admission through the default worker and SDK without widening its budget",
            'admits a 50-entry applied vocabulary draft and a following 10-entry request at the production 64k boundary',
            'rejects an irreducibly escaped editor before holding or queueing work',
            'runs one observational-memory preparation before planner and a source-read answer without rewriting persisted history',
        ],
    },
    {
        file: 'tests/integration/modules/conversations/conversation-store.test.ts',
        titles: [
            'retains typed proposals separately and applies only to the frozen owner working branch without publishing',
            'updates only an unchanged target and copies a stale update separately with fresh identities',
            'fences selected update identities in the repository and privileged SQL boundary',
            'captures exercise source passages and copies stale grounding independently',
            'keeps the complete admitted user envelope immutable through the real memory port',
            'rejects prior assistant segment and row rewrites while allowing current-turn memory updates',
            'never serializes resolved model credentials through the real observational-memory port',
        ],
    },
    {
        file: 'src/modules/conversations/infrastructure/ai/conversation-memory-storage.test.ts',
        titles: [
            'keeps resolved model credentials out of actual SDK observational-memory initialization and updates',
            'projects older unsafe config on read and never copies it into subsequent metadata writes',
        ],
    },
    {
        file: 'src/modules/conversations/infrastructure/ai/contextual-tutor-runner.test.ts',
        titles: [
            'retains authorized source tools across sequential turns and pre-answer observation',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-private-retention.database.test.ts',
        titles: [
            'retains live-authorized app history after completed, failed and cancelled parent bodies are physically scrubbed',
            'deletes source-bound links on permanent note deletion while an independently copied note keeps its own private job',
            'erases a purged actor private source on a foreign note and preserves another actor independent material',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/transcription-admin-store.test.ts',
        titles: [
            'pins actual credential review privately and exposes only the attestation time and evidence',
            'replays an identical published operation without creating another revision or audit',
        ],
    },
    {
        file: 'tests/integration/modules/learning/infrastructure/sentence-worker-role.test.ts',
        titles: [
            'claims, dispatches, settles and publishes through least privilege grants',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/library-copy.database.test.ts',
        titles: [
            'copies bilingual text with new identities and atomically appends while preserving manual pairs',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/workbook-store.test.ts',
        titles: [
            'rejects owner workbook copies with draft members atomically while shared copies expose only saved material',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/block-copy-store.test.ts',
        titles: [
            'previews dependency closure and copies hints/audio with fresh identities and independent lifetime',
            'rejects foreign working sources, missing blocks and stale destinations without changing the draft',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/media-store.test.ts',
        titles: [
            'isolates drafts and foreign IDs, publishes only saved media, revokes playback live',
            'grants copied media independent ownership and deletes bytes only after the last copy disappears',
        ],
    },
    {
        file: 'tests/integration/modules/speech/knowledge-speech-execution.test.ts',
        titles: [
            'authorizes immutable branches, isolates private cache and explicitly copies preview audio to owned media',
            'persists technical failure without a customer charge and permits source cleanup',
            'restricts private narration account erasure to its due fenced purge lease',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/transcription-store.database.test.ts',
        titles: [
            'publishes a usable transcript and settles once after normal',
            'publishes a usable transcript and settles once after rollback',
            'publishes a usable transcript and settles once after lost acknowledgement',
            'publishes a usable transcript and settles once after repeated rollback',
            'blocks dispatch without code-owned processing approval despite valid billing and credentials',
            'retains issued receipt identity and rejects foreign observations or changed replay',
            'runs the real worker with deployed restricted grants and refuses raw media and forged receipts',
            'serializes confirmed admission against permanent source deletion without deadlock or stranded holds',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/learning-epochs.database.test.ts',
        titles: [
            'A → B → restored A never resurrects a previous attempt revision',
            'copies start independent epochs and source deletion cascades only source history',
            'epoch updates roll back with failed publication and constraints reject invalid counters',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-free-store.test.ts',
        titles: [
            'privately seeds prepared examples, replays next and records free reveals without an AI check',
            'keeps learner history private and unavailable after revocation',
            'keeps historical reviews outdated across material changes and deletes them with source',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/knowledge-sentence-paid.database.test.ts',
        titles: [
            'uses the existing provider and financial engine for private generation v1 and answer feedback',
            'uses the existing provider and financial engine for private generation v2 and answer feedback',
            'rejects revoked reads and settles a deleted source while an old worker fence cannot publish',
            'quiesces foreign-reader sentence jobs for a due source-owner purge while independent copies survive',
            'publishes private exercises under the deployment worker role and denies sheet editing',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/vocabulary-practice-store.test.ts',
        titles: [
            'uses existing projections with no library publication and isolates each learner behind live shared access',
            'allows only latest-session latest-entry Undo and keeps retries idempotent',
            'does not resurrect mastery when published vocabulary changes A to B to A',
        ],
    },
    {
        file: 'src/modules/knowledge/infrastructure/persistence/drizzle/private-translation.database.test.ts',
        titles: [
            'isolates actor overlays, hides stale source fingerprints, and denies revoked grants',
            'pins verified source text/segment identity and bills the requester without accepting authored substitutions',
            'pins the selected private translation through preview/publication and keeps the saved Text independent',
            'erases an actor private overlays on another owner source without deleting its content',
        ],
    },
    {
        file: 'tests/integration/modules/texts/texts-job-store.test.ts',
        titles: [
            'executes a private shared-note translation through the real SDK and persists only the requesting actor overlay (restricted=false)',
            'executes a private shared-note translation through the real SDK and persists only the requesting actor overlay (restricted=true)',
        ],
    },
    {
        file: 'tests/integration/modules/knowledge/knowledge-account-purge.test.ts',
        titles: [
            'erases owner content and foreign-source learner state under a due lease while preserving independent copies',
        ],
    },
    {
        file: 'tests/integration/modules/knowledge/knowledge-learning-purge.test.ts',
        titles: [
            'fences and refunds foreign-reader work on deleted sources, removes actor work, and preserves independent copies',
        ],
    },
    {
        file: 'tests/integration/database/job-accounting-upgrade.test.ts',
        titles: [
            'blocks pending historical holds and jobs, then preserves released funds and terminal receipts on upgrade',
        ],
    },
    {
        file: 'tests/integration/modules/dictionaries/infrastructure/dictionary-worker-version-overlap.test.ts',
        titles: [
            'requires selection-capable workers for current unbilled admissions and creates no wallet reservation',
            'rejects attempts to convert an unaccounted job into retired per-attempt billing',
        ],
    },
    {
        file: 'tests/integration/database/native-financial-admission.test.ts',
        titles: [
            'rejects an uncovered later dispatch gap before admitting an attempt or issuing HTTP receipts',
            'admits a covered price transition and pins the complete exclusive action deadline horizon',
            'preserves extreme native credit evidence while settling unrepresentable USD cost as unknown',
            'rejects incompatible native text meters in SQL even when TypeScript admission is bypassed',
        ],
    },
    {
        file: 'tests/integration/modules/text-ai/native-text-pricing-execution.test.ts',
        titles: [
            'retains raw reported cost checkpoint when SDK aggregate token usage is absent',
            'reuses the observed remainder for two sequential SDK calls instead of reserving both full envelopes',
            'rejects missing, foreign and duplicate receipt sets without losing the real checkpoint',
            'preserves an incurred reported-cost overrun and blocks the next SDK dispatch before HTTP',
            ...['deepseek', 'evolink'].flatMap((provider) =>
                ['operator', 'customer'].flatMap((funding) =>
                    ['success', 'failure'].map(
                        (outcome) =>
                            `native '${provider}' '${funding}' '${outcome}' completes the production SDK and financial action path`,
                    ),
                ),
            ),
        ],
    },
    {
        file: 'tests/integration/modules/text-ai/native-probe-pricing.test.ts',
        titles: [
            'records the entire OpenRouter reported-cost overrun through the real SDK while failing the probe',
        ],
    },
    {
        file: 'tests/integration/modules/dictionaries/infrastructure/dictionary-card-authoring-generation-store.test.ts',
        titles: [
            'settles native namespaced card authoring through the production SDK with canonical expense and no flat projection',
            ...['operator', 'customer'].flatMap((funding) =>
                ['success', 'transport failure'].map(
                    (outcome) =>
                        `settles namespaced card authoring through the production SDK: ${funding} / ${outcome}`,
                ),
            ),
            'accepts circuit keys for every catalog model while preserving legacy keys and malformed-key guards',
        ],
    },
    {
        file: 'tests/integration/modules/speech/openrouter-speech-execution.test.ts',
        titles: [
            'completes Free operator-funded French speech through production composition without a customer tariff',
            'completes Paid customer-funded French speech and settles the exact held tariff once',
            'persists ambiguous transport failure with unknown provider expense and releases the Paid learner hold',
            'persists definitive HTTP rejection without charging the Paid learner or inventing provider spend',
            'persists Free operator-funded speech failure without a customer hold or charge',
            'renews the fenced storage lease after slow OpenRouter synthesis and publishes once across the original expiry',
            'rejects a expired storage owner before renewing or publishing',
            'rejects a replaced storage owner before renewing or publishing',
        ],
    },
]);

const backendSelections = Object.freeze({
    'ai-execution-contracts': {
        files: backendExecutionFiles,
        minimumTests: 463,
    },
    ...Object.fromEntries(
        Object.entries(backendExecutionGroups).map(([seam, files]) => [
            `ai-${seam}`,
            {
                files,
                minimumTests: files.reduce(
                    (sum, file) =>
                        sum +
                        Math.max(
                            1,
                            requiredBackendScenarios.find(
                                (entry) => entry.file === file,
                            )?.titles.length ?? 0,
                        ),
                    0,
                ),
            },
        ]),
    ),
    'dictionary-card-search-store': {
        files: [
            'tests/integration/modules/dictionaries/infrastructure/drizzle-dictionary-search.test.ts',
        ],
        minimumTests: 5,
    },
});

/** Add future crucial journeys here; every entry runs against fresh owned services. */
export const flows = [
    {
        id: 'setup-to-generation',
        minimumTests: 1,
        app: 'admin',
        file: 'setup-to-generation.journeys.spec.ts',
        grep: '.',
        prerequisite: 'empty-admin-database',
        env: { ADMIN_E2E_SETUP_JOURNEY: 'true' },
    },
    {
        id: 'admin-ai-catalog',
        minimumTests: 1,
        app: 'admin',
        file: 'admin-ai-catalog.journeys.spec.ts',
        grep: '.',
        prerequisite: 'empty-admin-database',
    },
    {
        id: 'admin-text-ai-routing',
        minimumTests: 2,
        app: 'admin',
        file: 'text-ai-routing.journeys.spec.ts',
        grep: '.',
        prerequisite: 'empty-admin-database',
        env: { ADMIN_E2E_SYNTHETIC_PROBES: 'true' },
    },
    {
        id: 'ai-provider-management',
        minimumTests: 1,
        app: 'admin',
        file: 'admin-user-management.journeys.spec.ts',
        grep: 'owner publishes routing tariffs and queued jobs retain their selected revisions',
        prerequisite: 'empty-admin-database',
    },
    {
        id: 'authentication',
        minimumTests: 3,
        app: 'web',
        file: 'auth.journeys.spec.ts',
        grep: '.',
        prerequisite: 'deterministic-web',
    },
    {
        id: 'admin-session-refresh',
        minimumTests: 3,
        app: 'admin',
        file: 'admin-user-management.journeys.spec.ts',
        grep: 'owner signs in, refreshes|refreshes expired admin access|expired recent-authentication window',
        prerequisite: 'empty-admin-database',
        env: { ADMIN_E2E_ACCESS_TOKEN_TTL: '60s' },
    },
    {
        id: 'dictionary-card-search',
        minimumTests: 1,
        app: 'web',
        file: 'dictionary-platform.journeys.spec.ts',
        grep: 'owner searches dictionary cards without losing focus$',
        prerequisite: 'deterministic-web',
    },
    {
        id: 'dictionary-generation',
        minimumTests: 1,
        app: 'web',
        file: 'dictionary-platform.journeys.spec.ts',
        grep: 'accounted batch desktop generation survives reload',
        prerequisite: 'deterministic-web',
    },
    {
        id: 'sentence-practice',
        minimumTests: 2,
        app: 'web',
        file: 'sentence-practice.journeys.spec.ts',
        grep: 'checks owner practice and gives a zero-credit reader|unavailable provider model keeps the answer',
        prerequisite: 'deterministic-sentence-services',
        env: { AUTH_E2E_SENTENCE_SERVICES: 'true' },
    },
    {
        id: 'text-generation',
        minimumTests: 2,
        app: 'texts',
        file: 'texts.journeys.spec.ts',
        grep: 'owner translates, saves|independent text keeps',
        prerequisite: 'deterministic-texts',
        dependsOn: ['setup-to-generation'],
    },
    {
        id: 'workbook-guide',
        minimumTests: 3,
        app: 'assistant',
        file: 'workbook-guide.journeys.spec.ts',
        grep: '.',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-document-embeds',
        minimumTests: 1,
        app: 'assistant',
        file: 'interactive-workbooks.journeys.spec.ts',
        grep: 'publishes website and image embeds and expands their saved previews',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'interactive-workbooks',
        minimumTests: 5,
        app: 'assistant',
        file: 'interactive-workbooks.journeys.spec.ts',
        grep: '.',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'exercise-history-reset',
        minimumTests: 1,
        app: 'assistant',
        file: 'interactive-workbooks.journeys.spec.ts',
        grep: 'erases one exercise and then all private exercise history across reloads',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'contextual-exercise-discovery',
        minimumTests: 1,
        app: 'assistant',
        file: 'interactive-workbooks.journeys.spec.ts',
        grep: 'discovers a local exercise preview and submits typed exercise and source mentions',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-large-vocabulary-generation',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        env: { CONTEXTUAL_VOCABULARY_WALLET_FIXTURE: 'customer' },
        grep: 'one hundred shopping words become one complete vocabulary proposal and survive explicit publication',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-generated-block-operations',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        env: { CONTEXTUAL_VOCABULARY_WALLET_FIXTURE: 'customer' },
        grep: 'an uninserted vocabulary proposal can be translated and either version inserted',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-partial-vocabulary-recovery',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        env: { CONTEXTUAL_VOCABULARY_WALLET_FIXTURE: 'customer' },
        grep: 'a paused vocabulary translation can insert 93 entries and finish the remaining seven',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-block-revision-copy',
        minimumTests: 1,
        app: 'assistant',
        file: 'interactive-workbooks.journeys.spec.ts',
        grep: 'reviews typed updates, accepts atomic field suggestions in side editors and evaluates private inline alternatives',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-reference-context-budget',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        grep: 'the workspace Text picker accepts exactly the reference limit and rejects the next whole reference',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-intent-content-generation',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        grep: 'capability replies stay in chat and mixed content generates one reviewed interactive proposal',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'knowledge-document-formatting',
        minimumTests: 1,
        app: 'assistant',
        file: 'knowledge-workspace.journeys.spec.ts',
        grep: 'Markdown proposals preserve rich document structure',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'chat-lifecycle',
        minimumTests: 1,
        app: 'assistant',
        file: 'contextual-assistant.journeys.spec.ts',
        grep: 'closing reconnects without duplicating',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'dictionary-chat-snippets',
        minimumTests: 1,
        app: 'assistant',
        file: 'contextual-assistant.journeys.spec.ts',
        grep: 'owned dictionary chat snippets preserve review, ordered reusable insertion and archival replacement$',
        prerequisite: 'deterministic-assistant',
    },
    {
        id: 'insufficient-credits',
        minimumTests: 1,
        app: 'portrait',
        file: 'learner-portrait.journeys.spec.ts',
        grep: 'zero credits show a focused visible error',
        prerequisite: 'deterministic-portrait-paid-policy',
        env: { LEARNER_PORTRAIT_TEST_PAID: 'true' },
    },
    {
        id: 'free-interview',
        minimumTests: 1,
        app: 'portrait',
        file: 'learner-portrait.journeys.spec.ts',
        grep: 'interview resumes, uses a deterministic',
        prerequisite: 'deterministic-portrait',
    },
    {
        id: 'speech-playback',
        minimumTests: 4,
        app: 'web',
        file: 'shared-pronunciation.journeys.spec.ts',
        grep: '.',
        prerequisite: 'deterministic-speech-services',
        dependsOn: ['ai-speech'],
    },
    {
        id: 'admin-mcp',
        minimumTests: 3,
        app: 'admin',
        file: 'admin-mcp.journeys.spec.ts',
        grep: '.',
        prerequisite: 'empty-admin-database',
        env: { ADMIN_E2E_MCP: 'true' },
    },
    ...Object.entries(backendSelections).map(([id, selection]) => ({
        id,
        minimumTests: selection.minimumTests,
        app: 'backend',
        files: [...selection.files],
        prerequisite: 'disposable-backend-production-execution',
    })),
];

export function selectFlows(args, registry = flows) {
    if (args[0] === '--') {
        args = args.slice(1);
    }

    validateRegistry(registry);
    if (args.includes('--list') && args.includes('--plan')) {
        throw new Error('Choose --list or --plan, not both');
    }

    const ids = [];
    for (let i = 0; i < args.length; i++) {
        if (['--list', '--plan'].includes(args[i])) {
            continue;
        }

        if (
            args[i] !== '--flow' ||
            !args[i + 1] ||
            args[i + 1].startsWith('--')
        ) {
            throw new Error(
                'Usage: [--list | --plan] [--flow <id> (repeatable)]',
            );
        }

        ids.push(args[++i]);
    }

    for (const id of ids) {
        if (!registry.some((flow) => flow.id === id)) {
            throw new Error(`Unknown critical flow: ${id}`);
        }
    }

    // Default remains the comprehensive gate. The aggregate covers seam dependencies
    // once; selecting a narrow flow must never pull in the aggregate implicitly.
    const catalog = !ids.length && args.includes('--list');
    const requested = registry.filter((flow) =>
        ids.length
            ? ids.includes(flow.id)
            : catalog ||
              !Object.keys(backendExecutionGroups).some(
                  (seam) => flow.id === `ai-${seam}`,
              ),
    );
    const aggregate =
        !catalog &&
        requested.find((flow) => flow.id === 'ai-execution-contracts');
    const selected = new Set();
    const ordered = [];
    const add = (flow) => {
        if (
            aggregate &&
            flow.app === 'backend' &&
            Object.keys(backendExecutionGroups).some(
                (seam) => flow.id === `ai-${seam}`,
            )
        ) {
            add(aggregate);

            return;
        }

        if (selected.has(flow.id)) {
            return;
        }

        for (const dependency of flow.dependsOn ?? []) {
            add(registry.find((entry) => entry.id === dependency));
        }

        selected.add(flow.id);
        ordered.push(flow);
    };

    for (const flow of requested) {
        add(flow);
    }

    return ordered;
}

function hasValidBackendSelection(flow) {
    return (
        Object.hasOwn(backendSelections, flow.id) &&
        Array.isArray(flow.files) &&
        flow.files.length === backendSelections[flow.id].files.length &&
        backendSelections[flow.id].files.every(
            (file, index) => flow.files[index] === file,
        ) &&
        flow.env === undefined &&
        flow.grep === undefined &&
        flow.file === undefined &&
        flow.minimumTests === backendSelections[flow.id].minimumTests
    );
}

function hasValidBrowserSelection(flow) {
    return (
        ['web', 'admin', 'texts', 'assistant', 'portrait'].includes(flow.app) &&
        /^[a-z-]+\.journeys\.spec\.ts$/.test(flow.file) &&
        Boolean(flow.grep)
    );
}

export function validateRegistry(registry = flows) {
    const ids = new Set();
    for (const flow of registry) {
        if (!/^[a-z][a-z0-9-]+$/.test(flow.id) || ids.has(flow.id)) {
            throw new Error('Invalid or duplicate critical flow id');
        }

        ids.add(flow.id);

        const validSelection =
            flow.app === 'backend'
                ? hasValidBackendSelection(flow)
                : hasValidBrowserSelection(flow);

        if (
            !validSelection ||
            !flow.prerequisite ||
            !Number.isSafeInteger(flow.minimumTests) ||
            flow.minimumTests < 1
        ) {
            throw new Error(`Incomplete critical flow: ${flow.id}`);
        }

        if (flow.grep) {
            new RegExp(flow.grep);
        }

        validateFeatureFlags(flow.env);
        if (flow.dependsOn !== undefined && !Array.isArray(flow.dependsOn)) {
            throw new Error(`Invalid dependencies: ${flow.id}`);
        }
    }

    if (!ids.size) {
        throw new Error('Critical flow registry cannot be empty');
    }

    const complete = new Set();
    const visiting = new Set();
    const visit = (flow) => {
        if (visiting.has(flow.id)) {
            throw new Error(`Cyclic critical flow dependency: ${flow.id}`);
        }

        if (complete.has(flow.id)) {
            return;
        }

        visiting.add(flow.id);
        for (const id of flow.dependsOn ?? []) {
            const dependency = registry.find((entry) => entry.id === id);
            if (!dependency) {
                throw new Error(`Unknown critical flow dependency: ${id}`);
            }

            visit(dependency);
        }

        visiting.delete(flow.id);
        complete.add(flow.id);
    };

    registry.forEach(visit);
}

/** Playwright exits zero for skips and expected failures; neither proves a critical flow. */
export function assertPassingReport(report, flow = { minimumTests: 1 }) {
    const tests = [];
    const visit = (suite) => {
        for (const spec of suite.specs ?? []) {
            tests.push(...spec.tests);
        }

        for (const child of suite.suites ?? []) {
            visit(child);
        }
    };

    for (const suite of report.suites ?? []) {
        visit(suite);
    }

    if (
        tests.length < flow.minimumTests ||
        report.errors?.length ||
        tests.some(
            (test) =>
                test.expectedStatus !== 'passed' ||
                test.status !== 'expected' ||
                !test.results?.length ||
                test.results.some((result) => result.status !== 'passed'),
        )
    ) {
        throw new Error(
            'Critical flow did not pass cleanly: missing required tests, skipped, interrupted, flaky, or failed results are not accepted.',
        );
    }

    return tests.length;
}

const featureFlags = {
    CONTEXTUAL_VOCABULARY_WALLET_FIXTURE: ['customer', 'operator'],
    ADMIN_E2E_MCP: ['true'],
    AUTH_E2E_SENTENCE_SERVICES: ['true'],
    ADMIN_E2E_SETUP_JOURNEY: ['true'],
    ADMIN_E2E_SYNTHETIC_PROBES: ['true'],
    ADMIN_E2E_ACCESS_TOKEN_TTL: ['60s'],
    LEARNER_PORTRAIT_TEST_PAID: ['true'],
};

export function validateFeatureFlags(flags = {}) {
    for (const [key, value] of Object.entries(flags)) {
        if (
            !Object.hasOwn(featureFlags, key) ||
            !featureFlags[key].includes(value)
        ) {
            throw new Error(
                `Unsafe critical flow environment override: ${key}`,
            );
        }
    }
}

/** Vitest JSON is checked independently of its exit code: skipped DB suites exit zero. */
export function assertPassingBackendReport(
    report,
    flow,
    backendRoot = resolve('apps/backend'),
) {
    const files = report.testResults;
    const expected = flow.files.map((file) => resolve(backendRoot, file));
    const assertions = Array.isArray(files)
        ? files.flatMap((file) => file.assertionResults ?? [])
        : [];

    if (
        requiredBackendScenarios
            .filter(({ file }) => flow.files.includes(file))
            .some(({ file, titles }) => {
                const result = files?.find(
                    (entry) => entry.name === resolve(backendRoot, file),
                );

                return titles.some(
                    (title) =>
                        !result?.assertionResults?.some(
                            (test) =>
                                test.title === title &&
                                test.status === 'passed',
                        ),
                );
            }) ||
        report.success !== true ||
        !Array.isArray(files) ||
        files.length !== expected.length ||
        new Set(files.map((file) => file.name)).size !== expected.length ||
        files.some(
            (file) =>
                !expected.includes(file.name) ||
                file.status !== 'passed' ||
                file.message ||
                !file.assertionResults?.length,
        ) ||
        !Number.isSafeInteger(report.numTotalTests) ||
        report.numTotalTests < flow.minimumTests ||
        report.numTotalTests !== assertions.length ||
        report.numPassedTests !== assertions.length ||
        [
            'numFailedTests',
            'numPendingTests',
            'numTodoTests',
            'numFailedTestSuites',
            'numPendingTestSuites',
        ].some((key) => report[key] !== 0) ||
        assertions.some(
            (test) =>
                test.status !== 'passed' ||
                test.failureMessages?.length ||
                test.meta?.criticalRetryCount !== 0 ||
                test.meta?.criticalRepeatCount !== 0 ||
                test.meta?.criticalExpectedFailure !== false,
        )
    ) {
        throw new Error(
            'Critical backend execution contracts did not pass cleanly: missing, unexpected, skipped, flaky, incomplete or failed tests are not accepted.',
        );
    }

    return assertions.length;
}
