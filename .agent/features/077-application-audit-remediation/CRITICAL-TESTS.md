# Critical execution evidence

## Selected seams

- **AC-2** — Run the OpenRouter production speech worker and listening claim paths against real storage with synthetic provider HTTP. Verify Free and Paid speech and retain queue/fencing coverage. The dictionary browser command starts the real dictionary process with the same synthetic dictionary HMAC key as its API.
- **AC-3** — Run production conversation completion and snippet execution, dictionary job admission and restricted-role accounting, text selection and persisted text jobs, sentence worker/store and Knowledge field settlement. Run real composed authentication and portrait HTTP journeys with a disposable Redis database to exercise owner/session authority and independent interview charging. Reuse the administration, MCP, navigation, model publication, allowance and conversation action SQL results reported in the backend architecture evidence if those source paths remain equivalent.
- **AC-4 and AC-5** — Run all three mapped browser authentication scenarios and representative dictionary owner, share, generation, search, and import/export journeys against actual Next.js and Hono. Check the selected web tests consume the shared session/HTTP implementations. Dedicated error boundary, Storybook, and remaining visible keyboard/theme observations are owned by the web UI stream.

The selections cover changed cross-module data, SDK, queue, and accounting paths. They exclude pure pricing-source actualization and model families whose wire contracts did not change. They run focused suites directly through the workspace runners and carry no named critical registry verdict.

## Infrastructure

Docker Desktop was installed but its daemon was unreachable. Started native PostgreSQL 17.12 and Redis 8.0.5 processes bound to loopback on distinct non-default ports. The latter was built from the official release source under a temporary directory. Guards confirmed a fresh PostgreSQL database named `languon_auth_077_critical_test` and Redis database `13` on newly started local instances. Each test process received only synthetic local configuration. Tests used deterministic responses and fixture identities. The harness stops its owned services at exit.

## Results

### E-CT1 · Production composition

Ran the following selection on a fresh PostgreSQL 17.12 database on port 55775 with Vitest file parallelism disabled. The 94 scenarios ran without skips or retries.

```sh
pnpm --filter @languon/backend exec vitest run \
  tests/integration/modules/conversations/conversation-production-execution.test.ts \
  tests/integration/modules/conversations/dictionary-snippet-production-execution.test.ts \
  tests/integration/modules/dictionaries/infrastructure/dictionary-batch-provider-admission.test.ts \
  tests/integration/database/dictionary-worker-accounting-role.test.ts \
  tests/integration/modules/speech/openrouter-speech-execution.test.ts \
  tests/integration/modules/speech/listening-recording-queue.test.ts \
  src/modules/knowledge/infrastructure/persistence/drizzle/transcription-store.database.test.ts
```

The first run passed 93 cases, including 8 Free/Paid OpenRouter speech cases, 2 listening recording cases, 20 transcription cases, 9 dictionary worker authority cases, 2 batch admissions, 5 dictionary-snippet executions and 47 conversation cases. One incident case returned `capacity_unavailable` before enqueueing. The audited base `77c29c06` reproduced the same failure at the same assertion using an isolated source archive and installed dependencies. The synthetic input price of 9 USD per million tokens drove affordable output to zero at the current conservative input bound. An isolated fixture at 8.30 USD per million leaves enough headroom for reduced output. The original test assertions then passed against both source snapshots. The production-price and budget policies were not modified by this fixture repair.

Reran just the corrected case with `pnpm --filter @languon/backend exec vitest run tests/integration/modules/conversations/conversation-production-execution.test.ts -t 'customer-quote'` on a fresh PostgreSQL 17.12 database on port 55788. One selected case passed. The filter excludes the other 47 conversation cases. Reports `/private/tmp/languon-077-tests-55775.json` and `/private/tmp/languon-077-tests-55788.json`. The same full seven-file command then passed all 94 cases together on fresh PostgreSQL 17.12 port 55802 after the final accounting and module assembly changes. Zero skipped, four minutes 29 seconds, report `/private/tmp/languon-077-tests-55802.json`.

### E-CT2 · HTTP, restricted roles and store invariants

```sh
pnpm --filter @languon/backend exec vitest run \
  tests/integration/modules/authentication/authentication-http-journey.test.ts \
  tests/integration/modules/learner-portraits/learner-portrait.journeys.test.ts \
  tests/integration/modules/dictionaries/dictionary-composed-routes.test.ts \
  tests/integration/modules/texts/text-selection.test.ts \
  tests/integration/modules/texts/texts-job-store.test.ts \
  tests/integration/modules/learning/infrastructure/drizzle-sentence-stores.test.ts \
  tests/integration/modules/learning/infrastructure/sentence-worker-role.test.ts \
  src/modules/knowledge/infrastructure/persistence/drizzle/block-field-actions.database.test.ts
```

PostgreSQL 17.12 port 55777 and Redis 8.0.5 port 56387. 95 passed, 33 failed, zero skipped in the initial run. Texts jobs and selection passed 36 of 36, sentences passed 36 of 36 including the restricted production worker role, Knowledge field actions passed 18 of 18 and the composed authentication HTTP journey passed 3 of 3. The old dictionary composed fixture passed 2 of 4. The 31 portrait cases failed after a hardcoded dictionary configuration revision conflicted with an already migrated revision. Running both affected files against base `77c29c06` with new PostgreSQL and Redis reproduced the initial failures (2 passes and 33 failures). The respective fixtures are being verified independently. Reports `/private/tmp/languon-077-tests-55777.json` and `/private/tmp/languon-077-tests-55790.json`.

