# AC-2 worker configuration and Mastra verification

Base 77c29c06, uncommitted feature 077. Source identities on this verification run include worker command c20ab483012863, worker environment 8a4c1532609dd7, API environment b601d141bcdb6e, administration store 392844abe7bd45, selection policy 6413953fc54544, standalone SDK logger e5e8670f0474ea and worker command test 9fcd8343c0e6db (SHA-256 prefixes).

## Changes

- B1. The API and dictionary worker share the 32-byte UTF-8 secret schema and production placeholder check. Worker startup validates before opening the database for either command. Speech, Texts and conversation compositions receive the same validated secret. The web Playwright fixture supplies its API key to both worker variants. Deployment Compose already requires one variable for both services and admin E2E already shares a single fixture environment. The example env, worker operations guide and release troubleshooting now explain key provisioning.
- B5. Validated loaders own speech release revisions, sentence format, Texts/Knowledge admissions, trusted provider availability, credit enforcement and media decoder confinement. The deployment snapshot is injected into administration persistence, and transaction-scoped AI admission receives an explicit policy. Releases can disable new admissions while compatible workers drain. The decoder confines readiness and execution using the same policy and passes only PATH/LANG into the child. The backend module lint guards future ambient env reads.
- Mastra. All seven audited standalone factories use one logger adapter. ESLint tests require both dot and computed property usage to stay in the adapter. Harness activation and its process configuration now live in config. Review of the tutor found both admission and the runtime agent use the checked-in prompt. A common instruction builder now constructs the bytes used by both. The planner retains its separately budgeted first dispatch.

## Results

- 229/229 passed across 18 backend Vitest files. Run with `pnpm --filter @languon/backend exec vitest run` and the following files relative to the backend. Brace notation identifies files selected by the shell.

    ```text
    tests/unit/infrastructure/worker/{dictionary-worker-command,dictionary-worker-environment,sentence-worker-runtime}.test.ts
    tests/unit/config/environment.test.ts
    src/config/speech-rollout-environment.test.ts
    src/modules/conversations/application/tutor-context-budget.test.ts
    src/modules/conversations/infrastructure/ai/{tutor-planner-budget,contextual-tutor-runner}.test.ts
    tests/unit/modules/{learning/infrastructure/sentence-ai-provider,text-ai/text-ai-probe-executor,texts/texts-provider,text-ai/infrastructure/text-ai-pricing-rollout,text-ai/infrastructure/texts-admission-gate,text-ai/infrastructure/knowledge-admission-gate}.test.ts
    src/modules/learner-portraits/infrastructure/ai/learner-interviewer.test.ts
    tests/unit/mastra/development-server-policy.test.ts
    src/modules/speech/infrastructure/audio/{prepare-listening-recording,listening-recording}.test.ts
    ```

    The worker command suite passed again (7/7) after moving local-file loading back under the CLI's sanitized error handler. Tests cover missing, empty and short keys with a valid independent audio key, unavailable database connection calls, exact byte-based equality and rejected production placeholders. The suite assigns fake transport only.

- A fresh private local PostgreSQL 17.12 server on 127.0.0.1:55774 ran 11/11 selected real persistence cases with 74 unrelated cases filtered out. Test harnesses reset only the newly created `languon_auth_077_final_test` database and applied the project migrations. The owned server was stopped after completion. Run with `pnpm --filter @languon/backend exec vitest run --no-file-parallelism` using the files and title filter below.

    ```text
    tests/integration/database/administration-store.test.ts
    tests/integration/modules/text-ai/text-ai-preferences.test.ts
    tests/integration/modules/dictionaries/infrastructure/dictionary-card-authoring-generation-store.test.ts
    tests/integration/modules/learning/infrastructure/drizzle-sentence-stores.test.ts
    -t 'versions dictionary AI settings|worker observations without exposing|concurrent dictionary AI settings writer|atomically manages AI credit policy|defaults? and retired explicit|selection.*without an approved server|disables choices when routing|rejects new accounted admissions|pins the active AI revision at admission|Feature052 settles a bounded sentence action|persists an unavailable-model failure'
    ```

    The first native PostgreSQL 16.3 attempt failed during enum migrations. On 17 the initial run exposed an obsolete expectation for the retired Kie model. The corrected test expects Kie unavailable, exercises the reachable/unverified result with active EvoLink, verifies one persisted observation per catalog model, and changes process flags after composition to prove startup snapshot isolation.

