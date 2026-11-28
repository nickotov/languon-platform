import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadDictionaryWorkerEnvironment } from '../../../../src/infrastructure/worker/dictionary-worker-environment';

const base = {
    DICTIONARY_HMAC_SECRET: 'synthetic-dictionary-secret-for-worker-tests',
    APP_ENV: 'test',
    DICTIONARY_WORKER_DATABASE_URL:
        'postgres://user:pass@localhost:5432/languon',
};

const liveProviderBudget = {
    DICTIONARY_GENERATION_INPUT_COST_MICROS_PER_MILLION_TOKENS: '1000000',
    DICTIONARY_GENERATION_MAX_COST_MICROS_PER_ATTEMPT: '100000',
    DICTIONARY_GENERATION_MAX_INPUT_TOKENS: '65536',
    DICTIONARY_GENERATION_MAX_OUTPUT_TOKENS: '1024',
    DICTIONARY_GENERATION_OUTPUT_COST_MICROS_PER_MILLION_TOKENS: '10000000',
};

describe('dictionary worker AI timeout configuration', () => {
    afterEach(() => vi.restoreAllMocks());

    it.each([undefined, ''])(
        'warns and uses existing timeouts for absent or blank values (%s)',
        (value) => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const error = vi
                .spyOn(console, 'error')
                .mockImplementation(() => {});

            expect(
                loadDictionaryWorkerEnvironment({
                    ...base,
                    SENTENCE_AI_TIMEOUT_MS: value,
                    TEXT_AI_TIMEOUT_MS: value,
                }),
            ).toMatchObject({
                sentenceAiTimeoutMs: 180_000,
                textAiTimeoutMs: 180_000,
            });

            expect(warn).toHaveBeenCalledWith(
                expect.stringContaining('SENTENCE_AI_TIMEOUT_MS'),
            );

            expect(warn).toHaveBeenCalledWith(
                expect.stringContaining('TEXT_AI_TIMEOUT_MS'),
            );

            expect(warn.mock.calls.flat().join(' ')).not.toContain(
                'DEEPSEEK_API_KEY',
            );

            expect(error).not.toHaveBeenCalled();
        },
    );

    it('preserves explicit independent timeouts without warning about them', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                SENTENCE_AI_TIMEOUT_MS: '45000',
                TEXT_AI_TIMEOUT_MS: '60000',
            }),
        ).toMatchObject({
            sentenceAiTimeoutMs: 45_000,
            textAiTimeoutMs: 60_000,
        });

        const logged = warn.mock.calls.flat().join(' ');
        expect(logged).not.toContain('SENTENCE_AI_TIMEOUT_MS');
        expect(logged).not.toContain('TEXT_AI_TIMEOUT_MS');
    });

    it.each(['SENTENCE_AI_TIMEOUT_MS', 'TEXT_AI_TIMEOUT_MS'] as const)(
        'rejects invalid %s rather than silently falling back',
        (key) => {
            vi.spyOn(console, 'warn').mockImplementation(() => {});
            const error = vi
                .spyOn(console, 'error')
                .mockImplementation(() => {});

            for (const value of ['0', '1000.5', 'not-a-number', '999999999']) {
                expect(() =>
                    loadDictionaryWorkerEnvironment({
                        ...base,
                        [key]: value,
                        DEEPSEEK_API_KEY: 'synthetic-secret-not-to-log',
                    }),
                ).toThrow();
            }

            expect(error).toHaveBeenCalledTimes(4);
            for (const [message] of error.mock.calls) {
                expect(message).toContain(key);
                expect(message).not.toContain('synthetic-secret-not-to-log');
                expect(message).not.toContain('not-a-number');
            }
        },
    );
});