The repaired portrait fixture publishes the managed route and matching worker observation. It uses one explicit quote confirmation for each reduced paid operation, checks the original ambiguous-replay database error through its ORM cause and isolates input and output pins in the two SQL probe matrices. During iteration this suite also caught a missing production budget helper import after the accounting extraction. After that import was restored, all 31 passed with zero skips on fresh PostgreSQL 17.12 and Redis 8.0.5 on ports 55795/56403. Report `/private/tmp/languon-077-tests-55795.json`. The backend architecture owner reran the same file after the shared terminal settlement extraction. It again passed all 31 scenarios on fresh PostgreSQL and Redis (55801/56409, report `/private/tmp/languon-077-tests-55801.json`). The typed actor and related fixtures were also verified separately. See [HTTP actor and database evidence](B8-DB.md).

### E-CT3 · Chromium authentication

The initial real-browser run passed all three mapped scenarios. After the authentication service extraction, ran `pnpm --filter @languon/web exec playwright test --retries=0 --workers=1 tests/e2e/auth.journeys.spec.ts` on PostgreSQL port 55780, Redis port 56390, Next.js port 53336 and the API on port 54006. Signup/refresh/bootstrap/logout and password reset/revocation passed. Passkey setup received HTTP 202 then the Next.js verification navigation stayed pending during the assertion window. A warm, standalone rerun with `--grep 'passkey enrollment'` on new PG/Redis ports 55783/56392 passed in 4.3 seconds, verifying enrollment, failed assertion, successful login, rename and revocation. The failed run separates compile/navigation sensitivity from backend auth responses. No timeouts or app limits were increased. The test uses the browser's virtual WebAuthn authenticator.

### E-CT4 · Chromium dictionary

The main browser selections used `pnpm --filter @languon/web exec playwright test --retries=0 --workers=1 tests/e2e/dictionary-platform.journeys.spec.ts` with isolated PostgreSQL/Redis and grep selecting current scenario titles. Next.js ran on port 53335 and the API on port 54005. The test config started the real dictionary worker in deterministic provider mode with the same dictionary HMAC value as the API.

- Dictionary search preserving focus and formula-safe Quizlet import/export passed on PG/Redis ports 55778/56388.
- Card proposal reload and stale review recovery plus accounted batch review after reload and publication passed on PG/Redis ports 55786/56396.
- The dictionary owner and anonymous sharing cases exposed stale selectors for sidebar and dialog labels and a menu that renders in a portal. The owner case also asserted speech controls on examples following an intentional app change to pronounce sources and translations only. The updated assertions retain coverage for example layout and check the current speech controls separately. The first focused rerun on ports 55793/56401 reached draft recovery in the owner journey and the final network assertion in anonymous sharing. The owner fixture now follows the current **Continue** label. The anonymous trace identified an extra unsuccessful recent-resource write after revisiting an archived dictionary. The web fix gates recent-resource writes on the editor’s active lifecycle. A later Chromium rerun on PG/Redis ports 55799/56407 passed both original owner and anonymous cases, including their network assertions. The Playwright startup also caught a malformed backend module import. The backend owner corrected the import before the final rerun.

### Tested state and limits

The baseline source snapshot is `77c29c06`. Working selections ran between 22:00 and 23:08 local time on 2026-11-28. They exercised the modified production compositions and fixtures in place while adjacent workstreams were still editing. Success counts apply to the named runs and scenarios. Further changed authority/composition paths need their targeted reruns. Generic pricing-source actualization, provider quality/availability and the complete registered CI aggregate are outside these results. Each test fixture used isolated migrations and cleaned up its processes at exit.

The unmodified critical registry and capability doctor have their own run results and readiness limitations. See [registered critical flows and readiness](REGISTERED-CRITICAL.md).

## Additional persistence fixture replay

An archived copy of source at `77c29c06` with installed workspace dependencies reproduced the three selected fixture errors against an independent PostgreSQL 17.12 cluster. The exact test-name filter was `shares one parent across batches|upgrades main 0079|atomically creates and replays a new-target`. Sentence preparation reused a configuration revision number already inserted by accounting setup. The 0079-to-current sidebar fixture left an old in-flight AI job that the 0089 empty-ledger cutover correctly rejected. Dictionary batch setup omitted the managed execution route. This baseline run had three failures, with 34 non-selected cases, and recorded details in `/private/tmp/languon-077-tests-55810.json`.

The current Texts migration fixture replays the pre-cutover jobs as drained terminal rows and preserves the assertions on the original persisted format, fingerprint, execution revision and nullable sidebar membership. Both Texts migration files now pass all five cases, with zero skipped, in the report at `/private/tmp/languon-077-tests-55808.json`.

The sentence library fixture now uses the next available configuration revision and starts each case's operation clock after setup. This preserves the live database lease check in the parent output-limit case. The whole suite passed 21 of 21 with zero skipped in `/private/tmp/languon-077-tests-55811.json`.

The additional dictionary store suites passed all 38 cases, with zero skipped. Evidence is in `/private/tmp/languon-077-tests-55814.json` (batch, 14), `/private/tmp/languon-077-tests-55812.json` (document, nine) and `/private/tmp/languon-077-tests-55813.json` (card authoring, 15). The persistence fixtures now seed the managed route and compatible worker. Worker claims advertise the same routing and settlement versions as production. The batch measurement checks the exact 40 microdollars implied by the synthetic rates and token counts. The document fixture retains the managed routing foreign-key target across cases and uses a live worker lease during accounting. The card-authoring case starts the store after environment fixture setup and uses a sufficiently long live lease for the routing transition.

Further PostgreSQL and Redis accounting and purge checks passed. The populated migration guard, retained dictionary worker overlap, legacy wallets and restricted worker checks are recorded with the [B6 accounting evidence](B6-LEDGER.md). The additional 32 portrait persistence and six Texts and sentence purge cases are recorded with the [typed actor and purge evidence](B8-TEXTS.md).
