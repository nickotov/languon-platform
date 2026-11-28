import { createHash } from 'node:crypto';

import { defineConfig, devices } from '@playwright/test';

function readLocalHttpOrigin(name: string, value: string): URL {
    const url = new URL(value);
    const isLoopback =
        url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const isPlainOrigin =
        url.protocol === 'http:' &&
        url.username === '' &&
        url.password === '' &&
        url.pathname === '/' &&
        url.search === '' &&
        url.hash === '' &&
        /^\d+$/.test(url.port);

    if (!isLoopback || !isPlainOrigin) {
        throw new Error(
            `${name} must be a credential-free loopback http origin with an explicit numeric port.`,
        );
    }

    return url;
}

const dictionaryHmacSecret =
    'e2e-only-dictionary-secret-do-not-use-outside-local-tests';
const webUrl = readLocalHttpOrigin(
    'AUTH_E2E_WEB_ORIGIN',
    process.env.AUTH_E2E_WEB_ORIGIN ?? 'http://localhost:3333',
);
const backendUrl = readLocalHttpOrigin(
    'AUTH_E2E_BACKEND_ORIGIN',
    process.env.AUTH_E2E_BACKEND_ORIGIN ?? 'http://localhost:4000',
);
const webOrigin = webUrl.origin;
const backendOrigin = backendUrl.origin;
const databaseUrl = process.env.AUTH_E2E_DATABASE_URL;
const redisUrl = process.env.AUTH_E2E_REDIS_URL;
const runId =
    process.env.AUTH_E2E_RUN_ID ?? `${Date.now().toString(36)}-${process.pid}`;

process.env.AUTH_E2E_RUN_ID = runId;
const redisNamespace = `languon:auth:e2e:${createHash('sha256')
    .update(runId)
    .digest('hex')
    .slice(0, 24)}`;

if (!databaseUrl || !redisUrl) {
    throw new Error(
        'AUTH_E2E_DATABASE_URL and AUTH_E2E_REDIS_URL must point to disposable local test services.',
    );
}

if (!/(?:e2e|test)/i.test(new URL(databaseUrl).pathname)) {
    throw new Error(
        "AUTH_E2E_DATABASE_URL must name a dedicated database containing 'e2e' or 'test'.",
    );
}

for (const [name, value] of [
    ['AUTH_E2E_DATABASE_URL', databaseUrl],
    ['AUTH_E2E_REDIS_URL', redisUrl],
] as const) {
    const hostname = new URL(value).hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        throw new Error(
            `${name} must point to a loopback service for safe E2E.`,
        );
    }
}

const backendPort = backendUrl.port;
const webPort = webUrl.port;
const reuseExistingServer = process.env.AUTH_E2E_REUSE_SERVERS === 'true';
const sentenceServicesEnabled =
    process.env.AUTH_E2E_SENTENCE_SERVICES === 'true';
const textServicesEnabled = process.env.AUTH_E2E_TEXT_SERVICES === 'true';
const documentServicesEnabled =
    process.env.AUTH_E2E_DOCUMENT_SERVICES === 'true';
const documentStorageOrigin = documentServicesEnabled
    ? readLocalHttpOrigin(
          'AUTH_E2E_DOCUMENT_S3_ENDPOINT',
          process.env.AUTH_E2E_DOCUMENT_S3_ENDPOINT ?? 'http://127.0.0.1:59000',
      ).origin
    : undefined;
const documentApiAccessKey =
    process.env.AUTH_E2E_DOCUMENT_API_ACCESS_KEY ?? 'languon-document-api-test';
const documentApiSecretKey =
    process.env.AUTH_E2E_DOCUMENT_API_SECRET_KEY ??
    'languon-document-api-test-secret';
const documentWorkerAccessKey =
    process.env.AUTH_E2E_DOCUMENT_WORKER_ACCESS_KEY ??
    'languon-document-worker-test';
const documentWorkerSecretKey =
    process.env.AUTH_E2E_DOCUMENT_WORKER_SECRET_KEY ??
    'languon-document-worker-test-secret';
const dictionaryJobFormats = [
    'single-card:v1',
    'card-authoring:v1',
    'card-authoring:v2',
    'card-authoring:v3',
    'pasted-terms:v1',
    'pasted-terms:v2',
    'import-pairs:v1',
    'import-pairs:v2',
    'single-card:v2',
    ...(textServicesEnabled
        ? [
              'text-detection:v1',
              'text-detection:v2',
              'text-translation:v1',
              'text-translation:v2',
              'text-translation:v3',
          ]
        : []),
    ...(documentServicesEnabled
        ? ['document-terms:v1', 'document-terms:v2']
        : []),
].join(',');