describe('dictionary worker environment', () => {
    it('passes the exact dictionary key independently of the audio fingerprint key', () => {
        const dictionaryHmacSecret = 'é'.repeat(16);
        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_HMAC_SECRET: dictionaryHmacSecret,
                DICTIONARY_AUDIO_FINGERPRINT_SECRET:
                    'another-secret-used-only-for-audio-fingerprints',
            }).dictionaryHmacSecret,
        ).toBe(dictionaryHmacSecret);
    });

    it('rejects a production dictionary key placeholder', () => {
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
                DICTIONARY_HMAC_SECRET:
                    'development-only-dictionary-secret-for-local-use',
            }),
        ).toThrow(/DICTIONARY_HMAC_SECRET/);
    });

    it('rejects the production deployment template dictionary key', () => {
        const template = parseEnv(
            readFileSync(
                new URL(
                    '../../../../../../infra/deploy/production.env.example',
                    import.meta.url,
                ),
                'utf8',
            ),
        );

        expect(template.DICTIONARY_HMAC_SECRET).toBeTruthy();
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
                DICTIONARY_HMAC_SECRET: template.DICTIONARY_HMAC_SECRET,
            }),
        ).toThrow(/DICTIONARY_HMAC_SECRET/);
    });

    it('loads a worker-only bounded configuration', () => {
        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS:
                    'single-card:v2,single-card:v1',
                DICTIONARY_WORKER_CONCURRENCY: '3',
            }),
        ).toMatchObject({
            concurrency: 3,
            databaseMaxConnections: 4,
            provider: { mode: 'deterministic' },
            supportedFormats: ['single-card:v1', 'single-card:v2'],
        });
    });

    it('accepts explicit legacy and contextual sentence formats without dropping queued-v1 support', () => {
        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS:
                    'sentence-generation:v1,sentence-generation:v2,sentence-check:v1',
            }).supportedFormats,
        ).toEqual([
            'sentence-check:v1',
            'sentence-generation:v1',
            'sentence-generation:v2',
        ]);
    });

    it('does not require HTTP authentication, Redis, or model credentials', () => {
        expect(loadDictionaryWorkerEnvironment(base)).toMatchObject({
            includeProviderReadiness: false,
        });
    });

    it('requires provider readiness while any processable format can drain', () => {
        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'single-card:v1',
            }).includeProviderReadiness,
        ).toBe(true);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: '',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'single-card:v1',
            }),
        ).toThrow(/processable.*provider|provider.*processable/i);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: 'single-card:v2',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'single-card:v1',
            }),
        ).toThrow(/must be supported by this worker/);
    });

    it('keeps card-authoring processable during stop-enqueue drain while defaults remain inert', () => {
        expect(loadDictionaryWorkerEnvironment(base)).toMatchObject({
            includeProviderReadiness: false,
            supportedFormats: [],
        });

        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: '',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'card-authoring:v1',
            }),
        ).toMatchObject({
            includeProviderReadiness: true,
            supportedFormats: ['card-authoring:v1'],
        });
    });

    it('requires Mastra for deployed drain-only processable formats', () => {
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
                DICTIONARY_WORKER_DATABASE_URL:
                    'postgres://user:pass@database.internal:5432/languon?sslmode=verify-full',
                DICTIONARY_JOB_API_ENQUEUED_FORMATS: '',
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'single-card:v1',
            }),
        ).toThrow(/processable.*Mastra|Mastra.*processable/i);
    });

    it('reuses the API database URL only for local development and test', () => {
        const { DICTIONARY_WORKER_DATABASE_URL: _, ...withoutWorkerDatabase } =
            base;

        expect(
            loadDictionaryWorkerEnvironment({
                ...withoutWorkerDatabase,
                DATABASE_URL: 'postgres://local:pass@localhost:5432/languon',
            }).databaseUrl,
        ).toBe('postgres://local:pass@localhost:5432/languon');

        expect(() =>
            loadDictionaryWorkerEnvironment(withoutWorkerDatabase),
        ).toThrow(/DICTIONARY_WORKER_DATABASE_URL.*DATABASE_URL/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...withoutWorkerDatabase,
                APP_ENV: 'production',
                DATABASE_URL:
                    'postgres://api:pass@database.internal:5432/languon?sslmode=verify-full',
            }),
        ).toThrow(/Deployed.*DICTIONARY_WORKER_DATABASE_URL/);
    });

    it('rejects duplicate, malformed, and unbounded settings', () => {
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS:
                    'single-card:v1,single-card:v1',
            }),
        ).toThrow(/unique comma-separated/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_WORKER_CONCURRENCY: '33',
            }),
        ).toThrow();

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
                DICTIONARY_WORKER_DATABASE_URL:
                    'postgres://user:pass@database.internal:5432/languon?sslmode=verify-full',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
            }),
        ).toThrow(/local-only/);
    });

    it('rejects retired and arbitrary model routes even with complete legacy settings', () => {
        for (const modelId of ['deepseek/deepseek-chat', 'provider/model-v1']) {
            expect(() =>
                loadDictionaryWorkerEnvironment({
                    ...base,
                    ...liveProviderBudget,
                    DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
                    DICTIONARY_GENERATION_MODEL_ID: modelId,
                    DICTIONARY_GENERATION_MODEL_API_KEY: 'synthetic-key',
                    DICTIONARY_GENERATION_MODEL_BASE_URL:
                        'https://models.example.test/v1',
                }),
            ).toThrow(/unsupported|legacy/);
        }
    });

    it('binds curated DeepSeek and Kie models to trusted provider settings', () => {
        const deepseek = loadDictionaryWorkerEnvironment({
            ...base,
            DEEPSEEK_API_KEY: 'deepseek-test-key',
            DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            ...liveProviderBudget,
        });

        expect(deepseek.provider).toMatchObject({
            apiKey: 'deepseek-test-key',
            catalogModel: {
                apiBaseUrl: 'https://api.deepseek.com',
                credentialReference: 'env:DEEPSEEK_API_KEY',
                modelId: 'deepseek-flash',
            },
            modelId: 'deepseek/deepseek-flash',
        });

        expect(deepseek.providerCredentials).toEqual({
            DEEPSEEK_API_KEY: 'deepseek-test-key',
        });

        const kie = loadDictionaryWorkerEnvironment({
            ...base,
            DICTIONARY_GENERATION_MODEL_ID: 'kie/gemini-2.5-pro',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            KIE_API_KEY: 'kie-test-key',
            ...liveProviderBudget,
        });

        expect(kie.provider).toMatchObject({
            apiKey: 'kie-test-key',
            catalogModel: {
                apiBaseUrl: 'https://api.kie.ai/gemini-2.5-pro/v1',
                credentialReference: 'env:KIE_API_KEY',
                modelId: 'gemini-2.5-pro',
            },
            modelId: 'kie/gemini-2.5-pro',
        });

        expect(kie.providerCredentials).toEqual({
            KIE_API_KEY: 'kie-test-key',
        });
    });

    it('fails closed for missing curated credentials and ambiguous legacy overrides', () => {
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
                ...liveProviderBudget,
            }),
        ).toThrow(/DEEPSEEK_API_KEY/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DEEPSEEK_API_KEY: 'deepseek-test-key',
                DICTIONARY_GENERATION_MODEL_API_KEY: 'legacy-test-key',
                DICTIONARY_GENERATION_MODEL_BASE_URL:
                    'https://models.example.test/v1',
                DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
                ...liveProviderBudget,
            }),
        ).toThrow(/remove legacy/i);
    });

    it('requires and validates an explicit conservative live provider budget', () => {
        const live = loadDictionaryWorkerEnvironment({
            ...base,
            DEEPSEEK_API_KEY: 'private-test-key',
            DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            ...liveProviderBudget,
        });

        expect(live.providerBudget).toEqual({
            inputCostMicrosPerMillionTokens: 1_000_000,
            maxCostMicrosPerAttempt: 100_000,
            maxInputTokensPerAttempt: 65_536,
            maxOutputTokensPerAttempt: 1_024,
            outputCostMicrosPerMillionTokens: 10_000_000,
        });

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DEEPSEEK_API_KEY: 'private-test-key',
                DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            }),
        ).toThrow(/all five/i);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                DEEPSEEK_API_KEY: 'private-test-key',
                DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
                ...liveProviderBudget,
                DICTIONARY_GENERATION_MAX_COST_MICROS_PER_ATTEMPT: '1000',
            }),
        ).toThrow(/must cover/i);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                ...liveProviderBudget,
                DICTIONARY_GENERATION_MAX_INPUT_TOKENS: '32767',
            }),
        ).toThrow(/between 32768 and 262144/);
    });

    it('requires the full aggregate provider envelope before pasted-term activation', () => {
        const pastedBudget = {
            DICTIONARY_GENERATION_INPUT_COST_MICROS_PER_MILLION_TOKENS:
                '1000000',
            DICTIONARY_GENERATION_MAX_COST_MICROS_PER_ATTEMPT: '700000',
            DICTIONARY_GENERATION_MAX_INPUT_TOKENS: '262144',
            DICTIONARY_GENERATION_MAX_OUTPUT_TOKENS: '40960',
            DICTIONARY_GENERATION_OUTPUT_COST_MICROS_PER_MILLION_TOKENS:
                '10000000',
        };
        const activated = {
            ...base,
            DEEPSEEK_API_KEY: 'private-test-key',
            DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            DICTIONARY_JOB_API_ENQUEUED_FORMATS: 'pasted-terms:v2',
            DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'pasted-terms:v2',
            ...pastedBudget,
        };

        expect(
            loadDictionaryWorkerEnvironment(activated).providerBudget,
        ).toEqual({
            inputCostMicrosPerMillionTokens: 1_000_000,
            maxCostMicrosPerAttempt: 700_000,
            maxInputTokensPerAttempt: 262_144,
            maxOutputTokensPerAttempt: 40_960,
            outputCostMicrosPerMillionTokens: 10_000_000,
        });

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...activated,
                DICTIONARY_GENERATION_MAX_INPUT_TOKENS: '262143',
            }),
        ).toThrow(/262144 input-token and 40960 output-token/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...activated,
                DICTIONARY_GENERATION_MAX_OUTPUT_TOKENS: '40959',
            }),
        ).toThrow(/262144 input-token and 40960 output-token/);
    });

    it('requires worker-only storage and a local deterministic document runtime', () => {
        const document = {
            ...base,
            DICTIONARY_DOCUMENT_FINGERPRINT_HMAC_SECRET:
                'document-test-fingerprint-secret-32-bytes',
            DICTIONARY_DOCUMENT_RUNTIME_MODE: 'deterministic',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'deterministic',
            DICTIONARY_DOCUMENT_STORAGE_BUCKET: 'documents-test',
            DICTIONARY_DOCUMENT_STORAGE_ENDPOINT: 'http://127.0.0.1:59000',
            DICTIONARY_DOCUMENT_STORAGE_FORCE_PATH_STYLE: 'true',
            DICTIONARY_DOCUMENT_STORAGE_MODE: 's3',
            DICTIONARY_DOCUMENT_STORAGE_REGION: 'us-east-1',
            DICTIONARY_DOCUMENT_STORAGE_WORKER_ACCESS_KEY_ID: 'worker-key',
            DICTIONARY_DOCUMENT_STORAGE_WORKER_SECRET_ACCESS_KEY:
                'worker-secret-at-least-sixteen',
            DICTIONARY_GENERATION_INPUT_COST_MICROS_PER_MILLION_TOKENS:
                '1000000',
            DICTIONARY_GENERATION_MAX_COST_MICROS_PER_ATTEMPT: '700000',
            DICTIONARY_GENERATION_MAX_INPUT_TOKENS: '262144',
            DICTIONARY_GENERATION_MAX_OUTPUT_TOKENS: '40960',
            DICTIONARY_GENERATION_OUTPUT_COST_MICROS_PER_MILLION_TOKENS:
                '10000000',
            DICTIONARY_JOB_API_ENQUEUED_FORMATS: 'document-terms:v1',
            DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS: 'document-terms:v1',
        };

        expect(
            loadDictionaryWorkerEnvironment(document).document,
        ).toMatchObject({
            mode: 'deterministic',
            storage: { accessKeyId: 'worker-key' },
        });

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...document,
                DICTIONARY_DOCUMENT_FINGERPRINT_HMAC_SECRET: '',
            }),
        ).toThrow(/runtime dependencies/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...document,
                DICTIONARY_DOCUMENT_STORAGE_WORKER_SECRET_ACCESS_KEY: '',
            }),
        ).toThrow(/incomplete/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...document,
                APP_ENV: 'production',
                DICTIONARY_WORKER_DATABASE_URL:
                    'postgres://worker:secret@database.internal:5432/languon?sslmode=verify-full',
                DICTIONARY_DOCUMENT_STORAGE_ENDPOINT:
                    'https://documents.example.test',
                DEEPSEEK_API_KEY: 'private-test-key',
                DICTIONARY_GENERATION_MODEL_ID: 'deepseek/deepseek-flash',
                DICTIONARY_GENERATION_PROVIDER_MODE: 'mastra',
            }),
        ).toThrow(/local\/test-only/);
    });

    it('requires a production PostgreSQL origin with verified TLS', () => {
        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
            }),
        ).toThrow(/non-local PostgreSQL/);

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'production',
                DICTIONARY_WORKER_DATABASE_URL:
                    'postgres://user:pass@database.internal:5432/languon',
            }),
        ).toThrow(/sslmode=verify-full/);
    });

    it('allows deterministic managed-provider transport only in tests', () => {
        expect(
            loadDictionaryWorkerEnvironment({
                ...base,
                DICTIONARY_AI_PROVIDER_FIXTURE_MODE: 'deterministic',
            }).providerFixtureMode,
        ).toBe('deterministic');

        expect(() =>
            loadDictionaryWorkerEnvironment({
                ...base,
                APP_ENV: 'development',
                DICTIONARY_AI_PROVIDER_FIXTURE_MODE: 'deterministic',
            }),
        ).toThrow(/only in tests/);
    });
});

it('registers transcription in the existing worker pool without requiring a text provider', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
        const configured = loadDictionaryWorkerEnvironment({
            ...base,
            DICTIONARY_JOB_WORKER_PROCESSABLE_FORMATS:
                'knowledge-transcription:v1',
            DICTIONARY_JOB_API_ENQUEUED_FORMATS: 'knowledge-transcription:v1',
            DICTIONARY_GENERATION_PROVIDER_MODE: 'unavailable',
            OPENAI_API_KEY: 'synthetic-transcription-key',
        });

        expect(configured.supportedFormats).toEqual([
            'knowledge-transcription:v1',
        ]);

        expect(configured.transcriptionApiKey).toBe(
            'synthetic-transcription-key',
        );

        expect(configured.includeProviderReadiness).toBe(false);
    } finally {
        warn.mockRestore();
    }
});
