import {
    archiveDictionary,
    createDictionary,
    deleteDictionaries,
    exportDictionary,
    importDictionary,
    listDictionaries,
    listLanguages,
    previewDictionaryDeletion,
    previewDictionaryImport,
    readDictionary,
    restoreDictionary,
    updateDictionary,
    type CreateDictionaryData,
    type UpdateDictionaryData,
} from '@languon/api-client-web';
import { omitBrowserResponseBody } from '@languon/browser-auth';
import { generatedWebApi } from '@/fsd/shared/api/transport';
import {
    CreateDictionaryRequestSchema,
    DictionaryDeletionPreviewResponseSchema,
    DictionaryDeletionReceiptResponseSchema,
    DictionaryErrorResponseSchema,
    DictionaryLifecycleMutationRequestSchema,
    DeleteDictionariesRequestSchema,
    DictionaryResponseSchema,
    ExportDictionaryQuerySchema,
    ExportDictionaryResponseHeadersSchema,
    ImportDictionaryRequestSchema,
    ImportDictionaryResponseSchema,
    LanguagesResponseSchema,
    ListDictionariesResponseSchema,
    PreviewDictionaryImportRequestSchema,
    PreviewDictionaryImportResponseSchema,
    UpdateDictionaryRequestSchema,
    type CreateDictionaryRequest,
    type DictionaryLifecycle,
    type DictionaryLifecycleMutationRequest,
    type DeleteDictionariesRequest,
    type DictionaryExportFormat,
    type ImportDictionaryRequest,
    type PreviewDictionaryImportRequest,
    type ListDictionariesQuery,
    type UpdateDictionaryRequest,
} from '@languon/contracts';
import {
    DictionaryApiError,
    dictionaryQuery,
    requestGenerated,
    withoutUndefined,
} from './dictionary-transport';

function dictionaryCreateBody(
    body: CreateDictionaryRequest,
): CreateDictionaryData['body'] {
    const { settings, ...fields } = CreateDictionaryRequestSchema.parse(body);

    return { ...fields, ...(settings === undefined ? {} : { settings }) };
}

function dictionaryUpdateBody(
    body: UpdateDictionaryRequest,
): UpdateDictionaryData['body'] {
    const { settings, ...fields } = UpdateDictionaryRequestSchema.parse(body);

    return {
        ...withoutUndefined(fields),
        ...(settings === undefined
            ? {}
            : { settings: withoutUndefined(settings) }),
    };
}

async function invalidExportResponse(response: Response): Promise<never> {
    await response.body
        ?.cancel('invalid_export_headers')
        .catch(() => undefined);

    throw new DictionaryApiError(502, {
        code: 'service_unavailable',
        correlationId: 'invalid-export-headers',
        message: 'The dictionary service returned an invalid response.',
    });
}

async function ownerStreamRequest(
    accessToken: string,
    dictionaryId: string,
    format: DictionaryExportFormat,
    signal?: AbortSignal,
): Promise<{ filename: string; response: Response }> {
    const { response, error } = await exportDictionary({
        client: generatedWebApi,
        path: { dictionaryId },
        query: { format },
        headers: {
            Accept: 'text/csv, text/plain',
            Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
        credentials: 'include',
        parseAs: 'stream',
        async fetch(...options) {
            const response = await globalThis.fetch(...options);
            const responseType = response.headers.get('content-type');

            return response.ok || responseType?.includes('application/json')
                ? response
                : omitBrowserResponseBody(response);
        },
        ...(signal ? { signal } : {}),
    });

    if (!response) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw error;
        }

        throw new DictionaryApiError(0, {
            code: 'service_unavailable',
            correlationId: 'client-network-error',
            message: 'Dictionaries are temporarily unavailable.',
        });
    }

    if (!response.ok) {
        const payload = response.headers
            .get('content-type')
            ?.includes('application/json')
            ? error
            : undefined;
        const parsed = DictionaryErrorResponseSchema.safeParse(payload);

        throw new DictionaryApiError(
            response.status,
            parsed.success
                ? parsed.data.error
                : {
                      code: 'service_unavailable',
                      correlationId:
                          response.headers.get('x-correlation-id') ??
                          'invalid-api-response',
                      message: 'Dictionaries are temporarily unavailable.',
                  },
        );
    }

    const parsedHeaders = ExportDictionaryResponseHeadersSchema.safeParse({
        'cache-control': response.headers.get('cache-control'),
        'content-disposition': response.headers.get('content-disposition'),
        'content-type': response.headers.get('content-type'),
        'referrer-policy': response.headers.get('referrer-policy'),
        'x-content-type-options': response.headers.get(
            'x-content-type-options',
        ),
    });

    if (!parsedHeaders.success) {
        return invalidExportResponse(response);
    }

    const headers = parsedHeaders.data;
    const filename = /^attachment; filename="([A-Za-z0-9._-]+)"$/u.exec(
        headers['content-disposition'],
    )?.[1];

    if (!filename) {
        return invalidExportResponse(response);
    }

    return { filename, response };
}