- `node --test scripts/eslint-backend-boundaries.test.mjs` passed all three tests on the verified selection, including the SDK guard. The backend TypeScript check passed. Scoped ESLint and Prettier passed across the touched files. `pnpm user-flow:e2e -- check release-deployment-platform` and `pnpm docs:user-flows:check` passed, covering 38 guide mappings and 16 validator tests.
- The deployment overlap suite passed 13 deterministic tests. The opt-in Docker role-grant case and full Docker release rehearsal did not run. Docker's local engine was unreachable. The deployment configuration already requires this key and its success/rollback procedure is unchanged.
- Baseline and final `pnpm dev:doctor -- --phase configuration` could not inspect the existing local development database, including with sandbox-approved loopback access. Final diagnostic returned ECONNREFUSED. No live provider dispatch was made. See the overall feature evidence for production-composition selections and final static gates.

## B5 final routing and decoder composition

The API and dictionary worker construct one text availability policy from validated process configuration. Dictionary/document stores, text preferences and selections, text jobs, sentence practice and preparation, Knowledge sentence generation, conversations and interview admission receive that policy. Route fingerprints use the same actual provider credentials as the corresponding adapters. The API and worker use the same gate for deployed text tariff admission, including both API and worker version declarations. The speech decoder receives one validated confinement and executable-search configuration for readiness checks and all clips.

The production OpenAPI, worker command and configuration, routing rollout, dictionary construction and real ffmpeg selections passed 101/101 across nine files. The added startup test checks that API and worker produce identical fingerprints for the same credential, preserve their original configuration after input mutation and change the fingerprint after restarting with a rotated key. All sixteen backend architecture checks passed, including rejected persistence imports of route factories and runtime configuration loaders. Type-only dependencies are allowed.

The full PostgreSQL 17.12/Redis selection for model preferences, authenticated dictionary admission and listening playback passed 14/14. To reproduce, use the disposable fixture and run `pnpm --filter @languon/backend exec vitest run` with `tests/integration/modules/text-ai/{text-ai-preferences.test.ts,user-ai-model-preferences.journeys.test.ts}` and `tests/integration/modules/speech/listening-recording-queue.test.ts`.

Five additional PostgreSQL cases passed across dictionary authoring, sentence practice, conversation accounting and portrait persistence. They cover pinning an admitted revision across configuration changes, rejecting unavailable routing before a write, generating and checking a sentence through the composed routes and worker, and rolling back a failed interview admission. The title-filtered selection excluded 57 other cases.

## Deterministic Mastra playground follow-up

On the integrated feature based on 77c29c06, the tutor model and registration files reproduced 24 failures out of 30. The deterministic model authored persisted block fields after production moved to compact, activity-specific provider responses. The listening tests supplied reading passages and the registration fixture expected 19 tools. The repaired provider returns source bindings and educational content. Production assigns identities, compiles keys and validates published proposals. The tests cover all 22 catalog tools, including three listening activities backed by a prepared synthetic audio transcript.

The disposable journey exposed two additional faults behind the focused model tests. Internal validation IDs crossed the strict Studio diagnostics schema, and synthetic accounting IDs reached durable financial receipt persistence. The harness now projects the allowed diagnostic fields, uses the production one-shot authoring path for deterministic sessions, and persists their fenced proposals and tutor memory with synthetic accounting. Live workflow accounting forwards structured validation. Direct Studio tools use the production gate to bind validation IDs to calls and the publication transaction.

- 63/63 passed with `pnpm --filter @languon/backend exec vitest run src/modules/development-harness/infrastructure/mastra/tutor-playground-model.test.ts tests/unit/mastra/tutor-playground-registration.test.ts tests/unit/mastra/development-server-policy.test.ts tests/unit/modules/development-harness`.
- `node scripts/run-mastra-playground-e2e.mjs` passed the test covering both mapped scenarios against a new PostgreSQL 17 Docker container (11.93 seconds in the test body). The test requires two exercises rooted in the exact earlier vocabulary proposal, a zero-action synthetic account, blocked dispatch with unconfigured live routing, recorded provider expenses using a configured live adapter with stub transport, and exactly one accepted durable receipt for its direct grammar tool. No paid provider request is part of this proof.
- `pnpm user-flow:e2e -- check mastra-agent-development-harness` validated the mapping. `pnpm --filter @languon/backend typecheck` passed. ESLint and Prettier passed on the touched harness and journey files. The module README names both the production tool factory tests and the disposable journey for subsequent changes.
- SHA-256 prefixes for this selection are service `d0372883a8da`, exercise provider fixture `178c5065265f`, model tests `11105aba6c2d`, registration `b6a3e7282a56`, and mapped journey `7599f5743f82`.
