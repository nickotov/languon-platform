import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_CATALOG, LANGUAGE_CATALOG_VERSION } from '@languon/languages';

import {
    dictionaryApi,
    DictionaryApiError,
    resolveDictionaryApiUrl,
} from '@/fsd/entities/dictionary';

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        headers: { 'content-type': 'application/json' },
        status,
    });
}

function generatedRequestAt(index: number) {
    const request = vi.mocked(fetch).mock.calls[index]?.[0];
    expect(request).toBeInstanceOf(Request);

    return request as Request;
}

describe('dictionary API', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn());
    });

    it('loads the language catalog without an access token', async () => {
        const catalog = {
            catalogVersion: LANGUAGE_CATALOG_VERSION,
            languages: LANGUAGE_CATALOG,
        };

        vi.mocked(fetch).mockResolvedValue(jsonResponse(catalog));

        await expect(dictionaryApi.listLanguages()).resolves.toEqual(catalog);

        const generatedRequest = generatedRequestAt(0);
        expect(new URL(generatedRequest.url).pathname).toBe('/api/languages');
        expect(generatedRequest.method).toBe('GET');
        expect(generatedRequest.credentials).toBe('include');
        expect(generatedRequest.headers.has('x-languon-share-key')).toBe(false);
        expect(generatedRequest.cache).toBe('no-store');
        expect(generatedRequest.headers.has('authorization')).toBe(false);
    });

    it('reports an unlabelled proxy failure without waiting for its body', async () => {
        const pull = vi.fn();
        const body = new ReadableStream({ pull }, { highWaterMark: 0 });
        vi.mocked(fetch).mockResolvedValue(
            new Response(body, {
                status: 503,
                headers: { 'content-type': 'text/html' },
            }),
        );

        await expect(dictionaryApi.listLanguages()).rejects.toMatchObject({
            status: 503,
            detail: { code: 'service_unavailable' },
        });

        expect(pull).not.toHaveBeenCalled();
    });

    it('uses no-store authenticated owner requests and validates responses', async () => {
        vi.mocked(fetch).mockResolvedValue(
            jsonResponse({ data: [], nextCursor: null }),
        );

        await expect(
            dictionaryApi.listDictionaries('owner-token', {
                lifecycle: 'active',
                limit: 25,
            }),
        ).resolves.toEqual({ data: [], nextCursor: null });

        const generatedRequest = generatedRequestAt(0);
        const url = new URL(generatedRequest.url);
        expect(url.pathname).toBe('/api/dictionaries');
        expect(Object.fromEntries(url.searchParams)).toEqual({
            lifecycle: 'active',
            limit: '25',
        });

        expect(generatedRequest.cache).toBe('no-store');
        expect(generatedRequest.headers.get('authorization')).toBe(
            'Bearer owner-token',
        );
    });

    it('keeps the fragment key out of the HTTP URL and forwards it only by header', async () => {
        const shareKey = 's'.repeat(43);
        vi.mocked(fetch).mockResolvedValue(
            jsonResponse(
                {
                    error: {
                        code: 'shared_dictionary_not_found',
                        correlationId: 'test',
                        message: 'Unavailable',
                    },
                },
                404,
            ),
        );

        await expect(
            dictionaryApi.readSharedDictionary('share-locator-1234', shareKey),
        ).rejects.toBeInstanceOf(DictionaryApiError);

        const request = generatedRequestAt(0);
        const url = new URL(request.url);
        expect(url.pathname + url.search).toBe(
            '/api/shared/dictionaries/share-locator-1234?limit=25',
        );

        expect(request.url).not.toContain(shareKey);
        expect(request.headers.get('x-languon-share-key')).toBe(shareKey);

        expect(request.headers.get('authorization')).toBeNull();
    });

    it('rejects schema-invalid successful payloads', async () => {
        vi.mocked(fetch).mockResolvedValue(jsonResponse({ data: 'unsafe' }));
        await expect(
            dictionaryApi.listDictionaries('token'),
        ).rejects.toMatchObject({
            status: 502,
            detail: { code: 'service_unavailable' },
        });
    });

    it('maps deletion previews and idempotent commands to owner endpoints', async () => {
        const dictionaryId = '10000000-0000-4000-8000-000000000001';
        const cardId = '20000000-0000-4000-8000-000000000001';
        vi.mocked(fetch)
            .mockResolvedValueOnce(
                jsonResponse({
                    eligibleCount: 2,
                    snapshot: 'dictionary_snapshot',
                    targetKind: 'dictionary',
                }),
            )
            .mockResolvedValueOnce(
                jsonResponse({
                    deletedCount: 1,
                    operationId: '30000000-0000-4000-8000-000000000001',
                    resultingDictionaryVersion: 6,
                    targetKind: 'card',
                }),
            );

        await dictionaryApi.previewDictionaryDeletion('owner-token');
        await dictionaryApi.deleteDictionaryCards(
            'owner-token',
            dictionaryId,
            {
                expectedDictionaryVersion: 5,
                scope: {
                    kind: 'selected',
                    targets: [{ cardId, expectedVersion: 3 }],
                },
            },
            'deletion-key',
        );

        expect(new URL(generatedRequestAt(0).url).pathname).toBe(
            '/api/dictionary-deletions/preview',
        );

        const generatedRequest = generatedRequestAt(1);
        expect(new URL(generatedRequest.url).pathname).toBe(
            `/api/dictionaries/${dictionaryId}/card-deletions`,
        );

        expect(generatedRequest.headers.get('idempotency-key')).toBe(
            'deletion-key',
        );

        expect(await generatedRequest.json()).toEqual({
            expectedDictionaryVersion: 5,
            scope: {
                kind: 'selected',
                targets: [{ cardId, expectedVersion: 3 }],
            },
        });
    });

    it('uses typed generation capability, discovery, and enqueue boundaries', async () => {
        vi.mocked(fetch)
            .mockResolvedValueOnce(
                jsonResponse({
                    cardAuthoringGeneration: { available: true },
                    documentOcr: { available: false },
                    documentTermsGeneration: { available: true },
                    importPairsGeneration: { available: true },
                    pastedTermsGeneration: { available: true },
                    singleCardGeneration: { available: true },
                }),
            )
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }));

        await expect(
            dictionaryApi.readGenerationCapabilities('owner-token'),
        ).resolves.toEqual({
            cardAuthoringGeneration: { available: true },
            documentOcr: { available: false },
            documentTermsGeneration: { available: true },
            importPairsGeneration: { available: true },
            pastedTermsGeneration: { available: true },
            singleCardGeneration: { available: true },
        });

        await expect(
            dictionaryApi.readLatestCardGeneration(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                '20000000-0000-4000-8000-000000000001',
            ),
        ).resolves.toEqual({ job: null });

        await expect(
            dictionaryApi.enqueueCardGeneration(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                '20000000-0000-4000-8000-000000000001',
                {
                    expectedCardVersion: 4,
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    instruction: '  keep the art context  ',
                },
                'generation-idempotency-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        expect(
            generatedRequestAt(0).url.endsWith(
                '/dictionary-generation-capabilities',
            ),
        ).toBe(true);

        expect(
            generatedRequestAt(1).url.endsWith(
                '/dictionaries/10000000-0000-4000-8000-000000000001/cards/20000000-0000-4000-8000-000000000001/generations/latest',
            ),
        ).toBe(true);

        const enqueueRequest = generatedRequestAt(2);
        expect(
            enqueueRequest.url.endsWith(
                '/dictionaries/10000000-0000-4000-8000-000000000001/cards/20000000-0000-4000-8000-000000000001/generations',
            ),
        ).toBe(true);

        expect(enqueueRequest.headers.get('idempotency-key')).toBe(
            'generation-idempotency-key',
        );

        expect(await enqueueRequest.json()).toEqual(
            expect.objectContaining({ instruction: 'keep the art context' }),
        );

        await expect(
            dictionaryApi.enqueuePastedTermsGeneration(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                {
                    context: '  legal vocabulary  ',
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    text: '  term one\nterm two  ',
                },
                'batch-idempotency-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const batchRequest = generatedRequestAt(3);
        expect(batchRequest.url).toContain(
            '/dictionaries/10000000-0000-4000-8000-000000000001/batch-generations',
        );

        expect(batchRequest.headers.get('idempotency-key')).toBe(
            'batch-idempotency-key',
        );

        expect(await batchRequest.json()).toEqual(
            expect.objectContaining({
                context: 'legal vocabulary',
                text: 'term one\nterm two',
            }),
        );

        await expect(
            dictionaryApi.retryPastedTermsGeneration(
                'owner-token',
                '30000000-0000-4000-8000-000000000001',
                {
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    rowIndexes: [4, 1],
                },
                'batch-retry-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const retryRequest = generatedRequestAt(4);
        expect(retryRequest.url).toContain(
            '/dictionary-generation-jobs/30000000-0000-4000-8000-000000000001/retry-pasted-terms',
        );

        expect(retryRequest.headers.get('idempotency-key')).toBe(
            'batch-retry-key',
        );

        expect(await retryRequest.json()).toMatchObject({
            rowIndexes: [4, 1],
        });
    });

    it('uses typed card-authoring enqueue and successor boundaries with retained keys', async () => {
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }));

        const draft = {
            overrides: {
                definitionEnabled: null,
                definitionLanguage: null,
                exampleEnabled: null,
                exampleLanguage: null,
                exampleTranslationEnabled: null,
                transcriptionCustomLabel: null,
                transcriptionEnabled: null,
                transcriptionNotation: null,
            },
            values: {
                definition: null,
                example: null,
                exampleTranslation: null,
                transcription: null,
                translation: null,
            },
        };

        await expect(
            dictionaryApi.enqueueCardAuthoringGeneration(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                {
                    draft,
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    scope: { kind: 'all' },
                    source: '  medium  ',
                },
                'authoring-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        await expect(
            dictionaryApi.regenerateCardAuthoringGeneration(
                'owner-token',
                '30000000-0000-4000-8000-000000000001',
                {
                    discardedSuggestionIds: [
                        '40000000-0000-4000-8000-000000000001',
                    ],
                    draft,
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    format: 'card-authoring:v1',
                    scope: { field: 'translation', kind: 'field' },
                    source: 'medium',
                },
                'successor-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        await expect(
            dictionaryApi.enqueueCardAuthoringUpdateGeneration(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                '20000000-0000-4000-8000-000000000001',
                {
                    draft,
                    expectedCardVersion: 4,
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    format: 'card-authoring:v2',
                    scope: { field: 'source', kind: 'field' },
                    source: 'medium',
                },
                'authoring-update-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const enqueueRequest = generatedRequestAt(0);
        expect(enqueueRequest.url).toContain(
            '/dictionaries/10000000-0000-4000-8000-000000000001/card-authoring-generations',
        );

        expect(enqueueRequest.headers.get('idempotency-key')).toBe(
            'authoring-key',
        );

        expect((await enqueueRequest.json()).source).toBe('medium');
        const successorRequest = generatedRequestAt(1);
        expect(successorRequest.url).toContain(
            '/dictionary-generation-jobs/30000000-0000-4000-8000-000000000001/regenerate-card-authoring',
        );

        expect(successorRequest.headers.get('idempotency-key')).toBe(
            'successor-key',
        );

        const updateRequest = generatedRequestAt(2);
        expect(updateRequest.url).toContain(
            '/dictionaries/10000000-0000-4000-8000-000000000001/cards/20000000-0000-4000-8000-000000000001/card-authoring-generations',
        );

        expect(updateRequest.headers.get('idempotency-key')).toBe(
            'authoring-update-key',
        );

        expect(await updateRequest.json()).toMatchObject({
            expectedCardVersion: 4,
            format: 'card-authoring:v2',
            scope: { field: 'source', kind: 'field' },
        });
    });

    it('uses owner job actions for retry-safe authoring cleanup', async () => {
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ job: null }))
            .mockResolvedValueOnce(jsonResponse({ job: null }));

        const activeJobId = '30000000-0000-4000-8000-000000000001';
        const reviewJobId = '30000000-0000-4000-8000-000000000002';

        await expect(
            dictionaryApi.cancelGenerationJob('owner-token', activeJobId),
        ).rejects.toMatchObject({ status: 502 });

        await expect(
            dictionaryApi.discardGenerationJob('owner-token', reviewJobId),
        ).rejects.toMatchObject({ status: 502 });

        const cancelRequest = generatedRequestAt(0);
        expect(cancelRequest.url).toContain(
            `/dictionary-generation-jobs/${activeJobId}/cancel`,
        );

        expect(cancelRequest.method).toBe('POST');
        const discardRequest = generatedRequestAt(1);
        expect(discardRequest.url).toContain(
            `/dictionary-generation-jobs/${reviewJobId}/discard`,
        );

        expect(discardRequest.method).toBe('POST');
    });

    it('puts document bytes only to the signed URL with the exact required headers', async () => {
        vi.mocked(fetch).mockResolvedValue(
            new Response(null, {
                headers: { 'x-amz-version-id': 'version-7' },
                status: 200,
            }),
        );

        const file = new Blob(['explicit terms']);

        await expect(
            dictionaryApi.uploadDocument(
                {
                    expiresAt: '2026-08-26T12:00:00.000Z',
                    id: '30000000-0000-4000-8000-000000000001',
                    method: 'PUT',
                    requiredHeaders: {
                        'x-amz-checksum-sha256': 'signed-checksum',
                        'x-product-upload': 'dictionary-document',
                    },
                    url: 'https://private-storage.example.test/signed-upload',
                },
                file,
            ),
        ).resolves.toEqual({ versionId: 'version-7' });

        const [url, init] = vi.mocked(fetch).mock.calls[0]!;
        expect(url).toBe('https://private-storage.example.test/signed-upload');
        expect(init?.method).toBe('PUT');
        expect(init?.body).toBeInstanceOf(ArrayBuffer);
        expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe(
            'explicit terms',
        );

        expect(init?.headers).toEqual({
            'x-amz-checksum-sha256': 'signed-checksum',
            'x-product-upload': 'dictionary-document',
        });

        expect(new Headers(init?.headers).get('authorization')).toBeNull();
    });

    it('uses authoritative import bodies, import retry, and validated raw export headers', async () => {
        vi.mocked(fetch)
            .mockResolvedValueOnce(jsonResponse({ invalid: true }))
            .mockResolvedValueOnce(jsonResponse({ invalid: true }))
            .mockResolvedValueOnce(jsonResponse({ invalid: true }))
            .mockResolvedValueOnce(
                new Response('source\ttranslation\n', {
                    headers: {
                        'cache-control': 'private, no-store',
                        'content-disposition':
                            'attachment; filename="dictionary-quizlet.txt"',
                        'content-type': 'text/plain; charset=utf-8',
                        'referrer-policy': 'no-referrer',
                        'x-content-type-options': 'nosniff',
                    },
                }),
            );

        const request = {
            content: 'source\ttranslation',
            options: {
                delimiter: 'tab' as const,
                hasHeader: false,
                sourceColumnIndex: 0,
                targetColumnIndex: 1,
            },
            target: {
                description: null,
                kind: 'new' as const,
                name: 'Imported terms',
                sourceLanguage: 'en' as const,
                targetLanguage: 'es' as const,
            },
        };

        await expect(
            dictionaryApi.previewImport('owner-token', request),
        ).rejects.toMatchObject({ status: 502 });

        await expect(
            dictionaryApi.importDictionary(
                'owner-token',
                { ...request, enrichment: { mode: 'none' } },
                'import-idempotency-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        await expect(
            dictionaryApi.retryImportPairsGeneration(
                'owner-token',
                '30000000-0000-4000-8000-000000000001',
                {
                    expectedDictionaryVersion: 1,
                    expectedSettingsVersion: 1,
                    rowIndexes: [0],
                },
                'import-retry-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const exported = await dictionaryApi.exportDictionary(
            'owner-token',
            '10000000-0000-4000-8000-000000000001',
            'quizlet-text',
        );

        expect(exported.filename).toBe('dictionary-quizlet.txt');
        expect(await exported.response.text()).toBe('source\ttranslation\n');
        expect(new URL(generatedRequestAt(0).url).pathname).toBe(
            '/api/dictionary-imports/preview',
        );

        const importRequest = generatedRequestAt(1);
        expect(new URL(importRequest.url).pathname).toBe(
            '/api/dictionary-imports',
        );

        expect(importRequest.headers.get('idempotency-key')).toBe(
            'import-idempotency-key',
        );

        expect(generatedRequestAt(2).url).toContain('/retry-import-pairs');

        const exportUrl = new URL(generatedRequestAt(3).url);
        expect(exportUrl.pathname + exportUrl.search).toBe(
            '/api/dictionaries/10000000-0000-4000-8000-000000000001/export?format=quizlet-text',
        );
    });

    it('cancels a successful export stream with invalid headers', async () => {
        const cancel = vi.fn();
        vi.mocked(fetch).mockResolvedValueOnce(
            new Response(
                new ReadableStream({
                    cancel,
                    start(controller) {
                        controller.enqueue(new TextEncoder().encode('data'));
                    },
                }),
                { headers: { 'content-type': 'text/csv; charset=utf-8' } },
            ),
        );

        await expect(
            dictionaryApi.exportDictionary(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                'quizlet-csv',
            ),
        ).rejects.toMatchObject({
            detail: { correlationId: 'invalid-export-headers' },
        });

        expect(cancel).toHaveBeenCalledWith('invalid_export_headers');
    });

    it('lets authenticated completion reconcile an ambiguously committed upload', async () => {
        vi.mocked(fetch)
            .mockRejectedValueOnce(new TypeError('response lost'))
            .mockResolvedValueOnce(jsonResponse({ job: null }, 502));

        const upload = {
            expiresAt: '2026-08-26T12:00:00.000Z',
            id: '30000000-0000-4000-8000-000000000001',
            method: 'PUT' as const,
            requiredHeaders: {
                'content-type': 'text/plain',
                'if-none-match': '*',
            },
            url: 'https://private-storage.example.test/signed-upload',
        };

        const completion = await dictionaryApi.uploadDocument(
            upload,
            new Blob(['explicit terms']),
        );

        expect(fetch).toHaveBeenNthCalledWith(
            1,
            upload.url,
            expect.objectContaining({
                credentials: 'omit',
                headers: upload.requiredHeaders,
            }),
        );

        expect(completion).toEqual({});
        await expect(
            dictionaryApi.completeDocumentUpload(
                'owner-token',
                upload.id,
                completion,
            ),
        ).rejects.toMatchObject({ status: 502 });

        expect(await generatedRequestAt(1).json()).toEqual({});
    });

    it('authorizes document upload with a payload-bound idempotency key', async () => {
        vi.mocked(fetch).mockResolvedValue(jsonResponse({ job: null }));

        await expect(
            dictionaryApi.createDocumentUpload(
                'owner-token',
                '10000000-0000-4000-8000-000000000001',
                {
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    instruction: '  legal context  ',
                    mediaType: 'text/plain',
                    sha256: 'a'.repeat(64),
                    sizeBytes: 42,
                },
                'document-upload-idempotency-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const request = generatedRequestAt(0);
        expect(request.url).toContain(
            '/dictionaries/10000000-0000-4000-8000-000000000001/document-uploads',
        );

        expect(request.headers.get('idempotency-key')).toBe(
            'document-upload-idempotency-key',
        );

        expect(await request.json()).toEqual({
            expectedDictionaryVersion: 3,
            expectedSettingsVersion: 2,
            instruction: 'legal context',
            mediaType: 'text/plain',
            sha256: 'a'.repeat(64),
            sizeBytes: 42,
        });
    });

    it('retries selected document failures through the dedicated successor endpoint', async () => {
        vi.mocked(fetch).mockResolvedValue(jsonResponse({ job: null }));

        await expect(
            dictionaryApi.retryDocumentTermsGeneration(
                'owner-token',
                '30000000-0000-4000-8000-000000000001',
                {
                    expectedDictionaryVersion: 3,
                    expectedSettingsVersion: 2,
                    rowIndexes: [4, 1],
                },
                'document-retry-key',
            ),
        ).rejects.toMatchObject({ status: 502 });

        const request = generatedRequestAt(0);
        expect(request.url).toContain(
            '/dictionary-generation-jobs/30000000-0000-4000-8000-000000000001/retry-document-terms',
        );

        expect(request.headers.get('idempotency-key')).toBe(
            'document-retry-key',
        );

        expect(await request.json()).toMatchObject({
            rowIndexes: [4, 1],
        });
    });

    it('resolves the production proxy and trims configured URLs', () => {
        expect(resolveDictionaryApiUrl('production', undefined)).toBe('/api');
        expect(
            resolveDictionaryApiUrl('development', 'https://api.test/'),
        ).toBe('https://api.test');
    });
});