export const dictionaryCollection = {
    listLanguages: (signal?: AbortSignal) =>
        requestGenerated(
            (options) => listLanguages({ ...options, client: generatedWebApi }),
            LanguagesResponseSchema,
            undefined,
            signal,
        ),
    listDictionaries: (
        accessToken: string,
        query: Partial<ListDictionariesQuery> = {},
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                listDictionaries({
                    ...options,
                    client: generatedWebApi,
                    query: dictionaryQuery(query),
                }),
            ListDictionariesResponseSchema,
            accessToken,
            signal,
        ),
    previewDictionaryDeletion: (accessToken: string, signal?: AbortSignal) =>
        requestGenerated(
            (options) =>
                previewDictionaryDeletion({
                    ...options,
                    client: generatedWebApi,
                }),
            DictionaryDeletionPreviewResponseSchema,
            accessToken,
            signal,
        ),
    deleteDictionaries: (
        accessToken: string,
        body: DeleteDictionariesRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                deleteDictionaries({
                    ...options,
                    client: generatedWebApi,
                    body: DeleteDictionariesRequestSchema.parse(body),
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            DictionaryDeletionReceiptResponseSchema,
            accessToken,
            signal,
        ),
    createDictionary: (
        accessToken: string,
        body: CreateDictionaryRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                createDictionary({
                    ...options,
                    client: generatedWebApi,
                    body: dictionaryCreateBody(body),
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            DictionaryResponseSchema,
            accessToken,
            signal,
        ),
    readDictionary: (
        accessToken: string,
        dictionaryId: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                readDictionary({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                }),
            DictionaryResponseSchema,
            accessToken,
            signal,
        ),
    updateDictionary: (
        accessToken: string,
        dictionaryId: string,
        body: UpdateDictionaryRequest,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                updateDictionary({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: dictionaryUpdateBody(body),
                }),
            DictionaryResponseSchema,
            accessToken,
            signal,
        ),
    setDictionaryLifecycle: (
        accessToken: string,
        dictionaryId: string,
        lifecycle: DictionaryLifecycle,
        body: DictionaryLifecycleMutationRequest,
        signal?: AbortSignal,
    ) => {
        const operation =
            lifecycle === 'archived' ? archiveDictionary : restoreDictionary;

        return requestGenerated(
            (options) =>
                operation({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: DictionaryLifecycleMutationRequestSchema.parse(body),
                }),
            DictionaryResponseSchema,
            accessToken,
            signal,
        );
    },
    previewImport: (
        accessToken: string,
        body: PreviewDictionaryImportRequest,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                previewDictionaryImport({
                    ...options,
                    client: generatedWebApi,
                    body: PreviewDictionaryImportRequestSchema.parse(body),
                }),
            PreviewDictionaryImportResponseSchema,
            accessToken,
            signal,
        ),
    importDictionary: (
        accessToken: string,
        body: ImportDictionaryRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                importDictionary({
                    ...options,
                    client: generatedWebApi,
                    body: withoutUndefined(
                        ImportDictionaryRequestSchema.parse(body),
                    ),
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            ImportDictionaryResponseSchema,
            accessToken,
            signal,
        ),
    exportDictionary: (
        accessToken: string,
        dictionaryId: string,
        format: DictionaryExportFormat,
        signal?: AbortSignal,
    ) =>
        ownerStreamRequest(
            accessToken,
            dictionaryId,
            ExportDictionaryQuerySchema.parse({ format }).format,
            signal,
        ),
};
