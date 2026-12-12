import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const documentSchema = z.looseObject({
    paths: z.record(z.string(), z.unknown()),
});

const capture = vi.hoisted(() => ({
    fetch: undefined as
        ((request: Request) => Response | Promise<Response>) | undefined,
    ready: new Error('OpenAPI composition ready'),
}));

// Exercise the production registration order, stopping before a listener or any
// background job starts. The database and Redis clients are lazy at this seam.
vi.mock('@hono/node-server', () => ({
    serve(options: { fetch: NonNullable<typeof capture.fetch> }) {
        capture.fetch = options.fetch;

        throw capture.ready;
    },
}));

vi.mock(import('node:process'), async (importOriginal) => ({
    ...(await importOriginal()),
    loadEnvFile() {},
}));

describe('public OpenAPI contract', () => {
    it(
        'matches the document served by the composed API',
        // Cold-loading every registered route can exceed the unit-test timeout on CI.
        { timeout: 90_000 },
        async () => {
            // Keep tests independent of local secrets, rollout switches and provider configuration.
            const original = process.env;
            const snapshot = new URL('./openapi.json.gz', import.meta.url);
            process.env = {
                NODE_ENV: 'test',
                APP_ENV: 'test',
                AUTH_CODE_HMAC_SECRET:
                    'synthetic-code-key-for-contract-document-01',
                AUTH_JWT_SECRET: 'synthetic-jwt-key-for-contract-document-002',
                DICTIONARY_HMAC_SECRET:
                    'synthetic-dictionary-key-for-contract-document',
                DICTIONARY_JOB_API_READABLE_FORMATS: 'document-terms:v1',
                DICTIONARY_DOCUMENT_STORAGE_MODE: 's3',
                DICTIONARY_DOCUMENT_STORAGE_ENDPOINT: 'http://127.0.0.1:59000',
                DICTIONARY_DOCUMENT_STORAGE_REGION: 'us-east-1',
                DICTIONARY_DOCUMENT_STORAGE_BUCKET: 'contract-documents',
                DICTIONARY_DOCUMENT_STORAGE_API_ACCESS_KEY_ID: 'contract-api',
                DICTIONARY_DOCUMENT_STORAGE_API_SECRET_ACCESS_KEY:
                    'synthetic-storage-key-for-contract-document',
            };

            try {
                await expect(import('../../src/index')).rejects.toBe(
                    capture.ready,
                );

                if (!capture.fetch) {
                    throw new Error(
                        'API composition did not reach the HTTP listener.',
                    );
                }

                const response = await capture.fetch(
                    new Request('http://localhost/openapi.json'),
                );

                expect(response.status).toBe(200);
                const document = documentSchema.parse(await response.json());
                if (
                    original.OPENAPI_SNAPSHOT_WRITE === 'true' &&
                    !original.CI
                ) {
                    writeFileSync(
                        snapshot,
                        gzipSync(JSON.stringify(document), { level: 9 }),
                    );
                }

                // Compare document content across Node versions independent of gzip encoder details.
                const expected = documentSchema.parse(
                    JSON.parse(
                        gunzipSync(readFileSync(snapshot)).toString('utf8'),
                    ),
                );

                const { paths, ...metadata } = document;
                const { paths: knownPaths, ...knownMetadata } = expected;
                expect(metadata).toEqual(knownMetadata);
                expect(Object.keys(paths).sort()).toEqual(
                    Object.keys(knownPaths).sort(),
                );

                for (const [path, operation] of Object.entries(paths)) {
                    expect(operation, path).toEqual(knownPaths[path]);
                }
            } finally {
                process.env = original;
            }
        },
    );
});