export default defineConfig({
    expect: { timeout: 10_000 },
    forbidOnly: Boolean(process.env.CI),
    fullyParallel: false,
    outputDir: '.next/playwright/test-results',
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    reporter: [['list']],
    retries: process.env.CI ? 2 : 0,
    testDir: './tests/e2e',
    timeout: 45_000,
    use: {
        baseURL: webOrigin,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
        video: 'retain-on-failure',
    },
    webServer: [
        {
            command:
                'pnpm --filter @languon/backend db:migrate && pnpm --filter @languon/backend exec tsx tests/support/dictionary-web-accounting-fixture.ts && pnpm --filter @languon/backend exec tsx src/index.ts',
            env: {
                APP_ENV: 'test',
                AUTH_ALLOWED_ORIGINS: webOrigin,
                AUTH_CODE_HMAC_SECRET:
                    'e2e-only-code-secret-do-not-use-outside-local-tests',
                AUTH_JWT_SECRET:
                    'e2e-only-jwt-secret-do-not-use-outside-local-tests-1',
                DICTIONARY_HMAC_SECRET: dictionaryHmacSecret,
                AUTH_REDIS_NAMESPACE: redisNamespace,
                AUTH_WEBAUTHN_RP_ID: webUrl.hostname,
                BACKEND_PORT: backendPort,
                DATABASE_URL: databaseUrl,
                AUTH_E2E_DATABASE_URL: databaseUrl,
                AUTH_E2E_DICTIONARY_ACCOUNTING_FIXTURE: 'true',
                LEARNING_FLASHCARDS_ENABLED: 'true',
                LEARNING_SENTENCES_ENABLED: sentenceServicesEnabled
                    ? 'true'
                    : 'false',
                LEARNING_SENTENCE_GENERATION_FORMAT: sentenceServicesEnabled
                    ? 'sentence-generation:v2'
                    : 'sentence-generation:v1',
                DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED: 'true',
                // Match the reviewed synthetic routing fingerprint seeded by startup.
                DEEPSEEK_API_KEY: 'synthetic-test-key',
                SPEECH_PLAYBACK_ENABLED: 'true',
                SPEECH_GENERATION_ENABLED: 'true',
                DICTIONARY_AUDIO_PROVIDER: 'fixture',
                DICTIONARY_AUDIO_VOICE_MAP: '',
                SPEECH_FIXTURE_SUPPORTED_LANGUAGES: 'en,es,fr',
                DICTIONARY_AUDIO_STORAGE: 'postgres',
                DICTIONARY_AUDIO_FINGERPRINT_SECRET:
                    'audio-e2e-only-fingerprint-secret-32bytes',
                DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED: 'true',
                DICTIONARY_AI_MANAGED_ROUTING_ENABLED: 'true',
                DICTIONARY_JOB_API_ACCEPTABLE_FORMATS: dictionaryJobFormats,
                DICTIONARY_JOB_API_CANCELLABLE_FORMATS: dictionaryJobFormats,
                DICTIONARY_JOB_API_DISCARDABLE_FORMATS: dictionaryJobFormats,
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: dictionaryJobFormats,
                DICTIONARY_JOB_API_READABLE_FORMATS: dictionaryJobFormats,
                DICTIONARY_DOCUMENT_OCR_MODE: documentServicesEnabled
                    ? 'deterministic'
                    : 'unavailable',
                DICTIONARY_DOCUMENT_STORAGE_API_ACCESS_KEY_ID:
                    documentApiAccessKey,
                DICTIONARY_DOCUMENT_STORAGE_API_SECRET_ACCESS_KEY:
                    documentApiSecretKey,
                DICTIONARY_DOCUMENT_STORAGE_BUCKET: 'languon-document-test',
                DICTIONARY_DOCUMENT_STORAGE_ENDPOINT:
                    documentStorageOrigin ?? '',
                DICTIONARY_DOCUMENT_STORAGE_FORCE_PATH_STYLE: 'true',
                DICTIONARY_DOCUMENT_STORAGE_MODE: documentServicesEnabled
                    ? 's3'
                    : 'unavailable',
                DICTIONARY_DOCUMENT_STORAGE_REGION: 'us-east-1',
                REDIS_URL: redisUrl,
            },
            reuseExistingServer,
            stderr: 'pipe',
            stdout: 'pipe',
            timeout: 120_000,
            url: `${backendOrigin}/livez`,
        },
        {
            command: `until curl --fail --silent ${backendOrigin}/livez >/dev/null; do sleep 0.1; done; pnpm --filter @languon/backend ${sentenceServicesEnabled ? 'exec tsx tests/support/sentence-web-worker.ts' : 'dictionary:worker'}`,
            env: {
                APP_ENV: 'test',
                AUTH_E2E_SENTENCE_SERVICES: sentenceServicesEnabled
                    ? 'true'
                    : 'false',
                AUTH_E2E_DATABASE_URL: databaseUrl,
                AUTH_E2E_RUN_ID: runId,
                AUTH_E2E_DICTIONARY_ACCOUNTING_FIXTURE: 'true',
                DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED: 'true',
                DICTIONARY_AI_MANAGED_ROUTING_ENABLED: 'true',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_AI_PROVIDER_FIXTURE_MODE: 'deterministic',
                DEEPSEEK_API_KEY: 'synthetic-test-key',
                DICTIONARY_GENERATION_MODEL_ID: '',
                // The worker process otherwise inherits a developer's API
                // admission allowlist. Keep this disposable fixture's queue
                // contract identical to its worker capability declaration.
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: dictionaryJobFormats,
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: dictionaryJobFormats,
                DICTIONARY_DOCUMENT_OCR_MODE: documentServicesEnabled
                    ? 'deterministic'
                    : 'unavailable',
                DICTIONARY_DOCUMENT_FINGERPRINT_HMAC_SECRET:
                    'e2e-only-document-fingerprint-secret-32-bytes',
                DICTIONARY_DOCUMENT_RUNTIME_MODE: documentServicesEnabled
                    ? 'deterministic'
                    : 'unavailable',
                DICTIONARY_DOCUMENT_STORAGE_BUCKET: 'languon-document-test',
                DICTIONARY_DOCUMENT_STORAGE_ENDPOINT:
                    documentStorageOrigin ?? '',
                DICTIONARY_DOCUMENT_STORAGE_FORCE_PATH_STYLE: 'true',
                DICTIONARY_DOCUMENT_STORAGE_MODE: documentServicesEnabled
                    ? 's3'
                    : 'unavailable',
                DICTIONARY_DOCUMENT_STORAGE_REGION: 'us-east-1',
                DICTIONARY_DOCUMENT_STORAGE_WORKER_ACCESS_KEY_ID:
                    documentWorkerAccessKey,
                DICTIONARY_DOCUMENT_STORAGE_WORKER_SECRET_ACCESS_KEY:
                    documentWorkerSecretKey,
                DICTIONARY_WORKER_DATABASE_URL: databaseUrl,
                DICTIONARY_HMAC_SECRET: dictionaryHmacSecret,
                SPEECH_PLAYBACK_ENABLED: 'true',
                SPEECH_GENERATION_ENABLED: 'true',
                DICTIONARY_AUDIO_PROVIDER: 'fixture',
                DICTIONARY_AUDIO_VOICE_MAP: '',
                SPEECH_FIXTURE_SUPPORTED_LANGUAGES: 'en,es,fr',
                DICTIONARY_AUDIO_STORAGE: 'postgres',
                DICTIONARY_AUDIO_FINGERPRINT_SECRET:
                    'audio-e2e-only-fingerprint-secret-32bytes',
                DICTIONARY_WORKER_CONCURRENCY: '1',
                DICTIONARY_WORKER_DRAIN_TIMEOUT_MS: '5000',
                DICTIONARY_WORKER_POLL_INTERVAL_MS: '50',
                DICTIONARY_WORKER_READINESS_TIMEOUT_MS: '5000',
                RELEASE_SHA: 'development',
            },
            reuseExistingServer,
            stderr: 'pipe',
            stdout: 'pipe',
            timeout: 120_000,
            wait: {
                stdout: sentenceServicesEnabled
                    ? /Sentence browser fixture worker ready/
                    : /Dictionary worker .* ready/,
            },
        },
        {
            command: `pnpm exec next dev --turbopack -p ${webPort} -H 127.0.0.1`,
            env: {
                AUTH_E2E_DIST_DIR: process.env.AUTH_E2E_DIST_DIR ?? '.next-e2e',
                NEXT_PUBLIC_API_URL: '/api',
                WEB_API_PROXY_TARGET: backendOrigin,
            },
            reuseExistingServer,
            stderr: 'pipe',
            stdout: 'pipe',
            timeout: 120_000,
            url: webOrigin,
        },
    ],
    workers: 1,
});
